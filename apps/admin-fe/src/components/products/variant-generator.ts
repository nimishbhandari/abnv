import type { VariantInput } from "@abnv/shared";

export interface GeneratorOptions {
  slug: string;
  singlePrice: number;
  packs: number[];
  sizes: string[];
  stock: number;
}

/** Pack discount per pair: packs get cheaper per pair, like most sock stores. */
const PER_PAIR_FACTOR: Record<number, number> = {
  1: 1,
  2: 0.93,
  3: 0.87,
  5: 0.8,
  7: 0.75,
  10: 0.7,
};

const roundPrice = (value: number) => Math.max(9, Math.round(value / 10) * 10 - 1);

/** Builds one variant per pack × size so admins don't type every row by hand. */
export function generateVariants(options: GeneratorOptions): VariantInput[] {
  const sizes = options.sizes.length > 0 ? options.sizes : [null];
  return options.packs.flatMap((packSize) =>
    sizes.map((size) => {
      const price = roundPrice(
        options.singlePrice * packSize * (PER_PAIR_FACTOR[packSize] ?? 0.75),
      );
      const label = packSize === 1 ? "Single pair" : `Pack of ${packSize}`;
      return {
        sku: `${options.slug || "sock"}-${packSize}${size ? `-${size.split(" ")[0]}` : ""}`.toUpperCase(),
        title: size ? `${label} · ${size}` : label,
        packSize,
        size,
        price,
        mrp: roundPrice(price * 1.8),
        stock: options.stock,
      };
    }),
  );
}
