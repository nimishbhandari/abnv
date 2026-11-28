import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import {
  OFFER_TYPE_LABELS,
  describeOffer,
  describeOfferTerms,
  formatDate,
  isOfferLive,
} from "@abnv/shared";
import { Icon } from "@abnv/ui";
import { adminApi } from "../api/admin-api.ts";
import { ButtonLink } from "../components/ui/button-link.tsx";
import { PageHeader } from "../components/ui/page-header.tsx";
import styles from "./offers-page.module.css";

export function OffersPage() {
  const offers = useQuery({ queryKey: ["offers"], queryFn: adminApi.offers });
  const now = new Date();

  return (
    <>
      <PageHeader
        title="Offers & coupons"
        subtitle="Bundle deals apply automatically; coupon codes are typed in at checkout. The best automatic offer wins, and % / flat coupons stack on top."
        actions={
          <ButtonLink to="/offers/new">
            <Icon name="plus" size={16} /> New offer
          </ButtonLink>
        }
      />
      <div className={styles.grid}>
        {offers.data?.map((offer) => {
          const live = isOfferLive(offer, now);
          return (
            <Link key={offer.id} to={`/offers/${offer.id}`} className={styles.card}>
              <div className={styles.top}>
                <span className={live ? styles.live : styles.off}>
                  {live ? "Live" : offer.isActive ? "Scheduled / ended" : "Off"}
                </span>
                {offer.isFeatured && <span className={styles.featured}>On home page</span>}
              </div>
              <h3>{describeOffer(offer)}</h3>
              <p className={styles.name}>{offer.name}</p>
              <p className={styles.terms}>
                {describeOfferTerms(offer) || OFFER_TYPE_LABELS[offer.type]}
              </p>
              <div className={styles.bottom}>
                {offer.code ? <code>{offer.code}</code> : <span>Automatic</span>}
                {offer.endsAt && <small>until {formatDate(offer.endsAt)}</small>}
              </div>
            </Link>
          );
        })}
      </div>
      {offers.data?.length === 0 && <p>No offers yet — create your first “Any 3 for ₹699”.</p>}
    </>
  );
}
