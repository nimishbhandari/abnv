import type { Address, Order, User } from "@abnv/shared";
import type {
  Order as OrderRow,
  OrderEvent as OrderEventRow,
  OrderItem as OrderItemRow,
  User as UserRow,
} from "../generated/prisma/client.ts";

export type OrderWithRelations = OrderRow & { items: OrderItemRow[]; events: OrderEventRow[] };

export const ORDER_INCLUDE = {
  items: true,
  events: { orderBy: { createdAt: "asc" } },
} as const;

export function toOrder(row: OrderWithRelations): Order {
  return {
    id: row.id,
    number: row.number,
    status: row.status,
    paymentMethod: row.paymentMethod,
    paymentStatus: row.paymentStatus,
    source: row.source,
    customer: { name: row.customerName, email: row.customerEmail, phone: row.customerPhone },
    address: row.address as unknown as Address,
    items: row.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      productName: item.productName,
      variantTitle: item.variantTitle,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
    })),
    subtotal: row.subtotal,
    discount: row.discount,
    shipping: row.shipping,
    codFee: row.codFee,
    total: row.total,
    couponCode: row.couponCode,
    appliedOffers: row.appliedOffers,
    notes: row.notes,
    courier: row.courier,
    trackingNumber: row.trackingNumber,
    events: row.events.map((event) => ({
      id: event.id,
      status: event.status,
      note: event.note,
      createdAt: event.createdAt.toISOString(),
    })),
    createdAt: row.createdAt.toISOString(),
  };
}

export function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    phone: row.phone,
    hasPassword: row.passwordHash !== null,
  };
}
