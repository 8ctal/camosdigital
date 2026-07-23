import { BlogChrome } from "@/components/blog/BlogChrome";
import { PostCard } from "@/components/blog/PostCard";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { getAllPosts } from "@/lib/blog/posts";
import type { Locale } from "@/lib/i18n";

const COPY = {
  es: {
    label: "notas",
    heading: "Notas del estudio.",
    body: "Marca, software, SEO y GEO — lo que sabemos, sin humo, para que decidas mejor.",
  },
  en: {
    label: "notes",
    heading: "Studio notes.",
    body: "Brand, software, SEO and GEO — what we know, no smoke, so you decide better.",
  },
} as const;

/** The full archive. Shared by the es (/blog) and en (/en/blog) routes. */
export function BlogListPage({
  locale,
  basePath,
}: {
  locale: Locale;
  basePath: string;
}) {
  const t = COPY[locale];
  const posts = getAllPosts();

  return (
    <BlogChrome locale={locale}>
      <section className="section">
        <div className="section-inner">
          <SectionLabel>{t.label}</SectionLabel>
          <h1 className="text-h2 mt-6 max-w-3xl font-bold text-ink0">
            {t.heading}
          </h1>
          <p className="mt-6 max-w-xl text-ink1">{t.body}</p>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {posts.map((post) => (
              <PostCard
                key={post.slug}
                post={post}
                locale={locale}
                basePath={basePath}
              />
            ))}
          </div>
        </div>
      </section>
    </BlogChrome>
  );
}
