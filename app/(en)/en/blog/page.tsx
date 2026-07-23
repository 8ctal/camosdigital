import type { Metadata } from "next";
import { BlogListPage } from "@/components/blog/BlogListPage";

export const metadata: Metadata = {
  title: "Notes — CAMOS Digital",
  description:
    "Brand, software, SEO and GEO: studio notes so you get found on Google and in AI answers, and decide with real criteria.",
  alternates: {
    canonical: "/en/blog",
    languages: { es: "/blog", en: "/en/blog" },
  },
};

export default function Page() {
  return <BlogListPage locale="en" basePath="/en/blog" />;
}
