import { Link } from "react-router";
import { formatPrice, percentOff, type Product } from "@abnv/shared";
import { SockArt, SockStack } from "@abnv/ui";
import { useCart } from "../../state/use-cart.ts";
import { Icon } from "@abnv/ui";
import styles from "./product-card.module.css";

interface ProductCardProps {
  product: Product;
  /** Card background; defaults to a colour picked from the sock itself. */
  tint?: string;
}

const TINTS = ["#ffe58a", "#ffd0c2", "#c7f5df", "#d6e1ff", "#ecdcff", "#ffd6e8"];

function tintFor(product: Product): string {
  const seed = Array.from(product.slug).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return TINTS[seed % TINTS.length];
}

export function ProductCard({ product, tint }: ProductCardProps) {
  const { add } = useCart();
  const cheapest = product.variants.reduce(
    (best, variant) => (variant.price < best.price ? variant : best),
    product.variants[0],
  );
  const biggestPack = Math.max(...product.variants.map((variant) => variant.packSize));
  const soldOut = product.variants.every((variant) => variant.stock === 0);
  const hasOptions = product.variants.length > 1;
  const discount = percentOff(cheapest.mrp, cheapest.price);

  return (
    <article className={styles.card}>
      <Link
        to={`/products/${product.slug}`}
        className={styles.media}
        style={{ background: tint ?? tintFor(product) }}
      >
        <div className={styles.front}>
          <SockArt art={product.art} length={product.length} title={product.name} />
        </div>
        <div className={styles.back} aria-hidden="true">
          <SockStack art={product.art} length={product.length} count={Math.max(2, biggestPack)} />
        </div>
        <div className={styles.badges}>
          {product.badges.slice(0, 2).map((badge, index) => (
            <span key={badge} className={index === 0 ? styles.badge : styles.badgeAlt}>
              {badge}
            </span>
          ))}
        </div>
        {discount > 0 && <span className={styles.sticker}>−{discount}%</span>}
      </Link>

      <div className={styles.body}>
        <Link to={`/products/${product.slug}`} className={styles.name}>
          {product.name}
        </Link>
        <div className={styles.priceRow}>
          <span className={styles.price}>
            {hasOptions && <small>from </small>}
            {formatPrice(cheapest.price)}
          </span>
          {cheapest.mrp > cheapest.price && (
            <s className={styles.mrp}>{formatPrice(cheapest.mrp)}</s>
          )}
        </div>
        {biggestPack > 1 && (
          <span className={styles.packs}>Single & packs up to {biggestPack}</span>
        )}
      </div>

      <button
        className={styles.add}
        disabled={soldOut}
        onClick={() => {
          const firstInStock = product.variants.find((variant) => variant.stock > 0);
          if (firstInStock) add(firstInStock.id);
        }}
      >
        {soldOut ? (
          "Sold out"
        ) : (
          <>
            Add to bag <Icon name="bag" size={18} />
          </>
        )}
      </button>
    </article>
  );
}
