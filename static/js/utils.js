(function () {
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function uid(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function getVersionIdFromQuery() {
    return new URLSearchParams(window.location.search).get("versionId");
  }

  function formatTime(value) {
    try {
      return new Intl.DateTimeFormat("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }).format(new Date(value));
    } catch {
      return "";
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function svgEl(name, attrs) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, String(value)));
    return el;
  }

  function projectBox(box, frame) {
    return {
      x: frame.x + (box.x / 100) * frame.width,
      y: frame.y + (box.y / 100) * frame.height,
      width: (box.width / 100) * frame.width,
      height: (box.height / 100) * frame.height
    };
  }

  window.ArtUtils = {
    clamp,
    uid,
    getVersionIdFromQuery,
    formatTime,
    escapeHtml,
    svgEl,
    projectBox
  };
})();
