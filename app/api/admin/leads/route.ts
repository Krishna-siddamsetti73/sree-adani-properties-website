import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";
import { getDatabase } from "@/lib/db";

export async function GET(request: Request) {
  if (!(await getAdminSession(request.headers))) {
    return NextResponse.json({ error: "Sign in as an administrator." }, { status: 401 });
  }
  const db = await getDatabase();
  const records = await db.collection("leads").find({}).sort({ createdAt: -1 }).limit(500).toArray();
  const leads = records.map(({ _id, ...lead }) => ({ ...lead, id: _id.toString() }));
  return NextResponse.json({ leads });
}
