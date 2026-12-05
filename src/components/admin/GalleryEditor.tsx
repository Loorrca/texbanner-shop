"use client";

/* eslint-disable @next/next/no-img-element -- admin thumbnails of uploaded photos */
import { useRef, useState, useTransition } from "react";
import { saveGallery } from "@/app/admin/site-actions";
import { uploadImage } from "./media";

type Item = { image: string; captionFr: string; captionAr: string };

/** The public gallery: add several photos at once, caption, reorder, remove, then save. */
export function GalleryEditor({ initial }: { initial: Item[] }) {
  const [items, setItems] = useState<Item[]>(initial);
  const [busy, setBusy] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const update = (next: Item[]) => {
    setItems(next);
    setDirty(true);
    setMessage(null);
  };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    update(next);
  };

  async function add(files: FileList) {
    setMessage(null);
    const list = Array.from(files);
    setBusy(list.length);
    const added: Item[] = [];
    for (const f of list) {
      try {
        added.push({ image: await uploadImage(f, "photo"), captionFr: "", captionAr: "" });
      } catch (err) {
        setMessage({ ok: false, text: `${f.name} : ${(err as Error).message}` });
      }
      setBusy((b) => b - 1);
    }
    if (added.length) update([...items, ...added]);
  }

  function save() {
    startTransition(async () => {
      const res = await saveGallery(items);
      if (res.ok) setDirty(false);
      setMessage(res.ok ? { ok: true, text: "Galerie enregistrée." } : { ok: false, text: res.error });
    });
  }

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it, i) => (
          <figure key={it.image} className="overflow-hidden rounded-xl bg-white ring-1 ring-stone-200">
            <img src={it.image} alt="" className="aspect-[4/3] w-full object-cover" />
            <figcaption className="space-y-2 p-3">
              <input className="field py-1.5 text-sm" placeholder="Légende (FR, optionnel)" value={it.captionFr} maxLength={160} onChange={(e) => update(items.map((x, k) => (k === i ? { ...x, captionFr: e.target.value } : x)))} />
              <input className="field py-1.5 text-sm" dir="rtl" placeholder="التعليق (عربي، اختياري)" value={it.captionAr} maxLength={160} onChange={(e) => update(items.map((x, k) => (k === i ? { ...x, captionAr: e.target.value } : x)))} />
              <div className="flex items-center justify-between text-sm">
                <span className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded px-2 font-bold hover:bg-stone-100 disabled:opacity-30" aria-label="Déplacer avant">←</button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="rounded px-2 font-bold hover:bg-stone-100 disabled:opacity-30" aria-label="Déplacer après">→</button>
                </span>
                <button type="button" onClick={() => update(items.filter((_, k) => k !== i))} className="font-semibold text-stone-500 hover:text-brand">Retirer</button>
              </div>
            </figcaption>
          </figure>
        ))}
        <button type="button" onClick={() => input.current?.click()} disabled={busy > 0} className="grid min-h-48 place-items-center rounded-xl border-2 border-dashed border-stone-300 bg-white text-sm font-bold text-stone-500 hover:border-brand hover:text-brand disabled:opacity-60">
          {busy > 0 ? `Envoi… (${busy})` : "+ Ajouter des photos"}
        </button>
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/heic" multiple className="hidden" onChange={(e) => { if (e.target.files?.length) add(e.target.files); e.target.value = ""; }} />
      <p className="mt-3 text-xs text-stone-500">JPG, PNG ou WEBP · 15 Mo max par photo · redimensionnées automatiquement. L&apos;ordre ici est l&apos;ordre sur le site.</p>

      <div className="sticky bottom-0 mt-6 flex items-center gap-4 border-t border-stone-200 bg-stone-100/95 py-4">
        <button type="button" onClick={save} disabled={pending || busy > 0 || !dirty} className="btn-primary">
          {pending ? "Enregistrement…" : "Enregistrer la galerie"}
        </button>
        {dirty && !message && <p className="text-sm text-stone-500">Modifications non enregistrées.</p>}
        {message && <p className={`text-sm font-semibold ${message.ok ? "text-emerald-700" : "text-brand"}`}>{message.text}</p>}
      </div>
    </div>
  );
}
