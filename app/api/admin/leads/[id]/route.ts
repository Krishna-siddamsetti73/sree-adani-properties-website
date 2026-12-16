import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin";
import { getDatabase } from "@/lib/db";
import { leadStatusSchema } from "@/lib/models";
import { isSameOriginRequest } from "@/lib/security";

const statusSchema = z.object({
  status: leadStatusSchema,
  followUpNote: z.string().trim().max(2000).default(""),
  siteVisitDate: z.string().max(10).default(""),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
  if (!(await getAdminSession(request.headers))) {
    return NextResponse.json({ error: "Sign in as an administrator." }, { status: 401 });
  }
  const { id } = await context.params;
  if (!ObjectId.isValid(id)) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  let body: z.infer<typeof statusSchema>;
  try {
    body = statusSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Choose a valid lead status." }, { status: 400 });
  }
  if (body.siteVisitDate) {
    const visitDate = new Date(`${body.siteVisitDate}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.siteVisitDate)
      || Number.isNaN(visitDate.getTime())
      || visitDate.toISOString().slice(0, 10) !== body.siteVisitDate) {
      return NextResponse.json({ error: "Choose a valid site visit date." }, { status: 400 });
    }
  }
  const db = await getDatabase();
  const result = await db.collection("leads").updateOne(
    { _id: new ObjectId(id) },
    { $set: { status: body.status, followUpNote: body.followUpNote, siteVisitDate: body.siteVisitDate, updatedAt: new Date() } },
  );
  if (!result.matchedCount) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  return NextResponse.json({ updated: true });
}
