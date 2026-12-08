import Link from "next/link";
import type { schema } from "@/db";
import { countryName, flagSrc } from "@/lib/countries";

/** One visit in the admin: where from, on what, and the pages seen in order. Plain HTML, no client JS. */

export type JourneyPage = { at: Date; label: string; kind: string };
type Visit = typeof schema.visits.$inferSelect;

export function formatDuration(seconds: number) {
  const s = Math.round(seconds);
  if (s < 10) return "< 10 s";
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ${String(s % 60).padStart(2, "0")}`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
}

const time = (d: Date) => d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Tunis" });
const day = (d: Date) => d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "Africa/Tunis" });

export function placeOf(visit: Pick<Visit, "city" | "region" | "country">) {
  const country = visit.country ? countryName(visit.country.toLowerCase(), "fr") : "";
  const local = [visit.city, visit.region && visit.region !== visit.city ? visit.region : ""].filter(Boolean).join(", ");
  return [local, country].filter(Boolean).join(" · ") || "Lieu inconnu";
}

export function VisitJourney({
  visit,
  pages,
  quote,
  open = false,
}: {
  visit: Visit;
  pages: JourneyPage[];
  quote?: { id: string; number: string };
  open?: boolean;
}) {
  const seconds = (visit.lastSeenAt.getTime() - visit.startedAt.getTime()) / 1000;
  const online = Date.now() - visit.lastSeenAt.getTime() < 5 * 60_000;
  const products = pages.filter((p) => p.kind === "product").length;

  return (
    <details open={open} className="group/visit">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm hover:bg-stone-50 [&::-webkit-details-marker]:hidden">
        <span className="w-40 shrink-0 whitespace-nowrap tabular-nums text-stone-500">
          <span className="me-1 inline-block text-stone-400 transition group-open/visit:rotate-90">▸</span>
          {day(visit.startedAt)} {time(visit.startedAt)}
        </span>
        <span className="flex min-w-48 flex-1 items-center gap-2 font-semibold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {visit.country && <img src={flagSrc(visit.country.toLowerCase())} alt="" className="h-3.5 w-5 rounded-[2px] object-cover ring-1 ring-black/10" />}
          {placeOf(visit)}
          {online && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">en ligne</span>}
        </span>
        <span className="text-stone-600">
          {visit.device} · {visit.os} · {visit.browser}
        </span>
        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-700">{visit.source}</span>
        <span className="w-40 text-end tabular-nums text-stone-600">
          {visit.pageviews} page{visit.pageviews > 1 ? "s" : ""} · {formatDuration(seconds)}
        </span>
        {quote ? (
          <Link href={`/admin/quotes/${quote.id}`} className="rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-white hover:bg-brand/90">
            Devis {quote.number}
          </Link>
        ) : (
          products > 0 && <span className="text-xs text-stone-400">{products} article{products > 1 ? "s" : ""} vu{products > 1 ? "s" : ""}</span>
        )}
      </summary>

      <div className="border-t border-stone-100 bg-stone-50/60 px-5 py-4 text-sm">
        <dl className="mb-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-stone-500">
          <div>
            <dt className="inline">Arrivé depuis : </dt>
            <dd className="inline font-semibold text-stone-700">
              {visit.source}
              {visit.referrerHost && visit.referrerHost !== visit.source && ` (${visit.referrerHost})`}
              {visit.utmCampaign && ` · campagne « ${visit.utmCampaign} »`}
            </dd>
          </div>
          <div>
            <dt className="inline">Langue du navigateur : </dt>
            <dd className="inline font-semibold text-stone-700">{visit.language || "—"}</dd>
          </div>
          <div>
            <dt className="inline">Site en : </dt>
            <dd className="inline font-semibold text-stone-700">{visit.locale === "ar" ? "arabe" : "français"}</dd>
          </div>
        </dl>
        <ol className="space-y-1">
          {pages.map((p, i) => {
            const next = pages[i + 1]?.at ?? visit.lastSeenAt;
            const spent = (next.getTime() - p.at.getTime()) / 1000;
            return (
              <li key={i} className="flex items-baseline gap-3">
                <span className="w-12 shrink-0 tabular-nums text-xs text-stone-400">{time(p.at)}</span>
                <span className={`flex-1 ${p.kind === "product" ? "font-semibold text-ink" : p.kind === "quoteSent" ? "font-bold text-emerald-700" : "text-stone-700"}`}>
                  {p.kind === "product" && <span className="me-1.5 rounded bg-brand/10 px-1.5 py-0.5 text-[0.6875rem] font-bold text-brand">Article</span>}
                  {p.label}
                </span>
                <span className="tabular-nums text-xs text-stone-400">{i < pages.length - 1 || spent > 0 ? formatDuration(spent) : ""}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </details>
  );
}
