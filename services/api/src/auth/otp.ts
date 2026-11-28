import { randomInt } from "node:crypto";
import { db } from "../db.ts";
import { HttpError, badRequest } from "../lib/http-error.ts";
import { sendMail } from "./mailer.ts";
import { hashSecret, verifySecret } from "./password.ts";

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_AFTER_MS = 30 * 1000;
const MAX_ATTEMPTS = 5;

/** Emails a 6-digit login code. Channel-agnostic so SMS can be added beside email later. */
export async function requestOtp(email: string): Promise<void> {
  const recent = await db().otpCode.findFirst({
    where: { email, createdAt: { gt: new Date(Date.now() - RESEND_AFTER_MS) } },
  });
  if (recent) throw new HttpError(429, "Please wait 30 seconds before asking for another code.");

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await db().otpCode.create({
    data: { email, codeHash: await hashSecret(code), expiresAt: new Date(Date.now() + OTP_TTL_MS) },
  });
  await sendMail({
    to: email,
    subject: `${code} is your abnv login code`,
    text: `Your login code is ${code}. It expires in 10 minutes. If you didn't ask for it, ignore this email.`,
  });
}

/** Consumes the latest unexpired code for this email, or throws. */
export async function verifyOtp(email: string, code: string): Promise<void> {
  const otp = await db().otpCode.findFirst({
    where: { email, consumedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!otp) throw badRequest("That code has expired. Ask for a new one.");
  if (otp.attempts >= MAX_ATTEMPTS) throw badRequest("Too many tries. Ask for a new code.");

  const matches = await verifySecret(code, otp.codeHash);
  await db().otpCode.update({
    where: { id: otp.id },
    data: matches ? { consumedAt: new Date() } : { attempts: { increment: 1 } },
  });
  if (!matches) throw badRequest("That code is not right. Check your email and try again.");
}
