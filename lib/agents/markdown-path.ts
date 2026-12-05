/** Prefix for the Markdown twin of a page: `/about` → `/md/about`. */
export const MARKDOWN_PREFIX = "/md";

export function markdownPathFor(pagePath: string): string {
  const clean = pagePath.replace(/\/+$/, "");
  return clean === "" ? MARKDOWN_PREFIX : `${MARKDOWN_PREFIX}${clean}`;
}
