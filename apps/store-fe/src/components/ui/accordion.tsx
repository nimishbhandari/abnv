import type { ReactNode } from "react";
import styles from "./accordion.module.css";

export interface AccordionItem {
  title: string;
  content: ReactNode;
}

/** Native <details> accordion — accessible and works without JS. */
export function Accordion({
  items,
  openFirst = false,
}: {
  items: AccordionItem[];
  openFirst?: boolean;
}) {
  return (
    <div className={styles.accordion}>
      {items.map((item, index) => (
        <details key={item.title} className={styles.item} open={openFirst && index === 0}>
          <summary>{item.title}</summary>
          <div className={styles.content}>{item.content}</div>
        </details>
      ))}
    </div>
  );
}
