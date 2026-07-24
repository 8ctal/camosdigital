import type { Locale } from "@/lib/i18n";
import {
  CONTACT_EMAIL,
  FACEBOOK_URL,
  INSTAGRAM_URL,
  SITE_URL,
} from "@/lib/site";

/**
 * Site-level structured data. Google decides sitelinks on its own, but it
 * leans on a clear identity and a named navigation to do it: Organization
 * (who we are, where to reach us, our real profiles) plus WebSite and a
 * SiteNavigationElement naming the sections we'd want surfaced under the main
 * result. Server component — static, first-party JSON only.
 */

const NAV = {
  es: [
    { name: "Servicios", path: "/servicios/" },
    { name: "Portafolio", path: "/portafolio/" },
    { name: "Cotización", path: "/cotizacion/" },
    { name: "Proceso", path: "/#process" },
    { name: "Testimonios", path: "/#testimonials" },
    { name: "Notas", path: "/blog/" },
    { name: "Contacto", path: "/#contact" },
  ],
  en: [
    { name: "Services", path: "/en/services/" },
    { name: "Work", path: "/en/work/" },
    { name: "Quote", path: "/en/quote/" },
    { name: "Process", path: "/en/#process" },
    { name: "Testimonials", path: "/en/#testimonials" },
    { name: "Notes", path: "/en/blog/" },
    { name: "Contact", path: "/en/#contact" },
  ],
} as const;

const DESCRIPTION = {
  es: "Estudio digital: branding, software a medida (web, e-commerce y apps móviles) y marketing con SEO, GEO y campañas.",
  en: "Digital studio: branding, custom software (web, e-commerce and mobile apps) and marketing with SEO, GEO and campaigns.",
} as const;

export function StructuredData({ locale }: { locale: Locale }) {
  const home = locale === "es" ? `${SITE_URL}/` : `${SITE_URL}/en/`;

  const graph = [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "CAMOS Digital",
      url: SITE_URL,
      email: CONTACT_EMAIL,
      description: DESCRIPTION[locale],
      // the brand mark Google can attach to the result; raster, since its
      // logo guidelines still treat SVG as unreliable
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo.png`,
        width: 512,
        height: 512,
      },
      areaServed: ["CO", "LATAM"],
      sameAs: [FACEBOOK_URL, INSTAGRAM_URL],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: home,
      name: "CAMOS Digital",
      description: DESCRIPTION[locale],
      inLanguage: locale === "es" ? "es-CO" : "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    ...NAV[locale].map((item) => ({
      "@type": "SiteNavigationElement",
      name: item.name,
      url: `${SITE_URL}${item.path}`,
    })),
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }),
      }}
    />
  );
}
