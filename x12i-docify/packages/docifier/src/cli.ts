import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { resolve } from "node:path";
import {
  checkCenter,
  createDocifierReader,
  globalInstallPath,
  projectInstallPath,
  readInstallFile,
  removeInstall,
  splitPackageSpec,
  upsertInstall,
  writeInstallFile,
} from "@x12i/docifier-reader";
import { HELP, parseArgs } from "./args.js";
import { createDocifierWriter, loadCenterManifest } from "./writer.js";
import { startMcp } from "./mcp.js";

function findUp(start: string, name: string): string | undefined {
  let dir = resolve(start);
  for (;;) {
    const candidate = resolve(dir, name);
    if (existsSync(candidate)) return candidate;
    const parent = resolve(dir, "..");
    if (parent === dir) return undefined;
    dir = parent;
  }
}

async function install(spec: string, global: boolean, cwd: string, home: string): Promise<void> {
  const parsed = splitPackageSpec(spec);
  if (!parsed.name) throw new Error("install needs a package name.");
  let slug: string | undefined;
  let version = parsed.version;
  try {
    const reader = await createDocifierReader({ scope: "all", cwd, homeDir: home });
    const published = await reader.packages();
    const match = published.find((item) => item.name === parsed.name || item.slug === parsed.name);
    if (match) {
      slug = match.slug;
      version ??= match.version;
    }
    await reader.close();
  } catch {
    // A pin can be recorded before the center is reachable.
  }
  const path = global ? globalInstallPath(home) : projectInstallPath(cwd);
  const next = upsertInstall(readInstallFile(path).packages, {
    name: parsed.name,
    ...(version ? { version } : {}),
    ...(slug ? { slug } : {}),
  });
  writeInstallFile(path, next);
  console.log(JSON.stringify({ installed: parsed.name, version, slug, global, path }, null, 2));
}

export async function main(argv = process.argv.slice(2)): Promise<number> {
  const command = parseArgs(argv);
  const cwd = process.cwd();
  const home = process.env.DOCIFIER_HOME || homedir();

  if (command.cmd === "help") {
    console.log(HELP);
    return 0;
  }

  if (command.cmd === "center-check") {
    const health = await checkCenter({ homeDir: home });
    console.log(JSON.stringify(health, null, 2));
    return health.ok ? 0 : 1;
  }

  if (command.cmd === "mcp") {
    await startMcp({ cwd, homeDir: home });
    return 0;
  }

  if (command.cmd === "packages") {
    const reader = await createDocifierReader({ scope: command.scope, cwd, homeDir: home });
    const packages = await reader.packages();
    await reader.close();
    console.log(JSON.stringify(packages, null, 2));
    return 0;
  }

  if (command.cmd === "search") {
    const reader = await createDocifierReader({ scope: command.scope, cwd, homeDir: home });
    const hits = await reader.search(command.query);
    await reader.close();
    console.log(JSON.stringify(hits, null, 2));
    return 0;
  }

  if (command.cmd === "read") {
    const reader = await createDocifierReader({ cwd, homeDir: home });
    const markdown = await reader.getMarkdown(command.name, command.kind, command.id);
    await reader.close();
    if (!markdown) {
      console.error(`No ${command.kind} ${command.id} in ${command.name}.`);
      return 1;
    }
    console.log(markdown);
    return 0;
  }

  if (command.cmd === "install") {
    await install(command.spec, command.global, cwd, home);
    return 0;
  }

  if (command.cmd === "uninstall") {
    const parsed = splitPackageSpec(command.spec);
    const path = command.global ? globalInstallPath(home) : projectInstallPath(cwd);
    writeInstallFile(path, removeInstall(readInstallFile(path).packages, parsed.name));
    console.log(JSON.stringify({ removed: parsed.name, global: command.global, path }, null, 2));
    return 0;
  }

  if (command.cmd === "push") {
    const writer = await createDocifierWriter({ homeDir: home });
    try {
      if (command.all) {
        const manifest = command.config
          ? resolve(command.config)
          : findUp(cwd, "docifier.center.json");
        if (!manifest) throw new Error("docifier.center.json was not found.");
        loadCenterManifest(manifest);
        const results = await writer.pushAll(manifest);
        console.log(JSON.stringify(results, null, 2));
        return 0;
      }
      const config = command.config
        ? resolve(command.config)
        : findUp(cwd, "docify.config.json");
      if (!config) throw new Error("docify.config.json was not found.");
      const result = await writer.push(config);
      console.log(JSON.stringify(result, null, 2));
      return 0;
    } finally {
      await writer.close();
    }
  }

  console.log(HELP);
  return 1;
}
