import {
  REPRESENTATION_MEDIA_TYPES,
  negotiatePageRepresentation,
} from "@/lib/agents/accept";
import { markdownPathFor } from "@/lib/agents/markdown-path";

/** No route lives here (underscore folders are private), so it renders a static 404. */
export const NOT_FOUND_REWRITE = "/_404";

export type PageDecision =
  | { kind: "html" }
  | { kind: "html-not-found"; rewriteTo: string }
  | { kind: "markdown"; rewriteTo: string }
  | { kind: "not-acceptable"; body: string };

/** What the proxy should do with a page request, from method/path/Accept. */
export function decidePageResponse(
  method: string,
  pathname: string,
  accept: string | null,
  exists: (pathname: string) => boolean = () => true,
): PageDecision {
  if (method !== "GET" && method !== "HEAD") return { kind: "html" };

  const representation = negotiatePageRepresentation(accept);
  if (representation === "markdown") {
    return { kind: "markdown", rewriteTo: markdownPathFor(pathname) };
  }
  if (representation === null) {
    const available = Object.values(REPRESENTATION_MEDIA_TYPES)
      .map((type) => `- ${type}`)
      .join("\n");
    return {
      kind: "not-acceptable",
      body: `406 Not Acceptable\n\nThis page is available as:\n${available}\n\nMarkdown URL: ${markdownPathFor(pathname)}\n`,
    };
  }
  if (!exists(pathname)) {
    return { kind: "html-not-found", rewriteTo: NOT_FOUND_REWRITE };
  }
  return { kind: "html" };
}
