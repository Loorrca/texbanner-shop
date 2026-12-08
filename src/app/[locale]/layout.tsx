import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { VisitTracker } from "@/components/VisitTracker";
import { THEME_KEY } from "@/lib/theme";
import { dir, getDict, isLocale } from "@/lib/i18n";

// The catalogue and the home photos come from the database: render on request.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDict(locale);
  return {
    title: { default: `Tex Banner — ${t.tagline}`, template: "%s · Tex Banner" },
    description: t.description,
    metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
    // No `alternates` here on purpose: Next.js would apply them to every page below,
    // so each page declares its own canonical and hreflang (src/lib/seo.ts).
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    // suppressHydrationWarning: the script below may add the "dark" class before React loads.
    <html lang={locale} dir={dir(locale)} suppressHydrationWarning>
      <head>
        {/* Applies a saved night-mode choice before the first paint, so the page never flashes white. */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("${THEME_KEY}")==="dark")document.documentElement.classList.add("dark")}catch(e){}` }} />
      </head>
      <body className="min-h-screen font-sans">
        <CartProvider>
          <Header locale={locale} />
          <main>{children}</main>
          <Footer locale={locale} />
          <VisitTracker />
        </CartProvider>
      </body>
    </html>
  );
}
