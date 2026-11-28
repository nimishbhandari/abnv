import { Link } from "react-router";
import { describeOffer, type Category, type Offer } from "@abnv/shared";
import { useAuth } from "../../state/use-auth.ts";
import { Icon } from "@abnv/ui";
import { BrandLogo } from "./brand-logo.tsx";
import styles from "./mobile-menu.module.css";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  offers: Offer[];
}

export function MobileMenu({ open, onClose, categories, offers }: MobileMenuProps) {
  const { user } = useAuth();
  const deals = offers.filter((offer) => offer.autoApply && !offer.code);

  return (
    <div
      className={open ? styles.backdropOpen : styles.backdrop}
      onClick={onClose}
      aria-hidden={!open}
    >
      <aside
        className={styles.panel}
        onClick={(event) => event.stopPropagation()}
        aria-label="Menu"
      >
        <div className={styles.top}>
          <BrandLogo />
          <button className={styles.close} onClick={onClose} aria-label="Close menu">
            <Icon name="close" />
          </button>
        </div>

        <nav className={styles.links}>
          <Link to="/shop" className={styles.big}>
            Shop all
          </Link>
          {categories.map((category) => (
            <Link key={category.id} to={`/shop/${category.slug}`} className={styles.big}>
              <span className={styles.swatch} style={{ background: category.color }} />
              {category.name}
            </Link>
          ))}
          <Link to="/shop?tag=sale" className={styles.big}>
            Sale
          </Link>
        </nav>

        {deals.length > 0 && (
          <div className={styles.deals}>
            {deals.map((offer) => (
              <Link key={offer.id} to={`/offers/${offer.id}`} className={styles.deal}>
                {offer.name || describeOffer(offer)} <Icon name="arrow" size={18} />
              </Link>
            ))}
          </div>
        )}

        <div className={styles.footer}>
          <Link to={user ? "/account" : "/login"}>{user ? "My account" : "Log in / Sign up"}</Link>
          <Link to="/track">Track order</Link>
          <Link to="/info/shipping">Shipping & returns</Link>
        </div>
      </aside>
    </div>
  );
}
