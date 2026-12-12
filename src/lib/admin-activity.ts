import { getDb } from "@/lib/db";

type ActivityDetails = Record<string, string | number | boolean | null>;

export async function logAdminActivity(
  action: string,
  resourceType?: string,
  resourceId?: string,
  details: ActivityDetails = {},
) {
  const sql = getDb();
  await sql`
    INSERT INTO admin_activity_logs (admin_id, action, resource_type, resource_id, details)
    VALUES ('admin', ${action}, ${resourceType ?? null}, ${resourceId ?? null}, ${JSON.stringify(details)}::jsonb)
  `;
}
