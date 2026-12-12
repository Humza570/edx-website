import "./globals.css";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import "flag-icons/css/flag-icons.min.css";
import Script from "next/script";
import { webMcpScript } from "@/lib/webmcp";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, CONTACT, BRANCHES, SOCIALS, COUNTRIES } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "LocalBusiness", "EducationalOrganization"],
      "@id": `${SITE_URL}/#organization`,
      name: "EdX Consultants Pvt Ltd",
      alternateName: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/Edx_Logo.png`,
      image: `${SITE_URL}/og-image.jpg`,
      description: SITE_DESCRIPTION,
      telephone: CONTACT.phone,
      email: CONTACT.email,
      areaServed: { "@type": "Country", name: "Pakistan" },
      knowsAbout: ["Study abroad", "University admissions", "Student visas", "Scholarships", ...COUNTRIES.map((c) => `Study in ${c.name}`)],
      address: BRANCHES.map((b) => ({
        "@type": "PostalAddress",
        streetAddress: b.street,
        addressLocality: b.city,
        ...(b.postalCode ? { postalCode: b.postalCode } : {}),
        addressCountry: b.country,
      })),
      contactPoint: {
        "@type": "ContactPoint",
        telephone: CONTACT.phone,
        email: CONTACT.email,
        contactType: "customer service",
        areaServed: "PK",
        availableLanguage: ["English", "Urdu"],
      },
      sameAs: SOCIALS,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: "EdX Consultants | Education Consultants in Pakistan",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export const metadata = {
  title: "EdX Consultants | Education Consultants in Pakistan",
  description:
    SITE_DESCRIPTION,
  metadataBase: new URL("https://edxconsultants.com"),
  alternates: { canonical: "./" },
  openGraph: {
    title: "EdX Consultants | Education Consultants in Pakistan",
    description:
      "Your trusted study abroad consultancy firm — expert guidance for admissions, scholarships & visas.",
    url: "https://edxconsultants.com",
    siteName: "EdX Consultants",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "EdX Consultants | Education Consultants in Pakistan",
    description: "Your trusted study abroad consultancy firm.",
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script id="webmcp-tools" dangerouslySetInnerHTML={{ __html: webMcpScript() }} />
      </head>
      <body className="antialiased">
        {/* Meta Pixel Code */}
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '3509222829232602');
            fbq('track', 'PageView');
          `}
        </Script>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=3509222829232602&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        {/* End Meta Pixel Code */}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
