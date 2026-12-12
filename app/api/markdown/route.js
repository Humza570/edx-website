import TurndownService from "turndown";
import { allPages, SITE_URL, SITE_NAME, SITE_DESCRIPTION, CONTACT, BRANCHES, COUNTRIES, serviceList } from "@/lib/site";

export const dynamic = "force-dynamic";

const td = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-" });
td.remove(["script", "style", "noscript", "svg", "nav", "footer", "iframe", "button", "form"]);

export async function GET(request) {
  const url = new URL(request.url);
  let path = request.headers.get("x-md-path") || url.searchParams.get("path") || "/";
  if (path.length > 1) path = path.replace(/\/$/, "");

  // Only known pages: this route must never act as an open proxy.
  if (!allPages().some((p) => p.path === path)) {
    return new Response("# Not found\n", { status: 404, headers: { "Content-Type": "text/markdown; charset=utf-8" } });
  }

  const pageUrl = `${SITE_URL}${path === "/" ? "" : path}`;
  let markdown = null;

  // Preferred: convert the rendered page. Loopback first (public origin may be unreachable behind a host proxy).
  const origins = [`http://127.0.0.1:${process.env.PORT || 3000}`, url.origin];
  for (const origin of origins) {
    try {
      const res = await fetch(new URL(path, origin), {
        headers: { Accept: "text/html" },
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) continue;
      const html = await res.text();
      const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || SITE_NAME;
      const main = (html.match(/<main[\s\S]*<\/main>/i) || [html.match(/<body[\s\S]*<\/body>/i)?.[0] || html])[0];
      markdown = `# ${title.trim()}\n\nSource: ${pageUrl}\n\n${td.turndown(main).replace(/\n{3,}/g, "\n\n")}\n`;
      break;
    } catch {}
  }

  // Fallback: built from site data, never depends on the network.
  if (!markdown) markdown = fallbackMarkdown(path, pageUrl);

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "x-markdown-tokens": String(Math.ceil(markdown.length / 4)),
      Vary: "Accept",
    },
  });
}

function fallbackMarkdown(path, pageUrl) {
  const page = allPages().find((p) => p.path === path);
  const lines = [`# ${page?.title || SITE_NAME} | ${SITE_NAME}`, "", `Source: ${pageUrl}`, "", SITE_DESCRIPTION, ""];
  lines.push("## Contact", `- Phone: ${CONTACT.phone}`, `- Email: ${CONTACT.email}`);
  BRANCHES.forEach((b) => lines.push(`- ${b.name}: ${b.street}, ${b.city}, Pakistan`));
  lines.push("", "## Services");
  serviceList().forEach((s) => lines.push(`- [${s.title}](${s.url}): ${s.summary}`));
  lines.push("", "## Study destinations");
  COUNTRIES.forEach((c) => lines.push(`- [${c.name}](${SITE_URL}/countries/${c.slug})`));
  lines.push("", "More: [llms.txt](" + SITE_URL + "/llms.txt), [sitemap](" + SITE_URL + "/sitemap.xml)", "");
  return lines.join("\n");
}
