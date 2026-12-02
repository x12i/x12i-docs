import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  compareVersions,
  projectInstallPath,
  readInstallFile,
  removeInstall,
  resolveInstalled,
  splitPackageSpec,
  upsertInstall,
  writeInstallFile,
} from "./installs.js";

describe("install resolution", () => {
  it("splits a scoped spec into name and version", () => {
    expect(splitPackageSpec("@x12i/memorix-docs@1.3.1")).toEqual({
      name: "@x12i/memorix-docs",
      version: "1.3.1",
    });
    expect(splitPackageSpec("@x12i/memorix-docs")).toEqual({ name: "@x12i/memorix-docs" });
  });

  it("orders numeric versions", () => {
    expect(compareVersions("1.2.0", "1.10.0")).toBeLessThan(0);
    expect(compareVersions("2.0.0", "1.9.0")).toBeGreaterThan(0);
  });

  it("prefers the project pin over the global pin and the latest center version", () => {
    const published = [
      { name: "@x12i/memorix-docs", slug: "memorix", version: "1.0.0" },
      { name: "@x12i/memorix-docs", slug: "memorix", version: "1.2.0" },
    ];
    expect(
      resolveInstalled("memorix", {
        project: [{ name: "@x12i/memorix-docs", slug: "memorix", version: "1.0.0" }],
        global: [{ name: "@x12i/memorix-docs", slug: "memorix", version: "1.2.0" }],
        published,
      })?.version,
    ).toBe("1.0.0");
    expect(resolveInstalled("@x12i/memorix-docs", { published })?.version).toBe("1.2.0");
  });

  it("writes a project install file and a global file in different directories", () => {
    const root = mkdtempSync(join(tmpdir(), "docifier-install-"));
    const project = projectInstallPath(join(root, "app"));
    const globalFile = join(root, "home", ".docifier", "packages.json");
    writeInstallFile(project, upsertInstall([], { name: "@x12i/opx-docs", slug: "opx" }));
    writeInstallFile(
      globalFile,
      removeInstall(
        upsertInstall([{ name: "@x12i/opx-docs" }, { name: "@x12i/memorix-docs", slug: "memorix" }], {
          name: "@x12i/memorix-docs",
          slug: "memorix",
          version: "1.3.1",
        }),
        "@x12i/opx-docs",
      ),
    );
    expect(readInstallFile(project).packages).toEqual([{ name: "@x12i/opx-docs", slug: "opx" }]);
    expect(readInstallFile(globalFile).packages).toEqual([
      { name: "@x12i/memorix-docs", slug: "memorix", version: "1.3.1" },
    ]);
  });
});
