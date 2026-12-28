(function () {
  function renderIcons() {
    if (!window.lucide || typeof window.lucide.createIcons !== "function") return;
    var unresolved = document.querySelectorAll("i[data-lucide]");
    if (!unresolved.length) return;
    window.lucide.createIcons({
      attrs: {
        "aria-hidden": "true",
      },
    });
  }

  window.addEventListener("DOMContentLoaded", function () {
    renderIcons();

    if (!window.MutationObserver) return;
    var scheduled = false;
    const observer = new MutationObserver(function () {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(function () {
        scheduled = false;
        renderIcons();
      });
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  });
})();
