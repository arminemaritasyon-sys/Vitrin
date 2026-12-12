import Image from "next/image";
import { list } from "@vercel/blob";

export const dynamic = "force-dynamic";

export default async function Home() {
  let images: { url: string; pathname: string }[] = [];
  try {
    const result = await list({ prefix: "vitrin/" });
    images = result.blobs
      .sort((a, b) => a.uploadedAt.getTime() - b.uploadedAt.getTime())
      .map(({ url, pathname }) => ({ url, pathname }));
  } catch {
    images = [];
  }

  return (
    <main className="public-page">
      <header className="public-header">
        <a className="brand-mark" href="/" aria-label="Vitrin ana sayfa">
          vitrin<span>.</span>
        </a>
        <a
          className="post-ad-button"
          href="https://wa.me/?text=Merhaba%2C%20Vitrin%20sitesinde%20ilan%20vermek%20istiyorum."
          target="_blank"
          rel="noopener noreferrer"
        >
          İlan vermek için tıklayın
          <span className="button-arrow" aria-hidden="true" />
        </a>
      </header>

      {images.length > 0 ? (
        <section className="image-feed" aria-label="Yayındaki ilan görselleri">
          {images.map((image, index) => (
            <article className="image-slot" key={image.pathname}>
              <Image
                className="listing-image"
                src={image.url}
                alt={`Vitrin ilan görseli ${index + 1}`}
                width={1200}
                height={1500}
                sizes="100vw"
                quality={80}
                priority={index === 0}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
              />
            </article>
          ))}
        </section>
      ) : (
        <section className="empty-state" aria-label="Vitrin">
          <span className="empty-mark">v.</span>
        </section>
      )}

      <section className="seo-footer" aria-labelledby="home-seo-title">
        <h1 id="home-seo-title">Vitrin ilan galerisi</h1>
        <p>
          Vitrin'de yayındaki ilan görsellerini tek bir akışta inceleyebilir,
          ilan yayınlama talebinizi üst bölümdeki bağlantı üzerinden
          iletebilirsiniz.
        </p>
        <a href="/antalya-escort">Sayfa bilgileri</a>
      </section>
    </main>
  );
}
