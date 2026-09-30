import type {
  ProductFeature,
  ProductSiteSection,
  RenderCtx,
  TerminalBlock,
  TerminalLine,
} from "../schemas/types.js";
import { accentHeadline, escapeHtml, mdBlocks, mdInline } from "./util.js";

function lineClass(style?: TerminalLine["style"]): string {
  switch (style) {
    case "cmd":
      return "ln cmd";
    case "ok":
      return "ln ok";
    case "err":
      return "ln err";
    case "warn":
      return "ln warn";
    case "dim":
      return "ln dim";
    default:
      return "ln";
  }
}

export function renderTerminal(block: TerminalBlock): string {
  const lines = (block.lines || [])
    .map((l) => {
      const cls = lineClass(l.style);
      let text = escapeHtml(l.text);
      if (l.style === "cmd" && text.startsWith("$")) {
        text = `<span class="pr">$</span>${text.slice(1)}`;
      }
      return `<span class="${cls}">${text}</span>`;
    })
    .join("\n");
  return `
<div class="terminal">
  <div class="t-bar">
    <div class="dot dr"></div><div class="dot dy"></div><div class="dot dg"></div>
    <span class="t-title">${escapeHtml(block.title || "terminal")}</span>
  </div>
  <div class="t-body">
${lines}
  </div>
</div>`;
}

function installRow(command: string): string {
  const cmd = escapeHtml(command);
  return `
<div class="install-row">
  <code><span class="pr">$</span> ${cmd}</code>
  <button class="copy-btn" type="button" data-copy="${cmd}">copy</button>
</div>`;
}

function resolveFeatures(ctx: RenderCtx, refs: string[]): ProductFeature[] {
  const map = new Map(ctx.model.features.map((f) => [f.id, f]));
  return refs.map((id) => {
    const f = map.get(id);
    if (!f) throw new Error(`Unknown featureRef: ${id}`);
    return f;
  });
}

