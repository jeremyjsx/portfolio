import { describe, expect, it } from "vitest";

/**
 * Runs against a live server: `E2E_BASE_URL=http://localhost:3000 npm run test:e2e`
 * (after `npm run build && npm start`), or against production.
 */
const BASE = process.env.E2E_BASE_URL?.replace(/\/$/, "");
const get = (path: string, init?: RequestInit) =>
  fetch(`${BASE}${path}`, { redirect: "manual", ...init });
/** `Vary` lists `Accept` itself (not just `Accept-Encoding`). */
const VARY_ACCEPT = /(^|,)\s*accept\s*(,|$)/i;

describe.skipIf(!BASE)("agent readiness (live)", () => {
  describe("markdown negotiation", () => {
    it.each(["/", "/about", "/writing", "/projects/entries", "/privacy"])(
      "%s serves Markdown for Accept: text/markdown",
      async (path) => {
        const res = await get(path, { headers: { Accept: "text/markdown" } });
        expect(res.status).toBe(200);
        expect(res.headers.get("content-type")).toMatch(/^text\/markdown/);
        expect(res.headers.get("vary")).toMatch(VARY_ACCEPT);
        expect(await res.text()).toMatch(/^# /);
      },
    );

    it("prefers Markdown on a q=1 tie listed first", async () => {
      const res = await get("/about", {
        headers: { Accept: "text/markdown, text/html, */*" },
      });
      expect(res.headers.get("content-type")).toMatch(/^text\/markdown/);
    });

    // Next.js's app-page runtime calls res.setHeader("Vary", ...) on HTML,
    // replacing any Vary from proxy or next.config, so only the Markdown
    // variant can carry `Vary: Accept`. Pages are `max-age=0, must-revalidate`.
    it("keeps HTML for browsers", async () => {
      const res = await get("/about", {
        headers: {
          Accept: "text/html,application/xhtml+xml,*/*;q=0.8",
        },
      });
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toMatch(/^text\/html/);
    });

    it("answers 406 when neither HTML nor Markdown is acceptable", async () => {
      const res = await get("/about", { headers: { Accept: "application/json" } });
      expect(res.status).toBe(406);
      expect(res.headers.get("vary")).toMatch(VARY_ACCEPT);
    });

    it("advertised Markdown alternates resolve", async () => {
      const html = await (await get("/about")).text();
      const href = html.match(
        /<link[^>]+rel="alternate"[^>]+type="text\/markdown"[^>]+href="([^"]+)"|<link[^>]+type="text\/markdown"[^>]+href="([^"]+)"/,
      );
      expect(href).not.toBeNull();
      const url = new URL(href![1] ?? href![2]);
      const res = await get(url.pathname);
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toMatch(/^text\/markdown/);
    });
  });

  describe("404s", () => {
    it("HTML 404 is a real 404 with recovery links", async () => {
      const res = await get("/definitely-not-a-page");
      expect(res.status).toBe(404);
      const html = await res.text();
      expect(html).toContain('href="/sitemap.xml"');
      expect(html).toContain('href="/llms.txt"');
    });

    it.each(["/definitely-not-a-page", "/writing/nope"])(
      "%s returns a Markdown 404 body to agents",
      async (path) => {
        const res = await get(path, { headers: { Accept: "text/markdown" } });
        expect(res.status).toBe(404);
        expect(res.headers.get("content-type")).toMatch(/^text\/markdown/);
        expect(await res.text()).toContain("/sitemap.xml");
      },
    );

    it("dynamic page 404s are real 404s", async () => {
      expect((await get("/writing/nope")).status).toBe(404);
      expect((await get("/projects/nope")).status).toBe(404);
    });
  });

  describe("API", () => {
    it("publishes OpenAPI 3.1 at /openapi.json", async () => {
      const res = await get("/openapi.json");
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toMatch(/application\/json/);
      expect((await res.json()).openapi).toBe("3.1.0");
    });

    it("lists endpoints at /api", async () => {
      const body = await (await get("/api")).json();
      expect(body.openapi).toMatch(/\/openapi\.json$/);
      expect(body.endpoints.length).toBeGreaterThan(0);
    });

    it.each([
      ["GET", "/api/nope", 404, "not_found"],
      ["GET", "/api/claps/nope", 404, "post_not_found"],
      ["POST", "/api/views/nope", 404, "post_not_found"],
      ["DELETE", "/api/claps/nope", 405, "method_not_allowed"],
      ["GET", "/api/views/nope", 405, "method_not_allowed"],
    ])("%s %s -> %i problem+json", async (method, path, status, code) => {
      const res = await get(path, { method });
      expect(res.status).toBe(status);
      expect(res.headers.get("content-type")).toMatch(/application\/problem\+json/);
      const body = await res.json();
      expect(body).toMatchObject({ status, code });
      expect(body.hint).toBeTruthy();
    });

    it("serves an RFC 9727 API catalog", async () => {
      const res = await get("/.well-known/api-catalog");
      expect(res.headers.get("content-type")).toMatch(/^application\/linkset\+json/);
      const body = await res.json();
      expect(body.linkset[0]["service-desc"][0].href).toMatch(/\/openapi\.json$/);
    });
  });

  describe("discovery files", () => {
    it("sitemap.xml lists pages with lastmod", async () => {
      const res = await get("/sitemap.xml");
      expect(res.status).toBe(200);
      const xml = await res.text();
      expect(xml).toContain("<urlset");
      expect(xml).toContain("https://0xjeremy.com/privacy</loc>");
      expect(xml).toContain("<lastmod>");
    });

    it("robots.txt points at the sitemap", async () => {
      const text = await (await get("/robots.txt")).text();
      expect(text).toContain("Sitemap: https://0xjeremy.com/sitemap.xml");
    });

    it.each(["/llms.txt", "/llms-full.txt"])("%s is served", async (path) => {
      const res = await get(path);
      expect(res.status).toBe(200);
      expect(await res.text()).toMatch(/^# /);
    });
  });

  describe("homepage metadata", () => {
    it("has canonical, lang, og tags, JSON-LD, and docs links", async () => {
      const html = await (await get("/")).text();
      expect(html).toMatch(/<html[^>]+lang="en"/);
      expect(html).toMatch(/<link rel="canonical" href="https:\/\/0xjeremy\.com"/);
      expect(html).toContain('property="og:image"');
      expect(html).toContain('property="og:type"');
      const ld = html.match(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
      );
      expect(ld).not.toBeNull();
      const graph = JSON.parse(ld![1])["@graph"];
      expect(graph.some((n: { "@type": string }) => n["@type"] === "Person")).toBe(
        true,
      );
      for (const href of ["/developers", "/contact", "/privacy", "/llms.txt"]) {
        expect(html).toContain(`href="${href}"`);
      }
    });

    it.each(["/contact", "/privacy", "/developers"])("%s is a 200 page", async (path) => {
      const res = await get(path);
      expect(res.status).toBe(200);
      expect(await res.text()).toContain(`<link rel="canonical" href="https://0xjeremy.com${path}"`);
    });
  });
});
