import "server-only";
import { asc, inArray } from "drizzle-orm";
import { db, schema } from "@/db";

/**
 * The home page photos the admin can replace in /admin/home. Until they do, the photos of the
 * original design are used, so the page never shows an empty frame.
 */
export const HOME_IMAGES = {
  hero: { key: "home.hero", fallback: "/images/home/hero-flag.jpg", label: "Grande photo du haut", hint: "À droite du titre. Format paysage, idéalement 1600 × 950 px ou plus." },
  about: { key: "home.about", fallback: "/images/home/about-sewing.jpg", label: "Photo « À propos »", hint: "À côté de la présentation de l'entreprise. Format paysage large (16:7)." },
  cta: { key: "home.cta", fallback: "/images/home/cta-flags.jpg", label: "Fond du bandeau « Contactez-nous »", hint: "Affichée en transparence derrière le bandeau bleu, en bas de chaque page." },
} as const;

export type HomeImageSlot = keyof typeof HOME_IMAGES;
export type HomeImages = Record<HomeImageSlot, string>;

/** Current photo of each slot, with the original design's photo where none was uploaded. */
export async function getHomeImages(): Promise<HomeImages> {
  const keys = Object.values(HOME_IMAGES).map((s) => s.key);
  const rows = await db.select().from(schema.siteSettings).where(inArray(schema.siteSettings.key, keys));
  const byKey = new Map(rows.map((r) => [r.key, r.value]));
  return Object.fromEntries(
    (Object.keys(HOME_IMAGES) as HomeImageSlot[]).map((slot) => [slot, byKey.get(HOME_IMAGES[slot].key) || HOME_IMAGES[slot].fallback]),
  ) as HomeImages;
}

/** Only the photos the admin actually uploaded (no fallbacks), for the admin form. */
export async function getUploadedHomeImages(): Promise<Record<HomeImageSlot, string | null>> {
  const keys = Object.values(HOME_IMAGES).map((s) => s.key);
  const rows = await db.select().from(schema.siteSettings).where(inArray(schema.siteSettings.key, keys));
  const byKey = new Map(rows.map((r) => [r.key, r.value]));
  return Object.fromEntries((Object.keys(HOME_IMAGES) as HomeImageSlot[]).map((slot) => [slot, byKey.get(HOME_IMAGES[slot].key) ?? null])) as Record<
    HomeImageSlot,
    string | null
  >;
}

export async function getGallery() {
  return db.select().from(schema.galleryImages).orderBy(asc(schema.galleryImages.sort), asc(schema.galleryImages.createdAt));
}
