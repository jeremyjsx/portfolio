import { describe, expect, it } from "vitest";
import { GET as catchAllGet, POST as catchAllPost } from "@/app/api/[...path]/route";
import {
  API_ERROR_CODES,
  apiError,
  methodNotAllowed,
  postNotFound,
  routeNotFound,
} from "@/lib/api/errors";
import { openApiDocument } from "@/lib/api/openapi";

describe("API errors", () => {
  it("are RFC 9457 problem+json with code and hint", async () => {
    const res = apiError(400, "invalid_amount", "bad", "send less");
    expect(res.status).toBe(400);
    expect(res.headers.get("content-type")).toBe("application/problem+json");
    expect(await res.json()).toMatchObject({
      type: "https://0xjeremy.com/developers#invalid_amount",
      title: "Bad Request",
      status: 400,
      detail: "bad",
      code: "invalid_amount",
      hint: "send less",
    });
  });

  it("include recovery hints for missing posts and routes", async () => {
    const post = await postNotFound("nope").json();
    expect(post).toMatchObject({ status: 404, code: "post_not_found" });
    expect(post.hint).toContain("/writing");

    const route = await routeNotFound("/api/nope").json();
    expect(route).toMatchObject({ status: 404, code: "not_found" });
    expect(route.hint).toContain("/openapi.json");
  });

  it("405s carry an Allow header", () => {
    const res = methodNotAllowed(["GET", "POST"])();
    expect(res.status).toBe(405);
    expect(res.headers.get("allow")).toBe("GET, POST");
  });

  it("catch-all /api route answers JSON 404 for any method", async () => {
    for (const handler of [catchAllGet, catchAllPost]) {
      const res = handler(new Request("https://0xjeremy.com/api/missing"));
      expect(res.status).toBe(404);
      expect((await res.json()).detail).toContain("/api/missing");
    }
  });

  it("every error code is in the OpenAPI Problem schema", () => {
    expect(
      openApiDocument.components.schemas.Problem.properties.code.enum,
    ).toEqual([...API_ERROR_CODES]);
  });
});
