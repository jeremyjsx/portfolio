import { SITE_URL } from "@/lib/site/site";
import {
  getPageMarkdown,
  listPagePaths,
  notFoundMarkdown,
} from "@/lib/agents/page-markdown";

type RouteContext = { params: Promise<{ path?: string[] }> };

const MARKDOWN_HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  Vary: "Accept",
};

export function generateStaticParams() {
  return listPagePaths().map((pagePath) => ({
    path: pagePath.split("/").filter(Boolean),
  }));
}

/** Markdown twin of every HTML page. Proxy rewrites `Accept: text/markdown` here. */
export async function GET(_request: Request, context: RouteContext) {
  const { path = [] } = await context.params;
  const pagePath = `/${path.join("/")}`;
  const markdown = getPageMarkdown(pagePath);

  if (markdown === null) {
    return new Response(notFoundMarkdown(pagePath), {
      status: 404,
      headers: { ...MARKDOWN_HEADERS, "Cache-Control": "no-store" },
    });
  }

  return new Response(markdown, {
    headers: {
      ...MARKDOWN_HEADERS,
      "Cache-Control": "public, max-age=300",
      Link: `<${SITE_URL}${pagePath === "/" ? "" : pagePath}>; rel="canonical"`,
    },
  });
}
