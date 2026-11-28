import { useState, type FormEvent } from "react";
import styles from "./newsletter-form.module.css";

/** Collects interest for now; wire to an email tool (or a newsletter table) when ready. */
export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    setDone(true);
  }

  if (done)
    return <p className={styles.thanks}>You're in! Watch your inbox for drops and deals. 🧦</p>;

  return (
    <form className={styles.form} onSubmit={submit}>
      <label htmlFor="newsletter-email">Get first dibs on new drops</label>
      <div className={styles.row}>
        <input
          id="newsletter-email"
          type="email"
          placeholder="you@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <button type="submit">Join</button>
      </div>
    </form>
  );
}
