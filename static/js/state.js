(function () {
  const STORAGE_KEY = "ai-art-vanilla-workspace";

  function emptyState() {
    return {
      prompt: window.ArtData.defaultPrompt,
      assets: [],
      versions: [],
      selectedAnnotationId: null
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return emptyState();
      const parsed = JSON.parse(raw);
      return {
        prompt: parsed.prompt || window.ArtData.defaultPrompt,
        assets: Array.isArray(parsed.assets) ? parsed.assets : [],
        versions: Array.isArray(parsed.versions) ? parsed.versions : [],
        selectedAnnotationId: parsed.selectedAnnotationId || null
      };
    } catch {
      return emptyState();
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function findVersion(state, versionId) {
    return state.versions.find((version) => version.id === versionId) || null;
  }

  function upsertVersion(state, version) {
    const index = state.versions.findIndex((item) => item.id === version.id);
    if (index >= 0) state.versions[index] = version;
    else state.versions.push(version);
  }

  function fallbackVersion(versionId) {
    return {
      id: versionId || window.ArtUtils.uid("version"),
      index: 1,
      imageUrl: "photo1.jpeg",
      prompt: window.ArtData.defaultPrompt,
      changeSummary: "首版艺术图像已生成，评价模型已输出整体鉴赏与可局部优化的视觉标注。",
      createdAt: new Date().toISOString(),
      annotations: window.ArtData.firstImageCritique
    };
  }

  function normalizeFirstVersion(version) {
    if (version.index !== 1) return version;
    return {
      ...version,
      imageUrl: "photo1.jpeg",
      changeSummary: "首版艺术图像已生成，评价模型已输出整体鉴赏与可局部优化的视觉标注。",
      annotations: window.ArtData.firstImageCritique
    };
  }

  function createVersion(state) {
    const version = {
      id: window.ArtUtils.uid("version"),
      index: 1,
      imageUrl: "photo1.jpeg",
      prompt: state.prompt,
      changeSummary: "基于文字提示与参考素材生成首版艺术图像，并调用评价模型生成局部鉴赏建议。",
      createdAt: new Date().toISOString(),
      annotations: window.ArtData.firstImageCritique
    };
    state.versions = [version];
    state.selectedAnnotationId = null;
    saveState(state);
    return version;
  }

  function createRefinedVersion(state, baseVersion, instruction) {
    const seed = baseVersion.index + 1;
    const sourceAnnotation =
      baseVersion.annotations.find((annotation) => annotation.id === state.selectedAnnotationId) || null;
    const source = seed % 2 === 0 ? window.ArtData.followupCritique : window.ArtData.firstImageCritique;
    const annotations = source.map((annotation, index) => ({
      ...annotation,
      id: `ann-${seed}-${index + 1}`
    }));
    const carriedAnnotation = sourceAnnotation
      ? {
          ...sourceAnnotation,
          id: `ann-${seed}-edited`
        }
      : null;
    const finalAnnotations = carriedAnnotation ? [carriedAnnotation, ...annotations] : annotations;
    const version = {
      id: window.ArtUtils.uid("version"),
      index: seed,
      imageUrl: window.ArtData.imageUrls[(seed - 1) % window.ArtData.imageUrls.length],
      prompt: baseVersion.prompt,
      changeSummary: `针对局部标注执行优化：${instruction}`,
      createdAt: new Date().toISOString(),
      annotations: finalAnnotations,
      editMeta: sourceAnnotation
        ? {
            annotationId: carriedAnnotation.id,
            sourceAnnotationId: sourceAnnotation.id,
            title: sourceAnnotation.title,
            reason: sourceAnnotation.description,
            desiredEffect: instruction,
            box: sourceAnnotation.box
          }
        : null
    };
    state.selectedAnnotationId = version.editMeta?.annotationId || null;
    state.versions.push(version);
    saveState(state);
    return version;
  }

  window.ArtState = {
    loadState,
    saveState,
    findVersion,
    upsertVersion,
    fallbackVersion,
    normalizeFirstVersion,
    createVersion,
    createRefinedVersion
  };
})();
