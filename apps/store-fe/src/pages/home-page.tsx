import { CategoryTiles } from "../components/home/category-tiles.tsx";
import { DealCards } from "../components/home/deal-cards.tsx";
import { FoundersStory } from "../components/home/founders-story.tsx";
import { HeroSection } from "../components/home/hero-section.tsx";
import { ProductTabs } from "../components/home/product-tabs.tsx";
import { PromiseStrip } from "../components/home/promise-strip.tsx";
import { SectionHeading } from "../components/home/section-heading.tsx";
import { SockWall } from "../components/home/sock-wall.tsx";
import { Accordion } from "../components/ui/accordion.tsx";
import { FAQS } from "../content/faqs.ts";
import { useCatalog } from "../hooks/use-catalog.ts";
import styles from "./home-page.module.css";

export function HomePage() {
  const { catalog } = useCatalog();
  if (!catalog) return null;
  const { products, categories, offers, settings } = catalog;
  const heroOffer = offers.find((offer) => offer.isFeatured && offer.autoApply && !offer.code);

  return (
    <>
      <HeroSection products={products} offer={heroOffer} />
      <PromiseStrip settings={settings} />
      <ProductTabs products={products} />
      <CategoryTiles categories={categories} products={products} />
      <DealCards offers={offers} />
      <FoundersStory products={products} />
      <SockWall products={products} />
      <section className={styles.faq}>
        <SectionHeading eyebrow="Questions?" title="Good to know" />
        <Accordion items={FAQS} openFirst />
      </section>
    </>
  );
}
