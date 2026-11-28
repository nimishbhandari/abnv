import {
  RESTOCKING_STATUSES,
  canTransition,
  type CheckoutInput,
  type OrderSource,
  type OrderStatus,
  type PaymentStatus,
} from "@abnv/shared";
import type { Company } from "../generated/prisma/client.ts";
import { db } from "../db.ts";
import { HttpError, badRequest, notFound } from "../lib/http-error.ts";
import { ORDER_INCLUDE, toOrder } from "../mappers/order-mapper.ts";
import { priceCart } from "./pricing-service.ts";

interface CreateOrderOptions {
  userId?: string;
  source?: OrderSource;
  paymentStatus?: PaymentStatus;
  byUserId?: string;
}

/** Prices, reserves stock and stores an order in one transaction. */
export async function createOrder(
  company: Company,
  input: CheckoutInput,
  options: CreateOrderOptions = {},
) {
  const row = await db().$transaction(async (tx) => {
    const { quote, lines } = await priceCart(tx, company, input);
    if (input.couponCode && quote.couponError) throw badRequest(quote.couponError);

    for (const line of lines) {
      const reserved = await tx.variant.updateMany({
        where: { id: line.variantId, stock: { gte: line.quantity } },
        data: { stock: { decrement: line.quantity } },
      });
      if (reserved.count === 0) {
        throw new HttpError(
          409,
          `Only ${line.stock} left of ${line.productName} (${line.variantTitle}).`,
        );
      }
    }

    const { orderSeq } = await tx.company.update({
      where: { id: company.id },
      data: { orderSeq: { increment: 1 } },
      select: { orderSeq: true },
    });
    const appliedOffers = [quote.autoOffer?.name, quote.coupon?.name].filter(
      (name): name is string => !!name,
    );

    return tx.order.create({
      data: {
        companyId: company.id,
        userId: options.userId ?? null,
        number: `${company.orderPrefix}-${orderSeq}`,
        paymentMethod: input.paymentMethod,
        paymentStatus: options.paymentStatus ?? "UNPAID",
        source: options.source ?? "WEBSITE",
        customerName: input.customer.name,
        customerEmail: input.customer.email,
        customerPhone: input.customer.phone,
        address: input.address,
        subtotal: quote.subtotal,
        discount: quote.discount,
        shipping: quote.shipping,
        codFee: quote.codFee,
        total: quote.total,
        couponCode: quote.coupon?.code ?? null,
        appliedOffers,
        notes: input.notes,
        items: {
          create: lines.map((line) => ({
            productId: line.productId,
            variantId: line.variantId,
            productName: line.productName,
            variantTitle: line.variantTitle,
            unitPrice: line.unitPrice,
            quantity: line.quantity,
          })),
        },
        events: {
          create: { status: "PENDING", note: "Order placed", byUserId: options.byUserId ?? null },
        },
      },
      include: ORDER_INCLUDE,
    });
  });
  return toOrder(row);
}

/** Moves an order along its lifecycle, restocking on cancel/return and marking COD paid on delivery. */
export async function updateOrderStatus(
  company: Company,
  orderId: string,
  status: OrderStatus,
  note: string,
  byUserId: string,
) {
  const row = await db().$transaction(async (tx) => {
    const order = await tx.order.findFirst({
      where: { id: orderId, companyId: company.id },
      include: { items: true },
    });
    if (!order) throw notFound("Order not found");
    if (!canTransition(order.status, status)) {
      throw badRequest(
        `An order that is ${order.status.toLowerCase()} can't become ${status.toLowerCase()}.`,
      );
    }

    if (RESTOCKING_STATUSES.includes(status)) {
      for (const item of order.items) {
        if (!item.variantId) continue;
        await tx.variant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    const paymentStatus =
      status === "DELIVERED" && order.paymentMethod === "COD" ? "PAID" : order.paymentStatus;
    return tx.order.update({
      where: { id: order.id },
      data: { status, paymentStatus, events: { create: { status, note, byUserId } } },
      include: ORDER_INCLUDE,
    });
  });
  return toOrder(row);
}
