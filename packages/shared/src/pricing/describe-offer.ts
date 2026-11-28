import type { Offer } from "../types/offer.ts";
import { formatPrice } from "../format.ts";

/** Short customer-facing headline, e.g. "Any 3 for ₹799". */
export function describeOffer(offer: Offer): string {
  switch (offer.type) {
    case "BUNDLE_PRICE":
      return `Any ${offer.quantity} for ${formatPrice(offer.bundlePrice)}`;
    case "BUY_X_GET_Y":
      return `Buy ${offer.buyQuantity} Get ${offer.getQuantity} Free`;
    case "PERCENT_OFF":
      return `${offer.percent}% off`;
    case "FLAT_OFF":
      return `${formatPrice(offer.amount)} off`;
  }
}

/** Longer line with the conditions, e.g. "On orders above ₹999 · up to ₹200". */
export function describeOfferTerms(offer: Offer): string {
  const terms: string[] = [];
  if (offer.minSubtotal > 0) terms.push(`On orders above ${formatPrice(offer.minSubtotal)}`);
  if (offer.maxDiscount !== null) terms.push(`up to ${formatPrice(offer.maxDiscount)} off`);
  if (offer.scope !== "ALL") terms.push("on selected styles");
  if (offer.code) terms.push(`use code ${offer.code}`);
  else if (offer.autoApply) terms.push("applied automatically");
  return terms.join(" · ");
}
