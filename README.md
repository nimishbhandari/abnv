# abnv

A sock store by **A**ryan, **B**ishal, **N**imish and **V**asu. The repo holds:

| Part       | Path                             | What it is                                                                                                                                                   |
| ---------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Storefront | `apps/store-fe`                  | What customers see: home, shop & filters, product pages with pack/size picker, bundle-offer pages, bag, cash-on-delivery checkout, accounts, order tracking  |
| Admin      | `apps/admin-fe`                  | Dashboard, orders (status flow, tracking, manual Instagram/WhatsApp orders), products & variants, categories, offers & coupons, team invites, store settings |
| API        | `services/api`                   | Express + Prisma on PostgreSQL. Auth with password, email OTP and Google. Prices every order server-side                                                     |
| Shared     | `packages/shared`, `packages/ui` | Types, validation, the offer/pricing engine, the illustrated sock, the login panel                                                                           |

Stack: Node ≥ 22, pnpm workspaces, Vite+ (`vp`), React 19, React Router 7, TanStack Query, CSS
Modules, Express 5, Prisma 7, PostgreSQL. See [docs/architecture.md](docs/architecture.md).

## Run it locally

```bash
vp install
cp services/api/.env.example services/api/.env   # then set JWT_SECRET (openssl rand -hex 32)
pnpm db:local        # terminal 1 — embedded Postgres (PGlite), no Docker needed
pnpm --filter @abnv/api db:push && pnpm --filter @abnv/api db:seed   # once
pnpm dev:api         # terminal 2 — http://localhost:4000/api
pnpm dev             # terminal 3 — storefront http://localhost:5173
pnpm dev:admin       # terminal 4 — admin http://localhost:5174
```

The seed creates the store, 6 categories, 18 products, 5 offers, ~24 demo orders and an **owner**
login from `SEED_OWNER_EMAIL` / `SEED_OWNER_PASSWORD` (default `owner@abnv.local` / `change-me-please`).
Log in to the admin with it, then invite the others from **Team**.

Without `SMTP_HOST`, OTP codes and invite links are printed in the API terminal. Google sign-in
appears once `GOOGLE_CLIENT_ID` is set.

## Deploy to Vercel (3 projects from this one repo)

1. **Database** — in Vercel: Storage → Create → **Neon (Postgres)**. Connect it to the API project
   (step 2); it adds `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
2. **API project** — Import the repo, **Root Directory `services/api`**, framework _Other_
   (`vercel.json` handles build + routing). Env vars:
   `JWT_SECRET`, `CORS_ORIGINS` (store + admin URLs, comma separated), `ADMIN_URL`,
   `DEFAULT_COMPANY_SLUG=abnv`, optionally `GOOGLE_CLIENT_ID` and `SMTP_*`/`MAIL_FROM`.
   Each deploy runs `prisma migrate deploy`. Seed once from your laptop:
   `DATABASE_URL=<neon url> SEED_DEMO_ORDERS=false SEED_OWNER_EMAIL=you@… SEED_OWNER_PASSWORD=… pnpm --filter @abnv/api db:seed`
3. **Storefront project** — Root Directory `apps/store-fe`. Env: `VITE_API_URL=https://<api-project>.vercel.app/api`
4. **Admin project** — Root Directory `apps/admin-fe`. Env: `VITE_API_URL` (same) and `VITE_STORE_URL`.
5. Put the final store/admin URLs into the API's `CORS_ORIGINS` and `ADMIN_URL`, then redeploy the API.

If an install fails on pnpm 11, add `ENABLE_EXPERIMENTAL_COREPACK=1` to the project's env vars.

## Repo rules

Kebab-case filenames, ≤ 300 lines per file (500 hard cap), one component per file, CSS Modules.
Details in [CLAUDE.md](CLAUDE.md). Check before pushing: `vp check && vp run -r build`.
