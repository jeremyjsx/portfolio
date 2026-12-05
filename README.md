# Portfolio

Personal site for [Jeremy Mosquera](https://0xjeremy.com) — backend engineer focused on APIs, cloud, and developer tooling.

![Open Graph](./app/opengraph-image.png)

**Live:** [0xjeremy.com](https://0xjeremy.com)

## Run locally

```bash
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
bun run build   # production build
bun run start   # serve production build
bun run lint    # ESLint
```

## Routes

| Path | Page |
| --- | --- |
| `/` | Home (hero, experience, projects, writing) |
| `/about` | About |
| `/projects` | Project grid |
| `/projects/[slug]` | Case study |
| `/writing` | Posts |
| `/writing/[slug]` | Post |
| `/contact`, `/privacy`, `/developers` | Contact, privacy, API docs |
| `/llms.txt` | llmstxt.org index for agents |
| `/llms-full.txt` | Full agent brief (Markdown) |
| `/md/*` | Markdown twin of every page (also via `Accept: text/markdown`) |
| `/openapi.json`, `/api` | OpenAPI 3.1 spec, API index |
| `/sitemap.xml`, `/robots.txt` | Crawl files |

```bash
bun run test                                     # unit tests (vitest)
E2E_BASE_URL=http://localhost:3000 bun run test:e2e  # live checks against a running server
```

## Stack

- **Next.js 16** (App Router) + **React 19**
- **TypeScript**
- **Tailwind CSS v4**
- **Bun** for install and scripts
