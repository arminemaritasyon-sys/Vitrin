import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { logAdminActivity } from "@/lib/admin-activity";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedKeys = ["maintenance_mode", "maintenance_message", "timezone"] as const;
type SettingKey = typeof allowedKeys[number];

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  try {
    const sql = getDb();
    const rows = await sql`
      SELECT key, value, description, updated_at
      FROM site_settings
      WHERE key IN ('maintenance_mode', 'maintenance_message', 'timezone')
      ORDER BY key
    `;
    return NextResponse.json({ settings: rows }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Ayarlar alınamadı." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  const body = await request.json().catch(() => null) as { key?: unknown; value?: unknown } | null;
  if (!body || typeof body.key !== "string" || !allowedKeys.includes(body.key as SettingKey)) {
    return NextResponse.json({ error: "Geçersiz ayar anahtarı." }, { status: 400 });
  }
  const key = body.key as SettingKey;
  const validValue =
    (key === "maintenance_mode" && typeof body.value === "boolean") ||
    (key === "maintenance_message" && typeof body.value === "string" && body.value.length <= 200) ||
    (key === "timezone" && body.value === "Europe/Istanbul");
  if (!validValue) return NextResponse.json({ error: "Ayar değeri geçersiz." }, { status: 400 });

  try {
    const sql = getDb();
    await sql`
      INSERT INTO site_settings (key, value, description, updated_at)
      VALUES (
        ${key},
        ${JSON.stringify(body.value)}::jsonb,
        ${key === "maintenance_mode" ? "Bakım modu" : key === "maintenance_message" ? "Genel sistem bildirimi" : "Varsayılan saat dilimi"},
        NOW()
      )
      ON CONFLICT (key) DO UPDATE SET
        value = EXCLUDED.value,
        description = EXCLUDED.description,
        updated_at = NOW()
    `;
    await logAdminActivity("settings.updated", "site_setting", key);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Ayar kaydedilemedi." }, { status: 503 });
  }
}
