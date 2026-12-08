import { count, eq } from "drizzle-orm";
import Link from "next/link";
import { Brand } from "@/components/Brand";
import { db, schema } from "@/db";
import "../globals.css";

export const metadata = { title: "Admin · Tex Banner", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Badge on the nav so a new quote request is noticed without opening the tab.
  const [{ n: newQuotes }] = await db.select({ n: count() }).from(schema.quotes).where(eq(schema.quotes.status, "NEW"));
  return (
    <html lang="fr">
      <body className="min-h-screen bg-stone-100 font-sans">
        <header className="border-b border-stone-200 bg-white text-ink">
          <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3">
            <Link href="/admin/quotes" className="flex items-center gap-3 font-extrabold">
              <Brand size="sm" />
              <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs text-white">Admin</span>
            </Link>
            <nav className="flex flex-wrap gap-4 text-sm font-semibold text-ink/70">
              <Link href="/admin/quotes" className="inline-flex items-center gap-1.5 hover:text-brand">
                Devis
                {newQuotes > 0 && <span className="rounded-full bg-brand px-1.5 py-0.5 text-xs font-extrabold text-white">{newQuotes}</span>}
              </Link>
              <Link href="/admin/visitors" className="hover:text-brand">Visiteurs</Link>
              <Link href="/admin/products" className="hover:text-brand">Catalogue</Link>
              <Link href="/admin/home" className="hover:text-brand">Page d&apos;accueil</Link>
              <Link href="/admin/gallery" className="hover:text-brand">Galerie</Link>
              <Link href="/admin/emblems" className="hover:text-brand">Drapeaux &amp; emblèmes</Link>
              <Link href="/fr" className="hover:text-brand">Voir le site ↗</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
