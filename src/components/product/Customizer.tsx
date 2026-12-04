"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ProductPreview } from "@/components/ProductPreview";
import { useCart } from "@/components/cart/CartProvider";
import { formatTND } from "@/lib/money";
import { defaultSelections, isVisible, label, resolveSelections, type ProductOption, type Selections } from "@/lib/options";
import type { CustomFlag } from "@/lib/countries";
import { CountryPicker } from "./CountryPicker";
import { UploadField, type UploadedFile } from "./UploadField";

type Strings = {
  addToCart: string; added: string; quantity: string; unitPrice: string; total: string; preview: string; photos: string;
  uploadHint: string; uploading: string; uploaded: string; remove: string; searchCountry: string; previewNote: string;
  missing: string; uploadError: string; cart: string; material: string;
  quoteCta: string; bulkHint: string;
};

type Props = {
  locale: string;
  product: { slug: string; nameFr: string; nameAr: string; preview: string | null; images: string[]; basePrice: number; options: ProductOption[] };
  t: Strings;
  customFlags?: CustomFlag[];
  hiddenFlags?: string[];
  /** Quantity from which a quote is suggested instead of a direct order */
  quoteThreshold?: number;
};

/** next/image can optimise neither a blob: URL nor our upload route; those need a plain <img>. */
const isLocal = (src: string) => src.startsWith("blob:") || src.startsWith("/api/");

