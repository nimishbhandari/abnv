import { computeCart, type CartLine, type CartQuote, type PaymentMethod } from "@abnv/shared";
import type { Company } from "../generated/prisma/client.ts";
import type { Db, Tx } from "../db.ts";
import { badRequest } from "../lib/http-error.ts";
import { toOffer, toSettings } from "../mappers/catalog-mapper.ts";

export interface ResolvedLine {
  variantId: string;
  productId: string;
  productName: string;
  variantTitle: string;
  unitPrice: number;
  quantity: number;
  stock: number;
}

export interface PricedCart {
  quote: CartQuote;
  lines: ResolvedLine[];
}

interface QuoteRequest {
  items: CartLine[];
  couponCode?: string | null;
  paymentMethod?: PaymentMethod;
}

/** Prices a cart from database prices (never from what the browser sent). */
export async function priceCart(
  client: Db | Tx,
  company: Company,
  request: QuoteRequest,
): Promise<PricedCart> {
  const merged = new Map<string, number>();
  for (const item of request.items)
    merged.set(item.variantId, (merged.get(item.variantId) ?? 0) + item.quantity);

  const variants = await client.variant.findMany({
    where: { id: { in: [...merged.keys()] }, product: { companyId: company.id, isActive: true } },
    include: { product: true },
  });
  if (variants.length !== merged.size) {
    throw badRequest("Some items in your bag are no longer available. Please refresh your bag.");
  }

  const lines: ResolvedLine[] = variants.map((variant) => ({
    variantId: variant.id,
    productId: variant.productId,
    productName: variant.product.name,
    variantTitle: variant.title,
    unitPrice: variant.price,
    quantity: merged.get(variant.id) ?? 0,
    stock: variant.stock,
  }));

  const offers = await client.offer.findMany({ where: { companyId: company.id, isActive: true } });
  const settings = toSettings(company.settings);
  const categoryOf = new Map(variants.map((variant) => [variant.id, variant.product.categoryId]));
  const mrpOf = new Map(variants.map((variant) => [variant.id, variant.mrp]));

  const quote = computeCart({
    lines: lines.map((line) => ({
      productId: line.productId,
      categoryId: categoryOf.get(line.variantId) ?? null,
      unitPrice: line.unitPrice,
      mrp: mrpOf.get(line.variantId) ?? line.unitPrice,
      quantity: line.quantity,
    })),
    offers: offers.map(toOffer),
    rules: settings,
    couponCode: request.couponCode,
    paymentMethod: request.paymentMethod,
  });
  return { quote, lines };
}
