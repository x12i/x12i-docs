/* Product-site PlantUML multi-modal toggle (Visual | Table | Code). */
(function () {
  function hydrate(el) {
    const root = el.querySelector("[data-plantuml-root]") || el;
    const toolbar = el.querySelector(".diagram-toolbar");
    if (!toolbar) return;
    const panes = {
      visual: root.querySelector('[data-pane="visual"]'),
      table: root.querySelector('[data-pane="table"]'),
      code: root.querySelector('[data-pane="code"]'),
    };
    let view = "visual";
    const render = () => {
      toolbar.innerHTML = ["visual", "table", "code"]
        .map(
          (v) =>
            `<button type="button" class="journey-filter ${v === view ? "active" : ""}" data-plantuml-view="${v}">${v === "visual" ? "Visual" : v === "table" ? "Table" : "Code"}</button>`,
        )
        .join("");
      for (const [k, node] of Object.entries(panes)) {
        if (!node) continue;
        node.hidden = k !== view;
      }
      toolbar.querySelectorAll("[data-plantuml-view]").forEach((btn) => {
        btn.addEventListener("click", () => {
          view = btn.getAttribute("data-plantuml-view") || "visual";
          render();
        });
      });
    };
    render();
  }

  document.querySelectorAll("[data-plantuml-id]").forEach(hydrate);
})();
