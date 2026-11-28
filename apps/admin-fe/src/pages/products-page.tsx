import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router";
import { SOCK_LENGTH_LABELS, formatPrice } from "@abnv/shared";
import { Icon, SockArt } from "@abnv/ui";
import { adminApi } from "../api/admin-api.ts";
import { ButtonLink } from "../components/ui/button-link.tsx";
import { PageHeader } from "../components/ui/page-header.tsx";
import form from "../components/ui/form.module.css";
import table from "../components/ui/table.module.css";
import styles from "./products-page.module.css";

export function ProductsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const products = useQuery({ queryKey: ["products"], queryFn: adminApi.products });
  const categories = useQuery({ queryKey: ["categories"], queryFn: adminApi.categories });
  const categoryName = new Map(categories.data?.map((category) => [category.id, category.name]));
  const list = (products.data ?? []).filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={`${products.data?.length ?? 0} products`}
        actions={
          <ButtonLink to="/products/new">
            <Icon name="plus" size={16} /> New product
          </ButtonLink>
        }
      />
      <input
        className={`${form.input} ${styles.search}`}
        placeholder="Search products…"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <div className={table.wrap}>
        <table className={table.table}>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Options</th>
              <th className={table.num}>Price</th>
              <th className={table.num}>Stock</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {list.map((product) => {
              const prices = product.variants.map((variant) => variant.price);
              const stock = product.variants.reduce((sum, variant) => sum + variant.stock, 0);
              return (
                <tr
                  key={product.id}
                  className={table.clickable}
                  onClick={() => navigate(`/products/${product.id}`)}
                >
                  <td>
                    <div className={styles.product}>
                      <div className={styles.thumb}>
                        <SockArt art={product.art} length={product.length} />
                      </div>
                      <div>
                        <div className={table.strong}>{product.name}</div>
                        <div className={table.muted}>
                          {SOCK_LENGTH_LABELS[product.length]} · /{product.slug}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{product.categoryId ? categoryName.get(product.categoryId) : "—"}</td>
                  <td className={table.muted}>{product.variants.length} variants</td>
                  <td className={table.num}>
                    {formatPrice(Math.min(...prices))}
                    {Math.max(...prices) !== Math.min(...prices) &&
                      ` – ${formatPrice(Math.max(...prices))}`}
                  </td>
                  <td className={`${table.num} ${stock < 20 ? styles.lowStock : ""}`}>{stock}</td>
                  <td>
                    <span className={product.isActive ? styles.live : styles.hidden}>
                      {product.isActive ? "Live" : "Hidden"}
                    </span>
                    {product.isFeatured && <span className={styles.featured}>★</span>}
                  </td>
                </tr>
              );
            })}
            {products.data && list.length === 0 && (
              <tr>
                <td colSpan={6} className={table.empty}>
                  No products match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
