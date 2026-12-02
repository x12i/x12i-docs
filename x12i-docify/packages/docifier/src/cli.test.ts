import { describe, expect, it } from "vitest";
import { parseArgs } from "./args.js";
import { mcpToolNames } from "./mcp.js";

describe("docifier cli", () => {
  it("parses global install and push --all", () => {
    expect(parseArgs(["install", "-g", "@x12i/memorix-docs@1.3.1"])).toEqual({
      cmd: "install",
      global: true,
      spec: "@x12i/memorix-docs@1.3.1",
    });
    expect(parseArgs(["push", "--all"])).toEqual({ cmd: "push", all: true, config: undefined });
    expect(parseArgs(["search", "--scope", "project", "record", "revisions"])).toEqual({
      cmd: "search",
      scope: "project",
      query: "record revisions",
    });
  });
});

describe("mcp tools", () => {
  it("hides push_package unless write is enabled and center keys are present", () => {
    expect(mcpToolNames({})).not.toContain("push_package");
    expect(mcpToolNames({ DOCIFIER_WRITE: "1", CF_STOREID: "store" })).not.toContain("push_package");
    expect(
      mcpToolNames({
        DOCIFIER_WRITE: "1",
        HYBRID_DB_API_URL: "https://docify-db-api.example.workers.dev",
        HYBRID_DB_CLIENT_ID: "client",
        HYBRID_DB_SECRET: "secret",
      }),
    ).toContain("push_package");
  });
});
