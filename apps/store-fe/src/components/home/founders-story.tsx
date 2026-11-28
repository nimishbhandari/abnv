import type { Product } from "@abnv/shared";
import { SockArt } from "@abnv/ui";
import { ButtonLink } from "../ui/button-link.tsx";
import styles from "./founders-story.module.css";

const FOUNDERS = [
  { letter: "A", name: "Aryan", color: "var(--yellow)" },
  { letter: "B", name: "Bishal", color: "var(--mint)" },
  { letter: "N", name: "Nimish", color: "var(--pink)" },
  { letter: "V", name: "Vasu", color: "var(--lilac)" },
];

/** The "why abnv" story: four friends, one initial each. */
export function FoundersStory({ products }: { products: Product[] }) {
  return (
    <section className={styles.section}>
      <div className={styles.letters}>
        {FOUNDERS.map((founder, index) => {
          const product = products[(index * 5) % Math.max(1, products.length)];
          return (
            <div
              key={founder.letter}
              className={styles.letter}
              style={{ background: founder.color, rotate: `${[-4, 3, -2, 5][index]}deg` }}
            >
              <span className={styles.char}>{founder.letter}</span>
              <span className={styles.name}>{founder.name}</span>
              {product && (
                <div className={styles.sock}>
                  <SockArt art={product.art} length={product.length} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>Our story</p>
        <h2>Four friends. Four letters. One very full sock drawer.</h2>
        <p>
          abnv is Aryan, Bishal, Nimish and Vasu — four friends who were tired of boring black socks
          and overpriced "fun" ones. So we started making our own: soft combed cotton, elastic that
          survives the wash, and prints that start conversations.
        </p>
        <p>Every pair is designed by us, knitted in India and checked by hand before it ships.</p>
        <ButtonLink to="/info/about" variant="dark">
          Read our story
        </ButtonLink>
      </div>
    </section>
  );
}
