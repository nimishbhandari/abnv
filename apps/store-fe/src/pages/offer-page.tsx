import { useParams } from "react-router";
import { describeOffer, describeOfferTerms, isUnitEligible, offerGroupSize } from "@abnv/shared";
import { ProductGrid } from "../components/product/product-grid.tsx";
import { Button } from "../components/ui/button.tsx";
import { useCatalog } from "../hooks/use-catalog.ts";
import { useCart } from "../state/use-cart.ts";
import { NotFoundPage } from "./not-found-page.tsx";
import styles from "./offer-page.module.css";

/** "Build your box": every product the offer applies to, with progress toward the next bundle. */
export function OfferPage() {
  const { offerId } = useParams();
  const { catalog } = useCatalog();
  const { lines, openDrawer } = useCart();
  if (!catalog) return null;
  const offer = catalog.offers.find((item) => item.id === offerId);
  if (!offer) return <NotFoundPage />;

  const eligible = catalog.products.filter((product) =>
    isUnitEligible(offer, { productId: product.id, categoryId: product.categoryId, price: 0 }),
  );
  const groupSize = offerGroupSize(offer);
  const inBag = lines.reduce((count, line) => {
    const found = catalog.variantIndex.get(line.variantId);
    if (!found) return count;
    const eligibleLine = isUnitEligible(offer, {
      productId: found.product.id,
      categoryId: found.product.categoryId,
      price: 0,
    });
    return eligibleLine ? count + line.quantity : count;
  }, 0);
  const filled = groupSize > 0 ? inBag % groupSize || (inBag > 0 ? groupSize : 0) : 0;
  const boxes = groupSize > 0 ? Math.floor(inBag / groupSize) : 0;

  return (
    <div className={styles.page}>
      <header className={styles.banner}>
        <div>
          <p className={styles.kicker}>
            {offer.code ? `Use code ${offer.code} at checkout` : "Build your box"}
          </p>
          <h1>{describeOffer(offer)}</h1>
          <p>{offer.description}</p>
          <small>{describeOfferTerms(offer)}</small>
        </div>
        {groupSize > 0 && (
          <div className={styles.progress}>
            <div className={styles.slots}>
              {Array.from({ length: groupSize }, (_, index) => (
                <span key={index} className={index < filled ? styles.slotFull : styles.slot}>
                  {index < filled ? "🧦" : index + 1}
                </span>
              ))}
            </div>
            <p>
              {boxes > 0 ? `${boxes} box${boxes > 1 ? "es" : ""} unlocked! ` : ""}
              {filled < groupSize
                ? `Add ${groupSize - filled} more to complete the box.`
                : "Box complete — add more for another!"}
            </p>
            <Button variant="dark" size="sm" onClick={openDrawer}>
              View bag
            </Button>
          </div>
        )}
      </header>
      <ProductGrid products={eligible} />
    </div>
  );
}
