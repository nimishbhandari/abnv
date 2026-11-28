import { useParams } from "react-router";
import { INFO_PAGES } from "../content/info-pages.ts";
import { NotFoundPage } from "./not-found-page.tsx";
import styles from "./info-page.module.css";

export function InfoPage() {
  const { page } = useParams();
  const content = page ? INFO_PAGES[page] : undefined;
  if (!content) return <NotFoundPage />;

  return (
    <article className={styles.page}>
      <header className={styles.head}>
        <h1>{content.title}</h1>
        <p>{content.intro}</p>
      </header>
      {content.sections.map((section) => (
        <section key={section.heading} className={styles.section}>
          <h2>{section.heading}</h2>
          <p>{section.body}</p>
        </section>
      ))}
    </article>
  );
}
