"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowDownToLine, ChevronLeft, ChevronRight, Volume2, VolumeX } from "lucide-react";
import { PublicButton, SectionLabel } from "@/components/site";

type HeroImage = { url: string; alt: string };

export function HomeHero({ images, location }: { images: HeroImage[]; location: string }) {
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const slideCount = images.length + 1;
  const videoActive = active === 0;

  useEffect(() => {
    if (slideCount < 2) return;
    const timer = window.setTimeout(() => setActive((current) => (current + 1) % slideCount), videoActive ? 12000 : 6000);
    return () => window.clearTimeout(timer);
  }, [active, slideCount, videoActive]);

  function move(direction: number) {
    setActive((current) => (current + direction + slideCount) % slideCount);
  }

  return <section className="home-hero" aria-label="Featured properties">
    <video className={`home-hero-media ${videoActive ? "is-active" : ""}`} src="/videos/sree-adani-logo-reveal.mp4" autoPlay muted={muted} loop playsInline preload="auto" aria-label="Sree Avani Properties logo reveal" />
    {images.map((image, index) => <div className={`home-hero-image ${active === index + 1 ? "is-active" : ""}`} key={image.url} aria-hidden={active !== index + 1}>
      <Image src={image.url} alt={image.alt} fill priority={index === 0} sizes="100vw" className="object-cover" unoptimized />
    </div>)}
    <div className="home-hero-overlay" aria-hidden="true" />
    <div className="home-hero-content">
      <SectionLabel inverse>{location || "Real estate · Telangana"}</SectionLabel>
      <h1 className="max-w-5xl font-serif text-5xl leading-[0.94] tracking-tight text-primary-foreground sm:text-7xl lg:text-8xl">Spaces that shape<br /><em className="font-normal text-accent">your future.</em></h1>
      <p className="mt-7 max-w-xl text-base leading-relaxed text-primary-foreground/80 sm:text-lg">Thoughtfully planned properties, distinctive locations and room to build a life around the land.</p>
      <div className="mt-9 flex flex-wrap gap-3"><PublicButton href="/projects">Explore projects</PublicButton><PublicButton href="/contact" tone="light">Get in touch</PublicButton></div>
    </div>
    <div className="home-hero-caption"><span>{videoActive ? "Sree Avani Properties" : images[active - 1]?.alt}</span><span>{slideCount > 1 ? `${String(active + 1).padStart(2, "0")} / ${String(slideCount).padStart(2, "0")}` : "Discover the portfolio"}</span></div>
    <div className="home-hero-controls" aria-label="Hero media controls">
      {videoActive && <>
        <button type="button" onClick={() => setMuted((value) => !value)} aria-label={muted ? "Unmute video" : "Mute video"} title={muted ? "Unmute video" : "Mute video"}>{muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}<span>{muted ? "Muted" : "Sound on"}</span></button>
        <a href="/videos/sree-adani-logo-reveal.mp4" download="sree-adani-logo-reveal.mp4" aria-label="Download video" title="Download video"><ArrowDownToLine aria-hidden="true" /><span>Download</span></a>
      </>}
      {slideCount > 1 && <div className="home-hero-arrows"><button type="button" onClick={() => move(-1)} aria-label="Previous slide"><ChevronLeft aria-hidden="true" /></button><button type="button" onClick={() => move(1)} aria-label="Next slide"><ChevronRight aria-hidden="true" /></button></div>}
    </div>
  </section>;
}
