import { describe, expect, it } from "vitest";
import { getLlmsTxt } from "@/lib/agents/llms-txt";

/** Structural rules from https://llmstxt.org */
describe("llms.txt", () => {
  const text = getLlmsTxt();
  const lines = text.split("\n");

  it("starts with an H1 followed by a blockquote summary", () => {
    expect(lines[0]).toMatch(/^# \S/);
    const firstContent = lines.slice(1).find((l) => l.trim() !== "");
    expect(firstContent).toMatch(/^> \S/);
  });

  it("has exactly one H1", () => {
    expect(lines.filter((l) => /^# /.test(l))).toHaveLength(1);
  });

  it("uses only link lists inside H2 sections", () => {
    const firstH2 = lines.findIndex((l) => l.startsWith("## "));
    expect(firstH2).toBeGreaterThan(0);
    for (const line of lines.slice(firstH2)) {
      if (line.trim() === "" || line.startsWith("## ")) continue;
      expect(line).toMatch(/^- \[[^\]]+\]\(https:\/\/[^)]+\)(: .+)?$/);
    }
  });

  it("tells agents when to use the site and names the brand", () => {
    expect(text).toContain("### When to use this site");
    expect(text).toContain("0xjeremy");
    expect(text).toContain("https://0xjeremy.com/openapi.json");
    expect(text).toContain("https://0xjeremy.com/llms-full.txt");
  });
});
