/**
 * Product docs libraries keep READMEs to two lines: a title and one pointer.
 * How-to for Docify belongs in Docify (or authored library content) — not here.
 */

export type LibraryReadmeInput = {
  /** Display product name, e.g. "KnowX" or "Memorix". */
  product: string;
  /** npm knowledge package, e.g. "@x12i/knowx-docs". */
  knowledgePackage: string;
};

export type KnowledgePackageReadmeInput = {
  product: string;
  knowledgePackage: string;
};

/** Library root README.md — exactly two non-empty lines. */
export function libraryRootReadme(input: LibraryReadmeInput): string {
  const product = input.product.trim() || "Product";
  const pkg = input.knowledgePackage.trim() || "@scope/product-docs";
  return (
    `# ${product} docs\n` +
    `\n` +
    `${product} docs library. Humans: \`npm run docs\`. Agents: \`npm i -D ${pkg}\`. Built with Docify (\`@x12i/docify\`) — keep this README to these two lines; put Docify how-to in Docify, not here.\n`
  );
}

/** Published knowledge package README.md — exactly two non-empty lines. */
export function knowledgePackageReadme(
  input: KnowledgePackageReadmeInput,
): string {
  const product = input.product.trim() || "Product";
  const pkg = input.knowledgePackage.trim() || "@scope/product-docs";
  return (
    `# \`${pkg}\`\n` +
    `\n` +
    `${product} knowledge SDK — install as a **devDependency** only (\`npm i -D ${pkg}\`). Built with Docify; authoring and the human site live in the parent docs library — keep this README to these two lines.\n`
  );
}

export type ReadmeKind = "library-root" | "knowledge-package";

export type ReadmeShapeIssue = {
  code: string;
  message: string;
};

/**
 * Soft contract for product-library READMEs: two non-empty lines, Docify pointer,
 * no mini-manual (no ## sections / fenced how-to blocks).
 */
export function checkReadmeShape(
  content: string,
  kind: ReadmeKind,
): ReadmeShapeIssue[] {
  const issues: ReadmeShapeIssue[] = [];
  const nonEmpty = content
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  if (nonEmpty.length === 0) {
    issues.push({
      code: "readme-empty",
      message: "README.md is empty — use the Docify two-line template",
    });
    return issues;
  }

  if (!nonEmpty[0]!.startsWith("# ")) {
    issues.push({
      code: "readme-title",
      message: "README.md must start with a single # title line",
    });
  }

  if (nonEmpty.length > 2) {
    issues.push({
      code: "readme-too-long",
      message: `README.md has ${nonEmpty.length} non-empty lines; keep exactly two (title + one Docify pointer). Do not make the README about Docify.`,
    });
  }

  if (nonEmpty.length < 2) {
    issues.push({
      code: "readme-too-short",
      message: "README.md needs a second line pointing at Docify + how to open/install this library",
    });
  }

  const body = nonEmpty.slice(1).join("\n");
  if (body && !/docify/i.test(body)) {
    issues.push({
      code: "readme-missing-docify",
      message: "README.md body must mention Docify so agents know where authoring/build docs live",
    });
  }

  if (/^##\s/m.test(content) || /```/.test(content)) {
    issues.push({
      code: "readme-not-manual",
      message:
        kind === "knowledge-package"
          ? "Knowledge package README must not grow into a Docify/SDK manual — use the two-line template"
          : "Library README must not grow into a Docify manual — use the two-line template",
    });
  }

  return issues;
}
