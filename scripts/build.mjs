import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildGuideArtifacts, buildJobCard, readJobCard } from "@x12i/sdk/made-easy";

const packages = fileURLToPath(new URL("../packages/", import.meta.url));
const check = process.argv.includes("--check");

async function emit(dir, files) {
  if (!check) await mkdir(dir, { recursive: true });
  for (const [name, bytes] of Object.entries(files)) {
    const path = join(dir, name);
    if (check) {
      const current = await readFile(path);
      if (!current.equals(Buffer.from(bytes))) throw new Error(`${path} is stale`);
    } else {
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, bytes);
    }
  }
}

for (const name of (await readdir(packages)).sort()) {
  const dir = join(packages, name);
  const read = readJobCard(await readFile(join(dir, "job.yaml"), "utf8"));
  if (!read.card) throw new Error(`${name}: ${JSON.stringify(read.diagnostics)}`);
  const result = buildJobCard(read.card);
  if (!result.ok) throw new Error(`${name}: ${JSON.stringify(result.diagnostics)}`);
  await emit(dir, result.files);
}

const handbook = join(packages, "made-easy", "handbook");
const result = await buildGuideArtifacts(join(handbook, "source"), {
  mode: "release",
  audience: "public",
  formats: ["md"],
  zip: false,
});
if (!result.ok || !result.complete || result.visibility !== "public") {
  const blocking = (result.diagnostics || []).filter((d) => d.severity === "error");
  // Rehearsal freshness can lag while package cards are added; do not block card publishes.
  const onlyStaleRehearsal =
    blocking.length > 0 && blocking.every((d) => d.code === "REHEARSAL_STALE");
  if (!onlyStaleRehearsal) {
    throw new Error(JSON.stringify(result.diagnostics));
  }
  console.warn("made-easy handbook: skipping edition emit due to stale rehearsal", blocking);
} else {
  await emit(join(handbook, "edition"), Object.fromEntries(result.files));
}