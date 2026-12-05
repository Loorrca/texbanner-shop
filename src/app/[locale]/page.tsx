import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TunisiaMap } from "@/components/home/TunisiaMap";
import {
  ArrowIcon, AwardIcon, CheckCircleIcon, FabricIcon, FastTruckIcon, GearIcon, HandshakeIcon, PencilIcon,
  RedHandshakeIcon, RosetteIcon, SolidTruckIcon, StarIcon, TunisiaRoundel,
} from "@/components/icons";
import { ProductPreview } from "@/components/ProductPreview";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCategories } from "@/lib/catalog";
import { getDict, isLocale } from "@/lib/i18n";
import { defaultSelections } from "@/lib/options";
import { localeAlternates } from "@/lib/seo";
import { getHomeImages } from "@/lib/site";
import { localBusinessJsonLd } from "@/lib/structured-data";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { alternates: localeAlternates(locale, "") } : {};
}

const FEATURE_ICONS = [AwardIcon, GearIcon, FastTruckIcon, HandshakeIcon];
const STEP_ICONS = [PencilIcon, FabricIcon, CheckCircleIcon, SolidTruckIcon];
const TRUST_ICONS = [RosetteIcon, RedHandshakeIcon, StarIcon, TunisiaRoundel];

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  const [categories, images] = await Promise.all([getCategories(), getHomeImages()]);
  const home = `/${locale}`;

  return (
    <>
      <JsonLd data={localBusinessJsonLd(locale)} />

      {/* ================================================================ hero */}
      <section className="hero relative overflow-hidden text-white">
        <svg className="pointer-events-none absolute -top-px left-0 z-20 h-10 w-full lg:h-14 rtl:-scale-x-100" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden>
          <path d="M0,0 H1440 V4 C1060,6 640,20 0,58 Z" className="surface-fill" />
        </svg>
        {/* The photo keeps its own proportions on large screens, so the pole and the city stay in frame. */}
        <div className="relative aspect-[1048/624] w-full lg:absolute lg:inset-y-0 lg:end-0 lg:aspect-[1048/624] lg:h-full lg:w-auto lg:max-w-[62%]">
          <Image src={images.hero} alt="" fill priority sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover object-center" />
          <div className="hero-fade absolute inset-0" />
        </div>
        <div className="relative z-10 mx-auto max-w-[77.5rem] px-4 pt-10 pb-28 lg:px-6 lg:pt-[clamp(3.5rem,4.6vw,5.25rem)] lg:pb-[clamp(6rem,7.5vw,7.25rem)]">
          <div className="max-w-[35rem]">
            <h1 className="text-[2.5rem] leading-[1.12] font-extrabold tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,.18)] lg:text-[clamp(2.5rem,3.4vw,3.125rem)]">
              {t.hero.titleA}
              <br />
              <span className="text-brand">{t.hero.accent}</span>
              {t.hero.titleB}
            </h1>
            <p className="mt-5 max-w-[29.375rem] text-lg leading-relaxed text-white/90">{t.hero.text}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href={`${home}#produits`} className="btn-primary">
                {t.hero.cta} <ArrowIcon />
              </Link>
              <Link href={`${home}#contact`} className="btn-ghost border-2 border-white/90 text-white hover:bg-white hover:text-ink">
                {t.hero.contact}
              </Link>
            </div>
          </div>
        </div>
        <svg className="pointer-events-none absolute -bottom-px left-0 z-20 h-16 w-full lg:h-[5.625rem] rtl:-scale-x-100" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden>
          <path d="M0,0 C320,58 760,90 1440,94 V110 H0 Z" fill="#d20a14" />
          <path d="M0,82 C420,72 900,98 1440,101 V110 H0 Z" className="surface-fill" />
        </svg>
      </section>

      {/* ============================================================ features */}
      <section className="bg-white pt-4 pb-8">
        <div className="mx-auto grid max-w-[77.5rem] gap-y-6 px-4 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
          {t.features.map((f, i) => {
            const Icon = FEATURE_ICONS[i];
            return (
              <div key={f.t} className={`flex items-center gap-4 py-1.5 lg:px-6 ${i ? "lg:border-s lg:border-stone-200" : "lg:ps-0"}`}>
                <Icon className="h-11 w-11 shrink-0 text-ink" />
                <div>
                  <h3 className="font-bold text-ink">{f.t}</h3>
                  <p className="mt-0.5 text-[0.8125rem] text-stone-500">{f.d}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =============================================================== about */}
      <section id="about" className="scroll-mt-28 bg-[linear-gradient(90deg,#f8f9fc_0%,#eef1f6_100%)] py-8 dark:bg-[linear-gradient(90deg,#0c1530_0%,#101b37_100%)]">
        <div className="relative mx-auto grid max-w-[83.75rem] items-center gap-10 px-4 lg:grid-cols-[1.05fr_1fr] lg:px-6">
          <div className="relative aspect-[16/7.1] overflow-hidden rounded-2xl shadow-[0_6px_24px_rgba(12,29,64,.10)]">
            <Image src={images.about} alt={`${t.about.titleA} ${t.about.accent}`} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </div>
          <div className="relative z-10 max-w-[28.75rem]">
            <span className="block h-1 w-11 rounded-full bg-brand" />
            <h2 className="mt-3 text-[2rem] font-extrabold text-ink">
              {t.about.titleA} <span className="text-brand">{t.about.accent}</span>
            </h2>
            <p className="mt-3 text-[1.0312rem] leading-snug font-bold text-ink">{t.about.lead}</p>
            <p className="mt-3.5 text-sm leading-relaxed text-stone-600">{t.about.body}</p>
            <Link href={`${home}/galerie`} className="btn-primary mt-5 py-2.5 text-sm">
              {t.about.cta} <ArrowIcon />
            </Link>
          </div>
          <TunisiaMap label={t.about.map} className="pointer-events-none absolute end-4 top-1/2 hidden w-[10.625rem] -translate-y-1/2 xl:block" />
        </div>
      </section>

      {/* ============================================================ products */}
      <section id="produits" className="scroll-mt-28 pt-9 pb-6">
        <div className="mx-auto max-w-[83.75rem] px-4 lg:px-6">
          <h2 className="flex items-center justify-center gap-4 text-3xl font-extrabold text-ink">
            <span className="block h-1 w-11 rounded-full bg-brand" />
            {t.products.title}
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
            {categories.map((c) => {
              const first = c.products[0];
              const name = locale === "ar" ? c.nameAr : c.nameFr;
              const photo = c.image ?? first?.images[0];
              return (
                <Link key={c.id} href={`${home}/categorie/${c.slug}`} className="group overflow-hidden rounded-[14px] bg-white shadow-[0_6px_24px_rgba(12,29,64,.10)] transition hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(12,29,64,.16)]">
                  <div className="relative aspect-[330/180] overflow-hidden bg-stone-100">
                    {photo ? (
                      <Image src={photo} alt="" fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw" className="object-cover transition duration-500 group-hover:scale-105" />
                    ) : first?.preview ? (
                      <ProductPreview kind={first.preview} selections={defaultSelections(first.options)} className="absolute inset-0 h-full w-full" />
                    ) : null}
                  </div>
                  <h3 className="px-3 pt-4 pb-4 text-center text-sm font-bold text-ink">{name}</h3>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================= process */}
      <section id="process" className="scroll-mt-28 py-4">
        <div className="mx-auto max-w-[83.75rem] px-4 lg:px-6">
          <div className="grid items-center gap-8 rounded-[18px] bg-ink px-6 py-9 text-white sm:px-10 lg:grid-cols-[1fr_2.1fr]">
            <div>
              <span className="block h-1 w-11 rounded-full bg-brand" />
              <h2 className="mt-2.5 max-w-xs text-[1.6875rem] leading-tight font-extrabold">{t.process.title}</h2>
              <p className="mt-2.5 text-[0.9375rem] leading-normal text-white/85">{t.process.text}</p>
              <Link href={`${home}/devis`} className="btn-primary mt-5 py-2.5 text-sm">
                {t.process.cta} <ArrowIcon />
              </Link>
            </div>
            <ol className="relative grid grid-cols-2 gap-y-8 text-center sm:grid-cols-4">
              <span className="absolute inset-x-[12.5%] top-[2.625rem] hidden h-px bg-white/55 sm:block" aria-hidden />
              {t.process.steps.map((s, i) => {
                const Icon = STEP_ICONS[i];
                return (
                  <li key={s.t} className="relative">
                    <span className="mx-auto grid h-[5.25rem] w-[5.25rem] place-items-center rounded-full bg-white text-ink shadow-[0_0_0_6px_rgba(255,255,255,.06)] stay-light">
                      <Icon className="h-10 w-10" />
                    </span>
                    <h3 className="mt-4 text-[0.9375rem] font-bold">{s.t}</h3>
                    <p className="mt-1 text-[0.7812rem] text-white/80">{s.d}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* =============================================================== trust */}
      <section className="pt-6 pb-2">
        <div className="mx-auto grid max-w-[83.75rem] grid-cols-2 gap-y-6 px-4 lg:grid-cols-4 lg:px-6">
          {t.trust.map((label, i) => {
            const Icon = TRUST_ICONS[i];
            return (
              <div key={label} className={`flex items-center justify-center gap-4 px-3 ${i % 2 ? "border-s border-stone-200" : ""} ${i === 2 ? "lg:border-s lg:border-stone-200" : ""}`}>
                <Icon className="h-11 w-11 shrink-0" />
                <h3 className="text-[0.9688rem] leading-snug font-bold whitespace-pre-line text-ink">{label}</h3>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
