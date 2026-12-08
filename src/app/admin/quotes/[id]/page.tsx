import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db, schema } from "@/db";
import { updateQuoteStatus } from "../../actions";
import { flagSrc } from "@/lib/countries";
import { GOVERNORATES } from "@/lib/governorates";
import { getDict } from "@/lib/i18n";
import { describePath } from "@/lib/analytics";
import { VisitJourney } from "@/components/admin/VisitJourney";

async function pageNames() {
  const [products, categories] = await Promise.all([
    db.select({ slug: schema.products.slug, name: schema.products.nameFr }).from(schema.products),
    db.select({ slug: schema.categories.slug, name: schema.categories.nameFr }).from(schema.categories),
  ]);
  return { products: new Map(products.map((x) => [x.slug, x.name])), categories: new Map(categories.map((x) => [x.slug, x.name])) };
}

export default async function AdminQuote({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const quote = await db.query.quotes.findFirst({
    where: eq(schema.quotes.id, id),
    with: { items: { with: { uploads: true } }, visit: { with: { pages: { orderBy: (x, { asc }) => asc(x.at) } } } },
  });
  if (!quote) notFound();
  const names = quote.visit ? await pageNames() : null;
  const pageLabel = (path: string) => {
    const d = describePath(path);
    if (d.kind === "product") return names?.products.get(d.slug!) ?? d.slug!;
    if (d.kind === "category") return `Catégorie · ${names?.categories.get(d.slug!) ?? d.slug}`;
    return d.label;
  };
  const labels = getDict("fr").quote.status;
  const gov = GOVERNORATES.find((g) => g.code === quote.governorate);
  const pieces = quote.items.reduce((n, i) => n + i.quantity, 0);
  const mailSubject = encodeURIComponent(`Votre devis ${quote.number} — Tex Banner`);

  return (
    <div className="space-y-6">
      <Link href="/admin/quotes" className="text-sm font-semibold text-stone-500 hover:text-ink">← Demandes de devis</Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-mono text-2xl font-extrabold">{quote.number}</h1>
          <p className="text-sm text-stone-500">
            {quote.createdAt.toLocaleString("fr-TN", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Tunis" })}
            {quote.answeredAt && ` · répondu le ${quote.answeredAt.toLocaleString("fr-TN", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Tunis" })}`}
          </p>
        </div>
        <form action={updateQuoteStatus} className="flex items-center gap-2">
          <input type="hidden" name="id" value={quote.id} />
          <select key={quote.status} name="status" defaultValue={quote.status} className="field w-auto">
            {schema.quoteStatus.enumValues.map((s) => (
              <option key={s} value={s}>{labels[s]}</option>
            ))}
          </select>
          <button className="btn-primary whitespace-nowrap py-2.5">Mettre à jour</button>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-6">
        <div className="rounded-xl bg-white p-5 ring-1 ring-stone-200">
          <h2 className="mb-3 font-extrabold">Articles demandés <span className="font-normal text-stone-500">· {pieces} pièce{pieces > 1 ? "s" : ""}</span></h2>
          <ul className="divide-y divide-stone-100">
            {quote.items.map((item) => (
              <li key={item.id} className="py-4">
                <p className="text-lg font-bold">{item.productName} <span className="text-brand">× {item.quantity}</span></p>
                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  {item.selections.filter((s) => s.type !== "upload").map((s) => (
                    <div key={s.key} className="contents">
                      <dt className="text-stone-500">{s.label}</dt>
                      <dd className="font-semibold whitespace-pre-wrap" dir="auto">
                        {s.type === "country" && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={flagSrc(s.value)} alt="" className="me-2 inline h-4 w-6 rounded-sm align-[-2px] ring-1 ring-black/10" />
                        )}
                        {s.valueLabel}
                      </dd>
                    </div>
                  ))}
                </dl>
                {item.uploads.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.uploads.map((u) => (
                      <a key={u.id} href={`/admin/uploads/${u.id}`} className="inline-flex items-center gap-2 rounded-lg bg-stone-100 px-3 py-2 text-sm font-semibold hover:bg-stone-200">
                        📎 {u.originalName} <span className="text-xs text-stone-500">({Math.ceil(u.size / 1024)} Ko)</span>
                      </a>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
          {!quote.items.length && (
            <p className="rounded-lg bg-stone-50 px-4 py-6 text-center text-sm text-stone-500">
              Demande libre : aucun article du catalogue sélectionné. Le besoin est décrit dans le message du client.
            </p>
          )}
        </div>

        <section className="overflow-hidden rounded-xl bg-white ring-1 ring-stone-200">
          <h2 className="px-5 pt-4 font-extrabold">Sa visite sur le site</h2>
          {quote.visit ? (
            <VisitJourney
              visit={quote.visit}
              pages={quote.visit.pages.map((x) => ({ at: x.at, label: pageLabel(x.path), kind: describePath(x.path).kind }))}
              open
            />
          ) : (
            <p className="px-5 pt-1 pb-4 text-sm text-stone-500">Visite inconnue (demande envoyée avant la mise en place des statistiques, ou depuis le réseau local).</p>
          )}
        </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl bg-white p-5 text-sm leading-6 ring-1 ring-stone-200">
            <h2 className="mb-2 font-extrabold">Client</h2>
            <p className="font-semibold">{quote.firstName} {quote.lastName}</p>
            {quote.company && <p className="text-stone-600">{quote.company}</p>}
            <p><a className="text-brand" href={`tel:${quote.phone}`} dir="ltr">{quote.phone}</a></p>
            <p><a className="text-brand" href={`mailto:${quote.email}?subject=${mailSubject}`}>{quote.email}</a></p>
            {(quote.city || gov) && (
              <>
                <h2 className="mb-2 mt-4 font-extrabold">Livraison</h2>
                <p>{[quote.city, gov?.fr ?? quote.governorate].filter(Boolean).join(", ")}</p>
              </>
            )}
            {quote.deadline && (
              <>
                <h2 className="mb-2 mt-4 font-extrabold">Délai souhaité</h2>
                <p className="whitespace-pre-wrap" dir="auto">{quote.deadline}</p>
              </>
            )}
            {quote.message && (
              <>
                <h2 className="mb-2 mt-4 font-extrabold">Message</h2>
                <p className="whitespace-pre-wrap" dir="auto">{quote.message}</p>
              </>
            )}
          </div>
          <a href={`mailto:${quote.email}?subject=${mailSubject}`} className="btn-primary w-full py-2.5">Répondre par e-mail</a>
        </aside>
      </div>
    </div>
  );
}
