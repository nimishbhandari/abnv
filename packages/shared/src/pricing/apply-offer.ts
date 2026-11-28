import type { Offer } from "../types/offer.ts";

/** One purchasable unit in the cart (a line with quantity 3 becomes three units). */
export interface PricedUnit {
  productId: string;
  categoryId: string | null;
  price: number;
}

export function isOfferLive(offer: Offer, now: Date): boolean {
  if (!offer.isActive) return false;
  if (offer.startsAt && new Date(offer.startsAt) > now) return false;
  if (offer.endsAt && new Date(offer.endsAt) < now) return false;
  return true;
}

export function isUnitEligible(offer: Offer, unit: PricedUnit): boolean {
  if (offer.scope === "ALL") return true;
  if (offer.scope === "PRODUCTS") return offer.targetIds.includes(unit.productId);
  return unit.categoryId !== null && offer.targetIds.includes(unit.categoryId);
}

/** Units the offer applies to, most expensive first so grouped offers favour the customer. */
export function eligibleUnits(offer: Offer, units: PricedUnit[]): PricedUnit[] {
  return units.filter((unit) => isUnitEligible(offer, unit)).sort((a, b) => b.price - a.price);
}

/** Units per "group" for offers that need a set number of items, else 0. */
export function offerGroupSize(offer: Offer): number {
  if (offer.type === "BUNDLE_PRICE") return Math.max(1, offer.quantity);
  if (offer.type === "BUY_X_GET_Y") return Math.max(1, offer.buyQuantity + offer.getQuantity);
  return 0;
}

function bundleDiscount(offer: Offer, units: PricedUnit[]): number {
  const size = offerGroupSize(offer);
  let discount = 0;
  for (let start = 0; start + size <= units.length; start += size) {
    const groupSum = units.slice(start, start + size).reduce((sum, unit) => sum + unit.price, 0);
    discount += Math.max(0, groupSum - offer.bundlePrice);
  }
  return discount;
}

function buyGetDiscount(offer: Offer, units: PricedUnit[]): number {
  const size = offerGroupSize(offer);
  let discount = 0;
  for (let start = 0; start + size <= units.length; start += size) {
    const group = units.slice(start, start + size);
    discount += group.slice(size - offer.getQuantity).reduce((sum, unit) => sum + unit.price, 0);
  }
  return discount;
}

/**
 * Discount (whole rupees) this offer gives on the given units. `base` is the amount the
 * percentage/flat offers work on, so a coupon can stack on top of an automatic offer.
 */
export function offerDiscount(
  offer: Offer,
  units: PricedUnit[],
  subtotal: number,
  base?: number,
): number {
  if (subtotal < offer.minSubtotal) return 0;
  const eligible = eligibleUnits(offer, units);
  if (eligible.length === 0) return 0;
  const eligibleSum = eligible.reduce((sum, unit) => sum + unit.price, 0);
  const workingBase = Math.min(eligibleSum, base ?? eligibleSum);

  let discount = 0;
  switch (offer.type) {
    case "BUNDLE_PRICE":
      discount = bundleDiscount(offer, eligible);
      break;
    case "BUY_X_GET_Y":
      discount = buyGetDiscount(offer, eligible);
      break;
    case "PERCENT_OFF":
      discount = Math.round((workingBase * offer.percent) / 100);
      break;
    case "FLAT_OFF":
      discount = Math.min(offer.amount, workingBase);
      break;
  }
  if (offer.maxDiscount !== null) discount = Math.min(discount, offer.maxDiscount);
  return Math.max(0, Math.min(discount, subtotal));
}
