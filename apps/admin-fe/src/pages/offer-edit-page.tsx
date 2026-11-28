import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import {
  ApiError,
  describeOffer,
  describeOfferTerms,
  offerInputSchema,
  type Offer,
  type OfferInput,
} from "@abnv/shared";
import { adminApi } from "../api/admin-api.ts";
import { OfferRules } from "../components/offers/offer-rules.tsx";
import { OfferScope } from "../components/offers/offer-scope.tsx";
import { Button } from "../components/ui/button.tsx";
import { PageHeader } from "../components/ui/page-header.tsx";
import form from "../components/ui/form.module.css";
import styles from "./product-edit-page.module.css";

const EMPTY: OfferInput = {
  name: "",
  description: "",
  code: null,
  type: "BUNDLE_PRICE",
  scope: "ALL",
  targetIds: [],
  quantity: 3,
  bundlePrice: 699,
  buyQuantity: 2,
  getQuantity: 1,
  percent: 10,
  amount: 100,
  minSubtotal: 0,
  maxDiscount: null,
  autoApply: true,
  isActive: true,
  isFeatured: false,
  startsAt: null,
  endsAt: null,
};

/** "2026-12-01T10:00:00.000Z" <-> "2026-12-01T15:30" for datetime-local inputs. */
const toLocal = (iso: string | null) =>
  iso
    ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16)
    : "";
const fromLocal = (value: string) => (value ? new Date(value).toISOString() : null);

function toInput(offer: Offer): OfferInput {
  const { id: _id, ...rest } = offer;
  return rest;
}

export function OfferEditPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const offers = useQuery({ queryKey: ["offers"], queryFn: adminApi.offers, enabled: !isNew });
  const [draft, setDraft] = useState<OfferInput>(EMPTY);
  const [error, setError] = useState("");
  const existing = offers.data?.find((offer) => offer.id === id);

  useEffect(() => {
    if (existing) setDraft(toInput(existing));
  }, [existing]);

  const done = () => {
    void queryClient.invalidateQueries({ queryKey: ["offers"] });
    void navigate("/offers");
  };
  const save = useMutation({
    mutationFn: (input: OfferInput) =>
      isNew ? adminApi.createOffer(input) : adminApi.updateOffer(id, input),
    onSuccess: done,
    onError: (failure) => setError(failure instanceof ApiError ? failure.message : "Save failed"),
  });
  const remove = useMutation({ mutationFn: () => adminApi.deleteOffer(id!), onSuccess: done });
  const patch = (next: Partial<OfferInput>) => setDraft((current) => ({ ...current, ...next }));

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const parsed = offerInputSchema.safeParse({
      ...draft,
      name: draft.name || describeOffer({ ...draft, id: "" }),
    });
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Check the form");
    save.mutate(parsed.data);
  }

  const preview = { ...draft, id: "preview" };
  return (
    <form onSubmit={submit}>
      <PageHeader
        back={{ to: "/offers", label: "Offers" }}
        title={isNew ? "New offer" : draft.name}
        actions={
          <>
            {!isNew && (
              <Button
                variant="danger"
                onClick={() => window.confirm("Delete this offer?") && remove.mutate()}
              >
                Delete
              </Button>
            )}
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Saving…" : "Save offer"}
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
          <OfferRules draft={draft} onChange={patch} />
          <OfferScope draft={draft} onChange={patch} />
          <section className={form.card}>
            <h2>Name & schedule</h2>
            <div className={form.grid}>
              <label className={form.field}>
                Name <span className={form.hint}>shown in the bag</span>
                <input
                  className={form.input}
                  value={draft.name}
                  placeholder={describeOffer(preview)}
                  onChange={(event) => patch({ name: event.target.value })}
                />
              </label>
              <label className={form.field}>
                Short description
                <input
                  className={form.input}
                  value={draft.description}
                  onChange={(event) => patch({ description: event.target.value })}
                />
              </label>
              <label className={form.field}>
                Starts
                <input
                  className={form.input}
                  type="datetime-local"
                  value={toLocal(draft.startsAt)}
                  onChange={(event) => patch({ startsAt: fromLocal(event.target.value) })}
                />
              </label>
              <label className={form.field}>
                Ends
                <input
                  className={form.input}
                  type="datetime-local"
                  value={toLocal(draft.endsAt)}
                  onChange={(event) => patch({ endsAt: fromLocal(event.target.value) })}
                />
              </label>
            </div>
          </section>
        </div>
        <aside className={styles.column}>
          <section className={form.card}>
            <h2>How customers get it</h2>
            <label className={form.check}>
              <input
                type="radio"
                checked={!draft.code}
                onChange={() => patch({ code: null, autoApply: true })}
              />{" "}
              Automatically
            </label>
            <label className={form.check}>
              <input
                type="radio"
                checked={draft.code !== null}
                onChange={() => patch({ code: draft.code ?? "", autoApply: false })}
              />{" "}
              With a coupon code
            </label>
            {draft.code !== null && (
              <input
                className={form.input}
                placeholder="e.g. WELCOME10"
                value={draft.code}
                onChange={(event) =>
                  patch({ code: event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") })
                }
              />
            )}
            <label className={form.check}>
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(event) => patch({ isActive: event.target.checked })}
              />{" "}
              Active
            </label>
            <label className={form.check}>
              <input
                type="checkbox"
                checked={draft.isFeatured}
                onChange={(event) => patch({ isFeatured: event.target.checked })}
              />{" "}
              Show on home page
            </label>
          </section>
          <section className={form.card} style={{ background: "var(--yellow)" }}>
            <h2>Preview</h2>
            <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem" }}>
              {describeOffer(preview)}
            </strong>
            <p>{describeOfferTerms(preview)}</p>
          </section>
        </aside>
      </div>
    </form>
  );
}
