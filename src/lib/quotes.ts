import "server-only";
import { randomBytes } from "node:crypto";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { db, schema } from "@/db";
import { resolveCart, type CartItemsSchema } from "./cart";
import type { z } from "zod";

export function newQuoteNumber() {
  const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  return "DV-" + Array.from(randomBytes(8), (b) => alphabet[b % alphabet.length]).join("");
}

/** Secret in the customer's quote URL: unguessable, so nobody can read someone else's request. */
export const newAccessToken = () => randomBytes(24).toString("base64url");

export type QuoteCustomer = {
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  governorate: string;
  city: string;
  message: string;
  deadline: string;
};

/**
 * Creates a quote request. The selected articles are re-checked against the catalogue, so a
 * request can never carry an option or a flag the admin does not allow. A request may also have
 * no article at all — just the customer's message — when they need something not in the catalogue.
 */
export async function createQuote(
  items: z.infer<typeof CartItemsSchema>,
  locale: string,
  customer: QuoteCustomer,
): Promise<{ ok: true; quote: schema.Quote; items: schema.QuoteItem[] } | { ok: false; invalid: number[] }> {
  const { lines, invalid } = await resolveCart(items, locale);
  if (invalid.length) return { ok: false, invalid };

  const created = await db.transaction(async (tx) => {
    const [q] = await tx
      .insert(schema.quotes)
      .values({ ...customer, number: newQuoteNumber(), accessToken: newAccessToken(), locale })
      .returning();

    const saved: schema.QuoteItem[] = [];
    for (const line of lines) {
      const [item] = await tx
        .insert(schema.quoteItems)
        .values({
          quoteId: q.id,
          productId: line.productId,
          productName: line.name,
          unitPrice: 0, // column kept from the priced shop; quotes carry no price
          quantity: line.quantity,
          selections: line.resolved,
        })
        .returning();
      saved.push(item);

      // Link the customer's files so the shop can download them from the back office.
      if (line.uploadIds.length) {
        await tx
          .update(schema.uploads)
          .set({ quoteItemId: item.id })
          .where(and(inArray(schema.uploads.id, [...new Set(line.uploadIds)]), isNull(schema.uploads.quoteItemId)));
      }
    }
    return { quote: q, items: saved };
  });

  return { ok: true, ...created };
}

export async function getQuoteByToken(token: string) {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null;
  return db.query.quotes.findFirst({ where: eq(schema.quotes.accessToken, token), with: { items: true } });
}
