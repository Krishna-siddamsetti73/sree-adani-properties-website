import { cache } from "react";
import { getDatabase } from "@/lib/db";
import type { SiteSettings } from "@/lib/models";
import { officeAddress } from "@/lib/site-data";
import type { StoredMediaAsset } from "@/lib/media";

export const defaultSiteSettings: SiteSettings = {
  brandName: "Sree Avani Properties",
  tagline: "Real Estate · Projects",
  contactPhone: "",
  contactEmail: "",
  whatsapp: "",
  officeAddress,
  officeMapUrl: "",
  instagramUrl: "",
  facebookUrl: "",
  linkedinUrl: "",
  homeHeroImages: [],
  aboutIntroduction: "",
  aboutVision: "",
  aboutMission: "",
  leadershipName: "",
  leadershipTitle: "",
  leadershipMessage: "",
  leadershipBio: "",
  coreValues: [],
  homeStats: [],
};

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const db = await getDatabase();
  const settings = await db
    .collection<SiteSettings & { _id: string }>("siteSettings")
    .findOne({ _id: "primary" });
  const values = settings ? (({ _id, ...rest }) => rest)(settings) : {};
  const result = { ...defaultSiteSettings, ...values };
  if (Array.isArray(settings?.homeHeroImages)) return result;

  const legacyHeroImages = await db.collection<StoredMediaAsset>("media")
    .find({ resourceType: "image" }, { projection: { url: 1, publicId: 1, alt: 1, resourceType: 1, format: 1, bytes: 1 } })
    .sort({ createdAt: -1 })
    .limit(4)
    .toArray();
  result.homeHeroImages = legacyHeroImages.map((asset) => ({
    url: String(asset.url ?? ""),
    publicId: String(asset.publicId ?? ""),
    alt: String(asset.alt ?? ""),
    resourceType: "image" as const,
    format: String(asset.format ?? ""),
    ...(typeof asset.bytes === "number" ? { bytes: asset.bytes } : {}),
  })).filter((asset) => asset.url.startsWith("https://") && asset.publicId);
  return result;
});
