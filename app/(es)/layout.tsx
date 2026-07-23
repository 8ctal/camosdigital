import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "../globals.css";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { StructuredData } from "@/components/seo/StructuredData";
import { LocaleProvider } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

/* the one typeface. Gilroy is the owner's pick but it's a commercial family —
   Poppins is the closest open geometric stand-in; drop licensed Gilroy
   woff2 files into public/fonts and swap this for next/font/local. */
const brand = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-brand",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "CAMOS Digital — Construimos inteligencia digital",
  description:
    "Estudio digital AI-first: branding, software a medida (web, e-commerce y apps móviles) y marketing digital con SEO, GEO y automatización con IA.",
  keywords: [
    "agencia digital",
    "branding",
    "software a medida",
    "desarrollo de apps móviles",
    "desarrollo web",
    "e-commerce",
    "marketing digital",
    "SEO",
    "GEO",
    "automatización con IA",
  ],
  alternates: {
    canonical: "/",
    languages: { es: "/", en: "/en" },
  },
  openGraph: {
    title: "CAMOS Digital — Construimos inteligencia digital",
    description:
      "Branding, software a medida y marketing digital para pymes de Colombia y LATAM.",
    type: "website",
    locale: "es_CO",
    siteName: "CAMOS Digital",
  },
  twitter: {
    card: "summary_large_image",
    title: "CAMOS Digital — Construimos inteligencia digital",
    description:
      "Branding, software a medida y marketing digital para pymes de Colombia y LATAM.",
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
    <html lang="es" className={`${brand.variable} h-full`}>
      {/* suppressHydrationWarning: browser extensions (ColorZilla et al.)
          inject attributes on <body> before React hydrates */}
      <body className="min-h-full bg-bg0 text-txt1" suppressHydrationWarning>
        <StructuredData locale="es" />
        <LocaleProvider locale="es">
          <SmoothScroll>{children}</SmoothScroll>
        </LocaleProvider>
      </body>
    </html>
  );
}
