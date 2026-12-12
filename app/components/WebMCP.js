"use client";

import { useEffect } from "react";

const text = (obj) => ({ content: [{ type: "text", text: JSON.stringify(obj, null, 2) }] });

// Exposes a few tools to in-browser agents via the WebMCP API (navigator.modelContext).
export default function WebMCP() {
  useEffect(() => {
    const mc = typeof navigator !== "undefined" ? navigator.modelContext : null;
    if (!mc || typeof mc.registerTool !== "function") return;

    const tools = [
      {
        name: "get_contact_info",
        description: "Get EdX Consultants phone, email and office locations (Lahore, Islamabad).",
        inputSchema: { type: "object", properties: {} },
        execute: async () =>
          text({
            phone: "+92 333 9989153",
            email: "info@edxconsultants.com",
            offices: ["Lahore (Head Office)", "Islamabad"],
          }),
      },
      {
        name: "open_page",
        description: "Navigate the browser to a page of the EdX Consultants website.",
        inputSchema: {
          type: "object",
          properties: {
            page: {
              type: "string",
              enum: ["about", "services", "countries", "branches", "blog", "contact"],
              description: "Which page to open",
            },
          },
          required: ["page"],
        },
        execute: async ({ page }) => {
          window.location.assign(`/${page}`);
          return text({ navigatingTo: `/${page}` });
        },
      },
      {
        name: "book_free_consultation",
        description: "Open the contact page where a free initial consultation can be requested.",
        inputSchema: { type: "object", properties: {} },
        execute: async () => {
          window.location.assign("/contact");
          return text({ navigatingTo: "/contact" });
        },
      },
    ];

    const registered = [];
    for (const t of tools) {
      try {
        mc.registerTool(t);
        registered.push(t.name);
      } catch {}
    }
    return () => {
      for (const n of registered) {
        try {
          mc.unregisterTool?.(n);
        } catch {}
      }
    };
  }, []);
  return null;
}
