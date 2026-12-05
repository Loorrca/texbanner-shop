import { NextResponse } from "next/server";
import { z } from "zod";
import { CartItemsSchema, resolveCart } from "@/lib/cart";

const Body = z.object({ locale: z.enum(["fr", "ar"]).default("fr"), items: CartItemsSchema });

/** Labels of the chosen options for each line of the quote selection, and the lines that are no longer valid. */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid selection" }, { status: 400 });
  const { lines, invalid } = await resolveCart(parsed.data.items, parsed.data.locale);
  return NextResponse.json({
    lines: lines.map(({ index, resolved }) => ({
      index,
      resolved: resolved.filter((r) => r.type !== "upload").map(({ label, valueLabel }) => ({ label, valueLabel })),
    })),
    invalid,
  });
}
