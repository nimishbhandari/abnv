import { z } from "zod";
import { GENDERS, SOCK_LENGTHS, SOCK_PATTERNS } from "../types/catalog.ts";
import { OFFER_SCOPES, OFFER_TYPES } from "../types/offer.ts";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour like #ff5a36");
const slug = z
  .string()
  .trim()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only");
const money = z.number().int().min(0);

export const sockArtSchema = z.object({
  base: hex,
  accent: hex,
  cuff: hex,
  heelToe: hex,
  pattern: z.enum(SOCK_PATTERNS),
});

export const variantInputSchema = z
  .object({
    id: z.string().optional(),
    sku: z.string().trim().min(1, "SKU required"),
    title: z.string().trim().min(1, "Title required"),
    packSize: z.number().int().min(1).max(30),
    size: z.string().trim().nullable(),
    mrp: money,
    price: money,
    stock: z.number().int().min(0),
  })
  .refine((variant) => variant.price <= variant.mrp, {
    message: "Price can't be above MRP",
    path: ["price"],
  });

export const productInputSchema = z.object({
  name: z.string().trim().min(2),
  slug,
  description: z.string().trim().max(4000),
  categoryId: z.string().nullable(),
  length: z.enum(SOCK_LENGTHS),
  gender: z.enum(GENDERS),
  badges: z.array(z.string().trim().min(1).max(24)).max(4),
  tags: z.array(z.string().trim().min(1).max(30)).max(20),
  art: sockArtSchema,
  images: z.array(z.string().url()).max(10),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  variants: z.array(variantInputSchema).min(1, "Add at least one variant"),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2),
  slug,
  description: z.string().trim().max(300),
  color: hex,
  sortOrder: z.number().int(),
});

export const offerInputSchema = z.object({
  name: z.string().trim().min(2),
  description: z.string().trim().max(300),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{3,20}$/, "3–20 letters or numbers")
    .nullable(),
  type: z.enum(OFFER_TYPES),
  scope: z.enum(OFFER_SCOPES),
  targetIds: z.array(z.string()),
  quantity: z.number().int().min(0),
  bundlePrice: money,
  buyQuantity: z.number().int().min(0),
  getQuantity: z.number().int().min(0),
  percent: z.number().int().min(0).max(100),
  amount: money,
  minSubtotal: money,
  maxDiscount: money.nullable(),
  autoApply: z.boolean(),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  startsAt: z.string().datetime().nullable(),
  endsAt: z.string().datetime().nullable(),
});

export const settingsInputSchema = z.object({
  storeName: z.string().trim().min(2),
  tagline: z.string().trim().max(120),
  announcements: z.array(z.string().trim().min(1).max(80)).max(6),
  shippingFee: money,
  freeShippingThreshold: money,
  codFee: money,
  supportEmail: z.string().trim().email().or(z.literal("")),
  supportPhone: z.string().trim().max(20),
  instagram: z.string().trim().max(60),
});

export type SockArtInput = z.infer<typeof sockArtSchema>;
export type VariantInput = z.infer<typeof variantInputSchema>;
export type ProductInput = z.infer<typeof productInputSchema>;
export type CategoryInput = z.infer<typeof categoryInputSchema>;
export type OfferInput = z.infer<typeof offerInputSchema>;
export type SettingsInput = z.infer<typeof settingsInputSchema>;
