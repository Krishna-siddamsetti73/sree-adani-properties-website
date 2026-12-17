import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";
import { isSameOriginRequest } from "@/lib/security";
import { getDatabase } from "@/lib/db";
import { siteSettingsSchema } from "@/lib/models";

export async function GET(request: Request) {
  if (!(await getAdminSession(request.headers))) {
    return NextResponse.json({ error: "Sign in as an administrator." }, { status: 401 });
  }
  const db = await getDatabase();
  const settings = await db.collection<{ _id: string } & Record<string, unknown>>("siteSettings").findOne({ _id: "primary" });
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
  if (!(await getAdminSession(request.headers))) {
    return NextResponse.json({ error: "Sign in as an administrator." }, { status: 401 });
  }
  let settings: ReturnType<typeof siteSettingsSchema.parse>;
  try {
    settings = siteSettingsSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Some website settings are invalid." }, { status: 400 });
  }
  const db = await getDatabase();
  const selectedAssets = [
    settings.homeHeroVideo,
    ...settings.homeHeroImages.filter((asset) => asset !== null),
    settings.homeStoryImage,
    settings.aboutHeroImage,
    settings.aboutStoryImage,
    settings.leadershipPortrait,
  ].filter((asset): asset is NonNullable<typeof asset> => Boolean(asset));
  const publicIds = [...new Set(selectedAssets.map((asset) => asset.publicId).filter((id): id is string => Boolean(id)))];
  if (selectedAssets.some((asset) => !asset.publicId)) {
    return NextResponse.json({ error: "Select media from the verified media library." }, { status: 400 });
  }
  if (publicIds.length) {
    const storedAssets = await db.collection("media").find({ publicId: { $in: publicIds } }).toArray();
    const storedById = new Map(storedAssets.map((asset) => [String(asset.publicId), asset]));
    const mediaIsValid = selectedAssets.every((asset) => {
      const stored = storedById.get(asset.publicId!);
      return stored && stored.url === asset.url && stored.resourceType === asset.resourceType;
    });
    if (!mediaIsValid) return NextResponse.json({ error: "Selected media could not be verified." }, { status: 400 });
  }
  await db.collection<{ _id: string } & Record<string, unknown>>("siteSettings").updateOne(
    { _id: "primary" },
    { $set: { ...settings, updatedAt: new Date() } },
    { upsert: true },
  );
  revalidatePath("/", "layout");
  return NextResponse.json({ settings });
}
