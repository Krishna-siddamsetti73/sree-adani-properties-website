"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { PublicButton, SectionLabel } from "@/components/site";

export type HeroImage = { url: string; alt: string };

export function HomeHero({ images, location, videoUrl }: { images: HeroImage[]; location: string; videoUrl?: string }) {
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const videoActive = active === 0;
  const openingVideo = videoUrl || "/videos/sree-adani-logo-reveal.mp4";

  useEffect(() => {
    if (active < 1 || active >= images.length) return;
    const timer = window.setTimeout(() => setActive((current) => current + 1), 6500);
    return () => window.clearTimeout(timer);
  }, [active, images.length]);

  function finishVideo() {
    if (images.length > 0) setActive(1);
  }

  return <section className="home-hero" aria-label="Featured properties">
    <video
      className={`home-hero-media ${videoActive ? "is-active" : ""}`}
      src={openingVideo}
      autoPlay
      muted={muted}
      playsInline
      preload="auto"
      onEnded={finishVideo}
      aria-label="Sree Avani Properties opening video"
    />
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
    <div className="home-hero-caption" aria-live="polite"><span>{videoActive ? "Sree Avani Properties" : images[active - 1]?.alt}</span><span>{videoActive ? "Featured property" : `View ${active} of ${images.length}`}</span></div>
    {videoActive && <button
      type="button"
      className="home-hero-sound-button"
      onClick={() => setMuted((value) => !value)}
      aria-label={muted ? "Turn hero video sound on" : "Mute hero video sound"}
      aria-pressed={!muted}
      title={muted ? "Turn sound on" : "Mute sound"}
    >
      {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
      <span>{muted ? "Sound off" : "Sound on"}</span>
    </button>}
  </section>;
}
