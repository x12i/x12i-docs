import { marked } from "marked";
import type { KnowledgeLibrary, SiteConfig } from "@x12i/docify-core";
import { fileProtocolGuardScript } from "./serve-notice.js";

function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function shell(
  site: SiteConfig,
  opts: { title: string; body: string; hydrate?: string },
): string {
  const brand = site.product || site.brand.split("·")[0]!.trim();
  const authored = site.nav ?? [
    { label: "Getting started", href: "/getting-started" },
    { label: "Use cases", href: "/use-cases" },
    { label: "Catalog", href: "/catalog" },
  ];
  // Knowledge surfaces always need these entries; authored nav wins on collisions.
  const knowledgeNav = [
    { label: "Search", href: "/search" },
    { label: "Explore", href: "/explore" },
    { label: "Agents", href: "/agents" },
  ];
  const seen = new Set(authored.map((l) => l.href));
  const nav = [...authored, ...knowledgeNav.filter((l) => !seen.has(l.href))];
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(opts.title)} · ${escapeHtml(site.brand)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
<link rel="stylesheet" href="/assets/extras.css">
${fileProtocolGuardScript()}
</head>
<body>
<a class="skip-link" href="#main-content">Skip to content</a>
<header class="site-header">
  <a class="brand" href="/docs">
    <span class="brand-mark" aria-hidden="true"></span>
    <span class="brand-name">${escapeHtml(brand.toLowerCase())}</span>
    <span class="brand-badge">docs</span>
  </a>
  <button type="button" class="nav-toggle" aria-label="Menu" data-nav-toggle>Menu</button>
  <nav class="site-nav" data-site-nav>
    ${nav.map((l) => `<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`).join("")}
  </nav>
</header>
<main id="main-content" class="knowledge-page">
${opts.body}
</main>
<script src="/app.js"></script>
<script>bindNavToggle();${opts.hydrate ? opts.hydrate : ""}</script>
</body>
</html>`;
}

function whyBlock(why?: string): string {
  if (!why) return "";
  return `<aside class="why-block" aria-label="Why this exists"><h2>Why</h2><p>${escapeHtml(why)}</p></aside>`;
}

function relatedList(label: string, ids: string[], hrefPrefix: string): string {
  if (!ids?.length) return "";
  return `<section class="related-block"><h2>${escapeHtml(label)}</h2><ul>${ids
    .map((id) => `<li><a href="${hrefPrefix}${encodeURIComponent(id)}"><code>${escapeHtml(id)}</code></a></li>`)
    .join("")}</ul></section>`;
}

export function renderConceptPageHtml(
  site: SiteConfig,
  c: KnowledgeLibrary["concepts"][number],
  markdownBody?: string,
): string {
  const bodyMd = markdownBody?.trim()
    ? marked.parse(markdownBody) as string
    : "";
  const body = `
<article class="prose-column">
  <p class="kicker">Concept</p>
  <h1>${escapeHtml(c.title)}</h1>
  ${c.technicalName ? `<p class="tech-name">Technical name: <code>${escapeHtml(c.technicalName)}</code></p>` : ""}
  <p class="summary lead">${escapeHtml(c.summary)}</p>
  ${whyBlock(c.why)}
  ${c.problem ? `<section><h2>Problem</h2><p>${escapeHtml(c.problem)}</p></section>` : ""}
  ${c.mentalModel ? `<section><h2>Mental model</h2><p>${escapeHtml(c.mentalModel)}</p></section>` : ""}
  ${bodyMd ? `<section class="md-body">${bodyMd}</section>` : ""}
  ${relatedList("Prerequisites", c.prerequisites, "/concepts/")}
  ${relatedList("Related", c.related, "/concepts/")}
  ${relatedList("Next", c.next, "/concepts/")}
  <p class="dl-row"><a class="btn btn-secondary btn-sm" href="/agent/concepts/${encodeURIComponent(c.id)}.md" download>Download Markdown</a></p>
</article>`;
  return shell(site, { title: c.title, body });
}

export function renderGuidePageHtml(
  site: SiteConfig,
  g: KnowledgeLibrary["guides"][number],
): string {
  const steps = (g.steps || [])
    .map(
      (s, i) =>
        `<li id="step-${escapeHtml(s.id)}"><strong>${i + 1}. ${escapeHtml(s.title)}</strong>${s.expectedResult ? `<div class="expected">Expected: ${escapeHtml(s.expectedResult)}</div>` : ""}${s.confirmationRequired ? `<div class="confirm-note">Confirmation required</div>` : ""}</li>`,
    )
    .join("");
  const body = `
<article class="prose-column guide-page">
  <p class="kicker">Guide</p>
  <h1>${escapeHtml(g.title)}</h1>
  <p class="summary lead">${escapeHtml(g.summary)}</p>
  ${whyBlock(g.why)}
  ${g.useWhen?.length ? `<section><h2>Use this when</h2><ul>${g.useWhen.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></section>` : ""}
  ${g.doNotUseWhen?.length ? `<section><h2>Do not use this when</h2><ul>${g.doNotUseWhen.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></section>` : ""}
  ${g.invariants?.length ? `<section><h2>Invariants</h2><ul>${g.invariants.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></section>` : ""}
  ${g.confirmationRequired ? `<p class="confirm-banner" role="status">This procedure requires explicit confirmation before mutating runtime.</p>` : ""}
  ${steps ? `<section><h2>Steps</h2><ol class="guide-steps">${steps}</ol></section>` : ""}
  ${g.verification?.length ? `<section><h2>Verification</h2><ul>${g.verification.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></section>` : ""}
  ${g.recovery?.length ? `<section><h2>Recovery</h2><ul>${g.recovery.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></section>` : ""}
  <p class="dl-row"><a class="btn btn-secondary btn-sm" href="/agent/guides/${encodeURIComponent(g.id)}.md" download>Download Markdown</a></p>
</article>`;
  return shell(site, { title: g.title, body });
}

export function renderScenarioPageHtml(
  site: SiteConfig,
  s: KnowledgeLibrary["scenarios"][number],
): string {
  const paths = s.paths
    .map(
      (p) => `<li>
  <h3>${escapeHtml(p.label)}</h3>
  <p><strong>When:</strong> ${escapeHtml(p.when)}</p>
  ${p.rationale ? `<p>${escapeHtml(p.rationale)}</p>` : ""}
  <p>Guides: ${(p.guideIds || []).map((g) => `<a href="/guides/${encodeURIComponent(g)}"><code>${escapeHtml(g)}</code></a>`).join(", ") || "_none_"}</p>
  ${p.confirmationRequired ? `<p class="confirm-note">Confirmation required</p>` : ""}
</li>`,
    )
    .join("");
  const body = `
<article class="prose-column scenario-page">
  <p class="kicker">Scenario</p>
  <h1>${escapeHtml(s.title)}</h1>
  <p class="summary lead">${escapeHtml(s.summary)}</p>
  <section><h2>Situation</h2><p>${escapeHtml(s.situation)}</p></section>
  <section><h2>Decision</h2><p>${escapeHtml(s.decisionQuestion)}</p></section>
  ${s.signals?.length ? `<section><h2>Signals</h2><ul>${s.signals.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></section>` : ""}
  <section><h2>Paths</h2><ol class="scenario-paths">${paths}</ol></section>
  ${s.invariants?.length ? `<section><h2>Invariants</h2><ul>${s.invariants.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></section>` : ""}
  ${s.escalation ? `<section><h2>Escalation</h2><p>${escapeHtml(s.escalation)}</p></section>` : ""}
  <p class="dl-row"><a class="btn btn-secondary btn-sm" href="/agent/scenarios/${encodeURIComponent(s.id)}.md" download>Download Markdown</a></p>
</article>`;
  return shell(site, { title: s.title, body });
}

export function renderDiagramPageHtml(
  site: SiteConfig,
  d: KnowledgeLibrary["diagrams"][number],
): string {
  const body = `
<article class="prose-column diagram-page">
  <p class="kicker">Diagram · ${escapeHtml(d.type)}</p>
  <div data-diagram-id="${escapeHtml(d.id)}"></div>
  <p class="dl-row"><a class="btn btn-secondary btn-sm" href="/agent/diagrams/${encodeURIComponent(d.id)}.md" download>Download Markdown</a></p>
</article>`;
  return shell(site, {
    title: d.title,
    body,
    hydrate: `document.querySelectorAll("[data-diagram-id]").forEach((el)=>hydrateDiagram(el));`,
  });
}

export function renderPlantUmlPageHtml(
  site: SiteConfig,
  p: KnowledgeLibrary["plantuml"][number],
): string {
  const svgHref = `/assets/plantuml/${encodeURIComponent(p.id)}.svg`;
  const body = `
<article class="prose-column diagram-page">
  <p class="kicker">Diagram · PlantUML</p>
  <h1>${escapeHtml(p.title)}</h1>
  <p class="lead">${escapeHtml(p.summary)}</p>
  <div
    data-plantuml-id="${escapeHtml(p.id)}"
    data-svg="${svgHref}"
    data-text-alt="${escapeHtml(p.textAlternative)}"
    data-how-to-read="${escapeHtml(p.howToRead)}"
  >
    <p><strong>How to read:</strong> ${escapeHtml(p.howToRead)}</p>
    <details class="plantuml-source">
      <summary>PlantUML source</summary>
      <pre><code class="language-plantuml">${escapeHtml(p.code)}</code></pre>
    </details>
    <table class="diagram-table visually-hidden" aria-label="Text alternative">
      <caption>${escapeHtml(p.title)}</caption>
      <tbody><tr><td>${escapeHtml(p.textAlternative)}</td></tr></tbody>
    </table>
  </div>
  <p class="dl-row"><a class="btn btn-secondary btn-sm" href="/agent/diagrams/${encodeURIComponent(p.id)}.md" download>Download Markdown</a></p>
</article>`;
  return shell(site, {
    title: p.title,
    body,
    hydrate: `document.querySelectorAll("[data-plantuml-id]").forEach((el)=>hydratePlantUml(el));`,
  });
}

export function renderSearchPageHtml(site: SiteConfig): string {
  const body = `
<article class="prose-column">
  <h1>Search</h1>
  <p class="lead">Local search over explicitly authored knowledge. No hosted service.</p>
  <div id="search-root"></div>
  <p class="dl-row"><a href="/SEARCH.json">SEARCH.json</a> · <a href="/GRAPH.json">GRAPH.json</a> · <a href="/INDEX.md">INDEX.md</a> · <a href="/agent-manifest.json">agent-manifest.json</a></p>
</article>`;
  return shell(site, {
    title: "Search",
    body,
    hydrate: `hydrateSearch(document.getElementById("search-root"));`,
  });
}

export function renderExplorePageHtml(site: SiteConfig): string {
  const body = `
<article class="prose-column">
  <h1>Explore relationships</h1>
  <p class="lead">Explicitly declared product knowledge relationships. Degrees and orphans come from authored GRAPH.json — not a repository / code map.</p>
  <p class="dl-row"><a href="/GRAPH.json">GRAPH.json</a> · <a href="/GRAPH_REPORT.md">GRAPH_REPORT.md</a> · <a href="/knowledge.json">knowledge.json</a></p>
  <div id="explore-stats" class="explore-stats muted" aria-live="polite"></div>
  <div id="explore-root"></div>
  <div class="explore-views" role="toolbar" aria-label="Relationship views">
    <button type="button" class="journey-filter active" data-explore-view="list">List</button>
    <button type="button" class="journey-filter" data-explore-view="table">Table</button>
    <button type="button" class="journey-filter" data-explore-view="diagram">Diagram</button>
    <button type="button" class="journey-filter" data-explore-view="hubs">Hubs</button>
  </div>
  <div id="explore-panel" aria-live="polite"></div>
</article>`;
  return shell(site, {
    title: "Explore relationships",
    body,
    hydrate: `hydrateRelationshipExplorer(document.getElementById("explore-root"), document.getElementById("explore-panel"), document.getElementById("explore-stats"));`,
  });
}

export function renderTutorialPageHtml(
  site: SiteConfig,
  t: KnowledgeLibrary["tutorials"][number],
): string {
  const steps = (t.steps || [])
    .map(
      (s, i) =>
        `<li><strong>${i + 1}. ${escapeHtml(s.title)}</strong> <span class="muted">(${escapeHtml(s.kind)})</span>${s.body || s.command ? `<pre><code>${escapeHtml(s.body || s.command || "")}</code></pre>` : ""}${s.expected ? `<div class="expected">Expected: ${escapeHtml(s.expected)}</div>` : ""}</li>`,
    )
    .join("");
  const body = `
<article class="prose-column">
  <p class="kicker">Tutorial${t.runnable ? " · runnable" : ""}</p>
  <h1>${escapeHtml(t.title)}</h1>
  <p class="lead">${escapeHtml(t.summary)}</p>
  ${t.setup?.length ? `<section><h2>Setup</h2><ul>${t.setup.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></section>` : ""}
  <section><h2>Steps</h2><ol>${steps}</ol></section>
  ${t.reset?.length ? `<section><h2>Reset</h2><ul>${t.reset.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></section>` : ""}
  <p class="dl-row"><a class="btn btn-secondary btn-sm" href="/agent/tutorials/${encodeURIComponent(t.id)}.md" download>Download Markdown</a></p>
</article>`;
  return shell(site, { title: t.title, body });
}

/** Emit HTML knowledge pages + list indexes into outDir. */
export async function writeKnowledgeSitePages(
  outDir: string,
  site: SiteConfig,
  knowledge: KnowledgeLibrary,
  writeFile: (path: string, body: string) => void,
): Promise<void> {
  writeFile(
    `${outDir}/search.html`,
    renderSearchPageHtml(site),
  );
  writeFile(
    `${outDir}/explore.html`,
    renderExplorePageHtml(site),
  );

  for (const c of knowledge.concepts) {
    writeFile(
      `${outDir}/concepts/${c.id}.html`,
      renderConceptPageHtml(
        site,
        c,
        knowledge.markdownBodies[`concept:${c.id}`],
      ),
    );
  }
  for (const g of knowledge.guides) {
    writeFile(
      `${outDir}/guides/${g.id}.html`,
      renderGuidePageHtml(site, g),
    );
  }
  for (const s of knowledge.scenarios) {
    writeFile(
      `${outDir}/scenarios/${s.id}.html`,
      renderScenarioPageHtml(site, s),
    );
  }
  for (const d of knowledge.diagrams) {
    writeFile(
      `${outDir}/diagrams/${d.id}.html`,
      renderDiagramPageHtml(site, d),
    );
  }
  for (const p of knowledge.plantuml || []) {
    writeFile(
      `${outDir}/diagrams/${p.id}.html`,
      renderPlantUmlPageHtml(site, p),
    );
  }
  for (const t of knowledge.tutorials) {
    writeFile(
      `${outDir}/tutorials/${t.id}.html`,
      renderTutorialPageHtml(site, t),
    );
  }

  const listPage = (
    title: string,
    items: { id: string; title: string; summary: string; href: string }[],
  ) =>
    shell(site, {
      title,
      body: `<article class="prose-column"><h1>${escapeHtml(title)}</h1><ul class="knowledge-index">${items
        .map(
          (i) =>
            `<li><a href="${escapeHtml(i.href)}"><strong>${escapeHtml(i.title)}</strong></a> — ${escapeHtml(i.summary)}</li>`,
        )
        .join("")}</ul></article>`,
    });

  writeFile(
    `${outDir}/concepts.html`,
    listPage(
      "Concepts",
      knowledge.concepts.map((c) => ({
        id: c.id,
        title: c.title,
        summary: c.summary,
        href: `/concepts/${c.id}`,
      })),
    ),
  );
  writeFile(
    `${outDir}/guides.html`,
    listPage(
      "Guides",
      knowledge.guides.map((g) => ({
        id: g.id,
        title: g.title,
        summary: g.summary,
        href: `/guides/${g.id}`,
      })),
    ),
  );
  writeFile(
    `${outDir}/scenarios.html`,
    listPage(
      "Scenarios",
      knowledge.scenarios.map((s) => ({
        id: s.id,
        title: s.title,
        summary: s.summary,
        href: `/scenarios/${s.id}`,
      })),
    ),
  );
  writeFile(
    `${outDir}/diagrams.html`,
    listPage(
      "Diagrams",
      [
        ...knowledge.diagrams.map((d) => ({
          id: d.id,
          title: d.title,
          summary: d.summary,
          href: `/diagrams/${d.id}`,
        })),
        ...(knowledge.plantuml || []).map((p) => ({
          id: p.id,
          title: `${p.title} (PlantUML)`,
          summary: p.summary,
          href: `/diagrams/${p.id}`,
        })),
      ],
    ),
  );
}
