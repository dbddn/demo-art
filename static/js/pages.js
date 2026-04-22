(function () {
  function initCreatePage() {
    const state = window.ArtState.loadState();
    const promptInput = document.querySelector("#promptInput");
    const imageInput = document.querySelector("#imageInput");
    const videoInput = document.querySelector("#videoInput");
    const imageList = document.querySelector("#imageList");
    const videoList = document.querySelector("#videoList");
    const imageProxyInputs = document.querySelectorAll('[data-proxy-input="image"]');
    const assetCount = document.querySelector("#assetCount");
    const errorBox = document.querySelector("#errorBox");
    const generateBtn = document.querySelector("#generateBtn");
    const navCreate = document.querySelector("#navCreate");
    const navGallery = document.querySelector("#navGallery");

    promptInput.value = state.prompt;
    promptInput.addEventListener("input", () => {
      state.prompt = promptInput.value;
      window.ArtState.saveState(state);
      updateAssetCount();
    });

    imageInput.addEventListener("change", (event) => handleFiles(event, "image"));
    imageProxyInputs.forEach((input) => input.addEventListener("change", (event) => handleFiles(event, "image")));
    videoInput.addEventListener("change", (event) => handleFiles(event, "video"));
    generateBtn.addEventListener("click", handleGenerate);
    if (navCreate) navCreate.classList.add("active");
    if (navGallery) {
      navGallery.addEventListener("click", () => {
        const latest = state.versions[state.versions.length - 1];
        const to = latest ? `refine.html?versionId=${encodeURIComponent(latest.id)}` : "refine.html";
        window.location.href = to;
      });
    }

    function handleGenerate() {
      hideError(errorBox);
      if (!state.prompt.trim()) {
        showError(errorBox, "请输入文字提示后再生成图像。");
        return;
      }

      generateBtn.disabled = true;
      generateBtn.textContent = "生成中...";
      window.setTimeout(() => {
        const version = window.ArtState.createVersion(state);
        window.location.href = `result.html?versionId=${encodeURIComponent(version.id)}`;
      }, 450);
    }

    function handleFiles(event, type) {
      Array.from(event.target.files || [])
        .filter((file) => file.type.startsWith(`${type}/`))
        .forEach((file) => {
          state.assets.push({
            id: window.ArtUtils.uid("asset"),
            name: file.name,
            type,
            previewUrl: URL.createObjectURL(file)
          });
        });
      event.target.value = "";
      window.ArtState.saveState(state);
      renderAssets();
    }

    function removeAsset(assetId) {
      state.assets = state.assets.filter((asset) => asset.id !== assetId);
      window.ArtState.saveState(state);
      renderAssets();
    }

    function renderAssets() {
      renderAssetList(imageList, state.assets, "image", removeAsset);
      renderAssetList(videoList, state.assets, "video", removeAsset);
      updateAssetCount();
    }

    function updateAssetCount() {
      const imageCount = state.assets.filter((asset) => asset.type === "image").length;
      const videoCount = state.assets.filter((asset) => asset.type === "video").length;
      assetCount.textContent = `当前素材：${imageCount} 张图像 / ${videoCount} 段视频`;
    }

    renderAssets();
  }

  function initResultPage() {
    const state = window.ArtState.loadState();
    let version = getCurrentVersion(state);
    version = window.ArtState.normalizeFirstVersion(version);
    const resultBackBtn = document.querySelector("#resultBackBtn");

    if (resultBackBtn) {
      resultBackBtn.addEventListener("click", () => {
        window.location.href = "create.html";
      });
    }

    function renderCurrent(nextVersion) {
      version = nextVersion;
      if (version.editMeta?.annotationId) {
        state.selectedAnnotationId = version.editMeta.annotationId;
      }
      window.ArtState.upsertVersion(state, version);
      window.ArtState.saveState(state);
      window.history.replaceState(null, "", `result.html?versionId=${encodeURIComponent(version.id)}`);
      setText("#versionTitle", `生成结果：版本 ${version.index}`);
      setText("#changeSummary", version.changeSummary);
      window.ArtAnnotationBoard.renderAnnotationBoard(document.querySelector("#annotationBoard"), state, version);
      updateSelectionText(version, state);
      renderHistory(state, version.id, version, renderCurrent);
    }

    renderCurrent(version);
    renderResultPanel(state, () => version, renderCurrent);
  }

  function initRefinePage() {
    const state = window.ArtState.loadState();
    const version = getCurrentVersion(state);
    const backResultBtn = document.querySelector("#backResultBtn");
    window.ArtState.upsertVersion(state, version);
    window.ArtState.saveState(state);
    renderGallery(state, version.id);
    if (backResultBtn) {
      backResultBtn.addEventListener("click", () => {
        window.location.href = `result.html?versionId=${encodeURIComponent(version.id)}`;
      });
    }
  }

  function getCurrentVersion(state) {
    const versionId = window.ArtUtils.getVersionIdFromQuery();
    return window.ArtState.findVersion(state, versionId) || window.ArtState.fallbackVersion(versionId);
  }

  function renderAssetList(list, allAssets, type, onRemove) {
    const assets = allAssets.filter((asset) => asset.type === type);
    list.innerHTML = "";

    if (assets.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = type === "image" ? "暂无图像素材" : "暂无视频素材";
      list.appendChild(empty);
      return;
    }

    assets.forEach((asset) => {
      const card = document.createElement("div");
      card.className = `asset-card ${type === "video" ? "video" : ""}`;
      const media = document.createElement(type === "image" ? "img" : "video");
      media.src = asset.previewUrl;
      if (type === "video") media.muted = true;

      const name = document.createElement("div");
      name.className = "asset-name";
      name.textContent = asset.name;

      const remove = document.createElement("button");
      remove.className = "remove-btn";
      remove.type = "button";
      remove.textContent = "×";
      remove.addEventListener("click", () => onRemove(asset.id));

      card.append(media, name, remove);
      list.appendChild(card);
    });
  }

  function renderResultPanel(state, getVersion, onVersionChange) {
    const historyToggle = document.querySelector("#collapseHistory");
    const historyBody = document.querySelector("#historyBody");
    const historyCollapsed = document.querySelector("#historyCollapsedLabel");
    const workGrid = document.querySelector("#workGrid");
    const goRefine = document.querySelector("#goRefine");
    const input = document.querySelector("#editInstruction");
    const refineBtn = document.querySelector("#refineBtn");
    const error = document.querySelector("#errorBox");

    historyToggle.addEventListener("click", () => {
      const isCollapsed = workGrid.classList.toggle("history-collapsed");
      historyBody.classList.toggle("hidden", isCollapsed);
      historyCollapsed.classList.toggle("hidden", !isCollapsed);
      historyToggle.textContent = isCollapsed ? "显示历史" : "隐藏历史";
      historyToggle.setAttribute("aria-expanded", String(!isCollapsed));
    });

    refineBtn.addEventListener("click", () => {
      hideError(error);
      if (!state.selectedAnnotationId) {
        showError(error, "请先点击图像上的标注框。");
        return;
      }
      if (!input.value.trim()) {
        showError(error, "请输入局部优化意见。");
        return;
      }
      refineBtn.disabled = true;
      refineBtn.textContent = "生成中...";
      window.setTimeout(() => {
        const next = window.ArtState.createRefinedVersion(state, getVersion(), input.value.trim());
        input.value = "";
        refineBtn.disabled = false;
        refineBtn.textContent = "生成下一版";
        onVersionChange(next);
      }, 450);
    });
    goRefine.addEventListener("click", () => {
      window.location.href = `refine.html?versionId=${encodeURIComponent(getVersion().id)}`;
    });
  }

  function getSelectedAnnotation(version, state) {
    return version.annotations.find((annotation) => annotation.id === state.selectedAnnotationId);
  }

  function renderRefineControls(state, version) {
    updateSelectionText(version, state);
    const input = document.querySelector("#editInstruction");
    const btn = document.querySelector("#refineBtn");
    const error = document.querySelector("#errorBox");

    btn.addEventListener("click", () => {
      hideError(error);
      if (!state.selectedAnnotationId) {
        showError(error, "请先点击图像上的标注框。");
        return;
      }
      if (!input.value.trim()) {
        showError(error, "请输入局部优化要求。");
        return;
      }

      btn.disabled = true;
      btn.textContent = "生成中...";
      window.setTimeout(() => {
        const next = window.ArtState.createRefinedVersion(state, version, input.value.trim());
        window.location.href = `refine.html?versionId=${encodeURIComponent(next.id)}`;
      }, 450);
    });
  }

  function renderHistory(state, currentId, fallbackVersion, onSelect) {
    const list = document.querySelector("#historyList");
    if (!list) return;
    list.innerHTML = "";

    const versions = state.versions.length > 0 ? state.versions : [fallbackVersion];
    [...versions].reverse().forEach((version) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = `history-item ${version.id === currentId ? "active" : ""}`;
      item.innerHTML = `
        <img src="${version.imageUrl}" alt="version ${version.index}">
        <div class="history-body">
          ${renderHistoryBody(version)}
        </div>
      `;
      item.addEventListener("click", () => {
        if (onSelect) {
          onSelect(version);
        } else {
          window.location.href = `refine.html?versionId=${encodeURIComponent(version.id)}`;
        }
      });
      list.appendChild(item);
    });
  }

  function renderGallery(state, currentId, targetSelector) {
    const grid = document.querySelector(targetSelector || "#galleryGrid");
    if (!grid) return;
    const versions = state.versions.length > 0 ? state.versions : [getCurrentVersion(state)];
    grid.innerHTML = "";

    versions.forEach((version, index) => {
      const item = document.createElement("article");
      item.className = `gallery-item ${index % 3 === 0 ? "large" : ""} ${version.id === currentId ? "current" : ""}`;
      item.innerHTML = `
        <img src="${version.imageUrl}" alt="version ${version.index}">
        <div class="gallery-caption">
          <strong>版本 ${version.index}</strong>
          <p>${window.ArtUtils.escapeHtml(version.editMeta?.desiredEffect || version.changeSummary)}</p>
        </div>
      `;
      grid.appendChild(item);
    });
  }

  function renderHistoryBody(version) {
    if (!version.editMeta) {
      return `
        <p class="history-title">版本 ${version.index}</p>
        <span class="history-meta">${window.ArtUtils.formatTime(version.createdAt)}</span>
        <p class="history-note history-footnote">${window.ArtUtils.escapeHtml(version.changeSummary)}</p>
      `;
    }

    return `
      <p class="history-title">版本 ${version.index} · ${window.ArtUtils.escapeHtml(version.editMeta.title)}</p>
      <span class="history-meta">${window.ArtUtils.formatTime(version.createdAt)}</span>
      <p class="history-note">目标：${window.ArtUtils.escapeHtml(version.editMeta.desiredEffect)}</p>
      <p class="history-note history-footnote">原因：${window.ArtUtils.escapeHtml(version.editMeta.reason)}</p>
    `;
  }

  function updateSelectionText(version, state) {
    const selected = getSelectedAnnotation(version, state);
    document.querySelectorAll("[data-selected-title]").forEach((node) => {
      node.textContent = selected ? selected.title : "尚未选择局部区域";
    });
    document.querySelectorAll("[data-selected-desc]").forEach((node) => {
      node.textContent = selected ? selected.description : "点击意见卡片或图中框选区域，选择一个局部修改目标。";
    });
    document.querySelectorAll("[data-requires-selection]").forEach((node) => {
      node.disabled = !selected;
    });
  }

  function showError(errorBox, message) {
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
  }

  function hideError(errorBox) {
    errorBox.classList.add("hidden");
  }

  function setText(selector, value) {
    const node = document.querySelector(selector);
    if (node) node.textContent = value;
  }

  window.ArtPages = {
    initCreatePage,
    initResultPage,
    initRefinePage,
    updateSelectionText
  };
})();
