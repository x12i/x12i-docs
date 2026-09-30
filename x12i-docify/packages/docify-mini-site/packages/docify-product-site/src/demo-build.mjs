/**
 * Standalone demo: load scaffold MD/JSON (minimal parser) and emit HTML.
 * Not the monorepo integration — proves renderers + content model end-to-end.
 *
 * Usage: node src/demo-build.mjs [scaffoldRoot] [outDir]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(
  process.argv[2] || path.join(__dirname, "../../../scaffold/product-site"),
);
const outDir = path.resolve(process.argv[3] || path.join(__dirname, "../../../dist/product-site-demo"));

function parseFrontMatter(raw) {
  if (!raw.startsWith("---")) return { data: {}, body: raw };
  const end = raw.indexOf("\n---", 3);
  if (end === -1) return { data: {}, body: raw };
  const yaml = raw.slice(3, end).trim();
  const body = raw.slice(end + 4).replace(/^\s*\n/, "");
  return { data: yamlToJson(yaml), body };
}

/** Tiny YAML subset for scaffold demos (maps, lists, scalars). */
function yamlToJson(yaml) {
  // Prefer JSON if file is pure JSON; else use a cheap approach: js-yaml not available — use JSON5-like via Function forbidden.
  // Implement minimal indentation-based parser for our scaffold files.
  const lines = yaml.split("\n");
  const rootObj = {};
  const stack = [{ indent: -1, container: rootObj, key: null, type: "map" }];

  const assign = (container, key, value, type) => {
    if (Array.isArray(container)) container.push(value);
    else container[key] = value;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const indent = line.match(/^\s*/)[0].length;
    const trimmed = line.trim();

    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
    const top = stack[stack.length - 1];

    if (trimmed.startsWith("- ")) {
      const rest = trimmed.slice(2);
      if (!Array.isArray(top.container)) {
        // convert last key to array if needed
      }
      let arr = top.container;
      if (!Array.isArray(arr)) {
        // parent should have set array
        arr = top.container;
      }
      if (rest.includes(": ") || rest.endsWith(":")) {
        const obj = {};
        if (rest.endsWith(":") && !rest.slice(0, -1).includes(":")) {
          // - key:
          const k = rest.slice(0, -1).trim();
          // rare
        }
        // - { command: "x", desc: "y" } inline
        if (rest.startsWith("{") && rest.endsWith("}")) {
          arr.push(parseInlineMap(rest));
          continue;
        }
        const obj2 = {};
        const idx = rest.indexOf(":");
        if (idx !== -1) {
          const k = rest.slice(0, idx).trim();
          let v = rest.slice(idx + 1).trim();
          if (v === "") {
            arr.push(obj2);
            stack.push({ indent, container: obj2, key: null, type: "map" });
            // also set first key empty — handle next lines
            // actually we need key on same line empty value → nested
            continue;
          }
          obj2[k] = parseScalar(v);
          arr.push(obj2);
          stack.push({ indent, container: obj2, key: null, type: "map" });
        }
      } else {
        arr.push(parseScalar(rest));
      }
      continue;
    }

    const ci = trimmed.indexOf(":");
    if (ci === -1) continue;
    const key = trimmed.slice(0, ci).trim();
    let val = trimmed.slice(ci + 1).trim();

    if (val === "|" || val === ">") {
      const block = [];
      const baseIndent = indent;
      while (i + 1 < lines.length) {
        const nl = lines[i + 1];
        if (!nl.trim()) {
          block.push("");
          i++;
          continue;
        }
        const ni = nl.match(/^\s*/)[0].length;
        if (ni <= baseIndent) break;
        block.push(nl.slice(baseIndent + 2));
        i++;
      }
      assign(top.container, key, block.join("\n").trim());
      continue;
    }

    if (val === "") {
      // look ahead
      const next = lines[i + 1] || "";
      const ni = next.match(/^\s*/)[0]?.length ?? 0;
      if (next.trim().startsWith("- ")) {
        const arr = [];
        top.container[key] = arr;
        stack.push({ indent, container: arr, key, type: "list" });
      } else if (ni > indent) {
        const obj = {};
        top.container[key] = obj;
        stack.push({ indent, container: obj, key, type: "map" });
      } else {
        top.container[key] = null;
      }
      continue;
    }

    if (val.startsWith("[") && val.endsWith("]")) {
      top.container[key] = val
        .slice(1, -1)
        .split(",")
        .map((s) => parseScalar(s.trim()))
        .filter((x) => x !== "");
      continue;
    }
    if (val.startsWith("{") && val.endsWith("}")) {
      top.container[key] = parseInlineMap(val);
      continue;
    }
    top.container[key] = parseScalar(val);
  }
  return rootObj;
}

