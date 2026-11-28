import { Router } from "express";
import { offerInputSchema, settingsInputSchema, type OfferInput } from "@abnv/shared";
import { db } from "../db.ts";
import { HttpError, notFound, parse } from "../lib/http-error.ts";
import { requireMember } from "../middleware/auth.ts";
import { forgetCompany } from "../middleware/company.ts";
import { toOffer, toSettings } from "../mappers/catalog-mapper.ts";

/** Offers / coupon codes and store settings. OWNER and ADMIN only. */
export const adminOfferRoutes = Router();
adminOfferRoutes.use(["/offers", "/settings"], requireMember(["OWNER", "ADMIN"]));

function offerData(input: OfferInput) {
  return {
    ...input,
    startsAt: input.startsAt ? new Date(input.startsAt) : null,
    endsAt: input.endsAt ? new Date(input.endsAt) : null,
  };
}

async function assertCodeFree(companyId: string, code: string | null, exceptId?: string) {
  if (!code) return;
  const clash = await db().offer.findFirst({
    where: { companyId, code, id: exceptId ? { not: exceptId } : undefined },
  });
  if (clash) throw new HttpError(409, `The code ${code} is already used by "${clash.name}".`);
}

adminOfferRoutes.get("/offers", async (req, res) => {
  const offers = await db().offer.findMany({
    where: { companyId: req.company.id },
    orderBy: { createdAt: "desc" },
  });
  res.json(offers.map(toOffer));
});

adminOfferRoutes.post("/offers", async (req, res) => {
  const input = parse(offerInputSchema, req.body);
  await assertCodeFree(req.company.id, input.code);
  const offer = await db().offer.create({
    data: { ...offerData(input), companyId: req.company.id },
  });
  res.status(201).json(toOffer(offer));
});

adminOfferRoutes.put("/offers/:id", async (req, res) => {
  const input = parse(offerInputSchema, req.body);
  await assertCodeFree(req.company.id, input.code, req.params.id);
  const updated = await db().offer.updateMany({
    where: { id: req.params.id, companyId: req.company.id },
    data: offerData(input),
  });
  if (updated.count === 0) throw notFound("Offer not found");
  res.json(toOffer(await db().offer.findUniqueOrThrow({ where: { id: req.params.id } })));
});

adminOfferRoutes.delete("/offers/:id", async (req, res) => {
  const deleted = await db().offer.deleteMany({
    where: { id: req.params.id, companyId: req.company.id },
  });
  if (deleted.count === 0) throw notFound("Offer not found");
  res.status(204).end();
});

adminOfferRoutes.get("/settings", (req, res) => {
  res.json(toSettings(req.company.settings));
});

adminOfferRoutes.put("/settings", async (req, res) => {
  const settings = parse(settingsInputSchema, req.body);
  const company = await db().company.update({
    where: { id: req.company.id },
    data: { settings, name: settings.storeName },
  });
  forgetCompany(company.slug);
  res.json(toSettings(company.settings));
});
