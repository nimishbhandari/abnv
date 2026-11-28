import { Link } from "react-router";
import type { Category, StoreSettings } from "@abnv/shared";
import { Icon } from "@abnv/ui";
import { BrandLogo } from "./brand-logo.tsx";
import { NewsletterForm } from "./newsletter-form.tsx";
import styles from "./site-footer.module.css";

interface SiteFooterProps {
  settings: StoreSettings;
  categories: Category[];
}

export function SiteFooter({ settings, categories }: SiteFooterProps) {
  return (
    <footer className={styles.footer}>
      <div className={styles.shout} aria-hidden="true">
        <span>Socks with something to say</span>
        <span>✦</span>
        <span>Socks with something to say</span>
      </div>
      <div className={styles.grid}>
        <div className={styles.brand}>
          <BrandLogo inverted />
          <p>{settings.tagline} Designed by four friends, knitted in India, worn everywhere.</p>
          <NewsletterForm />
        </div>
        <div className={styles.column}>
          <h4>Shop</h4>
          {categories.map((category) => (
            <Link key={category.id} to={`/shop/${category.slug}`}>
              {category.name}
            </Link>
          ))}
          <Link to="/shop?tag=new">New arrivals</Link>
        </div>
        <div className={styles.column}>
          <h4>Help</h4>
          <Link to="/track">Track your order</Link>
          <Link to="/info/shipping">Shipping & delivery</Link>
          <Link to="/info/returns">Returns & exchanges</Link>
          <Link to="/info/size-guide">Size guide</Link>
          <Link to="/info/faq">FAQs</Link>
        </div>
        <div className={styles.column}>
          <h4>abnv</h4>
          <Link to="/info/about">Our story</Link>
          <Link to="/info/privacy">Privacy policy</Link>
          <Link to="/info/terms">Terms of service</Link>
          {settings.supportEmail && (
            <a href={`mailto:${settings.supportEmail}`}>{settings.supportEmail}</a>
          )}
          {settings.supportPhone && (
            <a href={`tel:${settings.supportPhone}`}>{settings.supportPhone}</a>
          )}
          {settings.instagram && (
            <a
              href={`https://instagram.com/${settings.instagram.replace("@", "")}`}
              target="_blank"
              rel="noreferrer"
              className={styles.social}
            >
              <Icon name="instagram" size={18} /> {settings.instagram}
            </a>
          )}
        </div>
      </div>
      <div className={styles.bottom}>
        <span>
          © {new Date().getFullYear()} {settings.storeName}. Made with ♥ in India.
        </span>
        <span>Cash on delivery · Free shipping over ₹{settings.freeShippingThreshold}</span>
      </div>
    </footer>
  );
}
