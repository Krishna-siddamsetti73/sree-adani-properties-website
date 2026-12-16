import { cache } from "react";
import { getDatabase } from "@/lib/db";
import type { SiteSettings } from "@/lib/models";
import { officeAddress } from "@/lib/site-data";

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
};

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const db = await getDatabase();
  const settings = await db
    .collection<SiteSettings & { _id: string }>("siteSettings")
    .findOne({ _id: "primary" });
  if (!settings) return defaultSiteSettings;
  const { _id, ...values } = settings;
  return { ...defaultSiteSettings, ...values };
});
