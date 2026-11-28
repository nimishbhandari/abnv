import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import {
  ApiError,
  categoryInputSchema,
  slugify,
  type Category,
  type CategoryInput,
} from "@abnv/shared";
import { adminApi } from "../api/admin-api.ts";
import { Button } from "../components/ui/button.tsx";
import { PageHeader } from "../components/ui/page-header.tsx";
import form from "../components/ui/form.module.css";
import styles from "./categories-page.module.css";

const EMPTY: CategoryInput = {
  name: "",
  slug: "",
  description: "",
  color: "#ffd23f",
  sortOrder: 0,
};

export function CategoriesPage() {
  const queryClient = useQueryClient();
  const categories = useQuery({ queryKey: ["categories"], queryFn: adminApi.categories });
  const [editing, setEditing] = useState<Category | null>(null);
  const [draft, setDraft] = useState<CategoryInput>(EMPTY);
  const [error, setError] = useState("");
  // New categories go to the end of the menu, not the front.
  const nextOrder =
    Math.max(0, ...(categories.data ?? []).map((category) => category.sortOrder)) + 1;

  useEffect(() => {
    if (!editing)
      setDraft((current) => (current.name ? current : { ...current, sortOrder: nextOrder }));
  }, [editing, nextOrder]);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["categories"] });
    setEditing(null);
    setDraft({ ...EMPTY, sortOrder: nextOrder });
  };
  const save = useMutation({
    mutationFn: (input: CategoryInput) =>
      editing ? adminApi.updateCategory(editing.id, input) : adminApi.createCategory(input),
    onSuccess: refresh,
    onError: (failure) => setError(failure instanceof ApiError ? failure.message : "Save failed"),
  });
  const remove = useMutation({ mutationFn: adminApi.deleteCategory, onSuccess: refresh });

  function edit(category: Category) {
    setEditing(category);
    setDraft({
      name: category.name,
      slug: category.slug,
      description: category.description,
      color: category.color,
      sortOrder: category.sortOrder,
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const parsed = categoryInputSchema.safeParse(draft);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Check the form");
    save.mutate(parsed.data);
  }

  return (
    <>
      <PageHeader
        title="Categories"
        subtitle="Collections shown in the store menu and home page tiles."
      />
      <div className={styles.layout}>
        <ul className={styles.list}>
          {categories.data?.map((category) => (
            <li
              key={category.id}
              className={editing?.id === category.id ? styles.itemActive : styles.item}
            >
              <span className={styles.swatch} style={{ background: category.color }} />
              <div>
                <strong>{category.name}</strong>
                <small>
                  /shop/{category.slug} · {category.description}
                </small>
              </div>
              <Button variant="secondary" small onClick={() => edit(category)}>
                Edit
              </Button>
              <Button
                variant="ghost"
                small
                onClick={() =>
                  window.confirm(
                    `Delete ${category.name}? Products stay, just without a category.`,
                  ) && remove.mutate(category.id)
                }
              >
                Delete
              </Button>
            </li>
          ))}
        </ul>

        <form className={form.card} onSubmit={submit}>
          <h2>{editing ? `Edit ${editing.name}` : "New category"}</h2>
          <label className={form.field}>
            Name
            <input
              className={form.input}
              value={draft.name}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  name: event.target.value,
                  slug: editing ? draft.slug : slugify(event.target.value),
                })
              }
            />
          </label>
          <label className={form.field}>
            URL slug
            <input
              className={form.input}
              value={draft.slug}
              onChange={(event) => setDraft({ ...draft, slug: slugify(event.target.value) })}
            />
          </label>
          <label className={form.field}>
            Short description
            <input
              className={form.input}
              value={draft.description}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })}
            />
          </label>
          <div className={form.grid}>
            <label className={form.field}>
              Colour
              <input
                className={form.input}
                type="color"
                value={draft.color}
                onChange={(event) => setDraft({ ...draft, color: event.target.value })}
                style={{ height: 40, padding: 4 }}
              />
            </label>
            <label className={form.field}>
              Order
              <input
                className={form.input}
                type="number"
                value={draft.sortOrder}
                onChange={(event) =>
                  setDraft({ ...draft, sortOrder: Number(event.target.value) || 0 })
                }
              />
            </label>
          </div>
          {error && <p className={form.error}>{error}</p>}
          <div className={form.actions}>
            {editing && (
              <Button variant="ghost" onClick={refresh}>
                Cancel
              </Button>
            )}
            <Button type="submit" disabled={save.isPending}>
              {editing ? "Save changes" : "Add category"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
