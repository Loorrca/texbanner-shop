"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GOVERNORATES } from "@/lib/governorates";
import type { Dict } from "@/lib/i18n";
import { useCart, type CartLine } from "./CartProvider";
import { LineThumb } from "./LineThumb";

type Resolved = { lines: { index: number; resolved: { label: string; valueLabel: string }[] }[]; invalid: number[] };

/** Option labels for each selected article, re-checked by the server against the current catalogue. */
function useResolved(lines: CartLine[], ready: boolean, locale: string) {
  const [data, setData] = useState<Resolved | null>(null);
  const key = JSON.stringify(lines.map((l) => [l.slug, l.selections]));
  useEffect(() => {
    if (!ready || !lines.length) {
      setData(null);
      return;
    }
    const ctrl = new AbortController();
    fetch("/api/cart/resolve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale, items: lines.map((l) => ({ slug: l.slug, quantity: l.quantity, selections: l.selections })) }),
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .catch(() => {});
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready, locale]);
  return data;
}

/**
 * The quote request: the articles the customer selected (editable here) and their details.
 * With nothing selected it is still a valid request — the message then describes the need.
 */
export function QuoteForm({ locale, t }: { locale: "fr" | "ar"; t: Dict["quote"] }) {
  const { lines, ready, clear, setQuantity, remove } = useCart();
  const resolved = useResolved(lines, ready, locale);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [badFields, setBadFields] = useState<string[]>([]);
  const invalid = resolved?.invalid ?? [];
  const noItems = ready && !lines.length;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setBadFields([]);
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          items: lines.map((l) => ({ slug: l.slug, quantity: l.quantity, selections: l.selections })),
          customer: f,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.quoteUrl) {
        clear();
        window.location.assign(data.quoteUrl);
        return;
      }
      setBadFields(data.fields ?? []);
      setError(res.status === 429 ? t.errorBusy : res.status === 409 ? t.errorSelection : res.status === 400 ? t.errorFields : t.error);
    } catch {
      setError(t.error);
    }
    setBusy(false);
  }

  const bad = (name: string) => (badFields.includes(name) ? "border-brand ring-2 ring-brand/20" : "");
  const field = (name: string, labelText: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">{labelText}</span>
      <input name={name} className={`field ${bad(name)}`} required {...props} />
    </label>
  );

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_400px]">
      <div className="space-y-8">
        <section className="rounded-2xl bg-white p-5 ring-1 ring-stone-200">
          <h2 className="text-lg font-extrabold">{t.selection}</h2>
          {!ready ? (
            <div className="mt-4 h-24 animate-pulse rounded-xl bg-stone-100" />
          ) : noItems ? (
            <div className="mt-3 rounded-xl bg-stone-50 p-5 text-sm text-stone-600">
              <p>{t.emptySelection}</p>
              <Link href={`/${locale}#produits`} className="mt-3 inline-block font-bold text-brand hover:underline">{t.browse} →</Link>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-stone-100">
              {lines.map((line, i) => {
                const r = resolved?.lines.find((l) => l.index === i);
                const uploads = Object.values(line.uploadNames ?? {});
                return (
                  <li key={line.lineId} className="flex gap-4 py-4">
                    <LineThumb line={line} />
                    <div className="min-w-0 flex-1">
                      <Link href={`/${locale}/produit/${line.slug}`} className="font-bold hover:text-brand">{locale === "ar" ? line.nameAr : line.nameFr}</Link>
                      <ul className="mt-1 text-xs leading-5 text-stone-500">
                        {r?.resolved.map((x) => (
                          <li key={x.label}><span className="font-semibold">{x.label}:</span> <span dir="auto">{x.valueLabel}</span></li>
                        ))}
                        {uploads.map((u) => (
                          <li key={u}>📎 {u}</li>
                        ))}
                      </ul>
                      {invalid.includes(i) && <p className="mt-1 text-xs font-bold text-brand">{t.unavailable}</p>}
                      <div className="mt-3 flex items-center gap-4">
                        <label className="flex items-center gap-2 text-sm">
                          <span className="text-stone-500">{t.quantity}</span>
                          <input type="number" min={1} max={500} value={line.quantity} onChange={(e) => setQuantity(line.lineId, Number(e.target.value))} className="field w-24 py-1.5" />
                        </label>
                        <button type="button" onClick={() => remove(line.lineId)} className="text-sm font-semibold text-stone-500 hover:text-brand">{t.remove}</button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <fieldset className="rounded-2xl bg-white p-5 ring-1 ring-stone-200">
          <legend className="px-1 text-lg font-extrabold">{t.yourNeed}</legend>
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-sm font-semibold">{noItems ? t.messageRequired : t.message}</span>
              <textarea name="message" rows={5} maxLength={2000} minLength={noItems ? 10 : undefined} required={noItems} className={`field ${bad("message")}`} dir="auto" placeholder={t.messagePlaceholder} />
            </label>
            <div className="sm:col-span-2">
              {field("deadline", t.deadline, { required: false, maxLength: 120, placeholder: t.deadlinePlaceholder })}
            </div>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">{t.governorate}</span>
              <select name="governorate" className="field" defaultValue="">
                <option value="">{t.governorateAny}</option>
                {GOVERNORATES.map((g) => (
                  <option key={g.code} value={g.code}>{locale === "ar" ? g.ar : g.fr}</option>
                ))}
              </select>
            </label>
            {field("city", t.city, { required: false, autoComplete: "address-level2", maxLength: 80 })}
          </div>
        </fieldset>
      </div>

      <aside className="h-fit rounded-2xl bg-white p-5 ring-1 ring-stone-200 lg:sticky lg:top-28">
        <h2 className="mb-4 text-lg font-extrabold">{t.yourDetails}</h2>
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {field("firstName", t.firstName, { autoComplete: "given-name", maxLength: 60 })}
            {field("lastName", t.lastName, { autoComplete: "family-name", maxLength: 60 })}
          </div>
          {field("company", t.company, { required: false, autoComplete: "organization", maxLength: 120 })}
          {field("email", t.email, { type: "email", autoComplete: "email", dir: "ltr", maxLength: 120 })}
          {field("phone", t.phone, { type: "tel", autoComplete: "tel", dir: "ltr", placeholder: "98 000 000", inputMode: "tel" })}
        </div>
        <button type="submit" disabled={busy || !ready || invalid.length > 0} className="btn-primary mt-5 w-full text-lg">
          {busy ? t.sending : t.submit}
        </button>
        {error && <p className="mt-3 text-sm font-semibold text-brand" role="alert">{error}</p>}
      </aside>
    </form>
  );
}
