import type { Metadata } from "next";
import { ServicesPageView } from "@/components/pages/ServicesPageView";

export const metadata: Metadata = {
  title: "Servicios — Branding, software a medida y marketing | CAMOS Digital",
  description:
    "Diseño de marca, desarrollo de software a medida (web, e-commerce, apps móviles, chatbots) y marketing con SEO, GEO y campañas. Un solo sistema, tres movimientos.",
  alternates: {
    canonical: "/servicios",
    languages: { es: "/servicios", en: "/en/services" },
  },
};

export default function Page() {
  return <ServicesPageView locale="es" />;
}
