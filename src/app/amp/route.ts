import { list } from "@vercel/blob";

export const dynamic = "force-dynamic";

function readImageDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const ascii = (start: number, length: number) =>
    String.fromCharCode(...bytes.subarray(start, start + length));

  if (bytes.length >= 24 && ascii(1, 3) === "PNG") {
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  if (bytes.length >= 10 && ascii(0, 3) === "GIF") {
    return { width: view.getUint16(6, true), height: view.getUint16(8, true) };
  }
  if (bytes.length >= 30 && ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") {
    const kind = ascii(12, 4);
    if (kind === "VP8X") {
      return {
        width: 1 + bytes[24] + (bytes[25] << 8) + (bytes[26] << 16),
        height: 1 + bytes[27] + (bytes[28] << 8) + (bytes[29] << 16),
      };
    }
    if (kind === "VP8 " && bytes.length >= 30) {
      return {
        width: view.getUint16(26, true) & 0x3fff,
        height: view.getUint16(28, true) & 0x3fff,
      };
    }
    if (kind === "VP8L" && bytes.length >= 25) {
      return {
        width: 1 + (((bytes[22] & 0x3f) << 8) | bytes[21]),
        height: 1 + (((bytes[24] & 0x0f) << 10) | (bytes[23] << 2) | ((bytes[22] & 0xc0) >> 6)),
      };
    }
  }
  if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < bytes.length) {
      if (bytes[offset] !== 0xff) { offset++; continue; }
      const marker = bytes[offset + 1];
      const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
        return {
          width: (bytes[offset + 7] << 8) | bytes[offset + 8],
          height: (bytes[offset + 5] << 8) | bytes[offset + 6],
        };
      }
      if (length < 2) break;
      offset += 2 + length;
    }
  }
  return null;
}

async function getImageDimensions(url: string) {
  try {
    const response = await fetch(url, { headers: { Range: "bytes=0-65535" }, cache: "force-cache" });
    if (!response.ok && response.status !== 206) return null;
    const bytes = new Uint8Array(await response.arrayBuffer());
    return readImageDimensions(bytes);
  } catch {
    return null;
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] as string);
}

export async function GET() {
  let images: { url: string; pathname: string }[] = [];
  try {
    const result = await list({ prefix: "vitrin/" });
    images = result.blobs
      .sort((a, b) => a.uploadedAt.getTime() - b.uploadedAt.getTime())
      .map(({ url, pathname }) => ({ url, pathname }));
  } catch {
    images = [];
  }

  const imagesWithDimensions = await Promise.all(images.map(async (image) => {
    const dimensions = await getImageDimensions(image.url);
    return {
      ...image,
      width: dimensions?.width || 1000,
      height: dimensions?.height || 1400,
    };
  }));

  const feed = imagesWithDimensions.length
    ? imagesWithDimensions.map((image, index) => `
      <article class="image-slot">
        <amp-img
          src="${escapeHtml(image.url)}"
          alt="Vitrin ilanı ${index + 1}"
          width="${image.width}"
          height="${image.height}"
          layout="responsive"
        ></amp-img>
      </article>`).join("")
    : '<section class="empty-state"><span class="empty-mark">v.</span></section>';

  const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://vitrin.vercel.app";
  const html = `<!doctype html>
<html amp lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1">
  <title>Vitrin</title>
  <meta name="description" content="Aradığınız ilanları Vitrin'de keşfedin.">
  <link rel="canonical" href="${escapeHtml(origin)}">
  <script async src="https://cdn.ampproject.org/v0.js"></script>
  <style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style><noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript>
  <style amp-custom>
    *{box-sizing:border-box}body{margin:0;background:#fbfaf8;color:#292724;font-family:Arial,Helvetica,sans-serif}.public-page{width:100%;max-width:900px;margin:0 auto;padding:0 12px 28px}.public-header{min-height:76px;display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #e8e4df;margin-bottom:12px}.brand-mark{font-family:Georgia,serif;font-size:31px;letter-spacing:-1.8px;color:#292724;text-decoration:none}.brand-mark span{color:#a94f36}.post-ad-button{display:inline-flex;align-items:center;gap:12px;padding:13px 15px;background:#292724;color:#fff;text-decoration:none;font-size:13px;letter-spacing:.1px}.button-arrow{width:8px;height:8px;border-top:1px solid currentColor;border-right:1px solid currentColor;transform:rotate(45deg)}.image-feed{display:flex;flex-direction:column;gap:10px}.image-slot{overflow:hidden;border-radius:5px;background:#efede9}.image-slot amp-img{width:100%}.empty-state{min-height:45vh;display:grid;place-items:center}.empty-mark{font-family:Georgia,serif;font-size:56px;color:#a94f36}
  </style>
</head>
<body>
  <main class="public-page">
    <header class="public-header">
      <a class="brand-mark" href="/" aria-label="Vitrin ana sayfa">vitrin<span>.</span></a>
      <a class="post-ad-button" href="https://wa.me/?text=Merhaba%2C%20Vitrin%20sitesinde%20ilan%20vermek%20istiyorum." target="_blank" rel="noopener">İlan vermek için tıklayın<span class="button-arrow" aria-hidden="true"></span></a>
    </header>
    <section class="image-feed" aria-label="Vitrin ilanları">${feed}</section>
  </main>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
