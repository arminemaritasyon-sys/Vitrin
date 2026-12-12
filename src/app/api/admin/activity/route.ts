import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  const url = new URL(request.url);
  const requested = Number(url.searchParams.get("limit") ?? 50);
  const limit = Number.isFinite(requested) ? Math.min(100, Math.max(1, Math.trunc(requested))) : 50;
  try {
    const sql = getDb();
    const rows = await sql`
      SELECT id, admin_id, action, resource_type, resource_id, details, created_at
      FROM admin_activity_logs
      ORDER BY created_at DESC
      LIMIT ${limit}
    `;
    return NextResponse.json({ activities: rows }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "İşlem kayıtları alınamadı." }, { status: 503 });
  }
}
