import { NextResponse } from "next/server";

// Serve a Markdown version of any page when an agent sends `Accept: text/markdown`.
export function proxy(request) {
  const accept = request.headers.get("accept") || "";
  const wantsMarkdown = /text\/markdown/i.test(accept) && !/^text\/html/i.test(accept.trim());
  if (!wantsMarkdown) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.searchParams.set("path", request.nextUrl.pathname);
  url.pathname = "/api/markdown";
  const headers = new Headers(request.headers);
  headers.set("x-md-path", request.nextUrl.pathname);
  return NextResponse.rewrite(url, { request: { headers } });
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
