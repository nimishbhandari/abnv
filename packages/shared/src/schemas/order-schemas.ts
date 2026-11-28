import { z } from "zod";
import {
  ORDER_SOURCES,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from "../types/order.ts";

export const cartLineSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(50),
});

export const addressSchema = z.object({
  line1: z.string().trim().min(3, "Enter house / street"),
  line2: z.string().trim().default(""),
  landmark: z.string().trim().default(""),
  city: z.string().trim().min(2, "Enter city"),
  state: z.string().trim().min(2, "Enter state"),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a 6-digit pincode"),
});

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number"),
});

export const quoteSchema = z.object({
  items: z.array(cartLineSchema).max(100),
  couponCode: z.string().trim().max(40).nullish(),
  paymentMethod: z.enum(PAYMENT_METHODS).optional(),
});

export const checkoutSchema = z.object({
  items: z.array(cartLineSchema).min(1, "Your bag is empty").max(100),
  couponCode: z.string().trim().max(40).nullish(),
  paymentMethod: z.enum(PAYMENT_METHODS),
  customer: customerSchema,
  address: addressSchema,
  notes: z.string().trim().max(500).default(""),
});

export const manualOrderSchema = checkoutSchema.extend({
  source: z.enum(ORDER_SOURCES),
  paymentStatus: z.enum(PAYMENT_STATUSES),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(300).default(""),
});

export const orderDetailsUpdateSchema = z.object({
  courier: z.string().trim().max(60).optional(),
  trackingNumber: z.string().trim().max(80).optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const trackOrderSchema = z.object({
  number: z.string().trim().toUpperCase().min(3),
  email: z.string().trim().toLowerCase().email(),
});

export type CartLine = z.infer<typeof cartLineSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
export type CustomerInput = z.infer<typeof customerSchema>;
export type QuoteInput = z.infer<typeof quoteSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ManualOrderInput = z.infer<typeof manualOrderSchema>;
export type OrderStatusUpdate = z.infer<typeof orderStatusUpdateSchema>;
export type OrderDetailsUpdate = z.infer<typeof orderDetailsUpdateSchema>;
