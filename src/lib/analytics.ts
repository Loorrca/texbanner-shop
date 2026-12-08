import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, desc, eq, gt, lt, sql } from "drizzle-orm";
import { db, schema } from "@/db";

/**
 * Anonymous visitor statistics, shown in /admin/visitors.
 *
 * Privacy by design: no cookie on the public site and no IP address in the database.
 * A visitor is sha256(daily salt + IP + browser). The salt changes every day and the old one
 * is overwritten, so a hash cannot be turned back into an IP or linked to the next day.
 * Location comes from Cloudflare's headers (country always; region and city once
 * "Add visitor location headers" is switched on in Cloudflare → Rules → Transform Rules).
 */

export const VISIT_GAP_MS = 30 * 60_000;
/** Set on the browser of whoever logs into /admin, so the shop's own browsing is not counted. */
export const STAFF_COOKIE = "tb_staff";
const RETENTION_DAYS = 400;
const SALT_KEY = "analytics.salt";

/* ------------------------------------------------------------------ salt */

let salt: { day: string; value: string } | null = null;

function tunisDay(d = new Date()) {
  return d.toLocaleDateString("en-CA", { timeZone: "Africa/Tunis" });
}

async function dailySalt() {
  const day = tunisDay();
  if (salt?.day === day) return salt.value;
  // Kept in the database so a restart during the day doesn't split ongoing visits.
  const row = await db.query.siteSettings.findFirst({ where: eq(schema.siteSettings.key, SALT_KEY) });
  const [storedDay, storedValue] = row?.value.split(":") ?? [];
  if (storedDay === day && storedValue) {
    salt = { day, value: storedValue };
  } else {
    salt = { day, value: randomBytes(24).toString("hex") };
    await db
      .insert(schema.siteSettings)
      .values({ key: SALT_KEY, value: `${day}:${salt.value}` })
      .onConflictDoUpdate({ target: schema.siteSettings.key, set: { value: `${day}:${salt.value}` } });
  }
  return salt.value;
}

/* ------------------------------------------------------------- request info */

function ipOf(h: Headers) {
  return h.get("cf-connecting-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "";
}

export async function visitorHash(h: Headers) {
  const s = await dailySalt();
  return createHash("sha256").update(`${s}|${ipOf(h)}|${h.get("user-agent") ?? ""}`).digest("hex").slice(0, 32);
}

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|headless|lighthouse|pagespeed|curl|wget|python|httpclient|java\/|go-http|axios|node-fetch|monitor|uptime|scan/i;

export function isBot(ua: string) {
  return !ua || BOT.test(ua);
}

export function parseUserAgent(ua: string) {
  const device = /ipad|tablet|(android(?!.*mobile))/i.test(ua) ? "Tablette" : /mobi|iphone|ipod|android/i.test(ua) ? "Mobile" : "Ordinateur";
  const os = /windows/i.test(ua)
    ? "Windows"
    : /iphone|ipad|ipod/i.test(ua)
      ? "iOS"
      : /android/i.test(ua)
        ? "Android"
        : /mac os x|macintosh/i.test(ua)
          ? "macOS"
          : /cros/i.test(ua)
            ? "ChromeOS"
            : /linux/i.test(ua)
              ? "Linux"
              : "Autre";
  const browser = /edg(e|a|ios)?\//i.test(ua)
    ? "Edge"
    : /opr\/|opera/i.test(ua)
      ? "Opera"
      : /samsungbrowser/i.test(ua)
        ? "Samsung Internet"
        : /fban|fbav|fb_iab/i.test(ua)
          ? "Facebook (appli)"
          : /instagram/i.test(ua)
            ? "Instagram (appli)"
            : /firefox|fxios/i.test(ua)
              ? "Firefox"
              : /chrome|crios/i.test(ua)
                ? "Chrome"
                : /safari/i.test(ua)
                  ? "Safari"
                  : "Autre";
  return { device, os, browser };
}

const SOURCES: [RegExp, string][] = [
  [/(^|\.)google\./, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)(yahoo|duckduckgo|ecosia|qwant|yandex)\./, "Autres moteurs"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/, "Facebook"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, "WhatsApp"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, "LinkedIn"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)(t\.co|x\.com|twitter\.com)$/, "X / Twitter"],
];

/** Where the visitor came from, from the referrer and the landing URL's tracking parameters. */
export function classifySource(referrer: string, search: URLSearchParams, ownHost: string) {
  let host = "";
  try {
    host = referrer ? new URL(referrer).hostname.replace(/^www\./, "").toLowerCase() : "";
  } catch {}
  if (host && host === ownHost.replace(/^www\./, "")) host = "";
  const utm = (search.get("utm_source") ?? "").toLowerCase();
  let source = "Direct";
  if (search.has("gclid")) source = "Google (pub)";
  else if (search.has("fbclid") || /facebook|fb|meta/.test(utm)) source = host.includes("instagram") || utm.includes("insta") ? "Instagram" : "Facebook";
  else if (utm) source = utm.charAt(0).toUpperCase() + utm.slice(1, 40);
  else if (host) source = SOURCES.find(([re]) => re.test(host))?.[1] ?? host;
  return { source, referrerHost: host.slice(0, 120), utmCampaign: (search.get("utm_campaign") ?? "").slice(0, 80) };
}

