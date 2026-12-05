"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/require-admin";
import { HOME_IMAGES, type HomeImageSlot } from "@/lib/site";

export type SiteResult = { ok: true } | { ok: false; error: string };

/** Only photos uploaded through the admin (re-encoded by src/lib/media.ts) are accepted. */
const mediaUrl = z.string().regex(/^\/media\/[0-9a-f-]{36}\.(webp|png)$/, "Image invalide");

/* ---------------------------------------------------------------- home page */

const HomeInput = z.object(
  Object.fromEntries((Object.keys(HOME_IMAGES) as HomeImageSlot[]).map((slot) => [slot, mediaUrl.nullable()])) as Record<
    HomeImageSlot,
    z.ZodNullable<typeof mediaUrl>
  >,
);

/** Saves the home page photos. `null` for a slot goes back to the original design's photo. */
export async function saveHomeImages(input: z.input<typeof HomeInput>): Promise<SiteResult> {
  await requireAdmin();
  const parsed = HomeInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Formulaire invalide" };

  await db.transaction(async (tx) => {
    for (const slot of Object.keys(HOME_IMAGES) as HomeImageSlot[]) {
      const key = HOME_IMAGES[slot].key;
      const value = parsed.data[slot];
      if (value) {
        await tx.insert(schema.siteSettings).values({ key, value }).onConflictDoUpdate({ target: schema.siteSettings.key, set: { value } });
      } else {
        await tx.delete(schema.siteSettings).where(eq(schema.siteSettings.key, key));
      }
    }
  });
  revalidatePath("/", "layout");
  return { ok: true };
}

/* ------------------------------------------------------------------ gallery */

const GalleryInput = z
  .array(
    z.object({
      image: mediaUrl,
      captionFr: z.string().trim().max(160),
      captionAr: z.string().trim().max(160),
    }),
  )
  .max(200, "200 photos maximum");

/** Replaces the whole gallery with the list as edited (order = position in the list). */
export async function saveGallery(input: z.input<typeof GalleryInput>): Promise<SiteResult> {
  await requireAdmin();
  const parsed = GalleryInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Formulaire invalide" };

  await db.transaction(async (tx) => {
    await tx.delete(schema.galleryImages);
    if (parsed.data.length) {
      await tx.insert(schema.galleryImages).values(parsed.data.map((g, sort) => ({ ...g, sort })));
    }
  });
  revalidatePath("/", "layout");
  revalidatePath("/admin/gallery");
  return { ok: true };
}
