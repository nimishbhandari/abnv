import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import type { Product } from "@abnv/shared";
import { storeApi, type Catalog } from "../api/store-api.ts";

export interface CatalogView extends Catalog {
  productById: Map<string, Product>;
  variantIndex: Map<string, { product: Product; variantIndex: number }>;
}

/** The whole catalog in one cached request — a sock store's catalog is small. */
export function useCatalog() {
  const query = useQuery({ queryKey: ["catalog"], queryFn: storeApi.catalog, staleTime: 60_000 });

  const view = useMemo<CatalogView | undefined>(() => {
    if (!query.data) return undefined;
    const productById = new Map(query.data.products.map((product) => [product.id, product]));
    const variantIndex = new Map<string, { product: Product; variantIndex: number }>();
    for (const product of query.data.products) {
      product.variants.forEach((variant, index) =>
        variantIndex.set(variant.id, { product, variantIndex: index }),
      );
    }
    return { ...query.data, productById, variantIndex };
  }, [query.data]);

  return { catalog: view, isLoading: query.isLoading, error: query.error };
}
