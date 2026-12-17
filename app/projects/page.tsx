import { PageHero } from "@/components/site";
import { PublicFooter, PublicNavbar } from "@/components/public-shell";
import { ProjectDirectory } from "@/components/project-directory";
import { getPublishedProjectPage } from "@/lib/projects";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Projects | Sree Avani Properties",
  description: "Explore published projects from Sree Avani Properties by location, category and development stage.",
};

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; category?: string; page?: string }> }) {
  const params = await searchParams;
  const page = Number.parseInt(params.page ?? "1", 10);
  const result = await getPublishedProjectPage({
    query: params.q,
    developmentStatus: params.status,
    category: params.category,
    page: Number.isFinite(page) ? page : 1,
  });

  return <main><PublicNavbar /><PageHero eyebrow="Sree Avani Properties" title={<>Discover our<br /><em className="font-normal text-accent">developments.</em></>} intro="Search the published portfolio by location, category and development stage." />
    <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20"><ProjectDirectory {...result} query={params.q ?? ""} status={params.status ?? ""} category={params.category ?? ""} /></section>
    <PublicFooter />
  </main>;
}