export function Customizer({ locale, product, t, customFlags = [], hiddenFlags = [], quoteThreshold = 20 }: Props) {
  const { add } = useCart();
  const router = useRouter();
  const [selections, setSelections] = useState<Selections>(() => defaultSelections(product.options));
  const [files, setFiles] = useState<Record<string, UploadedFile | null>>({});
  const [quantity, setQuantity] = useState(1);
  const [photo, setPhoto] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [missing, setMissing] = useState<string | null>(null);

  const name = locale === "ar" ? product.nameAr : product.nameFr;
  const set = (key: string, value: string) => {
    setSelections((s) => ({ ...s, [key]: value }));
    setAdded(false);
    setMissing(null);
  };

  const selectionsWithUploads = useMemo(() => {
    const s: Selections = { ...selections };
    for (const [k, f] of Object.entries(files)) if (f) s[k] = f.id;
    return s;
  }, [selections, files]);

  const { unitPrice } = useMemo(() => {
    try {
      // Pricing ignores "required" here: we only want the running price while the form is incomplete.
      const lenient = product.options.map((o) => ("required" in o ? { ...o, required: false } : o)) as ProductOption[];
      return resolveSelections(product.basePrice, lenient, selectionsWithUploads, locale, customFlags, hiddenFlags);
    } catch {
      return { unitPrice: product.basePrice };
    }
  }, [product, selectionsWithUploads, locale, customFlags, hiddenFlags]);

  // The artwork the customer just uploaded, twice over: the blob is instant and free on this page,
  // the /api/ URL is what the cart and the order page can still resolve tomorrow.
  const uploaded = Object.values(files).find((f) => f?.localUrl) ?? null;
  const logoUrl = uploaded?.localUrl ?? null;
  const uploadImage = uploaded ? `/api/uploads/${uploaded.id}/preview` : null;

  const choiceImage = product.options
    .filter((o) => o.type === "select")
    .map((o) => (o.type === "select" ? o.choices.find((c) => c.value === selections[o.key])?.image : undefined))
    .find(Boolean);
  // Products without a generated preview show a photo; once the customer uploads their own design,
  // that design is what they came to see, so it takes the main slot until they click another thumbnail.
  const thumbs = [...(logoUrl ? [logoUrl] : []), ...product.images];
  const mainPhoto = photo ?? logoUrl ?? choiceImage ?? product.images[0];
  // What the cart keeps: never the blob, which would be a broken image after a reload.
  const cartImage = (photo && !isLocal(photo) ? photo : choiceImage ?? product.images[0]) ?? null;
  const bulk = quantity >= quoteThreshold;

  function addToCart(): boolean {
    try {
      resolveSelections(product.basePrice, product.options, selectionsWithUploads, locale, customFlags, hiddenFlags);
    } catch {
      const first = product.options.find(
        (o) => isVisible(o, product.options, selections) && "required" in o && o.required && !selectionsWithUploads[o.key]?.trim(),
      );
      setMissing(first?.key ?? "_");
      return false;
    }
    const visibleSelections: Selections = {};
    for (const o of product.options) {
      const v = selectionsWithUploads[o.key];
      if (isVisible(o, product.options, selectionsWithUploads) && v?.trim()) visibleSelections[o.key] = v.trim();
    }
    add({
      slug: product.slug,
      nameFr: product.nameFr,
      nameAr: product.nameAr,
      preview: product.preview,
      image: cartImage,
      uploadImage,
      unitPrice,
      quantity,
      selections: visibleSelections,
      uploadNames: Object.fromEntries(Object.values(files).filter((f): f is UploadedFile => !!f).map((f) => [f.id, f.name])),
    });
    setAdded(true);
    return true;
  }

  /** The quote page works from the cart, so the configuration is added first, then we go there. */
  function requestQuote() {
    if (addToCart()) router.push(`/${locale}/devis`);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr]">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-stone-200">
          {product.preview && !photo ? (
            <ProductPreview kind={product.preview} selections={selections} logoUrl={logoUrl} className="h-full w-full" title={name} />
          ) : mainPhoto ? (
            isLocal(mainPhoto) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mainPhoto} alt={name} className="absolute inset-0 h-full w-full object-contain" />
            ) : (
              <Image src={mainPhoto} alt={name} fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-contain" priority />
            )
          ) : null}
        </div>
        {product.preview && <p className="mt-2 text-xs text-stone-500">{t.previewNote}</p>}
        {(product.preview || thumbs.length > 1) && (
          <div className="mt-4">
            <p className="mb-2 text-xs font-bold text-stone-500 uppercase">{t.photos}</p>
            <div className="flex flex-wrap gap-2">
              {product.preview && (
                <button type="button" onClick={() => setPhoto(null)} className={`h-16 w-20 overflow-hidden rounded-lg bg-white ring-2 ${photo === null ? "ring-brand" : "ring-stone-200"}`} aria-label={t.preview}>
                  <ProductPreview kind={product.preview} selections={selections} logoUrl={logoUrl} className="h-full w-full" />
                </button>
              )}
              {thumbs.map((src) => (
                <button key={src} type="button" onClick={() => setPhoto(src)} className={`relative h-16 w-20 overflow-hidden rounded-lg bg-white ring-2 ${photo === src || (!product.preview && !photo && mainPhoto === src) ? "ring-brand" : "ring-stone-200"}`}>
                  {isLocal(src) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt="" className="absolute inset-0 h-full w-full object-contain" />
                  ) : (
                    <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div>
        <div className="space-y-5">
          {product.options.map((o) => {
            if (!isVisible(o, product.options, selections)) return null;
            const id = `opt-${o.key}`;
            const isMissing = missing === o.key;
            return (
              <div key={o.key}>
                <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
                  {label(o, locale)}
                  {"required" in o && o.required && <span className="text-brand"> *</span>}
                </label>
                {o.type === "select" && (
                  <div id={id} role="radiogroup" className="flex flex-wrap gap-2">
                    {o.choices.map((c) => {
                      const on = selections[o.key] === c.value;
                      return (
                        <button key={c.value} type="button" role="radio" aria-checked={on} onClick={() => { set(o.key, c.value); setPhoto(null); }} className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition ${on ? "border-brand bg-brand/5 text-brand ring-1 ring-brand" : "border-stone-300 bg-white hover:border-stone-500"}`}>
                          {c.swatch && <span className="h-4 w-4 rounded-full ring-1 ring-black/15" style={{ background: c.swatch }} />}
                          {label(c, locale)}
                          {c.priceDelta !== 0 && <span className="text-xs font-normal text-stone-500" dir="ltr">{c.priceDelta > 0 ? "+" : "−"}{formatTND(Math.abs(c.priceDelta), locale)}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
                {o.type === "country" && <CountryPicker id={id} value={selections[o.key] ?? o.default} onChange={(v) => set(o.key, v)} locale={locale} placeholder={t.searchCountry} customFlags={customFlags} hiddenFlags={hiddenFlags} />}
                {o.type === "text" &&
                  (o.multiline ? (
                    <textarea id={id} rows={2} maxLength={o.maxLength} dir="auto" value={selections[o.key] ?? ""} onChange={(e) => set(o.key, e.target.value)} placeholder={locale === "ar" ? o.placeholderAr : o.placeholderFr} className={`field ${isMissing ? "border-brand" : ""}`} />
                  ) : (
                    <input id={id} maxLength={o.maxLength} dir="auto" value={selections[o.key] ?? ""} onChange={(e) => set(o.key, e.target.value)} placeholder={locale === "ar" ? o.placeholderAr : o.placeholderFr} className={`field ${isMissing ? "border-brand" : ""}`} />
                  ))}
                {o.type === "upload" && (
                  <div className={isMissing ? "rounded-lg ring-2 ring-brand" : ""}>
                    <UploadField id={id} value={files[o.key] ?? null} onChange={(f) => { setFiles((x) => ({ ...x, [o.key]: f })); setPhoto(null); setAdded(false); setMissing(null); }} t={{ hint: t.uploadHint, uploading: t.uploading, uploaded: t.uploaded, remove: t.remove, error: t.uploadError }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="qty" className="text-sm font-bold">{t.quantity}</label>
            <div className="flex items-center rounded-full ring-1 ring-stone-300">
              <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="h-10 w-10 text-lg font-bold" aria-label="-">−</button>
              <input id="qty" type="number" min={1} max={500} value={quantity} onChange={(e) => setQuantity(Math.max(1, Math.min(500, Number(e.target.value) || 1)))} className="w-14 bg-transparent text-center font-bold outline-none" />
              <button type="button" onClick={() => setQuantity((q) => Math.min(500, q + 1))} className="h-10 w-10 text-lg font-bold" aria-label="+">+</button>
            </div>
          </div>
          <div className="mt-4 flex items-end justify-between border-t border-stone-100 pt-4">
            <div className="text-sm text-stone-500">
              {t.unitPrice}: <span className="font-semibold text-ink">{formatTND(unitPrice, locale)}</span>
            </div>
            <div className="text-end">
              <div className="text-xs text-stone-500">{t.total}</div>
              <div className="text-2xl font-extrabold">{formatTND(unitPrice * quantity, locale)}</div>
            </div>
          </div>
          {bulk && <p className="mt-4 rounded-lg bg-brand/10 px-3 py-2 text-center text-sm font-semibold text-brand-dark">{t.bulkHint}</p>}
          {/* Above the threshold the quote becomes the main action, but buying directly stays possible. */}
          <div className={`mt-5 flex flex-col gap-2 ${bulk ? "flex-col-reverse" : ""}`}>
            <button type="button" onClick={addToCart} className={`${bulk ? "btn-ghost" : "btn-primary"} w-full text-lg`}>
              {added ? t.added : t.addToCart}
            </button>
            <button type="button" onClick={requestQuote} className={`${bulk ? "btn-primary" : "btn-ghost"} w-full text-lg`}>
              {t.quoteCta}
            </button>
          </div>
          {added && (
            <Link href={`/${locale}/panier`} className="mt-3 block text-center text-sm font-bold text-brand hover:underline">{t.cart} →</Link>
          )}
          {missing && <p className="mt-3 text-center text-sm font-semibold text-brand">{t.missing}</p>}
        </div>
      </div>
    </div>
  );
}
