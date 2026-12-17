import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";
import { cloudinary } from "@/lib/cloudinary";
import { isSameOriginRequest } from "@/lib/security";
import { getDatabase } from "@/lib/db";
import { projectInputSchema } from "@/lib/models";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
  if (!(await getAdminSession(request.headers))) {
    return NextResponse.json({ error: "Sign in as an administrator." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  let project: ReturnType<typeof projectInputSchema.parse>;
  try {
    project = projectInputSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Some project details are invalid." }, { status: 400 });
  }

  const db = await getDatabase();
  const collection = db.collection("projects");
  try {
    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...project, updatedAt: new Date() } },
    );
    if (!result.matchedCount) return NextResponse.json({ error: "Project not found." }, { status: 404 });
    revalidatePath("/", "layout");
    revalidatePath(`/projects/${project.slug}`);
    return NextResponse.json({ updated: true });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return NextResponse.json({ error: "That project URL is already in use." }, { status: 409 });
    }
    throw error;
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
  if (!(await getAdminSession(request.headers))) {
    return NextResponse.json({ error: "Sign in as an administrator." }, { status: 401 });
  }
  const { id } = await context.params;
  if (!ObjectId.isValid(id)) return NextResponse.json({ error: "Project not found." }, { status: 404 });
  const db = await getDatabase();
  const collection = db.collection("projects");
  const project = await collection.findOne({ _id: new ObjectId(id) });
  if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  const assets = [
    ...(project.coverImage ? [project.coverImage] : []),
    ...(Array.isArray(project.gallery) ? project.gallery : []),
    ...(Array.isArray(project.floorPlans) ? project.floorPlans : []),
    ...(project.masterPlan ? [project.masterPlan] : []),
    ...(project.brochure ? [project.brochure] : []),
  ].filter((asset): asset is { publicId: string; resourceType?: string } => typeof asset?.publicId === "string");

  await collection.deleteOne({ _id: new ObjectId(id) });
  revalidatePath("/", "layout");
  revalidatePath(`/projects/${project.slug}`);

  let mediaCleanupPending = false;
  for (const asset of assets) {
    const referenced = await collection.findOne({
      $or: [
        { "coverImage.publicId": asset.publicId },
        { "gallery.publicId": asset.publicId },
        { "brochure.publicId": asset.publicId },
        { "masterPlan.publicId": asset.publicId },
        { "floorPlans.publicId": asset.publicId },
      ],
    }, { projection: { _id: 1 } });
    if (referenced) continue;

    const mediaRecord = await db.collection("media").findOne({ publicId: asset.publicId });
    if (!mediaRecord) continue;
    try {
      const result = await cloudinary.uploader.destroy(asset.publicId, {
        resource_type: asset.resourceType === "raw" ? "raw" : asset.resourceType === "video" ? "video" : "image",
        invalidate: true,
      });
      if (result.result === "ok" || result.result === "not found") {
        await db.collection("media").deleteOne({ _id: mediaRecord._id });
      } else {
        mediaCleanupPending = true;
      }
    } catch {
      mediaCleanupPending = true;
    }
  }

  return NextResponse.json({ deleted: true, mediaCleanupPending });
}
