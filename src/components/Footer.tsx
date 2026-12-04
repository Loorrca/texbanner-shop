import Link from "next/link";
import { Brand } from "./Brand";
import { SHOP } from "@/lib/config";
import { getDict, type Locale } from "@/lib/i18n";

const icon = "h-5 w-5 shrink-0";

export function Footer({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  return (
    <footer id="contact" className="mt-24 bg-ink text-white/80">
      {/* Same wave as the logo's flag and the home banner: the page flows into the footer over a red line. */}
      <svg className="block h-12 w-full bg-ink md:h-16" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden>
        <path d="M0,0 H1440 V28 C1200,72 960,74 720,48 C480,22 240,20 0,52 Z" fill="var(--color-paper)" />
        <path d="M0,52 C240,20 480,22 720,48 C960,74 1200,72 1440,28" fill="none" stroke="var(--color-brand)" strokeWidth="5" vectorEffect="non-scaling-stroke" />
      </svg>

      <div className="mx-auto max-w-7xl px-4 pt-6">
        <div className="flex flex-col gap-6 rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 md:flex-row md:items-center md:justify-between md:p-8">
          <div>
            <span className="mb-3 block h-1 w-12 rounded-full bg-brand" />
            <h2 className="text-2xl font-extrabold text-white">{t.footer.ctaTitle}</h2>
            <p className="mt-1 text-white/70">{t.footer.ctaText}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="tel:+21698619811" className="btn-primary" dir="ltr">
              <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L14 12l5 2v3a2 2 0 0 1-2 2A15 15 0 0 1 3 5a2 2 0 0 1 2-2Z" />
              </svg>
              {SHOP.mobile}
            </a>
            <a href={`mailto:${SHOP.email}`} className="btn-ghost text-white">
              <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              {SHOP.email}
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-3">
        <div>
          <Brand onDark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">{t.tagline}</p>
        </div>
        <div className="text-sm leading-7">
          <h3 className="mb-2 font-bold text-white">{t.nav.contact}</h3>
          <p dir="ltr" className="text-start">{SHOP.address}</p>
          <p>
            Tél/Fax : <a className="hover:text-white" href="tel:+21671576701" dir="ltr">{SHOP.phone}</a> · GSM :{" "}
            <a className="hover:text-white" href="tel:+21698619811" dir="ltr">{SHOP.mobile}</a>
          </p>
          <p>
            <a className="hover:text-white" href={`mailto:${SHOP.email}`}>{SHOP.email}</a>
          </p>
          <p>
            <a className="hover:text-white" href={SHOP.facebook} rel="noopener noreferrer" target="_blank">Facebook — Ste TexBanner</a>
          </p>
        </div>
        <div className="text-sm leading-7">
          <h3 className="mb-2 font-bold text-white">Tex Banner</h3>
          <p><Link className="hover:text-white" href={`/${locale}#atelier`}>{t.nav.about}</Link></p>
          <p><Link className="hover:text-white" href={`/${locale}/panier`}>{t.nav.cart}</Link></p>
          <p className="mt-3 text-xs text-white/50">{t.footer.pricesTTC}</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">
        © {new Date().getFullYear()} {SHOP.legalName}. {t.footer.rights}
      </div>
    </footer>
  );
}
