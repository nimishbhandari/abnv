import { describe, expect, it } from "vite-plus/test";
import type { Offer } from "../types/offer.ts";
import { computeCart, type PricedLine } from "./compute-cart.ts";

const rules = { shippingFee: 79, freeShippingThreshold: 999, codFee: 0 };

function offer(overrides: Partial<Offer>): Offer {
  return {
    id: "offer",
    name: "Offer",
    description: "",
    code: null,
    type: "BUNDLE_PRICE",
    scope: "ALL",
    targetIds: [],
    quantity: 3,
    bundlePrice: 799,
    buyQuantity: 0,
    getQuantity: 0,
    percent: 0,
    amount: 0,
    minSubtotal: 0,
    maxDiscount: null,
    autoApply: true,
    isActive: true,
    isFeatured: false,
    startsAt: null,
    endsAt: null,
    ...overrides,
  };
}

function line(productId: string, unitPrice: number, quantity = 1): PricedLine {
  return { productId, categoryId: "everyday", unitPrice, mrp: unitPrice * 2, quantity };
}

describe("computeCart", () => {
  it("prices any-3 bundles and nudges toward the next bundle", () => {
    const quote = computeCart({
      lines: [line("a", 349, 2), line("b", 399, 2)],
      offers: [offer({ id: "any3" })],
      rules,
    });
    expect(quote.subtotal).toBe(1496);
    // groups the three most expensive: 399 + 399 + 349 = 1147 → 799
    expect(quote.discount).toBe(348);
    expect(quote.nudge).toEqual({ offerId: "any3", name: "Offer", itemsNeeded: 2 });
    expect(quote.shipping).toBe(0);
  });

  it("makes the cheapest item free on buy-2-get-1", () => {
    const quote = computeCart({
      lines: [line("a", 300), line("b", 400), line("c", 500)],
      offers: [offer({ type: "BUY_X_GET_Y", buyQuantity: 2, getQuantity: 1 })],
      rules,
    });
    expect(quote.discount).toBe(300);
  });

  it("stacks a percentage coupon on the automatic offer", () => {
    const quote = computeCart({
      lines: [line("a", 400, 3)],
      offers: [
        offer({ id: "any3" }),
        offer({ id: "save10", code: "SAVE10", type: "PERCENT_OFF", percent: 10, autoApply: false }),
      ],
      couponCode: "save10",
      rules,
    });
    expect(quote.autoOffer?.discount).toBe(401);
    expect(quote.coupon?.discount).toBe(80);
    expect(quote.total).toBe(1200 - 481 + 79);
  });

  it("rejects unknown codes and respects minimum subtotal", () => {
    const flat = offer({
      code: "FLAT100",
      type: "FLAT_OFF",
      amount: 100,
      minSubtotal: 999,
      autoApply: false,
    });
    expect(
      computeCart({ lines: [line("a", 300)], offers: [flat], couponCode: "NOPE", rules })
        .couponError,
    ).toMatch(/not valid/);
    expect(
      computeCart({ lines: [line("a", 300)], offers: [flat], couponCode: "FLAT100", rules })
        .couponError,
    ).toMatch(/₹699/);
  });

  it("only counts items in the offer's categories", () => {
    const quote = computeCart({
      lines: [line("a", 400, 3)],
      offers: [offer({ scope: "CATEGORIES", targetIds: ["sports"] })],
      rules,
    });
    expect(quote.discount).toBe(0);
  });
});
