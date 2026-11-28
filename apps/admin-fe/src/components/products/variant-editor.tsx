import { useState } from "react";
import type { VariantInput } from "@abnv/shared";
import { Button } from "../ui/button.tsx";
import form from "../ui/form.module.css";
import { generateVariants } from "./variant-generator.ts";
import styles from "./variant-editor.module.css";

interface VariantEditorProps {
  slug: string;
  variants: VariantInput[];
  onChange: (variants: VariantInput[]) => void;
}

const PACK_CHOICES = [1, 2, 3, 5, 7, 10];
const DEFAULT_SIZES = "S · UK 4–6, M · UK 7–9, L · UK 10–12";

/** Variant table (pack size, size, MRP, price, stock, SKU) with a quick generator. */
export function VariantEditor({ slug, variants, onChange }: VariantEditorProps) {
  const [packs, setPacks] = useState<number[]>([1, 3, 5]);
  const [useSizes, setUseSizes] = useState(false);
  const [sizes, setSizes] = useState(DEFAULT_SIZES);
  const [singlePrice, setSinglePrice] = useState(299);
  const [stock, setStock] = useState(50);

  function update(index: number, patch: Partial<VariantInput>) {
    onChange(
      variants.map((variant, position) =>
        position === index ? { ...variant, ...patch } : variant,
      ),
    );
  }

  function generate() {
    if (variants.length > 0 && !window.confirm("Replace the current variants with generated ones?"))
      return;
    const sizeList = useSizes
      ? sizes
          .split(",")
          .map((size) => size.trim())
          .filter(Boolean)
      : [];
    onChange(generateVariants({ slug, singlePrice, packs, sizes: sizeList, stock }));
  }

  const blank: VariantInput = {
    sku: "",
    title: "Single pair",
    packSize: 1,
    size: null,
    mrp: 499,
    price: 299,
    stock: 0,
  };
  const num = (value: string) => Math.max(0, Math.round(Number(value) || 0));

  return (
    <section className={form.card}>
      <h2>Packs, sizes & prices</h2>
      <p className={form.cardHint}>
        Each row is something a customer can buy: a single pair or a pack, optionally in a size.
      </p>

      <details className={styles.generator} open={variants.length === 0}>
        <summary>Quick-create variants</summary>
        <div className={styles.genBody}>
          <div className={styles.packs}>
            <span>Packs:</span>
            {PACK_CHOICES.map((pack) => (
              <label key={pack} className={form.check}>
                <input
                  type="checkbox"
                  checked={packs.includes(pack)}
                  onChange={(event) =>
                    setPacks(
                      event.target.checked
                        ? [...packs, pack].sort((a, b) => a - b)
                        : packs.filter((item) => item !== pack),
                    )
                  }
                />
                {pack === 1 ? "Single" : `Pack of ${pack}`}
              </label>
            ))}
          </div>
          <label className={form.check}>
            <input
              type="checkbox"
              checked={useSizes}
              onChange={(event) => setUseSizes(event.target.checked)}
            />{" "}
            Has sizes
          </label>
          {useSizes && (
            <input
              className={form.input}
              value={sizes}
              onChange={(event) => setSizes(event.target.value)}
              aria-label="Sizes, comma separated"
            />
          )}
          <div className={form.grid}>
            <label className={form.field}>
              Single pair price (₹)
              <input
                className={form.input}
                type="number"
                value={singlePrice}
                onChange={(event) => setSinglePrice(num(event.target.value))}
              />
            </label>
            <label className={form.field}>
              Stock per variant
              <input
                className={form.input}
                type="number"
                value={stock}
                onChange={(event) => setStock(num(event.target.value))}
              />
            </label>
          </div>
          <div>
            <Button variant="secondary" onClick={generate} disabled={packs.length === 0}>
              Generate{" "}
              {packs.length *
                (useSizes
                  ? Math.max(1, sizes.split(",").filter((size) => size.trim()).length)
                  : 1)}{" "}
              variants
            </Button>
          </div>
        </div>
      </details>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Title</th>
              <th>Pack</th>
              <th>Size</th>
              <th>MRP ₹</th>
              <th>Price ₹</th>
              <th>Stock</th>
              <th>SKU</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {variants.map((variant, index) => (
              <tr key={variant.id ?? `new-${index}`}>
                <td>
                  <input
                    className={form.input}
                    value={variant.title}
                    onChange={(event) => update(index, { title: event.target.value })}
                  />
                </td>
                <td>
                  <input
                    className={`${form.input} ${styles.small}`}
                    type="number"
                    min={1}
                    value={variant.packSize}
                    onChange={(event) =>
                      update(index, { packSize: Math.max(1, num(event.target.value)) })
                    }
                  />
                </td>
                <td>
                  <input
                    className={form.input}
                    value={variant.size ?? ""}
                    placeholder="Free size"
                    onChange={(event) => update(index, { size: event.target.value || null })}
                  />
                </td>
                <td>
                  <input
                    className={`${form.input} ${styles.small}`}
                    type="number"
                    value={variant.mrp}
                    onChange={(event) => update(index, { mrp: num(event.target.value) })}
                  />
                </td>
                <td>
                  <input
                    className={`${form.input} ${styles.small} ${variant.price > variant.mrp ? styles.bad : ""}`}
                    type="number"
                    value={variant.price}
                    onChange={(event) => update(index, { price: num(event.target.value) })}
                  />
                </td>
                <td>
                  <input
                    className={`${form.input} ${styles.small} ${variant.stock <= 10 ? styles.warn : ""}`}
                    type="number"
                    value={variant.stock}
                    onChange={(event) => update(index, { stock: num(event.target.value) })}
                  />
                </td>
                <td>
                  <input
                    className={form.input}
                    value={variant.sku}
                    onChange={(event) => update(index, { sku: event.target.value })}
                  />
                </td>
                <td>
                  <Button
                    variant="ghost"
                    small
                    onClick={() => onChange(variants.filter((_, position) => position !== index))}
                    aria-label="Remove variant"
                  >
                    ✕
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div>
        <Button
          variant="secondary"
          small
          onClick={() =>
            onChange([
              ...variants,
              { ...blank, sku: `${slug}-${variants.length + 1}`.toUpperCase() },
            ])
          }
        >
          + Add variant
        </Button>
      </div>
    </section>
  );
}
