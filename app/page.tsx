import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { PublicFooter, PublicNavbar } from "@/components/public-shell";
import { ImageGallery } from "@/components/image-gallery";
import { ProjectCard, PublicButton, SectionLabel } from "@/components/site";
import { getPublishedProjects } from "@/lib/projects";


export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const projects = await getPublishedProjects();
  const featured = projects.find((project) => project.featured) ?? projects[0];
  return {
    title: featured ? `${featured.name} | Sree Avani Properties` : "Sree Avani Properties | Real Estate Projects",
    description: featured?.seoDescription || featured?.description || "Explore current real estate projects and property information from Sree Avani Properties.",
  };
}

export default async function HomePage() {
  const projects = await getPublishedProjects();
  const featured = projects.find((project) => project.featured) ?? projects[0];
  const photographs = projects.flatMap((project) => [
    ...(project.coverImage?.url ? [{ url: project.coverImage.url, alt: project.coverImage.alt || project.name, projectName: project.name }] : []),
    ...project.gallery.map((image) => ({ url: image.url, alt: image.alt || project.name, projectName: project.name })),
  ]).filter((item, index, all) => all.findIndex((candidate) => candidate.url === item.url) === index).slice(0, 8);

  return <main>
    <PublicNavbar />
    <section className="home-hero">
      {featured?.coverImage?.url && <Image src={featured.coverImage.url} alt={featured.coverImage.alt || featured.name} fill priority sizes="100vw" className="object-cover" unoptimized />}
      <div className="home-hero-overlay" aria-hidden="true" />
      <div className="home-hero-content">
        <SectionLabel inverse>{featured?.location || "Real estate · Telangana"}</SectionLabel>
        <h1 className="max-w-5xl font-serif text-5xl leading-[0.94] tracking-tight text-primary-foreground sm:text-7xl lg:text-8xl">Spaces that shape<br /><em className="font-normal text-accent">your future.</em></h1>
        <p className="mt-7 max-w-xl text-base leading-relaxed text-primary-foreground/80 sm:text-lg">Thoughtfully planned properties, distinctive locations and room to build a life around the land.</p>
        <div className="mt-9 flex flex-wrap gap-3"><PublicButton href="/projects">Explore projects</PublicButton><PublicButton href="/contact" tone="light">Get in touch</PublicButton></div>
      </div>
      <div className="home-hero-caption"><span>{featured?.name || "Sree Avani Properties"}</span><span>{featured?.projectNumber || "Discover the portfolio"}</span></div>
    </section>

    <section id="discover" className="editorial-intro">
      <div><SectionLabel>Our approach</SectionLabel><h2 className="font-serif text-4xl leading-[1.02] text-foreground sm:text-6xl">Considered places.<br /><em className="font-normal text-primary">Clear choices.</em></h2></div>
      <div className="editorial-intro-copy"><p className="text-lg leading-relaxed text-muted-foreground">Sree Avani Properties presents projects with a focus on thoughtful planning, useful amenities and a clear path from first enquiry to site visit.</p><Link className="text-link mt-6" href="/about">Discover the company <ArrowUpRight aria-hidden="true" /></Link></div>
    </section>

    <section className="featured-section">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="section-heading-row"><div><SectionLabel>Selected developments</SectionLabel><h2 className="font-serif text-4xl leading-tight text-foreground sm:text-6xl">Places to make<br /><em className="font-normal text-primary">your own.</em></h2></div><Link className="text-link" href="/projects">View all projects <ArrowUpRight aria-hidden="true" /></Link></div>
        {projects.length ? <div className="mt-10 grid gap-5 lg:grid-cols-2">{projects.slice(0, 4).map((project, index) => <ProjectCard key={project.id} project={project} featured={index === 0} />)}</div> : <div className="empty-state mt-10"><h3 className="font-serif text-3xl">New projects will be listed here.</h3><p className="mt-2 text-sm text-muted-foreground">Contact our team for current information.</p></div>}
      </div>
    </section>

    {featured && <section className="project-story">
      <div className="project-story-copy"><SectionLabel inverse>Project detail</SectionLabel><h2 className="font-serif text-4xl leading-[1.02] text-primary-foreground sm:text-6xl">{featured.name}<br /><em className="font-normal text-accent">{featured.location}</em></h2><p className="mt-6 max-w-lg text-base leading-relaxed text-primary-foreground/75">{featured.overview || featured.description}</p>
        <div className="mt-8 flex flex-wrap gap-2">{featured.highlights.slice(0, 5).map((highlight) => <span key={highlight} className="detail-chip">{highlight}</span>)}</div><Link className="text-link text-accent mt-9" href={`/projects/${featured.slug}`}>Explore this project <ArrowUpRight aria-hidden="true" /></Link>
      </div>
      <div className="project-story-image">{featured.gallery[0]?.url && <Image src={featured.gallery[0].url} alt={featured.gallery[0].alt || featured.name} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" unoptimized />}</div>
    </section>}

    {photographs.length > 0 && <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-24"><div className="section-heading-row"><div><SectionLabel>Project imagery</SectionLabel><h2 className="font-serif text-4xl leading-tight text-foreground sm:text-6xl">A closer look<br /><em className="font-normal text-primary">at the places.</em></h2></div><Link className="text-link" href="/gallery">Open gallery <ArrowUpRight aria-hidden="true" /></Link></div><div className="mt-10"><ImageGallery items={photographs.slice(0, 4)} /></div></section>}

    {featured?.amenities.length ? <section className="amenities-section"><div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-12 lg:py-24"><div><SectionLabel inverse>Project features</SectionLabel><h2 className="font-serif text-4xl leading-[1.02] text-primary-foreground sm:text-6xl">Designed around<br /><em className="font-normal text-accent">everyday life.</em></h2><p className="mt-6 max-w-md text-sm leading-relaxed text-primary-foreground/70">Project-specific features are listed with each development, so you can review what is included before enquiring.</p></div><div className="amenities-list">{featured.amenities.slice(0, 8).map((item) => <div key={item}><span>{item}</span><ArrowUpRight aria-hidden="true" /></div>)}</div></div></section> : null}

    {featured?.locationHighlights.length ? <section className="location-section"><div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:px-12 lg:py-24"><div><SectionLabel>Location</SectionLabel><h2 className="font-serif text-4xl leading-[1.02] text-foreground sm:text-6xl">Connected to<br /><em className="font-normal text-primary">what matters.</em></h2><p className="mt-6 max-w-lg text-sm leading-relaxed text-muted-foreground">Explore verified location information for {featured.name}.</p><Link className="text-link mt-7" href="/location">Location details <ArrowUpRight aria-hidden="true" /></Link></div><div className="location-list location-list-light">{featured.locationHighlights.slice(0, 5).map((item) => <div key={item}><MapPin aria-hidden="true" /><span>{item}</span></div>)}</div></div></section> : null}

    <section className="home-contact"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-end lg:px-12 lg:py-24"><div><SectionLabel>Begin with a conversation</SectionLabel><h2 className="max-w-3xl font-serif text-4xl leading-tight text-foreground sm:text-6xl">Ready to find a place<br /><em className="font-normal text-primary">that feels like yours?</em></h2></div><PublicButton href="/contact">Plan a site visit</PublicButton></div></section>
    <PublicFooter />
  </main>;
}
