import { Router } from "express";
import { categoryInputSchema, productInputSchema, type ProductInput } from "@abnv/shared";
import { db, type Tx } from "../db.ts";
import { HttpError, notFound, parse } from "../lib/http-error.ts";
import { requireMember } from "../middleware/auth.ts";
import { toCategory, toProduct } from "../mappers/catalog-mapper.ts";

/** Products (with variants) and categories. OWNER and ADMIN only. */
export const adminCatalogRoutes = Router();
adminCatalogRoutes.use(["/products", "/categories"], requireMember(["OWNER", "ADMIN"]));

const PRODUCT_INCLUDE = { variants: true } as const;

function productData(input: ProductInput) {
  const { variants: _variants, ...product } = input;
  return product;
}

/** Updates, adds and removes variants so the product ends up with exactly `input.variants`. */
async function syncVariants(tx: Tx, productId: string, input: ProductInput) {
  const keepIds = input.variants.flatMap((variant) => (variant.id ? [variant.id] : []));
  await tx.variant.deleteMany({ where: { productId, id: { notIn: keepIds } } });
  for (const [position, variant] of input.variants.entries()) {
    const { id, ...data } = variant;
    if (id) await tx.variant.update({ where: { id, productId }, data: { ...data, position } });
    else await tx.variant.create({ data: { ...data, position, productId } });
  }
}

async function assertSlugFree(companyId: string, slug: string, exceptId?: string) {
  const clash = await db().product.findFirst({
    where: { companyId, slug, id: exceptId ? { not: exceptId } : undefined },
  });
  if (clash) throw new HttpError(409, `Another product already uses the link "${slug}".`);
}

adminCatalogRoutes.get("/products", async (req, res) => {
  const products = await db().product.findMany({
    where: { companyId: req.company.id },
    include: PRODUCT_INCLUDE,
    orderBy: { createdAt: "desc" },
  });
  res.json(products.map(toProduct));
});

adminCatalogRoutes.get("/products/:id", async (req, res) => {
  const product = await db().product.findFirst({
    where: { id: req.params.id, companyId: req.company.id },
    include: PRODUCT_INCLUDE,
  });
  if (!product) throw notFound("Product not found");
  res.json(toProduct(product));
});

adminCatalogRoutes.post("/products", async (req, res) => {
  const input = parse(productInputSchema, req.body);
  await assertSlugFree(req.company.id, input.slug);
  const product = await db().$transaction(async (tx) => {
    const created = await tx.product.create({
      data: { ...productData(input), companyId: req.company.id },
    });
    await syncVariants(tx, created.id, input);
    return tx.product.findUniqueOrThrow({ where: { id: created.id }, include: PRODUCT_INCLUDE });
  });
  res.status(201).json(toProduct(product));
});

adminCatalogRoutes.put("/products/:id", async (req, res) => {
  const input = parse(productInputSchema, req.body);
  const id = req.params.id;
  const existing = await db().product.findFirst({ where: { id, companyId: req.company.id } });
  if (!existing) throw notFound("Product not found");
  await assertSlugFree(req.company.id, input.slug, id);
  const product = await db().$transaction(async (tx) => {
    await tx.product.update({ where: { id }, data: productData(input) });
    await syncVariants(tx, id, input);
    return tx.product.findUniqueOrThrow({ where: { id }, include: PRODUCT_INCLUDE });
  });
  res.json(toProduct(product));
});

adminCatalogRoutes.delete("/products/:id", async (req, res) => {
  const deleted = await db().product.deleteMany({
    where: { id: req.params.id, companyId: req.company.id },
  });
  if (deleted.count === 0) throw notFound("Product not found");
  res.status(204).end();
});

adminCatalogRoutes.get("/categories", async (req, res) => {
  const categories = await db().category.findMany({
    where: { companyId: req.company.id },
    orderBy: { sortOrder: "asc" },
  });
  res.json(categories.map(toCategory));
});

adminCatalogRoutes.post("/categories", async (req, res) => {
  const input = parse(categoryInputSchema, req.body);
  const category = await db().category.create({ data: { ...input, companyId: req.company.id } });
  res.status(201).json(toCategory(category));
});

adminCatalogRoutes.put("/categories/:id", async (req, res) => {
  const input = parse(categoryInputSchema, req.body);
  const updated = await db().category.updateMany({
    where: { id: req.params.id, companyId: req.company.id },
    data: input,
  });
  if (updated.count === 0) throw notFound("Category not found");
  res.json(toCategory(await db().category.findUniqueOrThrow({ where: { id: req.params.id } })));
});

adminCatalogRoutes.delete("/categories/:id", async (req, res) => {
  const deleted = await db().category.deleteMany({
    where: { id: req.params.id, companyId: req.company.id },
  });
  if (deleted.count === 0) throw notFound("Category not found");
  res.status(204).end();
});
