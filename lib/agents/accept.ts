/**
 * HTTP content negotiation for page routes (RFC 9110 §12.5.1), following the
 * acceptmarkdown.com guidance:
 * - parse the header, never substring-match;
 * - the most specific matching range sets a type's q-value;
 * - higher q wins, then the more specific match, then header order;
 * - `*\/*` alone (or no header) falls back to HTML;
 * - no acceptable representation at all → `null` (caller answers 406).
 */

export type PageRepresentation = "html" | "markdown";

export const REPRESENTATION_MEDIA_TYPES: Record<PageRepresentation, string> = {
  html: "text/html",
  markdown: "text/markdown",
};

type MediaRange = {
  type: string;
  subtype: string;
  q: number;
  index: number;
};

type Match = { q: number; specificity: number; index: number };

export function parseAccept(header: string): MediaRange[] {
  const ranges: MediaRange[] = [];

  header.split(",").forEach((part, index) => {
    const [mediaRange, ...params] = part.split(";").map((s) => s.trim());
    const [type, subtype] = mediaRange.toLowerCase().split("/");
    if (!type || !subtype || (type === "*" && subtype !== "*")) return;

    let q = 1;
    for (const param of params) {
      const [key, value] = param.split("=").map((s) => s.trim());
      if (key?.toLowerCase() !== "q") continue;
      const parsed = Number(value);
      if (!/^[01](\.\d{0,3})?$/.test(value ?? "") || parsed > 1) return;
      q = parsed;
    }

    ranges.push({ type, subtype, q, index });
  });

  return ranges;
}

function bestMatch(ranges: MediaRange[], mediaType: string): Match | null {
  const [type, subtype] = mediaType.split("/");
  let best: Match | null = null;

  for (const range of ranges) {
    let specificity: number;
    if (range.type === type && range.subtype === subtype) specificity = 3;
    else if (range.type === type && range.subtype === "*") specificity = 2;
    else if (range.type === "*" && range.subtype === "*") specificity = 1;
    else continue;

    if (!best || specificity > best.specificity) {
      best = { q: range.q, specificity, index: range.index };
    }
  }

  return best;
}

/**
 * Pick the representation for a page request. Ties favor Markdown only when
 * the client asked for it explicitly (more specific or earlier in the header);
 * a bare wildcard keeps the HTML default.
 */
export function negotiatePageRepresentation(
  accept: string | null | undefined,
): PageRepresentation | null {
  if (accept == null || accept.trim() === "") return "html";

  const ranges = parseAccept(accept);
  if (ranges.length === 0) return "html";

  const html = bestMatch(ranges, REPRESENTATION_MEDIA_TYPES.html);
  const markdown = bestMatch(ranges, REPRESENTATION_MEDIA_TYPES.markdown);
  const htmlQ = html?.q ?? 0;
  const markdownQ = markdown?.q ?? 0;

  if (htmlQ === 0 && markdownQ === 0) return null;
  if (markdownQ !== htmlQ) return markdownQ > htmlQ ? "markdown" : "html";

  // Equal q (> 0): both matched something.
  if (markdown!.specificity !== html!.specificity) {
    return markdown!.specificity > html!.specificity ? "markdown" : "html";
  }
  return markdown!.index < html!.index ? "markdown" : "html";
}
