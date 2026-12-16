import { Footer, Navbar } from "@/components/site";
import { getProjectNavItems } from "@/lib/projects";
import { getSiteSettings } from "@/lib/site-settings";

export async function PublicNavbar() {
  const [projects, settings] = await Promise.all([getProjectNavItems(), getSiteSettings()]);
  return <Navbar projects={projects} settings={settings} />;
}

export async function PublicFooter() {
  const [projects, settings] = await Promise.all([getProjectNavItems(), getSiteSettings()]);
  return <Footer projects={projects} settings={settings} />;
}
