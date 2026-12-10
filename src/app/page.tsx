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
    <main className="image-feed" aria-label="Vitrin">
      {images.map((image, index) => (
        <section className="image-slot" key={image.pathname}>
          <img
            className="listing-image"
            src={image.url}
            alt=""
            loading={index === 0 ? "eager" : "lazy"}
            fetchPriority={index === 0 ? "high" : "auto"}
          />
        </section>
      ))}
    </main>
  );
}
