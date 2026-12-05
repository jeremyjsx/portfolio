import { describe, expect, it } from "vitest";
import { isKnownPage } from "@/lib/agents/known-pages";
import { listPagePaths } from "@/lib/agents/page-markdown";

describe("isKnownPage", () => {
  it("accepts every real page", () => {
    for (const path of listPagePaths()) expect(isKnownPage(path), path).toBe(true);
  });

  it("rejects unknown or nested slugs under dynamic routes", () => {
    expect(isKnownPage("/writing/nope")).toBe(false);
    expect(isKnownPage("/projects/nope")).toBe(false);
    expect(isKnownPage("/writing/a/b")).toBe(false);
  });

  it("leaves other paths to Next.js routing", () => {
    expect(isKnownPage("/anything-else")).toBe(true);
    expect(isKnownPage("/writing")).toBe(true);
  });
});
