(function () {
  const cardSlots = [
    { x: 2.5, y: 8, width: 23 },
    { x: 2.5, y: 43, width: 23 },
    { x: 74.5, y: 10, width: 23 },
    { x: 37.5, y: 2.5, width: 25 },
    { x: 2.5, y: 74, width: 25 },
    { x: 73, y: 72, width: 24 }
  ];

  function getConnectorPoint(slot, boxCenter) {
    const cardCenter = { x: slot.x + slot.width / 2, y: slot.y + 7 };
    if (cardCenter.x < boxCenter.x) return { x: slot.x + slot.width, y: cardCenter.y };
    if (cardCenter.x > boxCenter.x) return { x: slot.x, y: cardCenter.y };
    return cardCenter;
  }

  function renderAnnotationBoard(root, state, version) {
    let frame = { x: 22, y: 22, width: 56, height: 56 };
    let dragStart = null;
    let previewAnnotationId = null;

    root.innerHTML = `
      <div class="art-frame" id="artFrame">
        <img src="${version.imageUrl}" alt="AI generated artwork" draggable="false">
        <div class="drag-badge">拖动图片</div>
      </div>
      <svg class="annotation-svg" viewBox="0 0 100 100" preserveAspectRatio="none" id="annotationSvg"></svg>
      <div class="critique-card-layer" id="cardLayer"></div>
    `;

    const frameEl = root.querySelector("#artFrame");
    const svg = root.querySelector("#annotationSvg");
    const cardLayer = root.querySelector("#cardLayer");

    root.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button")) return;
      root.setPointerCapture(event.pointerId);
      dragStart = { x: event.clientX, y: event.clientY, frame: { ...frame } };
    });

    root.addEventListener("pointermove", (event) => {
      if (!dragStart) return;
      const bounds = root.getBoundingClientRect();
      const dx = ((event.clientX - dragStart.x) / bounds.width) * 100;
      const dy = ((event.clientY - dragStart.y) / bounds.height) * 100;
      frame.x = window.ArtUtils.clamp(dragStart.frame.x + dx, 17, 27);
      frame.y = window.ArtUtils.clamp(dragStart.frame.y + dy, 16, 28);
      draw();
    });

    root.addEventListener("pointerup", endDrag);
    root.addEventListener("pointercancel", endDrag);

    function endDrag(event) {
      if (root.hasPointerCapture(event.pointerId)) root.releasePointerCapture(event.pointerId);
      dragStart = null;
    }

    function select(annotationId) {
      state.selectedAnnotationId = annotationId;
      previewAnnotationId = null;
      window.ArtState.saveState(state);
      draw();
      window.ArtPages.updateSelectionText(version, state);
    }

    function preview(annotationId) {
      previewAnnotationId = annotationId;
      draw();
    }

    function clearPreview() {
      previewAnnotationId = null;
      draw();
    }

    function draw() {
      const activeId = previewAnnotationId || state.selectedAnnotationId;
      root.classList.toggle("has-selection", Boolean(activeId));
      frameEl.style.left = `${frame.x}%`;
      frameEl.style.top = `${frame.y}%`;
      frameEl.style.width = `${frame.width}%`;
      frameEl.style.height = `${frame.height}%`;
      svg.innerHTML = "";
      cardLayer.innerHTML = "";

      drawAnnotationLayer(svg, version, state, frame, select, activeId, preview, clearPreview);
      drawCritiqueCards(cardLayer, version, state, select, activeId, preview, clearPreview);
    }

    draw();
  }

  function drawAnnotationLayer(svg, version, state, frame, onSelect, activeId, onPreview, onClearPreview) {
    const entries = version.annotations
      .map((annotation, originalIndex) => ({ annotation, originalIndex }))
      .sort((a, b) => Number(a.annotation.id === activeId) - Number(b.annotation.id === activeId));

    entries.forEach(({ annotation, originalIndex }) => {
      const selected = annotation.id === state.selectedAnnotationId;
      const active = annotation.id === activeId;
      const box = window.ArtUtils.projectBox(annotation.box, frame);
      const slot = cardSlots[originalIndex % cardSlots.length];
      const boxCenter = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      const connector = getConnectorPoint(slot, boxCenter);
      const elbowX = connector.x < boxCenter.x ? connector.x + 3.5 : connector.x - 3.5;
      const group = window.ArtUtils.svgEl("g", {
        class: `annotation-hit ${active ? "selected" : "muted"}`
      });

      group.addEventListener("click", () => onSelect(annotation.id));
      group.addEventListener("mouseenter", () => onPreview(annotation.id));
      group.addEventListener("mouseleave", onClearPreview);
      group.append(
        window.ArtUtils.svgEl("path", {
          d: `M ${boxCenter.x} ${boxCenter.y} L ${elbowX} ${boxCenter.y} L ${connector.x} ${connector.y}`,
          fill: "none",
          stroke: active ? "#7c79e6" : "#111111",
          "stroke-width": active ? "2.2" : "1.25",
          "stroke-opacity": active ? "0.95" : "0.42",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          "vector-effect": "non-scaling-stroke"
        }),
        window.ArtUtils.svgEl("rect", {
          x: box.x,
          y: box.y,
          width: box.width,
          height: box.height,
          rx: "1.4",
          fill: active ? "rgba(124, 121, 230, 0.14)" : "rgba(255, 255, 255, 0.08)",
          stroke: active ? "#7c79e6" : "#111111",
          "stroke-width": active ? "2.2" : "1.2",
          "stroke-opacity": active ? "0.95" : "0.42",
          "vector-effect": "non-scaling-stroke"
        }),
        window.ArtUtils.svgEl("circle", {
          cx: boxCenter.x,
          cy: boxCenter.y,
          r: active ? "1.05" : "0.72",
          fill: active ? "#4aaee8" : "#111111",
          "fill-opacity": active ? "1" : "0.58"
        })
      );
      svg.appendChild(group);
    });
  }

  function drawCritiqueCards(cardLayer, version, state, onSelect, activeId, onPreview, onClearPreview) {
    version.annotations.forEach((annotation, index) => {
      const slot = cardSlots[index % cardSlots.length];
      const selected = annotation.id === state.selectedAnnotationId;
      const active = annotation.id === activeId;
      const card = document.createElement("button");
      card.type = "button";
      card.className = `critique-card ${active ? "selected" : "muted"} ${selected ? "is-locked" : ""}`;
      card.style.left = `${slot.x}%`;
      card.style.top = `${slot.y}%`;
      card.style.width = `${slot.width}%`;
      card.innerHTML = `
        <p class="critique-card-title">${window.ArtUtils.escapeHtml(annotation.title)}</p>
        <p class="critique-card-desc">${window.ArtUtils.escapeHtml(annotation.description)}</p>
      `;
      card.addEventListener("click", () => onSelect(annotation.id));
      card.addEventListener("mouseenter", () => onPreview(annotation.id));
      card.addEventListener("mouseleave", onClearPreview);
      cardLayer.appendChild(card);
    });
  }

  window.ArtAnnotationBoard = {
    renderAnnotationBoard
  };
})();
