const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

// Exercise the actual inline script shipped in the production homepage.
// Run npm run build before this suite.
const html = readFileSync(".next/server/app/index.html", "utf8");
const script = html.match(/<script id="webmcp-tools">([\s\S]*?)<\/script>/)?.[1];
assert.ok(script, "The rendered homepage must include the WebMCP bootstrap");
const names = ["get_contact_info", "list_services", "list_study_destinations", "open_page", "book_free_consultation"];

function boot({ navigatorContext, documentContext } = {}) {
  const events = {};
  const warnings = [];
  const navigations = [];
  const document = {
    readyState: "loading",
    modelContext: documentContext,
    addEventListener(name, callback) { events[name] = callback; },
  };
  const navigator = { modelContext: navigatorContext };
  runInNewContext(script, {
    document,
    navigator,
    window: {
      location: { assign(path) { navigations.push(path); } },
      addEventListener(name, callback) { events[name] = callback; },
    },
    console: { warn(...args) { warnings.push(args); } },
  });
  return { document, navigator, events, warnings, navigations };
}

function context() {
  const tools = [];
  return { tools, registerTool(tool) { tools.push(tool); } };
}

test("registers five complete tools immediately through either API", () => {
  for (const property of ["navigatorContext", "documentContext"]) {
    const mc = context();
    boot({ [property]: mc });
    assert.deepEqual(mc.tools.map((tool) => tool.name), names);
    for (const tool of mc.tools) {
      assert.ok(tool.description);
      assert.equal(tool.inputSchema.type, "object");
      assert.equal(typeof tool.execute, "function");
    }
  }
});

test("aliases and readiness events do not duplicate registrations", () => {
  const mc = context();
  const page = boot({ navigatorContext: mc, documentContext: mc });
  page.events.DOMContentLoaded();
  page.events.load();
  assert.equal(mc.tools.length, 5);
});

test("registers an API exposed later, and tolerates unsupported browsers", () => {
  for (const event of ["DOMContentLoaded", "load"]) {
    const page = boot();
    const mc = context();
    page.navigator.modelContext = mc;
    page.events[event]();
    assert.equal(mc.tools.length, 5);
  }
  const page = boot();
  page.events.DOMContentLoaded();
  page.events.load();
  assert.equal(page.warnings.length, 0);
});

test("a failed registration is reported, isolated, and retried", async () => {
  for (const asynchronous of [false, true]) {
    const mc = context();
    const register = mc.registerTool;
    let fail = true;
    mc.registerTool = function (tool) {
      if (fail && tool.name === names[0]) {
        fail = false;
        const error = new Error("API not ready");
        if (asynchronous) return Promise.reject(error);
        throw error;
      }
      register.call(this, tool);
    };
    const page = boot({ navigatorContext: mc });
    await new Promise(setImmediate);
    assert.equal(mc.tools.length, 4);
    assert.equal(page.warnings.length, 1);
    page.events.DOMContentLoaded();
    assert.equal(mc.tools.length, 5);
  }
});

test("tools return site data and validate navigation input", async () => {
  const mc = context();
  const page = boot({ navigatorContext: mc });
  const execute = async (name, input) => JSON.parse(await mc.tools.find((tool) => tool.name === name).execute(input));
  assert.equal((await execute("get_contact_info")).email, "info@edxconsultants.com");
  assert.ok((await execute("list_services")).length > 0);
  assert.ok((await execute("list_study_destinations")).length > 0);
  for (const input of [undefined, {}, { page: "/example.com" }, { page: "../api" }]) {
    assert.ok((await execute("open_page", input)).error);
  }
  assert.deepEqual(page.navigations, []);
  await execute("open_page", { page: "services" });
  await execute("book_free_consultation");
  assert.deepEqual(page.navigations, ["/services", "/contact"]);
});
