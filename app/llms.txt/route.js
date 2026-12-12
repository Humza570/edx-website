import { allPages, SITE_URL, SITE_NAME, SITE_DESCRIPTION, CONTACT } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const pages = allPages();
  const group = (prefix) =>
    pages
      .filter((p) => p.path.startsWith(prefix) && p.path !== prefix)
      .map((p) => `- [${p.title}](${SITE_URL}${p.path})`)
      .join("\n");
  const main = pages
    .filter((p) => p.path.split("/").length <= 2)
    .map((p) => `- [${p.title}](${SITE_URL}${p.path === "/" ? "" : p.path})`)
    .join("\n");

  const body = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

Offices in Lahore (head office) and Islamabad, Pakistan. Phone ${CONTACT.phone}, email ${CONTACT.email}.
Every page is also available as Markdown: request it with the header \`Accept: text/markdown\`.

## Main pages
${main}

## Services
${group("/services")}

## Study destinations
${group("/countries")}

## Blog
${group("/blog")}

## Machine-readable resources
- [Sitemap](${SITE_URL}/sitemap.xml)
- [MCP Server Card](${SITE_URL}/.well-known/mcp/server-card.json)
`;
  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
