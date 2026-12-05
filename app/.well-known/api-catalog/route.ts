import { SITE_URL } from "@/lib/site/site";

/** RFC 9727 API catalog (an RFC 9264 linkset). */
export function GET() {
  const linkset = {
    linkset: [
      {
        anchor: `${SITE_URL}/api`,
        "service-desc": [
          {
            href: `${SITE_URL}/openapi.json`,
            type: "application/vnd.oai.openapi+json;version=3.1",
          },
        ],
        "service-doc": [{ href: `${SITE_URL}/developers`, type: "text/html" }],
      },
    ],
  };

  return new Response(JSON.stringify(linkset), {
    headers: {
      "Content-Type":
        'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}

export function HEAD() {
  return new Response(null, {
    headers: {
      Link: `<${SITE_URL}/.well-known/api-catalog>; rel="api-catalog"`,
    },
  });
}
