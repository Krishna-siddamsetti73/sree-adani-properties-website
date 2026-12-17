import { cache } from "react";
import { getDatabase } from "@/lib/db";

export type StoredMediaAsset = {
  url: string;
  publicId: string;
  alt: string;
  resourceType: "image" | "raw";
  format: string;
  bytes: number;
  createdAt: Date;
};

export type HomeHeroImage = { url: string; alt: string };

export const getHomeHeroImages = cache(async (): Promise<HomeHeroImage[]> => {
  const db = await getDatabase();
  const records = await db.collection<Pick<StoredMediaAsset, "url" | "alt" | "resourceType" | "createdAt">>("media")
    .find({ resourceType: "image" }, { projection: { url: 1, alt: 1, createdAt: 1 } })
    .sort({ createdAt: -1 })
    .limit(30)
    .toArray();
  return records.flatMap((asset) => asset.url ? [{ url: asset.url, alt: asset.alt || "Sree Avani Properties development" }] : []);
});
