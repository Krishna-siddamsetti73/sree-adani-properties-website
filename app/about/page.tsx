import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicFooter, PublicNavbar } from "@/components/public-shell";
import { PageHero, ProjectCard, SectionLabel } from "@/components/site";
import { getPublishedProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";
export const metadata = { title: "About | Sree Avani Properties", description: "Learn about Sree Avani Properties and explore its published real estate projects." };

export default async function AboutPage() {
  const projects = await getPublishedProjects();
  return <main><PublicNavbar /><PageHero eyebrow="The company" title={<>Sree Avani <em className="font-normal text-accent">Properties.</em></>} intro="Real estate projects presented with clarity, care and a focus on place." />
    <section className="editorial-intro"><div><SectionLabel>About us</SectionLabel><h2 className="font-serif text-4xl leading-tight text-foreground sm:text-6xl">Places with<br /><em className="font-normal text-primary">possibility.</em></h2></div><div className="editorial-intro-copy"><p className="text-lg leading-relaxed text-muted-foreground">Sree Avani Properties presents its published developments with clear project information and a focus on place.</p><p className="mt-5 text-sm leading-relaxed text-muted-foreground">Explore the portfolio for project-specific details, or get in touch to discuss a site visit and availability.</p><Link className="text-link mt-6" href="/contact">Speak with our team <ArrowUpRight aria-hidden="true" /></Link></div></section>
    <section className="featured-section"><div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20"><SectionLabel>Current portfolio</SectionLabel><h2 className="font-serif text-4xl text-foreground sm:text-6xl">Our projects.</h2>{projects.length ? <div className="mt-8 grid gap-5 md:grid-cols-2">{projects.map((project) => <ProjectCard key={project.id} project={project} />)}</div> : <p className="mt-5 text-sm text-muted-foreground">Project information will be added soon.</p>}</div></section>
    <PublicFooter /></main>;
}
