import Link from "next/link";
import { ArrowIcon } from "@/app/components/icons/arrow-icon";
import { PageColumn } from "@/app/components/ui/page-column";
import { WritingMarkdown } from "@/app/components/writing/markdown";
import type { InfoPage as InfoPageContent } from "@/lib/site/info-pages";

/** Subpage hero + Markdown body, same chrome as About / Writing. */
export function InfoPage({ page }: { page: InfoPageContent }) {
  return (
    <>
      <PageColumn variant="hero" className="page-column-hero--subpage">
        <h1 className="type-h1 m-0">{page.title}</h1>
        <p className="type-body mt-6 mb-0 max-w-[390px]">{page.lead}</p>
        <p className="type-body-sm mt-4 mb-0">
          <Link href="/" className="link-arrow text-muted">
            <ArrowIcon direction="left" />
            Back to home
          </Link>
        </p>
      </PageColumn>

      <PageColumn variant="section" ruleTop>
        <WritingMarkdown content={page.body} />
      </PageColumn>
    </>
  );
}
