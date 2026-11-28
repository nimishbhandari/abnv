import type { Product } from "@abnv/shared";
import { ProductCard } from "./product-card.tsx";
import styles from "./product-grid.module.css";

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className={styles.grid}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
