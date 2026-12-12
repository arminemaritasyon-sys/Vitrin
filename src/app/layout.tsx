import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://vitrin-fawn.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Antalya Escort ve Eskort İlanları | Vitrin",
    template: "%s | Vitrin",
  },
  description:
    "Antalya escort ve Antalya eskort ilan görsellerini Vitrin'de inceleyin. Yayındaki ilanlara göz atın ve ilan yayınlama talebinizi iletin.",
  applicationName: "Vitrin",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    google: "B8atifTgWdXWaajvR-wRWkVZ5L6OpaxGKc77n5KPX5k",
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "Vitrin",
    title: "Antalya Escort ve Eskort İlanları | Vitrin",
    description:
      "Antalya escort ve Antalya eskort ilan görsellerini Vitrin'de inceleyin.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Antalya Escort ve Eskort İlanları | Vitrin",
    description:
      "Antalya escort ve Antalya eskort ilan görsellerini Vitrin'de inceleyin.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Vitrin",
    url: siteUrl,
    inLanguage: "tr-TR",
  };

  return (
    <html lang="tr">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
