import { listApiOperations } from "@/lib/api/openapi";
import { CLAP_MAX_AMOUNT_PER_REQUEST } from "@/lib/writing/claps-constants";
import { contactEmail as email, SITE_URL, site, socialLinks } from "@/lib/site/site";

export type InfoPage = {
  slug: "developers" | "contact" | "privacy";
  /** Page <title> and H1 */
  title: string;
  /** Meta description and hero lead */
  lead: string;
  /** Markdown body (no H1); rendered on the page and served as text/markdown */
  body: string;
};


function developersBody(): string {
  const endpoints = listApiOperations()
    .map((op) => `| \`${op.method}\` | \`${op.path}\` | \`${op.operationId}\` | ${op.summary} |`)
    .join("\n");

  return `This site (0xjeremy) is a personal portfolio, but everything on it is readable by machines. There is no SDK, no API key, and no sandbox: the API is public, unauthenticated, and small.

## Machine-readable resources

| Resource | URL | Format |
| --- | --- | --- |
| llms.txt index | [${SITE_URL}/llms.txt](${SITE_URL}/llms.txt) | Markdown ([llmstxt.org](https://llmstxt.org)) |
| Full profile for agents | [${SITE_URL}/llms-full.txt](${SITE_URL}/llms-full.txt) | Markdown |
| OpenAPI spec | [${SITE_URL}/openapi.json](${SITE_URL}/openapi.json) | OpenAPI 3.1 JSON |
| API index | [${SITE_URL}/api](${SITE_URL}/api) | JSON |
| API catalog | [${SITE_URL}/.well-known/api-catalog](${SITE_URL}/.well-known/api-catalog) | RFC 9727 linkset |
| Sitemap | [${SITE_URL}/sitemap.xml](${SITE_URL}/sitemap.xml) | XML |

## Markdown for every page

Every page has a Markdown version. Ask for it with content negotiation:

\`\`\`bash
curl -H "Accept: text/markdown" ${SITE_URL}/about
\`\`\`

Or fetch the \`/md\` path directly, for example [${SITE_URL}/md/writing](${SITE_URL}/md/writing). Responses send \`Vary: Accept\`. A request that accepts neither HTML nor Markdown gets \`406 Not Acceptable\`. Unknown paths return \`404\` with a short Markdown page that points to the sitemap.

## API

Base URL: \`${SITE_URL}\`. No authentication. JSON in, JSON out.

| Method | Path | operationId | What it does |
| --- | --- | --- | --- |
${endpoints}

Read the clap count for a post:

\`\`\`bash
curl ${SITE_URL}/api/claps/idempotency-saved-my-api
# {"total":42,"mine":0}
\`\`\`

Add claps (1 to ${CLAP_MAX_AMOUNT_PER_REQUEST} per request):

\`\`\`bash
curl -X POST ${SITE_URL}/api/claps/idempotency-saved-my-api \\
  -H "Content-Type: application/json" \\
  -d '{"amount": 3}'
\`\`\`

The write endpoints exist for the site's own UI. Agents should only call them when a person asks.

## Errors

Errors use [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) problem details, served as \`application/problem+json\`:

\`\`\`json
{
  "type": "${SITE_URL}/developers#post_not_found",
  "title": "Not Found",
  "status": 404,
  "detail": "No published post with slug \\"nope\\".",
  "code": "post_not_found",
  "hint": "List published posts at ${SITE_URL}/writing ...",
  "docs": "${SITE_URL}/openapi.json"
}
\`\`\`

| code | Status | Meaning | What to do |
| --- | --- | --- | --- |
| \`not_found\` | 404 | No endpoint at that path | Check [/api](${SITE_URL}/api) for the endpoint list |
| \`post_not_found\` | 404 | The slug is not a published post | Take the slug from a URL on [/writing](${SITE_URL}/writing) |
| \`invalid_amount\` | 400 | \`amount\` outside 1 to ${CLAP_MAX_AMOUNT_PER_REQUEST} | Send a smaller integer |
| \`method_not_allowed\` | 405 | Wrong HTTP method | Use a method from the \`Allow\` header |
| \`service_unavailable\` | 503 | The counter store is down | Retry later |

## Contact

Questions about the API or the site: [${email}](mailto:${email}). See also [contact](${SITE_URL}/contact).`;
}

