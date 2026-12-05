import SwaggerParser from "@apidevtools/swagger-parser";
import { describe, expect, it } from "vitest";
import { listApiOperations, openApiDocument } from "@/lib/api/openapi";

describe("openapi.json", () => {
  it("is a valid OpenAPI 3.1 document", async () => {
    const copy = structuredClone(openApiDocument) as never;
    await expect(SwaggerParser.validate(copy)).resolves.toBeTruthy();
    expect(openApiDocument.openapi).toBe("3.1.0");
  });

  it("gives every operation a unique operationId, description, and typed responses", () => {
    const ops = listApiOperations();
    expect(ops.length).toBeGreaterThanOrEqual(4);
    expect(new Set(ops.map((o) => o.operationId)).size).toBe(ops.length);

    for (const item of Object.values(openApiDocument.paths)) {
      for (const [method, op] of Object.entries(item)) {
        if (method === "parameters") continue;
        const operation = op as {
          description?: string;
          responses: Record<
            string,
            { content?: Record<string, { schema?: unknown }> }
          >;
        };
        expect(operation.description, method).toBeTruthy();
        for (const [status, response] of Object.entries(operation.responses)) {
          if (status === "204") continue;
          const media = Object.values(response.content ?? {});
          expect(media.length, `${method} ${status}`).toBeGreaterThan(0);
          expect(media[0].schema, `${method} ${status}`).toBeDefined();
        }
      }
    }
  });

  it("documents the routes that exist", () => {
    expect(Object.keys(openApiDocument.paths).sort()).toEqual(
      ["/api", "/api/claps/{slug}", "/api/views/{slug}"].sort(),
    );
  });
});
