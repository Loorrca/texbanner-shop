"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Brand } from "./Brand";
import { LangSwitch } from "./LangSwitch";
import { ThemeToggle } from "./ThemeToggle";
import { useCart } from "./cart/CartProvider";
import { ChevronDown, CloseIcon, MailIcon, MenuIcon } from "./icons";
import type { Dict } from "@/lib/i18n";

type Props = { locale: string; t: Dict["nav"]; lang: string; categories: { slug: string; name: string }[] };

export function HeaderBar({ locale, t, lang, categories }: Props) {
  const pathname = usePathname() ?? `/${locale}`;
  const { count, ready } = useCart();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  // The full menu needs a certain width, which depends on the fonts and on the visitor's text
  // size: Firefox on Linux, for instance, applies the system text scale to text only, so the
  // links get wider while the page does not. Instead of guessing with a breakpoint, measure:
  // when the links do not fit on one line, fold them into the ☰ menu.
  const navRef = useRef<HTMLElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const [folded, setFolded] = useState(false);
  useLayoutEffect(() => {
    const nav = navRef.current, inner = linksRef.current;
    if (!nav || !inner) return;
    const check = () => {
      // Once folded, the ☰ button itself takes room from the links. Count that room as available,
      // or a brief misfit (e.g. while the web font loads) would keep the menu folded for good.
      const burger = burgerRef.current;
      const parent = burger?.parentElement;
      const burgerRoom = burger && burger.offsetWidth > 0 && parent ? burger.offsetWidth + parseFloat(getComputedStyle(parent).columnGap || "0") : 0;
      const shown = getComputedStyle(nav).display !== "none";
      setFolded((was) => shown && inner.scrollWidth > nav.clientWidth + (was ? burgerRoom : 0) + 1);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(nav);
    ro.observe(inner);
    ro.observe(document.documentElement);
    document.fonts?.ready.then(check).catch(() => {});
    return () => ro.disconnect();
  }, []);

  const home = `/${locale}`;
  const active = {
    home: pathname === home,
    products: pathname.startsWith(`${home}/categorie`) || pathname.startsWith(`${home}/produit`),
    gallery: pathname.startsWith(`${home}/galerie`),
  };
  const links = [
    { href: home, label: t.home, on: active.home },
    { href: `${home}#about`, label: t.about },
    { href: `${home}#produits`, label: t.products, on: active.products, menu: true },
    { href: `${home}#process`, label: t.process },
    { href: `${home}/galerie`, label: t.gallery, on: active.gallery },
    { href: `${home}#contact`, label: t.contact },
  ];

  // Between the nav breakpoint and xl the header is tight: the button keeps only its icon there.
  const quote = (inMenu: boolean) => (
    <Link
      href={`${home}/devis`}
      title={t.quote}
      className={`relative inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-bold whitespace-nowrap text-white shadow-[0_6px_18px_rgba(210,10,20,.28)] transition hover:bg-brand-dark ${inMenu ? "" : "nav:max-xl:w-11 nav:max-xl:px-0"}`}
    >
      <MailIcon />
      <span className={inMenu ? "" : "nav:max-xl:sr-only"}>{t.quote}</span>
      {ready && count > 0 && (
        <span className="absolute -end-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[0.6875rem] font-extrabold text-white ring-2 ring-white">{count}</span>
      )}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 bg-white">
      <div className="mx-auto flex h-20 max-w-[77.5rem] items-center gap-4 px-4 xl:h-24 xl:gap-6 xl:px-6">
        <Link href={home} aria-label="Tex Banner" className="shrink-0">
          <Brand className="h-14 w-auto nav:max-xl:h-12 xl:h-[4.5rem] dark:hidden" priority />
          <Brand onDark className="hidden h-14 w-auto nav:max-xl:h-12 xl:h-[4.5rem] dark:block" />
        </Link>

        <nav ref={navRef} className={`hidden min-w-0 flex-1 justify-center nav:flex ${folded ? "invisible" : ""}`} aria-label={t.menu} inert={folded}>
          <div ref={linksRef} className="flex w-max shrink-0 items-center gap-3 whitespace-nowrap text-[0.8125rem] lg:gap-5 lg:text-sm xl:text-[0.9375rem]">
          {links.map((l) =>
            l.menu ? (
              <div key={l.href} className="group relative">
                <Link href={l.href} className={`relative inline-flex items-center gap-1 py-2 font-semibold transition hover:text-brand ${l.on ? "text-brand" : "text-ink"}`}>
                  {l.label} <ChevronDown />
                  {l.on && <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded bg-brand" />}
                </Link>
                {/* Opens on hover and on keyboard focus; the link itself goes to the products section. */}
                <div className="invisible absolute start-1/2 top-full z-50 w-72 -translate-x-1/2 pt-3 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 rtl:translate-x-1/2">
                  <ul className="overflow-hidden rounded-2xl bg-white py-2 shadow-xl ring-1 ring-stone-200">
                    {categories.map((c) => (
                      <li key={c.slug}>
                        <Link href={`${home}/categorie/${c.slug}`} className="block px-5 py-2.5 text-sm font-semibold text-ink hover:bg-stone-50 hover:text-brand">
                          {c.name}
                        </Link>
                      </li>
                    ))}
                    <li className="mt-1 border-t border-stone-100 pt-1">
                      <Link href={l.href} className="block px-5 py-2.5 text-sm font-bold text-brand hover:bg-stone-50">{t.allProducts} →</Link>
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              <Link key={l.href} href={l.href} className={`relative py-2 font-semibold transition hover:text-brand ${l.on ? "text-brand" : "text-ink"}`}>
                {l.label}
                {l.on && <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded bg-brand" />}
              </Link>
            ),
          )}
          </div>
        </nav>

        <div className="ms-auto flex shrink-0 items-center gap-2 nav:ms-0 xl:gap-3">
          <ThemeToggle labels={{ dark: t.dark, light: t.light }} />
          <Suspense>
            <LangSwitch locale={locale} label={lang} />
          </Suspense>
          <div className="hidden sm:block">{quote(false)}</div>
          <button ref={burgerRef} type="button" onClick={() => setOpen((o) => !o)} className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink text-white ${folded ? "" : "nav:hidden"}`} aria-expanded={open} aria-label={t.menu}>
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open && (
        <nav className={`max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-stone-200 bg-white px-4 pb-6 shadow-lg ${folded ? "" : "nav:hidden"}`} aria-label={t.menu}>
          <ul className="divide-y divide-stone-100">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={`block py-3.5 font-bold ${l.on ? "text-brand" : "text-ink"}`}>{l.label}</Link>
                {l.menu && (
                  <ul className="mb-3 grid grid-cols-2 gap-x-4 gap-y-1 ps-3">
                    {categories.map((c) => (
                      <li key={c.slug}>
                        <Link href={`${home}/categorie/${c.slug}`} className="block py-1.5 text-sm font-semibold text-stone-600">{c.name}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-4 sm:hidden">{quote(true)}</div>
        </nav>
      )}
    </header>
  );
}
