import { formatPrice, type Variant } from "@abnv/shared";
import styles from "./variant-picker.module.css";

interface VariantPickerProps {
  variants: Variant[];
  selected: Variant;
  onSelect: (variant: Variant) => void;
}

function packLabel(packSize: number) {
  return packSize === 1 ? "Single pair" : `Pack of ${packSize}`;
}

/** Pack-size cards (with per-pair price) and, when the product has sizes, a size row. */
export function VariantPicker({ variants, selected, onSelect }: VariantPickerProps) {
  const packs = [...new Set(variants.map((variant) => variant.packSize))].sort((a, b) => a - b);
  const sizes = [
    ...new Set(variants.map((variant) => variant.size).filter((size): size is string => !!size)),
  ];
  const singlePairPrice = variants.find((variant) => variant.packSize === 1)?.price;

  function pick(packSize: number, size: string | null) {
    const match =
      variants.find((variant) => variant.packSize === packSize && variant.size === size) ??
      variants.find((variant) => variant.packSize === packSize);
    if (match) onSelect(match);
  }

  return (
    <div className={styles.picker}>
      <fieldset className={styles.group}>
        <legend>Choose your pack</legend>
        <div className={styles.packs}>
          {packs.map((packSize) => {
            const variant =
              variants.find((item) => item.packSize === packSize && item.size === selected.size) ??
              variants.find((item) => item.packSize === packSize)!;
            const perPair = Math.round(variant.price / packSize);
            const saving = singlePairPrice ? singlePairPrice * packSize - variant.price : 0;
            const isOn = selected.packSize === packSize;
            return (
              <button
                key={packSize}
                type="button"
                className={isOn ? styles.packOn : styles.pack}
                onClick={() => pick(packSize, selected.size)}
                aria-pressed={isOn}
              >
                {saving > 0 && <span className={styles.save}>Save {formatPrice(saving)}</span>}
                <strong>{packLabel(packSize)}</strong>
                <span className={styles.packPrice}>{formatPrice(variant.price)}</span>
                <small>{formatPrice(perPair)} / pair</small>
              </button>
            );
          })}
        </div>
      </fieldset>

      {sizes.length > 0 && (
        <fieldset className={styles.group}>
          <legend>Size</legend>
          <div className={styles.sizes}>
            {sizes.map((size) => {
              const variant = variants.find(
                (item) => item.size === size && item.packSize === selected.packSize,
              );
              const isOn = selected.size === size;
              return (
                <button
                  key={size}
                  type="button"
                  className={isOn ? styles.sizeOn : styles.size}
                  onClick={() => pick(selected.packSize, size)}
                  disabled={!variant || variant.stock === 0}
                  aria-pressed={isOn}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
    </div>
  );
}
