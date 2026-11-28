import { Link } from "react-router";
import type { Category, Product } from "@abnv/shared";
import { SockArt } from "@abnv/ui";
import { SectionHeading } from "./section-heading.tsx";
import styles from "./category-tiles.module.css";

interface CategoryTilesProps {
  categories: Category[];
  products: Product[];
}

export function CategoryTiles({ categories, products }: CategoryTilesProps) {
  return (
    <section className={styles.section}>
      <SectionHeading eyebrow="Shop by vibe" title="Pick your personality" />
      <div className={styles.grid}>
        {categories.map((category, index) => {
          const hero = products.find((product) => product.categoryId === category.id);
          const count = products.filter((product) => product.categoryId === category.id).length;
          return (
            <Link
              key={category.id}
              to={`/shop/${category.slug}`}
              className={styles.tile}
              style={{ background: category.color, rotate: `${index % 2 === 0 ? -1 : 1}deg` }}
            >
              <div className={styles.text}>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
                <span className={styles.count}>{count} styles →</span>
              </div>
              {hero && (
                <div className={styles.sock}>
                  <SockArt art={hero.art} length={hero.length} title={hero.name} />
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
