import type { Metadata } from "next";
import { InfoPage } from "@/app/components/site/info-page";
import { getInfoPage } from "@/lib/site/info-pages";
import { pageAlternates } from "@/lib/site/page-metadata";
import { site } from "@/lib/site/site";

const page = getInfoPage("contact");

export const metadata: Metadata = {
  title: `${page.title} - ${site.fullName}`,
  description: page.lead,
  alternates: pageAlternates("/contact"),
};

export default function ContactPage() {
  return <InfoPage page={page} />;
}
