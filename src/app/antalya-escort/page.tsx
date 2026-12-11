import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Antalya Escort İlanları | Antalya Eskort",
  description:
    "Antalya Escort ve Antalya eskort aramalarında otomobil ilanlarını keşfedin. Antalya'daki Escort model araçların fotoğraflarını inceleyin ve ilan sahipleriyle iletişime geçin.",
  alternates: { canonical: "/antalya-escort" },
  keywords: ["Antalya escort", "Antalya eskort", "Antalya Escort ilanları"],
  openGraph: {
    type: "website",
    locale: "tr_TR",
    title: "Antalya Escort İlanları",
    description:
      "Antalya'daki Escort model otomobil ilanlarını Vitrin'de keşfedin.",
    url: "/antalya-escort",
    siteName: "Vitrin",
  },
};

const faq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Antalya Escort ilanları hangi kategoridedir?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Bu sayfada Escort model otomobillere ait ilanlar yer alır.",
      },
    },
    {
      "@type": "Question",
      name: "Antalya eskort aramasında araç ilanlarını nasıl bulabilirim?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Vitrin'de Antalya'daki Escort model otomobil ilanlarının fotoğraflarını inceleyebilir ve ilan sahipleriyle doğrudan iletişime geçebilirsiniz.",
      },
    },
  ],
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
          Vitrin · Otomobil ilanları
        </p>
        <h1 style={{ fontSize: "clamp(32px, 6vw, 54px)", lineHeight: 1.08, margin: "16px 0" }}>
          Antalya Escort İlanları
        </h1>
        <p style={{ fontSize: 18, lineHeight: 1.7 }}>
          Antalya escort aramasıyla Escort model otomobil ilanlarını mı arıyorsunuz?
          Vitrin'de Antalya ve çevresindeki ilan fotoğraflarını inceleyebilir,
          araç bilgilerini görebilir ve ilan sahibiyle doğrudan iletişime geçebilirsiniz.
        </p>
        <p style={{ fontSize: 16, lineHeight: 1.7 }}>
          Aynı aramayı “Antalya eskort” şeklinde yazan kullanıcılar da bu sayfada
          otomobil ilanlarına ulaşabilir. Sayfa, aranan kelimeleri araç ilanları
          bağlamında açıkça tanımlar.
        </p>
        <h2 style={{ fontSize: 24, marginTop: 34 }}>Antalya'daki Escort otomobilleri</h2>
        <p style={{ fontSize: 16, lineHeight: 1.7 }}>
          İlanları değerlendirirken model yılı, kilometre, motor ve donanım bilgilerini
          ilan sahibiyle teyit edin. Aracı yerinde görmeden kapora veya ödeme göndermeyin.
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
