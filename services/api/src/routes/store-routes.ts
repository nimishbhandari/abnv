import { Router } from "express";
import { checkoutSchema, quoteSchema, trackOrderSchema } from "@abnv/shared";
import { db } from "../db.ts";
import { notFound, parse } from "../lib/http-error.ts";
import { currentUserId, requireUser } from "../middleware/auth.ts";
import { toCategory, toOffer, toProduct, toSettings } from "../mappers/catalog-mapper.ts";
import { ORDER_INCLUDE, toOrder } from "../mappers/order-mapper.ts";
import { createOrder } from "../services/order-service.ts";
import { priceCart } from "../services/pricing-service.ts";

/** Public storefront API: catalog, cart pricing, checkout and order tracking. */
export const storeRoutes = Router();

storeRoutes.get("/catalog", async (req, res) => {
  const companyId = req.company.id;
  const [categories, products, offers] = await Promise.all([
    db().category.findMany({ where: { companyId }, orderBy: { sortOrder: "asc" } }),
    db().product.findMany({
      where: { companyId, isActive: true },
      include: { variants: true },
      orderBy: { createdAt: "desc" },
    }),
    db().offer.findMany({ where: { companyId, isActive: true } }),
  ]);
  res.set("Cache-Control", "public, max-age=30, stale-while-revalidate=300");
  res.json({
    settings: toSettings(req.company.settings),
    categories: categories.map(toCategory),
    products: products.map(toProduct),
    // Coupon codes stay private unless the offer is featured; pricing always happens server-side anyway.
    offers: offers.map(toOffer).filter((offer) => !offer.code || offer.isFeatured),
  });
});

storeRoutes.post("/cart/quote", async (req, res) => {
  const input = parse(quoteSchema, req.body);
  if (input.items.length === 0) {
    res.json({ quote: null, lines: [] });
    return;
  }
  res.json(await priceCart(db(), req.company, input));
});

storeRoutes.post("/orders", async (req, res) => {
  const input = parse(checkoutSchema, req.body);
  const order = await createOrder(req.company, input, { userId: req.userId });
  res.status(201).json(order);
});

storeRoutes.get("/orders", requireUser, async (req, res) => {
  const userId = currentUserId(req);
  const user = await db().user.findUniqueOrThrow({ where: { id: userId } });
  const orders = await db().order.findMany({
    where: { companyId: req.company.id, OR: [{ userId }, { customerEmail: user.email }] },
    include: ORDER_INCLUDE,
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  res.json(orders.map(toOrder));
});

/** Guest tracking by order number + email, so customers don't need an account. */
storeRoutes.post("/orders/track", async (req, res) => {
  const { number, email } = parse(trackOrderSchema, req.body);
  const order = await db().order.findFirst({
    where: { companyId: req.company.id, number, customerEmail: email },
    include: ORDER_INCLUDE,
  });
  if (!order) throw notFound("We couldn't find an order with that number and email.");
  res.json(toOrder(order));
});
