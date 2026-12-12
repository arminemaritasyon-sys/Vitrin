import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  try {
    const sql = getDb();
    const [database, media, settings, activity] = await Promise.all([
      sql`SELECT current_database() AS database_name, current_timestamp AS checked_at, 1 AS connected`,
      sql`SELECT COUNT(*)::int AS count FROM media_assets`,
      sql`SELECT COUNT(*)::int AS count FROM site_settings`,
      sql`SELECT COUNT(*)::int AS count FROM admin_activity_logs`,
    ]);
    return NextResponse.json({
      status: "ok",
      database: { connected: true, name: database[0]?.database_name, checkedAt: database[0]?.checked_at },
      records: { mediaAssets: media[0]?.count ?? 0, settings: settings[0]?.count ?? 0, activityLogs: activity[0]?.count ?? 0 },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ status: "degraded", database: { connected: false }, error: "Veritabanı bağlantısı doğrulanamadı." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
