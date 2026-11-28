export const OFFER_TYPES = ["BUNDLE_PRICE", "BUY_X_GET_Y", "PERCENT_OFF", "FLAT_OFF"] as const;
/**
 * BUNDLE_PRICE  "any {quantity} for ₹{bundlePrice}"
 * BUY_X_GET_Y   "buy {buyQuantity} get {getQuantity} free" (cheapest items are free)
 * PERCENT_OFF   "{percent}% off", optionally capped by maxDiscount
 * FLAT_OFF      "₹{amount} off"
 * Every type honours minSubtotal and the scope (all products, some categories, some products).
 */
export type OfferType = (typeof OFFER_TYPES)[number];

export const OFFER_SCOPES = ["ALL", "CATEGORIES", "PRODUCTS"] as const;
export type OfferScope = (typeof OFFER_SCOPES)[number];

export interface Offer {
  id: string;
  name: string;
  description: string;
  /** Null for offers that apply automatically without a code. */
  code: string | null;
  type: OfferType;
  scope: OfferScope;
  targetIds: string[];
  quantity: number;
  bundlePrice: number;
  buyQuantity: number;
  getQuantity: number;
  percent: number;
  amount: number;
  minSubtotal: number;
  maxDiscount: number | null;
  autoApply: boolean;
  isActive: boolean;
  /** Shown as a banner/card on the storefront home page. */
  isFeatured: boolean;
  startsAt: string | null;
  endsAt: string | null;
}

export const OFFER_TYPE_LABELS: Record<OfferType, string> = {
  BUNDLE_PRICE: "Any N for a fixed price",
  BUY_X_GET_Y: "Buy X get Y free",
  PERCENT_OFF: "Percentage off",
  FLAT_OFF: "Flat amount off",
};
