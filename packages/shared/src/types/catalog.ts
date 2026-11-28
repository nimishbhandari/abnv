export const SOCK_LENGTHS = ["NO_SHOW", "ANKLE", "CREW", "CALF", "KNEE"] as const;
export type SockLength = (typeof SOCK_LENGTHS)[number];

export const GENDERS = ["UNISEX", "MEN", "WOMEN"] as const;
export type Gender = (typeof GENDERS)[number];

export const SOCK_PATTERNS = [
  "SOLID",
  "STRIPES",
  "DOTS",
  "ZIGZAG",
  "CHECKS",
  "ARGYLE",
  "HEARTS",
  "STARS",
] as const;
export type SockPattern = (typeof SOCK_PATTERNS)[number];

/** Parametric description of a sock illustration, used until real product photos exist. */
export interface SockArt {
  base: string;
  accent: string;
  cuff: string;
  heelToe: string;
  pattern: SockPattern;
}

export interface Variant {
  id: string;
  sku: string;
  title: string;
  packSize: number;
  size: string | null;
  /** Price before discount ("MRP"), whole rupees. */
  mrp: number;
  /** Selling price, whole rupees. */
  price: number;
  stock: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  categoryId: string | null;
  length: SockLength;
  gender: Gender;
  badges: string[];
  tags: string[];
  art: SockArt;
  images: string[];
  isActive: boolean;
  isFeatured: boolean;
  variants: Variant[];
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  color: string;
  sortOrder: number;
}

export const SOCK_LENGTH_LABELS: Record<SockLength, string> = {
  NO_SHOW: "No-show",
  ANKLE: "Ankle",
  CREW: "Crew",
  CALF: "Calf",
  KNEE: "Knee high",
};

export const GENDER_LABELS: Record<Gender, string> = {
  UNISEX: "Unisex",
  MEN: "Men",
  WOMEN: "Women",
};
