import type { Metadata } from "next";
import { markdownPathFor } from "@/lib/agents/markdown-path";

/** Canonical URL plus the advertised Markdown alternate for a page. */
export function pageAlternates(path: string): Metadata["alternates"] {
  return {
    canonical: path,
    types: { "text/markdown": markdownPathFor(path) },
  };
}
