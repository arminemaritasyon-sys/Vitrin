import { NextResponse } from "next/server";
import { createAdminSession, verifyPassword } from "@/lib/admin-auth";
import { isLoginBlocked, registerFailedLogin, clearLoginFailures } from "@/lib/admin-rate-limit";
import { logAdminActivity } from "@/lib/admin-activity";

export const runtime = "nodejs";

function clientAddress(request: Request) {
  return request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
}

export async function POST(request: Request) {
  if (!process.env.VITRIN_ADMIN_PASSWORD || process.env.VITRIN_ADMIN_PASSWORD.length < 16) {
    return NextResponse.json({ error: "Yönetici parolası henüz yapılandırılmadı." }, { status: 503 });
  }

  const address = clientAddress(request);
  try {
    if (await isLoginBlocked(address)) {
      return NextResponse.json(
        { error: "Çok fazla başarısız giriş denemesi. 15 dakika sonra tekrar deneyin." },
        { status: 429, headers: { "Retry-After": "900" } },
      );
    }
  } catch {
    return NextResponse.json({ error: "Güvenlik servisine şu anda ulaşılamıyor." }, { status: 503 });
  }

  const body = await request.json().catch(() => null) as { password?: unknown } | null;
  if (!body || typeof body.password !== "string" || !verifyPassword(body.password)) {
    try {
      const attempt = await registerFailedLogin(address);
      if (attempt && Number(attempt.attempt_count) >= 5) {
        return NextResponse.json(
          { error: "Çok fazla başarısız giriş denemesi. 15 dakika sonra tekrar deneyin." },
          { status: 429, headers: { "Retry-After": "900" } },
        );
      }
    } catch {
      return NextResponse.json({ error: "Giriş denemesi güvenli biçimde kaydedilemedi." }, { status: 503 });
    }
    return NextResponse.json({ error: "Parola hatalı." }, { status: 401 });
  }

  try {
    await clearLoginFailures(address);
    await createAdminSession();
    try {
      await logAdminActivity("admin.login", "admin_session");
    } catch {
      // Authentication must not fail because audit logging is temporarily unavailable.
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Oturum oluşturulamadı. Lütfen tekrar deneyin." }, { status: 503 });
  }
}
