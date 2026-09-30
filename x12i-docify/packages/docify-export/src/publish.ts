import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  DocifyConfigSchema,
  resolvePublishHostname,
  type DocifyConfig,
} from "@x12i/docify-core";

export type PublishResult = {
  provider: string;
  project: string;
  environment: "production" | "preview";
  deploymentId?: string;
  providerUrl?: string;
  customDomainUrl?: string;
  status: string;
  verification?: { ok: boolean; checked: string[]; failed: string[] };
  dashboardUrl?: string;
  message?: string;
};

export type ExecResult = {
  status: number | null;
  stdout: string;
  stderr: string;
  error?: Error;
};

export type PublisherDeps = {
  exec?: (
    command: string,
    args: string[],
    opts?: { env?: NodeJS.ProcessEnv; interactive?: boolean },
  ) => ExecResult;
  fetchFn?: typeof fetch;
  confirm?: (message: string) => Promise<boolean>;
  log?: (message: string) => void;
  /** Override config.publish.adoptExistingProject for this run (CLI --adopt). */
  adoptExistingProject?: boolean;
};

export type Publisher = {
  validateConfig(): DocifyConfig;
  connect(): Promise<PublishResult>;
  setup(): Promise<PublishResult>;
  whoami(): Promise<PublishResult>;
  preflight(): PublishResult;
  deployProduction(): Promise<PublishResult>;
  deployPreview(branch?: string): Promise<PublishResult>;
  getStatus(): Promise<PublishResult>;
  listDeployments(): Promise<PublishResult & { deployments?: unknown[] }>;
  getDeployment(id: string): Promise<PublishResult>;
  verifyDeployment(baseUrl: string): Promise<PublishResult>;
  rollbackDeployment(id: string): Promise<PublishResult>;
  publish(opts?: { preview?: boolean; branch?: string }): Promise<PublishResult>;
};

const PAGES_MAX_FILES = 20_000;
const PAGES_MAX_FILE_BYTES = 25 * 1024 * 1024;
const ACCOUNT_ID_RE = /\b([a-f0-9]{32})\b/gi;

export type CloudflareAccount = { id: string; name?: string };

export type PagesProjectInfo = {
  name: string;
  domains: string[];
};

/** Never return an empty failure message when status ends with -failed. */
export function failedMessage(
  r: Pick<ExecResult, "stdout" | "stderr" | "error" | "status">,
  fallback: string,
): string {
  const text = [r.stderr, r.stdout, r.error?.message]
    .map((s) => (typeof s === "string" ? s.trim() : ""))
    .find((s) => s.length > 0);
  if (text) return text;
  if (r.status === null && r.error) return r.error.message;
  return fallback;
}

export function defaultExec(
  command: string,
  args: string[],
  opts?: { env?: NodeJS.ProcessEnv; interactive?: boolean },
): ExecResult {
  // Interactive commands (OAuth consent) must reach the terminal, otherwise the
  // login URL and prompt are captured and the user sees nothing to approve.
  // On Windows, npx is typically a .cmd shim — spawn without shell yields empty pipes.
  const useShell = process.platform === "win32" || command === "npx";
  const r = spawnSync(command, args, {
    encoding: "utf8",
    env: { ...process.env, ...opts?.env },
    stdio: opts?.interactive ? "inherit" : "pipe",
    shell: useShell,
  });
  return {
    status: r.status,
    stdout: r.stdout ?? "",
    stderr: r.stderr ?? "",
    error: r.error,
  };
}

