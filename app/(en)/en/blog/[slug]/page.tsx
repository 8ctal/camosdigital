import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArticlePage } from "@/components/blog/BlogArticlePage";
import { getAllPosts, getPostBySlug } from "@/lib/blog/posts";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};
  const c = post.en;
  return {
    title: `${c.title} — CAMOS Digital`,
    description: c.excerpt,
    alternates: {
      canonical: `/en/blog/${slug}`,
      languages: { es: `/blog/${slug}`, en: `/en/blog/${slug}` },
    },
    openGraph: { title: c.title, description: c.excerpt, type: "article" },
  };
}

export default async function Page({ params }: Params) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();
  return <BlogArticlePage post={post} locale="en" basePath="/en/blog" />;
}
