import { Link } from "react-router";
import type { Product } from "@abnv/shared";
import { SockArt } from "@abnv/ui";
import { SectionHeading } from "./section-heading.tsx";
import styles from "./sock-wall.module.css";

/** A playful wall of every design — the lookbook until we have photos. */
export function SockWall({ products }: { products: Product[] }) {
  return (
    <section className={styles.section}>
      <SectionHeading eyebrow="The sock wall" title="Find your pair" />
      <div className={styles.wall}>
        {products.map((product, index) => (
          <Link
            key={product.id}
            to={`/products/${product.slug}`}
            className={styles.peg}
            style={{ rotate: `${((index * 37) % 24) - 12}deg` }}
            title={product.name}
          >
            <SockArt
              art={product.art}
              length={product.length}
              flip={index % 3 === 0}
              title={product.name}
            />
            <span className={styles.label}>{product.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
