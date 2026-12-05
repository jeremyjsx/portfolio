import type { MetadataRoute } from "next";
import { listPagePaths } from "@/lib/agents/page-markdown";
import { SITE_URL } from "@/lib/site/site";
import { listPublishedWritingPosts } from "@/lib/writing/posts";

/**
 * Sitemap entries for every public page. `lastModified` is only set where the
 * content carries a real date (posts, and pages that list them).
 */
export function getSitemapEntries(): MetadataRoute.Sitemap {
  const posts = listPublishedWritingPosts();
  const postDates = new Map(posts.map((p) => [`/writing/${p.slug}`, p.date]));
  const latestPost = posts[0]?.date;

  return listPagePaths().map((path) => {
    const date =
      postDates.get(path) ??
      (path === "/" || path === "/writing" ? latestPost : undefined);
    return {
      url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
      ...(date ? { lastModified: date } : {}),
    };
  });
}
