import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { PublicFooter, PublicNavbar } from "@/components/public-shell";
import { PageHero, SectionLabel } from "@/components/site";
import { getPublishedProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Location | Sree Avani Properties",
  description: "Explore project locations and nearby points of interest.",
};

export default async function LocationPage() {
  const projects = await getPublishedProjects();
  const locationHighlights = projects.flatMap((project) =>
    project.locationHighlights.map((item, index) => ({ id: `${project.id}-highlight-${index}`, projectName: project.name, item })),
  );
  const locationDetails = projects.flatMap((project) =>
    project.locationDetails.map((item, index) => ({ id: `${project.id}-detail-${index}`, projectName: project.name, item })),
  );

  return <main><PublicNavbar /><PageHero eyebrow="Explore the area" title={<>Find your <em className="font-normal text-accent">way.</em></>} intro="Location details and directions for our published projects." />
    <section className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-12 lg:py-20">
      <div>
        <SectionLabel>Nearby highlights</SectionLabel>
        <h2 className="font-serif text-4xl leading-tight text-foreground sm:text-5xl">Connected to<br /><em className="font-normal text-primary">what matters.</em></h2>
        <div className="location-list location-list-light mt-8">
          {locationHighlights.map(({ id, projectName, item }) => <div key={id}><MapPin aria-hidden="true" /><span><strong className="text-foreground">{projectName}</strong> · {item}</span></div>)}
          {!locationHighlights.length && <p className="py-4 text-sm leading-relaxed text-muted-foreground">Location highlights will appear here when published in a project profile.</p>}
        </div>
      </div>
      <div className="location-detail-panel">
        <SectionLabel>Key location details</SectionLabel>
        <div className="grid gap-4 text-sm leading-relaxed text-muted-foreground">
          {locationDetails.map(({ id, projectName, item }) => <p key={id}><span className="font-medium text-foreground">{projectName}:</span> {item}</p>)}
          {!locationDetails.length && <p>Project-specific location details will appear here when available.</p>}
        </div>
        <h3 className="mt-10 font-serif text-3xl text-foreground">Project directions</h3>
        <div className="mt-4 grid gap-3">
          {projects.map((project) => <div key={project.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-4"><div><p className="font-medium text-foreground">{project.name}</p><p className="mt-1 text-sm text-muted-foreground">{project.location || project.address}</p></div>{project.mapUrl ? <a className="text-link" href={project.mapUrl} target="_blank" rel="noreferrer">Directions <ArrowUpRight aria-hidden="true" /></a> : <Link className="text-link" href={`/projects/${project.slug}`}>Project details <ArrowUpRight aria-hidden="true" /></Link>}</div>)}
          {!projects.length && <p className="border-t border-border py-4 text-sm text-muted-foreground">Published projects will appear here.</p>}
        </div>
      </div>
    </section>
    <PublicFooter /></main>;
}
