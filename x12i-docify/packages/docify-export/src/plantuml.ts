/**
 * Build-time PlantUML → local SVG via CLI (`plantuml` or DOCIFY_PLANTUML_CMD).
 * No remote servers / CDN. Fails clearly when PlantUML content exists but CLI is missing.
 */
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";

export type PlantUmlRenderInput = {
  id: string;
  code: string;
};

function resolvePlantUmlCmd(): string | null {
  const fromEnv = process.env.DOCIFY_PLANTUML_CMD?.trim();
  if (fromEnv) return fromEnv;
  const which = spawnSync("which", ["plantuml"], { encoding: "utf8" });
  if (which.status === 0 && which.stdout.trim()) return which.stdout.trim();
  const javaJar = process.env.DOCIFY_PLANTUML_JAR?.trim();
  if (javaJar && existsSync(javaJar)) return `java -jar ${javaJar}`;
  return null;
}

/**
 * Render one PlantUML diagram to SVG at `outSvgPath`.
 * Returns `{ ok: true }` or throws / returns error when CLI missing.
 */
export function renderPlantUmlSvg(
  input: PlantUmlRenderInput,
  outSvgPath: string,
): { ok: true; path: string } {
  const cmd = resolvePlantUmlCmd();
  if (!cmd) {
    throw new Error(
      `PlantUML diagram "${input.id}" requires a local PlantUML CLI. ` +
        `Install \`plantuml\` on PATH or set DOCIFY_PLANTUML_CMD (or DOCIFY_PLANTUML_JAR). ` +
        `Remote PlantUML servers are not supported.`,
    );
  }

  mkdirSync(dirname(outSvgPath), { recursive: true });
  const work = mkdtempSync(join(tmpdir(), "docify-plantuml-"));
  try {
    const pumlPath = join(work, `${input.id}.puml`);
    writeFileSync(pumlPath, input.code.endsWith("\n") ? input.code : input.code + "\n");

    const parts = cmd.split(/\s+/);
    const bin = parts[0];
    const baseArgs = parts.slice(1);
    // plantuml -tsvg -o <dir> file.puml
    const outDir = dirname(outSvgPath);
    const args = [...baseArgs, "-tsvg", "-o", outDir, pumlPath];
    const result = spawnSync(bin, args, { encoding: "utf8" });
    if (result.status !== 0) {
      throw new Error(
        `PlantUML render failed for "${input.id}": ${result.stderr || result.stdout || `exit ${result.status}`}`,
      );
    }

    // CLI may write <id>.svg into outDir
    const produced = join(outDir, `${input.id}.svg`);
    if (!existsSync(produced) && existsSync(outSvgPath)) {
      return { ok: true, path: outSvgPath };
    }
    if (existsSync(produced) && produced !== outSvgPath) {
      writeFileSync(outSvgPath, readFileSync(produced));
    }
    if (!existsSync(outSvgPath)) {
      // Some plantuml versions write next to source
      const alt = join(work, `${input.id}.svg`);
      if (existsSync(alt)) {
        writeFileSync(outSvgPath, readFileSync(alt));
      }
    }
    if (!existsSync(outSvgPath)) {
      throw new Error(
        `PlantUML did not produce SVG for "${input.id}" at ${outSvgPath}`,
      );
    }
    return { ok: true, path: outSvgPath };
  } finally {
    try {
      rmSync(work, { recursive: true, force: true });
    } catch {
      /* ignore */
    }
  }
}

/** Render many diagrams into `assetsDir/plantuml/<id>.svg`. */
export function renderPlantUmlAssets(
  diagrams: PlantUmlRenderInput[],
  assetsDir: string,
): string[] {
  if (!diagrams.length) return [];
  const written: string[] = [];
  const outDir = join(assetsDir, "plantuml");
  mkdirSync(outDir, { recursive: true });
  for (const d of diagrams) {
    const path = join(outDir, `${d.id}.svg`);
    renderPlantUmlSvg(d, path);
    written.push(path);
  }
  return written;
}

/** Placeholder SVG used only in tests when DOCIFY_PLANTUML_STUB=1. */
export function writeStubPlantUmlSvg(
  input: PlantUmlRenderInput,
  outSvgPath: string,
): void {
  mkdirSync(dirname(outSvgPath), { recursive: true });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="120" role="img" aria-label="${input.id}">
  <rect width="100%" height="100%" fill="#f4f6f8"/>
  <text x="24" y="64" font-family="monospace" font-size="14">PlantUML stub: ${input.id}</text>
</svg>
`;
  writeFileSync(outSvgPath, svg);
}

export function renderPlantUmlAssetsOrStub(
  diagrams: PlantUmlRenderInput[],
  assetsDir: string,
): string[] {
  if (!diagrams.length) return [];
  if (process.env.DOCIFY_PLANTUML_STUB === "1") {
    const written: string[] = [];
    const outDir = join(assetsDir, "plantuml");
    mkdirSync(outDir, { recursive: true });
    for (const d of diagrams) {
      const path = join(outDir, `${d.id}.svg`);
      writeStubPlantUmlSvg(d, path);
      written.push(path);
    }
    return written;
  }
  return renderPlantUmlAssets(diagrams, assetsDir);
}
