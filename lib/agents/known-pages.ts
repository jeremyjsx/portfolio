import { projects } from "@/lib/projects/projects";
import { listPublishedWritingPosts } from "@/lib/writing/posts";

let dynamicPages: Set<string> | null = null;

/**
 * Dynamic page routes stream a 200 shell before `notFound()` can run (Cache
 * Components), so the proxy checks slugs up front to send a real 404.
 * Returns false only for a slug under /writing or /projects that doesn't exist.
 */
export function isKnownPage(pathname: string): boolean {
  const segments = pathname.split("/").filter(Boolean);
  const [section, slug, ...rest] = segments;
  if (section !== "writing" && section !== "projects") return true;
  if (!slug) return true;
  if (rest.length > 0) return false;

  dynamicPages ??= new Set([
    ...projects.map((p) => `projects/${p.slug}`),
    ...listPublishedWritingPosts().map((p) => `writing/${p.slug}`),
  ]);
  return dynamicPages.has(`${section}/${slug}`);
}
