import type { Request, RequestHandler } from "express";
import type { MemberRole } from "@abnv/shared";
import { verifyToken } from "../auth/tokens.ts";
import { db } from "../db.ts";
import { forbidden, unauthorized } from "../lib/http-error.ts";

/** Reads `Authorization: Bearer <token>` and sets req.userId when it is valid. */
export const readUser: RequestHandler = (req, _res, next) => {
  const header = req.header("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (token) req.userId = verifyToken(token) ?? undefined;
  next();
};

export function currentUserId(req: Request): string {
  if (!req.userId) throw unauthorized();
  return req.userId;
}

export const requireUser: RequestHandler = (req, _res, next) => {
  currentUserId(req);
  next();
};

/** Allows the request only for members of req.company with one of the given roles. */
export function requireMember(roles: MemberRole[] = ["OWNER", "ADMIN", "STAFF"]): RequestHandler {
  return async (req, _res, next) => {
    const userId = currentUserId(req);
    const membership = await db().membership.findUnique({
      where: { userId_companyId: { userId, companyId: req.company.id } },
    });
    if (!membership) throw forbidden("This account is not part of the store team.");
    if (!roles.includes(membership.role))
      throw forbidden("Your role can't do this. Ask the owner.");
    req.membership = membership;
    next();
  };
}
