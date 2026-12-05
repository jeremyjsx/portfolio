import { contactEmail as email, SITE_URL, site, socialLinks } from "@/lib/site/site";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/**
 * schema.org graph for the homepage: a ProfilePage about a Person.
 * Person (not Organization) is the right identity type for a personal site;
 * it carries the contactPoint and PostalAddress agents look for.
 */
export function getHomeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: site.fullName,
        alternateName: [site.name, site.handle, "0xjeremy"],
        description: site.roleLine,
        jobTitle: "Backend Engineer",
        url: SITE_URL,
        image: `${SITE_URL}/opengraph-image.png`,
        email: `mailto:${email}`,
        address: {
          "@type": "PostalAddress",
          addressCountry: "EC",
        },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "professional inquiries",
          email,
          url: `${SITE_URL}/contact`,
        },
        worksFor: { "@type": "Organization", name: site.employer },
        knowsAbout: [...site.footer.focusAreas],
        hasCredential: site.heroBadges.map((badge) => ({
          "@type": "EducationalOccupationalCredential",
          name: badge.label,
          url: badge.href,
        })),
        sameAs: socialLinks.map((link) => link.href),
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: "0xjeremy",
        alternateName: site.fullName,
        url: SITE_URL,
        inLanguage: "en",
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profilepage`,
        url: SITE_URL,
        name: `${site.fullName} - Backend Engineer`,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
      },
    ],
  };
}

/** Serialize for a <script type="application/ld+json"> tag (XSS-safe). */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
