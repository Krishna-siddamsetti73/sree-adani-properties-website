import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "sree_admin_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function credentials() {
  const username = process.env.ADMIN_USER?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) return null;
  return { username, password };
}

function signature(payload: string, password: string) {
  return createHmac("sha256", password).update(payload).digest("base64url");
}

function constantTimeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function verifyAdminCredentials(username: string, password: string) {
  const configured = credentials();
  return Boolean(
    configured &&
      constantTimeEqual(username.trim(), configured.username) &&
      constantTimeEqual(password, configured.password),
  );
}

export function createAdminSessionToken() {
  const configured = credentials();
  if (!configured) return null;
  const payload = Buffer.from(
    JSON.stringify({ username: configured.username, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS }),
  ).toString("base64url");
  return `${payload}.${signature(payload, configured.password)}`;
}

function validSession(token: string | undefined) {
  const configured = credentials();
  if (!configured || !token) return false;
  const [payload, suppliedSignature, extra] = token.split(".");
  if (!payload || !suppliedSignature || extra) return false;
  if (!constantTimeEqual(suppliedSignature, signature(payload, configured.password))) return false;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { username?: string; exp?: number };
    return session.username === configured.username && typeof session.exp === "number" && session.exp > Date.now() / 1000;
  } catch {
    return false;
  }
}

export async function getAdminSession(requestHeaders?: Headers) {
  const token = requestHeaders?.get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`))
    ?.slice(COOKIE_NAME.length + 1) ?? (await cookies()).get(COOKIE_NAME)?.value;
  if (!validSession(token)) return null;
  const username = credentials()!.username;
  return { user: { name: username, email: username } };
}

export function adminSessionCookie(token: string, secure: boolean) {
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_SECONDS}${secure ? "; Secure" : ""}`;
}

export function clearAdminSessionCookie(secure: boolean) {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? "; Secure" : ""}`;
}

export function isAdminAuthConfigured() {
  return Boolean(credentials());
}
