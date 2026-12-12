const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

// Exercise the actual inline script shipped in the production homepage.
// Run npm run build before this suite.
const html = readFileSync(".next/server/app/index.html", "utf8");
const script = html.match(/<script id="webmcp-tools">([\s\S]*?)<\/script>/)?.[1];
assert.ok(script, "The rendered homepage must include the WebMCP bootstrap");
const names = ["get_contact_info", "list_services", "list_study_destinations", "open_page", "book_free_consultation", "get_webmcp_diagnostics"];

function boot({ navigatorContext, documentContext } = {}) {
  const events = {};
  const warnings = [];
  const navigations = [];
  const document = {
    readyState: "loading",
    modelContext: documentContext,
    addEventListener(name, callback) { events[name] = callback; },
  };
  const navigator = { modelContext: navigatorContext, userAgent: "WebMCP test browser" };
  const window = {
    location: { assign(path) { navigations.push(path); } },
    addEventListener(name, callback) { events[name] = callback; },
  };
  runInNewContext(script, {
    document,
    navigator,
    window,
    console: { warn(...args) { warnings.push(args); } },
  });
  return { document, navigator, window, events, warnings, navigations };
}

function context() {
  const tools = [];
  return { tools, registerTool(tool) { tools.push(tool); } };
}

test("registers all complete tools immediately through either API", () => {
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
  assert.equal(mc.tools.length, names.length);
});

test("registers an API exposed later, and tolerates unsupported browsers", () => {
  for (const event of ["DOMContentLoaded", "load"]) {
    const page = boot();
    const mc = context();
    page.navigator.modelContext = mc;
    page.events[event]();
    assert.equal(mc.tools.length, names.length);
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
    assert.equal(mc.tools.length, names.length - 1);
    assert.equal(page.warnings.length, 1);
    assert.equal(page.window.__webmcpDiagnostics.errors[0].type, "registration");
    assert.equal(page.window.__webmcpDiagnostics.errors[0].tool, names[0]);
    page.events.DOMContentLoaded();
    assert.equal(mc.tools.length, names.length);
  }
});

test("diagnostics capture errors and report the current browser without an API", () => {
  const page = boot();
  const diagnostics = page.window.__webmcpDiagnostics;
  assert.equal(diagnostics.userAgent, "WebMCP test browser");
  assert.equal(diagnostics.registerToolType, "unavailable");
  page.events.error({ message: "Render failure" });
  page.events.unhandledrejection({ reason: new Error("Async failure") });
  assert.equal(diagnostics.errors[0].message, "Render failure");
  assert.equal(diagnostics.errors[1].message, "Async failure");
  for (let i = 0; i < 60; i++) page.events.error({ message: "Repeated failure" });
  assert.equal(diagnostics.errors.length, 50);
});

test("diagnostic tool reports successful registrations and updated readiness", async () => {
  const mc = context();
  const page = boot({ documentContext: mc });
  await new Promise(setImmediate);
  page.document.readyState = "complete";
  const tool = mc.tools.find((tool) => tool.name === "get_webmcp_diagnostics");
  const diagnostics = JSON.parse(await tool.execute());
  assert.equal(diagnostics.modelContextType, "object");
  assert.equal(diagnostics.registerToolType, "function");
  assert.equal(diagnostics.readyState, "complete");
  assert.deepEqual(diagnostics.registeredTools, names);
  assert.deepEqual(diagnostics.errors, []);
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
