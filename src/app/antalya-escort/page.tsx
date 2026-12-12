import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Antalya Escort İlanları",
  description:
    "Antalya'daki escort ve eskort ilan görsellerini Vitrin'de inceleyin. İlan başvurusu için Vitrin ile iletişime geçin.",
  alternates: {
    canonical: "/antalya-escort",
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    title: "Antalya Escort İlanları | Vitrin",
    description:
      "Antalya'daki escort ve eskort ilan görsellerini Vitrin'de inceleyin.",
    url: "/antalya-escort",
    siteName: "Vitrin",
  },
};

export default function AntalyaEscortPage() {
  return (
    <main className="public-page">
      <header className="public-header">
        <a className="brand-mark" href="/" aria-label="Vitrin ana sayfa">
          vitrin<span>.</span>
        </a>
        <a className="post-ad-button" href="/">
          İlanları görüntüle
          <span className="button-arrow" aria-hidden="true" />
        </a>
      </header>

      <section style={{ maxWidth: 860, margin: "42px auto", padding: "0 20px" }}>
        <p style={{ fontSize: 13, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Vitrin · Antalya
        </p>
        <h1 style={{ fontSize: "clamp(32px, 6vw, 54px)", lineHeight: 1.08, margin: "16px 0" }}>
          Antalya Escort İlanları
        </h1>
        <p style={{ fontSize: 18, lineHeight: 1.7 }}>
          Vitrin'de Antalya'daki escort ve eskort ilan görsellerini tek bir akışta
          inceleyebilirsiniz. Yayındaki ilan görsellerini görüntülemek için ana
          sayfayı ziyaret edin.
        </p>
        <h2 style={{ fontSize: 24, marginTop: 34 }}>Vitrin ilanları</h2>
        <p style={{ fontSize: 16, lineHeight: 1.7 }}>
          İlan içeriklerini ve görsellerde paylaşılan bilgileri dikkatlice
          değerlendirin. Yeni ilan başvurusu için Vitrin ana sayfasındaki iletişim
          bağlantısını kullanabilirsiniz.
        </p>
        <a className="post-ad-button" href="/" style={{ display: "inline-flex", marginTop: 18 }}>
          Antalya ilanlarını görüntüle
          <span className="button-arrow" aria-hidden="true" />
        </a>
      </section>
    </main>
  );
}
