import { describe, expect, it } from "vitest";
import { getInfoPage, infoPageSlugs } from "@/lib/site/info-pages";
import { pageAlternates } from "@/lib/site/page-metadata";
import { getSitemapEntries } from "@/lib/site/sitemap";
import { SITE_URL } from "@/lib/site/site";
import { getHomeJsonLd, serializeJsonLd } from "@/lib/site/structured-data";

describe("sitemap", () => {
  const entries = getSitemapEntries();

  it("lists absolute, unique URLs on the canonical origin", () => {
    const urls = entries.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) expect(url.startsWith(SITE_URL)).toBe(true);
    expect(urls).toContain(`${SITE_URL}/privacy`);
  });

  it("uses real ISO dates for lastmod where present", () => {
    const dated = entries.filter((e) => e.lastModified);
    expect(dated.length).toBeGreaterThan(0);
    for (const e of dated) {
      expect(String(e.lastModified)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe("JSON-LD", () => {
  const graph = getHomeJsonLd()["@graph"];
  const person = graph.find((n) => n["@type"] === "Person") as Record<
    string,
    unknown
  >;

  it("describes a Person with contactPoint, address, and sameAs", () => {
    expect(person).toMatchObject({
      name: "Jeremy Mosquera",
      url: SITE_URL,
      address: { "@type": "PostalAddress", addressCountry: "EC" },
      contactPoint: { "@type": "ContactPoint", contactType: expect.any(String) },
    });
    expect((person.sameAs as string[]).length).toBeGreaterThan(0);
  });

  it("serializes without a raw '<'", () => {
    expect(serializeJsonLd({ x: "</script>" })).toBe('{"x":"\\u003c/script>"}');
  });
});

describe("trust pages", () => {
  it.each(infoPageSlugs)("%s has at least 500 characters of content", (slug) => {
    expect(getInfoPage(slug).body.length).toBeGreaterThanOrEqual(500);
  });

  it("advertise a canonical URL and Markdown alternate", () => {
    expect(pageAlternates("/about")).toEqual({
      canonical: "/about",
      types: { "text/markdown": "/md/about" },
    });
  });
});
