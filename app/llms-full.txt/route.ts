import { getAgentBriefMarkdown } from "@/lib/site/agent-brief";

export function GET() {
  return new Response(getAgentBriefMarkdown(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
