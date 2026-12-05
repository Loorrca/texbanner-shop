import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { SHOP } from "./config";
import { getCustomFlags, getHiddenFlags } from "./emblems";
import { resolveSelections, SelectionError, type ResolvedSelection } from "./options";

/**
 * The customer's quote selection ("ma demande de devis"), as sent by the browser.
 * Empty is allowed: a quote request can also be a plain message.
 */
export const CartItemsSchema = z
  .array(
    z.object({
      slug: z.string().min(1).max(100),
      quantity: z.number().int().min(1).max(SHOP.maxQuantityPerLine),
      selections: z.record(z.string().max(100), z.string().max(500)),
    }),
  )
  .max(50);

export type ResolvedLine = {
  index: number;
  productId: string;
  slug: string;
  name: string;
  quantity: number;
  resolved: ResolvedSelection[];
  uploadIds: string[];
};

/**
 * Re-checks every line against the catalogue in the database: the article still exists and is
 * active, every option and flag is one the admin allows. Lines that no longer pass are returned
 * in `invalid` (by index) so the customer can remove them. There are no prices: the shop quotes.
 */
export async function resolveCart(items: z.infer<typeof CartItemsSchema>, locale: string) {
  const slugs = [...new Set(items.map((i) => i.slug))];
  const products = slugs.length
    ? await db.query.products.findMany({ where: and(inArray(schema.products.slug, slugs), eq(schema.products.active, true)) })
    : [];
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const [customFlags, hiddenFlags] = await Promise.all([getCustomFlags(), getHiddenFlags()]);

  const lines: ResolvedLine[] = [];
  const invalid: number[] = [];
  items.forEach((item, index) => {
    const p = bySlug.get(item.slug);
    if (!p) return invalid.push(index);
    try {
      // The price fields left in the catalogue data are ignored: only the selections matter.
      const { resolved } = resolveSelections(0, p.options, item.selections, locale, customFlags, hiddenFlags);
      lines.push({
        index,
        productId: p.id,
        slug: p.slug,
        name: locale === "ar" ? p.nameAr : p.nameFr,
        quantity: item.quantity,
        resolved,
        uploadIds: resolved.filter((r) => r.type === "upload").map((r) => r.value),
      });
    } catch (e) {
      if (e instanceof SelectionError) invalid.push(index);
      else throw e;
    }
  });
  return { lines, invalid };
}
