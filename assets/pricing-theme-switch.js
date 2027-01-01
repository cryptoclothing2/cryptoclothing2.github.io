/* Local preview only. Switches pricing colour concepts with ?theme=a, ?theme=b or ?theme=c. */
(function () {
  var theme = "";
  try { theme = (new URLSearchParams(location.search).get("theme") || "").toLowerCase(); } catch (e) {}
  if (theme !== "a" && theme !== "b" && theme !== "c") return;
  document.documentElement.setAttribute("data-pricing-theme", theme);
  function apply() {
    if (document.body) document.body.classList.add("pricing-theme-" + theme);
  }
  apply();
  if (!document.body) document.addEventListener("DOMContentLoaded", apply);
})();
