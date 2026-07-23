"use client";

import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { PostCard } from "@/components/blog/PostCard";
import { localePath, useLocale } from "@/lib/i18n";
import { getAllPosts } from "@/lib/blog/posts";

const COPY = {
  es: {
    label: "notas",
    heading: "Ideas que también trabajan por ti.",
    body: "Escribimos sobre marca, software, SEO y GEO — para que te encuentren en Google y en las IA, y para que decidas con criterio.",
    all: "ver todas las notas",
  },
  en: {
    label: "notes",
    heading: "Ideas that also work for you.",
    body: "We write about brand, software, SEO and GEO — so you get found on Google and in AI answers, and decide with real criteria.",
    all: "see all notes",
  },
} as const;

/**
 * The three latest posts on the landing — internal links that feed SEO/GEO
 * and hand visitors real value. Full archive lives at /blog (/en/blog).
 */
export function BlogPreview() {
  const locale = useLocale();
  const t = COPY[locale];
  const base = `${localePath(locale) === "/" ? "" : localePath(locale)}/blog`;
  const posts = getAllPosts().slice(0, 3);

  return (
    <section id="notes" data-surface="light" className="section bg-paper0">
      <div className="section-inner">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl max-sm:text-center">
            <SectionLabel>{t.label}</SectionLabel>
            <h2 data-reveal className="text-h2 mt-6 font-bold text-ink0">
              {t.heading}
            </h2>
            <p data-reveal className="mt-6 text-ink1">
              {t.body}
            </p>
          </div>
          <a
            data-reveal
            href={base}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-line-dark px-5 text-[0.85rem] text-ink1 transition-colors duration-200 hover:border-accent hover:text-ink0 max-sm:mx-auto"
          >
            {t.all}
            <span aria-hidden="true">→</span>
          </a>
        </Reveal>

        <Reveal className="mt-14 grid gap-5 md:grid-cols-3">
          {posts.map((post) => (
            <div key={post.slug} data-reveal className="h-full">
              <PostCard post={post} locale={locale} basePath={base} />
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
