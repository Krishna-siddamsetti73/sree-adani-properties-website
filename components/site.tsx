"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, Menu, X } from "lucide-react";
import type { Project, SiteSettings } from "@/lib/models";
import type { ProjectNavItem } from "@/lib/projects";
import { disclaimer, logoUrl } from "@/lib/site-data";

export function Logo({ settings, inverse = false }: { settings: SiteSettings; inverse?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label={`${settings.brandName} home`}>
      <span className="relative block h-14 w-20 shrink-0 sm:h-16 sm:w-24">
        <Image src={logoUrl} alt={`${settings.brandName} logo`} fill sizes="96px" className="object-contain object-left" unoptimized />
      </span>
      <span className={`max-w-36 text-[10px] font-semibold leading-tight tracking-[0.18em] ${inverse ? "text-primary-foreground" : "text-foreground"}`}>
        {settings.brandName.toUpperCase()}
        <span className={`mt-1 block text-[9px] font-normal tracking-[0.2em] ${inverse ? "text-primary-foreground/65" : "text-muted-foreground"}`}>REAL ESTATE · PROJECTS</span>
      </span>
    </Link>
  );
}

export function Navbar({ projects, settings }: { projects: ProjectNavItem[]; settings: SiteSettings }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 36);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className={`site-nav ${scrolled ? "is-scrolled" : ""}`}>
      <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8 lg:px-12">
        <Logo settings={settings} />
        <div className="hidden items-center gap-7 md:flex">
          <Link className="nav-link" href="/">Home</Link>
          <Link className="nav-link" href="/about">About</Link>
          <div className="nav-projects">
            <Link className="nav-link inline-flex items-center gap-2" href="/projects">Projects <span aria-hidden="true">⌄</span></Link>
            {projects.length > 0 && <div className="nav-dropdown">{projects.slice(0, 8).map((project) => (
              <Link key={project.id} href={`/projects/${project.slug}`} className="dropdown-item">
                <span><strong>{project.name}</strong><small>{project.location || project.category || "Explore project"}</small></span><ArrowUpRight aria-hidden="true" />
              </Link>
            ))}</div>}
          </div>
          <Link className="nav-link" href="/gallery">Gallery</Link>
          <Link className="nav-link" href="/contact">Contact</Link>
          <Link href="/contact" className="nav-cta">Enquire now <ArrowUpRight aria-hidden="true" /></Link>
        </div>
        <button type="button" className="grid size-11 place-items-center text-foreground md:hidden" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </nav>
      {open && <div id="mobile-navigation" className="mobile-menu md:hidden">
        <Link href="/" onClick={() => setOpen(false)}>Home</Link><Link href="/about" onClick={() => setOpen(false)}>About</Link><Link href="/projects" onClick={() => setOpen(false)}>Projects</Link>
        {projects.slice(0, 5).map((project) => <Link key={project.id} className="mobile-project" href={`/projects/${project.slug}`} onClick={() => setOpen(false)}>{project.name}</Link>)}
        <Link href="/gallery" onClick={() => setOpen(false)}>Gallery</Link><Link href="/contact" onClick={() => setOpen(false)}>Contact</Link>
      </div>}
    </header>
  );
}

