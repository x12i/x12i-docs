import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it, afterEach } from "vitest";
import {
  createDocifyPublisher,
  failedMessage,
  parseWhoamiAccounts,
  parsePagesProjectList,
} from "./publish.js";

const ACCOUNT_A = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const ACCOUNT_B = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

describe("failedMessage", () => {
  it("prefers stderr then stdout then error", () => {
    expect(
      failedMessage(
        { status: 1, stdout: "out", stderr: "err", error: new Error("spawn") },
        "fallback",
      ),
    ).toBe("err");
    expect(
      failedMessage(
        { status: 1, stdout: "out", stderr: "", error: new Error("spawn") },
        "fallback",
      ),
    ).toBe("out");
    expect(
      failedMessage(
        {
          status: null,
          stdout: "",
          stderr: "",
          error: new Error("spawn ENOENT"),
        },
        "fallback",
      ),
    ).toBe("spawn ENOENT");
    expect(
      failedMessage({ status: 1, stdout: "", stderr: "" }, "pages deploy failed"),
    ).toBe("pages deploy failed");
  });
});

describe("parseWhoamiAccounts", () => {
  it("parses JSON accounts array", () => {
    const accounts = parseWhoamiAccounts(
      JSON.stringify({
        accounts: [
          { id: ACCOUNT_A, name: "Personal" },
          { id: ACCOUNT_B, name: "X12i" },
        ],
      }),
    );
    expect(accounts).toEqual([
      { id: ACCOUNT_A, name: "Personal" },
      { id: ACCOUNT_B, name: "X12i" },
    ]);
  });

  it("parses text table with hex account ids", () => {
    const text = `
Getting User settings...
Account Name                        Account ID
──────────────────────────────────  ────────────────────────────────
Personal                            ${ACCOUNT_A}
X12i                                ${ACCOUNT_B}
`;
    expect(parseWhoamiAccounts(text)).toEqual([
      { id: ACCOUNT_A, name: "Personal" },
      { id: ACCOUNT_B, name: "X12i" },
    ]);
  });
});

describe("parsePagesProjectList", () => {
  it("parses JSON projects with domains", () => {
    const projects = parsePagesProjectList(
      JSON.stringify([
        {
          name: "ai-profiles",
          domains: ["docs.ai-profiles.x12i.com", "ai-profiles.pages.dev"],
        },
        { name: "other", domains: ["other.pages.dev"] },
      ]),
    );
    expect(projects[0]?.name).toBe("ai-profiles");
    expect(projects[0]?.domains).toContain("docs.ai-profiles.x12i.com");
  });
});

