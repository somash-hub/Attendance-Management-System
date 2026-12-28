(function () {
  function renderIcons() {
    if (!window.lucide || typeof window.lucide.createIcons !== "function") return;
    window.lucide.createIcons({
      attrs: {
        "aria-hidden": "true",
      },
    });
  }

  window.addEventListener("DOMContentLoaded", function () {
    renderIcons();

    if (!window.MutationObserver) return;
    const observer = new MutationObserver(function () {
      renderIcons();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  });
})();
