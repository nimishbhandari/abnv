import type { StoreSettings } from "@abnv/shared";
import { Icon, type IconName } from "@abnv/ui";
import styles from "./promise-strip.module.css";

export function PromiseStrip({ settings }: { settings: StoreSettings }) {
  const promises: { icon: IconName; title: string; text: string }[] = [
    {
      icon: "truck",
      title: "Free shipping",
      text: `On orders over ₹${settings.freeShippingThreshold}`,
    },
    { icon: "cash", title: "Cash on delivery", text: "Pay when your socks arrive" },
    { icon: "swap", title: "7-day exchange", text: "Wrong size? We'll swap it" },
    { icon: "leaf", title: "Combed cotton", text: "Soft, breathable, made in India" },
  ];
  return (
    <section className={styles.strip} aria-label="Why shop with us">
      {promises.map((promise) => (
        <div key={promise.title} className={styles.item}>
          <span className={styles.icon}>
            <Icon name={promise.icon} />
          </span>
          <div>
            <strong>{promise.title}</strong>
            <p>{promise.text}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