function contactBody(): string {
  const social = socialLinks
    .map((link) => `- ${link.label}: [${link.href.replace(/^https:\/\//, "")}](${link.href})`)
    .join("\n");

  return `I'm ${site.fullName}, a ${site.role} based in ${site.location}. Right now I'm ${site.availability.label.toLowerCase()} (${site.availability.detail.toLowerCase()}). If you're hiring, want to work on something together, or just want to talk about backend systems, email is the fastest way to reach me.

## Email

[${email}](mailto:${email})

A useful first message says who you are, what the role or project is, and what you need from me. For roles, a link to the job description and the team's stack is enough to start.

## Elsewhere

${social}
- GitHub: [github.com/${site.handle}](${site.links.github}), for code, issues, and pull requests on my open-source work

## Resume

A PDF copy of my CV is at [${SITE_URL}${encodeURI(site.cvPath)}](${SITE_URL}${encodeURI(site.cvPath)}).

## For recruiters' assistants

If you're using ChatGPT, Claude, or another assistant to evaluate my profile, point it at [${SITE_URL}/llms.txt](${SITE_URL}/llms.txt). It indexes everything on this site in plain Markdown.`;
}

function privacyBody(): string {
  return `This is a personal website. It has no accounts, no ads, and no newsletter, and it does not sell or share data. This page lists everything it collects.

## Analytics

The site uses [Vercel Web Analytics](https://vercel.com/docs/analytics/privacy-policy) and [Vercel Speed Insights](https://vercel.com/docs/speed-insights/privacy-policy) to count page views and measure page speed. Neither sets cookies. They record aggregate data such as the page path, referrer, country, browser, and device type. That data is not used to identify you.

## The visitor_id cookie

When you clap for a post or open one, the site sets a cookie named \`visitor_id\`. It holds a random ID that is not linked to your name, email, or any account. It is HttpOnly, limited to this site, and expires after one year. It is used for two things:

- capping how many times one visitor can clap for a post
- counting at most one view per visitor per day

## What is stored

Clap counts and view counts are stored in [Upstash Redis](https://upstash.com). For claps, that is a total per post and a count per \`visitor_id\`. For views, it is a total per post plus a list of the visitor IDs that viewed it that day, which is deleted after 48 hours. No IP addresses, names, or email addresses are stored.

## Hosting

The site is hosted on [Vercel](https://vercel.com/legal/privacy-policy), which keeps standard server logs (such as IP address and user agent) to run and secure the service.

## Your choices

You can block or delete the \`visitor_id\` cookie in your browser. The site still works; claps may just count you as a new visitor. To ask about or remove data tied to your visitor ID, email [${email}](mailto:${email}) with the cookie value.

## Changes

If this changes, this page is updated with it.`;
}

export function getInfoPage(slug: InfoPage["slug"]): InfoPage {
  switch (slug) {
    case "developers":
      return {
        slug,
        title: "Developers",
        lead: "Public API, OpenAPI spec, and machine-readable versions of every page on 0xjeremy.com.",
        body: developersBody(),
      };
    case "contact":
      return {
        slug,
        title: "Contact",
        lead: `How to reach ${site.fullName} about backend roles, projects, or a chat.`,
        body: contactBody(),
      };
    case "privacy":
      return {
        slug,
        title: "Privacy",
        lead: "What this site collects, why, and how to remove it.",
        body: privacyBody(),
      };
  }
}

export const infoPageSlugs: InfoPage["slug"][] = ["developers", "contact", "privacy"];

export function infoPageMarkdown(page: InfoPage): string {
  return `# ${page.title}\n\n> ${page.lead}\n\n${page.body}\n`;
}