describe("createDocifyPublisher", () => {
  const config = {
    product: { name: "Memorix", slug: "memorix" },
    content: { root: "memorix-docs" },
    build: { outputDir: "memorix-docs/dist/web" },
    publish: {
      provider: "cloudflare-pages" as const,
      projectName: "memorix",
      accountId: ACCOUNT_A,
      hostname: { prefix: "docs", name: "memorix", domain: "x12i.com" },
      smokePaths: ["/", "/agent-manifest.json"],
    },
  };

  const tempDirs: string[] = [];
  afterEach(() => {
    for (const d of tempDirs) {
      try {
        rmSync(d, { recursive: true, force: true });
      } catch {
        /* ignore */
      }
    }
    tempDirs.length = 0;
  });

  function withOutputDir(cfg = config) {
    const dir = mkdtempSync(join(tmpdir(), "docify-pub-"));
    tempDirs.push(dir);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), "<html></html>\n");
    return {
      ...cfg,
      build: { outputDir: dir },
    };
  }

  it("validates config and resolves hostname without network", () => {
    const publisher = createDocifyPublisher(config, {
      exec: () => ({ status: 0, stdout: "ok", stderr: "" }),
    });
    const cfg = publisher.validateConfig();
    expect(cfg.product.slug).toBe("memorix");
  });

  it("setup adopts existing project when list contains name", async () => {
    const publisher = createDocifyPublisher(config, {
      exec: (_cmd, args) => {
        if (args.includes("list")) {
          return {
            status: 0,
            stdout: JSON.stringify([
              { name: "memorix", domains: ["memorix.pages.dev"] },
            ]),
            stderr: "",
          };
        }
        return { status: 0, stdout: "", stderr: "" };
      },
    });
    const result = await publisher.setup();
    expect(result.status).toBe("adopted-existing-project");
    expect(result.customDomainUrl).toBe("https://docs.memorix.x12i.com");
  });

  it("preflight fails closed when multiple accounts and no accountId", () => {
    const cfg = withOutputDir({
      ...config,
      publish: {
        ...config.publish,
        accountId: undefined as unknown as string,
      },
    });
    // Clear env so configuredAccountId is empty
    const prevCf = process.env.CLOUDFLARE_ACCOUNT_ID;
    const prevCf2 = process.env.CF_ACCOUNT_ID;
    delete process.env.CLOUDFLARE_ACCOUNT_ID;
    delete process.env.CF_ACCOUNT_ID;
    try {
      const publisher = createDocifyPublisher(cfg, {
        exec: (_cmd, args) => {
          if (args.includes("whoami")) {
            return {
              status: 0,
              stdout: JSON.stringify({
                accounts: [
                  { id: ACCOUNT_A, name: "Personal" },
                  { id: ACCOUNT_B, name: "X12i" },
                ],
              }),
              stderr: "",
            };
          }
          return { status: 0, stdout: "", stderr: "" };
        },
      });
      const result = publisher.preflight();
      expect(result.status).toBe("preflight-failed");
      expect(result.message).toContain(ACCOUNT_A);
      expect(result.message).toContain(ACCOUNT_B);
      expect(result.message).toContain('"accountId"');
    } finally {
      if (prevCf !== undefined) process.env.CLOUDFLARE_ACCOUNT_ID = prevCf;
      if (prevCf2 !== undefined) process.env.CF_ACCOUNT_ID = prevCf2;
    }
  });

  it("preflight-ok when single account from whoami", () => {
    const cfg = withOutputDir({
      ...config,
      publish: {
        provider: "cloudflare-pages" as const,
        projectName: "memorix",
        hostname: { prefix: "docs", name: "memorix", domain: "x12i.com" },
        smokePaths: ["/", "/agent-manifest.json"],
      },
    });
    const prevCf = process.env.CLOUDFLARE_ACCOUNT_ID;
    const prevCf2 = process.env.CF_ACCOUNT_ID;
    delete process.env.CLOUDFLARE_ACCOUNT_ID;
    delete process.env.CF_ACCOUNT_ID;
    try {
      const publisher = createDocifyPublisher(cfg, {
        exec: (_cmd, args) => {
          if (args.includes("whoami")) {
            return {
              status: 0,
              stdout: JSON.stringify({
                accounts: [{ id: ACCOUNT_A, name: "X12i" }],
              }),
              stderr: "",
            };
          }
          return { status: 0, stdout: "", stderr: "" };
        },
      });
      const result = publisher.preflight();
      expect(result.status).toBe("preflight-ok");
      expect(result.message).toContain(ACCOUNT_A);
    } finally {
      if (prevCf !== undefined) process.env.CLOUDFLARE_ACCOUNT_ID = prevCf;
      if (prevCf2 !== undefined) process.env.CF_ACCOUNT_ID = prevCf2;
    }
  });

  it("deploy-failed message is non-empty when wrangler returns empty pipes", async () => {
    const cfg = withOutputDir();
    const publisher = createDocifyPublisher(cfg, {
      exec: (_cmd, args) => {
        if (args.includes("deploy")) {
          return {
            status: 1,
            stdout: "",
            stderr: "",
            error: new Error("spawn npx ENOENT"),
          };
        }
        return { status: 0, stdout: "", stderr: "" };
      },
    });
    const result = await publisher.deployProduction();
    expect(result.status).toBe("deploy-failed");
    expect(result.message).toBeTruthy();
    expect(result.message!.length).toBeGreaterThan(0);
  });

  it("setup fails when hostname belongs to another project without adopt", async () => {
    const cfg = {
      product: { name: "AI Profiles", slug: "ai-profiles" },
      content: { root: "." },
      build: { outputDir: "dist/web" },
      publish: {
        provider: "cloudflare-pages" as const,
        projectName: "ai-profiles-docs",
        accountId: ACCOUNT_A,
        hostname: {
          prefix: "docs",
          name: "ai-profiles",
          domain: "x12i.com",
        },
        smokePaths: ["/"],
      },
    };
    const publisher = createDocifyPublisher(cfg, {
      exec: (_cmd, args) => {
        if (args.includes("list")) {
          return {
            status: 0,
            stdout: JSON.stringify([
              {
                name: "ai-profiles",
                domains: ["docs.ai-profiles.x12i.com"],
              },
            ]),
            stderr: "",
          };
        }
        return { status: 0, stdout: "", stderr: "" };
      },
    });
    const result = await publisher.setup();
    expect(result.status).toBe("setup-failed");
    expect(result.message).toContain("ai-profiles");
    expect(result.message).toContain("--adopt");
  });

  it("setup adopts hostname owner when --adopt / adoptExistingProject", async () => {
    const cfg = {
      product: { name: "AI Profiles", slug: "ai-profiles" },
      content: { root: "." },
      build: { outputDir: "dist/web" },
      publish: {
        provider: "cloudflare-pages" as const,
        projectName: "ai-profiles-docs",
        accountId: ACCOUNT_A,
        hostname: {
          prefix: "docs",
          name: "ai-profiles",
          domain: "x12i.com",
        },
        smokePaths: ["/"],
      },
    };
    const publisher = createDocifyPublisher(cfg, {
      adoptExistingProject: true,
      exec: (_cmd, args) => {
        if (args.includes("list")) {
          return {
            status: 0,
            stdout: JSON.stringify([
              {
                name: "ai-profiles",
                domains: ["docs.ai-profiles.x12i.com"],
              },
            ]),
            stderr: "",
          };
        }
        return { status: 0, stdout: "", stderr: "" };
      },
    });
    const result = await publisher.setup();
    expect(result.status).toBe("adopted-existing-project");
    expect(result.project).toBe("ai-profiles");
    expect(result.message).toContain("Adopted");
  });
});
