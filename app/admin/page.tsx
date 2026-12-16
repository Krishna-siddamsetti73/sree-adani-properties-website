import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import type { ProjectAsset } from "@/lib/models";

type LeadRecord = {
  _id: ObjectId;
  name: string;
  phone: string;
  email?: string;
  projectName?: string;
  projectSlug?: string;
  enquiryType: string;
  plotSize?: string;
  preferredVisitDate?: string;
  message?: string;
  status: "new" | "contacted" | "interested" | "site-visit-scheduled" | "converted" | "not-interested";
  followUpNote?: string;
  siteVisitDate?: string;
  createdAt: Date;
};

type MediaRecord = ProjectAsset & { _id: ObjectId; createdAt: Date };
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { getAdminSession } from "@/lib/admin";
import { getDatabase } from "@/lib/db";
import { getAdminProjects } from "@/lib/projects";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin dashboard | Sree Avani Properties", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const db = await getDatabase();
  const [projects, settings, leadCount, newLeadCount, leadRecords, mediaRecords] = await Promise.all([
    getAdminProjects(),
    getSiteSettings(),
    db.collection("leads").countDocuments({}),
    db.collection("leads").countDocuments({ status: "new" }),
    db.collection<LeadRecord>("leads").find({}).sort({ createdAt: -1 }).limit(500).toArray(),
    db.collection<MediaRecord>("media").find({}).sort({ createdAt: -1 }).limit(300).toArray(),
  ]);
  const leads = leadRecords.map(({ _id, createdAt, ...lead }) => ({
    ...lead,
    id: _id.toString(),
    createdAt: new Date(createdAt as Date).toISOString(),
  }));
  const media = mediaRecords.map(({ _id, createdAt, ...asset }) => ({
    ...asset,
    id: _id.toString(),
    createdAt: new Date(createdAt as Date).toISOString(),
  }));

  return <AdminDashboard projects={projects} leads={leads} media={media} settings={settings} user={{ name: session.user.name, email: session.user.email }} totalLeads={leadCount} newLeadCount={newLeadCount} />;
}
