# `@x12i/docify`

Knowledge SDK for the **x12i-docify** platform docs library (dogfood). Install as a **devDependency** only.

```bash
npm i -D @x12i/docify
```

```ts
import { docify } from "@x12i/docify";

docify.listUseCases();
docify.getUseCaseMarkdown("orient-docify");
docify.getBookMarkdown("00-platform-overview", "developers");
```

CLI: `docify list-books` · `docify use-case <id>` · `docify book <id> <audience>`

Content and site live in the `x12i-docify/` tree. Humans: `npm run docs` from that folder.

Platform packages remain `@x12i/docify-*` (core, theme, render, export, sdk, web, screenshots). This package is the **docs of docify itself**.
