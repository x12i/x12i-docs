import type { ReaderScope } from "@x12i/docifier-reader";

export type ParsedCommand =
  | { cmd: "help" }
  | { cmd: "center-check" }
  | { cmd: "push"; all: boolean; config?: string }
  | { cmd: "packages"; scope: ReaderScope }
  | { cmd: "install"; global: boolean; spec: string }
  | { cmd: "uninstall"; global: boolean; spec: string }
  | { cmd: "read"; name: string; kind: string; id: string }
  | { cmd: "search"; query: string; scope: ReaderScope }
  | { cmd: "mcp" };

function scopeOf(args: string[]): ReaderScope {
  const index = args.indexOf("--scope");
  const value = index >= 0 ? args[index + 1] : undefined;
  if (value === "project" || value === "global" || value === "all") return value;
  return "all";
}

function positional(args: string[]): string[] {
  const scopeIndex = args.indexOf("--scope");
  return args.filter((arg, index) => {
    if (arg.startsWith("-")) return false;
    if (scopeIndex >= 0 && index === scopeIndex + 1) return false;
    return true;
  });
}

export function parseArgs(argv: string[]): ParsedCommand {
  const args = [...argv];
  const command = args.shift() ?? "help";
  if (command === "help" || command === "--help" || command === "-h") return { cmd: "help" };
  if (command === "center" && args[0] === "check") return { cmd: "center-check" };
  if (command === "mcp") return { cmd: "mcp" };
  if (command === "push") {
    return {
      cmd: "push",
      all: args.includes("--all"),
      config: positional(args)[0],
    };
  }
  if (command === "packages") return { cmd: "packages", scope: scopeOf(args) };
  if (command === "install" || command === "uninstall") {
    const spec = positional(args)[0] ?? "";
    return {
      cmd: command,
      global: args.includes("-g") || args.includes("--global"),
      spec,
    };
  }
  if (command === "read") {
    const [name = "", kind = "", id = ""] = positional(args);
    return { cmd: "read", name, kind, id };
  }
  if (command === "search") {
    return { cmd: "search", query: positional(args).join(" "), scope: scopeOf(args) };
  }
  return { cmd: "help" };
}

export const HELP = `docifier — hybrid-db center for Docify knowledge packages

  docifier center check
  docifier push [--all] [docify.config.json]
  docifier packages [--scope project|global|all]
  docifier install [-g] <package>[@version]
  docifier uninstall [-g] <package>
  docifier read <package> <kind> <id>
  docifier search [--scope project|global|all] <query>
  docifier mcp

-g selects the user install prefix (%USERPROFILE%\\\\.docifier), like npm -g.
The center needs HYBRID_DB_API_URL, HYBRID_DB_CLIENT_ID, and HYBRID_DB_SECRET
(or the DOCIFY_* aliases). CF_STOREID does not authenticate.
`;
