import type { BlogPost } from "@/lib/blog/posts";
import type { Locale } from "@/lib/i18n";

export function formatPostDate(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleDateString(
    locale === "es" ? "es-CO" : "en-US",
    { day: "numeric", month: "short", year: "numeric" },
  );
}

/**
 * One post as a card, linking into the article. Server component; used by the
 * blog index and the landing preview. `basePath` is "/blog" (es) or
 * "/en/blog" (en).
 */
export function PostCard({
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

  return (
    <a
      href={`${basePath}/${post.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-line-dark bg-paper2 p-6 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-accent hover:shadow-[0_28px_60px_-40px_rgba(82,62,237,0.5)]"
    >
      <p className="annotation">
        {formatPostDate(post.date, locale)} · {post.readingMinutes} {minLabel}
      </p>
      <h3 className="text-h3 mt-4 font-bold text-ink0">{c.title}</h3>
      <p className="mt-3 flex-1 text-[0.9rem] leading-relaxed text-ink1">
        {c.excerpt}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {post.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-line-dark bg-paper0 px-3 py-1 text-[0.6875rem] tracking-[0.06em] text-ink2"
          >
            {tag}
          </span>
        ))}
        <span className="ml-auto text-[0.8rem] font-semibold text-accent">
          <span className="transition-[margin] duration-300 group-hover:mr-1">
            {locale === "es" ? "leer" : "read"}
          </span>
          <span aria-hidden="true">→</span>
        </span>
      </div>
    </a>
  );
}