function header(h: Headers, name: string) {
  const v = h.get(name)?.trim() ?? "";
  try {
    return decodeURIComponent(v).slice(0, 80);
  } catch {
    return v.slice(0, 80);
  }
}

/* -------------------------------------------------------------- recording */

async function currentVisit(hash: string) {
  return db.query.visits.findFirst({
    where: and(eq(schema.visits.visitorHash, hash), gt(schema.visits.lastSeenAt, new Date(Date.now() - VISIT_GAP_MS))),
    orderBy: desc(schema.visits.lastSeenAt),
  });
}

export async function recordPageView(h: Headers, input: { path: string; search: string; referrer: string }) {
  const hash = await visitorHash(h);
  const now = new Date();
  const visit = await currentVisit(hash);

  if (visit) {
    // A reload or a double effect in development: one view is enough.
    const last = await db.query.pageViews.findFirst({ where: eq(schema.pageViews.visitId, visit.id), orderBy: desc(schema.pageViews.at) });
    if (last?.path === input.path && now.getTime() - last.at.getTime() < 5_000) return;
    await db.insert(schema.pageViews).values({ visitId: visit.id, path: input.path, at: now });
    await db
      .update(schema.visits)
      .set({ lastSeenAt: now, pageviews: sql`${schema.visits.pageviews} + 1` })
      .where(eq(schema.visits.id, visit.id));
    return;
  }

  const ua = h.get("user-agent") ?? "";
  const ownHost = h.get("host")?.split(":")[0] ?? "";
  const country = (h.get("cf-ipcountry") ?? "").toUpperCase();
  const [created] = await db
    .insert(schema.visits)
    .values({
      visitorHash: hash,
      startedAt: now,
      lastSeenAt: now,
      locale: input.path.startsWith("/ar") ? "ar" : "fr",
      landingPath: input.path,
      ...classifySource(input.referrer, new URLSearchParams(input.search), ownHost),
      // XX = unknown, T1 = Tor
      country: /^[A-Z]{2}$/.test(country) && country !== "XX" && country !== "T1" ? country : "",
      region: header(h, "cf-region"),
      city: header(h, "cf-ipcity"),
      ...parseUserAgent(ua),
      language: (h.get("accept-language") ?? "").split(",")[0].trim().slice(0, 20),
    })
    .returning({ id: schema.visits.id });
  await db.insert(schema.pageViews).values({ visitId: created.id, path: input.path, at: now });

  // Housekeeping, now and then: detailed visits are kept about 13 months.
  if (Math.random() < 0.01) {
    await db.delete(schema.visits).where(lt(schema.visits.startedAt, new Date(Date.now() - RETENTION_DAYS * 86_400_000)));
  }
}

/** The visitor left or hid the page: extends the visit so the time on the last page is known. */
export async function recordLeave(h: Headers) {
  const visit = await currentVisit(await visitorHash(h));
  if (visit) await db.update(schema.visits).set({ lastSeenAt: new Date() }).where(eq(schema.visits.id, visit.id));
}

/** Links a new quote request to the visit it was sent from. Never throws. */
export async function linkQuoteToVisit(h: Headers, quoteId: string) {
  try {
    const visit = await currentVisit(await visitorHash(h));
    if (visit) await db.update(schema.quotes).set({ visitId: visit.id }).where(eq(schema.quotes.id, quoteId));
  } catch (e) {
    console.error("[analytics] could not link quote to visit", e);
  }
}

/* ----------------------------------------------------------------- display */

/** Human label for a site path, for the admin. Product and category names are filled in by the caller. */
export function describePath(path: string): { kind: "home" | "product" | "category" | "quote" | "quoteSent" | "gallery" | "other"; slug?: string; label: string } {
  const p = path.replace(/^\/(fr|ar)(?=\/|$)/, "") || "/";
  let m: RegExpMatchArray | null;
  if (p === "/") return { kind: "home", label: "Accueil" };
  if ((m = p.match(/^\/produit\/([^/]+)/))) return { kind: "product", slug: m[1], label: m[1] };
  if ((m = p.match(/^\/categorie\/([^/]+)/))) return { kind: "category", slug: m[1], label: m[1] };
  if (p === "/devis") return { kind: "quote", label: "Demande de devis" };
  if (p.startsWith("/devis/")) return { kind: "quoteSent", label: "Devis envoyé ✓" };
  if (p === "/galerie") return { kind: "gallery", label: "Galerie" };
  return { kind: "other", label: p };
}
