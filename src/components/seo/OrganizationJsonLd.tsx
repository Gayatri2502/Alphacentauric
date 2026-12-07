import { companyInfo } from "@/data/companyInfo";
import { SITE_URL } from "@/config/url";

/**
 * schema.org Organization + WebSite data so search engines show the studio
 * brand, logo and contact details. Rendered once from the root layout.
 */
export function OrganizationJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Alphacentauric Studio",
        alternateName: companyInfo.name,
        url: SITE_URL,
        logo: `${SITE_URL}/icon.png`,
        email: companyInfo.email,
        founder: { "@type": "Person", name: companyInfo.founder },
        address: { "@type": "PostalAddress", addressLocality: "Mumbai", addressCountry: "IN" },
        areaServed: "Worldwide",
        sameAs: [companyInfo.social.linkedin, companyInfo.social.github, companyInfo.social.twitter],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "Alphacentauric Studio",
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en",
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe here: every value is static site data.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
