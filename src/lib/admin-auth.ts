import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "vitrin_admin";
const ttl = 60 * 60 * 24 * 7;

function signature(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function verifyPassword(input: string) {
  const expected = process.env.VITRIN_ADMIN_PASSWORD;
  if (!expected || expected.length < 16 || input.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(input), Buffer.from(expected));
}

export async function createAdminSession() {
  const secret = process.env.VITRIN_ADMIN_PASSWORD;
  if (!secret || secret.length < 16) throw new Error("VITRIN_ADMIN_PASSWORD must be set to at least 16 characters.");
  const value = String(Date.now() + ttl * 1000);
  const token = value + "." + signature(value, secret);
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: ttl });
}

export async function isAdmin() {
  const secret = process.env.VITRIN_ADMIN_PASSWORD;
  if (!secret || secret.length < 16) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const [expires, supplied] = token.split(".");
  if (!expires || !supplied || !/^\d+$/.test(expires) || Number(expires) < Date.now()) return false;
  const expected = signature(expires, secret);
  if (supplied.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
}

export async function clearAdminSession() {
  (await cookies()).delete(COOKIE);
}
