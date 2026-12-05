import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GalleryGrid } from "@/components/GalleryGrid";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { localeAlternates } from "@/lib/seo";
import { getGallery } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDict(locale);
  return { title: t.gallery.title, description: t.gallery.intro, alternates: localeAlternates(locale as Locale, "/galerie") };
}

export default async function GalleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  const items = await getGallery();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <span className="mb-3 block h-1 w-12 rounded-full bg-brand" />
      <h1 className="text-4xl font-extrabold">{t.gallery.title}</h1>
      <p className="mb-8 mt-3 max-w-2xl text-lg text-stone-600">{t.gallery.intro}</p>
      {items.length ? (
        <GalleryGrid closeLabel={t.gallery.close} items={items.map((g) => ({ id: g.id, image: g.image, caption: locale === "ar" ? g.captionAr : g.captionFr }))} />
      ) : (
        <p className="rounded-2xl bg-white p-12 text-center text-stone-500 ring-1 ring-stone-200">{t.gallery.empty}</p>
      )}
    </div>
  );
}
