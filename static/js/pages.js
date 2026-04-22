(function () {
  function initCreatePage() {
    const state = window.ArtState.loadState();
    const promptInput = document.querySelector("#promptInput");
    const imageInput = document.querySelector("#imageInput");
    const videoInput = document.querySelector("#videoInput");
    const assetStrip = document.querySelector("#assetStrip");
    const assetCount = document.querySelector("#assetCount");
    const errorBox = document.querySelector("#errorBox");
    const generateBtn = document.querySelector("#generateBtn");
    const quickUploadBtn = document.querySelector("#quickUploadBtn");
    const imageRefBtn = document.querySelector("#imageRefBtn");
    const videoRefBtn = document.querySelector("#videoRefBtn");
    const charCount = document.querySelector("#charCount");
    const createState = document.querySelector("#createState");
    let lastGenerateStatus = "idle";

    promptInput.value = state.prompt;
    promptInput.addEventListener("input", () => {
      state.prompt = promptInput.value;
      window.ArtState.saveState(state);
      updatePromptMeta();
      updateCreateState();
    });

    imageInput.addEventListener("change", (event) => handleFiles(event, "image"));
    videoInput.addEventListener("change", (event) => handleFiles(event, "video"));
    quickUploadBtn.addEventListener("click", () => imageInput.click());
    imageRefBtn.addEventListener("click", () => imageInput.click());
    videoRefBtn.addEventListener("click", () => videoInput.click());
    generateBtn.addEventListener("click", handleGenerate);

    function handleGenerate() {
      hideError(errorBox);
      if (!state.prompt.trim()) {
        showError(errorBox, "请输入文字提示后再生成图像。");
        lastGenerateStatus = "empty";
        updateCreateState();
        return;
      }

      setGenerateButtonState("loading");
      lastGenerateStatus = "loading";
      updateCreateState();
      window.setTimeout(() => {
        const failed = Math.random() < 0.12;
        if (failed) {
          setGenerateButtonState("idle");
          lastGenerateStatus = "failed";
          showError(errorBox, "生成失败，请调整提示词或参数后重试。");
          updateCreateState();
          return;
        }

        const version = window.ArtState.createVersion(state);
        lastGenerateStatus = "success";
        hideError(errorBox);
        updateCreateState();
        setGenerateButtonState("idle");
        window.location.href = `result.html?versionId=${encodeURIComponent(version.id)}`;
      }, 1100);
    }

    function setGenerateButtonState(mode) {
      if (mode === "loading") {
        generateBtn.disabled = true;
        generateBtn.classList.add("is-loading");
        generateBtn.innerHTML = "<span aria-hidden=\"true\"></span>";
        return;
      }
      generateBtn.disabled = false;
      generateBtn.classList.remove("is-loading");
      generateBtn.innerHTML = "<span aria-hidden=\"true\">↑</span>";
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
      updateCreateState();
    }

    function removeAsset(assetId) {
      state.assets = state.assets.filter((asset) => asset.id !== assetId);
      window.ArtState.saveState(state);
      renderAssets();
      updateCreateState();
    }

    function renderAssets() {
      renderAssetStrip(assetStrip, state.assets, removeAsset);
      updateAssetCount();
    }

    function updateAssetCount() {
      const imageCount = state.assets.filter((asset) => asset.type === "image").length;
      const videoCount = state.assets.filter((asset) => asset.type === "video").length;
      assetCount.textContent = `当前素材：${imageCount} 张图像 / ${videoCount} 段视频`;
    }

    function updatePromptMeta() {
      charCount.textContent = `${promptInput.value.trim().length} / 600`;
    }

    function updateCreateState() {
      const hasPrompt = Boolean(promptInput.value.trim());
      const hasAssets = state.assets.length > 0;
      if (lastGenerateStatus === "loading") {
        createState.textContent = "生成中";
        return;
      }
      if (lastGenerateStatus === "failed") {
        createState.textContent = "生成失败";
        return;
      }
      if (lastGenerateStatus === "success") {
        createState.textContent = "生成成功";
        return;
      }
      if (!hasPrompt) {
        createState.textContent = "未输入";
        return;
      }
      createState.textContent = hasAssets ? "已输入 + 已上传素材" : "已输入";
    }

    updatePromptMeta();
    renderAssets();
    updateCreateState();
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
      } else if (!version.annotations.some((annotation) => annotation.id === state.selectedAnnotationId)) {
        state.selectedAnnotationId = null;
      }
      window.ArtState.upsertVersion(state, version);
      window.ArtState.saveState(state);
      window.history.replaceState(null, "", `result.html?versionId=${encodeURIComponent(version.id)}`);
      setText("#versionTitle", `生成结果：版本 ${version.index}`);
      setText("#changeSummary", version.changeSummary);
      const finalBtn = document.querySelector("#goRefine");
      if (finalBtn) {
        finalBtn.disabled = Boolean(version.isFinal);
        finalBtn.textContent = version.isFinal ? "已确认为最终版本" : "确认最终版本";
      }
      window.ArtAnnotationBoard.renderAnnotationBoard(document.querySelector("#annotationBoard"), state, version);
      updateSelectionText(version, state);
      renderHistory(state, version.id, version, renderCurrent);
    }

    renderCurrent(version);
    renderResultPanel(state, () => version, renderCurrent);
  }

  function initRefinePage() {
    window.location.href = "create.html";
  }

  function getCurrentVersion(state) {
    const versionId = window.ArtUtils.getVersionIdFromQuery();
    return window.ArtState.findVersion(state, versionId) || window.ArtState.fallbackVersion(versionId);
  }

  function renderAssetList(list, allAssets, type, onRemove, onUpload) {
    const assets = allAssets.filter((asset) => asset.type === type);
    list.innerHTML = "";

    if (assets.length === 0) {
      const emptyUpload = document.createElement("button");
      emptyUpload.type = "button";
      emptyUpload.className = "asset-upload-drop";
      emptyUpload.innerHTML = `
        <span class="drop-plus">＋</span>
        <span class="drop-text">${type === "image" ? "上传图像素材" : "上传视频素材"}</span>
      `;
      emptyUpload.addEventListener("click", onUpload);
      list.appendChild(emptyUpload);
      return;
    }

    const addMore = document.createElement("button");
    addMore.type = "button";
    addMore.className = "asset-upload-drop compact";
    addMore.innerHTML = `<span class="drop-plus">＋</span><span class="drop-text">继续上传</span>`;
    addMore.addEventListener("click", onUpload);
    list.appendChild(addMore);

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

  function renderAssetStrip(list, assets, onRemove) {
    list.innerHTML = "";

    assets.forEach((asset) => {
      const chip = document.createElement("div");
      chip.className = "asset-chip";

      const media = document.createElement(asset.type === "image" ? "img" : "video");
      media.src = asset.previewUrl;
      if (asset.type === "video") media.muted = true;

      const name = document.createElement("span");
      name.textContent = asset.name;

      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "×";
      remove.setAttribute("aria-label", "删除素材");
      remove.addEventListener("click", () => onRemove(asset.id));

      chip.append(media, name, remove);
      list.appendChild(chip);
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

    if (historyToggle && historyBody && historyCollapsed && workGrid) {
      historyToggle.addEventListener("click", () => {
        const isCollapsed = workGrid.classList.toggle("history-collapsed");
        historyBody.classList.toggle("hidden", isCollapsed);
        historyCollapsed.classList.toggle("hidden", !isCollapsed);
        historyToggle.textContent = isCollapsed ? "显示历史" : "隐藏历史";
        historyToggle.setAttribute("aria-expanded", String(!isCollapsed));
      });
    }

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
      refineBtn.classList.add("is-loading");
      refineBtn.textContent = "生成中";
      window.setTimeout(() => {
        const next = window.ArtState.createRefinedVersion(state, getVersion(), input.value.trim());
        input.value = "";
        refineBtn.disabled = false;
        refineBtn.classList.remove("is-loading");
        refineBtn.textContent = "生成下一版";
        onVersionChange(next);
      }, 450);
    });
    goRefine.addEventListener("click", () => {
      const version = getVersion();
      version.isFinal = true;
      window.ArtState.upsertVersion(state, version);
      window.ArtState.saveState(state);
      goRefine.disabled = true;
      goRefine.textContent = "已确认为最终版本";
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
        <span class="history-copy">
          <strong>版本 ${version.index}</strong>
          <span>${window.ArtUtils.formatTime(version.createdAt)}</span>
        </span>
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

  function renderGallery(state, currentId, targetSelector, tab, emptyNode) {
    const grid = document.querySelector(targetSelector || "#galleryGrid");
    if (!grid) return;
    const versions = state.versions.length > 0 ? state.versions : [getCurrentVersion(state)];
    const scoped = selectGalleryVersions(versions, tab || "all");
    grid.innerHTML = "";

    if (emptyNode) emptyNode.classList.toggle("hidden", scoped.length > 0);

    scoped.forEach((version, index) => {
      const item = document.createElement("article");
      item.className = `gallery-item ${index % 3 === 0 ? "large" : ""} ${version.id === currentId ? "current" : ""}`;
      item.innerHTML = `
        <img src="${version.imageUrl}" alt="version ${version.index}">
        <div class="gallery-caption">
          <strong>版本 ${version.index}</strong>
          ${version.id === currentId ? '<span class="current-badge">当前版本</span>' : ""}
          <p>${window.ArtUtils.escapeHtml(version.editMeta?.desiredEffect || version.changeSummary)}</p>
          <span class="history-meta">${window.ArtUtils.formatTime(version.createdAt)}</span>
        </div>
      `;
      item.addEventListener("click", () => {
        window.location.href = `result.html?versionId=${encodeURIComponent(version.id)}`;
      });
      grid.appendChild(item);
    });
  }

  function selectGalleryVersions(versions, tab) {
    if (tab === "all") return versions;
    if (tab === "featured") return versions.slice(-6).reverse();
    return [...versions].filter((version) => version.index % 2 === 0).reverse();
  }

  function updateSelectionText(version, state) {
    const selected = getSelectedAnnotation(version, state);
    document.querySelectorAll("[data-selected-title]").forEach((node) => {
      node.textContent = selected ? selected.title : "尚未选择局部区域";
    });
    document.querySelectorAll("[data-selected-desc]").forEach((node) => {
      node.textContent = selected ? selected.description : "请选择图片中的局部区域";
    });
    document.querySelectorAll("[data-requires-selection]").forEach((node) => {
      node.disabled = !selected;
    });
    const input = document.querySelector("#editInstruction");
    if (input) {
      input.disabled = !selected;
      input.placeholder = selected
        ? "输入你希望模型如何修改这个局部。"
        : "请选择图片中的局部区域";
    }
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
