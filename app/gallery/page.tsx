import { PublicFooter, PublicNavbar } from "@/components/public-shell";
import { ImageGallery } from "@/components/image-gallery";
import { PageHero, SectionLabel } from "@/components/site";
import { getPublishedProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";
export const metadata = { title: "Gallery | Sree Avani Properties", description: "View photographs from published Sree Avani Properties projects." };

export default async function GalleryPage() {
  const projects = await getPublishedProjects();
  const images = projects.flatMap((project) => [
    ...(project.coverImage?.url ? [{ url: project.coverImage.url, alt: project.coverImage.alt || project.name, projectName: project.name }] : []),
    ...project.gallery.map((image) => ({ url: image.url, alt: image.alt || project.name, projectName: project.name })),
  ]).filter((item, index, all) => all.findIndex((candidate) => candidate.url === item.url) === index);
  return <main><PublicNavbar /><PageHero eyebrow="Project photography" title={<>A sense of <em className="font-normal text-accent">place.</em></>} intro="A closer look at the published project portfolio." />
    <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20"><SectionLabel>Gallery</SectionLabel><ImageGallery items={images} /></section>
    <PublicFooter /></main>;
}
