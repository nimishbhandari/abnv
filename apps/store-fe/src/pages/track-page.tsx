import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { ApiError } from "@abnv/shared";
import { storeApi } from "../api/store-api.ts";
import { OrderDetails } from "../components/order/order-details.tsx";
import { Button } from "../components/ui/button.tsx";
import { TextField } from "../components/ui/text-field.tsx";
import styles from "./track-page.module.css";

export function TrackPage() {
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const track = useMutation({ mutationFn: () => storeApi.trackOrder(number.trim(), email.trim()) });

  function submit(event: FormEvent) {
    event.preventDefault();
    track.mutate();
  }

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1>Where are my socks?</h1>
        <p>Enter your order number (like ABNV-1024) and the email you ordered with.</p>
      </header>
      <form className={styles.form} onSubmit={submit}>
        <TextField
          label="Order number"
          value={number}
          onChange={setNumber}
          placeholder="ABNV-1024"
          required
        />
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@email.com"
          required
        />
        <Button type="submit" size="lg" disabled={track.isPending}>
          {track.isPending ? "Looking…" : "Track order"}
        </Button>
      </form>
      {track.error && (
        <p className={styles.error}>
          {track.error instanceof ApiError ? track.error.message : "Something went wrong."}
        </p>
      )}
      {track.data && <OrderDetails order={track.data} />}
    </div>
  );
}
