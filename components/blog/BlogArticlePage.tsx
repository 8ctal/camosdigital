import { BlogChrome } from "@/components/blog/BlogChrome";
import { PostBody } from "@/components/blog/PostBody";
import { formatPostDate } from "@/components/blog/PostCard";
import type { BlogPost } from "@/lib/blog/posts";
import type { Locale } from "@/lib/i18n";

/** One article. Shared by the es and en post routes; carries Article JSON-LD. */
export function BlogArticlePage({
  post,
  locale,
  basePath,
}: {
  post: BlogPost;
  locale: Locale;
  basePath: string;
}) {
  const c = post[locale];
  const minLabel = locale === "es" ? "min de lectura" : "min read";
  const backLabel = locale === "es" ? "todas las notas" : "all notes";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: c.title,
    description: c.excerpt,
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: locale === "es" ? "es-CO" : "en",
    keywords: post.tags.join(", "),
    author: { "@type": "Organization", name: "CAMOS Digital" },
    publisher: { "@type": "Organization", name: "CAMOS Digital" },
  };

  return (
    <BlogChrome locale={locale}>
      <article className="section">
        <div className="mx-auto max-w-2xl px-[var(--spacing-gutter)]">
          <script
            type="application/ld+json"
            // first-party static content only — no user input reaches this
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />

          <a
            href={basePath}
            className="annotation inline-flex items-center gap-1.5 text-ink1 transition-colors duration-200 hover:text-ink0"
          >
            ← {backLabel}
          </a>

          <p className="annotation mt-8">
            {formatPostDate(post.date, locale)} · {post.readingMinutes} {minLabel}
          </p>

          <h1 className="text-h2 mt-4 font-bold text-ink0">{c.title}</h1>

          <p className="mt-6 text-[1.15rem] leading-relaxed text-ink1">
            {c.excerpt}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line-dark bg-paper2 px-3 py-1 text-[0.6875rem] tracking-[0.06em] text-ink2"
              >
                {tag}
              </span>
            ))}
          </div>

          <PostBody blocks={c.body} />
        </div>
      </article>
    </BlogChrome>
  );
}
