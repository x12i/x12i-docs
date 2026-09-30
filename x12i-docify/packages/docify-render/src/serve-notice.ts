/**
 * Generated pages use root-absolute asset paths ("/assets/site.css"), which only
 * resolve when the bundle is served over HTTP. Opening a page from disk therefore
 * loses all CSS/JS. The guard below detects that case and replaces the page with
 * instructions instead of leaving a seemingly broken site on screen.
 */

const NOTICE_STYLE = [
  "position:fixed",
  "inset:0",
  "z-index:2147483647",
  "display:flex",
  "align-items:center",
  "justify-content:center",
  "padding:24px",
  "margin:0",
  "background:#0b0e14",
  "color:#e6e9ef",
  "font:16px/1.55 ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif",
].join(";");

/** Marker used to keep guard injection idempotent across build passes. */
export const SERVE_GUARD_MARKER = "docify:serve-guard";

export type ServeNoticeOptions = {
  /** Command that builds, serves, and opens the site. */
  serveCommand?: string;
  /** Directory the command should be run from, shown in the notice. */
  projectDir?: string;
};

function escapeForScript(value: string): string {
  return JSON.stringify(String(value)).replace(/</g, "\\u003c");
}

/**
 * Inline `<script>` for the document head. Self-contained: no external CSS or JS,
 * because neither is reachable in the situation it reports.
 */
export function fileProtocolGuardScript(opts: ServeNoticeOptions = {}): string {
  const serveCommand = opts.serveCommand ?? "npm run docs";
  const projectDir = opts.projectDir ?? "";
  return `<script data-docify-guard="${SERVE_GUARD_MARKER}">
(function () {
  if (window.location.protocol !== "file:") return;
  var cmd = ${escapeForScript(serveCommand)};
  var dir = ${escapeForScript(projectDir)};
  function render() {
    var host = document.createElement("div");
    host.setAttribute("role", "alert");
    host.setAttribute("style", ${escapeForScript(NOTICE_STYLE)});
    host.innerHTML =
      '<div style="max-width:44rem">' +
      '<p style="margin:0 0 8px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#8b95a7">Docify</p>' +
      '<h1 style="margin:0 0 12px;font-size:28px;line-height:1.2">Serve this site to view it</h1>' +
      '<p style="margin:0 0 16px;color:#b6bfcf">This page was opened from the file system, so its stylesheets and scripts ' +
      'cannot load and the layout you see is not the real design. Docify sites are served over HTTP.</p>' +
      '<pre style="margin:0 0 16px;padding:14px 16px;border-radius:10px;background:#151a23;border:1px solid #232a36;overflow:auto;font:14px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;color:#e6e9ef"><code>' +
      (dir ? "cd " + dir + "\\n" : "") + cmd + '</code></pre>' +
      '<p style="margin:0;color:#8b95a7;font-size:14px">The command builds the bundle, starts the local server, and opens the correct URL.</p>' +
      "</div>";
    document.documentElement.style.background = "#0b0e14";
    if (document.body) {
      document.body.innerHTML = "";
      document.body.appendChild(host);
    } else {
      document.documentElement.appendChild(host);
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
</script>`;
}