/** Parse account ids (and optional names) from `wrangler whoami` text or JSON. */
export function parseWhoamiAccounts(output: string): CloudflareAccount[] {
  const trimmed = (output || "").trim();
  if (!trimmed) return [];

  // JSON forms: { accounts: [{ id, name }] } or array of accounts
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const data = JSON.parse(trimmed) as unknown;
      const list = Array.isArray(data)
        ? data
        : data &&
            typeof data === "object" &&
            Array.isArray((data as { accounts?: unknown }).accounts)
          ? (data as { accounts: unknown[] }).accounts
          : null;
      if (list) {
        const fromJson: CloudflareAccount[] = [];
        for (const item of list) {
          if (!item || typeof item !== "object") continue;
          const id =
            typeof (item as { id?: unknown }).id === "string"
              ? (item as { id: string }).id
              : typeof (item as { account_id?: unknown }).account_id === "string"
                ? (item as { account_id: string }).account_id
                : "";
          if (!/^[a-f0-9]{32}$/i.test(id)) continue;
          const name =
            typeof (item as { name?: unknown }).name === "string"
              ? (item as { name: string }).name
              : undefined;
          fromJson.push({ id: id.toLowerCase(), name });
        }
        if (fromJson.length) return uniqueAccounts(fromJson);
      }
    } catch {
      // fall through to text parse
    }
  }

  const accounts: CloudflareAccount[] = [];
  const lines = trimmed.split(/\r?\n/);
  for (const line of lines) {
    const ids = [...line.matchAll(ACCOUNT_ID_RE)].map((m) => m[1]!.toLowerCase());
    if (!ids.length) continue;
    // Prefer last hex token on the line (typical whoami table: name … id)
    const id = ids[ids.length - 1]!;
    const namePart = line
      .replace(ACCOUNT_ID_RE, "")
      .replace(/[|\u2502]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    accounts.push({
      id,
      name: namePart || undefined,
    });
  }
  return uniqueAccounts(accounts);
}

function uniqueAccounts(list: CloudflareAccount[]): CloudflareAccount[] {
  const seen = new Set<string>();
  const out: CloudflareAccount[] = [];
  for (const a of list) {
    if (seen.has(a.id)) continue;
    seen.add(a.id);
    out.push(a);
  }
  return out;
}

/** Parse Pages projects + custom domains from list --json or text. */
export function parsePagesProjectList(output: string): PagesProjectInfo[] {
  const trimmed = (output || "").trim();
  if (!trimmed) return [];

  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const data = JSON.parse(trimmed) as unknown;
      const list = Array.isArray(data)
        ? data
        : data &&
            typeof data === "object" &&
            Array.isArray((data as { projects?: unknown }).projects)
          ? (data as { projects: unknown[] }).projects
          : data &&
              typeof data === "object" &&
              Array.isArray((data as { result?: unknown }).result)
            ? (data as { result: unknown[] }).result
            : null;
      if (list) {
        const projects: PagesProjectInfo[] = [];
        for (const item of list) {
          if (!item || typeof item !== "object") continue;
          const name =
            typeof (item as { name?: unknown }).name === "string"
              ? (item as { name: string }).name
              : typeof (item as { project_name?: unknown }).project_name ===
                  "string"
                ? (item as { project_name: string }).project_name
                : "";
          if (!name) continue;
          const domains = collectDomains(item);
          projects.push({ name, domains });
        }
        if (projects.length) return projects;
      }
    } catch {
      // fall through
    }
  }

  // Text fallback: lines that look like "name  domain1, domain2" or include *.pages.dev
  const projects: PagesProjectInfo[] = [];
  for (const line of trimmed.split(/\r?\n/)) {
    const domainMatches = [
      ...line.matchAll(
        /\b([a-z0-9][a-z0-9.-]*\.(?:pages\.dev|[a-z0-9.-]+\.[a-z]{2,}))\b/gi,
      ),
    ].map((m) => m[1]!.toLowerCase());
    const nameMatch = /^[\s|]*([a-z0-9][a-z0-9_-]*)/i.exec(line);
    if (!nameMatch) continue;
    const name = nameMatch[1]!;
    if (
      /^(name|project|id|created|account)$/i.test(name) ||
      name.length < 2
    ) {
      continue;
    }
    projects.push({ name, domains: domainMatches });
  }
  return projects;
}

function collectDomains(item: object): string[] {
  const domains: string[] = [];
  const push = (v: unknown) => {
    if (typeof v === "string" && v.trim()) domains.push(v.trim().toLowerCase());
  };
  const rec = item as Record<string, unknown>;
  push(rec.subdomain);
  push(rec.domain);
  if (Array.isArray(rec.domains)) {
    for (const d of rec.domains) {
      if (typeof d === "string") push(d);
      else if (d && typeof d === "object") {
        push((d as { name?: unknown }).name);
        push((d as { domain?: unknown }).domain);
      }
    }
  }
  if (Array.isArray(rec.aliases)) {
    for (const a of rec.aliases) push(a);
  }
  if (rec.canonical_deployment && typeof rec.canonical_deployment === "object") {
    const cd = rec.canonical_deployment as Record<string, unknown>;
    if (Array.isArray(cd.aliases)) for (const a of cd.aliases) push(a);
  }
  return [...new Set(domains)];
}

