import { allPages, SITE_URL } from "@/lib/site";

export default function sitemap() {
  const lastModified = new Date();
  return allPages().map((p) => ({
    url: `${SITE_URL}${p.path === "/" ? "" : p.path}`,
    lastModified,
    changeFrequency: p.path.startsWith("/blog") ? "monthly" : "weekly",
    priority: p.priority,
  }));
}
