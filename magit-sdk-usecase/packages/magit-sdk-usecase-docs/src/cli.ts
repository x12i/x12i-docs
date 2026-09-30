#!/usr/bin/env node
import { magitSdkUsecaseDocs } from "./index.js";

const [cmd, id, audience] = process.argv.slice(2);

function usage() {
  console.error(`Usage:
  magit-sdk-usecase-docs use-case <id>          Print assembled use-case markdown
  magit-sdk-usecase-docs book <id> <audience>   Print book markdown
  magit-sdk-usecase-docs list-use-cases         List use case ids
  magit-sdk-usecase-docs list-books             List book ids
`);
}

if (!cmd || cmd === "help" || cmd === "--help") {
  usage();
  process.exit(cmd ? 0 : 1);
}

if (cmd === "list-use-cases") {
  for (const uc of magitSdkUsecaseDocs.listUseCases()) {
    console.log(`${uc.id}\t${uc.title}`);
  }
  process.exit(0);
}

if (cmd === "list-books") {
  for (const b of magitSdkUsecaseDocs.listBooks()) {
    console.log(`${b.id}\t${b.title}\t${b.audiences.join(",")}`);
  }
  process.exit(0);
}

if (cmd === "use-case") {
  if (!id) {
    usage();
    process.exit(1);
  }
  const md = magitSdkUsecaseDocs.getUseCaseMarkdown(id);
  if (!md) {
    console.error(`Unknown use case: ${id}`);
    process.exit(1);
  }
  process.stdout.write(md);
  process.exit(0);
}

if (cmd === "book") {
  if (!id || !audience) {
    usage();
    process.exit(1);
  }
  const md = magitSdkUsecaseDocs.getBookMarkdown(
    id,
    audience as "developers" | "builders",
  );
  if (!md) {
    console.error(`Unknown book/audience: ${id} ${audience}`);
    process.exit(1);
  }
  process.stdout.write(md);
  process.exit(0);
}

usage();
process.exit(1);
