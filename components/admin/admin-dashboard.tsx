"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Building2, ChevronDown, CircleUserRound, FileImage, Images, LayoutDashboard, LogOut, Mail, Settings2 } from "lucide-react";
import type { Project } from "@/lib/models";
import type { ProjectAsset, SiteSettings } from "@/lib/models";
import { LeadManager } from "@/components/admin/lead-manager";
import { MediaLibrary } from "@/components/admin/media-library";
import { ProjectManager } from "@/components/admin/project-manager";
import { SettingsManager } from "@/components/admin/settings-manager";
import { SiteContentManager } from "@/components/admin/site-content-manager";
import { logoUrl } from "@/lib/site-data";

type Lead = {
  id: string; name: string; phone: string; email?: string; projectName?: string; projectSlug?: string;
  enquiryType: string; plotSize?: string; preferredVisitDate?: string; message?: string;
  status: "new" | "contacted" | "interested" | "site-visit-scheduled" | "converted" | "not-interested";
  followUpNote?: string; siteVisitDate?: string; createdAt: string;
};
type MediaItem = ProjectAsset & { id: string; createdAt: string };
type Section = "overview" | "projects" | "leads" | "media" | "site-content" | "settings" | "profile";

const navigation: { id: Section; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: Building2 },
  { id: "leads", label: "Enquiries", icon: Mail },
  { id: "media", label: "Media library", icon: FileImage },
  { id: "site-content", label: "Site content", icon: Images },
  { id: "settings", label: "Website settings", icon: Settings2 },
  { id: "profile", label: "Admin profile", icon: CircleUserRound },
];

