import { useParams } from "react-router";
import { FilterBar } from "../components/product/filter-bar.tsx";
import { ProductGrid } from "../components/product/product-grid.tsx";
import { Button } from "../components/ui/button.tsx";
import { PageState } from "../components/ui/page-state.tsx";
import { useCatalog } from "../hooks/use-catalog.ts";
import { useProductFilters } from "../hooks/use-product-filters.ts";
import { NotFoundPage } from "./not-found-page.tsx";
import styles from "./shop-page.module.css";

export function ShopPage() {
  const { categorySlug } = useParams();
  const { catalog } = useCatalog();
  const category = catalog?.categories.find((item) => item.slug === categorySlug) ?? null;
  const { filters, results, setFilter, clear, activeCount, shouldFocusSearch } = useProductFilters(
    catalog?.products ?? [],
    category?.id ?? null,
  );

  if (!catalog) return null;
  if (categorySlug && !category) return <NotFoundPage />;

  return (
    <div className={styles.page}>
      <header className={styles.banner} style={{ background: category?.color ?? "var(--tomato)" }}>
        <p className={styles.crumb}>Shop {category ? `/ ${category.name}` : ""}</p>
        <h1>{category ? category.name : "All the socks"}</h1>
        <p>
          {category
            ? category.description
            : "Every design we make, in singles and money-saving packs."}
        </p>
      </header>

      <FilterBar
        filters={filters}
        onChange={setFilter}
        onClear={clear}
        activeCount={activeCount}
        resultCount={results.length}
        autoFocusSearch={shouldFocusSearch}
      />

      {results.length > 0 ? (
        <ProductGrid products={results} />
      ) : (
        <PageState
          title="No socks match that"
          message="Try a different search or clear the filters — there's a pair for everyone."
          action={<Button onClick={clear}>Clear filters</Button>}
        />
      )}
    </div>
  );
}
