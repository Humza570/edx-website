import { serviceList, COUNTRIES, BRANCHES, CONTACT, SITE_URL } from "@/lib/site";

// Inline script, runs before hydration so tools exist as soon as the page loads.
export function webMcpScript() {
  const data = {
    contact: { ...CONTACT, offices: BRANCHES.map((b) => `${b.name}, ${b.street}, ${b.city}`) },
    services: serviceList().map(({ title, summary, url }) => ({ title, summary, url })),
    destinations: COUNTRIES.map((c) => ({ name: c.name, url: `${SITE_URL}/countries/${c.slug}` })),
  };
  return `(function(){
  try {
    // Track successful and pending registrations across page-readiness retries.
    var registrations = new WeakMap();
    var D = ${JSON.stringify(data).replace(/</g, "\\u003c")};
    var out = function (o) { return JSON.stringify(o, null, 2); };
    var go = function (p) { window.location.assign(p); return out({ navigatingTo: p }); };
    var tools = [
      { name: "get_contact_info", description: "Get EdX Consultants phone, email and office addresses (Lahore, Islamabad).",
        inputSchema: { type: "object", properties: {} }, annotations: { readOnlyHint: true }, execute: async function () { return out(D.contact); } },
      { name: "list_services", description: "List the study abroad services EdX Consultants offers.",
        inputSchema: { type: "object", properties: {} }, annotations: { readOnlyHint: true }, execute: async function () { return out(D.services); } },
      { name: "list_study_destinations", description: "List the countries EdX Consultants helps students study in.",
        inputSchema: { type: "object", properties: {} }, annotations: { readOnlyHint: true }, execute: async function () { return out(D.destinations); } },
      { name: "open_page", description: "Navigate the browser to a page of the EdX Consultants website.",
        inputSchema: { type: "object", properties: { page: { type: "string", enum: ["about","services","countries","branches","blog","contact"], description: "Page to open" } }, required: ["page"] },
        execute: async function (a) {
          if (!a || ["about","services","countries","branches","blog","contact"].indexOf(a.page) < 0) {
            return out({ error: "Choose a valid page: about, services, countries, branches, blog or contact." });
          }
          return go("/" + a.page);
        } },
      { name: "book_free_consultation", description: "Open the contact page where a free initial consultation can be requested.",
        inputSchema: { type: "object", properties: {} }, execute: async function () { return go("/contact"); } }
    ];
    function registerTools() {
      // Support navigator-based agents as well as the newer document API.
      var targets = [];
      try { if (navigator.modelContext) targets.push(navigator.modelContext); } catch (e) {}
      try { if (document.modelContext && targets.indexOf(document.modelContext) < 0) targets.push(document.modelContext); } catch (e) {}
      targets.forEach(function (mc) {
        if (typeof mc.registerTool !== "function") return;
        var registered = registrations.get(mc);
        if (!registered) { registered = new Set(); registrations.set(mc, registered); }
        tools.forEach(function (t) {
          if (registered.has(t.name)) return;
          registered.add(t.name);
          function failed(error) {
            registered.delete(t.name);
            console.warn("WebMCP tool registration failed: " + t.name, error);
          }
          try {
            Promise.resolve(mc.registerTool(t)).catch(failed);
          } catch (error) { failed(error); }
        });
      });
    }
    registerTools();
    // An agent may expose the API after this head script first executes.
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", registerTools, { once: true });
    }
    if (document.readyState !== "complete") {
      window.addEventListener("load", registerTools, { once: true });
    }
  } catch (e) { console.warn("WebMCP registration failed", e); }
})();`;
}
