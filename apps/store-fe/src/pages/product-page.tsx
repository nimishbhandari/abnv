import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  GENDER_LABELS,
  SOCK_LENGTH_LABELS,
  describeOffer,
  formatPrice,
  isOfferLive,
  isUnitEligible,
  percentOff,
  type Variant,
} from "@abnv/shared";
import { ProductGallery } from "../components/product/product-gallery.tsx";
import { ProductGrid } from "../components/product/product-grid.tsx";
import { VariantPicker } from "../components/product/variant-picker.tsx";
import { Accordion } from "../components/ui/accordion.tsx";
import { Button } from "../components/ui/button.tsx";
import { Icon } from "@abnv/ui";
import { QuantityStepper } from "../components/ui/quantity-stepper.tsx";
import { useCatalog } from "../hooks/use-catalog.ts";
import { useCart } from "../state/use-cart.ts";
import { NotFoundPage } from "./not-found-page.tsx";
import styles from "./product-page.module.css";

export function ProductPage() {
  const { slug } = useParams();
  const { catalog } = useCatalog();
  const product = catalog?.products.find((item) => item.slug === slug);
  const [picked, setPicked] = useState<{ slug: string; variant: Variant } | null>(null);
  const [quantity, setQuantity] = useState(1);
  const { add, closeDrawer } = useCart();
  const navigate = useNavigate();

  if (!catalog) return null;
  if (!product) return <NotFoundPage />;

  const variant =
    picked?.slug === product.slug
      ? picked.variant
      : (product.variants.find((item) => item.stock > 0) ?? product.variants[0]);
  const category = catalog.categories.find((item) => item.id === product.categoryId);
  const tint = category ? `color-mix(in srgb, ${category.color} 45%, white)` : "var(--paper)";
  const now = new Date();
  const deals = catalog.offers.filter(
    (offer) =>
      offer.autoApply &&
      !offer.code &&
      isOfferLive(offer, now) &&
      isUnitEligible(offer, {
        productId: product.id,
        categoryId: product.categoryId,
        price: variant.price,
      }),
  );
  const related = catalog.products
    .filter((item) => item.id !== product.id && item.categoryId === product.categoryId)
    .slice(0, 4);
  const off = percentOff(variant.mrp, variant.price);
  const soldOut = variant.stock === 0;

  function addToBag(goToCheckout: boolean) {
    add(variant.id, quantity);
    if (goToCheckout) {
      closeDrawer();
      void navigate("/checkout");
    }
  }

  return (
    <div className={styles.page}>
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <Link to="/shop">Shop</Link> /{" "}
        {category && (
          <>
            <Link to={`/shop/${category.slug}`}>{category.name}</Link> /{" "}
          </>
        )}
        <span>{product.name}</span>
      </nav>

      <div className={styles.layout}>
        <ProductGallery
          key={product.id}
          product={product}
          packSize={variant.packSize}
          tint={tint}
        />

        <div className={styles.info}>
          <div className={styles.badges}>
            {product.badges.map((badge) => (
              <span key={badge}>{badge}</span>
            ))}
            <span className={styles.meta}>
              {SOCK_LENGTH_LABELS[product.length]} · {GENDER_LABELS[product.gender]}
            </span>
          </div>
          <h1>{product.name}</h1>
          <div className={styles.priceRow}>
            <span className={styles.price}>{formatPrice(variant.price)}</span>
            {variant.mrp > variant.price && <s>MRP {formatPrice(variant.mrp)}</s>}
            {off > 0 && <span className={styles.off}>{off}% off</span>}
          </div>
          <p className={styles.tax}>Inclusive of all taxes</p>
          <p className={styles.description}>{product.description}</p>

          {deals.length > 0 && (
            <div className={styles.deals}>
              {deals.map((offer) => (
                <Link key={offer.id} to={`/offers/${offer.id}`} className={styles.deal}>
                  <Icon name="tag" size={18} /> <strong>{describeOffer(offer)}</strong> — mix with
                  any style <Icon name="arrow" size={16} />
                </Link>
              ))}
            </div>
          )}

          <VariantPicker
            variants={product.variants}
            selected={variant}
            onSelect={(next) => setPicked({ slug: product.slug, variant: next })}
          />

          <div className={styles.buy}>
            <QuantityStepper
              value={quantity}
              onChange={setQuantity}
              max={Math.max(1, Math.min(20, variant.stock))}
            />
            <Button
              size="lg"
              onClick={() => addToBag(false)}
              disabled={soldOut}
              className={styles.addButton}
            >
              {soldOut ? "Sold out" : "Add to bag"}
            </Button>
          </div>
          <Button variant="dark" size="lg" block onClick={() => addToBag(true)} disabled={soldOut}>
            Buy it now · Cash on delivery
          </Button>
          {variant.stock > 0 && variant.stock <= 10 && (
            <p className={styles.low}>🔥 Hurry, only {variant.stock} left in this pack</p>
          )}

          <ul className={styles.perks}>
            <li>
              <Icon name="truck" size={18} /> Free shipping over{" "}
              {formatPrice(catalog.settings.freeShippingThreshold)}
            </li>
            <li>
              <Icon name="cash" size={18} /> Cash on delivery available
            </li>
            <li>
              <Icon name="swap" size={18} /> Easy 7-day exchange
            </li>
          </ul>

          <Accordion
            items={[
              {
                title: "Details & material",
                content: (
                  <p>
                    80% combed cotton, 17% polyamide, 3% elastane. Reinforced heel and toe, seamless
                    toe closure and a cuff that stays up after 100+ washes.
                  </p>
                ),
              },
              {
                title: "Size & fit",
                content: (
                  <p>
                    {product.variants.some((item) => item.size)
                      ? "Pick S (UK 4–6), M (UK 7–9) or L (UK 10–12)."
                      : "Free size — fits UK 6 to 10 comfortably."}{" "}
                    Between sizes? Go one up.
                  </p>
                ),
              },
              {
                title: "Wash care",
                content: (
                  <p>
                    Machine wash cold, inside out, with similar colours. Don't bleach. Dry in the
                    shade to keep the colours loud.
                  </p>
                ),
              },
              {
                title: "Shipping & exchange",
                content: (
                  <p>
                    Packed within 24 hours, delivered in 2–7 days across India. Unworn socks can be
                    exchanged within 7 days.
                  </p>
                ),
              },
            ]}
          />
        </div>
      </div>

      {related.length > 0 && (
        <section className={styles.related}>
          <h2>You might also like</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
