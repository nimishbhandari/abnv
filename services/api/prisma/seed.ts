import type { Prisma } from "../src/generated/prisma/client.ts";
import { hashSecret } from "../src/auth/password.ts";
import { db } from "../src/db.ts";
import { DEFAULT_SETTINGS } from "../src/mappers/catalog-mapper.ts";
import { SEED_CATEGORIES, SEED_PRODUCTS, type SeedProduct } from "./data/seed-catalog.ts";
import { seedDemoOrders } from "./seed-orders.ts";

const COMPANY_SLUG = process.env.DEFAULT_COMPANY_SLUG || "abnv";

/** Pack pricing: each extra pair is a bit cheaper, MRP sits ~80% above the price. */
function variantsFor(product: SeedProduct) {
  const sizes = product.sizes ?? [null];
  return product.packs.flatMap((packSize) =>
    sizes.map((size) => {
      const perPair = packSize === 1 ? 1 : packSize === 3 ? 0.87 : 0.8;
      const price = Math.round((product.basePrice * packSize * perPair) / 10) * 10 - 1;
      const packLabel = packSize === 1 ? "Single pair" : `Pack of ${packSize}`;
      return {
        sku: `${product.slug}-${packSize}${size ? `-${size[0]}` : ""}`.toUpperCase(),
        title: size ? `${packLabel} · ${size}` : packLabel,
        packSize,
        size,
        price,
        mrp: Math.round((price * 1.8) / 10) * 10 - 1,
        stock: 20 + ((product.slug.length * 7 + packSize * 13) % 60),
      };
    }),
  );
}

async function main() {
  const prisma = db();
  const company = await prisma.company.upsert({
    where: { slug: COMPANY_SLUG },
    update: {},
    create: {
      slug: COMPANY_SLUG,
      name: "abnv",
      orderPrefix: "ABNV",
      settings: { ...DEFAULT_SETTINGS } as Prisma.InputJsonObject,
    },
  });

  const categoryIds = new Map<string, string>();
  for (const [sortOrder, category] of SEED_CATEGORIES.entries()) {
    const row = await prisma.category.upsert({
      where: { companyId_slug: { companyId: company.id, slug: category.slug } },
      update: {},
      create: { ...category, sortOrder, companyId: company.id },
    });
    categoryIds.set(category.slug, row.id);
  }

  for (const [index, product] of SEED_PRODUCTS.entries()) {
    const exists = await prisma.product.findUnique({
      where: { companyId_slug: { companyId: company.id, slug: product.slug } },
    });
    if (exists) continue;
    await prisma.product.create({
      data: {
        companyId: company.id,
        categoryId: categoryIds.get(product.category) ?? null,
        slug: product.slug,
        name: product.name,
        description: product.description,
        length: product.length,
        gender: product.gender,
        badges: product.badges,
        tags: product.tags,
        art: { ...product.art },
        images: [],
        isFeatured: product.featured ?? false,
        createdAt: new Date(Date.now() - index * 36e5),
        variants: {
          create: variantsFor(product).map((variant, position) => ({ ...variant, position })),
        },
      },
    });
  }

  if ((await prisma.offer.count({ where: { companyId: company.id } })) === 0) {
    const sports = categoryIds.get("sports") ?? "";
    await prisma.offer.createMany({
      data: [
        {
          name: "Any 3 for ₹699",
          description: "Mix and match any three single pairs or packs.",
          type: "BUNDLE_PRICE",
          quantity: 3,
          bundlePrice: 699,
          isFeatured: true,
        },
        {
          name: "Buy 4 Get 2 Free",
          description: "Pick six, pay for four. Cheapest two are on us.",
          type: "BUY_X_GET_Y",
          buyQuantity: 4,
          getQuantity: 2,
          isFeatured: true,
        },
        {
          name: "Sports Any 2 for ₹449",
          description: "Two sports pairs for ₹449.",
          type: "BUNDLE_PRICE",
          scope: "CATEGORIES",
          targetIds: [sports],
          quantity: 2,
          bundlePrice: 449,
        },
        {
          name: "Welcome 10% off",
          description: "10% off your first order.",
          code: "WELCOME10",
          type: "PERCENT_OFF",
          percent: 10,
          maxDiscount: 200,
          autoApply: false,
          isFeatured: true,
        },
        {
          name: "₹150 off above ₹1,499",
          description: "Flat ₹150 off on bigger bags.",
          code: "FLAT150",
          type: "FLAT_OFF",
          amount: 150,
          minSubtotal: 1499,
          autoApply: false,
          isFeatured: true,
        },
      ].map(
        (offer): Prisma.OfferCreateManyInput => ({
          ...(offer as Omit<Prisma.OfferCreateManyInput, "companyId">),
          companyId: company.id,
        }),
      ),
    });
  }

  const ownerEmail = (process.env.SEED_OWNER_EMAIL || "owner@abnv.local").toLowerCase();
  const ownerPassword = process.env.SEED_OWNER_PASSWORD || "change-me-please";
  const owner = await prisma.user.upsert({
    where: { email: ownerEmail },
    update: {},
    create: {
      email: ownerEmail,
      name: "Store owner",
      passwordHash: await hashSecret(ownerPassword),
    },
  });
  await prisma.membership.upsert({
    where: { userId_companyId: { userId: owner.id, companyId: company.id } },
    update: {},
    create: { userId: owner.id, companyId: company.id, role: "OWNER" },
  });

  if (process.env.SEED_DEMO_ORDERS !== "false") await seedDemoOrders(company.id);
  console.info(`Seeded store "${company.slug}". Owner login: ${ownerEmail}`);
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
