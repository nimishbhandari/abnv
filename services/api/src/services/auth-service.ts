import type { AuthResponse } from "@abnv/shared";
import { signToken } from "../auth/tokens.ts";
import { db } from "../db.ts";
import { unauthorized } from "../lib/http-error.ts";
import { toUser } from "../mappers/order-mapper.ts";

/** Builds the login response: a fresh token, the user and their store memberships. */
export async function authResponse(userId: string): Promise<AuthResponse> {
  const user = await db().user.findUnique({
    where: { id: userId },
    include: { memberships: { include: { company: true } } },
  });
  if (!user) throw unauthorized();
  return {
    token: signToken(user.id),
    user: toUser(user),
    memberships: user.memberships.map((membership) => ({
      companyId: membership.companyId,
      companySlug: membership.company.slug,
      companyName: membership.company.name,
      role: membership.role,
    })),
  };
}

/** Finds the user for a verified email, creating a customer account on first login. */
export async function findOrCreateUser(email: string, name = ""): Promise<string> {
  const user = await db().user.upsert({
    where: { email },
    update: {},
    create: { email, name },
  });
  if (!user.name && name) await db().user.update({ where: { id: user.id }, data: { name } });
  return user.id;
}
