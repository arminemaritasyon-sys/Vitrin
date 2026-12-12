import { createHmac } from "node:crypto";
import { getDb } from "@/lib/db";

function addressHash(address: string) {
  const secret = process.env.VITRIN_ADMIN_PASSWORD;
  if (!secret) throw new Error("Admin password secret is not configured.");
  return createHmac("sha256", secret).update(address || "unknown").digest("hex");
}

export async function isLoginBlocked(address: string) {
  const sql = getDb();
  const hash = addressHash(address);
  const rows = await sql`
    SELECT blocked_until
    FROM admin_login_attempts
    WHERE ip_hash = ${hash} AND blocked_until > NOW()
    LIMIT 1
  `;
  return rows.length > 0;
}

export async function registerFailedLogin(address: string) {
  const sql = getDb();
  const hash = addressHash(address);
  const rows = await sql`
    INSERT INTO admin_login_attempts (ip_hash, attempt_count, window_started_at, blocked_until)
    VALUES (${hash}, 1, NOW(), NULL)
    ON CONFLICT (ip_hash) DO UPDATE SET
      attempt_count = CASE
        WHEN admin_login_attempts.window_started_at < NOW() - (15 * INTERVAL '1 minute') THEN 1
        ELSE admin_login_attempts.attempt_count + 1
      END,
      window_started_at = CASE
        WHEN admin_login_attempts.window_started_at < NOW() - (15 * INTERVAL '1 minute') THEN NOW()
        ELSE admin_login_attempts.window_started_at
      END,
      blocked_until = CASE
        WHEN (
          CASE
            WHEN admin_login_attempts.window_started_at < NOW() - (15 * INTERVAL '1 minute') THEN 1
            ELSE admin_login_attempts.attempt_count + 1
          END
        ) >= 5 THEN NOW() + (15 * INTERVAL '1 minute')
        ELSE NULL
      END,
      updated_at = NOW()
    RETURNING attempt_count, blocked_until
  `;
  return rows[0] as { attempt_count: number; blocked_until: string | null } | undefined;
}

export async function clearLoginFailures(address: string) {
  const sql = getDb();
  const hash = addressHash(address);
  await sql`DELETE FROM admin_login_attempts WHERE ip_hash = ${hash}`;
}
