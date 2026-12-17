"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SectionLabel } from "@/components/site";

export function ConfigurationCards({
  plotSizes,
  configurations,
}: {
  plotSizes: string[];
  configurations: string[];
}) {
  const [flipped, setFlipped] = useState<number | null>(null);
  const frontButtons = useRef<Array<HTMLButtonElement | null>>([]);
  const detailLinks = useRef<Array<HTMLAnchorElement | null>>([]);
  const lastFlipped = useRef<number | null>(null);
  const cards = plotSizes.length ? plotSizes : configurations;

  useEffect(() => {
    if (flipped !== null) {
      detailLinks.current[flipped]?.focus();
      lastFlipped.current = flipped;
    } else if (lastFlipped.current !== null) {
      frontButtons.current[lastFlipped.current]?.focus();
      lastFlipped.current = null;
    }
  }, [flipped]);

  if (!cards.length) return null;

  return <section className="configuration-section">
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
      <SectionLabel>Plot configurations</SectionLabel>
      <div className="section-heading-row"><div><h2 className="font-serif text-4xl text-foreground sm:text-5xl">Explore the available<br /><em className="font-normal text-primary">options.</em></h2></div><p className="max-w-md text-sm leading-relaxed text-muted-foreground">Tap or focus a card to review the project information recorded by the team.</p></div>
      <div className="configuration-grid">
        {cards.map((value, index) => {
          const isFlipped = flipped === index;
          return <article className="configuration-card" key={`${value}-${index}`}>
            <div className={`configuration-card-inner ${isFlipped ? "is-flipped" : ""}`}>
              <button ref={(element) => { frontButtons.current[index] = element; }} type="button" className="configuration-card-face configuration-card-front" onClick={() => setFlipped(isFlipped ? null : index)} aria-label={`Explore ${value}`} aria-expanded={isFlipped} aria-hidden={isFlipped} tabIndex={isFlipped ? -1 : 0}>
                <span className="configuration-card-kicker">{plotSizes.length ? "Plot size" : "Configuration"}</span>
                <strong>{value}</strong>
                <span className="configuration-card-hint">Click to explore <ArrowUpRight aria-hidden="true" /></span>
              </button>
              <div className="configuration-card-face configuration-card-back" aria-hidden={!isFlipped}>
                <div>
                  {plotSizes.length > 0 && <div><span className="configuration-card-kicker">Plot sizes</span><p>{plotSizes.join(" · ")}</p></div>}
                  {configurations.length > 0 && <div className="configuration-back-group"><span className="configuration-card-kicker">Configurations</span><p>{configurations.join(" · ")}</p></div>}
                </div>
                <div className="configuration-back-actions"><Link ref={(element) => { detailLinks.current[index] = element; }} href="#enquire" tabIndex={isFlipped ? 0 : -1}>Ask about this option <ArrowUpRight aria-hidden="true" /></Link><button type="button" disabled={!isFlipped} onClick={() => setFlipped(null)} aria-label="Flip card back"><ArrowLeft aria-hidden="true" /> Back</button></div>
              </div>
            </div>
          </article>;
        })}
      </div>
    </div>
  </section>;
}
