import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { ProductPreview } from "@/components/ProductPreview";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCategories } from "@/lib/catalog";
import { getDict, isLocale } from "@/lib/i18n";
import { localeAlternates } from "@/lib/seo";
import { localBusinessJsonLd } from "@/lib/structured-data";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { alternates: localeAlternates(locale, "") } : {};
}

const FEATURED = ["drapeau-pays", "guirlande-pays", "fanion-table", "banderole-texte", "oriflamme-drapeau", "beach-flag"];

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  const categories = await getCategories();
  const all = categories.flatMap((c) => c.products);
  const featured = FEATURED.map((slug) => all.find((p) => p.slug === slug)).filter((p) => p !== undefined);
  // The part of the title after the first comma is set in red, as in the brand's own material.
  const cut = t.hero.title.search(/[,،]/);
  const titleHead = cut < 0 ? t.hero.title : t.hero.title.slice(0, cut + 1) + " ";
  const titleTail = cut < 0 ? "" : t.hero.title.slice(cut + 1).trim();

  return (
    <>
      <JsonLd data={localBusinessJsonLd(locale)} />
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute -end-40 -top-40 h-[520px] w-[520px] rounded-full bg-brand/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 start-0 h-[420px] w-[420px] rounded-full bg-sky-400/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pt-14 pb-28 md:grid-cols-2 md:pt-20 md:pb-36">
          <div>
            <span className="mb-4 block h-1 w-12 rounded-full bg-brand" />
            <p className="mb-4 text-sm font-extrabold tracking-widest text-white/80 uppercase">{t.tagline}</p>
            <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">
              {titleHead}
              {titleTail && <span className="text-brand">{titleTail}</span>}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">{t.hero.subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/${locale}#categories`} className="btn-primary">{t.hero.cta}</Link>
              <Link href={`/${locale}/produit/drapeau-pays`} className="btn-ghost text-white">{t.hero.secondary}</Link>
            </div>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-3xl shadow-2xl ring-1 ring-white/20">
              <ProductPreview kind="pavillon" selections={{ country: "tn" }} className="block w-full" title="Drapeau de la Tunisie" />
            </div>
            <div className="absolute -bottom-6 -start-6 hidden w-44 overflow-hidden rounded-2xl shadow-xl ring-4 ring-ink sm:block">
              <ProductPreview kind="fanion-table" selections={{ country: "tn", model: "double", country2: "dz" }} className="block w-full" />
            </div>
          </div>
        </div>
        {/* The wave of the logo's flag, closing the banner: a red band, then the white of the strip below. */}
        <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full md:h-24" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden>
          <path d="M0,64 C260,14 540,26 780,58 C1020,90 1250,92 1440,34 L1440,120 L0,120 Z" fill="var(--color-brand)" />
          <path d="M0,88 C270,44 550,52 790,80 C1030,108 1260,110 1440,62 L1440,120 L0,120 Z" fill="#fff" />
        </svg>
      </section>

      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
          {t.usp.map((u, i) => (
            <div key={u.t} className="flex items-center gap-4 lg:border-s lg:border-stone-200 lg:px-6 lg:first:border-s-0 lg:first:ps-0">
              <UspIcon index={i} />
              <div>
                <p className="font-bold">{u.t}</p>
                <p className="text-sm text-stone-500">{u.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-16">
        <span className="mb-3 block h-1 w-12 rounded-full bg-brand" />
        <h2 className="text-3xl font-extrabold">{t.categories}</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => {
            const first = c.products[0];
            const name = locale === "ar" ? c.nameAr : c.nameFr;
            return (
              <Link key={c.id} href={`/${locale}/categorie/${c.slug}`} className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-stone-200 shadow-sm">
                {c.image ? (
                  <Image src={c.image} alt={name} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
                ) : first?.preview ? (
                  <ProductPreview kind={first.preview} selections={{ country: "tn" }} className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105" />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <p className="text-lg font-extrabold">{name}</p>
                  <p className="text-xs text-stone-300">{c.products.length} {locale === "ar" ? "منتجات" : "produits"}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16">
        <span className="mb-3 block h-1 w-12 rounded-full bg-brand" />
        <h2 className="text-3xl font-extrabold">{t.featured}</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} locale={locale} />
          ))}
        </div>
      </section>

      <section id="atelier" className="mx-auto mt-20 grid max-w-7xl scroll-mt-24 items-center gap-10 px-4 md:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-lg">
          <Image src="/images/catalog/atelier-impression.webp" alt={t.about.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        </div>
        <div>
          <span className="mb-3 block h-1 w-12 rounded-full bg-brand" />
        <h2 className="text-3xl font-extrabold">{t.about.title}</h2>
          <p className="mt-4 text-lg leading-relaxed text-stone-600">{t.about.body}</p>
        </div>
      </section>
    </>
  );
}

/** Line icons for the four selling points, in the order of `t.usp`. */
function UspIcon({ index }: { index: number }) {
  const paths = [
    // every country: a flag on its pole
    <><path d="M5 21V3" /><path d="M5 4h12l-2.5 4.5L17 13H5" /></>,
    // made to measure: a pen
    <><path d="M4 20l1-4L16 5l3 3L8 19l-4 1Z" /><path d="M14 7l3 3" /></>,
    // secure payment: a shield with a check
    <><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3Z" /><path d="m9 12 2 2 4-4" /></>,
    // delivery: a truck
    <><path d="M3 6h11v10H3z" /><path d="M14 9h4l3 3.5V16h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></>,
  ];
  return (
    <svg viewBox="0 0 24 24" className="h-10 w-10 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths[index] ?? paths[0]}
    </svg>
  );
}
