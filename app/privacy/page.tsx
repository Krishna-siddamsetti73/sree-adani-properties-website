import { PublicFooter, PublicNavbar } from "@/components/public-shell";
import { PageHero, SectionLabel } from "@/components/site";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Privacy | Sree Avani Properties", description: "How Sree Avani Properties handles information submitted through this website." };

export default async function PrivacyPage() {
  const settings = await getSiteSettings();
  return <main><PublicNavbar /><PageHero eyebrow="Website information" title={<>Privacy <em className="font-normal text-accent">notice.</em></>} intro="How information submitted through this website is handled." />
    <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20"><SectionLabel>Current practices</SectionLabel><div className="privacy-copy">
      <h2>Information you provide</h2><p>When you submit an enquiry, the form collects your name and mobile number, and may also collect an email address, project interest, enquiry type, preferred visit date, plot-size preference and message.</p>
      <h2>How enquiries are used</h2><p>The information is stored in the company&apos;s enquiry system so the team can review and respond to your request. Enquiry records are available only in the protected administration area.</p>
      <h2>Service providers</h2><p>The website uses MongoDB Atlas to store project and enquiry records, Cloudinary to store project media, and Vercel to host the website. Vercel Analytics may collect technical usage information in production.</p>
      <h2>Administrator access</h2><p>The administration area requires a password-protected account. Passwords are handled by Better Auth and are not stored in the website as plain text.</p>
      <h2>Contact</h2><p>For questions about an enquiry submitted through this website, contact {settings.brandName}{settings.contactEmail ? <> at <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></> : " through the Contact page."}{settings.contactPhone ? <> You can also call <a href={`tel:${settings.contactPhone.replace(/[^+\d]/g, "")}`}>{settings.contactPhone}</a>.</> : null}</p>
      <p className="privacy-review-note">This notice describes the website&apos;s current features and should be reviewed by the company before publication.</p>
    </div></article><PublicFooter /></main>;
}