export function AdminDashboard({
  projects,
  leads,
  media,
  settings,
  user,
  totalLeads,
  newLeadCount,
}: {
  projects: Project[];
  leads: Lead[];
  media: MediaItem[];
  settings: SiteSettings;
  user: { name: string; email: string };
  totalLeads: number;
  newLeadCount: number;
}) {
  const [section, setSection] = useState<Section>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutMessage, setLogoutMessage] = useState("");
  const published = projects.filter((project) => project.status === "published").length;
  const drafts = projects.length - published;
  const upcoming = projects.filter((project) => project.status === "published" && project.developmentStatus === "upcoming").length;
  const newLeads = newLeadCount;

  async function logout() {
    setLogoutMessage("");
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
      window.location.assign("/admin/login");
    } catch {
      setLogoutMessage("Sign out could not be completed. Please try again.");
    }
  }

  return <main className="admin-app">
    <aside className={`admin-sidebar ${mobileOpen ? "is-open" : ""}`}>
      <div className="admin-brand"><span className="admin-brand-logo"><Image src={logoUrl} alt="" width={52} height={52} unoptimized /></span><div><strong>Sree Avani</strong><small>Properties admin</small></div></div>
      <p className="admin-nav-label">Workspace</p>
      <nav aria-label="Admin sections" className="admin-navigation">{navigation.map(({ id, label, icon: Icon }) => <button type="button" key={id} className={`admin-nav-item ${section === id ? "is-active" : ""}`} aria-current={section === id ? "page" : undefined} onClick={() => { setSection(id); setMobileOpen(false); }}><Icon aria-hidden="true" />{label}{id === "leads" && newLeads > 0 && <span className="admin-nav-count">{newLeads}</span>}</button>)}</nav>
      <div className="admin-sidebar-bottom"><Link href="/" target="_blank" className="admin-nav-item">View website <ArrowUpRight aria-hidden="true" /></Link><button type="button" className="admin-nav-item" onClick={logout}><LogOut aria-hidden="true" />Sign out</button><p role="status" className="admin-form-message">{logoutMessage}</p></div>
    </aside>

    <div className="admin-main"><header className="admin-topbar"><button type="button" className="admin-mobile-toggle" onClick={() => setMobileOpen((value) => !value)} aria-expanded={mobileOpen} aria-label="Toggle admin menu"><ChevronDown aria-hidden="true" /></button><div><p className="admin-kicker font-mono">{navigation.find((item) => item.id === section)?.label}</p><h1>{section === "overview" ? "Overview" : section === "profile" ? "Administrator" : navigation.find((item) => item.id === section)?.label}</h1></div><div className="admin-topbar-user"><span className="admin-user-avatar">{user.name.slice(0, 1).toUpperCase()}</span><span><strong>{user.name}</strong><small>{user.email}</small></span></div></header>
      <div className="admin-content">
        {section === "overview" && <section><div className="admin-welcome"><div><p className="admin-kicker font-mono">Sree Avani Properties</p><h2 className="font-serif text-4xl sm:text-5xl">Welcome, {user.name.split(" ")[0]}.</h2><p className="mt-2 text-sm text-muted-foreground">A clear view of your portfolio and incoming enquiries.</p></div><button type="button" className="admin-button admin-button-primary" onClick={() => setSection("projects")}><Building2 aria-hidden="true" /> Manage projects</button></div>
          <div className="admin-stat-grid"><Stat label="Total projects" value={projects.length} note="All records" /><Stat label="Published" value={published} note="Visible to visitors" /><Stat label="Drafts" value={drafts} note="Private records" /><Stat label="Upcoming" value={upcoming} note="Published projects" /><Stat label="Total enquiries" value={totalLeads} note="Captured from the site" /><Stat label="New enquiries" value={newLeads} note="Latest 500 shown in inbox" /></div>
          <div className="admin-overview-panels"><div className="admin-overview-panel"><div className="flex items-center justify-between gap-4"><div><p className="admin-kicker font-mono">Portfolio</p><h3>Recently updated projects</h3></div><button type="button" className="text-link" onClick={() => setSection("projects")}>Open projects <ArrowUpRight aria-hidden="true" /></button></div><div className="overview-project-list">{projects.slice(0, 5).map((project) => <button type="button" key={project.id} onClick={() => setSection("projects")}><span><strong>{project.name}</strong><small>{project.location || project.category || "Project"}</small></span><span className={`project-status status-${project.status}`}>{project.status}</span></button>)}{!projects.length && <p className="mt-4 text-sm text-muted-foreground">Create the first project to begin your portfolio.</p>}</div></div>
            <div className="admin-overview-panel"><div className="flex items-center justify-between gap-4"><div><p className="admin-kicker font-mono">Inbox</p><h3>Recent enquiries</h3></div><button type="button" className="text-link" onClick={() => setSection("leads")}>Open inbox <ArrowUpRight aria-hidden="true" /></button></div><div className="overview-project-list">{leads.slice(0, 5).map((lead) => <button type="button" key={lead.id} onClick={() => setSection("leads")}><span><strong>{lead.name}</strong><small>{lead.projectName || "General enquiry"}</small></span><span className={`lead-status status-${lead.status}`}>{lead.status.replaceAll("-", " ")}</span></button>)}{!leads.length && <p className="mt-4 text-sm text-muted-foreground">New website enquiries will appear here.</p>}</div></div></div>
        </section>}
        {section === "projects" && <ProjectManager initialProjects={projects} />}
        {section === "leads" && <LeadManager initialLeads={leads} />}
        {section === "media" && <MediaLibrary initialMedia={media} />}
        {section === "site-content" && <SiteContentManager initialSettings={settings} media={media} onOpenMedia={() => setSection("media")} />}
        {section === "settings" && <SettingsManager initialSettings={settings} />}
        {section === "profile" && <section><div className="admin-section-heading"><div><p className="admin-kicker font-mono">Account access</p><h2>Admin profile</h2></div></div><div className="profile-panel"><span className="admin-user-avatar admin-user-avatar-large">{user.name.slice(0, 1).toUpperCase()}</span><div><h3>{user.name}</h3><p>{user.email}</p><p className="mt-4 text-sm text-muted-foreground">This panel displays your verified server-side administrator identity. Profile editing and password changes are not enabled here.</p></div><button type="button" className="admin-button admin-button-secondary" onClick={logout}><LogOut aria-hidden="true" /> Sign out</button></div></section>}
      </div>
    </div>
  </main>;
}

function Stat({ label, value, note }: { label: string; value: number; note: string }) {
  return <article className="admin-stat"><p>{label}</p><strong>{value}</strong><span>{note}</span></article>;
}
