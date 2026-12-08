import { and, desc, gte, inArray, isNotNull, sql } from "drizzle-orm";
import Link from "next/link";
import { db, schema } from "@/db";
import { describePath } from "@/lib/analytics";
import { countryName, flagSrc } from "@/lib/countries";
import { VisitJourney, formatDuration, type JourneyPage } from "@/components/admin/VisitJourney";

export const metadata = { title: "Visiteurs · Admin" };

const PERIODS = [
  { days: 1, label: "Aujourd'hui" },
  { days: 7, label: "7 jours" },
  { days: 30, label: "30 jours" },
  { days: 90, label: "3 mois" },
  { days: 365, label: "12 mois" },
] as const;

const TZ = "Africa/Tunis";

export default async function AdminVisitors({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const { p } = await searchParams;
  const period = PERIODS.find((x) => String(x.days) === p) ?? PERIODS[2];
  const hourly = period.days === 1;
  const v = schema.visits;
  const pv = schema.pageViews;

  // Start of the period, midnight in Tunis.
  const since = sql`((date_trunc('day', now() AT TIME ZONE ${TZ}) - make_interval(days => ${period.days - 1})) AT TIME ZONE ${TZ})`;
  const inPeriod = gte(v.startedAt, since);

  const [[kpi], [online], [quoteStats], series, pages, products, categories] = await Promise.all([
    db
      .select({
        visits: sql<number>`count(*)::int`,
        visitors: sql<number>`count(distinct ${v.visitorHash})::int`,
        views: sql<number>`coalesce(sum(${v.pageviews}), 0)::int`,
        avgSeconds: sql<number>`coalesce(avg(extract(epoch from ${v.lastSeenAt} - ${v.startedAt})), 0)::float`,
        oneLook: sql<number>`count(*) filter (where ${v.pageviews} = 1)::int`,
        withCity: sql<number>`count(*) filter (where ${v.city} <> '')::int`,
      })
      .from(v)
      .where(inPeriod),
    db.select({ n: sql<number>`count(*)::int` }).from(v).where(gte(v.lastSeenAt, sql`now() - interval '5 minutes'`)),
    db
      .select({ total: sql<number>`count(*)::int`, linked: sql<number>`count(${schema.quotes.visitId})::int` })
      .from(schema.quotes)
      .where(gte(schema.quotes.createdAt, since)),
    db
      .select({
        bucket: sql<string>`to_char(date_trunc(${hourly ? "hour" : "day"}, ${v.startedAt} AT TIME ZONE ${TZ}), ${hourly ? "HH24" : "YYYY-MM-DD"})`.as("bucket"),
        visits: sql<number>`count(*)::int`,
        visitors: sql<number>`count(distinct ${v.visitorHash})::int`,
      })
      .from(v)
      .where(inPeriod)
      .groupBy(sql`1`),
    db
      .select({
        page: sql<string>`regexp_replace(${pv.path}, '^/(fr|ar)', '')`.as("page"),
        views: sql<number>`count(*)::int`,
        visits: sql<number>`count(distinct ${pv.visitId})::int`,
      })
      .from(pv)
      .where(gte(pv.at, since))
      .groupBy(sql`1`)
      .orderBy(desc(sql`count(*)`))
      .limit(500),
    db.select({ slug: schema.products.slug, name: schema.products.nameFr }).from(schema.products),
    db.select({ slug: schema.categories.slug, name: schema.categories.nameFr }).from(schema.categories),
  ]);

  const productName = new Map(products.map((x) => [x.slug, x.name]));
  const categoryName = new Map(categories.map((x) => [x.slug, x.name]));
  const label = (path: string) => {
    const d = describePath(path);
    if (d.kind === "product") return productName.get(d.slug!) ?? d.slug!;
    if (d.kind === "category") return `Catégorie · ${categoryName.get(d.slug!) ?? d.slug}`;
    return d.label;
  };

  const breakdown = async (col: typeof v.source | typeof v.country | typeof v.device | typeof v.browser | typeof v.os | typeof v.locale) =>
    db
      .select({ key: sql<string>`${col}`, n: sql<number>`count(*)::int` })
      .from(v)
      .where(inPeriod)
      .groupBy(col)
      .orderBy(desc(sql`count(*)`))
      .limit(12);

  const [sources, countries, devices, browsers, systems, locales, cities, recent] = await Promise.all([
    breakdown(v.source),
    breakdown(v.country),
    breakdown(v.device),
    breakdown(v.browser),
    breakdown(v.os),
    breakdown(v.locale),
    db
      .select({ city: v.city, region: v.region, country: v.country, n: sql<number>`count(*)::int` })
      .from(v)
      .where(and(inPeriod, sql`${v.city} <> ''`))
      .groupBy(v.city, v.region, v.country)
      .orderBy(desc(sql`count(*)`))
      .limit(12),
    db.query.visits.findMany({
      where: inPeriod,
      orderBy: desc(v.startedAt),
      limit: 60,
      with: { pages: { orderBy: (x, { asc }) => asc(x.at) } },
    }),
  ]);

  const quotesByVisit = new Map(
    recent.length
      ? (
          await db
            .select({ id: schema.quotes.id, number: schema.quotes.number, visitId: schema.quotes.visitId })
            .from(schema.quotes)
            .where(and(isNotNull(schema.quotes.visitId), inArray(schema.quotes.visitId, recent.map((r) => r.id))))
        ).map((q) => [q.visitId!, q])
      : [],
  );

  // Every day (or hour) of the period, including the empty ones.
  const byBucket = new Map(series.map((s) => [s.bucket, s]));
  const buckets: { key: string; label: string; visits: number; visitors: number }[] = [];
  if (hourly) {
    const nowHour = Number(new Date().toLocaleString("en-GB", { hour: "2-digit", hour12: false, timeZone: TZ }));
    for (let h = 0; h <= nowHour; h++) {
      const key = String(h).padStart(2, "0");
      buckets.push({ key, label: `${key}h`, visits: byBucket.get(key)?.visits ?? 0, visitors: byBucket.get(key)?.visitors ?? 0 });
    }
  } else {
    const today = new Date(`${new Date().toLocaleDateString("en-CA", { timeZone: TZ })}T12:00:00Z`);
    for (let i = period.days - 1; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86_400_000);
      const key = d.toISOString().slice(0, 10);
      buckets.push({
        key,
        label: d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }),
        visits: byBucket.get(key)?.visits ?? 0,
        visitors: byBucket.get(key)?.visitors ?? 0,
      });
    }
  }

  const productRows = pages
    .filter((x) => describePath(x.page).kind === "product")
    .slice(0, 15)
    .map((x) => ({ label: label(x.page), value: x.visits, note: x.views !== x.visits ? `${x.views} vues` : undefined, href: `/fr${x.page}` }));
  const pageRows = pages.slice(0, 15).map((x) => ({ label: label(x.page), value: x.views, href: `/fr${x.page}` }));
  const conversion = kpi.visits ? (quoteStats.linked / kpi.visits) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Visiteurs</h1>
          <p className="mt-1 text-sm text-stone-500">
            Statistiques anonymes : ni adresse IP ni cookie ne sont enregistrés. Vos propres visites (navigateur connecté à l&apos;admin) et le
            réseau local ne sont pas comptés.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          {PERIODS.map((x) => (
            <Link
              key={x.days}
              href={`/admin/visitors?p=${x.days}`}
              className={`rounded-full px-3 py-1 font-semibold ring-1 ring-stone-300 ${x.days === period.days ? "bg-ink text-white" : "bg-white"}`}
            >
              {x.label}
            </Link>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------------ figures */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="En ligne maintenant" value={online.n} live />
        <Stat label="Visites" value={kpi.visits} />
        <Stat label="Visiteurs" value={kpi.visitors} hint={period.days > 1 ? "Comptés une fois par jour" : undefined} />
        <Stat label="Pages vues" value={kpi.views} hint={kpi.visits ? `${(kpi.views / kpi.visits).toFixed(1).replace(".", ",")} par visite` : undefined} />
        <Stat label="Durée moyenne" value={formatDuration(kpi.avgSeconds)} hint={kpi.visits ? `${Math.round((kpi.oneLook / kpi.visits) * 100)} % n'ont vu qu'une page` : undefined} />
        <Stat
          label="Demandes de devis"
          value={quoteStats.total}
          hint={kpi.visits ? `${conversion.toFixed(1).replace(".", ",")} % des visites` : undefined}
        />
      </div>

      {/* ------------------------------------------------------- visits chart */}
      <section className="rounded-xl bg-white p-5 ring-1 ring-stone-200">
        <h2 className="font-bold">{hourly ? "Visites par heure aujourd'hui" : "Visites par jour"}</h2>
        <VisitsChart buckets={buckets} dense={buckets.length > 40} />
      </section>

      {kpi.visits > 0 && kpi.withCity === 0 && (
        <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          Seul le pays est connu pour l&apos;instant. Pour voir aussi la ville et le gouvernorat : Cloudflare → texbanner.com → Rules → Transform
          Rules → Managed Transforms → activer <b>« Add visitor location headers »</b>.
        </p>
      )}

      {/* ------------------------------------------------------- breakdowns */}
      <div className="grid gap-4 lg:grid-cols-2">
        <BarList title="Articles les plus consultés" unit="visites" rows={productRows} empty="Aucun article consulté sur la période." />
        <BarList title="Pages les plus vues" unit="vues" rows={pageRows} />
        <BarList title="D'où viennent-ils ?" unit="visites" rows={sources.map((x) => ({ label: x.key, value: x.n }))} />
        <BarList
          title="Pays"
          unit="visites"
          rows={countries.map((x) => ({ label: x.key ? countryName(x.key.toLowerCase(), "fr") : "Inconnu", value: x.n, flag: x.key ? flagSrc(x.key.toLowerCase()) : undefined }))}
        />
        <BarList
          title="Villes"
          unit="visites"
          rows={cities.map((x) => ({ label: x.city, note: [x.region !== x.city ? x.region : "", x.country !== "TN" ? countryName(x.country.toLowerCase(), "fr") : ""].filter(Boolean).join(", ") || undefined, value: x.n }))}
          empty="Ville inconnue (voir l'encadré ci-dessus)."
        />
        <BarList title="Appareils" unit="visites" rows={devices.map((x) => ({ label: x.key || "Inconnu", value: x.n }))} />
        <BarList title="Systèmes" unit="visites" rows={systems.map((x) => ({ label: x.key || "Inconnu", value: x.n }))} />
        <BarList title="Navigateurs" unit="visites" rows={browsers.map((x) => ({ label: x.key || "Inconnu", value: x.n }))} />
        <BarList title="Langue du site à l'arrivée" unit="visites" rows={locales.map((x) => ({ label: x.key === "ar" ? "Arabe" : "Français", value: x.n }))} />
      </div>

      {/* ------------------------------------------------------ recent visits */}
      <section className="rounded-xl bg-white ring-1 ring-stone-200">
        <div className="border-b border-stone-100 px-5 py-4">
          <h2 className="font-bold">Dernières visites</h2>
          <p className="text-sm text-stone-500">Cliquez sur une visite pour voir les pages consultées, dans l&apos;ordre.</p>
        </div>
        {recent.length ? (
          <ul className="divide-y divide-stone-100">
            {recent.map((visit) => (
              <li key={visit.id}>
                <VisitJourney
                  visit={visit}
                  pages={visit.pages.map((x): JourneyPage => ({ at: x.at, label: label(x.path), kind: describePath(x.path).kind }))}
                  quote={quotesByVisit.get(visit.id)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-12 text-center text-sm text-stone-500">Aucune visite sur la période.</p>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, hint, live }: { label: string; value: number | string; hint?: string; live?: boolean }) {
  return (
    <div className="rounded-xl bg-white p-4 ring-1 ring-stone-200">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-stone-500">
        {live && <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />}
        {label}
      </p>
      <p className="mt-1 text-2xl font-extrabold tabular-nums text-ink">{typeof value === "number" ? value.toLocaleString("fr-FR") : value}</p>
      {hint && <p className="mt-0.5 text-xs text-stone-500">{hint}</p>}
    </div>
  );
}

function VisitsChart({ buckets, dense }: { buckets: { key: string; label: string; visits: number; visitors: number }[]; dense: boolean }) {
  const max = Math.max(1, ...buckets.map((b) => b.visits));
  const step = niceStep(max);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const every = Math.ceil(buckets.length / 12);
  return (
    <div className="mt-4 flex gap-2">
      <div className="relative h-48 w-8 shrink-0 text-end text-xs tabular-nums text-stone-400">
        {ticks.map((t) => (
          <span key={t} className="absolute end-0 -translate-y-1/2" style={{ top: `${100 - (t / top) * 100}%` }}>
            {t}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-48">
          {ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-stone-100" style={{ top: `${100 - (t / top) * 100}%` }} />
          ))}
          <div className={`relative flex h-full items-end ${dense ? "gap-px" : "gap-0.5"}`}>
            {buckets.map((b) => (
              <div key={b.key} className="group relative flex h-full flex-1 items-end justify-center hover:bg-stone-50">
                <div
                  className="w-full max-w-10 rounded-t-[4px] bg-ink/85 group-hover:bg-brand"
                  style={{ height: b.visits ? `${(b.visits / top) * 100}%` : 0, minHeight: b.visits ? 2 : 0 }}
                />
                <div className="pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs text-white shadow-lg group-hover:block">
                  <b>{b.label}</b>
                  <br />
                  {b.visits} visite{b.visits > 1 ? "s" : ""} · {b.visitors} visiteur{b.visitors > 1 ? "s" : ""}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className={`mt-1 flex ${dense ? "gap-px" : "gap-0.5"} text-[0.6875rem] text-stone-400`}>
          {buckets.map((b, i) => (
            <span key={b.key} className="flex-1 overflow-visible text-center whitespace-nowrap">
              {i % every === 0 ? b.label.replace(/\.$/, "") : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function niceStep(max: number) {
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw || 1));
  return ([1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag) || 1;
}

type Row = { label: string; value: number; note?: string; flag?: string; href?: string };

function BarList({ title, rows, unit, empty = "Pas encore de données." }: { title: string; rows: Row[]; unit: string; empty?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <section className="rounded-xl bg-white p-5 ring-1 ring-stone-200">
      <div className="flex items-baseline justify-between">
        <h2 className="font-bold">{title}</h2>
        <span className="text-xs text-stone-400">{unit}</span>
      </div>
      {rows.length ? (
        <ul className="mt-3 space-y-1.5">
          {rows.map((r) => (
            <li key={r.label + (r.note ?? "")} className="relative flex items-center gap-3 rounded-md px-2 py-1.5 text-sm">
              <span className="absolute inset-y-0 start-0 rounded-md bg-ink/[0.07]" style={{ width: `${(r.value / max) * 100}%` }} aria-hidden />
              <span className="relative flex min-w-0 flex-1 items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {r.flag && <img src={r.flag} alt="" className="h-3.5 w-5 shrink-0 rounded-[2px] object-cover ring-1 ring-black/10" />}
                {r.href ? (
                  <a href={r.href} target="_blank" rel="noreferrer" className="truncate font-medium hover:text-brand hover:underline">
                    {r.label}
                  </a>
                ) : (
                  <span className="truncate font-medium">{r.label}</span>
                )}
                {r.note && <span className="truncate text-xs text-stone-500">{r.note}</span>}
              </span>
              <span className="relative font-semibold tabular-nums">{r.value.toLocaleString("fr-FR")}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-stone-500">{empty}</p>
      )}
    </section>
  );
}
