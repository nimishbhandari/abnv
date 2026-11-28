import { useMemo } from "react";
import { useSearchParams } from "react-router";
import type { Gender, Product, SockLength } from "@abnv/shared";

export type SortKey = "featured" | "price-asc" | "price-desc" | "newest";

export interface ProductFilters {
  q: string;
  length: SockLength | "";
  gender: Gender | "";
  tag: string;
  sort: SortKey;
}

const minPrice = (product: Product) =>
  Math.min(...product.variants.map((variant) => variant.price));

/** Shop filters live in the URL so links like /shop?tag=sale are shareable. */
export function useProductFilters(products: Product[], categoryId: string | null) {
  const [params, setParams] = useSearchParams();

  const filters: ProductFilters = {
    q: params.get("q") ?? "",
    length: (params.get("length") as SockLength | null) ?? "",
    gender: (params.get("gender") as Gender | null) ?? "",
    tag: params.get("tag") ?? "",
    sort: (params.get("sort") as SortKey | null) ?? "featured",
  };

  const results = useMemo(() => {
    const query = filters.q.trim().toLowerCase();
    const list = products.filter((product) => {
      if (categoryId && product.categoryId !== categoryId) return false;
      if (filters.length && product.length !== filters.length) return false;
      if (filters.gender && product.gender !== filters.gender && product.gender !== "UNISEX")
        return false;
      if (filters.tag && !product.tags.includes(filters.tag)) return false;
      if (
        query &&
        !`${product.name} ${product.description} ${product.tags.join(" ")}`
          .toLowerCase()
          .includes(query)
      ) {
        return false;
      }
      return true;
    });
    switch (filters.sort) {
      case "price-asc":
        return list.sort((a, b) => minPrice(a) - minPrice(b));
      case "price-desc":
        return list.sort((a, b) => minPrice(b) - minPrice(a));
      case "newest":
        return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      default:
        return list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
  }, [products, categoryId, filters.q, filters.length, filters.gender, filters.tag, filters.sort]);

  function setFilter(key: keyof ProductFilters, value: string) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete("focus");
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  }

  const clear = () => setParams({}, { replace: true });
  const activeCount = [filters.length, filters.gender, filters.tag, filters.q].filter(
    Boolean,
  ).length;
  const shouldFocusSearch = params.get("focus") === "search";

  return { filters, results, setFilter, clear, activeCount, shouldFocusSearch };
}
