import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { PAYMENT_STATUSES, type Order, type PaymentStatus } from "@abnv/shared";
import { adminApi } from "../../api/admin-api.ts";
import { Button } from "../ui/button.tsx";
import form from "../ui/form.module.css";

const COURIERS = [
  "Delhivery",
  "Shiprocket",
  "Blue Dart",
  "DTDC",
  "India Post",
  "Ekart",
  "Xpressbees",
  "Hand delivery",
];

/** Courier, tracking number, payment status and internal notes. */
export function OrderShippingForm({ order }: { order: Order }) {
  const queryClient = useQueryClient();
  const [courier, setCourier] = useState(order.courier);
  const [trackingNumber, setTracking] = useState(order.trackingNumber);
  const [paymentStatus, setPayment] = useState<PaymentStatus>(order.paymentStatus);
  const [notes, setNotes] = useState(order.notes);
  const save = useMutation({
    mutationFn: () =>
      adminApi.updateOrder(order.id, { courier, trackingNumber, paymentStatus, notes }),
    onSuccess: (updated) => {
      queryClient.setQueryData(["order", order.id], updated);
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <form className={form.card} onSubmit={submit}>
      <h2>Shipping & payment</h2>
      <div className={form.grid}>
        <label className={form.field}>
          Courier
          <input
            className={form.input}
            list="couriers"
            value={courier}
            onChange={(event) => setCourier(event.target.value)}
            placeholder="e.g. Delhivery"
          />
          <datalist id="couriers">
            {COURIERS.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </label>
        <label className={form.field}>
          Tracking number
          <input
            className={form.input}
            value={trackingNumber}
            onChange={(event) => setTracking(event.target.value)}
          />
        </label>
        <label className={form.field}>
          Payment
          <select
            className={form.input}
            value={paymentStatus}
            onChange={(event) => setPayment(event.target.value as PaymentStatus)}
          >
            {PAYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.toLowerCase()}
              </option>
            ))}
          </select>
        </label>
        <label className={`${form.field} ${form.full}`}>
          Notes <span className={form.hint}>Customer's note, or anything the team should know</span>
          <textarea
            className={form.input}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </label>
      </div>
      <div className={form.actions}>
        {save.isSuccess && <span className={form.hint}>Saved ✓</span>}
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Saving…" : "Save"}
        </Button>
      </div>
    </form>
  );
}
