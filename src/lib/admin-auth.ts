import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";

const COOKIE = "vitrin_admin";
const ttl = 60 * 60 * 24 * 7;

function tokenHash(token: string) {
  const secret = process.env.VITRIN_ADMIN_PASSWORD;
  if (!secret || secret.length < 16) throw new Error("Admin session secret is not configured.");
  return createHmac("sha256", secret).update(token).digest("hex");
}

export function verifyPassword(input: string) {
  const expected = process.env.VITRIN_ADMIN_PASSWORD;
  if (!expected || expected.length < 16 || input.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(input), Buffer.from(expected));
}

export async function createAdminSession() {
  const secret = process.env.VITRIN_ADMIN_PASSWORD;
  if (!secret || secret.length < 16) throw new Error("VITRIN_ADMIN_PASSWORD must be set to at least 16 characters.");

  const token = randomBytes(32).toString("base64url");
  const hash = tokenHash(token);
  const expiresAt = new Date(Date.now() + ttl * 1000);
  const sql = getDb();

  await sql`DELETE FROM admin_sessions WHERE expires_at <= NOW()`;
  await sql`
    INSERT INTO admin_sessions (token_hash, expires_at)
    VALUES (${hash}, ${expiresAt})
  `;

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: ttl,
  });
}

export async function isAdmin() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !/^[A-Za-z0-9_-]{40,50}$/.test(token)) return false;

  try {
    const sql = getDb();
    const hash = tokenHash(token);
    const rows = await sql`
      UPDATE admin_sessions
      SET last_seen_at = NOW()
      WHERE token_hash = ${hash} AND expires_at > NOW()
      RETURNING id
    `;
    return rows.length > 0;
  } catch {
    return false;
  }
}

export async function clearAdminSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token && /^[A-Za-z0-9_-]{40,50}$/.test(token)) {
    try {
      const sql = getDb();
      await sql`DELETE FROM admin_sessions WHERE token_hash = ${tokenHash(token)}`;
    } finally {
      jar.delete(COOKIE);
    }
  } else {
    jar.delete(COOKIE);
  }
}
