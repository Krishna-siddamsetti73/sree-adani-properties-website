import type { MetadataRoute } from "next";
import { getDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

function siteOrigin() {
  const configured = process.env.BETTER_AUTH_URL
    ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : null)
    ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  return configured.replace(/\/$/, "");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  const db = await getDatabase();
  const projects = await db.collection<{ slug: string; updatedAt?: Date }>("projects")
    .find({ status: "published" }, { projection: { slug: 1, updatedAt: 1 } })
    .toArray();
  const staticRoutes = ["", "/about", "/projects", "/gallery", "/location", "/contact", "/privacy"];
  return [
    ...staticRoutes.map((path) => ({ url: `${origin}${path}`, changeFrequency: "monthly" as const })),
    ...projects.map((project) => ({ url: `${origin}/projects/${project.slug}`, lastModified: project.updatedAt ?? new Date(), changeFrequency: "weekly" as const })),
  ];
}
