import { NextResponse, type NextRequest } from "next/server";
import { isKnownPage } from "@/lib/agents/known-pages";
import { decidePageResponse } from "@/lib/agents/negotiate-request";

/**
 * Content negotiation for page routes (acceptmarkdown.com): serve Markdown when
 * the client prefers `text/markdown`, 406 when it accepts neither HTML nor
 * Markdown, and always send `Vary: Accept` so caches keep the variants apart.
 * Unknown /writing and /projects slugs get a real 404 here, because those
 * routes stream a 200 shell before the page can call notFound().
 */
export function proxy(request: NextRequest) {
  const decision = decidePageResponse(
    request.method,
    request.nextUrl.pathname,
    request.headers.get("accept"),
    isKnownPage,
  );

  if (decision.kind === "not-acceptable") {
    return new NextResponse(decision.body, {
      status: 406,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        Vary: "Accept",
      },
    });
  }

  // Markdown twins and unknown slugs are rewrites; the /md route and the
  // not-found page answer 404 themselves before any streaming starts.
  const response =
    decision.kind === "html"
      ? NextResponse.next()
      : NextResponse.rewrite(new URL(decision.rewriteTo, request.url));
  response.headers.append("Vary", "Accept");
  return response;
}

export const config = {
  // Page routes only: skip API, Next internals, the /md twins, .well-known,
  // and anything with a file extension (llms.txt, sitemap.xml, images, PDFs).
  matcher: ["/((?!api(?:/|$)|_next/|md(?:/|$)|\\.well-known/|.*\\.[^/]*$).*)"],
};
