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
    // standalone service/portfolio/quote pages — the real URLs Google can
    // surface under the brand (hash anchors on the home page can't be sitelinks)
    {
      url: `${SITE_URL}/servicios/`,
      lastModified: lastPost,
      changeFrequency: "monthly",
      priority: 0.9,
      alternates: {
        languages: {
          es: `${SITE_URL}/servicios/`,
          en: `${SITE_URL}/en/services/`,
        },
      },
    },
    {
      url: `${SITE_URL}/en/services/`,
      lastModified: lastPost,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/portafolio/`,
      lastModified: lastPost,
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: {
        languages: {
          es: `${SITE_URL}/portafolio/`,
          en: `${SITE_URL}/en/work/`,
        },
      },
    },
    {
      url: `${SITE_URL}/en/work/`,
      lastModified: lastPost,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/cotizacion/`,
      lastModified: lastPost,
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: {
        languages: {
          es: `${SITE_URL}/cotizacion/`,
          en: `${SITE_URL}/en/quote/`,
        },
      },
    },
    {
      url: `${SITE_URL}/en/quote/`,
      lastModified: lastPost,
      changeFrequency: "monthly",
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
