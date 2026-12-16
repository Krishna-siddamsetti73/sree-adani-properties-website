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
  await db.collection<{ _id: string } & Record<string, unknown>>("siteSettings").updateOne(
    { _id: "primary" },
    { $set: { ...settings, updatedAt: new Date() } },
    { upsert: true },
  );
  revalidatePath("/", "layout");
  return NextResponse.json({ settings });
}
