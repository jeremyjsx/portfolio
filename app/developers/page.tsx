import type { Metadata } from "next";
import { InfoPage } from "@/app/components/site/info-page";
import { getInfoPage } from "@/lib/site/info-pages";
import { pageAlternates } from "@/lib/site/page-metadata";
import { site } from "@/lib/site/site";

const page = getInfoPage("developers");

export const metadata: Metadata = {
  title: `Developers - 0xjeremy API and docs - ${site.fullName}`,
  description: page.lead,
  alternates: pageAlternates("/developers"),
};

export default function DevelopersPage() {
  return <InfoPage page={page} />;
}
