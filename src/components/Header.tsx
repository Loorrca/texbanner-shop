import { getCategories } from "@/lib/catalog";
import { getDict, type Locale } from "@/lib/i18n";
import { HeaderBar } from "./HeaderBar";

/** Site header: loads the categories for the "Nos produits" menu, the bar itself is interactive. */
export async function Header({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const categories = await getCategories();
  return (
    <HeaderBar
      locale={locale}
      t={t.nav}
      lang={t.lang}
      categories={categories.map((c) => ({ slug: c.slug, name: locale === "ar" ? c.nameAr : c.nameFr }))}
    />
  );
}
