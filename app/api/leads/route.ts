import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDatabase } from "@/lib/db";
import { leadInputSchema } from "@/lib/models";
import { isSameOriginRequest } from "@/lib/security";

const requestsPerWindow = 5;
const windowMs = 60 * 60 * 1000;
type LeadRateLimitDocument = { _id: string; count: number; expiresAt: Date };

function getRequestKey(request: Request, window: number) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "unknown";
  return createHash("sha256").update(`${forwardedFor}:${window}`).digest("hex");
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
  let input: z.infer<typeof leadInputSchema>;
  try {
    input = leadInputSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Check your details and try again." }, { status: 400 });
  }

  if (input.website) return NextResponse.json({ received: true }, { status: 201 });
  if (input.preferredVisitDate) {
    const visitDate = new Date(`${input.preferredVisitDate}T00:00:00Z`);
    const today = new Date().toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.preferredVisitDate)
      || Number.isNaN(visitDate.getTime())
      || visitDate.toISOString().slice(0, 10) !== input.preferredVisitDate
      || input.preferredVisitDate < today) {
      return NextResponse.json({ error: "Choose a valid future visit date." }, { status: 400 });
    }
  }

  const db = await getDatabase();
  const window = Math.floor(Date.now() / windowMs);
  const limits = db.collection<LeadRateLimitDocument>("leadRateLimits");
  await limits.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

  try {
    const rateLimit = await limits.findOneAndUpdate(
      { _id: getRequestKey(request, window) },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date((window + 1) * windowMs) },
      },
      { upsert: true, returnDocument: "after" },
    );
    if ((rateLimit?.count ?? requestsPerWindow + 1) > requestsPerWindow) {
      return NextResponse.json({ error: "Please wait before sending another enquiry." }, { status: 429 });
    }
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return NextResponse.json({ error: "Please wait before sending another enquiry." }, { status: 429 });
    }
    throw error;
  }

  let projectName = "General enquiry";
  if (input.projectSlug) {
    const project = await db.collection("projects").findOne(
      { slug: input.projectSlug, status: "published" },
      { projection: { name: 1 } },
    );
    if (!project) return NextResponse.json({ error: "That project is not available." }, { status: 400 });
    projectName = String(project.name);
  }

  const { website: _website, ...lead } = input;
  await db.collection("leads").insertOne({
    ...lead,
    projectName,
    status: "new",
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  return NextResponse.json({ received: true }, { status: 201 });
}
