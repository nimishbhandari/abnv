import cors from "cors";
import express, { Router } from "express";
import { env } from "./env.ts";
import { errorHandler } from "./lib/http-error.ts";
import { readUser } from "./middleware/auth.ts";
import { resolveCompany } from "./middleware/company.ts";
import { adminCatalogRoutes } from "./routes/admin-catalog-routes.ts";
import { adminDashboardRoutes } from "./routes/admin-dashboard-routes.ts";
import { adminOfferRoutes } from "./routes/admin-offer-routes.ts";
import { adminOrderRoutes } from "./routes/admin-order-routes.ts";
import { adminTeamRoutes } from "./routes/admin-team-routes.ts";
import { authRoutes } from "./routes/auth-routes.ts";
import { storeRoutes } from "./routes/store-routes.ts";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(
    cors({
      origin: (origin, done) => {
        const allowed = env.corsOrigins;
        done(null, !origin || allowed.length === 0 || allowed.includes(origin));
      },
    }),
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  const api = Router();
  api.use(readUser, resolveCompany);
  api.use("/auth", authRoutes);
  api.use("/store", storeRoutes);
  api.use(
    "/admin",
    adminDashboardRoutes,
    adminOrderRoutes,
    adminCatalogRoutes,
    adminOfferRoutes,
    adminTeamRoutes,
  );
  app.use("/api", api);

  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });
  app.use(errorHandler);
  return app;
}