export function renderSection(section: ProductSiteSection, ctx: RenderCtx): string {
  switch (section.type) {
    case "hero": {
      const proof =
        section.proof ||
        (section.proofRefs || []).map((id) => {
          const v = ctx.model.values.find((x) => x.id === id);
          if (!v) throw new Error(`Unknown proof valueRef: ${id}`);
          return { label: v.title, text: v.summary };
        });
      const proofHtml = proof
        .map(
          (p) => `
        <div class="hero-proof">
          <div class="hp-k">${escapeHtml(p.label)}</div>
          <p class="hp-v">${escapeHtml(p.text)}</p>
        </div>`,
        )
        .join("");
      return `
<div class="hero">
  <div class="hero-left">
    ${section.eyebrow ? `<p class="eyebrow">${escapeHtml(section.eyebrow)}</p>` : ""}
    <h1>${accentHeadline(section.headline)}</h1>
    ${section.sub ? `<p class="hero-sub">${mdInline(section.sub)}</p>` : ""}
    ${section.installCommand ? installRow(section.installCommand) : ""}
    ${section.installAlt ? `<p class="hero-npx">${mdInline(section.installAlt)}</p>` : ""}
    ${section.tagline ? `<p class="hero-tagline">${escapeHtml(section.tagline)}</p>` : ""}
    ${proofHtml ? `<div class="hero-proof-grid">${proofHtml}</div>` : ""}
    ${
      section.primaryCta
        ? `<p class="hero-cta-wrap"><a class="hero-cta" href="${escapeHtml(section.primaryCta.href)}">${escapeHtml(section.primaryCta.label)} →</a></p>`
        : ""
    }
  </div>
  <div class="hero-right">
    ${section.terminal ? renderTerminal(section.terminal) : ""}
  </div>
</div>`;
    }

    case "page-header":
      return `
<div class="page-header">
  <div class="wrap">
    ${section.eyebrow ? `<p class="eyebrow">${escapeHtml(section.eyebrow)}</p>` : ""}
    <h1>${accentHeadline(section.title)}</h1>
    ${section.sub ? `<p class="page-sub">${mdInline(section.sub)}</p>` : ""}
    ${
      section.jumpNav?.length
        ? `<nav class="safety-jump">${section.jumpNav
            .map((l) => `<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`)
            .join("")}</nav>`
        : ""
    }
  </div>
</div>`;

    case "section-intro":
      return `
<section${section.id ? ` id="${escapeHtml(section.id)}"` : ""}>
  <div class="wrap">
    ${section.label ? `<p class="sec-label">${escapeHtml(section.label)}</p>` : ""}
    <h2>${accentHeadline(section.title)}</h2>
    ${section.lead ? `<p class="lead">${mdInline(section.lead)}</p>` : ""}
    ${section.tagline ? `<div class="tagline">${escapeHtml(section.tagline)}</div>` : ""}
  </div>
</section>`;

    case "feature-strip": {
      const features = resolveFeatures(ctx, section.featureRefs);
      const items = features
        .map((f) => {
          const href = escapeHtml(f.href || `#${f.id}`);
          return `
<a href="${href}" class="feature-strip-item">
  <div class="fi-label">${escapeHtml(f.eyebrow || "Feature")}</div>
  <div class="fi-title">${escapeHtml(f.title)}</div>
  <p class="fi-desc">${escapeHtml(f.summary)}</p>
  <span class="fi-link">Learn more →</span>
</a>`;
        })
        .join("");
      return `<section><div class="wrap"><div class="feature-strip">${items}</div></div></section>`;
    }

    case "edge-grid": {
      let items = section.items;
      if (section.storyRef) {
        const story = ctx.model.stories.find((s) => s.id === section.storyRef);
        if (!story) throw new Error(`Unknown storyRef: ${section.storyRef}`);
        items = story.highlights || [];
      }
      const html = (items || [])
        .map(
          (it) => `
        <div class="edge-item">
          <h3>${escapeHtml(it.title)}</h3>
          <p>${escapeHtml(it.body)}</p>
        </div>`,
        )
        .join("");
      return `<div class="wrap"><div class="edge-grid">${html}</div></div>`;
    }

    case "stages": {
      const stages = section.items
        .map(
          (s) => `
        <div class="stage">
          <div class="s-num">${escapeHtml(s.num)}</div>
          <div class="s-name">${escapeHtml(s.name)}</div>
          <div class="s-desc">${escapeHtml(s.desc)}</div>
        </div>`,
        )
        .join("");
      return `
<section><div class="wrap">
  ${section.command ? `<div class="flow-cmd"><code>${escapeHtml(section.command)}</code></div>` : ""}
  <div class="stages">${stages}</div>
</div></section>`;
    }

    case "arch-diagram": {
      const top = section.top.map((t) => `<div class="arch-box">${escapeHtml(t)}</div>`).join("");
      const bottom = section.bottom
        .map((t) => `<span class="arch-tool">${escapeHtml(t)}</span>`)
        .join("");
      return `
<div class="wrap">
  <div class="arch-diagram">
    ${section.caption ? `<p class="arch-caption">${escapeHtml(section.caption)}</p>` : ""}
    <div class="arch-row">${top}</div>
    <div class="arch-connector"></div>
    <div class="arch-core">${escapeHtml(section.core.title)}${
      section.core.subtitle ? `<small>${escapeHtml(section.core.subtitle)}</small>` : ""
    }</div>
    <div class="arch-connector"></div>
    <div class="arch-tools-row">${bottom}</div>
  </div>
</div>`;
    }

    case "cta-banner":
      return `
<section><div class="wrap">
  <div class="free-banner">
    <div class="free-left">
      <h2>${accentHeadline(section.title)}</h2>
      ${section.body ? `<p>${mdInline(section.body)}</p>` : ""}
      ${section.installCommand ? installRow(section.installCommand) : ""}
    </div>
    <div class="free-badges">
      ${(section.badges || []).map((b) => `<span class="free-badge">${escapeHtml(b)}</span>`).join("")}
    </div>
  </div>
</div></section>`;

    case "terminal":
      return `<div class="wrap">${renderTerminal(section)}</div>`;

    case "install-command":
      return `<div class="wrap">${installRow(section.command)}${
        section.alt ? `<p class="hero-npx">${mdInline(section.alt)}</p>` : ""
      }</div>`;

    case "check-list": {
      const items =
        section.items ||
        (section.valueRefs || []).map((id) => {
          const v = ctx.model.values.find((x) => x.id === id);
          if (!v) throw new Error(`Unknown valueRef: ${id}`);
          return v.title;
        });
      const lis = items
        .map(
          (t) => `<li><span class="ci">✓</span><span class="ct">${escapeHtml(t)}</span></li>`,
        )
        .join("");
      return `<div class="wrap"><ul class="check-list">${lis}</ul></div>`;
    }

    case "bullet-grid": {
      const items =
        section.items ||
        (section.valueRefs || []).map((id) => {
          const v = ctx.model.values.find((x) => x.id === id);
          if (!v) throw new Error(`Unknown valueRef: ${id}`);
          return v.summary || v.title;
        });
      const lis = items
        .map((t) => `<li class="why-item"><span>${escapeHtml(t)}</span></li>`)
        .join("");
      return `<div class="wrap"><ul class="why-list">${lis}</ul></div>`;
    }

    case "before-after":
      return `
<div class="wrap">
  <div class="problem-grid">
    <div class="p-col before">
      <h3>${escapeHtml(section.before.title)}</h3>
      <ul class="pain-list">${section.before.items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
      ${section.before.terminal ? renderTerminal(section.before.terminal) : ""}
    </div>
    <div class="p-col after">
      <h3>${escapeHtml(section.after.title)}</h3>
      <ul class="check-list">${section.after.items
        .map((i) => `<li><span class="ci">✓</span><span class="ct">${escapeHtml(i)}</span></li>`)
        .join("")}</ul>
      ${section.after.terminal ? renderTerminal(section.after.terminal) : ""}
    </div>
  </div>
</div>`;

    case "faq-groups": {
      const groups = section.groupRefs
        ? section.groupRefs.map((id) => {
            const g = ctx.model.faq.find((x) => x.id === id);
            if (!g) throw new Error(`Unknown faq group: ${id}`);
            return g;
          })
        : ctx.model.faq;
      return `<section><div class="wrap">${groups
        .map(
          (g) => `
        <div class="faq-group">
          <div class="faq-group-label">${escapeHtml(g.title)}</div>
          <div class="faq-list">
            ${g.items
              .map(
                (it) => `
              <div class="faq-item">
                <h3>${escapeHtml(it.q)}</h3>
                <p>${mdInline(it.a)}</p>
              </div>`,
              )
              .join("")}
          </div>
        </div>`,
        )
        .join("")}</div></section>`;
    }

    case "guide-cards": {
      const guides = section.guideRefs
        ? section.guideRefs.map((id) => {
            const g = ctx.model.guides.find((x) => x.id === id);
            if (!g) throw new Error(`Unknown guide: ${id}`);
            return g;
          })
        : ctx.model.guides;
      return `<section><div class="wrap"><div class="guide-cards">${guides
        .map(
          (g) => `
        <div class="guide-card">
          <div class="guide-card-head">
            <div class="guide-card-num">${escapeHtml(g.number || "")}</div>
            <h3>${escapeHtml(g.title)}</h3>
          </div>
          <div class="guide-card-body">
            <p>${escapeHtml(g.summary)}</p>
            ${
              g.chapters?.length
                ? `<ul class="guide-chapters">${g.chapters
                    .map((c) => `<li>${escapeHtml(c)}</li>`)
                    .join("")}</ul>`
                : ""
            }
            ${g.meta ? `<div class="guide-meta">${escapeHtml(g.meta)}</div>` : ""}
            <div class="guide-actions">${(g.actions || [])
              .map(
                (a) =>
                  `<a class="guide-btn ${a.style === "secondary" ? "-secondary" : "-primary"}" href="${escapeHtml(a.href)}">${escapeHtml(a.label)}</a>`,
              )
              .join("")}</div>
          </div>
        </div>`,
        )
        .join("")}</div></div></section>`;
    }

    case "story-cards": {
      const stories = section.storyRefs.map((id) => {
        const s = ctx.model.stories.find((x) => x.id === id);
        if (!s) throw new Error(`Unknown story: ${id}`);
        return s;
      });
      return `<div class="wrap"><div class="story-cards">${stories
        .map(
          (s) => `
        <div class="story-card">
          <h3>${escapeHtml(s.title)}</h3>
          <p>${escapeHtml(s.summary)}</p>
        </div>`,
        )
        .join("")}</div></div>`;
    }

    case "command-table": {
      let rows = section.rows || [];
      if (section.commandRefs?.length) {
        rows = section.commandRefs.map((id) => {
          const c = ctx.model.commands.find((x) => x.id === id);
          if (!c) throw new Error(`Unknown command: ${id}`);
          return { command: c.command, desc: c.summary };
        });
      }
      return `<div class="wrap"><div class="cmd-table">
        ${section.title ? `<div class="cmd-table-hd">${escapeHtml(section.title)}</div>` : ""}
        ${rows
          .map(
            (r) =>
              `<div class="cmd-row"><code>${escapeHtml(r.command)}</code><span>${escapeHtml(r.desc)}</span></div>`,
          )
          .join("")}
      </div></div>`;
    }

    case "command-cards": {
      let cards = section.cards || [];
      if (section.commandRefs?.length) {
        cards = section.commandRefs.map((id) => {
          const c = ctx.model.commands.find((x) => x.id === id);
          if (!c) throw new Error(`Unknown command: ${id}`);
          return { label: c.title, command: c.command, note: c.summary };
        });
      }
      return `<div class="wrap"><div class="cmd-cards">${cards
        .map(
          (c) => `
        <div class="cmd-card">
          <div class="cmd-card-label">${escapeHtml(c.label)}</div>
          <code class="cmd">${escapeHtml(c.command)}</code>
          ${c.note ? `<p class="dim">${escapeHtml(c.note)}</p>` : ""}
        </div>`,
        )
        .join("")}</div></div>`;
    }

    case "method-cards":
      return `<div class="wrap"><div class="method-cards">${section.methods
        .map(
          (m) => `
        <div class="method-card">
          <div class="method-card-head"><h3>${escapeHtml(m.title)}</h3></div>
          <p>${mdInline(m.body)}</p>
          ${m.command ? installRow(m.command) : ""}
        </div>`,
        )
        .join("")}</div></div>`;

    case "contract-split":
      return `<div class="wrap"><div class="contract-grid">
        <div class="contract-col ${section.left.variant || ""}">
          <h3>${escapeHtml(section.left.title)}</h3>
          <ul class="check-list">${section.left.items
            .map((i) => `<li><span class="ci">✓</span><span class="ct">${escapeHtml(i)}</span></li>`)
            .join("")}</ul>
        </div>
        <div class="contract-col ${section.right.variant || ""}">
          <h3>${escapeHtml(section.right.title)}</h3>
          <ul class="check-list">${section.right.items
            .map((i) => `<li><span class="ci">!</span><span class="ct">${escapeHtml(i)}</span></li>`)
            .join("")}</ul>
        </div>
      </div></div>`;

    case "ownership-groups":
      return `<div class="wrap">${section.groups
        .map(
          (g) => `
        <div class="tool-group">
          <div class="tool-group-label">${escapeHtml(g.label)}</div>
          <div class="tool-names">${g.names.map((n) => `<span>${escapeHtml(n)}</span>`).join(" ")}</div>
          <div class="tool-do-grid">
            <div class="tool-do does"><strong>Does</strong><ul>${g.does
              .map((d) => `<li>${escapeHtml(d)}</li>`)
              .join("")}</ul></div>
            <div class="tool-do doesnot"><strong>Does not</strong><ul>${g.doesNot
              .map((d) => `<li>${escapeHtml(d)}</li>`)
              .join("")}</ul></div>
          </div>
        </div>`,
        )
        .join("")}</div>`;

    case "area-grid":
      return `<div class="wrap"><div class="area-grid">${section.items
        .map(
          (i) =>
            `<div class="area-item"><h3>${escapeHtml(i.title)}</h3><p>${escapeHtml(i.body)}</p></div>`,
        )
        .join("")}</div></div>`;

    case "route-flow":
      return `<div class="wrap">${section.steps
        .map(
          (s, idx) =>
            `${idx ? '<div class="route-arrow">↓</div>' : ""}<div class="route-step"><h3>${escapeHtml(s.title)}</h3><p>${escapeHtml(s.body)}</p></div>`,
        )
        .join("")}</div>`;

    case "rec-cards":
      return `<div class="wrap">${section.items
        .map(
          (i) => `
        <div class="rec-card">
          <div class="rh">${escapeHtml(i.title)}</div>
          <p>${escapeHtml(i.body)}</p>
          ${i.when ? `<p class="dim">When: ${escapeHtml(i.when)}</p>` : ""}
          ${i.command ? `<code class="cmd">${escapeHtml(i.command)}</code>` : ""}
        </div>`,
        )
        .join("")}</div>`;

    case "compare-rows":
      return `<div class="wrap"><div class="ask-compare">${section.rows
        .map(
          (r) =>
            `<div class="cmp-row"><span>${escapeHtml(r.left)}</span><span>${escapeHtml(r.right)}</span></div>`,
        )
        .join("")}</div></div>`;

    case "guarantee-grid":
    case "pillar-grid":
    case "proof-grid": {
      const refs =
        "valueRefs" in section && section.valueRefs
          ? section.valueRefs
          : [];
      const values = refs.map((id) => {
        const v = ctx.model.values.find((x) => x.id === id);
        if (!v) throw new Error(`Unknown valueRef: ${id}`);
        return v;
      });
      if (section.type === "proof-grid" && "items" in section && section.items) {
        return `<div class="wrap"><div class="hero-proof-grid">${section.items
          .map(
            (p) =>
              `<div class="hero-proof"><div class="hp-k">${escapeHtml(p.label)}</div><p class="hp-v">${escapeHtml(p.text)}</p></div>`,
          )
          .join("")}</div></div>`;
      }
      const cls = section.type === "pillar-grid" ? "safety-pillars" : "guarantee-grid";
      return `<div class="wrap"><div class="${cls}">${values
        .map(
          (v) =>
            `<div class="pillar"><h3>${escapeHtml(v.title)}</h3><p>${escapeHtml(v.summary)}</p></div>`,
        )
        .join("")}</div></div>`;
    }

    case "jump-nav":
      return `<div class="wrap"><nav class="safety-jump">${section.links
        .map((l) => `<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`)
        .join("")}</nav></div>`;

    case "two-col":
      return `<div class="wrap"><div class="two-col">
        <div>${section.left.map((s) => renderSection(s, ctx)).join("\n")}</div>
        <div>${section.right.map((s) => renderSection(s, ctx)).join("\n")}</div>
      </div></div>`;

    case "markdown":
      return `<div class="wrap">${mdBlocks(section.body)}</div>`;

    case "feature-body": {
      const f = ctx.model.features.find((x) => x.id === section.featureRef);
      if (!f) throw new Error(`Unknown feature: ${section.featureRef}`);
      return `<div class="wrap">${mdBlocks(f.body || f.summary)}</div>`;
    }

    case "story-body": {
      const s = ctx.model.stories.find((x) => x.id === section.storyRef);
      if (!s) throw new Error(`Unknown story: ${section.storyRef}`);
      return `<div class="wrap">${mdBlocks(s.body || s.summary)}</div>`;
    }

    case "plantuml": {
      const id = escapeHtml(section.id);
      const title = section.title ? escapeHtml(section.title) : "";
      const alt = escapeHtml(section.textAlternative);
      const how = escapeHtml(section.howToRead);
      const code = escapeHtml(section.code || "");
      const svgHref = `/assets/plantuml/${encodeURIComponent(section.id)}.svg`;
      return `
<section class="wrap diagram-block" data-plantuml-id="${id}" data-svg="${svgHref}">
  ${title ? `<h2>${title}</h2>` : ""}
  <p><strong>How to read:</strong> ${how}</p>
  <div class="diagram-toolbar" role="toolbar" aria-label="Diagram views"></div>
  <div class="plantuml-panes" data-plantuml-root>
    <div data-pane="visual" class="diagram-spatial"><img src="${svgHref}" alt="${alt}" /></div>
    <div data-pane="table" hidden class="diagram-text-alt"><strong>Text alternative:</strong> ${alt}</div>
    <div data-pane="code" hidden>
      <details open>
        <summary>PlantUML source</summary>
        <pre><code class="language-plantuml">${code}</code></pre>
      </details>
    </div>
  </div>
</section>`;
    }

    default: {
      const _exhaustive: never = section;
      throw new Error(`Unsupported section type: ${JSON.stringify(_exhaustive)}`);
    }
  }
}
