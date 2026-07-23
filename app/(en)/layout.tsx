import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "../globals.css";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { StructuredData } from "@/components/seo/StructuredData";
import { LocaleProvider } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

/* the one typeface — see the (es) layout note: Gilroy slot, Poppins stand-in */
const brand = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-brand",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "CAMOS Digital — We build digital intelligence",
  description:
    "AI-first digital studio: branding, custom software (web, e-commerce and mobile apps) and digital marketing with SEO, GEO and AI automation.",
  keywords: [
    "digital agency",
    "branding",
    "custom software",
    "mobile app development",
    "web development",
    "e-commerce",
    "digital marketing",
    "SEO",
    "GEO",
    "AI automation",
  ],
  alternates: {
    canonical: "/en",
    languages: { es: "/", en: "/en" },
  },
  openGraph: {
    title: "CAMOS Digital — We build digital intelligence",
    description:
      "Branding, custom software and digital marketing for SMBs in Colombia and LATAM.",
    type: "website",
    locale: "en_US",
    siteName: "CAMOS Digital",
  },
  twitter: {
    card: "summary_large_image",
    title: "CAMOS Digital — We build digital intelligence",
    description:
      "Branding, custom software and digital marketing for SMBs in Colombia and LATAM.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0b0d",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${brand.variable} h-full`}>
      {/* suppressHydrationWarning: browser extensions (ColorZilla et al.)
          inject attributes on <body> before React hydrates */}
      <body className="min-h-full bg-bg0 text-txt1" suppressHydrationWarning>
        <StructuredData locale="en" />
        <LocaleProvider locale="en">
          <SmoothScroll>{children}</SmoothScroll>
        </LocaleProvider>
      </body>
    </html>
  );
}
