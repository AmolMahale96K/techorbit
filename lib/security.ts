import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";

export type User = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "super_admin" | "content_manager" | "support_staff" | "learner";
  status: "active" | "suspended";
};
const COOKIE_NAME = "techorbit_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be set to at least 32 characters.");
  return secret;
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  const expected = Buffer.from(expectedHex, "hex");
  const actual = scryptSync(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function sign(payload: string) {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

export async function createSession(userId: string) {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `${userId}.${expiresAt}`;
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, `${Buffer.from(payload).toString("base64url")}.${sign(payload)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax",
    path: "/", maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<User | null> {
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value) return null;
  const [encoded, suppliedSignature] = value.split(".");
  if (!encoded || !suppliedSignature) return null;
  let payload: string;
  try { payload = Buffer.from(encoded, "base64url").toString(); } catch { return null; }
  const expectedSignature = Buffer.from(sign(payload));
  const actualSignature = Buffer.from(suppliedSignature);
  if (expectedSignature.length !== actualSignature.length || !timingSafeEqual(expectedSignature, actualSignature)) return null;
  const [userId, expiry] = payload.split(".");
  if (!userId || !expiry || Number(expiry) < Math.floor(Date.now() / 1000)) return null;
  const user = getDb().prepare("SELECT id, name, email, role, status FROM users WHERE id = ?").get(userId) as User | undefined;
  return user?.status === "active" ? user : null;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || !["admin", "super_admin", "content_manager"].includes(user.role)) return null;
  return user;
}

export async function requireStaff() {
  const user = await getCurrentUser();
  if (!user || !["admin", "super_admin", "content_manager", "support_staff"].includes(user.role)) return null;
  return user;
}

export function isStaffRole(role: string | undefined) {
  return Boolean(role && ["admin", "super_admin", "content_manager", "support_staff"].includes(role));
}

export function originIsAllowed(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}
