import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "Vitrin", template: "%s | Vitrin" },
  description: "Aradığınız ilanları Vitrin'de keşfedin.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://vitrin.vercel.app"),
  applicationName: "Vitrin",
  robots: { index: true, follow: true },
  verification: {
    google: "B8atifTgWdXWaajvR-wRWkVZ5L6OpaxGKc77n5KPX5k",
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "Vitrin",
    title: "Vitrin",
    description: "İlanları keşfedin, doğrudan iletişime geçin.",
  },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <head>
        <link
          rel="amphtml"
          href={`${process.env.NEXT_PUBLIC_SITE_URL || "https://vitrin.vercel.app"}/amp`}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
