import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { PublicFooter, PublicNavbar } from "@/components/public-shell";
import { ImageGallery } from "@/components/image-gallery";
import { EnquiryForm, PageHero, ProjectCard, PublicButton, SectionLabel } from "@/components/site";
import { ConfigurationCards } from "@/components/configuration-cards";
import { getProjectBySlug, getPublishedProjects } from "@/lib/projects";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found | Sree Avani Properties" };
  return {
    title: project.seoTitle || `${project.name} | Sree Avani Properties`,
    description: project.seoDescription || project.description,
    openGraph: project.coverImage?.url ? { images: [project.coverImage.url] } : undefined,
  };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, allProjects, settings] = await Promise.all([getProjectBySlug(slug), getPublishedProjects(), getSiteSettings()]);
  if (!project) notFound();

  const images = [
    ...(project.coverImage?.url ? [{ url: project.coverImage.url, alt: project.coverImage.alt || project.name, projectName: project.name }] : []),
    ...project.gallery.map((image) => ({ url: image.url, alt: image.alt || project.name, projectName: project.name })),
  ];
  const related = allProjects.filter((item) => item.id !== project.id).slice(0, 2);
  const nameParts = project.name.split(" ");
  const emphasizedName = nameParts.pop() || project.name;

  return <main><PublicNavbar /><PageHero eyebrow={[project.projectNumber, project.location].filter(Boolean).join(" · ") || "Project profile"} title={<>{nameParts.join(" ")}{nameParts.length > 0 ? " " : ""}<em className="font-normal text-accent">{emphasizedName}</em></>} intro={project.description} image={project.coverImage?.url} actions={<><PublicButton href="#enquire">Enquire now</PublicButton><PublicButton href="#enquire" tone="light">Schedule a site visit</PublicButton>{settings.whatsapp && <a className="project-hero-whatsapp" href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight aria-hidden="true" /></a>}</>} />
    <section className="project-overview"><div><SectionLabel>Project overview</SectionLabel><h2 className="font-serif text-4xl leading-tight text-foreground sm:text-6xl">A closer look at<br /><em className="font-normal text-primary">the details.</em></h2></div><div className="max-w-2xl"><p className="text-base leading-relaxed text-muted-foreground">{project.overview || project.description}</p><div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-muted-foreground"><span className="inline-flex items-center gap-2"><MapPin aria-hidden="true" />{project.location || project.address}</span><span className="project-status">{project.developmentStatus.replaceAll("-", " ")}</span></div></div></section>

    {(project.highlights.length > 0 || project.specifications.length > 0 || project.plotSizes.length > 0 || project.reraNumber) && <section className="project-facts"><div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20"><SectionLabel inverse>Project information</SectionLabel><div className="grid gap-10 lg:grid-cols-2"><div><h2 className="font-serif text-3xl text-primary-foreground sm:text-4xl">Highlights & specifications</h2><div className="mt-6 grid gap-3">{[...project.highlights, ...project.specifications].map((item) => <div key={item} className="fact-row"><span>{item}</span><ArrowUpRight aria-hidden="true" /></div>)}{project.reraNumber && <div className="fact-row"><span>RERA registration</span><span>{project.reraNumber}</span></div>}</div></div>{(project.plotSizes.length > 0 || project.configurations.length > 0 || project.projectArea || project.price || project.priceNote) && <div><h2 className="font-serif text-3xl text-primary-foreground sm:text-4xl">Options & availability</h2><div className="mt-6 grid gap-3">{project.plotSizes.map((item) => <div key={item} className="fact-row"><span>{item}</span><span className="text-accent">Plot size</span></div>)}{project.configurations.map((item) => <div key={item} className="fact-row"><span>{item}</span><span className="text-accent">Configuration</span></div>)}{project.projectArea && <div className="fact-row"><span>{project.projectArea}</span><span className="text-accent">Project area</span></div>}{project.price && <div className="fact-row"><span>{project.price}</span><span className="text-accent">{project.priceLabel || "Price"}</span></div>}{project.priceNote && <p className="text-sm leading-relaxed text-primary-foreground/65">{project.priceNote}</p>}</div></div>}</div></div></section>}

    <ConfigurationCards plotSizes={project.plotSizes} configurations={project.configurations} />

    {project.amenities.length > 0 && <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20"><div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]"><div><SectionLabel>What is included</SectionLabel><h2 className="font-serif text-4xl text-foreground sm:text-5xl">Designed for<br /><em className="font-normal text-primary">living well.</em></h2></div><div className="amenities-list amenities-list-light">{project.amenities.map((item) => <div key={item}><span>{item}</span><ArrowUpRight aria-hidden="true" /></div>)}</div></div></section>}

    {images.length > 0 && <section className="bg-card"><div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20"><SectionLabel>Project gallery</SectionLabel><h2 className="font-serif text-4xl text-foreground sm:text-5xl">A sense of place.</h2><div className="mt-8"><ImageGallery items={images} /></div></div></section>}

    {(project.masterPlan || project.floorPlans.length > 0 || project.brochure) && <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20"><SectionLabel>Plans & documents</SectionLabel><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{project.masterPlan && <a className="document-link" href={project.masterPlan.url} target="_blank" rel="noreferrer">Master plan <ArrowUpRight aria-hidden="true" /></a>}{project.floorPlans.map((asset, index) => <a className="document-link" href={asset.url} key={asset.publicId || asset.url} target="_blank" rel="noreferrer">Floor plan {index + 1} <ArrowUpRight aria-hidden="true" /></a>)}{project.brochure && <a className="document-link" href={project.brochure.url} target="_blank" rel="noreferrer">Download brochure <ArrowUpRight aria-hidden="true" /></a>}</div></section>}

    {project.videoUrl && <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-12"><a className="document-link" href={project.videoUrl} target="_blank" rel="noreferrer">Watch project video <ArrowUpRight aria-hidden="true" /></a></section>}

    {(project.locationHighlights.length > 0 || project.locationDetails.length > 0) && <section className="location-section"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-2 lg:px-12 lg:py-20"><div><SectionLabel>Location advantages</SectionLabel><h2 className="font-serif text-4xl text-foreground sm:text-5xl">Connected to<br /><em className="font-normal text-primary">what matters.</em></h2><p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground">{project.address || project.location}</p>{project.mapUrl && <a className="text-link mt-6" href={project.mapUrl} target="_blank" rel="noreferrer">Open directions <ArrowUpRight aria-hidden="true" /></a>}</div><div className="location-list location-list-light">{[...project.locationHighlights, ...project.locationDetails].map((item, index) => <div key={`${item}-${index}`}><MapPin aria-hidden="true" /><span>{item}</span></div>)}</div></div></section>}
    {!project.locationHighlights.length && !project.locationDetails.length && project.mapUrl && <section className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12"><div><SectionLabel>Location</SectionLabel><h2 className="font-serif text-3xl text-foreground">Visit {project.name}</h2><p className="mt-2 text-sm text-muted-foreground">{project.address || project.location}</p></div><a className="text-link" href={project.mapUrl} target="_blank" rel="noreferrer">Open directions <ArrowUpRight aria-hidden="true" /></a></section>}

    <section id="enquire" className="project-enquiry"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-12 lg:py-20"><div><SectionLabel>Enquire about this project</SectionLabel><h2 className="font-serif text-4xl text-foreground sm:text-6xl">Start with<br /><em className="font-normal text-primary">a conversation.</em></h2><p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">Share what you are looking for and the team can follow up with project information.</p>{settings.whatsapp && <a className="contact-detail" href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">Continue on WhatsApp</a>}</div><EnquiryForm projectSlug={project.slug} projects={allProjects.map(({ slug, name }) => ({ slug, name }))} /></div></section>

    {related.length > 0 && <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20"><div className="section-heading-row"><div><SectionLabel>More to explore</SectionLabel><h2 className="font-serif text-4xl text-foreground sm:text-5xl">Other projects</h2></div><Link className="text-link" href="/projects">All projects <ArrowUpRight aria-hidden="true" /></Link></div><div className="mt-8 grid gap-5 md:grid-cols-2">{related.map((item) => <div key={item.id}><ProjectCard project={item} /></div>)}</div></section>}
    <PublicFooter />
  </main>;
}
