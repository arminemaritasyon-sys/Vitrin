import { NextResponse } from "next/server";
import { createAdminSession, verifyPassword } from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!process.env.VITRIN_ADMIN_PASSWORD || process.env.VITRIN_ADMIN_PASSWORD.length < 16) {
    return NextResponse.json({ error: "Yönetici parolası henüz yapılandırılmadı." }, { status: 503 });
  }
  const body = await request.json().catch(() => ({}));
  if (typeof body.password !== "string" || !verifyPassword(body.password)) {
    return NextResponse.json({ error: "Parola hatalı." }, { status: 401 });
  }
  await createAdminSession();
  return NextResponse.json({ ok: true });
}
