import { useState } from "react";
import { formatPrice, type CartLine, type Product } from "@abnv/shared";
import { Button } from "../ui/button.tsx";
import form from "../ui/form.module.css";
import table from "../ui/table.module.css";

interface OrderItemsPickerProps {
  products: Product[];
  lines: CartLine[];
  onChange: (lines: CartLine[]) => void;
}

/** Pick variants and quantities for a manually entered order. */
export function OrderItemsPicker({ products, lines, onChange }: OrderItemsPickerProps) {
  const [variantId, setVariantId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const lookup = new Map(
    products.flatMap((product) =>
      product.variants.map((variant) => [variant.id, { product, variant }] as const),
    ),
  );

  function add() {
    if (!variantId) return;
    const existing = lines.find((line) => line.variantId === variantId);
    onChange(
      existing
        ? lines.map((line) =>
            line.variantId === variantId ? { ...line, quantity: line.quantity + quantity } : line,
          )
        : [...lines, { variantId, quantity }],
    );
    setVariantId("");
    setQuantity(1);
  }

  return (
    <div className={form.card}>
      <h2>Items</h2>
      <div className={form.grid3}>
        <select
          className={`${form.input} ${form.full}`}
          value={variantId}
          onChange={(event) => setVariantId(event.target.value)}
          style={{ gridColumn: "span 2" }}
        >
          <option value="">Choose a product…</option>
          {products.map((product) => (
            <optgroup key={product.id} label={product.name}>
              {product.variants.map((variant) => (
                <option key={variant.id} value={variant.id} disabled={variant.stock === 0}>
                  {variant.title} — {formatPrice(variant.price)} ({variant.stock} in stock)
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            className={form.input}
            type="number"
            min={1}
            value={quantity}
            onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))}
            aria-label="Quantity"
          />
          <Button onClick={add} disabled={!variantId}>
            Add
          </Button>
        </div>
      </div>

      {lines.length > 0 && (
        <div className={table.wrap}>
          <table className={table.table}>
            <tbody>
              {lines.map((line) => {
                const found = lookup.get(line.variantId);
                if (!found) return null;
                return (
                  <tr key={line.variantId}>
                    <td>
                      <div className={table.strong}>{found.product.name}</div>
                      <div className={table.muted}>{found.variant.title}</div>
                    </td>
                    <td className={table.num}>
                      <input
                        className={form.input}
                        style={{ width: 70 }}
                        type="number"
                        min={1}
                        value={line.quantity}
                        onChange={(event) =>
                          onChange(
                            lines.map((item) =>
                              item.variantId === line.variantId
                                ? { ...item, quantity: Math.max(1, Number(event.target.value)) }
                                : item,
                            ),
                          )
                        }
                      />
                    </td>
                    <td className={table.num}>
                      {formatPrice(found.variant.price * line.quantity)}
                    </td>
                    <td className={table.num}>
                      <Button
                        variant="ghost"
                        small
                        onClick={() =>
                          onChange(lines.filter((item) => item.variantId !== line.variantId))
                        }
                      >
                        Remove
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
