import type { Metadata } from "next";
import { QuotePageView } from "@/components/pages/QuotePageView";

export const metadata: Metadata = {
  title: "Cotización — Propuesta y precio fijo en 48h | CAMOS Digital",
  description:
    "Arma tu cotización en un minuto: marca lo que necesitas y recibe una propuesta con alcance cerrado y precio fijo en 48 horas hábiles. Sin reuniones eternas.",
  alternates: {
    canonical: "/cotizacion",
    languages: { es: "/cotizacion", en: "/en/quote" },
  },
};

export default function Page() {
  return <QuotePageView locale="es" />;
}
