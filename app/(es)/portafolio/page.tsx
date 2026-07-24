import type { Metadata } from "next";
import { PortfolioPageView } from "@/components/pages/PortfolioPageView";

export const metadata: Metadata = {
  title: "Portafolio — Diseño web, e-commerce y apps | CAMOS Digital",
  description:
    "Dieciocho productos digitales de demostración — marcas, tiendas online, landing pages y plataformas — construidos con el mismo sistema que usaríamos para tu proyecto.",
  alternates: {
    canonical: "/portafolio",
    languages: { es: "/portafolio", en: "/en/work" },
  },
};

export default function Page() {
  return <PortfolioPageView locale="es" />;
}
