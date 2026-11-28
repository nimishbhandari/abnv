import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import {
  ApiError,
  GENDERS,
  GENDER_LABELS,
  productInputSchema,
  slugify,
  type Gender,
  type Product,
  type ProductInput,
} from "@abnv/shared";
import { adminApi } from "../api/admin-api.ts";
import { SockDesigner } from "../components/products/sock-designer.tsx";
import { TagInput } from "../components/products/tag-input.tsx";
import { VariantEditor } from "../components/products/variant-editor.tsx";
import { Button } from "../components/ui/button.tsx";
import { PageHeader } from "../components/ui/page-header.tsx";
import form from "../components/ui/form.module.css";
import styles from "./product-edit-page.module.css";

const EMPTY: ProductInput = {
  name: "",
  slug: "",
  description: "",
  categoryId: null,
  length: "CREW",
  gender: "UNISEX",
  badges: [],
  tags: [],
  art: {
    base: "#ffd23f",
    accent: "#ff5a36",
    cuff: "#141414",
    heelToe: "#141414",
    pattern: "STRIPES",
  },
  images: [],
  isActive: true,
  isFeatured: false,
  variants: [],
};

function toInput(product: Product): ProductInput {
  const { id: _id, createdAt: _createdAt, ...rest } = product;
  return rest;
}

export function ProductEditPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const product = useQuery({
    queryKey: ["product", id],
    queryFn: () => adminApi.product(id!),
    enabled: !isNew,
  });
  const categories = useQuery({ queryKey: ["categories"], queryFn: adminApi.categories });
  const [draft, setDraft] = useState<ProductInput>(EMPTY);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [error, setError] = useState("");

  useEffect(() => {
    if (product.data) setDraft(toInput(product.data));
  }, [product.data]);

  const onDone = () => {
    void queryClient.invalidateQueries({ queryKey: ["products"] });
    void navigate("/products");
  };
  const save = useMutation({
    mutationFn: (input: ProductInput) =>
      isNew ? adminApi.createProduct(input) : adminApi.updateProduct(id, input),
    onSuccess: onDone,
    onError: (failure) => setError(failure instanceof ApiError ? failure.message : "Save failed"),
  });
  const remove = useMutation({ mutationFn: () => adminApi.deleteProduct(id!), onSuccess: onDone });

  const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const parsed = productInputSchema.safeParse(draft);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setError(`${issue?.path.join(" → ") || "Form"}: ${issue?.message}`);
      return;
    }
    save.mutate(parsed.data);
  }

  if (!isNew && product.isLoading) return <p>Loading…</p>;

  return (
    <form onSubmit={submit}>
      <PageHeader
        back={{ to: "/products", label: "Products" }}
        title={isNew ? "New product" : draft.name || "Edit product"}
        actions={
          <>
            {!isNew && (
              <Button
                variant="danger"
                onClick={() =>
                  window.confirm(
                    `Delete ${draft.name}? This can't be undone. (Tip: untick "Live" to hide it instead.)`,
                  ) && remove.mutate()
                }
              >
                Delete
              </Button>
            )}
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Saving…" : "Save product"}
            </Button>
          </>
        }
      />
      {error && (
        <p className={form.error} style={{ marginBottom: 16 }}>
          {error}
        </p>
      )}

      <div className={styles.layout}>
        <div className={styles.column}>
          <section className={form.card}>
            <h2>Basics</h2>
            <div className={form.grid}>
              <label className={`${form.field} ${form.full}`}>
                Name
                <input
                  className={form.input}
                  value={draft.name}
                  onChange={(event) => {
                    set("name", event.target.value);
                    if (!slugTouched) set("slug", slugify(event.target.value));
                  }}
                />
              </label>
              <label className={form.field}>
                URL <span className={form.hint}>/products/{draft.slug || "…"}</span>
                <input
                  className={form.input}
                  value={draft.slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    set("slug", slugify(event.target.value));
                  }}
                />
              </label>
              <label className={form.field}>
                Category
                <select
                  className={form.input}
                  value={draft.categoryId ?? ""}
                  onChange={(event) => set("categoryId", event.target.value || null)}
                >
                  <option value="">No category</option>
                  {categories.data?.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className={`${form.field} ${form.full}`}>
                Description
                <textarea
                  className={form.input}
                  value={draft.description}
                  onChange={(event) => set("description", event.target.value)}
                />
              </label>
              <label className={form.field}>
                For
                <select
                  className={form.input}
                  value={draft.gender}
                  onChange={(event) => set("gender", event.target.value as Gender)}
                >
                  {GENDERS.map((gender) => (
                    <option key={gender} value={gender}>
                      {GENDER_LABELS[gender]}
                    </option>
                  ))}
                </select>
              </label>
              <label className={form.field}>
                Photo URLs <span className={form.hint}>one per line (optional)</span>
                <textarea
                  className={form.input}
                  rows={2}
                  value={draft.images.join("\n")}
                  onChange={(event) =>
                    set(
                      "images",
                      event.target.value
                        .split("\n")
                        .map((line) => line.trim())
                        .filter(Boolean),
                    )
                  }
                />
              </label>
            </div>
          </section>
          <SockDesigner
            art={draft.art}
            length={draft.length}
            onArtChange={(art) => set("art", art)}
            onLengthChange={(length) => set("length", length)}
          />
          <VariantEditor
            slug={draft.slug}
            variants={draft.variants}
            onChange={(variants) => set("variants", variants)}
          />
        </div>

        <aside className={styles.column}>
          <section className={form.card}>
            <h2>Visibility</h2>
            <label className={form.check}>
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(event) => set("isActive", event.target.checked)}
              />{" "}
              Live on the store
            </label>
            <label className={form.check}>
              <input
                type="checkbox"
                checked={draft.isFeatured}
                onChange={(event) => set("isFeatured", event.target.checked)}
              />{" "}
              Feature in the home page hero
            </label>
          </section>
          <section className={form.card}>
            <h2>Labels</h2>
            <TagInput
              label="Badges"
              hint="shown on the card, max 4"
              values={draft.badges}
              onChange={(badges) => set("badges", badges.slice(0, 4))}
              suggestions={["Bestseller", "New", "Trending", "Limited", "Gift pick"]}
            />
            <TagInput
              label="Tags"
              hint="power the home tabs & filters"
              values={draft.tags}
              onChange={(tags) => set("tags", tags)}
              suggestions={["bestseller", "new", "sale", "festive", "winter", "limited"]}
            />
          </section>
        </aside>
      </div>
    </form>
  );
}
