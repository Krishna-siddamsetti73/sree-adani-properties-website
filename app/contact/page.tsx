import { PublicFooter, PublicNavbar } from "@/components/public-shell";
import { EnquiryForm, PageHero, SectionLabel } from "@/components/site";
import { getPublishedProjects } from "@/lib/projects";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contact | Sree Avani Properties", description: "Contact Sree Avani Properties or request information about a published project." };

export default async function ContactPage() {
  const [settings, projects] = await Promise.all([getSiteSettings(), getPublishedProjects()]);
  return <main><PublicNavbar /><PageHero eyebrow="Get in touch" title={<>Let&apos;s <em className="font-normal text-accent">connect.</em></>} intro="Enquire about a project, request more information or arrange a site visit." />
    <section className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-12 lg:py-20"><div><SectionLabel>Office</SectionLabel><h2 className="font-serif text-4xl text-foreground sm:text-5xl">Visit us in<br /><em className="font-normal text-primary">Hyderabad.</em></h2><address className="mt-7 not-italic text-base leading-relaxed text-muted-foreground">{settings.officeAddress.map((line, index) => <span className="block" key={`${line}-${index}`}>{line}</span>)}</address>{settings.contactPhone && <a className="contact-detail" href={`tel:${settings.contactPhone.replace(/[^+\d]/g, "")}`}>{settings.contactPhone}</a>}{settings.contactEmail && <a className="contact-detail" href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>}{settings.whatsapp && <a className="contact-detail" href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">Message us on WhatsApp</a>}{settings.officeMapUrl && <a className="contact-detail" href={settings.officeMapUrl} target="_blank" rel="noreferrer">Open office directions</a>}</div><div className="contact-form-panel"><SectionLabel>Enquiry form</SectionLabel><h2 className="font-serif text-3xl text-foreground">How can we help?</h2><p className="mt-2 text-sm text-muted-foreground">Your details are used only to respond to this enquiry.</p><div className="mt-6"><EnquiryForm projects={projects.map(({ slug, name }) => ({ slug, name }))} /></div></div></section>
    <PublicFooter /></main>;
}
