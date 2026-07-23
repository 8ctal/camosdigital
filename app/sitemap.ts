import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog/posts";
import { SITE_URL } from "@/lib/site";

/** required by `output: export` — the sitemap is generated at build time */
export const dynamic = "force-static";

/**
 * The crawl map. A clean, complete sitemap is one of the things Google leans
 * on when it decides whether to show sitelinks under the main result, so both
 * locales and every article are listed with honest priorities.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const lastPost = posts[0]?.date ?? new Date().toISOString();

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: lastPost,
      changeFrequency: "monthly",
      priority: 1,
      alternates: { languages: { es: `${SITE_URL}/`, en: `${SITE_URL}/en/` } },
    },
    {
      url: `${SITE_URL}/en/`,
      lastModified: lastPost,
      changeFrequency: "monthly",
      priority: 0.9,
      alternates: { languages: { es: `${SITE_URL}/`, en: `${SITE_URL}/en/` } },
    },
    {
      url: `${SITE_URL}/blog/`,
      lastModified: lastPost,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/en/blog/`,
      lastModified: lastPost,
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  for (const post of posts) {
    entries.push({
      url: `${SITE_URL}/blog/${post.slug}/`,
      lastModified: post.date,
      changeFrequency: "yearly",
      priority: 0.6,
      alternates: {
        languages: {
          es: `${SITE_URL}/blog/${post.slug}/`,
          en: `${SITE_URL}/en/blog/${post.slug}/`,
        },
      },
    });
    entries.push({
      url: `${SITE_URL}/en/blog/${post.slug}/`,
      lastModified: post.date,
      changeFrequency: "yearly",
      priority: 0.5,
    });
  }

  return entries;
}
