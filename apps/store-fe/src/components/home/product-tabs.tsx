import { useState } from "react";
import type { Product } from "@abnv/shared";
import { ProductCard } from "../product/product-card.tsx";
import { ButtonLink } from "../ui/button-link.tsx";
import { SectionHeading } from "./section-heading.tsx";
import styles from "./product-tabs.module.css";

const TABS = [
  { key: "bestseller", label: "Bestsellers" },
  { key: "new", label: "New arrivals" },
  { key: "sale", label: "On sale" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

/** Tabbed, horizontally scrolling shelf of products picked by tag. */
export function ProductTabs({ products }: { products: Product[] }) {
  const [tab, setTab] = useState<TabKey>("bestseller");
  const shown = products.filter((product) => product.tags.includes(tab));
  const list = shown.length > 0 ? shown : products.slice(0, 8);

  return (
    <section className={styles.section}>
      <SectionHeading
        eyebrow="Trending now"
        title="Fresh off the needles"
        action={
          <ButtonLink to={`/shop?tag=${tab}`} variant="light" size="sm">
            See all
          </ButtonLink>
        }
      />
      <div className={styles.tabs} role="tablist">
        {TABS.map((item) => (
          <button
            key={item.key}
            role="tab"
            aria-selected={tab === item.key}
            className={tab === item.key ? styles.tabActive : styles.tab}
            onClick={() => setTab(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className={styles.shelf}>
        {list.map((product) => (
          <div key={product.id} className={styles.slot}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
