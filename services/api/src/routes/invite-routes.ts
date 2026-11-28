import { Router } from "express";
import { acceptInviteSchema } from "@abnv/shared";
import { db } from "../db.ts";
import { badRequest, forbidden, notFound, parse } from "../lib/http-error.ts";
import { currentUserId, requireUser } from "../middleware/auth.ts";
import { authResponse } from "../services/auth-service.ts";

/** Public side of team invites: preview an invite link, then accept it once logged in. */
export const inviteRoutes = Router();

async function liveInvite(token: string) {
  const invite = await db().invite.findUnique({ where: { token }, include: { company: true } });
  if (!invite) throw notFound("This invite link is not valid.");
  if (invite.acceptedAt) throw badRequest("This invite has already been used.");
  if (invite.expiresAt < new Date())
    throw badRequest("This invite has expired. Ask for a new one.");
  return invite;
}

inviteRoutes.get("/:token", async (req, res) => {
  const invite = await liveInvite(req.params.token);
  res.json({ email: invite.email, role: invite.role, companyName: invite.company.name });
});

inviteRoutes.post("/accept", requireUser, async (req, res) => {
  const { token } = parse(acceptInviteSchema, req.body);
  const invite = await liveInvite(token);
  const userId = currentUserId(req);
  const user = await db().user.findUniqueOrThrow({ where: { id: userId } });
  if (user.email !== invite.email) {
    throw forbidden(`This invite is for ${invite.email}. Log in with that email to accept it.`);
  }
  await db().$transaction([
    db().membership.upsert({
      where: { userId_companyId: { userId, companyId: invite.companyId } },
      update: { role: invite.role },
      create: { userId, companyId: invite.companyId, role: invite.role },
    }),
    db().invite.update({ where: { id: invite.id }, data: { acceptedAt: new Date() } }),
  ]);
  res.json(await authResponse(userId));
});
