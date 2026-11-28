import { z } from "zod";
import { MEMBER_ROLES } from "../types/account.ts";

const email = z.string().trim().toLowerCase().email("Enter a valid email");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email,
  password: z.string().min(8, "Use at least 8 characters"),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

export const otpRequestSchema = z.object({ email });

export const otpVerifySchema = z.object({
  email,
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
  name: z.string().trim().optional(),
});

export const googleLoginSchema = z.object({
  credential: z.string().min(10),
});

export const inviteSchema = z.object({
  email,
  role: z.enum(MEMBER_ROLES),
});

export const acceptInviteSchema = z.object({
  token: z.string().min(10),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2),
  phone: z
    .string()
    .trim()
    .regex(/^$|^[6-9]\d{9}$/, "Enter a 10-digit mobile number"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type OtpVerifyInput = z.infer<typeof otpVerifySchema>;
export type InviteInput = z.infer<typeof inviteSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
