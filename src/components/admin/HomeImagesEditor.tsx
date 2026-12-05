"use client";

/* eslint-disable @next/next/no-img-element -- admin previews of the current photos */
import { useState, useTransition } from "react";
import { saveHomeImages } from "@/app/admin/site-actions";
import { ImageField } from "./media";

type Slot = { slot: "hero" | "about" | "cta"; label: string; hint: string; fallback: string; value: string | null };

/** The three home page photos. An empty slot shows the original design's photo. */
export function HomeImagesEditor({ slots }: { slots: Slot[] }) {
  const [values, setValues] = useState(() => Object.fromEntries(slots.map((s) => [s.slot, s.value])) as Record<Slot["slot"], string | null>);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function save() {
    setMessage(null);
    startTransition(async () => {
      const res = await saveHomeImages(values);
      setMessage(res.ok ? { ok: true, text: "Enregistré. La page d'accueil est à jour." } : { ok: false, text: res.error });
    });
  }

  return (
    <div className="space-y-6">
      {slots.map((s) => (
        <section key={s.slot} className="grid gap-6 rounded-xl bg-white p-5 ring-1 ring-stone-200 md:grid-cols-[1fr_280px]">
          <ImageField
            label={s.label}
            hint={s.hint}
            value={values[s.slot]}
            onChange={(url) => {
              setValues((v) => ({ ...v, [s.slot]: url }));
              setMessage(null);
            }}
          />
          <div>
            <p className="mb-1 text-sm font-semibold">Affichée actuellement</p>
            <img src={values[s.slot] ?? s.fallback} alt="" className="aspect-[16/9] w-full rounded-lg object-cover ring-1 ring-stone-200" />
            {!values[s.slot] && <p className="mt-1 text-xs text-stone-500">Photo d&apos;origine du design (aucune photo choisie).</p>}
          </div>
        </section>
      ))}
      <div className="flex items-center gap-4">
        <button type="button" onClick={save} disabled={pending} className="btn-primary">
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
        {message && <p className={`text-sm font-semibold ${message.ok ? "text-emerald-700" : "text-brand"}`}>{message.text}</p>}
      </div>
    </div>
  );
}
