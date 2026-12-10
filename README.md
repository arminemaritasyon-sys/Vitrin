# Vitrin

Next.js tabanlı, Türkçe ve SEO odaklı ilan vitrini.

## Geliştirme

`npm install` ardından `npm run dev`.

## SEO

- `/robots.txt` ve `/sitemap.xml` Next.js metadata route'larıyla üretilir.
- Canonical ve ilan bazlı metadata, gerçek ilan/veri modeli eklendiğinde genişletilecektir.
- `NEXT_PUBLIC_SITE_URL` canlı alan adıyla ayarlanmalıdır.

Anahtar kelime paneli için kimlik doğrulama ve kalıcı veritabanı entegrasyonu sonraki aşamada yapılmalıdır.
