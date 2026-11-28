import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import type { Category, Offer } from "@abnv/shared";
import { useAuth } from "../../state/use-auth.ts";
import { useCart } from "../../state/use-cart.ts";
import { Icon } from "@abnv/ui";
import { BrandLogo } from "./brand-logo.tsx";
import { MegaMenu } from "./mega-menu.tsx";
import { MobileMenu } from "./mobile-menu.tsx";
import styles from "./site-header.module.css";

interface SiteHeaderProps {
  categories: Category[];
  offers: Offer[];
}

export function SiteHeader({ categories, offers }: SiteHeaderProps) {
  const { itemCount, openDrawer } = useCart();
  const { user } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setMegaOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (itemCount === 0) return;
    setBump(true);
    const timer = setTimeout(() => setBump(false), 400);
    return () => clearTimeout(timer);
  }, [itemCount]);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <button
          className={styles.iconButton + " " + styles.burger}
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
        >
          <Icon name="menu" />
        </button>

        <BrandLogo />

        <nav className={styles.nav} aria-label="Main">
          <div
            className={styles.shopTrigger}
            onMouseEnter={() => setMegaOpen(true)}
            onMouseLeave={() => setMegaOpen(false)}
          >
            <NavLink
              to="/shop"
              className={styles.navLink}
              aria-expanded={megaOpen}
              onFocus={() => setMegaOpen(true)}
            >
              Shop all
            </NavLink>
            {megaOpen && <MegaMenu categories={categories} offers={offers} />}
          </div>
          {categories.slice(0, 4).map((category) => (
            <NavLink key={category.id} to={`/shop/${category.slug}`} className={styles.navLink}>
              {category.name}
            </NavLink>
          ))}
          <NavLink to="/shop?tag=sale" className={styles.navLinkHot}>
            Sale
          </NavLink>
        </nav>

        <div className={styles.actions}>
          <Link to="/shop?focus=search" className={styles.iconButton} aria-label="Search">
            <Icon name="search" />
          </Link>
          <Link
            to={user ? "/account" : "/login"}
            className={styles.iconButton + " " + styles.hideSmall}
            aria-label="Account"
          >
            <Icon name="user" />
          </Link>
          <button
            className={`${styles.bagButton} ${bump ? styles.bump : ""}`}
            onClick={openDrawer}
            aria-label={`Bag, ${itemCount} items`}
          >
            <Icon name="bag" />
            <span className={styles.count}>{itemCount}</span>
          </button>
        </div>
      </div>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        categories={categories}
        offers={offers}
      />
    </header>
  );
}
