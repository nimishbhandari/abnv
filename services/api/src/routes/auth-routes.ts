import { Router } from "express";
import {
  googleLoginSchema,
  loginSchema,
  otpRequestSchema,
  otpVerifySchema,
  profileSchema,
  registerSchema,
} from "@abnv/shared";
import { verifyGoogleCredential } from "../auth/google.ts";
import { requestOtp, verifyOtp } from "../auth/otp.ts";
import { hashSecret, verifySecret } from "../auth/password.ts";
import { db } from "../db.ts";
import { env } from "../env.ts";
import { HttpError, parse, unauthorized } from "../lib/http-error.ts";
import { currentUserId, requireUser } from "../middleware/auth.ts";
import { authResponse, findOrCreateUser } from "../services/auth-service.ts";
import { inviteRoutes } from "./invite-routes.ts";

export const authRoutes = Router();

authRoutes.get("/config", (_req, res) => {
  res.json({ googleClientId: env.googleClientId || null });
});

authRoutes.post("/register", async (req, res) => {
  const input = parse(registerSchema, req.body);
  const existing = await db().user.findUnique({ where: { email: input.email } });
  if (existing?.passwordHash)
    throw new HttpError(409, "An account with this email already exists. Log in instead.");
  const passwordHash = await hashSecret(input.password);
  const user = existing
    ? await db().user.update({
        where: { id: existing.id },
        data: { passwordHash, name: existing.name || input.name },
      })
    : await db().user.create({ data: { email: input.email, name: input.name, passwordHash } });
  res.status(201).json(await authResponse(user.id));
});

authRoutes.post("/login", async (req, res) => {
  const input = parse(loginSchema, req.body);
  const user = await db().user.findUnique({ where: { email: input.email } });
  const valid = user?.passwordHash ? await verifySecret(input.password, user.passwordHash) : false;
  if (!user || !valid) throw unauthorized("Email or password is wrong.");
  res.json(await authResponse(user.id));
});

authRoutes.post("/otp/request", async (req, res) => {
  const { email } = parse(otpRequestSchema, req.body);
  await requestOtp(email);
  res.json({ sent: true });
});

authRoutes.post("/otp/verify", async (req, res) => {
  const input = parse(otpVerifySchema, req.body);
  await verifyOtp(input.email, input.code);
  res.json(await authResponse(await findOrCreateUser(input.email, input.name)));
});

authRoutes.post("/google", async (req, res) => {
  const { credential } = parse(googleLoginSchema, req.body);
  const profile = await verifyGoogleCredential(credential);
  const user = await db().user.upsert({
    where: { email: profile.email },
    update: { googleId: profile.googleId },
    create: { email: profile.email, name: profile.name, googleId: profile.googleId },
  });
  res.json(await authResponse(user.id));
});

authRoutes.get("/me", requireUser, async (req, res) => {
  res.json(await authResponse(currentUserId(req)));
});

authRoutes.patch("/me", requireUser, async (req, res) => {
  const input = parse(profileSchema, req.body);
  await db().user.update({ where: { id: currentUserId(req) }, data: input });
  res.json(await authResponse(currentUserId(req)));
});

authRoutes.use("/invites", inviteRoutes);
