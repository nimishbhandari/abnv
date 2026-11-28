import type { Offer } from "../types/offer.ts";
import type { PaymentMethod } from "../types/order.ts";
import {
  eligibleUnits,
  isOfferLive,
  offerDiscount,
  offerGroupSize,
  type PricedUnit,
} from "./apply-offer.ts";

export interface PricedLine {
  productId: string;
  categoryId: string | null;
  unitPrice: number;
  mrp: number;
  quantity: number;
}

export interface ShippingRules {
  shippingFee: number;
  freeShippingThreshold: number;
  codFee: number;
}

export interface AppliedOffer {
  offerId: string;
  name: string;
  code: string | null;
  discount: number;
}

/** "Add 1 more to unlock …" hint for the cart. */
export interface OfferNudge {
  offerId: string;
  name: string;
  itemsNeeded: number;
}

export interface CartQuote {
  itemCount: number;
  mrpTotal: number;
  subtotal: number;
  autoOffer: AppliedOffer | null;
  coupon: AppliedOffer | null;
  couponError: string | null;
  discount: number;
  shipping: number;
  codFee: number;
  total: number;
  nudge: OfferNudge | null;
  amountToFreeShipping: number;
}

export interface ComputeCartInput {
  lines: PricedLine[];
  offers: Offer[];
  rules: ShippingRules;
  couponCode?: string | null;
  paymentMethod?: PaymentMethod;
  now?: Date;
}

function toUnits(lines: PricedLine[]): PricedUnit[] {
  return lines.flatMap((line) =>
    Array.from({ length: line.quantity }, () => ({
      productId: line.productId,
      categoryId: line.categoryId,
      price: line.unitPrice,
    })),
  );
}

function bestAutoOffer(
  offers: Offer[],
  units: PricedUnit[],
  subtotal: number,
): AppliedOffer | null {
  let best: AppliedOffer | null = null;
  for (const offer of offers) {
    if (!offer.autoApply || offer.code) continue;
    const discount = offerDiscount(offer, units, subtotal);
    if (discount > 0 && (!best || discount > best.discount)) {
      best = { offerId: offer.id, name: offer.name, code: null, discount };
    }
  }
  return best;
}

function findNudge(offers: Offer[], units: PricedUnit[]): OfferNudge | null {
  let nudge: OfferNudge | null = null;
  for (const offer of offers) {
    const size = offerGroupSize(offer);
    if (!offer.autoApply || offer.code || size <= 1) continue;
    const count = eligibleUnits(offer, units).length;
    const remainder = count % size;
    if (count === 0 || remainder === 0) continue;
    const itemsNeeded = size - remainder;
    if (!nudge || itemsNeeded < nudge.itemsNeeded) {
      nudge = { offerId: offer.id, name: offer.name, itemsNeeded };
    }
  }
  return nudge;
}

/**
 * Prices a cart. The single best automatic offer applies first; a coupon code then either
 * stacks (percentage / flat coupons) or replaces the automatic offer when it is better
 * (bundle / buy-get coupons). The API recomputes this on every order, so the client copy
 * is only ever a preview.
 */
export function computeCart(input: ComputeCartInput): CartQuote {
  const now = input.now ?? new Date();
  const offers = input.offers.filter((offer) => isOfferLive(offer, now));
  const units = toUnits(input.lines);
  const subtotal = units.reduce((sum, unit) => sum + unit.price, 0);
  const mrpTotal = input.lines.reduce((sum, line) => sum + line.mrp * line.quantity, 0);

  let autoOffer = bestAutoOffer(offers, units, subtotal);
  let coupon: AppliedOffer | null = null;
  let couponError: string | null = null;

  const code = input.couponCode?.trim().toUpperCase();
  if (code) {
    const offer = offers.find((candidate) => candidate.code?.toUpperCase() === code);
    if (!offer) {
      couponError = "This code is not valid or has expired.";
    } else if (subtotal < offer.minSubtotal) {
      couponError = `Add items worth ₹${offer.minSubtotal - subtotal} more to use ${code}.`;
    } else {
      const grouped = offer.type === "BUNDLE_PRICE" || offer.type === "BUY_X_GET_Y";
      const base = grouped ? undefined : subtotal - (autoOffer?.discount ?? 0);
      const discount = offerDiscount(offer, units, subtotal, base);
      if (discount <= 0) {
        couponError = `Your bag doesn't qualify for ${code} yet.`;
      } else if (grouped && autoOffer && autoOffer.discount >= discount) {
        couponError = `You already have a better offer applied than ${code}.`;
      } else {
        if (grouped) autoOffer = null;
        coupon = { offerId: offer.id, name: offer.name, code: offer.code, discount };
      }
    }
  }

  const discount = Math.min(subtotal, (autoOffer?.discount ?? 0) + (coupon?.discount ?? 0));
  const afterDiscount = subtotal - discount;
  const freeShipping = afterDiscount >= input.rules.freeShippingThreshold;
  const shipping = units.length === 0 || freeShipping ? 0 : input.rules.shippingFee;
  const codFee = units.length > 0 && input.paymentMethod === "COD" ? input.rules.codFee : 0;

  return {
    itemCount: units.length,
    mrpTotal,
    subtotal,
    autoOffer,
    coupon,
    couponError,
    discount,
    shipping,
    codFee,
    total: afterDiscount + shipping + codFee,
    nudge: findNudge(offers, units),
    amountToFreeShipping: freeShipping ? 0 : input.rules.freeShippingThreshold - afterDiscount,
  };
}
