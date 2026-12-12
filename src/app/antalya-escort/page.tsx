import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Antalya Eskort İlanları ve Vitrin Rehberi",
  description:
    "Antalya eskort ilan görsellerini Vitrin'de inceleyin. Antalya escort ilan akışına ulaşın ve ilan yayınlama talebinizi iletin.",
  alternates: {
    canonical: "/antalya-escort",
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    title: "Antalya Eskort İlanları | Vitrin",
    description:
      "Antalya eskort ve escort ilan görsellerini Vitrin'de inceleyin.",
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

      <article className="seo-landing">
        <p className="seo-eyebrow">Vitrin · Antalya</p>
        <h1>Antalya Eskort ve Escort İlanları</h1>
        <p className="seo-lead">
          Antalya eskort ve escort ilan görsellerini Vitrin üzerinden tek bir
          akışta inceleyebilirsiniz. Bu sayfa, Antalya için yayınlanan ilan
          görsellerine ulaşmanızı ve ilan yayınlama sürecini öğrenmenizi sağlar.
        </p>

        <h2>Antalya escort ilanları</h2>
        <p>
          Antalya escort ilanlarını incelerken her ilanı kendi görseli ve
          üzerinde paylaşılan bilgiler üzerinden değerlendirin. Vitrin'de
          yayınlanan görselleri ana sayfadaki ilan akışında görüntüleyebilir,
          yeni eklenen ilanları aynı sayfadan takip edebilirsiniz.
        </p>

        <h2>Antalya eskort ilanlarına nasıl ulaşılır?</h2>
        <p>
          Antalya eskort ilan görsellerini görmek için Vitrin ana sayfasını
          ziyaret edin. İlan yayınlama talebinde bulunmak isteyenler, ana
          sayfanın üst kısmındaki ilan verme bağlantısını kullanarak başvuru
          mesajı gönderebilir.
        </p>

        <h2>İlanları değerlendirirken</h2>
        <p>
          İlanlarda yer alan bilgileri dikkatlice inceleyin. Vitrin'de yer
          almak isteyen ilan sahiplerinin yalnızca kendilerine ait veya
          yayınlama iznine sahip oldukları görselleri göndermeleri gerekir.
          Platform, reşit olmayan kişilere ait içeriklerin ve rıza dışı
          paylaşımların yayınlanmasını kabul etmemelidir.
        </p>

        <a className="post-ad-button seo-back-link" href="/">
          Antalya ilan görsellerini görüntüle
          <span className="button-arrow" aria-hidden="true" />
        </a>
      </article>
    </main>
  );
}
