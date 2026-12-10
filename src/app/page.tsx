const slots = Array.from({ length: 10 }, (_, i) => i + 1);

export default function Home() {
  return (
    <main className="image-feed" aria-label="İlan görselleri">
      {slots.map((slot) => (
        <section className="image-slot" key={slot} aria-label={`İlan görseli ${slot}`}>
          <div className="image-placeholder" />
        </section>
      ))}
    </main>
  );
}
