import { Link } from "react-router";
import { describeOffer, type Offer, type Product } from "@abnv/shared";
import { SockArt } from "@abnv/ui";
import { ButtonLink } from "../ui/button-link.tsx";
import styles from "./hero-section.module.css";

interface HeroSectionProps {
  products: Product[];
  offer: Offer | undefined;
}

const SLOTS = [styles.sockA, styles.sockB, styles.sockC, styles.sockD];

export function HeroSection({ products, offer }: HeroSectionProps) {
  const stars = products.filter((product) => product.isFeatured).slice(0, 4);
  const socks = stars.length >= 4 ? stars : products.slice(0, 4);

  return (
    <section className={styles.hero}>
      <div className={styles.copy}>
        <p className={styles.kicker}>New season · {products.length} loud designs</p>
        <h1>
          Socks that <span className={styles.highlight}>talk</span> louder than you do.
        </h1>
        <p className={styles.lede}>
          Super-soft combed cotton, prints you'll get asked about, and prices that let you buy them
          in threes.
        </p>
        <div className={styles.ctas}>
          <ButtonLink to="/shop" size="lg">
            Shop all socks
          </ButtonLink>
          {offer && (
            <ButtonLink to={`/offers/${offer.id}`} variant="light" size="lg">
              {describeOffer(offer)}
            </ButtonLink>
          )}
        </div>
        <ul className={styles.promises}>
          <li>✓ Cash on delivery</li>
          <li>✓ Ships in 24 hrs</li>
          <li>✓ 7-day easy exchange</li>
        </ul>
      </div>

      <div className={styles.art}>
        <div className={styles.blob} aria-hidden="true" />
        {socks.map((product, index) => (
          <Link
            key={product.id}
            to={`/products/${product.slug}`}
            className={`${styles.sock} ${SLOTS[index]}`}
            aria-label={product.name}
          >
            <SockArt
              art={product.art}
              length={product.length}
              flip={index % 2 === 1}
              title={product.name}
            />
          </Link>
        ))}
        {offer && (
          <Link to={`/offers/${offer.id}`} className={styles.sticker}>
            <strong>{describeOffer(offer)}</strong>
            <span>mix & match</span>
          </Link>
        )}
      </div>
    </section>
  );
}
