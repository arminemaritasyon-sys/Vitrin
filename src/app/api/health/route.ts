import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sql = getDb();
    const rows = await sql`
      SELECT
        current_database() AS database_name,
        current_setting('neon.project_id', true) AS project_id
    `;
    const connected = Boolean(rows[0]?.database_name);
    const expectedProject = process.env.NEON_PROJECT_ID;
    const projectMatches = Boolean(expectedProject && rows[0]?.project_id === expectedProject);

    if (!connected || !projectMatches) {
      return NextResponse.json(
        { status: "degraded", database: connected ? "connected" : "unavailable", projectMatches },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(
      { status: "ok", database: "connected", projectMatches: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { status: "degraded", database: "unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
