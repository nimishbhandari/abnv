import { Router } from "express";
import type { DashboardStats } from "@abnv/shared";
import { db } from "../db.ts";
import { requireMember } from "../middleware/auth.ts";

export const adminDashboardRoutes = Router();

const DAY_MS = 24 * 60 * 60 * 1000;
const LOW_STOCK = 10;

function startOfDay(date: Date): Date {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  return day;
}

adminDashboardRoutes.get("/dashboard", requireMember(), async (req, res) => {
  const companyId = req.company.id;
  const today = startOfDay(new Date());
  const since = new Date(today.getTime() - 29 * DAY_MS);
  const counted = { companyId, status: { notIn: ["CANCELLED" as const, "RETURNED" as const] } };

  const [recent, pendingOrders, statusGroups, lowStock] = await Promise.all([
    db().order.findMany({
      where: { ...counted, createdAt: { gte: since } },
      select: { total: true, createdAt: true },
    }),
    db().order.count({ where: { companyId, status: { in: ["PENDING", "CONFIRMED", "PACKED"] } } }),
    db().order.groupBy({ by: ["status"], where: { companyId }, _count: { _all: true } }),
    db().variant.findMany({
      where: { stock: { lte: LOW_STOCK }, product: { companyId, isActive: true } },
      include: { product: { select: { name: true } } },
      orderBy: { stock: "asc" },
      take: 8,
    }),
  ]);

  const daily = new Map<string, { revenue: number; orders: number }>();
  for (let offset = 0; offset < 30; offset++) {
    daily.set(new Date(since.getTime() + offset * DAY_MS).toISOString().slice(0, 10), {
      revenue: 0,
      orders: 0,
    });
  }
  for (const order of recent) {
    const bucket = daily.get(startOfDay(order.createdAt).toISOString().slice(0, 10));
    if (bucket) {
      bucket.revenue += order.total;
      bucket.orders += 1;
    }
  }
  const todays = recent.filter((order) => order.createdAt >= today);
  const revenue30d = recent.reduce((sum, order) => sum + order.total, 0);

  const stats: DashboardStats = {
    ordersToday: todays.length,
    revenueToday: todays.reduce((sum, order) => sum + order.total, 0),
    revenue30d,
    orders30d: recent.length,
    pendingOrders,
    averageOrderValue: recent.length ? Math.round(revenue30d / recent.length) : 0,
    lowStock: lowStock.map((variant) => ({
      productName: variant.product.name,
      variantTitle: variant.title,
      stock: variant.stock,
    })),
    statusCounts: statusGroups.map((group) => ({ status: group.status, count: group._count._all })),
    dailyRevenue: [...daily.entries()].map(([date, bucket]) => ({ date, ...bucket })),
  };
  res.json(stats);
});
