import { describe, expect, it } from "vitest";
import { fileProtocolGuardScript, SERVE_GUARD_MARKER } from "./serve-notice.js";

describe("fileProtocolGuardScript", () => {
  it("carries the idempotency marker", () => {
    expect(fileProtocolGuardScript()).toContain(SERVE_GUARD_MARKER);
  });

  it("only triggers on the file protocol", () => {
    const script = fileProtocolGuardScript();
    expect(script).toContain('window.location.protocol !== "file:"');
    expect(script).toContain("Serve this site to view it");
  });

  it("shows the project-specific serve command", () => {
    const script = fileProtocolGuardScript({
      serveCommand: "npm run docs",
      projectDir: "memorix-docs",
    });
    expect(script).toContain('"npm run docs"');
    expect(script).toContain('"memorix-docs"');
  });

  it("is self-contained: no external stylesheet or script references", () => {
    const script = fileProtocolGuardScript();
    expect(script).not.toContain("<link");
    expect(script).not.toContain("/assets/");
  });

  it("does not break out of the script element", () => {
    const script = fileProtocolGuardScript({ serveCommand: "</script><b>x</b>" });
    expect(script.match(/<\/script>/g)).toHaveLength(1);
  });
});
