import { ObjectId } from "mongodb";
import { z } from "zod";

const httpsUrl = (max: number) =>
  z.string().trim().url().max(max).refine((value) => value.startsWith("https://"), "URLs must use HTTPS.").or(z.literal("")).default("");

const assetSchema = z.object({
  url: z.string().url().refine((value) => value.startsWith("https://"), "Asset URLs must use HTTPS."),
  publicId: z.string().max(240).optional(),
  alt: z.string().trim().max(160).default(""),
  resourceType: z.enum(["image", "raw", "video"]).default("image"),
  format: z.string().max(20).default(""),
  bytes: z.number().int().nonnegative().optional(),
});

export type ProjectAsset = z.infer<typeof assetSchema>;
const imageSchema = assetSchema.refine((asset) => asset.resourceType === "image", "Gallery items must be images.");

const optionalText = (max: number) => z.string().trim().max(max).default("");
const stringList = (maxItems: number, maxLength = 100) =>
  z.array(z.string().trim().min(1).max(maxLength)).max(maxItems).default([]);

export const projectInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  status: z.enum(["draft", "published"]),
  developmentStatus: z.enum(["upcoming", "ongoing", "completed"]).default("upcoming"),
  featured: z.boolean().default(false),
  projectNumber: optionalText(40),
  category: optionalText(80),
  location: optionalText(160),
  address: optionalText(300),
  type: optionalText(80),
  description: z.string().trim().min(10).max(4000),
  overview: optionalText(6000),
  price: optionalText(120),
  priceLabel: optionalText(120),
  projectArea: optionalText(120),
  coverImage: imageSchema.optional(),
  gallery: z.array(imageSchema).max(30).default([]),
  highlights: stringList(20, 160),
  amenities: stringList(30, 160),
  specifications: stringList(30, 200),
  locationHighlights: stringList(20, 200),
  locationDetails: stringList(20, 200),
  configurations: stringList(20, 100),
  plotSizes: stringList(20, 80),
  floorPlans: z.array(assetSchema).max(20).default([]),
  masterPlan: assetSchema.optional(),
  brochure: assetSchema.optional(),
  priceNote: optionalText(300),
  mapUrl: httpsUrl(1200),
  videoUrl: httpsUrl(1200),
  reraNumber: optionalText(100),
  seoTitle: optionalText(120),
  seoDescription: optionalText(300),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;
export type ProjectRecord = ProjectInput & {
  _id: ObjectId;
  createdAt: Date;
  updatedAt: Date;
};
export type Project = ProjectInput & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

const videoAssetSchema = assetSchema.refine((asset) => asset.resourceType === "video", "Hero media must be a video.");
const homeStatSchema = z.object({
  label: z.string().trim().min(1).max(80),
  value: z.number().int().min(0).max(10000000),
  suffix: z.string().trim().max(20).default(""),
});

export const siteSettingsSchema = z.object({
  brandName: z.string().trim().min(2).max(100),
  tagline: z.string().trim().max(180).default(""),
  contactPhone: z.string().trim().max(40).default(""),
  contactEmail: z.union([z.literal(""), z.string().trim().email().max(254)]).default(""),
  whatsapp: z.string().trim().max(40).default(""),
  officeAddress: stringList(10, 160),
  officeMapUrl: httpsUrl(1200),
  instagramUrl: httpsUrl(500),
  facebookUrl: httpsUrl(500),
  linkedinUrl: httpsUrl(500),
  homeHeroVideo: videoAssetSchema.optional(),
  homeHeroImages: z.array(imageSchema.nullable()).max(4).default([]),
  homeStoryImage: imageSchema.optional(),
  aboutHeroImage: imageSchema.optional(),
  aboutStoryImage: imageSchema.optional(),
  leadershipPortrait: imageSchema.optional(),
  aboutIntroduction: optionalText(3000),
  aboutVision: optionalText(1200),
  aboutMission: optionalText(1200),
  leadershipName: optionalText(100),
  leadershipTitle: optionalText(100),
  leadershipMessage: optionalText(2000),
  leadershipBio: optionalText(3000),
  coreValues: stringList(8, 120),
  homeStats: z.array(homeStatSchema).max(4).default([]),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;

export const leadInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(30).regex(/^[+()\-\s\d]+$/),
  email: z.union([z.literal(""), z.string().trim().email().max(254)]).default(""),
  projectSlug: z.string().trim().max(80).default(""),
  enquiryType: z.enum(["project", "pricing", "site-visit", "other"]),
  plotSize: z.string().trim().max(80).default(""),
  preferredVisitDate: z.string().max(10).default(""),
  message: z.string().trim().max(2000).default(""),
  consent: z.literal(true),
  website: z.string().max(200).default(""),
});

export const leadStatusSchema = z.enum([
  "new",
  "contacted",
  "interested",
  "site-visit-scheduled",
  "converted",
  "not-interested",
]);

export type LeadInput = z.infer<typeof leadInputSchema>;
