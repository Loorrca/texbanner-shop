import Image from "next/image";
import Link from "next/link";
import { Brand } from "./Brand";
import { ArrowIcon, ChatIcon, ChevronDown, MailIcon, PeopleIcon, PhoneIcon, PinIcon } from "./icons";
import { SHOP } from "@/lib/config";
import { getDict, type Locale } from "@/lib/i18n";
import { getHomeImages } from "@/lib/site";

/** Contact band ("Créons votre drapeau ensemble") and footer, on every page of the shop. */
export async function Footer({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const { cta: ctaImage } = await getHomeImages();
  const home = `/${locale}`;
  const nav = [
    { href: home, label: t.nav.home },
    { href: `${home}#about`, label: t.nav.about },
    { href: `${home}#produits`, label: t.nav.products, chevron: true },
    { href: `${home}#process`, label: t.nav.process },
    { href: `${home}/galerie`, label: t.nav.gallery },
    { href: `${home}#contact`, label: t.nav.contact },
  ];

  return (
    <footer className="mt-20">
      {/* ---- contact band ---- */}
      <section id="contact" className="relative scroll-mt-28 overflow-hidden bg-[#183772] text-white">
        <Image src={ctaImage} alt="" fill sizes="100vw" className="object-cover object-center opacity-60" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(18,44,96,.96)_0%,rgba(22,50,108,.55)_40%,rgba(22,50,108,.6)_58%,rgba(18,44,96,.96)_76%,#183772_100%)]" />
        <svg className="pointer-events-none absolute end-0 bottom-0 hidden h-full w-[46%] lg:block rtl:-scale-x-100" viewBox="0 0 600 140" preserveAspectRatio="none" aria-hidden>
          <path d="M0,140 C220,128 420,92 600,46 V140 Z" fill="#d20a14" />
          <path d="M0,140 C240,134 440,108 600,70 V140 Z" fill="#061634" />
        </svg>
        <div className="relative mx-auto flex max-w-[77.5rem] flex-col gap-8 px-4 pt-9 pb-14 lg:flex-row lg:items-center lg:justify-between lg:px-6">
          <div>
            <span className="block h-1 w-11 rounded-full bg-brand" />
            <h2 className="mt-2 text-3xl font-extrabold">{t.cta.title}</h2>
            <p className="mt-2 font-semibold">{t.cta.text}</p>
            <Link href={`${home}/devis`} className="btn-primary mt-5">
              {t.cta.button} <ArrowIcon />
            </Link>
          </div>
          <div className="flex flex-col gap-5 sm:flex-row sm:gap-0">
            <a href="tel:+21698619811" className="flex items-center gap-3 text-[0.9375rem] font-semibold sm:min-w-36 sm:flex-col sm:px-6">
              <PhoneIcon />
              <span dir="ltr">+216 {SHOP.mobile}</span>
            </a>
            <a href={`mailto:${SHOP.email}`} className="flex items-center gap-3 text-[0.9375rem] font-semibold sm:min-w-36 sm:flex-col sm:border-s sm:border-white/60 sm:px-6">
              <MailIcon className="h-7 w-7" />
              <span>{SHOP.email}</span>
            </a>
            <a href={SHOP.maps} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-[0.9375rem] font-semibold sm:min-w-36 sm:flex-col sm:border-s sm:border-white/60 sm:px-6">
              <PinIcon />
              <span>{t.cta.location}</span>
            </a>
          </div>
        </div>
      </section>

      {/* ---- footer ---- */}
      <div className="bg-[#061634] text-white/90">
        <div className="mx-auto max-w-[77.5rem] px-4 lg:px-6">
          <div className="flex flex-col items-center gap-8 py-8 lg:flex-row lg:justify-between">
            <Link href={home} aria-label="Tex Banner">
              <Brand onDark className="h-[4.75rem] w-auto" />
            </Link>
            <nav className="flex flex-wrap justify-center gap-y-3 text-sm">
              {nav.map((l, i) => (
                <Link key={l.href} href={l.href} className={`inline-flex items-center gap-1 px-3.5 leading-none hover:text-white hover:underline ${i ? "border-s border-white/50" : ""}`}>
                  {l.label} {l.chevron && <ChevronDown className="h-3 w-3" />}
                </Link>
              ))}
            </nav>
            <div className="flex gap-3">
              <a href={SHOP.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold ring-1 ring-white/40 hover:bg-white/10">
                <PeopleIcon /> Facebook
              </a>
              <a href={SHOP.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold ring-1 ring-white/40 hover:bg-white/10">
                <ChatIcon /> WhatsApp
              </a>
            </div>
          </div>
          <div className="border-t border-white/25 py-5 text-center text-xs leading-6 text-white/75">
            <p dir="ltr">{SHOP.address} · Tél/Fax {SHOP.phone} · GSM {SHOP.mobile}</p>
            <p>© {new Date().getFullYear()} {SHOP.legalName}. {t.footer.rights}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
