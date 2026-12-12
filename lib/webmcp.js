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
    var mc = navigator.modelContext;
    if (!mc || typeof mc.registerTool !== "function") return;
    var D = ${JSON.stringify(data).replace(/</g, "\\u003c")};
    var out = function (o) { return { content: [{ type: "text", text: JSON.stringify(o, null, 2) }] }; };
    var go = function (p) { window.location.assign(p); return out({ navigatingTo: p }); };
    var tools = [
      { name: "get_contact_info", description: "Get EdX Consultants phone, email and office addresses (Lahore, Islamabad).",
        inputSchema: { type: "object", properties: {} }, execute: function () { return Promise.resolve(out(D.contact)); } },
      { name: "list_services", description: "List the study abroad services EdX Consultants offers.",
        inputSchema: { type: "object", properties: {} }, execute: function () { return Promise.resolve(out(D.services)); } },
      { name: "list_study_destinations", description: "List the countries EdX Consultants helps students study in.",
        inputSchema: { type: "object", properties: {} }, execute: function () { return Promise.resolve(out(D.destinations)); } },
      { name: "open_page", description: "Navigate the browser to a page of the EdX Consultants website.",
        inputSchema: { type: "object", properties: { page: { type: "string", enum: ["about","services","countries","branches","blog","contact"], description: "Page to open" } }, required: ["page"] },
        execute: function (a) { return Promise.resolve(go("/" + a.page)); } },
      { name: "book_free_consultation", description: "Open the contact page where a free initial consultation can be requested.",
        inputSchema: { type: "object", properties: {} }, execute: function () { return Promise.resolve(go("/contact")); } }
    ];
    tools.forEach(function (t) { try { mc.registerTool(t); } catch (e) {} });
  } catch (e) {}
})();`;
}
