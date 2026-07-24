import type { Metadata } from "next";
import { QuotePageView } from "@/components/pages/QuotePageView";

export const metadata: Metadata = {
  title: "Quote — Proposal and fixed price in 48h | CAMOS Digital",
  description:
    "Build your quote in a minute: tick what you need and get a proposal with closed scope and a fixed price within 48 business hours. No endless meetings.",
  alternates: {
    canonical: "/en/quote",
    languages: { es: "/cotizacion", en: "/en/quote" },
  },
};

export default function Page() {
  return <QuotePageView locale="en" />;
}
