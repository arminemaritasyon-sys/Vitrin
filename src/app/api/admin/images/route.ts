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
  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
    return NextResponse.json({ error: "Yalnızca JPG, PNG, WEBP veya AVIF görseller yüklenebilir." }, { status: 400 });
  }
  if (file.size > 4 * 1024 * 1024) return NextResponse.json({ error: "Görsel 4 MB sınırını aşıyor. Daha küçük bir görsel seçin." }, { status: 400 });
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const replacePath = form.get("pathname");
  let oldUrl: string | undefined;
  if (replacePath !== null) {
    if (typeof replacePath !== "string" || !replacePath.startsWith("vitrin/")) return NextResponse.json({ error: "Geçersiz görsel." }, { status: 400 });
    const existing = await list({ prefix: replacePath, limit: 1 });
    const match = existing.blobs.find((blob) => blob.pathname === replacePath);
    if (!match) return NextResponse.json({ error: "Değiştirilecek görsel bulunamadı." }, { status: 404 });
    oldUrl = match.url;
  }
  const blob = await put(`vitrin/${Date.now()}-${crypto.randomUUID()}.${ext}`, file, { access: "public", addRandomSuffix: false });
  if (oldUrl) await del(oldUrl);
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
