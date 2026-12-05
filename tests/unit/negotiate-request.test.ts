import { describe, expect, it } from "vitest";
import { decidePageResponse } from "@/lib/agents/negotiate-request";

describe("decidePageResponse", () => {
  it("rewrites markdown requests to the /md twin", () => {
    expect(decidePageResponse("GET", "/", "text/markdown")).toEqual({
      kind: "markdown",
      rewriteTo: "/md",
    });
    expect(decidePageResponse("HEAD", "/writing/x/", "text/markdown")).toEqual({
      kind: "markdown",
      rewriteTo: "/md/writing/x",
    });
  });

  it("keeps HTML for browsers and non-GET methods", () => {
    expect(decidePageResponse("GET", "/about", "text/html").kind).toBe("html");
    expect(decidePageResponse("POST", "/about", "application/json").kind).toBe(
      "html",
    );
  });

  it("rewrites unknown pages to a real 404, for HTML only", () => {
    const missing = () => false;
    expect(decidePageResponse("GET", "/writing/nope", "text/html", missing)).toEqual({
      kind: "html-not-found",
      rewriteTo: "/_404",
    });
    // Markdown requests go to /md, which answers its own Markdown 404.
    expect(
      decidePageResponse("GET", "/writing/nope", "text/markdown", missing),
    ).toEqual({ kind: "markdown", rewriteTo: "/md/writing/nope" });
  });

  it("returns a 406 body listing available types", () => {
    const decision = decidePageResponse("GET", "/about", "application/json");
    expect(decision.kind).toBe("not-acceptable");
    if (decision.kind === "not-acceptable") {
      expect(decision.body).toContain("text/html");
      expect(decision.body).toContain("text/markdown");
      expect(decision.body).toContain("/md/about");
    }
  });
});
