import type { Category, Offer, Product, SockArt, StoreSettings, Variant } from "@abnv/shared";
import type {
  Category as CategoryRow,
  Offer as OfferRow,
  Product as ProductRow,
  Variant as VariantRow,
} from "../generated/prisma/client.ts";

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "abnv",
  tagline: "Socks with something to say.",
  announcements: ["Free shipping over ₹799", "Cash on delivery available", "Easy 7-day exchanges"],
  shippingFee: 79,
  freeShippingThreshold: 799,
  codFee: 0,
  supportEmail: "",
  supportPhone: "",
  instagram: "",
};

export function toSettings(json: unknown): StoreSettings {
  return { ...DEFAULT_SETTINGS, ...(json as Partial<StoreSettings>) };
}

export function toVariant(row: VariantRow): Variant {
  return {
    id: row.id,
    sku: row.sku,
    title: row.title,
    packSize: row.packSize,
    size: row.size,
    mrp: row.mrp,
    price: row.price,
    stock: row.stock,
  };
}

export function toProduct(row: ProductRow & { variants: VariantRow[] }): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    categoryId: row.categoryId,
    length: row.length,
    gender: row.gender,
    badges: row.badges,
    tags: row.tags,
    art: row.art as unknown as SockArt,
    images: row.images,
    isActive: row.isActive,
    isFeatured: row.isFeatured,
    variants: [...row.variants].sort((a, b) => a.position - b.position).map(toVariant),
    createdAt: row.createdAt.toISOString(),
  };
}

export function toCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    color: row.color,
    sortOrder: row.sortOrder,
  };
}

export function toOffer(row: OfferRow): Offer {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    code: row.code,
    type: row.type,
    scope: row.scope,
    targetIds: row.targetIds,
    quantity: row.quantity,
    bundlePrice: row.bundlePrice,
    buyQuantity: row.buyQuantity,
    getQuantity: row.getQuantity,
    percent: row.percent,
    amount: row.amount,
    minSubtotal: row.minSubtotal,
    maxDiscount: row.maxDiscount,
    autoApply: row.autoApply,
    isActive: row.isActive,
    isFeatured: row.isFeatured,
    startsAt: row.startsAt?.toISOString() ?? null,
    endsAt: row.endsAt?.toISOString() ?? null,
  };
}
