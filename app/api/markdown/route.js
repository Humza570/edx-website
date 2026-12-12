import TurndownService from "turndown";
import { allPages, SITE_URL } from "@/lib/site";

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

  const res = await fetch(new URL(path, url.origin), { headers: { Accept: "text/html" }, cache: "no-store" });
  if (!res.ok) return new Response("# Error\n", { status: 502, headers: { "Content-Type": "text/markdown; charset=utf-8" } });
  const html = await res.text();

  const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || "";
  const main = (html.match(/<main[\s\S]*<\/main>/i) || [html.match(/<body[\s\S]*<\/body>/i)?.[0] || html])[0];
  const markdown = `# ${title.trim()}\n\nSource: ${SITE_URL}${path === "/" ? "" : path}\n\n${td.turndown(main).replace(/\n{3,}/g, "\n\n")}\n`;

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "x-markdown-tokens": String(Math.ceil(markdown.length / 4)),
      Vary: "Accept",
    },
  });
}
