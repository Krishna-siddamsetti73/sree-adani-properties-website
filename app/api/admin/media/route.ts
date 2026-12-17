import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin";
import { cloudinary } from "@/lib/cloudinary";
import { getDatabase } from "@/lib/db";
import { isSameOriginRequest } from "@/lib/security";

const maxImageOrPdfBytes = 8 * 1024 * 1024;
const maxVideoBytes = 50 * 1024 * 1024;
const assetRegistrationSchema = z.object({
  publicId: z.string().min(1).max(240),
  resourceType: z.enum(["image", "raw", "video"]),
  alt: z.string().trim().max(160).default(""),
});
const registrationSchema = z.object({ assets: z.array(assetRegistrationSchema).min(1).max(5) });

export async function GET(request: Request) {
  if (!(await getAdminSession(request.headers))) {
    return NextResponse.json({ error: "Sign in as an administrator." }, { status: 401 });
  }
  const db = await getDatabase();
  const records = await db.collection("media").find({}).sort({ createdAt: -1 }).limit(300).toArray();
  const media = records.map(({ _id, ...asset }) => ({ ...asset, id: _id.toString() }));
  return NextResponse.json({ media });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
  if (!(await getAdminSession(request.headers))) {
    return NextResponse.json({ error: "Sign in as an administrator." }, { status: 401 });
  }

  let body: z.infer<typeof registrationSchema>;
  try {
    body = registrationSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Uploaded media could not be verified." }, { status: 400 });
  }
  if (new Set(body.assets.map((asset) => asset.publicId)).size !== body.assets.length
    || body.assets.some((asset) => !asset.publicId.startsWith("sree-avani/projects/"))) {
    return NextResponse.json({ error: "Uploaded media could not be verified." }, { status: 400 });
  }

  try {
    const records = await Promise.all(body.assets.map(async (asset) => {
      const resource = await cloudinary.api.resource(asset.publicId, { resource_type: asset.resourceType });
      const allowedFormat = asset.resourceType === "raw"
        ? resource.format === "pdf"
        : asset.resourceType === "video"
          ? resource.format === "mp4"
          : ["jpg", "png", "webp"].includes(resource.format);
      const maximumBytes = asset.resourceType === "video" ? maxVideoBytes : maxImageOrPdfBytes;
      if (!resource.secure_url?.startsWith("https://") || resource.resource_type !== asset.resourceType
        || !allowedFormat || resource.bytes < 1 || resource.bytes > maximumBytes) {
        throw new Error("Cloudinary resource did not satisfy the upload policy.");
      }
      return {
        url: resource.secure_url,
        publicId: resource.public_id,
        alt: asset.alt || resource.public_id.split("/").at(-1) || "Project media",
        resourceType: asset.resourceType,
        format: resource.format,
        bytes: resource.bytes,
        createdAt: new Date(),
      };
    }));

    const collection = (await getDatabase()).collection("media");
    await collection.createIndex({ publicId: 1 }, { unique: true });
    for (const record of records) {
      await collection.updateOne({ publicId: record.publicId }, { $setOnInsert: record }, { upsert: true });
    }
    const stored = await collection.find({ publicId: { $in: records.map((record) => record.publicId) } }).toArray();
    const storedByPublicId = new Map(stored.map((asset) => [String(asset.publicId), asset]));
    const media = records.flatMap((record) => {
      const storedAsset = storedByPublicId.get(record.publicId);
      if (!storedAsset) return [];
      const { _id, ...asset } = storedAsset;
      return [{ ...asset, id: _id.toString() }];
    });
    return NextResponse.json({ media }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Uploaded media could not be verified." }, { status: 502 });
  }
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
  if (!(await getAdminSession(request.headers))) {
    return NextResponse.json({ error: "Sign in as an administrator." }, { status: 401 });
  }
  let body: { publicId?: unknown; resourceType?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid media identifier." }, { status: 400 });
  }
  const publicIdPrefix = "sree-avani/projects/";
  const publicIdSuffix = typeof body.publicId === "string" ? body.publicId.slice(publicIdPrefix.length) : "";
  if (typeof body.publicId !== "string" || !body.publicId.startsWith(publicIdPrefix) || !/^[a-f0-9-]{36}$/.test(publicIdSuffix)) {
    return NextResponse.json({ error: "Invalid media identifier." }, { status: 400 });
  }
  const publicId = body.publicId;

  const db = await getDatabase();
  const asset = await db.collection("media").findOne({ publicId });
  const resourceType = asset?.resourceType === "raw" || body.resourceType === "raw"
    ? "raw"
    : asset?.resourceType === "video" || body.resourceType === "video"
      ? "video"
      : "image";
  if (!asset && !["image", "raw", "video"].includes(String(body.resourceType))) {
    return NextResponse.json({ error: "Media item not found." }, { status: 404 });
  }
  const referenced = await db.collection("projects").findOne({
    $or: [
      { "coverImage.publicId": publicId },
      { "gallery.publicId": publicId },
      { "brochure.publicId": publicId },
      { "masterPlan.publicId": publicId },
      { "floorPlans.publicId": publicId },
    ],
  }, { projection: { _id: 1 } });
  const siteContentReference = await db.collection("siteSettings").findOne({
    $or: [
      { "homeHeroVideo.publicId": publicId },
      { "homeHeroImages.publicId": publicId },
      { "homeStoryImage.publicId": publicId },
      { "aboutHeroImage.publicId": publicId },
      { "aboutStoryImage.publicId": publicId },
      { "leadershipPortrait.publicId": publicId },
    ],
  }, { projection: { _id: 1 } });
  if (referenced || siteContentReference) return NextResponse.json({ error: "Remove this file from its website section or project before deleting it." }, { status: 409 });

  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
    invalidate: true,
  });
  if (result.result !== "ok" && result.result !== "not found") {
    return NextResponse.json({ error: "Cloudinary could not delete this file." }, { status: 502 });
  }
  if (asset) await db.collection("media").deleteOne({ _id: asset._id as ObjectId });
  return NextResponse.json({ deleted: true });
}
