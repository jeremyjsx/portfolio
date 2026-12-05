import { API_ERROR_CODES } from "@/lib/api/errors";
import {
  CLAP_MAX_AMOUNT_PER_REQUEST,
  CLAP_MAX_PER_VISITOR,
} from "@/lib/writing/claps-constants";
import { contactEmail as email, SITE_URL, site } from "@/lib/site/site";


const problemResponse = (description: string) => ({
  description,
  content: {
    "application/problem+json": {
      schema: { $ref: "#/components/schemas/Problem" },
    },
  },
});

const slugParameter = { $ref: "#/components/parameters/Slug" };
const visitorCookie = { $ref: "#/components/parameters/VisitorCookie" };
const setCookieHeader = {
  "Set-Cookie": {
    description:
      "Sets the anonymous `visitor_id` cookie on first contact (HttpOnly, SameSite=Lax, 1 year).",
    schema: { type: "string" },
  },
};

/** OpenAPI 3.1 description of the public JSON API under /api. */
export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "0xjeremy API",
    version: "1.0.0",
    summary: `Public API for ${site.fullName}'s site (0xjeremy.com): post claps and view counts.`,
    description: [
      `Small, unauthenticated JSON API behind ${SITE_URL}. It powers the clap button and the view counter on blog posts.`,
      "",
      "Most agents only need read access: `getPostClaps` returns the public clap total for a post. Write operations exist for the site's own UI; agents should not call them on a person's behalf without being asked.",
      "",
      "Errors use RFC 9457 problem details (`application/problem+json`) with a stable `code` and a `hint` describing how to recover.",
      "",
      `Content is also available without the API: send \`Accept: text/markdown\` to any page, or read ${SITE_URL}/llms.txt.`,
    ].join("\n"),
    contact: { name: site.fullName, url: `${SITE_URL}/contact`, email },
  },
  externalDocs: {
    description: "Developer guide",
    url: `${SITE_URL}/developers`,
  },
  servers: [{ url: SITE_URL }],
  tags: [
    { name: "meta", description: "Discovery" },
    { name: "claps", description: "Per-post applause counter" },
    { name: "views", description: "Unique daily view counter" },
  ],
  paths: {
    "/api": {
      get: {
        operationId: "getApiIndex",
        tags: ["meta"],
        summary: "List API endpoints and machine-readable resources",
        description:
          "Returns links to this OpenAPI document, the developer guide, llms.txt, and every endpoint.",
        responses: {
          "200": {
            description: "API index",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ApiIndex" },
              },
            },
          },
        },
      },
    },
    "/api/claps/{slug}": {
      parameters: [slugParameter],
      get: {
        operationId: "getPostClaps",
        tags: ["claps"],
        summary: "Get clap counts for a post",
        description:
          "Returns the total claps for a published post and how many came from the current visitor. Read-only. Returns zeros when the counter store is not configured.",
        parameters: [visitorCookie],
        responses: {
          "200": {
            description: "Clap counts",
            headers: setCookieHeader,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ClapCounts" },
                example: { total: 42, mine: 0 },
              },
            },
          },
          "404": problemResponse("No published post with this slug"),
        },
      },
      post: {
        operationId: "addPostClaps",
        tags: ["claps"],
        summary: "Add claps to a post",
        description: `Adds between 1 and ${CLAP_MAX_AMOUNT_PER_REQUEST} claps for the current visitor. Each visitor is capped at ${CLAP_MAX_PER_VISITOR} claps per post; claps past the cap are ignored and the current counts are returned. A missing or unparsable body counts as one clap.`,
        parameters: [visitorCookie],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AddClapsRequest" },
              example: { amount: 3 },
            },
          },
        },
        responses: {
          "200": {
            description: "Updated clap counts",
            headers: setCookieHeader,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ClapCounts" },
              },
            },
          },
          "400": problemResponse("`amount` is out of range"),
          "404": problemResponse("No published post with this slug"),
          "503": problemResponse("The counter store is unavailable"),
        },
      },
    },
    "/api/views/{slug}": {
      parameters: [slugParameter],
      post: {
        operationId: "recordPostView",
        tags: ["views"],
        summary: "Record a unique daily view of a post",
        description:
          "Counts at most one view per visitor per UTC day. Used by the site's own pages; agents normally should not call it.",
        parameters: [visitorCookie],
        responses: {
          "200": {
            description: "View recorded (or already counted today)",
            headers: setCookieHeader,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ViewRecord" },
                example: { recorded: true, total: 128 },
              },
            },
          },
          "204": {
            description: "Counter store not configured; nothing recorded",
            headers: setCookieHeader,
          },
          "404": problemResponse("No published post with this slug"),
        },
      },
    },
  },
  components: {
    parameters: {
      Slug: {
        name: "slug",
        in: "path",
        required: true,
        description:
          "Post slug: the last path segment of a post URL under /writing/.",
        schema: { type: "string", pattern: "^[a-z0-9-]+$" },
        example: "idempotency-saved-my-api",
      },
      VisitorCookie: {
        name: "visitor_id",
        in: "cookie",
        required: false,
        description:
          "Anonymous random visitor id. Created and set by the server when missing.",
        schema: { type: "string", format: "uuid" },
      },
    },
    schemas: {
      ClapCounts: {
        type: "object",
        required: ["total", "mine"],
        additionalProperties: false,
        properties: {
          total: {
            type: "integer",
            minimum: 0,
            description: "All claps on the post",
          },
          mine: {
            type: "integer",
            minimum: 0,
            maximum: CLAP_MAX_PER_VISITOR,
            description: "Claps from the current visitor",
          },
        },
      },
      AddClapsRequest: {
        type: "object",
        additionalProperties: false,
        properties: {
          amount: {
            type: "integer",
            minimum: 1,
            maximum: CLAP_MAX_AMOUNT_PER_REQUEST,
            default: 1,
            description: "Claps to add in this request",
          },
        },
      },
      ViewRecord: {
        type: "object",
        required: ["recorded", "total"],
        additionalProperties: false,
        properties: {
          recorded: {
            type: "boolean",
            description: "False when this visitor was already counted today",
          },
          total: {
            type: "integer",
            minimum: 0,
            description: "All-time unique daily views",
          },
        },
      },
      ApiIndex: {
        type: "object",
        required: ["name", "openapi", "docs", "endpoints"],
        properties: {
          name: { type: "string" },
          openapi: { type: "string", format: "uri" },
          docs: { type: "string", format: "uri" },
          llms: { type: "string", format: "uri" },
          endpoints: {
            type: "array",
            items: {
              type: "object",
              required: ["method", "path", "operationId", "summary"],
              properties: {
                method: { type: "string" },
                path: { type: "string" },
                operationId: { type: "string" },
                summary: { type: "string" },
              },
            },
          },
        },
      },
      Problem: {
        type: "object",
        description: "RFC 9457 problem details with `code` and `hint` extensions",
        required: ["type", "title", "status", "detail", "code", "hint"],
        properties: {
          type: { type: "string", format: "uri" },
          title: { type: "string" },
          status: { type: "integer" },
          detail: { type: "string" },
          code: { type: "string", enum: [...API_ERROR_CODES] },
          hint: { type: "string", description: "How to recover" },
          docs: { type: "string", format: "uri" },
        },
      },
    },
  },
} as const;

type Operation = { operationId: string; summary: string };
const METHODS = ["get", "post", "put", "patch", "delete"] as const;

/** Flat list of operations, derived from the spec so docs never drift. */
export function listApiOperations() {
  return Object.entries(openApiDocument.paths).flatMap(([path, item]) =>
    METHODS.filter((method) => method in item).map((method) => {
      const op = (item as unknown as Record<string, Operation>)[method];
      return {
        method: method.toUpperCase(),
        path,
        operationId: op.operationId,
        summary: op.summary,
      };
    }),
  );
}
