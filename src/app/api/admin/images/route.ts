import { NextResponse } from "next/server";
import { del, list } from "@vercel/blob";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { isAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  const result = await list({ prefix: "vitrin/" });
  return NextResponse.json({ images: result.blobs.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime()).map(({ url, pathname, size, uploadedAt }) => ({ url, pathname, size, uploadedAt })) });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  try {
    const body = (await request.json()) as HandleUploadBody;
    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.startsWith("vitrin/")) throw new Error("Geçersiz dosya yolu.");
        return {
          allowedContentTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
          maximumSizeInBytes: 25 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async ({ blob }) => {
        console.info("Vitrin image uploaded:", blob.pathname);
      },
    });
    return NextResponse.json(response);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Yükleme yetkisi oluşturulamadı." }, { status: 400 });
  }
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