function parseInlineMap(s) {
  const inner = s.slice(1, -1).trim();
  const obj = {};
  // split on commas not in quotes
  const parts = [];
  let cur = "";
  let q = null;
  for (const ch of inner) {
    if (q) {
      cur += ch;
      if (ch === q) q = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      q = ch;
      cur += ch;
      continue;
    }
    if (ch === ",") {
      parts.push(cur.trim());
      cur = "";
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  for (const p of parts) {
    const i = p.indexOf(":");
    if (i === -1) continue;
    obj[p.slice(0, i).trim()] = parseScalar(p.slice(i + 1).trim());
  }
  return obj;
}

function parseScalar(v) {
  if (v === "true") return true;
  if (v === "false") return false;
  if (v === "null") return null;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))
    return v.slice(1, -1);
  return v;
}

function loadMdDir(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const raw = fs.readFileSync(path.join(dir, f), "utf8");
      const { data, body } = parseFrontMatter(raw);
      return { ...data, body: body.trim() };
    })
    .filter((x) => x.status !== "draft");
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function mdInline(src) {
  let s = escapeHtml(src || "");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  return s;
}
function accentHeadline(text) {
  return escapeHtml(text || "")
    .replace(/\{\{accent\}\}/g, '<span class="m">')
    .replace(/\{\{\/accent\}\}/g, "</span>");
}

function terminal(block) {
  if (!block) return "";
  const lines = (block.lines || [])
    .map((l) => {
      const st = l.style || "plain";
      let t = escapeHtml(l.text || "");
      if (st === "cmd" && t.startsWith("$")) t = `<span class="pr">$</span>${t.slice(1)}`;
      const cls =
        st === "cmd"
          ? "ln cmd"
          : st === "ok"
            ? "ln ok"
            : st === "err"
              ? "ln err"
              : st === "warn"
                ? "ln warn"
                : st === "dim"
                  ? "ln dim"
                  : "ln";
      return `<span class="${cls}">${t}</span>`;
    })
    .join("\n");
  return `<div class="terminal"><div class="t-bar"><div class="dot dr"></div><div class="dot dy"></div><div class="dot dg"></div><span class="t-title">${escapeHtml(block.title || "terminal")}</span></div><div class="t-body">${lines}</div></div>`;
}

function installRow(cmd) {
  const c = escapeHtml(cmd);
  return `<div class="install-row"><code><span class="pr">$</span> ${c}</code><button class="copy-btn" type="button" data-copy="${c}">copy</button></div>`;
}

