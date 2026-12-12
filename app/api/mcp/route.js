import { serviceList, COUNTRIES, BRANCHES, CONTACT, SITE_URL } from "@/lib/site";

const TOOLS = [
  {
    name: "list_services",
    description: "List the study abroad services EdX Consultants offers, with links.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "list_destinations",
    description: "List the countries EdX Consultants helps students study in.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get_contact_info",
    description: "Get phone, email and office addresses of EdX Consultants.",
    inputSchema: { type: "object", properties: {} },
  },
];

const RUN = {
  list_services: () => serviceList(),
  list_destinations: () =>
    COUNTRIES.map((c) => ({ name: c.name, url: `${SITE_URL}/countries/${c.slug}` })),
  get_contact_info: () => ({ ...CONTACT, offices: BRANCHES }),
};

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, MCP-Protocol-Version",
};

const reply = (id, result, error) =>
  Response.json({ jsonrpc: "2.0", id, ...(error ? { error } : { result }) }, { headers: cors });

export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors });
}

export function GET() {
  return new Response("Use POST (MCP streamable HTTP, JSON responses).", { status: 405, headers: { ...cors, Allow: "POST" } });
}

export async function POST(request) {
  let msg;
  try {
    msg = await request.json();
  } catch {
    return reply(null, null, { code: -32700, message: "Parse error" });
  }
  const { id, method, params } = msg;
  if (id === undefined) return new Response(null, { status: 202, headers: cors }); // notification

  switch (method) {
    case "initialize":
      return reply(id, {
        protocolVersion: "2025-06-18",
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "edxconsultants-com", version: "1.0.0" },
      });
    case "ping":
      return reply(id, {});
    case "tools/list":
      return reply(id, { tools: TOOLS });
    case "tools/call": {
      const run = RUN[params?.name];
      if (!run) return reply(id, null, { code: -32602, message: "Unknown tool" });
      return reply(id, { content: [{ type: "text", text: JSON.stringify(run(), null, 2) }] });
    }
    default:
      return reply(id, null, { code: -32601, message: "Method not found" });
  }
}