function findProjectByHostname(
  projects: PagesProjectInfo[],
  hostname: string,
): PagesProjectInfo | undefined {
  const host = hostname.toLowerCase().replace(/^https?:\/\//, "");
  return projects.find((p) =>
    p.domains.some((d) => {
      const domain = d.toLowerCase().replace(/^https?:\/\//, "");
      return domain === host;
    }),
  );
}

function countFiles(dir: string): { count: number; tooLarge: string[] } {
  let count = 0;
  const tooLarge: string[] = [];
  const walk = (d: string) => {
    for (const name of readdirSync(d)) {
      const abs = join(d, name);
      const st = statSync(abs);
      if (st.isDirectory()) walk(abs);
      else {
        count += 1;
        if (st.size > PAGES_MAX_FILE_BYTES) tooLarge.push(abs);
      }
    }
  };
  if (existsSync(dir)) walk(dir);
  return { count, tooLarge };
}

function formatAccountTable(accounts: CloudflareAccount[]): string {
  return accounts
    .map((a) => (a.name ? `  - ${a.name} (${a.id})` : `  - ${a.id}`))
    .join("\n");
}

/**
 * Provider-neutral Docify publisher. Cloudflare Pages is the first adapter,
 * using Wrangler Direct Upload (no credentials written to the repo).
 */
export function createDocifyPublisher(
  configInput: unknown,
  deps: PublisherDeps = {},
): Publisher {
  const config = DocifyConfigSchema.parse(configInput);
  const exec = deps.exec ?? defaultExec;
  const fetchFn = deps.fetchFn ?? fetch;
  const log = deps.log ?? console.log;
  const publish = config.publish;

  if (!publish) {
    throw new Error("docify.config.json is missing publish configuration");
  }

  const publishCfg = publish;
  const hostname = resolvePublishHostname(publishCfg);
  const customDomainUrl = `https://${hostname}`;
  let project = publishCfg.projectName;
  const outputDir = config.build.outputDir;
  const configuredAccountId =
    publishCfg.accountId ||
    process.env.CLOUDFLARE_ACCOUNT_ID ||
    process.env.CF_ACCOUNT_ID ||
    "";
  let effectiveAccountId = configuredAccountId;
  const adoptExisting =
    deps.adoptExistingProject === true ||
    publishCfg.adoptExistingProject === true;

  const wranglerEnv = (): NodeJS.ProcessEnv =>
    effectiveAccountId ? { CLOUDFLARE_ACCOUNT_ID: effectiveAccountId } : {};

  const wrangler = (args: string[], opts?: { interactive?: boolean }) =>
    exec("npx", ["--yes", "wrangler", ...args], {
      env: wranglerEnv(),
      interactive: opts?.interactive,
    });

  const dashboardFor = (proj: string) =>
    effectiveAccountId
      ? `https://dash.cloudflare.com/${effectiveAccountId}/pages/view/${proj}`
      : `https://dash.cloudflare.com/?to=/:account/pages/view/${proj}`;

  const baseResult = (
    environment: "production" | "preview",
    extra: Partial<PublishResult> = {},
  ): PublishResult => ({
    provider: publishCfg.provider,
    project,
    environment,
    customDomainUrl,
    status: "ok",
    dashboardUrl: dashboardFor(project),
    ...extra,
  });

  type AccountResolution =
    | { ok: true; accountId: string; accounts: CloudflareAccount[] }
    | { ok: false; status: string; message: string };

  function resolveAccount(): AccountResolution {
    if (configuredAccountId) {
      effectiveAccountId = configuredAccountId;
      return {
        ok: true,
        accountId: configuredAccountId,
        accounts: [{ id: configuredAccountId }],
      };
    }

    // Prefer JSON when Wrangler supports it; fall back to text.
    let who = wrangler(["whoami", "--json"]);
    let combined = `${who.stdout || ""}\n${who.stderr || ""}`;
    let accounts = parseWhoamiAccounts(combined);
    if (who.status !== 0 || accounts.length === 0) {
      who = wrangler(["whoami"]);
      combined = `${who.stdout || ""}\n${who.stderr || ""}`;
      accounts = parseWhoamiAccounts(combined);
    }

    if (who.status !== 0 && accounts.length === 0) {
      return {
        ok: false,
        status: "preflight-failed",
        message: failedMessage(
          who,
          "Not logged in to Cloudflare. Run `docify publish connect`, then retry.",
        ),
      };
    }

    if (accounts.length === 0) {
      return {
        ok: false,
        status: "preflight-failed",
        message:
          "No Cloudflare accounts visible. Run `docify publish connect`, then retry.",
      };
    }

    if (accounts.length >= 2) {
      const first = accounts[0]!.id;
      return {
        ok: false,
        status: "preflight-failed",
        message: [
          "More than one Cloudflare account is available; set publish.accountId (or CLOUDFLARE_ACCOUNT_ID) for non-interactive deploy.",
          "Accounts:",
          formatAccountTable(accounts),
          "Add to docify.config.json:",
          JSON.stringify({ publish: { accountId: first } }, null, 2),
          "(Pick the correct account id from the list above.)",
        ].join("\n"),
      };
    }

    effectiveAccountId = accounts[0]!.id;
    return { ok: true, accountId: effectiveAccountId, accounts };
  }

  async function verifyDeployment(baseUrl: string): Promise<PublishResult> {
    const checked: string[] = [];
    const failed: string[] = [];
    for (const path of publishCfg.smokePaths) {
      const url = new URL(path, baseUrl.replace(/\/?$/, "/")).toString();
      checked.push(url);
      try {
        const res = await fetchFn(url, { method: "GET" });
        if (!res.ok) failed.push(`${url} (${res.status})`);
      } catch (e) {
        failed.push(`${url} (${e instanceof Error ? e.message : String(e)})`);
      }
    }
    return baseResult("production", {
      status: failed.length ? "verification-failed" : "verified",
      verification: { ok: failed.length === 0, checked, failed },
      providerUrl: baseUrl,
    });
  }

  function preflightBuildLimits() {
    if (!existsSync(outputDir)) {
      throw new Error(`Build output missing: ${outputDir}. Run build first.`);
    }
    const { count, tooLarge } = countFiles(outputDir);
    if (count > PAGES_MAX_FILES) {
      throw new Error(
        `Preflight failed: ${count} files exceeds Cloudflare Pages limit (${PAGES_MAX_FILES})`,
      );
    }
    if (tooLarge.length) {
      throw new Error(
        `Preflight failed: files exceed size limit:\n${tooLarge.slice(0, 10).join("\n")}`,
      );
    }
  }

  function runPreflight(): PublishResult {
    try {
      preflightBuildLimits();
    } catch (e) {
      return baseResult("production", {
        status: "preflight-failed",
        message: e instanceof Error ? e.message : String(e),
      });
    }

    const account = resolveAccount();
    if (!account.ok) {
      return baseResult("production", {
        status: account.status,
        message: account.message,
      });
    }

    const { count } = countFiles(outputDir);
    return baseResult("production", {
      status: "preflight-ok",
      message: `${count} files under ${PAGES_MAX_FILES}; account=${account.accountId}`,
    });
  }

  function ensureAccountOrFail(
    environment: "production" | "preview" = "production",
  ): PublishResult | null {
    const account = resolveAccount();
    if (!account.ok) {
      return baseResult(environment, {
        status: account.status,
        message: account.message,
      });
    }
    return null;
  }

  function listProjects(): { ok: true; projects: PagesProjectInfo[] } | {
    ok: false;
    result: PublishResult;
  } {
    let list = wrangler(["pages", "project", "list", "--json"]);
    let projects = parsePagesProjectList(list.stdout || list.stderr || "");
    if (list.status !== 0 || projects.length === 0) {
      list = wrangler(["pages", "project", "list"]);
      if (list.status !== 0) {
        return {
          ok: false,
          result: baseResult("production", {
            status: "setup-failed",
            message: failedMessage(
              list,
              "Failed to list Cloudflare Pages projects",
            ),
          }),
        };
      }
      projects = parsePagesProjectList(list.stdout || list.stderr || "");
    }
    return { ok: true, projects };
  }

  return {
    validateConfig() {
      return config;
    },

    async connect() {
      log("Connecting via Wrangler login (credentials stay outside the repo)…");
      log(
        "Approve the Cloudflare consent screen in the browser window that opens.",
      );
      const r = wrangler(["login"], { interactive: true });
      if (r.status !== 0) {
        return baseResult("production", {
          status: "connect-failed",
          message: failedMessage(r, "wrangler login failed"),
        });
      }
      const who = wrangler(["whoami"]);
      return baseResult("production", {
        status: "connected",
        message: (who.stdout || who.stderr || "Connected").trim() || "Connected",
      });
    },

    async whoami() {
      const who = wrangler(["whoami"]);
      return baseResult("production", {
        status: who.status === 0 ? "ok" : "whoami-failed",
        message:
          who.status === 0
            ? (who.stdout || who.stderr || "").trim() || "ok"
            : failedMessage(who, "wrangler whoami failed"),
        dashboardUrl: dashboardFor(project),
      });
    },

    preflight: runPreflight,

    async setup() {
      const accountFail = ensureAccountOrFail();
      if (accountFail) {
        return { ...accountFail, status: "setup-failed", message: accountFail.message };
      }

      log(`Setting up Cloudflare Pages project "${project}" for ${hostname}…`);
      const listed = listProjects();
      if (!listed.ok) return listed.result;

      const { projects } = listed;
      const byHostname = findProjectByHostname(projects, hostname);
      const nameExists = projects.some((p) => p.name === project);

      if (byHostname) {
        if (byHostname.name === project) {
          return baseResult("production", {
            status: "adopted-existing-project",
            message: `Hostname ${hostname} is already on Pages project "${project}". Associate custom domain in the dashboard if needed. Docify will not delete other domains.`,
            dashboardUrl: dashboardFor(project),
          });
        }
        if (!adoptExisting) {
          return baseResult("production", {
            status: "setup-failed",
            message: [
              `Hostname ${hostname} is already bound to Pages project "${byHostname.name}", but docify.config.json has projectName "${project}".`,
              `Set "projectName": "${byHostname.name}" (or pass --adopt / publish.adoptExistingProject: true) and retry.`,
            ].join("\n"),
            project: byHostname.name,
            dashboardUrl: dashboardFor(byHostname.name),
          });
        }
        project = byHostname.name;
        return baseResult("production", {
          status: "adopted-existing-project",
          message: `Adopted existing Pages project "${project}" that already serves ${hostname} (config projectName differed).`,
          dashboardUrl: dashboardFor(project),
        });
      }

      if (nameExists) {
        return baseResult("production", {
          status: "adopted-existing-project",
          message: `Associate custom domain ${hostname} in Cloudflare Pages if not already linked. Docify will not delete other domains.`,
          dashboardUrl: dashboardFor(project),
        });
      }

      const confirmed =
        deps.confirm == null
          ? true
          : await deps.confirm(
              `Create Cloudflare Pages project "${project}"? Direct Upload projects cannot later switch to Git integration.`,
            );
      if (!confirmed) {
        return baseResult("production", {
          status: "setup-cancelled",
          message: "User cancelled project creation",
        });
      }
      const created = wrangler([
        "pages",
        "project",
        "create",
        project,
        "--production-branch",
        publishCfg.productionBranch,
      ]);
      if (created.status !== 0) {
        return baseResult("production", {
          status: "setup-failed",
          message: failedMessage(created, "pages project create failed"),
        });
      }
      return baseResult("production", {
        status: "project-created",
        message: `Associate custom domain ${hostname} in Cloudflare Pages if not already linked. Docify will not delete other domains.`,
        dashboardUrl: dashboardFor(project),
      });
    },

    async deployProduction() {
      try {
        preflightBuildLimits();
      } catch (e) {
        return baseResult("production", {
          status: "deploy-failed",
          message: e instanceof Error ? e.message : String(e),
        });
      }
      const accountFail = ensureAccountOrFail();
      if (accountFail) {
        return {
          ...accountFail,
          status: "deploy-failed",
          message: accountFail.message,
        };
      }

      log(`Deploying ${outputDir} → Pages project ${project} (production)…`);
      const r = wrangler([
        "pages",
        "deploy",
        outputDir,
        "--project-name",
        project,
        "--branch",
        publishCfg.productionBranch,
        "--commit-dirty=true",
      ]);
      if (r.status !== 0) {
        return baseResult("production", {
          status: "deploy-failed",
          message: failedMessage(r, "pages deploy failed"),
        });
      }
      const urlMatch = /https:\/\/[^\s]+/.exec(r.stdout);
      const providerUrl = urlMatch?.[0];
      const verified = providerUrl
        ? await verifyDeployment(customDomainUrl)
        : baseResult("production", {
            status: "deployed",
            providerUrl,
            message: r.stdout.trim(),
          });
      return {
        ...verified,
        providerUrl: providerUrl ?? verified.providerUrl,
        message: r.stdout.trim() || verified.message,
        dashboardUrl: dashboardFor(project),
      };
    },

    async deployPreview(branch = "preview") {
      try {
        preflightBuildLimits();
      } catch (e) {
        return baseResult("preview", {
          status: "deploy-failed",
          message: e instanceof Error ? e.message : String(e),
        });
      }
      const accountFail = ensureAccountOrFail("preview");
      if (accountFail) {
        return {
          ...accountFail,
          status: "deploy-failed",
          message: accountFail.message,
        };
      }

      const r = wrangler([
        "pages",
        "deploy",
        outputDir,
        "--project-name",
        project,
        "--branch",
        branch,
        "--commit-dirty=true",
      ]);
      if (r.status !== 0) {
        return baseResult("preview", {
          status: "deploy-failed",
          message: failedMessage(r, "pages deploy failed"),
        });
      }
      const urlMatch = /https:\/\/[^\s]+/.exec(r.stdout);
      const providerUrl = urlMatch?.[0];
      return baseResult("preview", {
        status: "deployed",
        providerUrl,
        message: r.stdout.trim(),
        dashboardUrl: dashboardFor(project),
      });
    },

    async getStatus() {
      const accountFail = ensureAccountOrFail();
      if (accountFail) {
        return {
          ...accountFail,
          status: "status-failed",
          message: accountFail.message,
        };
      }
      const r = wrangler([
        "pages",
        "deployment",
        "list",
        "--project-name",
        project,
      ]);
      return baseResult("production", {
        status: r.status === 0 ? "ok" : "status-failed",
        message:
          r.status === 0
            ? (r.stdout || r.stderr).trim() || "ok"
            : failedMessage(r, "deployment list failed"),
        dashboardUrl: dashboardFor(project),
      });
    },

    async listDeployments() {
      const accountFail = ensureAccountOrFail();
      if (accountFail) {
        return {
          ...accountFail,
          status: "list-failed",
          message: accountFail.message,
          deployments: [],
        };
      }
      const r = wrangler([
        "pages",
        "deployment",
        "list",
        "--project-name",
        project,
      ]);
      return {
        ...baseResult("production", {
          status: r.status === 0 ? "ok" : "list-failed",
          message:
            r.status === 0
              ? (r.stdout || r.stderr).trim() || "ok"
              : failedMessage(r, "deployment list failed"),
          dashboardUrl: dashboardFor(project),
        }),
        deployments: [],
      };
    },

    async getDeployment(id: string) {
      return baseResult("production", {
        deploymentId: id,
        status: "ok",
        message: `Inspect deployment ${id} in the Cloudflare dashboard`,
        dashboardUrl: dashboardFor(project),
      });
    },

    verifyDeployment,

    async rollbackDeployment(id: string) {
      const accountFail = ensureAccountOrFail();
      if (accountFail) {
        return {
          ...accountFail,
          deploymentId: id,
          status: "rollback-failed",
          message: accountFail.message,
        };
      }
      const r = wrangler([
        "pages",
        "deployment",
        "rollback",
        id,
        "--project-name",
        project,
      ]);
      if (r.status !== 0) {
        return baseResult("production", {
          deploymentId: id,
          status: "rollback-failed",
          message: failedMessage(
            r,
            "Rollback failed. Use the Cloudflare Pages Deployments API rollback endpoint with a scoped API token.",
          ),
        });
      }
      return baseResult("production", {
        deploymentId: id,
        status: "rolled-back",
        message: r.stdout.trim() || `Rolled back ${id}`,
      });
    },

    async publish(opts = {}) {
      if (opts.preview) return this.deployPreview(opts.branch);
      return this.deployProduction();
    },
  };
}

export async function publishDocifySite(
  config: unknown,
  opts?: { preview?: boolean; branch?: string } & PublisherDeps,
): Promise<PublishResult> {
  const { preview, branch, ...deps } = opts ?? {};
  const publisher = createDocifyPublisher(config, deps);
  return publisher.publish({ preview, branch });
}
