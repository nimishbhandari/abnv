import type { RequestHandler } from "express";
import type { Company } from "../generated/prisma/client.ts";
import { db } from "../db.ts";
import { env } from "../env.ts";
import { notFound } from "../lib/http-error.ts";

const CACHE_MS = 30_000;
const cache = new Map<string, { company: Company; at: number }>();

export function forgetCompany(slug: string): void {
  cache.delete(slug);
}

/**
 * Attaches req.company. Today every request is for DEFAULT_COMPANY_SLUG; a future
 * multi-company setup can send an `x-company` header (or map hostnames) instead.
 */
export const resolveCompany: RequestHandler = async (req, _res, next) => {
  const slug = req.header("x-company")?.trim() || env.defaultCompanySlug;
  const cached = cache.get(slug);
  if (cached && Date.now() - cached.at < CACHE_MS) {
    req.company = cached.company;
    return next();
  }
  const company = await db().company.findUnique({ where: { slug } });
  if (!company) throw notFound(`Store "${slug}" does not exist. Run the seed script first.`);
  cache.set(slug, { company, at: Date.now() });
  req.company = company;
  next();
};
