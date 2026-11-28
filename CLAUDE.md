# Project conventions for Claude

abnv — a single-seller sock store (storefront + admin + API), built so more companies can be added
later. Read this every session and follow it without exception. Architecture and roadmap:
`docs/architecture.md`.

## File size & structure (enforced)

- **All filenames are kebab-case** — lowercase, hyphen-separated (`product-card.tsx`,
  `cart-drawer.module.css`). Component _identifiers_ stay PascalCase; only the _file_ is kebab. A
  pre-commit hook (`scripts/check-kebab-case.mjs`, wired into `.vite-hooks/pre-commit`) blocks any
  commit that adds a non-kebab file. Conventional docs (`README.md`, `CLAUDE.md`, `AGENTS.md`, …) and
  dotfiles are exempt.
- **Keep every source file ≤ 300 lines.** Split _before_ it grows past that.
- **500 lines is a hard cap** — a `PostToolUse` hook (`.claude/hooks/check-file-size.mjs`) blocks
  any hand-written source file over 500 lines and warns between 300 and 500. Split instead.
- **One React component per file**, named after the component.
- **One responsibility per module.** Prefer many small, well-named files over few large ones.
- **Co-locate** a component's CSS Module beside it: `product-card.tsx` + `product-card.module.css`.

## Layout

- `apps/store-fe` — customer storefront (Vite + React, port 5173)
- `apps/admin-fe` — admin panel (Vite + React, port 5174)
- `services/api` — Express + Prisma (PostgreSQL) API (port 4000), deployed as a Vercel function
- `packages/shared` — types, zod schemas, pricing/offer engine, API client. **Pure TS, no React.**
  Shared by all three; the API re-validates every request with these same schemas.
- `packages/ui` — React pieces used by both frontends (SockArt, LoginPanel, Icon).

## Style

- TypeScript with typed public interfaces. Clear names over cleverness. No dead code.
- Plain CSS Modules — no CSS framework. Storefront tokens live in `apps/store-fe/src/index.css`
  (bold, playful: thick ink borders, hard offset shadows); admin tokens in `apps/admin-fe/src/index.css`.
- Money is **whole rupees** (`Int`) everywhere. Prices are always computed on the server
  (`computeCart` in `packages/shared`); the browser only shows the server's quote.
- Every store-owned table has `companyId`. Never query store data without scoping to `req.company`.

## Toolchain (Vite+)

This repo uses Vite+ (`vp`), not raw Vite. See `AGENTS.md` (don't edit inside its `VITE PLUS` markers).

- Install: `vp install`
- Format + lint + typecheck: `vp check` (use `vp check --fix` to format)
- Dev: `pnpm db:local` (Postgres) · `pnpm dev:api` · `pnpm dev` (store) · `pnpm dev:admin`
- Build everything: `vp run -r build`
- Known issue: `vp test` fails to resolve the pinned `vite-plus-test@0.1.24` bin (same in
  endgamesforchess). Pricing tests live in `packages/shared/src/pricing/compute-cart.test.ts`.

## Exemptions from the size hook

Generated files (`*.generated.*`, `src/generated/**`), type decls (`*.d.ts`), lockfiles, and anything
under `node_modules/`, `dist/`, `build/` are not policed. Static data under a `data/` directory (e.g.
`services/api/prisma/data/`) is exempt too — but split logic, never data.
