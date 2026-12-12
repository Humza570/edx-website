# Temporary WebMCP diagnostics

The homepage's inline bootstrap exposes `window.__webmcpDiagnostics` and a
temporary read-only tool named `get_webmcp_diagnostics`. The original five
tools retain their behavior.

After deploying, inspect the browser console:

```js
JSON.stringify(window.__webmcpDiagnostics, null, 2)
```

Alternatively, discover and call `get_webmcp_diagnostics` from a compatible
in-browser agent. It refreshes API availability and document readiness before
returning the report. The report includes both document and navigator API
locations, successful registration names, and up to 50 errors. Successful
registration does not prove a tool has executed.

Errors are kept only in the current page's memory; they are not uploaded or
persisted. Reloading or navigating to another document resets the report.
Review error messages before sharing them, since they can include application
or third-party script details.

These values describe only the browser that produced them. Hostinger must
inspect this global in its own renderer to diagnose a scanner-specific failure.
The report is unavailable if navigation fails or the bootstrap never executes.
Adding it does not make the scanner's generic error output more detailed.

Validate against the generated production homepage:

```sh
npm run build
npm run test:webmcp
```

Remove the temporary diagnostic global, error listeners, reporting tool and
associated test expectations after the scanner issue has been diagnosed.