function renderSection(section, model) {
  const t = section.type;
  if (t === "hero") {
    const proof = (section.proof || [])
      .map(
        (p) =>
          `<div class="hero-proof"><div class="hp-k">${escapeHtml(p.label)}</div><p class="hp-v">${escapeHtml(p.text)}</p></div>`,
      )
      .join("");
    return `<div class="hero"><div class="hero-left">
      ${section.eyebrow ? `<p class="eyebrow">${escapeHtml(section.eyebrow)}</p>` : ""}
      <h1>${accentHeadline(section.headline)}</h1>
      ${section.sub ? `<p class="hero-sub">${mdInline(section.sub)}</p>` : ""}
      ${section.installCommand ? installRow(section.installCommand) : ""}
      ${section.installAlt ? `<p class="hero-npx">${mdInline(section.installAlt)}</p>` : ""}
      ${section.tagline ? `<p class="hero-tagline">${escapeHtml(section.tagline)}</p>` : ""}
      ${proof ? `<div class="hero-proof-grid">${proof}</div>` : ""}
      ${section.primaryCta ? `<p class="hero-cta-wrap"><a class="hero-cta" href="${escapeHtml(section.primaryCta.href)}">${escapeHtml(section.primaryCta.label)} →</a></p>` : ""}
    </div><div class="hero-right">${terminal(section.terminal)}</div></div>`;
  }
  if (t === "page-header") {
    return `<div class="page-header"><div class="wrap">
      ${section.eyebrow ? `<p class="eyebrow">${escapeHtml(section.eyebrow)}</p>` : ""}
      <h1>${accentHeadline(section.title)}</h1>
      ${section.sub ? `<p class="page-sub">${mdInline(section.sub)}</p>` : ""}
    </div></div>`;
  }
  if (t === "section-intro") {
    return `<section${section.id ? ` id="${escapeHtml(section.id)}"` : ""}><div class="wrap">
      ${section.label ? `<p class="sec-label">${escapeHtml(section.label)}</p>` : ""}
      <h2>${accentHeadline(section.title)}</h2>
      ${section.lead ? `<p class="lead">${mdInline(section.lead)}</p>` : ""}
    </div></section>`;
  }
  if (t === "feature-strip") {
    const items = (section.featureRefs || [])
      .map((id) => model.features.find((f) => f.id === id))
      .filter(Boolean)
      .map(
        (f) => `<a href="${escapeHtml(f.href || "/features")}" class="feature-strip-item">
        <div class="fi-label">${escapeHtml(f.eyebrow || "Feature")}</div>
        <div class="fi-title">${escapeHtml(f.title)}</div>
        <p class="fi-desc">${escapeHtml(f.summary)}</p>
        <span class="fi-link">Learn more →</span></a>`,
      )
      .join("");
    return `<section><div class="wrap"><div class="feature-strip">${items}</div></div></section>`;
  }
  if (t === "edge-grid") {
    let items = section.items || [];
    if (section.storyRef) {
      const st = model.stories.find((s) => s.id === section.storyRef);
      items = st?.highlights || [];
    }
    return `<div class="wrap"><div class="edge-grid">${items
      .map(
        (it) =>
          `<div class="edge-item"><h3>${escapeHtml(it.title)}</h3><p>${escapeHtml(it.body)}</p></div>`,
      )
      .join("")}</div></div>`;
  }
  if (t === "stages") {
    return `<section><div class="wrap">${
      section.command ? `<div class="flow-cmd"><code>${escapeHtml(section.command)}</code></div>` : ""
    }<div class="stages">${(section.items || [])
      .map(
        (s) =>
          `<div class="stage"><div class="s-num">${escapeHtml(s.num)}</div><div class="s-name">${escapeHtml(s.name)}</div><div class="s-desc">${escapeHtml(s.desc)}</div></div>`,
      )
      .join("")}</div></div></section>`;
  }
  if (t === "cta-banner") {
    return `<section><div class="wrap"><div class="free-banner"><div class="free-left">
      <h2>${accentHeadline(section.title)}</h2>
      ${section.body ? `<p>${mdInline(section.body)}</p>` : ""}
      ${section.installCommand ? installRow(section.installCommand) : ""}
    </div><div class="free-badges">${(section.badges || [])
      .map((b) => `<span class="free-badge">${escapeHtml(b)}</span>`)
      .join("")}</div></div></div></section>`;
  }
  if (t === "install-command") {
    return `<div class="wrap">${installRow(section.command)}${
      section.alt ? `<p class="hero-npx">${mdInline(section.alt)}</p>` : ""
    }</div>`;
  }
  if (t === "method-cards") {
    return `<div class="wrap"><div class="method-cards">${(section.methods || [])
      .map(
        (m) =>
          `<div class="method-card"><div class="method-card-head"><h3>${escapeHtml(m.title)}</h3></div><p>${mdInline(m.body)}</p>${m.command ? installRow(m.command) : ""}</div>`,
      )
      .join("")}</div></div>`;
  }
  if (t === "command-table") {
    return `<div class="wrap"><div class="cmd-table">${
      section.title ? `<div class="cmd-table-hd">${escapeHtml(section.title)}</div>` : ""
    }${(section.rows || [])
      .map(
        (r) =>
          `<div class="cmd-row"><code>${escapeHtml(r.command)}</code><span>${escapeHtml(r.desc)}</span></div>`,
      )
      .join("")}</div></div>`;
  }
  if (t === "faq-groups") {
    return `<section><div class="wrap">${model.faq
      .map(
        (g) => `<div class="faq-group"><div class="faq-group-label">${escapeHtml(g.title)}</div>
        <div class="faq-list">${(g.items || [])
          .map(
            (it) =>
              `<div class="faq-item"><h3>${escapeHtml(it.q)}</h3><p>${mdInline(it.a)}</p></div>`,
          )
          .join("")}</div></div>`,
      )
      .join("")}</div></section>`;
  }
  if (t === "guide-cards") {
    return `<section><div class="wrap"><div class="guide-cards">${model.guides
      .map(
        (g) => `<div class="guide-card"><div class="guide-card-head"><div class="guide-card-num">${escapeHtml(g.number || "")}</div><h3>${escapeHtml(g.title)}</h3></div>
        <div class="guide-card-body"><p>${escapeHtml(g.summary)}</p>
        ${g.chapters ? `<ul class="guide-chapters">${g.chapters.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul>` : ""}
        ${g.meta ? `<div class="guide-meta">${escapeHtml(g.meta)}</div>` : ""}
        <div class="guide-actions">${(g.actions || [])
          .map(
            (a) =>
              `<a class="guide-btn ${a.style === "secondary" ? "-secondary" : "-primary"}" href="${escapeHtml(a.href)}">${escapeHtml(a.label)}</a>`,
          )
          .join("")}</div></div></div>`,
      )
      .join("")}</div></div></section>`;
  }
  if (t === "bullet-grid") {
    const items = (section.valueRefs || [])
      .map((id) => model.values.find((v) => v.id === id))
      .filter(Boolean)
      .map((v) => v.summary || v.title);
    return `<div class="wrap"><ul class="why-list">${items
      .map((x) => `<li class="why-item"><span>${escapeHtml(x)}</span></li>`)
      .join("")}</ul></div>`;
  }
  if (t === "before-after") {
    return `<div class="wrap"><div class="problem-grid">
      <div class="p-col before"><h3>${escapeHtml(section.before.title)}</h3>
        <ul class="pain-list">${(section.before.items || []).map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul></div>
      <div class="p-col after"><h3>${escapeHtml(section.after.title)}</h3>
        <ul class="check-list">${(section.after.items || [])
          .map((i) => `<li><span class="ci">✓</span><span class="ct">${escapeHtml(i)}</span></li>`)
          .join("")}</ul></div>
    </div></div>`;
  }
  if (t === "feature-body") {
    const f = model.features.find((x) => x.id === section.featureRef);
    return `<div class="wrap"><p class="lead">${mdInline(f?.body || f?.summary || "")}</p></div>`;
  }
  if (t === "story-body") {
    const s = model.stories.find((x) => x.id === section.storyRef);
    return `<div class="wrap"><p class="lead">${mdInline(s?.body || s?.summary || "")}</p></div>`;
  }
  if (t === "contract-split") {
    return `<div class="wrap"><div class="contract-grid">
      <div class="contract-col ${section.left.variant || ""}"><h3>${escapeHtml(section.left.title)}</h3>
        <ul class="check-list">${section.left.items.map((i) => `<li><span class="ci">✓</span><span class="ct">${escapeHtml(i)}</span></li>`).join("")}</ul></div>
      <div class="contract-col ${section.right.variant || ""}"><h3>${escapeHtml(section.right.title)}</h3>
        <ul class="check-list">${section.right.items.map((i) => `<li><span class="ci">!</span><span class="ct">${escapeHtml(i)}</span></li>`).join("")}</ul></div>
    </div></div>`;
  }
  return `<!-- unsupported section ${escapeHtml(t)} in demo builder -->`;
}

