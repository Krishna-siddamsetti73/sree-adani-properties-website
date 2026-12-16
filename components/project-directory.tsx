import Link from "next/link";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import type { Project } from "@/lib/models";
import { ProjectCard } from "@/components/site";

export function ProjectDirectory({
  projects,
  categories,
  query,
  status,
  category,
  page,
  pageSize,
  total,
}: {
  projects: Project[];
  categories: string[];
  query: string;
  status: string;
  category: string;
  page: number;
  pageSize: number;
  total: number;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (status) params.set("status", status);
  if (category) params.set("category", category);
  const pageHref = (nextPage: number) => {
    const next = new URLSearchParams(params);
    next.set("page", String(nextPage));
    return `/projects?${next.toString()}`;
  };

  return <>
    <form className="directory-filters" action="/projects" method="get">
      <label className="directory-search"><span className="sr-only">Search projects</span><Search aria-hidden="true" /><input name="q" type="search" defaultValue={query} placeholder="Search projects or locations" maxLength={60} /></label>
      <label className="directory-select"><span className="sr-only">Development status</span><select name="status" defaultValue={status}><option value="">All stages</option><option value="upcoming">Upcoming</option><option value="ongoing">Ongoing</option><option value="completed">Completed</option></select></label>
      <label className="directory-select"><span className="sr-only">Project category</span><select name="category" defaultValue={category}><option value="">All categories</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
      <button className="directory-submit" type="submit">Find projects</button>
    </form>
    <p className="mt-6 text-sm text-muted-foreground">{total} {total === 1 ? "project" : "projects"}</p>
    {projects.length ? <div className="mt-5 grid gap-5 md:grid-cols-2">{projects.map((project) => <ProjectCard key={project.id} project={project} />)}</div> : <div className="empty-state mt-5"><h2 className="font-serif text-3xl">No projects match your search.</h2><p className="mt-2 text-sm text-muted-foreground">Try another location, stage or category.</p></div>}
    {pages > 1 && <nav aria-label="Project pages" className="mt-10 flex items-center justify-between border-t border-border pt-5"><span className="text-sm text-muted-foreground">Page {page} of {pages}</span><div className="flex gap-3">{page > 1 && <Link className="page-link" href={pageHref(page - 1)}><ArrowLeft aria-hidden="true" /> Previous</Link>}{page < pages && <Link className="page-link" href={pageHref(page + 1)}>Next <ArrowRight aria-hidden="true" /></Link>}</div></nav>}
  </>;
}
