import type { Metadata } from "next";
import { ServicesPageView } from "@/components/pages/ServicesPageView";

export const metadata: Metadata = {
  title: "Services — Branding, custom software and marketing | CAMOS Digital",
  description:
    "Brand design, custom software development (web, e-commerce, mobile apps, chatbots) and marketing with SEO, GEO and campaigns. One system, three moves.",
  alternates: {
    canonical: "/en/services",
    languages: { es: "/servicios", en: "/en/services" },
  },
};

export default function Page() {
  return <ServicesPageView locale="en" />;
}
