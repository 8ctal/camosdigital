import type { Metadata } from "next";
import { PortfolioPageView } from "@/components/pages/PortfolioPageView";

export const metadata: Metadata = {
  title: "Work — Web design, e-commerce and apps | CAMOS Digital",
  description:
    "Eighteen demo digital products — brands, online stores, landing pages and platforms — built with the same system we'd use for your project.",
  alternates: {
    canonical: "/en/work",
    languages: { es: "/portafolio", en: "/en/work" },
  },
};

export default function Page() {
  return <PortfolioPageView locale="en" />;
}
