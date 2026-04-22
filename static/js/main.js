(function () {
  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    if (page === "create") window.ArtPages.initCreatePage();
    if (page === "result") window.ArtPages.initResultPage();
    if (page === "refine") window.ArtPages.initRefinePage();
  });
})();
