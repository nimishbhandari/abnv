import { Link } from "react-router";
import {
  SOCK_LENGTHS,
  SOCK_LENGTH_LABELS,
  describeOffer,
  type Category,
  type Offer,
} from "@abnv/shared";
import styles from "./mega-menu.module.css";

interface MegaMenuProps {
  categories: Category[];
  offers: Offer[];
}

export function MegaMenu({ categories, offers }: MegaMenuProps) {
  const deals = offers.filter((offer) => offer.autoApply && !offer.code).slice(0, 3);
  return (
    <div className={styles.menu}>
      <div className={styles.column}>
        <h4>By collection</h4>
        {categories.map((category) => (
          <Link key={category.id} to={`/shop/${category.slug}`} className={styles.link}>
            <span className={styles.dot} style={{ background: category.color }} />
            {category.name}
          </Link>
        ))}
      </div>
      <div className={styles.column}>
        <h4>By length</h4>
        {SOCK_LENGTHS.map((length) => (
          <Link key={length} to={`/shop?length=${length}`} className={styles.link}>
            {SOCK_LENGTH_LABELS[length]}
          </Link>
        ))}
      </div>
      <div className={styles.column}>
        <h4>Featured</h4>
        <Link to="/shop?tag=bestseller" className={styles.link}>
          Bestsellers
        </Link>
        <Link to="/shop?tag=new" className={styles.link}>
          New arrivals
        </Link>
        <Link to="/shop?gender=WOMEN" className={styles.link}>
          For her
        </Link>
        <Link to="/shop?gender=MEN" className={styles.link}>
          For him
        </Link>
        <Link to="/track" className={styles.link}>
          Track your order
        </Link>
      </div>
      <div className={styles.deals}>
        <h4>Build your box</h4>
        {deals.map((offer) => (
          <Link key={offer.id} to={`/offers/${offer.id}`} className={styles.deal}>
            <strong>{offer.name || describeOffer(offer)}</strong>
            <span>{offer.description}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
