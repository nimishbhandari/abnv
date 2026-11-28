import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { ApiError, settingsInputSchema, type StoreSettings } from "@abnv/shared";
import { adminApi } from "../api/admin-api.ts";
import { Button } from "../components/ui/button.tsx";
import { PageHeader } from "../components/ui/page-header.tsx";
import form from "../components/ui/form.module.css";

export function SettingsPage() {
  const queryClient = useQueryClient();
  const settings = useQuery({ queryKey: ["settings"], queryFn: adminApi.settings });
  const [draft, setDraft] = useState<StoreSettings | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (settings.data) setDraft(settings.data);
  }, [settings.data]);

  const save = useMutation({
    mutationFn: adminApi.saveSettings,
    onSuccess: (saved) => queryClient.setQueryData(["settings"], saved),
    onError: (failure) => setError(failure instanceof ApiError ? failure.message : "Save failed"),
  });

  if (!draft) return <p>Loading…</p>;
  const set = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) =>
    setDraft({ ...draft, [key]: value });
  const money = (
    key: "shippingFee" | "freeShippingThreshold" | "codFee",
    label: string,
    hint: string,
  ) => (
    <label className={form.field}>
      {label} <span className={form.hint}>{hint}</span>
      <input
        className={form.input}
        type="number"
        min={0}
        value={draft[key]}
        onChange={(event) => set(key, Math.max(0, Number(event.target.value) || 0))}
      />
    </label>
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const parsed = settingsInputSchema.safeParse(draft);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Check the form");
    save.mutate(parsed.data);
  }

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: 18, maxWidth: 820 }}>
      <PageHeader
        title="Store settings"
        subtitle="Changes show on the storefront within a minute."
        actions={
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save settings"}
          </Button>
        }
      />
      {error && <p className={form.error}>{error}</p>}
      {save.isSuccess && <p className={form.success}>Saved ✓</p>}

      <section className={form.card}>
        <h2>Brand</h2>
        <div className={form.grid}>
          <label className={form.field}>
            Store name
            <input
              className={form.input}
              value={draft.storeName}
              onChange={(event) => set("storeName", event.target.value)}
            />
          </label>
          <label className={form.field}>
            Tagline
            <input
              className={form.input}
              value={draft.tagline}
              onChange={(event) => set("tagline", event.target.value)}
            />
          </label>
          <label className={`${form.field} ${form.full}`}>
            Announcement bar <span className={form.hint}>one message per line, up to 6</span>
            <textarea
              className={form.input}
              value={draft.announcements.join("\n")}
              onChange={(event) =>
                set(
                  "announcements",
                  event.target.value
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .slice(0, 6),
                )
              }
            />
          </label>
        </div>
      </section>

      <section className={form.card}>
        <h2>Shipping & cash on delivery</h2>
        <div className={form.grid3}>
          {money("shippingFee", "Shipping fee (₹)", "below the free threshold")}
          {money("freeShippingThreshold", "Free shipping above (₹)", "after discounts")}
          {money("codFee", "COD fee (₹)", "0 = free")}
        </div>
      </section>

      <section className={form.card}>
        <h2>Contact</h2>
        <div className={form.grid3}>
          <label className={form.field}>
            Support email
            <input
              className={form.input}
              type="email"
              value={draft.supportEmail}
              onChange={(event) => set("supportEmail", event.target.value)}
            />
          </label>
          <label className={form.field}>
            Support phone
            <input
              className={form.input}
              value={draft.supportPhone}
              onChange={(event) => set("supportPhone", event.target.value)}
            />
          </label>
          <label className={form.field}>
            Instagram handle
            <input
              className={form.input}
              placeholder="@abnv.socks"
              value={draft.instagram}
              onChange={(event) => set("instagram", event.target.value)}
            />
          </label>
        </div>
      </section>
    </form>
  );
}
