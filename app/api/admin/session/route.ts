import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";

export async function GET(request: Request) {
  const session = await getAdminSession(request.headers);
  if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });
  return NextResponse.json({ authenticated: true, name: session.user.name, email: session.user.email });
}
