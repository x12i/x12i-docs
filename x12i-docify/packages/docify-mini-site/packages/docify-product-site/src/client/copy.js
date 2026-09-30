(function () {
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-copy], .copy-btn");
    if (!btn) return;
    var text = btn.getAttribute("data-copy");
    if (!text && btn.previousElementSibling) {
      text = btn.previousElementSibling.textContent.replace(/^\$\s*/, "").trim();
    }
    if (!text || !navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(function () {
      var prev = btn.textContent;
      btn.textContent = "copied";
      btn.classList.add("copied");
      setTimeout(function () {
        btn.textContent = prev || "copy";
        btn.classList.remove("copied");
      }, 1800);
    });
  });
})();
