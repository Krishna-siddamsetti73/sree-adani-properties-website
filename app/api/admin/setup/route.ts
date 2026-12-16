import { randomUUID, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { isSameOriginRequest } from "@/lib/security";
import { z } from "zod";

type UserDocument = { _id: string; email?: string; role?: string };
type SetupDocument = { _id: string; claimedAt?: Date; completedAt?: Date; signUpNonce?: string };

const setupSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
  token: z.string().min(32).max(256),
});

function validSetupToken(provided: string) {
  const expected = process.env.ADMIN_SETUP_TOKEN ?? "";
  if (expected.length < 32 || expected.length !== provided.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
}

export async function GET() {
  const db = await getDatabase();
  const configuredAdmin = await db.collection<UserDocument>("user").findOne(
    { role: "admin" },
    { projection: { _id: 1 } },
  );
  return NextResponse.json({ setupRequired: !configuredAdmin });
}

export async function POST(request: Request) {
  if (!auth) {
    return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 });
  }

  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
  }

  let body: z.infer<typeof setupSchema>;
  try {
    body = setupSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Check the setup details and try again." }, { status: 400 });
  }

  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!expectedEmail || body.email.toLowerCase() !== expectedEmail || !validSetupToken(body.token)) {
    return NextResponse.json({ error: "Setup could not be verified." }, { status: 403 });
  }

  const db = await getDatabase();
  const users = db.collection<UserDocument>("user");
  const setupLock = db.collection<SetupDocument>("adminSetup");
  let lockClaimed = false;

  try {
    await setupLock.findOneAndUpdate(
      { _id: "primary-admin", claimedAt: { $exists: false } },
      { $set: { claimedAt: new Date() } },
      { upsert: true, returnDocument: "after" },
    );
    lockClaimed = true;
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return NextResponse.json({ error: "Initial admin setup has already been claimed." }, { status: 409 });
    }
    return NextResponse.json({ error: "Setup is temporarily unavailable." }, { status: 503 });
  }

  try {
    if (await users.findOne({ role: "admin" }, { projection: { _id: 1 } })) {
      await setupLock.updateOne({ _id: "primary-admin" }, { $set: { completedAt: new Date() } });
      return NextResponse.json({ error: "An admin account already exists." }, { status: 409 });
    }

    const signUpNonce = randomUUID();
    await setupLock.updateOne({ _id: "primary-admin" }, { $set: { signUpNonce } });
    const authHeaders = new Headers(request.headers);
    authHeaders.set("x-admin-setup-nonce", signUpNonce);
    const result = await auth.api.signUpEmail({
      body: {
        name: body.name,
        email: expectedEmail,
        password: body.password,
      },
      headers: authHeaders,
    });

    if (!result.user?.email) throw new Error("Admin account creation did not return a user.");

    await users.updateOne(
      { email: expectedEmail },
      { $set: { role: "admin" } },
    );
    await setupLock.updateOne(
      { _id: "primary-admin" },
      { $set: { completedAt: new Date() }, $unset: { signUpNonce: "" } },
    );

    return NextResponse.json({ created: true }, { status: 201 });
  } catch {
    if (lockClaimed) {
      await setupLock.deleteOne({ _id: "primary-admin", completedAt: { $exists: false } });
    }
    return NextResponse.json({ error: "The admin account could not be created." }, { status: 500 });
  }
}
