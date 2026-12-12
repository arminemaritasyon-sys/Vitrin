import { NextResponse } from "next/server";
import { clearAdminSession } from "@/lib/admin-auth";
import { logAdminActivity } from "@/lib/admin-activity";

export const runtime = "nodejs";

export async function POST() {
  try {
    await logAdminActivity("admin.logout", "admin_session");
  } catch {
    // Logging failure must not prevent the administrator from signing out.
  }
  await clearAdminSession();
  return NextResponse.json({ ok: true });
}