function routeToFile(route) {
  if (route === "/" || route === "") return "index.html";
  return `${route.replace(/^\//, "").replace(/\/$/, "")}.html`;
}

// Load model
const config = JSON.parse(fs.readFileSync(path.join(root, "data/product-site.json"), "utf8"));
const model = {
  config,
  pages: loadMdDir(path.join(root, "content/pages")),
  features: loadMdDir(path.join(root, "content/features")),
  stories: loadMdDir(path.join(root, "content/stories")),
  values: loadMdDir(path.join(root, "content/values")),
  faq: loadMdDir(path.join(root, "content/faq")),
  guides: loadMdDir(path.join(root, "content/guides")),
  commands: loadMdDir(path.join(root, "content/commands")),
};

fs.mkdirSync(path.join(outDir, "assets"), { recursive: true });
const themeDir = path.join(__dirname, "theme");
const clientDir = path.join(__dirname, "client");
fs.copyFileSync(path.join(themeDir, "tokens.css"), path.join(outDir, "assets/tokens.css"));
fs.copyFileSync(path.join(themeDir, "product-site.css"), path.join(outDir, "assets/product-site.css"));
fs.copyFileSync(path.join(clientDir, "nav.js"), path.join(outDir, "assets/nav.js"));
fs.copyFileSync(path.join(clientDir, "copy.js"), path.join(outDir, "assets/copy.js"));

