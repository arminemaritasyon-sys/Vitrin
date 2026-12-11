import { list } from "@vercel/blob";

export const dynamic = "force-dynamic";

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

  const feed = images.length
    ? images.map((image, index) => `
      <article class="image-slot">
        <amp-img
          src="${escapeHtml(image.url)}"
          alt="Vitrin ilanı ${index + 1}"
          width="1000"
          height="1400"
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
