import styles from "./announcement-bar.module.css";

/** Scrolling ticker of store promises, set from admin → Settings. */
export function AnnouncementBar({ messages }: { messages: string[] }) {
  if (messages.length === 0) return null;
  const loop = [...messages, ...messages, ...messages, ...messages];
  return (
    <div className={styles.bar} role="region" aria-label="Announcements">
      <div className={styles.track}>
        {[0, 1].map((copy) => (
          <ul key={copy} className={styles.list} aria-hidden={copy === 1}>
            {loop.map((message, index) => (
              <li key={index}>
                <span className={styles.star} aria-hidden="true">
                  ✦
                </span>
                {message}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
