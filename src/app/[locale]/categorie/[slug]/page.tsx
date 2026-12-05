import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCategory } from "@/lib/catalog";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { localeAlternates } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

type P = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  const c = await getCategory(slug);
  if (!c) return {};
  return {
    title: locale === "ar" ? c.nameAr : c.nameFr,
    description: locale === "ar" ? c.descAr : c.descFr,
    alternates: isLocale(locale) ? localeAlternates(locale as Locale, `/categorie/${slug}`) : undefined,
  };
}

export default async function CategoryPage({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const category = await getCategory(slug);
  if (!category) notFound();
  const t = getDict(locale);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t.nav.home, path: "" },
          { name: locale === "ar" ? category.nameAr : category.nameFr, path: `/categorie/${category.slug}` },
        ])}
      />
      <nav className="text-sm text-stone-500">
        <Link href={`/${locale}#produits`} className="hover:text-brand">{t.category.back}</Link> / <span className="text-ink">{locale === "ar" ? category.nameAr : category.nameFr}</span>
      </nav>
      <h1 className="mt-3 text-4xl font-extrabold">{locale === "ar" ? category.nameAr : category.nameFr}</h1>
      <p className="mt-2 max-w-2xl text-stone-600">{locale === "ar" ? category.descAr : category.descFr}</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {category.products.map((p) => (
          <ProductCard key={p.id} product={p} locale={locale} />
        ))}
      </div>
      {!category.products.length && <p className="mt-8 rounded-2xl bg-white p-10 text-center text-stone-500 ring-1 ring-stone-200">{t.category.empty}</p>}
    </div>
  );
}
