import { methodNotAllowed } from "@/lib/api/errors";
import { listApiOperations } from "@/lib/api/openapi";
import { SITE_URL } from "@/lib/site/site";

export function GET() {
  return Response.json(
    {
      name: "0xjeremy API",
      openapi: `${SITE_URL}/openapi.json`,
      docs: `${SITE_URL}/developers`,
      llms: `${SITE_URL}/llms.txt`,
      endpoints: listApiOperations(),
    },
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}

const notAllowed = methodNotAllowed(["GET"]);
export { notAllowed as POST, notAllowed as PUT, notAllowed as PATCH, notAllowed as DELETE };
