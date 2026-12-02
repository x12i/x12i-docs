import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { loadDocifyConfig } from "@x12i/docify-core";
import { openCenter, type CenterSession, type OpenCenterOptions } from "@x12i/docifier-reader";
import { bundleFromDirectory } from "./bundle-io.js";
import { pushBundle, type PushBundleInput, type PushResult } from "./persist.js";

export type CenterManifest = {
  provider: "hybrid-db";
  graphId: string;
  catalogVersion: string;
  packages: string[];
};

export function loadCenterManifest(path: string): CenterManifest {
  const raw = JSON.parse(readFileSync(path, "utf8")) as {
    provider?: string;
    packages?: unknown;
    catalog?: { graphId?: string; version?: string; engine?: string };
  };
  if (raw.provider !== "hybrid-db") {
    throw new Error(`docifier center manifest ${path} must set provider "hybrid-db".`);
  }
  if (raw.catalog?.engine && raw.catalog.engine !== "nexum") {
    throw new Error(`docifier center catalog engine must be nexum.`);
  }
  if (!Array.isArray(raw.packages) || raw.packages.some((item) => typeof item !== "string")) {
    throw new Error(`docifier center manifest ${path} needs a packages array.`);
  }
  return {
    provider: "hybrid-db",
    graphId: raw.catalog?.graphId ?? "docify",
    catalogVersion: raw.catalog?.version ?? "2.0.1",
    packages: raw.packages as string[],
  };
}

export type DocifierWriter = {
  session: CenterSession;
  pushBundle(input: PushBundleInput): Promise<PushResult>;
  push(configFile: string, graphId?: string): Promise<PushResult>;
  pushAll(manifestPath: string): Promise<PushResult[]>;
  close(): Promise<void>;
};

export async function createDocifierWriter(options: OpenCenterOptions = {}): Promise<DocifierWriter> {
  const session = options.session ?? (await openCenter(options));
  const owns = !options.session;
  const push = async (configFile: string, graphId?: string) => {
    const absolute = resolve(configFile);
    const config = loadDocifyConfig(absolute);
    if (!config.center) {
      throw new Error(`${absolute} has no center.package / center.slug block.`);
    }
    const contentRoot = isAbsolute(config.content.root)
      ? config.content.root
      : resolve(dirname(absolute), config.content.root);
    const outDir = mkdtempSync(join(tmpdir(), "docifier-build-"));
    const specifier = "@x12i/docify-export";
    let buildDocifyLibrary: (input: {
      contentRoot: string;
      outDir: string;
      tryPdf?: boolean;
    }) => Promise<unknown>;
    try {
      const loaded = (await import(specifier)) as {
        buildDocifyLibrary: typeof buildDocifyLibrary;
      };
      buildDocifyLibrary = loaded.buildDocifyLibrary;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(
        `docifier push needs a built @x12i/docify-export. From x12i-docify run npm run build. ${message}`,
      );
    }
    await buildDocifyLibrary({
      contentRoot,
      outDir,
      tryPdf: false,
    });
    const built = bundleFromDirectory(outDir, {
      slug: config.center.slug,
      name: config.center.package,
      product: config.product.slug,
      graphId,
    });
    return pushBundle(session, built);
  };
  return {
    session,
    pushBundle(input) {
      return pushBundle(session, input);
    },
    push,
    async pushAll(manifestPath) {
      const manifest = loadCenterManifest(manifestPath);
      const base = dirname(resolve(manifestPath));
      const results: PushResult[] = [];
      for (const relativeConfig of manifest.packages) {
        results.push(await push(resolve(base, relativeConfig), manifest.graphId));
      }
      return results;
    },
    async close() {
      if (owns) await session.close();
    },
  };
}
