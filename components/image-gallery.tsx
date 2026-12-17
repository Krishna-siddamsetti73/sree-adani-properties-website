"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";

export type GalleryItem = { url: string; alt: string; projectName?: string };

export function ImageGallery({ items }: { items: GalleryItem[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selected !== null && !dialog.open) dialog.showModal();
    if (selected === null && dialog.open) dialog.close();
  }, [selected]);

  const visibleItems = items.filter((item) => Boolean(item.url?.trim()));
  if (!visibleItems.length) return <div className="empty-state"><h2 className="font-serif text-3xl">Project photography will appear here.</h2><p className="mt-2 text-sm text-muted-foreground">Published project images are managed from the admin media library.</p></div>;

  const active = selected === null ? null : visibleItems[selected];
  return <>
    <div className="gallery-grid">{visibleItems.map((item, index) => <button key={`${item.url}-${index}`} className={`gallery-tile gallery-tile-${index % 5}`} type="button" onClick={() => setSelected(index)} aria-label={`View ${item.alt || item.projectName || "project photo"}`}>
      <Image src={item.url} alt={item.alt || item.projectName || "Property project"} fill sizes="(max-width: 768px) 100vw, 40vw" className="object-cover transition-transform duration-700 hover:scale-[1.03]" unoptimized />
      <span className="gallery-tile-label">{item.projectName || "Project photography"}<ArrowUpRight aria-hidden="true" /></span>
    </button>)}</div>
    <dialog ref={dialogRef} className="gallery-dialog" aria-label="Project photo viewer" onClose={() => setSelected(null)} onClick={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
      {active && <div className="gallery-dialog-content"><button type="button" className="gallery-close" onClick={() => setSelected(null)} aria-label="Close photo viewer"><X aria-hidden="true" /></button><div className="relative aspect-[4/3] w-full max-w-6xl"> <Image src={active.url} alt={active.alt || active.projectName || "Property project"} fill sizes="90vw" className="object-contain" unoptimized /></div><p className="mt-4 text-center text-sm text-primary-foreground/75">{active.alt || active.projectName}</p></div>}
    </dialog>
  </>;
}
