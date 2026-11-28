import { useQuery } from "@tanstack/react-query";
import { OFFER_SCOPES, type OfferInput, type OfferScope as Scope } from "@abnv/shared";
import { adminApi } from "../../api/admin-api.ts";
import form from "../ui/form.module.css";
import styles from "./offer-scope.module.css";

interface OfferScopeProps {
  draft: OfferInput;
  onChange: (patch: Partial<OfferInput>) => void;
}

const SCOPE_LABELS: Record<Scope, string> = {
  ALL: "Every product",
  CATEGORIES: "Some categories",
  PRODUCTS: "Some products",
};

/** Which products the offer applies to. */
export function OfferScope({ draft, onChange }: OfferScopeProps) {
  const categories = useQuery({ queryKey: ["categories"], queryFn: adminApi.categories });
  const products = useQuery({ queryKey: ["products"], queryFn: adminApi.products });
  const options =
    draft.scope === "CATEGORIES"
      ? (categories.data ?? []).map((category) => ({ id: category.id, name: category.name }))
      : (products.data ?? []).map((product) => ({ id: product.id, name: product.name }));

  function toggle(id: string) {
    onChange({
      targetIds: draft.targetIds.includes(id)
        ? draft.targetIds.filter((item) => item !== id)
        : [...draft.targetIds, id],
    });
  }

  return (
    <section className={form.card}>
      <h2>Applies to</h2>
      <div className={styles.scopes}>
        {OFFER_SCOPES.map((scope) => (
          <label key={scope} className={form.check}>
            <input
              type="radio"
              name="scope"
              checked={draft.scope === scope}
              onChange={() => onChange({ scope, targetIds: [] })}
            />
            {SCOPE_LABELS[scope]}
          </label>
        ))}
      </div>
      {draft.scope !== "ALL" && (
        <div className={styles.targets}>
          {options.map((option) => (
            <label
              key={option.id}
              className={draft.targetIds.includes(option.id) ? styles.targetOn : styles.target}
            >
              <input
                type="checkbox"
                checked={draft.targetIds.includes(option.id)}
                onChange={() => toggle(option.id)}
              />
              {option.name}
            </label>
          ))}
        </div>
      )}
    </section>
  );
}
