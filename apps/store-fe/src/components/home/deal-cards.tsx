import { useState } from "react";
import { Link } from "react-router";
import { describeOffer, describeOfferTerms, type Offer } from "@abnv/shared";
import { useCart } from "../../state/use-cart.ts";
import { Icon } from "@abnv/ui";
import { SectionHeading } from "./section-heading.tsx";
import styles from "./deal-cards.module.css";

const COLORS = ["var(--yellow)", "var(--mint)", "var(--pink)", "var(--lilac)", "var(--blue)"];

/** Featured offers: bundle deals link to a picker page, coupon codes can be copied/applied. */
export function DealCards({ offers }: { offers: Offer[] }) {
  const { setCouponCode } = useCart();
  const [copied, setCopied] = useState<string | null>(null);
  const featured = offers.filter((offer) => offer.isFeatured);
  if (featured.length === 0) return null;

  function applyCode(code: string) {
    setCouponCode(code);
    void navigator.clipboard?.writeText(code).catch(() => undefined);
    setCopied(code);
    setTimeout(() => setCopied(null), 1800);
  }

  return (
    <section className={styles.section}>
      <SectionHeading eyebrow="Deals" title="More socks, less money" />
      <div className={styles.grid}>
        {featured.map((offer, index) => (
          <article
            key={offer.id}
            className={styles.card}
            style={{ background: COLORS[index % COLORS.length] }}
          >
            <h3>{describeOffer(offer)}</h3>
            <p>{offer.description}</p>
            <small>{describeOfferTerms(offer)}</small>
            {offer.code ? (
              <button className={styles.code} onClick={() => applyCode(offer.code!)}>
                <span>{offer.code}</span>
                {copied === offer.code ? (
                  <>
                    <Icon name="check" size={18} /> Applied to bag
                  </>
                ) : (
                  <>
                    <Icon name="copy" size={18} /> Tap to apply
                  </>
                )}
              </button>
            ) : (
              <Link to={`/offers/${offer.id}`} className={styles.cta}>
                Build your box <Icon name="arrow" size={18} />
              </Link>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
