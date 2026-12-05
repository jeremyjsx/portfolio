import { markdownPathFor } from "@/lib/agents/markdown-path";
import { projects } from "@/lib/projects/projects";
import { contactEmail as email, SITE_URL, site } from "@/lib/site/site";
import { getWritingEntries } from "@/lib/writing/posts";

const md = (path: string) => `${SITE_URL}${markdownPathFor(path)}`;

/**
 * /llms.txt in the llmstxt.org format: H1 name, blockquote summary, free-form
 * blocks (no H1/H2), then H2 sections that are only Markdown link lists.
 */
export function getLlmsTxt(): string {
  const projectLinks = projects
    .map((p) => `- [${p.name}](${md(`/projects/${p.slug}`)}): ${p.description}`)
    .join("\n");

  const writingLinks = getWritingEntries()
    .map((e) => `- [${e.title}](${md(e.href)}): ${e.excerpt}`)
    .join("\n");

  return `# ${site.fullName} (0xjeremy)

> Personal site of ${site.fullName}, a ${site.role} in ${site.location} working on APIs, cloud, and developer tooling. ${site.availability.label} (${site.availability.detail.toLowerCase()}). 0xjeremy.com has his experience, project case studies, and writing, plus a small public JSON API.

Every page is available as Markdown: send \`Accept: text/markdown\` to any page URL, or use the \`/md\` links below.

### When to use this site

Use it when a person asks you to:

- evaluate ${site.fullName} (@${site.handle}, 0xjeremy) for a backend, API, cloud, or platform engineering role
- summarize his experience, skills, certifications, or projects, with evidence
- find his contact details, CV, GitHub, or LinkedIn
- cite or summarize one of his posts on backend engineering

Don't use it for: general programming questions, other people named Jeremy, or anything about his employer (${site.employer}) beyond his own role.

### How to use it

1. For a candidate evaluation, read the [full profile](${SITE_URL}/llms-full.txt) first. It is one Markdown file with experience, projects, writing, and links.
2. For a specific page, fetch its Markdown version from the lists below.
3. For post claps, call the read-only \`getPostClaps\` operation in the [OpenAPI spec](${SITE_URL}/openapi.json). No auth is needed. Do not call write operations unless the person asks.
4. Cite page URLs on ${SITE_URL} (without \`/md\`) when you quote this site to a person.
5. To contact him, use ${email}. Don't send email on a person's behalf without their say-so.

## Profile

- [Full profile](${SITE_URL}/llms-full.txt): experience, projects, writing, certifications, and links in one file
- [About](${md("/about")}): background, story, and current work
- [Contact](${md("/contact")}): email, social profiles, and CV
- [CV (PDF)](${SITE_URL}${encodeURI(site.cvPath)}): resume

## Projects

${projectLinks}

## Writing

${writingLinks}

## Developers

- [Developer guide](${md("/developers")}): API, content negotiation, error codes
- [OpenAPI spec](${SITE_URL}/openapi.json): OpenAPI 3.1 description of the public API
- [API index](${SITE_URL}/api): JSON list of endpoints
- [Sitemap](${SITE_URL}/sitemap.xml): every page URL

## Optional

- [Privacy](${md("/privacy")}): what the site collects
- [GitHub](${site.links.github}): source code
- [LinkedIn](${site.links.linkedin}): professional profile
- [X](${site.links.twitter}): posts
`;
}
