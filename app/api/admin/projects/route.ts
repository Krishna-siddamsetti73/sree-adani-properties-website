import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";
import { isSameOriginRequest } from "@/lib/security";
import { getDatabase } from "@/lib/db";
import { projectInputSchema } from "@/lib/models";
import { getAdminProjects } from "@/lib/projects";

export async function GET(request: Request) {
  if (!(await getAdminSession(request.headers))) {
    return NextResponse.json({ error: "Sign in as an administrator." }, { status: 401 });
  }
  return NextResponse.json({ projects: await getAdminProjects() });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
  if (!(await getAdminSession(request.headers))) {
    return NextResponse.json({ error: "Sign in as an administrator." }, { status: 401 });
  }

  let project: ReturnType<typeof projectInputSchema.parse>;
  try {
    project = projectInputSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Some project details are invalid." }, { status: 400 });
  }

  const db = await getDatabase();
  const collection = db.collection("projects");
  await collection.createIndex({ slug: 1 }, { unique: true });
  const now = new Date();
  try {
    const result = await collection.insertOne({ ...project, createdAt: now, updatedAt: now });
    revalidatePath("/", "layout");
    return NextResponse.json({ id: result.insertedId.toString() }, { status: 201 });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return NextResponse.json({ error: "That project URL is already in use." }, { status: 409 });
    }
    throw error;
  }
}
