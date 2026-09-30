(function () {
  var btn = document.getElementById("navToggle");
  var drawer = document.getElementById("navDrawer");
  var icon = document.getElementById("navIcon");
  var navEl = document.querySelector("nav");
  if (!btn || !drawer) return;
  btn.addEventListener("click", function () {
    var open = drawer.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (icon) icon.innerHTML = open ? "&#10005;" : "&#9776;";
  });
  document.addEventListener("click", function (e) {
    if (!navEl.contains(e.target) && !drawer.contains(e.target)) {
      drawer.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      if (icon) icon.innerHTML = "&#9776;";
    }
  });
})();
