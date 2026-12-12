import { services } from "@/app/data/services";
import posts from "@/app/blog/posts/index";

export const SITE_URL = "https://edxconsultants.com";
export const SITE_NAME = "EdX Consultants";
export const SITE_DESCRIPTION =
  "EdX Consultants Pvt Ltd is a study abroad consultancy in Pakistan offering free initial consultation, university selection, admissions, scholarships and visa guidance for the UK, USA, Canada, Australia, Europe and more.";

export const CONTACT = {
  phone: "+92 333 9989153",
  email: "info@edxconsultants.com",
};

export const BRANCHES = [
  {
    city: "Lahore",
    name: "EdX Consultants Lahore (Head Office)",
    street: "First Floor, Building No. 55, Johar Town, Block B Phase 1",
    country: "PK",
  },
  {
    city: "Islamabad",
    name: "EdX Consultants Islamabad",
    street: "First Floor, Bukhari Plaza, Main G.T. Road",
    postalCode: "10278",
    country: "PK",
  },
];

export const SOCIALS = [
  "https://www.instagram.com/edxconsultants",
  "https://www.facebook.com/profile.php?id=61569584940276",
  "https://www.linkedin.com/company/edxconsultants/",
];

export const COUNTRIES = [
  ["united-kingdom", "United Kingdom"],
  ["united-states", "United States"],
  ["australia", "Australia"],
  ["canada", "Canada"],
  ["malaysia", "Malaysia"],
  ["germany", "Germany"],
  ["france", "France"],
  ["netherlands", "Netherlands"],
  ["new-zealand", "New Zealand"],
  ["ireland", "Ireland"],
  ["uae", "UAE"],
  ["northern-cyprus", "Northern Cyprus"],
].map(([slug, name]) => ({ slug, name }));
// Note: keep in sync with the `countries` object in app/countries/[slug]/page.js

export const STATIC_PAGES = [
  { path: "/", title: "Home", priority: 1 },
  { path: "/about", title: "About EdX Consultants", priority: 0.8 },
  { path: "/services", title: "Services", priority: 0.9 },
  { path: "/countries", title: "Study Destinations", priority: 0.9 },
  { path: "/branches", title: "Branches (Lahore & Islamabad)", priority: 0.7 },
  { path: "/blog", title: "Blog", priority: 0.7 },
  { path: "/contact", title: "Contact", priority: 0.8 },
  { path: "/privacy-policy", title: "Privacy Policy", priority: 0.2 },
  { path: "/terms-of-services", title: "Terms of Services", priority: 0.2 },
];

export function allPages() {
  return [
    ...STATIC_PAGES,
    ...services.map((s) => ({ path: `/services/${s.slug}`, title: s.title, priority: 0.7 })),
    ...COUNTRIES.map((c) => ({ path: `/countries/${c.slug}`, title: `Study in ${c.name}`, priority: 0.7 })),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, title: p.title, priority: 0.6 })),
  ];
}

export const serviceList = () =>
  services.map((s) => ({ slug: s.slug, title: s.title, summary: s.desc, url: `${SITE_URL}/services/${s.slug}` }));
