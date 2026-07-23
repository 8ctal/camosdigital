import type { Metadata } from "next";
import { BlogListPage } from "@/components/blog/BlogListPage";

export const metadata: Metadata = {
  title: "Notas — CAMOS Digital",
  description:
    "Marca, software, SEO y GEO: notas del estudio para que te encuentren en Google y en las IA, y decidas con criterio.",
  alternates: {
    canonical: "/blog",
    languages: { es: "/blog", en: "/en/blog" },
  },
};

export default function Page() {
  return <BlogListPage locale="es" basePath="/blog" />;
}
