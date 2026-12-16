import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

export async function getAdminSession(requestHeaders?: Headers) {
  if (!auth) return null;

  const session = await auth.api.getSession({
    headers: requestHeaders ?? (await headers()),
  });
  if (!session?.user?.email) return null;

  const db = await getDatabase();
  const adminUser = await db.collection("user").findOne(
    { email: session.user.email, role: "admin" },
    { projection: { _id: 1 } },
  );
  return adminUser ? session : null;
}

export async function hasAdminAccount() {
  const db = await getDatabase();
  return (await db.collection("user").countDocuments({ role: "admin" }, { limit: 1 })) > 0;
}
