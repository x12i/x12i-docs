import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { parseEnvContent } from "@x12i/hybrid-docstore";

/** Canonical names reported when the center is not configured. Aliases are accepted. */
export const CENTER_ENV_KEYS = [
  "HYBRID_DB_API_URL",
  "HYBRID_DB_CLIENT_ID",
  "HYBRID_DB_SECRET",
] as const;

const ALIASES = {
  apiUrl: ["HYBRID_DB_API_URL", "DOCIFY_API_URL"],
  clientId: ["HYBRID_DB_CLIENT_ID", "DOCIFY_ACCESS_CLIENT_ID"],
  clientSecret: ["HYBRID_DB_SECRET", "DOCIFY_ACCESS_CLIENT_SECRET"],
  bucketUrl: ["HYBRID_BUCKET_URL", "DOCIFY_BUCKET_URL"],
  folder: ["HYBRID_DB_FOLDER", "DOCIFY_FOLDER"],
} as const;

export type CenterCredentials = {
  apiUrl: string;
  clientId: string;
  clientSecret: string;
  bucketUrl: string;
  folder?: string;
};

export type GlobalCenterFile = {
  envFile?: string;
  apiUrl?: string;
};

export class CenterConfigError extends Error {
  readonly missing: string[];

  constructor(missing: string[]) {
    super(
      missing.length
        ? `Docifier center is missing ${missing.join(", ")}. CF_STOREID does not authenticate.`
        : "Docifier center configuration is incomplete.",
    );
    this.name = "CenterConfigError";
    this.missing = missing;
  }
}

function first(env: Record<string, string | undefined>, keys: readonly string[]): string | undefined {
  for (const key of keys) {
    const value = env[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return undefined;
}

export function missingCenterKeys(env: Record<string, string | undefined>): string[] {
  const missing: string[] = [];
  if (!first(env, ALIASES.apiUrl)) missing.push("HYBRID_DB_API_URL");
  if (!first(env, ALIASES.clientId)) missing.push("HYBRID_DB_CLIENT_ID");
  if (!first(env, ALIASES.clientSecret)) missing.push("HYBRID_DB_SECRET");
  return missing;
}

export function readCredentials(env: Record<string, string | undefined>): CenterCredentials {
  const missing = missingCenterKeys(env);
  if (missing.length) throw new CenterConfigError(missing);
  const apiUrl = first(env, ALIASES.apiUrl)!.replace(/\/$/, "");
  const folder = first(env, ALIASES.folder);
  const bucket = first(env, ALIASES.bucketUrl);
  return {
    apiUrl,
    clientId: first(env, ALIASES.clientId)!,
    clientSecret: first(env, ALIASES.clientSecret)!,
    bucketUrl: (bucket ?? `${apiUrl}/r2`).replace(/\/$/, ""),
    ...(folder ? { folder } : {}),
  };
}

export function globalDocifierDir(home = homedir()): string {
  return join(home, ".docifier");
}

export function readGlobalCenterFile(home = homedir()): GlobalCenterFile {
  const path = join(globalDocifierDir(home), "center.json");
  if (!existsSync(path)) return {};
  try {
    const parsed = JSON.parse(readFileSync(path, "utf8")) as GlobalCenterFile;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

/** Merge an env file without overriding keys already set. Does not write process.env. */
export function mergeEnvFile(
  env: Record<string, string | undefined>,
  filePath: string | undefined,
): Record<string, string | undefined> {
  if (!filePath || !existsSync(filePath)) return { ...env };
  const parsed = parseEnvContent(readFileSync(filePath, "utf8"));
  const next = { ...env };
  for (const [key, value] of Object.entries(parsed)) {
    if (next[key] === undefined) next[key] = value;
  }
  return next;
}

/**
 * Resolve the center environment: process env, then optional global `center.json`
 * `envFile`, then an explicit api URL override. Secrets are never taken from JSON.
 */
export function resolveCenterEnv(options: {
  env?: Record<string, string | undefined>;
  envFile?: string;
  homeDir?: string;
} = {}): Record<string, string | undefined> {
  const home = options.homeDir ?? homedir();
  const globalFile = readGlobalCenterFile(home);
  let env = { ...(options.env ?? process.env) };
  env = mergeEnvFile(env, globalFile.envFile);
  env = mergeEnvFile(env, options.envFile);
  if (globalFile.apiUrl && !first(env, ALIASES.apiUrl)) {
    env = { ...env, HYBRID_DB_API_URL: globalFile.apiUrl };
  }
  return env;
}
