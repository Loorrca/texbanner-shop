"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Item = { id: string; image: string; caption: string };

/** Photo grid; a click opens the photo full size (Esc, a click outside or ✕ to close). */
export function GalleryGrid({ items, closeLabel }: { items: Item[]; closeLabel: string }) {
  const [open, setOpen] = useState<Item | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => (
          <figure key={it.id} className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200">
            <button type="button" onClick={() => setOpen(it)} className="relative block aspect-[4/3] w-full overflow-hidden" aria-label={it.caption || "Photo"}>
              <Image src={it.image} alt={it.caption} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
            </button>
            {it.caption && <figcaption className="px-4 py-3 text-sm font-semibold text-ink">{it.caption}</figcaption>}
          </figure>
        ))}
      </div>
      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialog.current && setOpen(null)}
        className="m-auto max-h-[92vh] max-w-[92vw] overflow-hidden rounded-2xl bg-ink p-0 backdrop:bg-black/80"
      >
        {open && (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element -- full-size view, any proportions */}
            <img src={open.image} alt={open.caption} className="block max-h-[85vh] max-w-[92vw] object-contain" />
            {open.caption && <p className="px-4 py-3 text-sm text-white/90">{open.caption}</p>}
            <button type="button" onClick={() => setOpen(null)} className="absolute end-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-lg font-bold text-ink" aria-label={closeLabel}>✕</button>
          </div>
        )}
      </dialog>
    </>
  );
}
