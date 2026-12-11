import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Antalya Ford Escort İlanları | Antalya Escort",
  description:
    "Antalya Ford Escort arayanlar için ilan vitrini. Antalya Escort ve Antalya eskort aramalarında Ford Escort otomobil ilanlarını keşfedin.",
  alternates: { canonical: "/antalya-ford-escort" },
  keywords: [
    "Antalya escort",
    "Antalya eskort",
    "Antalya Ford Escort",
    "Ford Escort Antalya",
    "Antalya Ford Escort ilanları",
  ],
  openGraph: {
    type: "website",
    locale: "tr_TR",
    title: "Antalya Ford Escort İlanları",
    description:
      "Antalya'daki Ford Escort otomobil ilanlarını Vitrin üzerinden keşfedin.",
    url: "/antalya-ford-escort",
    siteName: "Vitrin",
  },
};

const faq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Antalya Escort araması hangi araç içindir?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Bu sayfadaki Antalya Escort ifadesi Ford Escort otomobil modelini anlatır.",
      },
    },
    {
      "@type": "Question",
      name: "Antalya'daki Ford Escort ilanlarını nereden görebilirim?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Vitrin ana sayfasındaki ilan görsellerini inceleyebilir, ilan sahibiyle doğrudan iletişime geçebilirsiniz.",
      },
    },
  ],
};

export default function AntalyaFordEscortPage() {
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
          Vitrin · Otomobil ilanları
        </p>
        <h1 style={{ fontSize: "clamp(32px, 6vw, 54px)", lineHeight: 1.08, margin: "16px 0" }}>
          Antalya Ford Escort İlanları
        </h1>
        <p style={{ fontSize: 18, lineHeight: 1.7 }}>
          Antalya Escort aramasıyla Ford Escort otomobil ilanlarını mı arıyorsunuz?
          Vitrin'de Antalya ve çevresindeki ilanları inceleyebilir, araç fotoğraflarına
          bakabilir ve ilan sahibiyle doğrudan iletişime geçebilirsiniz.
        </p>
        <p style={{ fontSize: 16, lineHeight: 1.7 }}>
          Bazı kullanıcılar aynı modeli ararken “Antalya eskort” yazımını da
          kullanabiliyor. Bu sayfa, her iki arama biçiminde de aradığınız aracın
          Ford Escort olduğunu açıkça belirtmek için hazırlanmıştır.
        </p>
        <h2 style={{ fontSize: 24, marginTop: 34 }}>Antalya'da Ford Escort arayanlara</h2>
        <p style={{ fontSize: 16, lineHeight: 1.7 }}>
          İlanları değerlendirirken model yılı, kilometre, motor ve donanım bilgilerini
          ilan sahibiyle teyit edin. Araç durumunu yerinde görmeden kapora veya ödeme
          göndermeyin.
        </p>
        <a className="post-ad-button" href="/" style={{ display: "inline-flex", marginTop: 18 }}>
          Antalya ilanlarını incele
          <span className="button-arrow" aria-hidden="true" />
        </a>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faq).replace(/</g, "\\u003c") }}
      />
    </main>
  );
}