export function PublicButton({ href, children, tone = "primary" }: { href: string; children: React.ReactNode; tone?: "primary" | "light" }) {
  return <Link href={href} className={`inline-flex min-h-12 items-center justify-center gap-3 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] transition-colors ${tone === "light" ? "bg-background text-foreground hover:bg-background/85" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}>{children}<ArrowUpRight aria-hidden="true" /></Link>;
}

export function SectionLabel({ children, inverse = false }: { children: React.ReactNode; inverse?: boolean }) {
  return <p className={`mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] ${inverse ? "text-accent" : "text-primary"}`}><span className="h-px w-8 bg-current" />{children}</p>;
}

export function PageHero({ eyebrow, title, intro, image, actions }: { eyebrow: string; title: React.ReactNode; intro?: string; image?: string; actions?: React.ReactNode }) {
  return <section className={`page-hero ${image ? "page-hero-image" : "page-hero-solid"}`}>
    {image && <Image src={image} alt="" fill priority className="object-cover" sizes="100vw" unoptimized />}
    {image && <div className="page-hero-overlay" aria-hidden="true" />}
    <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-14 pt-40 sm:px-8 lg:px-12 lg:pb-20">
      <SectionLabel inverse>{eyebrow}</SectionLabel><h1 className="max-w-5xl font-serif text-5xl leading-[0.96] tracking-tight text-primary-foreground sm:text-7xl lg:text-8xl">{title}</h1>
      {intro && <p className="mt-7 max-w-2xl text-base leading-relaxed text-primary-foreground/80 sm:text-lg">{intro}</p>}
      {actions && <div className="page-hero-actions">{actions}</div>}
    </div>
  </section>;
}

export function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  return <article className={`project-card group ${featured ? "project-card-featured" : ""}`}>
    <Link href={`/projects/${project.slug}`} className="project-card-link" aria-label={`Explore ${project.name}`}>
      {project.coverImage?.url && <div className="project-card-media"><Image src={project.coverImage.url} alt={project.coverImage.alt || `${project.name} project`} fill className="object-cover transition-transform duration-700 group-hover:scale-[1.035]" sizes={featured ? "(max-width: 768px) 100vw, 65vw" : "(max-width: 768px) 100vw, 40vw"} unoptimized /></div>}
      <div className="project-card-copy">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground"><span>{project.category || project.type || "Property"}</span><span>{project.developmentStatus.replaceAll("-", " ")}</span></div>
        <h3 className="mt-4 font-serif text-3xl leading-tight text-foreground sm:text-4xl">{project.name}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{project.location || project.address}</p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">{project.description}</p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4"><span className="text-xs font-medium uppercase tracking-[0.14em] text-primary">{project.plotSizes.slice(0, 2).join(" · ") || "View project details"}</span><span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">Explore <ArrowUpRight aria-hidden="true" /></span></div>
      </div>
    </Link>
  </article>;
}

export function EnquiryForm({ projectSlug = "", projects = [], compact = false }: { projectSlug?: string; projects?: Pick<Project, "slug" | "name">[]; compact?: boolean }) {
  const [state, setState] = useState<{ status: "idle" | "sending" | "success" | "error"; message: string }>({ status: "idle", message: "" });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setState({ status: "sending", message: "Sending your enquiry…" });
    const form = new FormData(formElement);
    const payload = {
      name: String(form.get("name") ?? ""),
      phone: String(form.get("phone") ?? ""),
      email: String(form.get("email") ?? ""),
      projectSlug: String(form.get("projectSlug") ?? ""),
      enquiryType: String(form.get("enquiryType") ?? "project"),
      plotSize: String(form.get("plotSize") ?? ""),
      preferredVisitDate: String(form.get("preferredVisitDate") ?? ""),
      message: String(form.get("message") ?? ""),
      consent: form.get("consent") === "on",
      website: String(form.get("website") ?? ""),
    };
    try {
      const response = await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your enquiry could not be sent.");
      formElement.reset();
      setState({ status: "success", message: "Thank you. Your enquiry has been received." });
    } catch (error) {
      setState({ status: "error", message: error instanceof Error ? error.message : "Your enquiry could not be sent. Please try again." });
    }
  }

  return <form className={`enquiry-form ${compact ? "enquiry-form-compact" : ""}`} onSubmit={submit}>
    <div className="form-row"><label className="form-field"><span>Full name</span><input name="name" autoComplete="name" minLength={2} maxLength={100} required /></label><label className="form-field"><span>Mobile number</span><input name="phone" type="tel" autoComplete="tel" inputMode="tel" minLength={7} maxLength={30} required /></label></div>
    <div className="form-row"><label className="form-field"><span>Email address <span className="text-muted-foreground">(optional)</span></span><input name="email" type="email" autoComplete="email" maxLength={254} /></label><label className="form-field"><span>Enquiry type</span><select name="enquiryType" defaultValue="project"><option value="project">Project information</option><option value="pricing">Pricing and availability</option><option value="site-visit">Schedule a site visit</option><option value="other">Other enquiry</option></select></label></div>
    <div className="form-row"><label className="form-field"><span>Interested project</span><select name="projectSlug" defaultValue={projectSlug}><option value="">General enquiry</option>{projects.map((project) => <option key={project.slug} value={project.slug}>{project.name}</option>)}</select></label><label className="form-field"><span>Preferred visit date <span className="text-muted-foreground">(optional)</span></span><input name="preferredVisitDate" type="date" /></label></div>
    <label className="form-field"><span>Plot size or configuration <span className="text-muted-foreground">(optional)</span></span><input name="plotSize" maxLength={80} /></label>
    <label className="form-field"><span>Message <span className="text-muted-foreground">(optional)</span></span><textarea name="message" rows={compact ? 3 : 4} maxLength={2000} /></label>
    <label className="sr-only" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
    <label className="consent-field"><input name="consent" type="checkbox" required /><span>I agree to be contacted about this enquiry and understand my details will be used to respond.</span></label>
    <button className="form-submit" type="submit" disabled={state.status === "sending"}>{state.status === "sending" ? "Sending…" : "Send enquiry"}<ArrowUpRight aria-hidden="true" /></button>
    <p aria-live="polite" className={`form-message ${state.status === "error" ? "form-message-error" : ""}`}>{state.message}</p>
  </form>;
}

export function Footer({ settings, projects = [] }: { settings: SiteSettings; projects?: ProjectNavItem[] }) {
  return <footer className="site-footer">
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
      <div className="grid gap-10 border-b border-primary-foreground/15 pb-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_0.9fr_1fr]">
        <div><Logo settings={settings} inverse /><p className="mt-5 max-w-xs text-sm leading-relaxed text-primary-foreground/65">{settings.tagline}</p></div>
        <div><h2 className="footer-heading">Explore</h2><div className="footer-links"><Link href="/about">About</Link><Link href="/projects">Projects</Link><Link href="/gallery">Gallery</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy policy</Link></div></div>
        <div><h2 className="footer-heading">Projects</h2><div className="footer-links">{projects.slice(0, 6).map((project) => <Link key={project.id} href={`/projects/${project.slug}`}>{project.name}</Link>)}</div></div>
        <div><h2 className="footer-heading">Contact</h2><address className="not-italic text-sm leading-relaxed text-primary-foreground/65">{settings.officeAddress.map((line, index) => <span className="block" key={`${line}-${index}`}>{line}</span>)}</address>
          {settings.contactPhone && <a className="mt-4 block text-sm text-primary-foreground/80 hover:text-accent" href={`tel:${settings.contactPhone.replace(/[^+\d]/g, "")}`}>{settings.contactPhone}</a>}
          {settings.contactEmail && <a className="mt-2 block text-sm text-primary-foreground/80 hover:text-accent" href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>}
          {settings.whatsapp && <a className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-accent" href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight aria-hidden="true" /></a>}
          <div className="social-links mt-5 flex flex-wrap gap-2">{settings.instagramUrl && <a href={settings.instagramUrl} target="_blank" rel="noreferrer">Instagram</a>}{settings.facebookUrl && <a href={settings.facebookUrl} target="_blank" rel="noreferrer">Facebook</a>}{settings.linkedinUrl && <a href={settings.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn</a>}</div>
        </div>
      </div>
      <div className="flex flex-col gap-4 pt-6 text-xs text-primary-foreground/50 sm:flex-row sm:items-center sm:justify-between"><span>© {new Date().getFullYear()} {settings.brandName}</span><span>{disclaimer}</span></div>
    </div>
  </footer>;
}

export function ScrollCue() {
  return <a href="#discover" className="scroll-cue" aria-label="Scroll to discover"><ArrowDown aria-hidden="true" /></a>;
}
