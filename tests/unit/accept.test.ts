import { describe, expect, it } from "vitest";
import { negotiatePageRepresentation, parseAccept } from "@/lib/agents/accept";

describe("negotiatePageRepresentation", () => {
  it.each([
    // [Accept header, expected]
    [null, "html"],
    ["", "html"],
    ["*/*", "html"],
    ["text/*", "html"],
    ["text/html", "html"],
    ["text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "html"],
    ["text/markdown", "markdown"],
    ["TEXT/MARKDOWN", "markdown"],
    ["text/markdown;charset=utf-8", "markdown"],
    // acceptmarkdown.com: Claude Code / Copilot send markdown first at equal q
    ["text/markdown, text/html, */*", "markdown"],
    ["text/html, text/markdown", "html"],
    // a wildcard never beats an explicit type at equal q
    ["text/markdown, */*", "markdown"],
    ["*/*, text/markdown", "markdown"],
    ["text/markdown;q=0.5, text/html", "html"],
    ["text/markdown, text/html;q=0.5", "markdown"],
    ["text/plain, text/markdown;q=0.9", "markdown"],
    // q=0 means "never"
    ["text/markdown;q=0, */*", "html"],
    ["text/html;q=0, */*", "markdown"],
    // nothing we can produce: caller answers 406
    ["application/json", null],
    ["image/png, application/json;q=0.5", null],
    ["text/html;q=0, text/markdown;q=0", null],
  ])("%j -> %s", (accept, expected) => {
    expect(negotiatePageRepresentation(accept)).toBe(expected);
  });

  it("ignores malformed ranges and q-values", () => {
    expect(
      parseAccept("garbage, text/markdown;q=2, */x, text/html;q=0.7"),
    ).toEqual([{ type: "text", subtype: "html", q: 0.7, index: 3 }]);
    expect(negotiatePageRepresentation("garbage")).toBe("html");
  });
});
