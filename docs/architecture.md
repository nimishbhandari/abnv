# Architecture & roadmap

## Why PostgreSQL

Orders, stock and money need transactions: placing an order reserves stock, bumps the order number
and writes items + history atomically (`services/api/src/services/order-service.ts`). Postgres does
this well, has a generous free hosted tier (Neon, integrated with Vercel), and handles reporting
queries (dashboard, filters) without extra services. Prisma gives typed queries and migrations.

## Multi-company ready

The store is single-seller today, but every store-owned row (categories, products, offers, orders,
members, invites) has a `companyId`, and the API resolves the company per request
(`middleware/company.ts`: `x-company` header, defaulting to `DEFAULT_COMPANY_SLUG`). To add a second
company later:

1. Create a `Company` row (+ an OWNER membership).
2. Map hostnames → company slug in `resolveCompany` (or send `x-company` from each storefront build).
3. Add a company switcher to the admin (`session-provider.tsx` already keeps all memberships).

Users are global (one login across companies); roles live on `Membership` (OWNER / ADMIN / STAFF).

## How offers work

All pricing lives in `packages/shared/src/pricing/`. Offer types: **any N for ₹X**, **buy X get Y**,
**% off** (optional cap) and **flat ₹ off**; each can target all products, some categories or some
products, have a minimum order and a schedule. Automatic offers: the single best one applies.
Coupons: % / flat coupons stack on top; bundle coupons replace the automatic offer if they're better.
The bag shows "add N more to unlock …" nudges. The API recomputes everything on every order.

## Auth

- Email + password (bcrypt), email OTP (6 digits, 10-minute expiry, 5 tries, 30 s resend limit), Google
  (ID token verified server-side). All return a 30-day JWT used as a Bearer token.
- OTP is channel-agnostic: add SMS (MSG91 / Twilio, needs DLT registration in India) beside `mailer.ts`.

## Roadmap

**Before launch**

- Real product photos (the admin accepts image URLs; add Vercel Blob / Cloudinary upload).
- Review the policy copy in `apps/store-fe/src/content/info-pages.ts` and the FAQs.
- Set up `GOOGLE_CLIENT_ID` and SMTP (Resend / Gmail app password) in the API project.
- Order confirmation emails to customers + new-order alerts for the team.

**Environments (when you go live)**

- Three Vercel environments per project: _Development_ (local `.env`), _Preview_ (every PR → its own
  URL, pointed at a **Neon branch** database), _Production_ (main branch).
- A long-lived `staging` branch with its own Vercel domain and its own Neon branch/database for
  testing before release; protect `main` and require PR review + CI (`vp check && vp run -r build`).

**Next features**

- Online payments (Razorpay: UPI/cards) beside COD; COD order confirmation via WhatsApp/IVR.
- Shiprocket integration for labels and live tracking; pincode serviceability check at checkout.
- Product reviews, wishlist, gift boxes, inventory alerts, CSV export of orders.

## Platforms worth knowing about

If running the store matters more than owning the code, **Shopify** (what sockscarving.in uses, with
GoKwik checkout and Shiprocket) gets you payments, shipping apps and reviews out of the box for a
monthly fee. Other D2C sock brands to study for ideas: Bombay Sock Company, Soxytoes, Happy Socks
(international), Bombas (US). This custom build keeps margins and gives full control (custom offer
engine, multi-company later), at the cost of building integrations yourselves.
