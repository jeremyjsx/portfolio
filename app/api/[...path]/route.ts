import { routeNotFound } from "@/lib/api/errors";

/** Any unknown /api/* path gets a JSON 404 instead of the HTML not-found page. */
function handler(request: Request) {
  return routeNotFound(new URL(request.url).pathname);
}

export {
  handler as GET,
  handler as POST,
  handler as PUT,
  handler as PATCH,
  handler as DELETE,
};
