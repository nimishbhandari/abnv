import { Router } from "express";
import {
  ORDER_STATUSES,
  manualOrderSchema,
  orderDetailsUpdateSchema,
  orderStatusUpdateSchema,
  quoteSchema,
  type OrderStatus,
} from "@abnv/shared";
import type { Prisma } from "../generated/prisma/client.ts";
import { db } from "../db.ts";
import { notFound, parse } from "../lib/http-error.ts";
import { currentUserId, requireMember } from "../middleware/auth.ts";
import { ORDER_INCLUDE, toOrder } from "../mappers/order-mapper.ts";
import { createOrder, updateOrderStatus } from "../services/order-service.ts";
import { priceCart } from "../services/pricing-service.ts";

/** Order management. Every team role, including STAFF, can work orders. */
export const adminOrderRoutes = Router();
adminOrderRoutes.use("/orders", requireMember());

const PAGE_SIZE = 25;

adminOrderRoutes.get("/orders", async (req, res) => {
  const status = typeof req.query.status === "string" ? req.query.status : "";
  const search = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const page = Math.max(1, Number(req.query.page) || 1);
  const where: Prisma.OrderWhereInput = { companyId: req.company.id };
  if ((ORDER_STATUSES as readonly string[]).includes(status)) where.status = status as OrderStatus;
  if (search) {
    where.OR = [
      { number: { contains: search, mode: "insensitive" } },
      { customerName: { contains: search, mode: "insensitive" } },
      { customerEmail: { contains: search, mode: "insensitive" } },
      { customerPhone: { contains: search } },
    ];
  }
  const [orders, total] = await Promise.all([
    db().order.findMany({
      where,
      include: ORDER_INCLUDE,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    db().order.count({ where }),
  ]);
  res.json({ orders: orders.map(toOrder), total, page, pageSize: PAGE_SIZE });
});

adminOrderRoutes.get("/orders/:id", async (req, res) => {
  const order = await db().order.findFirst({
    where: { id: req.params.id, companyId: req.company.id },
    include: ORDER_INCLUDE,
  });
  if (!order) throw notFound("Order not found");
  res.json(toOrder(order));
});

/** Preview totals while building a manual order. */
adminOrderRoutes.post("/orders/quote", async (req, res) => {
  res.json(await priceCart(db(), req.company, parse(quoteSchema, req.body)));
});

/** Log an order that came in over Instagram, WhatsApp or in person. */
adminOrderRoutes.post("/orders", async (req, res) => {
  const input = parse(manualOrderSchema, req.body);
  const order = await createOrder(req.company, input, {
    source: input.source,
    paymentStatus: input.paymentStatus,
    byUserId: currentUserId(req),
  });
  res.status(201).json(order);
});

adminOrderRoutes.post("/orders/:id/status", async (req, res) => {
  const { status, note } = parse(orderStatusUpdateSchema, req.body);
  res.json(await updateOrderStatus(req.company, req.params.id, status, note, currentUserId(req)));
});

adminOrderRoutes.patch("/orders/:id", async (req, res) => {
  const input = parse(orderDetailsUpdateSchema, req.body);
  const updated = await db().order.updateMany({
    where: { id: req.params.id, companyId: req.company.id },
    data: input,
  });
  if (updated.count === 0) throw notFound("Order not found");
  const order = await db().order.findUniqueOrThrow({
    where: { id: req.params.id },
    include: ORDER_INCLUDE,
  });
  res.json(toOrder(order));
});
