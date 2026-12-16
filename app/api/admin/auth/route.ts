import { NextResponse } from "next/server";
import { adminSessionCookie, clearAdminSessionCookie, createAdminSessionToken, isAdminAuthConfigured, verifyAdminCredentials } from "@/lib/admin";
import { isSameOriginRequest } from "@/lib/security";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
  }
  if (!isAdminAuthConfigured()) {
    return NextResponse.json({ error: "Admin credentials are not configured." }, { status: 503 });
  }
  let body: { username?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Enter your username and password." }, { status: 400 });
  }
  if (typeof body.username !== "string" || typeof body.password !== "string" || !verifyAdminCredentials(body.username, body.password)) {
    return NextResponse.json({ error: "The username or password could not be verified." }, { status: 401 });
  }

  const token = createAdminSessionToken();
  if (!token) return NextResponse.json({ error: "Admin credentials are not configured." }, { status: 503 });
  const response = NextResponse.json({ authenticated: true });
  response.headers.append("Set-Cookie", adminSessionCookie(token, new URL(request.url).protocol === "https:"));
  return response;
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
  }
  const response = NextResponse.json({ authenticated: false });
  response.headers.append("Set-Cookie", clearAdminSessionCookie(new URL(request.url).protocol === "https:"));
  return response;
}
