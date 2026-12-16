import { cache } from "react";
import { getDatabase } from "@/lib/db";
import type { Project, ProjectRecord } from "@/lib/models";

const projectCollection = "projects";

function serializeProject(record: ProjectRecord): Project {
  const { _id, createdAt, updatedAt, ...project } = record;
  const created = createdAt instanceof Date ? createdAt : new Date(String(createdAt));
  const updated = updatedAt instanceof Date ? updatedAt : new Date(String(updatedAt));
  return {
    ...project,
    name: project.name ?? "",
    slug: project.slug ?? "",
    status: project.status ?? "draft",
    developmentStatus: project.developmentStatus ?? "upcoming",
    featured: project.featured ?? false,
    projectNumber: project.projectNumber ?? "",
    category: project.category ?? "",
    location: project.location ?? "",
    address: project.address ?? "",
    type: project.type ?? "",
    description: project.description ?? "",
    overview: project.overview ?? "",
    price: project.price ?? "",
    priceLabel: project.priceLabel ?? "",
    projectArea: project.projectArea ?? "",
    gallery: project.gallery ?? [],
    highlights: project.highlights ?? [],
    amenities: project.amenities ?? [],
    specifications: project.specifications ?? [],
    locationHighlights: project.locationHighlights ?? [],
    locationDetails: project.locationDetails ?? [],
    configurations: project.configurations ?? [],
    plotSizes: project.plotSizes ?? [],
    floorPlans: project.floorPlans ?? [],
    priceNote: project.priceNote ?? "",
    mapUrl: project.mapUrl ?? "",
    videoUrl: project.videoUrl ?? "",
    reraNumber: project.reraNumber ?? "",
    seoTitle: project.seoTitle ?? "",
    seoDescription: project.seoDescription ?? "",
    id: _id.toString(),
    createdAt: created.toISOString(),
    updatedAt: updated.toISOString(),
  };
}

export type ProjectNavItem = Pick<Project, "id" | "slug" | "name" | "location" | "category">;

export const getProjectNavItems = cache(async (): Promise<ProjectNavItem[]> => {
  const db = await getDatabase();
  const records = await db
    .collection<ProjectRecord>(projectCollection)
    .find({ status: "published" }, { projection: { slug: 1, name: 1, location: 1, category: 1 } })
    .sort({ featured: -1, createdAt: -1 })
    .limit(100)
    .toArray();
  return records.map(({ _id, slug, name, location, category }) => ({
    id: _id.toString(), slug, name, location, category,
  }));
});

export const getPublishedProjects = cache(async (): Promise<Project[]> => {
  const db = await getDatabase();
  const records = await db
    .collection<ProjectRecord>(projectCollection)
    .find({ status: "published" })
    .sort({ featured: -1, createdAt: -1 })
    .limit(100)
    .toArray();
  return records.map(serializeProject);
});

export async function getPublishedProjectPage(filters: {
  query?: string;
  developmentStatus?: string;
  category?: string;
  page?: number;
}) {
  const db = await getDatabase();
  const pageSize = 12;
  const page = Math.max(1, Math.floor(filters.page ?? 1));
  const query = filters.query?.trim().slice(0, 60) ?? "";
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const filter: Record<string, unknown> = { status: "published" };
  if (["upcoming", "ongoing", "completed"].includes(filters.developmentStatus ?? "")) {
    filter.developmentStatus = filters.developmentStatus;
  }
  if (filters.category?.trim()) filter.category = filters.category.trim().slice(0, 80);
  if (escapedQuery) {
    filter.$or = [
      { name: { $regex: escapedQuery, $options: "i" } },
      { location: { $regex: escapedQuery, $options: "i" } },
      { description: { $regex: escapedQuery, $options: "i" } },
    ];
  }
  const collection = db.collection<ProjectRecord>(projectCollection);
  const [records, total, categories] = await Promise.all([
    collection.find(filter).sort({ featured: -1, createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).toArray(),
    collection.countDocuments(filter),
    collection.distinct("category", { status: "published", category: { $type: "string", $nin: [""] } }),
  ]);
  return {
    projects: records.map(serializeProject),
    total,
    page,
    pageSize,
    categories: categories.filter((value): value is string => typeof value === "string").sort(),
  };
}

export async function getAdminProjects(): Promise<Project[]> {
  const db = await getDatabase();
  const records = await db
    .collection<ProjectRecord>(projectCollection)
    .find({})
    .sort({ updatedAt: -1 })
    .toArray();
  return records.map(serializeProject);
}

export async function getProjectBySlug(slug: string, includeDrafts = false) {
  const db = await getDatabase();
  const record = await db.collection<ProjectRecord>(projectCollection).findOne({
    slug,
    ...(includeDrafts ? {} : { status: "published" }),
  });
  return record ? serializeProject(record) : null;
}
