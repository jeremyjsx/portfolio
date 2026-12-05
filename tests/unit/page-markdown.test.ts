import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { markdownPathFor } from "@/lib/agents/markdown-path";
import {
  getPageMarkdown,
  listPagePaths,
  notFoundMarkdown,
} from "@/lib/agents/page-markdown";
import { getWritingPost, listPublishedWritingPosts } from "@/lib/writing/posts";

describe("page markdown", () => {
  it("has a Markdown version, starting with an H1, for every page", () => {
    for (const pagePath of listPagePaths()) {
      const markdown = getPageMarkdown(pagePath);
      expect(markdown, pagePath).not.toBeNull();
      expect(markdown!.startsWith("# "), pagePath).toBe(true);
    }
  });

  it("lists the trust and developer pages", () => {
    expect(listPagePaths()).toEqual(
      expect.arrayContaining(["/", "/about", "/contact", "/privacy", "/developers"]),
    );
  });

  it("serves the post body without frontmatter", () => {
    const [post] = listPublishedWritingPosts();
    const markdown = getPageMarkdown(`/writing/${post.slug}`)!;
    expect(markdown).toContain(`# ${post.title}`);
    expect(markdown).not.toMatch(/^status:/m);
  });

  it("hides drafts and unknown paths", () => {
    const drafts = fs
      .readdirSync(path.join(process.cwd(), "content", "writing"))
      .map((f) => getWritingPost(f.replace(/\.md$/, "")))
      .filter((p) => p?.status === "draft");
    for (const draft of drafts) {
      expect(getPageMarkdown(`/writing/${draft!.slug}`)).toBeNull();
    }
    expect(getPageMarkdown("/nope")).toBeNull();
    expect(getPageMarkdown("/about/extra")).toBeNull();
    expect(getPageMarkdown("/projects/nope")).toBeNull();
    expect(getPageMarkdown("/a/b/c")).toBeNull();
  });

  it("strips component slots from case studies", () => {
    expect(getPageMarkdown("/projects/entries")).not.toContain("MEDIA_SLOT");
  });

  it("maps page paths to /md paths", () => {
    expect(markdownPathFor("/")).toBe("/md");
    expect(markdownPathFor("/about/")).toBe("/md/about");
  });

  it("gives 404s a recovery body", () => {
    const body = notFoundMarkdown("/missing");
    expect(body).toMatch(/^# 404 Not Found/);
    expect(body).toContain("`/missing`");
    expect(body).toContain("https://0xjeremy.com/sitemap.xml");
    expect(body).toContain("https://0xjeremy.com/llms.txt");
  });
});
