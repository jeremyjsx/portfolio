import { aboutPage } from "@/lib/about/about";
import { markdownPathFor } from "@/lib/agents/markdown-path";
import { getProjectCaseStudy } from "@/lib/projects/cases";
import { getProjectBySlug, projects } from "@/lib/projects/projects";
import { getAgentBriefMarkdown } from "@/lib/site/agent-brief";
import {
  getInfoPage,
  infoPageMarkdown,
  infoPageSlugs,
} from "@/lib/site/info-pages";
import { SITE_URL, site } from "@/lib/site/site";
import {
  formatPostDate,
  getPublishedWritingPost,
  getWritingEntries,
  listPublishedWritingPosts,
} from "@/lib/writing/posts";

/** Every public HTML page path. Feeds the sitemap and /md prerendering. */
export function listPagePaths(): string[] {
  return [
    "/",
    "/about",
    "/projects",
    ...projects.map((p) => `/projects/${p.slug}`),
    "/writing",
    ...listPublishedWritingPosts().map((p) => `/writing/${p.slug}`),
    ...infoPageSlugs.map((slug) => `/${slug}`),
  ];
}

const MEDIA_SLOT = /\n*<!--\s*MEDIA_SLOT:\s*[\w-]+\s*-->\n*/g;

function aboutMarkdown(): string {
  const sections = aboutPage.sections
    .map((s) => `## ${s.title}\n\n${s.paragraphs.join("\n\n")}`)
    .join("\n\n");
  return `# ${aboutPage.title}\n\n> ${aboutPage.lead}\n\n${sections}\n`;
}

function projectsMarkdown(): string {
  const items = projects
    .map(
      (p) =>
        `- [${p.name}](${SITE_URL}${markdownPathFor(`/projects/${p.slug}`)}) (${p.category}): ${p.description} Stack: ${p.stack.join(", ")}.`,
    )
    .join("\n");
  return `# Projects\n\n> Selected projects by ${site.fullName}: production backends, side experiments, and open source tooling.\n\n${items}\n`;
}

function projectMarkdown(slug: string): string | null {
  const project = getProjectBySlug(slug);
  const caseStudy = getProjectCaseStudy(slug);
  if (!project || !caseStudy) return null;

  const links = [
    project.href ? `- Source: ${project.href}` : null,
    ...(project.sites ?? []).map((s) => `- ${s.label}: ${s.href}`),
    `- HTML: ${SITE_URL}/projects/${slug}`,
  ]
    .filter(Boolean)
    .join("\n");

  // The case study already starts with an H1; drop inline component slots.
  const body = caseStudy.replace(MEDIA_SLOT, "\n\n").trim();
  return `${body}\n\n## Project facts\n\n- Category: ${project.category}\n- Stack: ${project.stack.join(", ")}\n${links}\n`;
}

function writingMarkdown(): string {
  const items = getWritingEntries()
    .map(
      (e) =>
        `- [${e.title}](${SITE_URL}${markdownPathFor(e.href)}) (${e.date}, ${e.readingMinutes} min): ${e.excerpt}`,
    )
    .join("\n");
  return `# Writing\n\n> Notes by ${site.fullName} on backend craft: APIs, data, and the operational side of shipping services.\n\n${items || "No published posts yet."}\n`;
}

function postMarkdown(slug: string): string | null {
  const post = getPublishedWritingPost(slug);
  if (!post) return null;
  return `# ${post.title}\n\n> ${post.excerpt}\n\nBy ${site.fullName} · ${formatPostDate(post.date)} · ${SITE_URL}/writing/${slug}\n\n${post.content.trim()}\n`;
}

/** Markdown for a page path (e.g. `/writing/foo`), or null if no such page. */
export function getPageMarkdown(pagePath: string): string | null {
  const segments = pagePath.split("/").filter(Boolean);
  const [first, second, ...rest] = segments;
  if (rest.length > 0) return null;

  if (!first) return getAgentBriefMarkdown();
  if (first === "about" && !second) return aboutMarkdown();
  if (first === "projects") return second ? projectMarkdown(second) : projectsMarkdown();
  if (first === "writing") return second ? postMarkdown(second) : writingMarkdown();
  if ((infoPageSlugs as string[]).includes(first) && !second) {
    return infoPageMarkdown(getInfoPage(first as (typeof infoPageSlugs)[number]));
  }
  return null;
}

/** Short recovery page for agents that hit a path that does not exist. */
export function notFoundMarkdown(pagePath: string): string {
  const pages = listPagePaths()
    .filter((p) => !p.startsWith("/writing/") && !p.startsWith("/projects/"))
    .map((p) => `- [${p === "/" ? "Home" : p.slice(1)}](${SITE_URL}${markdownPathFor(p)})`)
    .join("\n");

  return `# 404 Not Found

> Nothing exists at \`${pagePath}\` on ${SITE_URL.replace("https://", "")}.

Where to look next:

- [Sitemap](${SITE_URL}/sitemap.xml): every page URL
- [llms.txt](${SITE_URL}/llms.txt): index of this site for agents
- [OpenAPI spec](${SITE_URL}/openapi.json): the public API

Main pages (Markdown):

${pages}
`;
}
