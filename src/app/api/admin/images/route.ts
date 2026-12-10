import { NextResponse } from "next/server";
import { del, list, put } from "@vercel/blob";
import { isAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  const result = await list({ prefix: "vitrin/" });
  return NextResponse.json({ images: result.blobs.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime()).map(({ url, pathname, size, uploadedAt }) => ({ url, pathname, size, uploadedAt })) });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Bir görsel seçin." }, { status: 400 });
  if (!file.type.startsWith("image/") || !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
    return NextResponse.json({ error: "Yalnızca JPG, PNG, WEBP veya AVIF görseller yüklenebilir." }, { status: 400 });
  }
  if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Görsel en fazla 10 MB olabilir." }, { status: 400 });
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const blob = await put(`vitrin/${Date.now()}-${crypto.randomUUID()}.${ext}`, file, { access: "public", addRandomSuffix: false });
  return NextResponse.json({ image: { url: blob.url, pathname: blob.pathname } });
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  const { pathname } = await request.json().catch(() => ({}));
  if (typeof pathname !== "string" || !pathname.startsWith("vitrin/")) return NextResponse.json({ error: "Geçersiz görsel." }, { status: 400 });
  const result = await list({ prefix: pathname, limit: 1 });
  const match = result.blobs.find((blob) => blob.pathname === pathname);
  if (!match) return NextResponse.json({ error: "Görsel bulunamadı." }, { status: 404 });
  await del(match.url);
  return NextResponse.json({ ok: true });
}
