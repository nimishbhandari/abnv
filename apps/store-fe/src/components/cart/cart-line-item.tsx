import { Link } from "react-router";
import { formatPrice, type CartLine } from "@abnv/shared";
import { SockStack } from "@abnv/ui";
import type { CatalogView } from "../../hooks/use-catalog.ts";
import { useCart } from "../../state/use-cart.ts";
import { Icon } from "@abnv/ui";
import { QuantityStepper } from "../ui/quantity-stepper.tsx";
import styles from "./cart-line-item.module.css";

interface CartLineItemProps {
  line: CartLine;
  catalog: CatalogView;
  onNavigate?: () => void;
}

export function CartLineItem({ line, catalog, onNavigate }: CartLineItemProps) {
  const { setQuantity, remove } = useCart();
  const found = catalog.variantIndex.get(line.variantId);
  if (!found) return null;
  const { product, variantIndex } = found;
  const variant = product.variants[variantIndex];
  const lowStock = variant.stock < line.quantity;

  return (
    <li className={styles.line}>
      <Link to={`/products/${product.slug}`} className={styles.thumb} onClick={onNavigate}>
        <SockStack
          art={product.art}
          length={product.length}
          count={variant.packSize}
          title={product.name}
        />
      </Link>
      <div className={styles.info}>
        <Link to={`/products/${product.slug}`} className={styles.name} onClick={onNavigate}>
          {product.name}
        </Link>
        <span className={styles.variant}>{variant.title}</span>
        <div className={styles.row}>
          <QuantityStepper
            size="sm"
            value={line.quantity}
            max={Math.max(1, variant.stock)}
            onChange={(quantity) => setQuantity(line.variantId, quantity)}
          />
          <span className={styles.price}>
            {formatPrice(variant.price * line.quantity)}
            {variant.mrp > variant.price && <s>{formatPrice(variant.mrp * line.quantity)}</s>}
          </span>
        </div>
        {lowStock && (
          <span className={styles.warn}>
            Only {variant.stock} left — please reduce the quantity.
          </span>
        )}
      </div>
      <button
        className={styles.remove}
        onClick={() => remove(line.variantId)}
        aria-label={`Remove ${product.name}`}
      >
        <Icon name="trash" size={18} />
      </button>
    </li>
  );
}
