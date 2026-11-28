import { useState } from "react";
import type { Product } from "@abnv/shared";
import { SockArt, SockStack } from "@abnv/ui";
import styles from "./product-gallery.module.css";

interface ProductGalleryProps {
  product: Product;
  packSize: number;
  tint: string;
}

type View = "pack" | "single" | "pair";

/** Illustrated "photos": the selected pack, a single sock, and a facing pair. Real images win when present. */
export function ProductGallery({ product, packSize, tint }: ProductGalleryProps) {
  const [view, setView] = useState<View>("pack");
  const [image, setImage] = useState<string | null>(product.images[0] ?? null);

  const views: { key: View; label: string }[] = [
    { key: "pack", label: packSize > 1 ? `Pack of ${packSize}` : "The sock" },
    { key: "single", label: "Close up" },
    { key: "pair", label: "The pair" },
  ];

  function renderView(key: View, large: boolean) {
    if (key === "single")
      return <SockArt art={product.art} length={product.length} title={product.name} />;
    if (key === "pair") {
      return (
        <div className={styles.pair}>
          <SockArt art={product.art} length={product.length} />
          <SockArt art={product.art} length={product.length} flip />
        </div>
      );
    }
    return (
      <SockStack
        art={product.art}
        length={product.length}
        count={large ? packSize : Math.min(packSize, 2)}
        title={product.name}
      />
    );
  }

  return (
    <div className={styles.gallery}>
      <div className={styles.stage} style={{ background: tint }}>
        {image ? (
          <img src={image} alt={product.name} className={styles.photo} />
        ) : (
          <div className={styles[view]}>{renderView(view, true)}</div>
        )}
      </div>
      <div className={styles.thumbs}>
        {views.map((item) => (
          <button
            key={item.key}
            className={!image && view === item.key ? styles.thumbOn : styles.thumb}
            onClick={() => {
              setImage(null);
              setView(item.key);
            }}
            aria-label={item.label}
            style={{ background: tint }}
          >
            <div className={styles.thumbArt}>{renderView(item.key, false)}</div>
          </button>
        ))}
        {product.images.map((url) => (
          <button
            key={url}
            className={image === url ? styles.thumbOn : styles.thumb}
            onClick={() => setImage(url)}
            aria-label="Photo"
          >
            <img src={url} alt="" />
          </button>
        ))}
      </div>
    </div>
  );
}
