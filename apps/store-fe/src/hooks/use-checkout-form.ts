import { useEffect, useState } from "react";
import { checkoutSchema, type CartLine, type CheckoutInput } from "@abnv/shared";
import { useAuth } from "../state/use-auth.ts";
import { usePersistedState } from "./use-persisted-state.ts";

export interface CheckoutDraft {
  name: string;
  email: string;
  phone: string;
  line1: string;
  line2: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
}

const EMPTY: CheckoutDraft = {
  name: "",
  email: "",
  phone: "",
  line1: "",
  line2: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  notes: "",
};

const FIELD_FOR: Record<string, keyof CheckoutDraft> = {
  "customer.name": "name",
  "customer.email": "email",
  "customer.phone": "phone",
  "address.line1": "line1",
  "address.city": "city",
  "address.state": "state",
  "address.pincode": "pincode",
};

/** Checkout form state, remembered between visits, validated with the API's own schema. */
export function useCheckoutForm() {
  const { user } = useAuth();
  const [draft, setDraft] = usePersistedState<CheckoutDraft>("abnv.checkout", EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutDraft, string>>>({});

  useEffect(() => {
    if (!user) return;
    setDraft((current) => ({
      ...current,
      name: current.name || user.name,
      email: current.email || user.email,
      phone: current.phone || user.phone,
    }));
  }, [user, setDraft]);

  function set(key: keyof CheckoutDraft, value: string) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  /** Returns the API payload, or null after showing field errors. */
  function build(items: CartLine[], couponCode: string | null): CheckoutInput | null {
    const result = checkoutSchema.safeParse({
      items,
      couponCode,
      paymentMethod: "COD",
      customer: {
        name: draft.name,
        email: draft.email,
        phone: draft.phone.replace(/\D/g, "").slice(-10),
      },
      address: {
        line1: draft.line1,
        line2: draft.line2,
        landmark: draft.landmark,
        city: draft.city,
        state: draft.state,
        pincode: draft.pincode,
      },
      notes: draft.notes,
    });
    if (result.success) return result.data;
    const next: Partial<Record<keyof CheckoutDraft, string>> = {};
    for (const issue of result.error.issues) {
      const field = FIELD_FOR[issue.path.join(".")];
      if (field) next[field] ??= issue.message;
    }
    setErrors(next);
    return null;
  }

  return { draft, errors, set, build };
}