const brand = config.brand;
const brandCss = `:root{
  --bg:${brand.bg};--surface:${brand.surface};--surface2:${brand.surface2};
  --border:${brand.border};--text:${brand.text};--muted:${brand.muted};
  --accent:${brand.accent};--accent-dim:${brand.accentDim};
  --red:${brand.danger};--amber:${brand.warning};
  --mono:${brand.fontMono};--sans:${brand.fontSans};
}`;

for (const page of model.pages) {
  const nav = (config.nav || [])
    .map((l) => {
      const active = l.href === page.route ? " active" : "";
      return `<li><a href="${escapeHtml(l.href)}" class="${active.trim()}">${escapeHtml(l.label)}</a></li>`;
    })
    .join("");
  const sections = (page.sections || []).map((s) => renderSection(s, model)).join("\n<hr>\n");
  const title = (config.seo?.titleTemplate || "{page} — {productName}")
    .replace("{page}", page.title)
    .replace("{productName}", config.productName)
    .replace("{tagline}", config.tagline);
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(page.route === "/" ? config.seo?.defaultTitle?.replace("{productName}", config.productName).replace("{tagline}", config.tagline) || title : title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/tokens.css">
<link rel="stylesheet" href="/assets/product-site.css">
<style>${brandCss}</style>
</head>
<body>
<nav>
  <a href="/" class="nav-logo">${escapeHtml(config.logoText || config.product)}</a>
  <ul class="nav-links">
    ${nav}
    <li><a href="${escapeHtml(config.primaryCta.href)}" class="nav-cta">${escapeHtml(config.primaryCta.label)}</a></li>
  </ul>
  <button class="nav-mobile-toggle" id="navToggle" aria-label="Toggle menu" aria-expanded="false">
    <span id="navIcon">&#9776;</span>&nbsp;menu
  </button>
</nav>
<div class="nav-drawer" id="navDrawer"><ul>${nav}
<li><a href="${escapeHtml(config.primaryCta.href)}" class="drawer-cta">${escapeHtml(config.primaryCta.label)}</a></li>
</ul></div>
<main>
${sections}
</main>
<footer><div class="wrap footer-inner">
  <div class="footer-brand">${escapeHtml(config.productName)}</div>
  <div class="footer-links">${(config.footerLinks || []).map((l) => `<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`).join('<span class="foot-sep">·</span>')}</div>
  <div class="footer-meta">product-site demo</div>
</div></footer>
<script src="/assets/nav.js" defer></script>
<script src="/assets/copy.js" defer></script>
</body>
</html>`;
  const file = routeToFile(page.route);
  fs.writeFileSync(path.join(outDir, file), html);
  console.log("wrote", file);
}

fs.writeFileSync(path.join(outDir, "product-site.json"), JSON.stringify(config, null, 2));
console.log("demo build complete →", outDir);
console.log("pages", model.pages.length, "features", model.features.length);
