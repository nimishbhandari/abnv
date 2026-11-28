import { randomBytes } from "node:crypto";
import { Router } from "express";
import { inviteSchema } from "@abnv/shared";
import { sendMail } from "../auth/mailer.ts";
import { db } from "../db.ts";
import { env } from "../env.ts";
import { badRequest, notFound, parse } from "../lib/http-error.ts";
import { currentUserId, requireMember } from "../middleware/auth.ts";

/** Team members and invites. Only the OWNER can change the team; everyone can see it. */
export const adminTeamRoutes = Router();

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

adminTeamRoutes.get("/team", requireMember(), async (req, res) => {
  const [members, invites] = await Promise.all([
    db().membership.findMany({
      where: { companyId: req.company.id },
      include: { user: true },
      orderBy: { createdAt: "asc" },
    }),
    db().invite.findMany({
      where: { companyId: req.company.id, acceptedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  res.json({
    members: members.map((member) => ({
      userId: member.userId,
      email: member.user.email,
      name: member.user.name,
      role: member.role,
      joinedAt: member.createdAt.toISOString(),
    })),
    invites: invites.map((invite) => ({
      id: invite.id,
      email: invite.email,
      role: invite.role,
      token: invite.token,
      expiresAt: invite.expiresAt.toISOString(),
      createdAt: invite.createdAt.toISOString(),
    })),
  });
});

adminTeamRoutes.post("/team/invites", requireMember(["OWNER"]), async (req, res) => {
  const input = parse(inviteSchema, req.body);
  const token = randomBytes(24).toString("base64url");
  const invite = await db().invite.create({
    data: {
      ...input,
      token,
      companyId: req.company.id,
      expiresAt: new Date(Date.now() + INVITE_TTL_MS),
    },
  });
  const link = `${env.adminUrl}/invite/${token}`;
  await sendMail({
    to: input.email,
    subject: `You're invited to manage ${req.company.name}`,
    text: `You've been invited to the ${req.company.name} admin as ${input.role}. Accept here: ${link}`,
  });
  res.status(201).json({ id: invite.id, link });
});

adminTeamRoutes.delete("/team/invites/:id", requireMember(["OWNER"]), async (req, res) => {
  const deleted = await db().invite.deleteMany({
    where: { id: String(req.params.id), companyId: req.company.id },
  });
  if (deleted.count === 0) throw notFound("Invite not found");
  res.status(204).end();
});

adminTeamRoutes.delete("/team/members/:userId", requireMember(["OWNER"]), async (req, res) => {
  if (req.params.userId === currentUserId(req)) throw badRequest("You can't remove yourself.");
  const deleted = await db().membership.deleteMany({
    where: { userId: String(req.params.userId), companyId: req.company.id },
  });
  if (deleted.count === 0) throw notFound("Member not found");
  res.status(204).end();
});
