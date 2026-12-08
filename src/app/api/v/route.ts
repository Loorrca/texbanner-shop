import { NextResponse } from "next/server";
import { z } from "zod";
import { isBot, recordLeave, recordPageView, STAFF_COOKIE } from "@/lib/analytics";
import { fromInternet } from "@/lib/maintenance";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/** Page-view beacon sent by <VisitTracker /> (src/components/VisitTracker.tsx). */
const Body = z.discriminatedUnion("t", [
  z.object({
    t: z.literal("view"),
    p: z.string().max(300).regex(/^\/(fr|ar)(\/|$)/),
    q: z.string().max(500).default(""),
    r: z.string().max(500).default(""),
  }),
  z.object({ t: z.literal("leave") }),
]);

export async function POST(req: Request) {
  // Always 204: the beacon has nobody to show an error to.
  const done = new NextResponse(null, { status: 204 });
  const h = req.headers;
  if (isBot(h.get("user-agent") ?? "")) return done;
  if (h.get("cookie")?.includes(`${STAFF_COOKIE}=1`)) return done;
  // On the Pi, only visits from the internet (through Cloudflare) count — not the shop's own network.
  if (process.env.NODE_ENV === "production" && !fromInternet(req)) return done;
  if (!rateLimit(`v:${h.get("cf-connecting-ip") || clientIp(req)}`, 120, 60_000)) return done;

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return done;
  try {
    if (parsed.data.t === "view") await recordPageView(h, { path: parsed.data.p, search: parsed.data.q, referrer: parsed.data.r });
    else await recordLeave(h);
  } catch (e) {
    console.error("[analytics]", e);
  }
  return done;
}
