/* ==========================================================================
   Block: svg-core.js  (shadcn-style editable primitive)
   SVG DOM helpers, shared warm-paper gradients/filters, inline Lucide-style
   icons, CJK-aware text width estimation, isometric projection & auto-fit.
   Edit freely in your explanation workspace!
   ========================================================================== */
(function () {
  'use strict';

  const EV = (window.EV = window.EV || {});
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const ICONS = {
    server: '<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><path d="M6 6.5h.01M6 17.5h.01M10 6.5h4M10 17.5h4"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a13.5 13.5 0 0 0 0 18 13.5 13.5 0 0 0 0-18"/>',
    laptop: '<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.3 2.6a1 1 0 0 1-.9 1.4H3.6a1 1 0 0 1-.9-1.4L4 16"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    unlock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.5"/>',
    shield: '<path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
    code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
    braces: '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',
    terminal: '<path d="m5 17 6-5-6-5M12 19h7"/>',
    git: '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M6 9v6M18 9a6 6 0 0 1-6 6H9"/>',
    box: '<path d="M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
    queue: '<rect x="3" y="5" width="4" height="14" rx="1"/><rect x="10" y="5" width="4" height="14" rx="1"/><rect x="17" y="5" width="4" height="14" rx="1"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    radio: '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
    filter: '<polygon points="22 3 2 3 10 12.5 10 19 14 21 14 12.5 22 3"/>',
    flame: '<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
    split: '<path d="M16 3h5v5M8 3H3v5M12 22v-8.3a4 4 0 0 0-1.17-2.83L3 3M15 9l6-6"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M9 13h6M9 17h4"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6M15.5 7.5 19 11"/>',
    sparkles: '<path d="M11 3a1 1 0 0 1 2 0l1.1 5.5a2 2 0 0 0 1.4 1.4L21 11a1 1 0 0 1 0 2l-5.5 1.1a2 2 0 0 0-1.4 1.4L13 21a1 1 0 0 1-2 0l-1.1-5.5a2 2 0 0 0-1.4-1.4L3 13a1 1 0 0 1 0-2l5.5-1.1a2 2 0 0 0 1.4-1.4Z"/>',
  };

  function el(tag, attrs, children) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === undefined || v === null || v === false) continue;
        node.setAttribute(k, String(v));
      }
    }
    if (children !== undefined && children !== null) {
      appendChildren(node, children);
    }
    return node;
  }

  function appendChildren(parent, children) {
    if (Array.isArray(children)) {
      children.forEach((c) => appendChildren(parent, c));
    } else if (typeof children === 'string' || typeof children === 'number') {
      parent.appendChild(document.createTextNode(String(children)));
    } else if (children instanceof Node) {
      parent.appendChild(children);
    }
  }

  /** Accurate CJK + Latin monospace width estimator (in SVG px) */
  function measureText(text, fontSize) {
    const s = String(text || '');
    const fs = fontSize || 11;
    let w = 0;
    for (const ch of s) {
      const cp = ch.codePointAt(0) || 0;
      const isWide =
        (cp >= 0x2e80 && cp <= 0x9fff) ||
        (cp >= 0xac00 && cp <= 0xd7af) ||
        (cp >= 0xf900 && cp <= 0xfaff) ||
        (cp >= 0xff00 && cp <= 0xffef);
      w += isWide ? fs * 1.04 : fs * 0.62;
    }
    return Math.ceil(w);
  }

  function icon(name, opts) {
    const o = opts || {};
    const size = o.size || 18;
    const x = (o.x || 0) - size / 2;
    const y = (o.y || 0) - size / 2;
    const scale = size / 24;
    const sw = (o.strokeWidth || 2) / scale;
    const g = el('g', {
      transform: `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)})`,
      fill: 'none',
      stroke: o.color || 'var(--iso-ink)',
      'stroke-width': sw.toFixed(2),
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    });
    g.innerHTML = ICONS[name] || ICONS.box;
    return g;
  }

  function buildDefs(prefix) {
    const p = prefix || 'ev';
    const tones = ['blue', 'green', 'orange', 'yellow', 'purple', 'rose', 'slab'];
    const defs = el('defs');

    tones.forEach((tone) => {
      defs.appendChild(
        el('linearGradient', { id: `${p}-g-${tone}-top`, x1: '0', y1: '0', x2: '0.35', y2: '1' }, [
          el('stop', { offset: '0', 'stop-color': `var(--iso-${tone}-t1)` }),
          el('stop', { offset: '1', 'stop-color': `var(--iso-${tone}-t2)` }),
        ])
      );
      defs.appendChild(
        el('linearGradient', { id: `${p}-g-${tone}-side`, x1: '0', y1: '0', x2: '0', y2: '1' }, [
          el('stop', { offset: '0', 'stop-color': `var(--iso-${tone}-s1)` }),
          el('stop', { offset: '1', 'stop-color': `var(--iso-${tone}-s2)` }),
        ])
      );
    });

    defs.appendChild(
      el('linearGradient', { id: `${p}-cyl-sheen`, x1: '0', y1: '0', x2: '1', y2: '0' }, [
        el('stop', { offset: '0', 'stop-color': '#ffffff', 'stop-opacity': '0' }),
        el('stop', { offset: '0.28', 'stop-color': '#ffffff', 'stop-opacity': '0.32' }),
        el('stop', { offset: '0.55', 'stop-color': '#ffffff', 'stop-opacity': '0.04' }),
        el('stop', { offset: '1', 'stop-color': '#2b1d0e', 'stop-opacity': '0.1' }),
      ])
    );

    defs.appendChild(
      el('linearGradient', { id: `${p}-screen`, x1: '0', y1: '0', x2: '1', y2: '1' }, [
        el('stop', { offset: '0', 'stop-color': 'var(--iso-screen-1)' }),
        el('stop', { offset: '1', 'stop-color': 'var(--iso-screen-2)' }),
      ])
    );

    [
      ['blur-sm', 2],
      ['blur-md', 5],
      ['blur-lg', 8],
    ].forEach(([id, std]) => {
      defs.appendChild(
        el('filter', { id: `${p}-${id}`, x: '-30%', y: '-30%', width: '160%', height: '160%' }, [
          el('feGaussianBlur', { stdDeviation: std }),
        ])
      );
    });

    // Isometric 2:1 drafting grid pattern (exact 44x22 sub-multiple of ISO_STEP = 176)
    defs.appendChild(
      el('pattern', { id: `${p}-iso-grid`, width: '44', height: '22', patternUnits: 'userSpaceOnUse' }, [
        el('path', {
          d: 'M0 11 L22 0 L44 11 L22 22 Z',
          fill: 'none',
          stroke: 'var(--iso-grid)',
          'stroke-width': '1',
        }),
      ])
    );

    // Clean crisp arrow markers
    [
      ['arrow-ink', 'var(--iso-ink)'],
      ['arrow-muted', 'var(--muted-2)'],
      ['arrow-green', 'var(--status-good)'],
      ['arrow-red', 'var(--status-bad)'],
      ['arrow-accent', '#d0683a'],
    ].forEach(([id, color]) => {
      defs.appendChild(
        el(
          'marker',
          {
            id: `${p}-${id}`,
            viewBox: '0 0 10 10',
            refX: '8.5',
            refY: '5',
            markerWidth: '6.5',
            markerHeight: '6.5',
            orient: 'auto-start-reverse',
          },
          [el('path', { d: 'M1.5 1.8 L8.5 5 L1.5 8.2 Z', fill: color })]
        )
      );
    });

    return defs;
  }

  let stageSeq = 0;

  /**
   * Create a layered SVG stage inside ctx.stage (or any container).
   * Layers are z-ordered: floor -> links -> packets -> ents -> over -> hud.
   */
  function createStage(ctx, opts) {
    const o = opts || {};
    const container = o.container || ctx.stage;
    const prefix = `ev${++stageSeq}`;
    if (o.grid !== undefined && ctx.setGrid) ctx.setGrid(o.grid);

    const svg = el('svg', {
      class: 'ev-stage-svg',
      viewBox: o.viewBox || '-380 -220 760 440',
      preserveAspectRatio: 'xMidYMid meet',
      role: 'img',
    });
    svg.dataset.evPrefix = prefix;
    svg._evCtx = ctx;
    EV.svg._activePrefix = prefix;
    svg.appendChild(buildDefs(prefix));

    const useIsoGrid =
      o.grid === 'iso' ||
      (o.grid === undefined && ctx && ctx.stageCard && ctx.stageCard.getAttribute('data-grid') === 'iso');

    const gridLayer = el('g', { class: 'layer-grid', 'pointer-events': 'none' });
    if (useIsoGrid) {
      gridLayer.appendChild(
        el('rect', {
          x: '-4400',
          y: '-4400',
          width: '8800',
          height: '8800',
          fill: `url(#${prefix}-iso-grid)`,
        })
      );
    }
    svg.appendChild(gridLayer);

    const layers = {
      floor: el('g', { class: 'layer-floor' }),
      links: el('g', { class: 'layer-links' }),
      packets: el('g', { class: 'layer-packets' }),
      ents: el('g', { class: 'layer-ents' }),
      linkLabels: el('g', { class: 'layer-link-labels' }),
      over: el('g', { class: 'layer-over' }),
      hud: el('g', { class: 'layer-hud' }),
    };
    EV.svg._activeLinkLabelLayer = layers.linkLabels;
    Object.values(layers).forEach((g) => svg.appendChild(g));

    if (o.clear !== false) container.innerHTML = '';
    container.appendChild(svg);

    if (o.panZoom !== false && ctx && typeof ctx.enablePanZoom === 'function') {
      ctx.enablePanZoom(svg);
    }

    return { svg, layers, prefix };
  }

  const ISO_STEP = 176;

  /**
   * True 2:1 orthographic isometric projection aligned with the SVG grid pattern:
   *   u (+1): forward right-up (NE: +step, -step/2)
   *   v (+1): branch  right-down (SE: +step, +step/2)
   * Adjacent integer (u, v) nodes connect along exact +-0.5 grid slopes!
   */
  function iso(u, v, opts) {
    const o = opts || {};
    const step = o.step || o.unit || ISO_STEP;
    const ox = o.originX || 0;
    const oy = o.originY || 0;
    return {
      x: Math.round(ox + (u + v) * step),
      y: Math.round(oy + (v - u) * step * 0.5),
    };
  }

  /** Fit SVG viewBox snugly around drawn elements (ignores hidden if onlyVisible=true) */
  function fitViewBox(svg, pad, opts) {
    if (!svg) return null;
    const o = opts || {};
    const p = pad == null ? 44 : pad;
    const targets = o.elements
      ? o.elements
      : Array.from(svg.querySelectorAll('.layer-floor, .layer-links, .layer-ents, .layer-link-labels, .layer-over, .layer-hud'));

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    targets.forEach((node) => {
      if (!node || typeof node.getBBox !== 'function') return;
      if (o.onlyVisible && node.classList.contains('is-hidden')) return;
      try {
        const b = node.getBBox();
        if (b.width === 0 && b.height === 0) return;
        minX = Math.min(minX, b.x);
        minY = Math.min(minY, b.y);
        maxX = Math.max(maxX, b.x + b.width);
        maxY = Math.max(maxY, b.y + b.height);
      } catch (_) {}
    });

    if (!Number.isFinite(minX)) return null;
    const minW = o.minWidth || 380;
    const minH = o.minHeight || 240;
    let w = maxX - minX + p * 2;
    let h = maxY - minY + p * 2;
    let x = minX - p;
    let y = minY - p;
    if (w < minW) {
      x -= (minW - w) / 2;
      w = minW;
    }
    if (h < minH) {
      y -= (minH - h) / 2;
      h = minH;
    }
    const vb = `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
    svg.setAttribute('viewBox', vb);
    if (svg._evCtx && typeof svg._evCtx.captureBaseView === 'function') {
      svg._evCtx.captureBaseView();
    }
    return { x, y, w, h };
  }

  /** Smoothly animate SVG viewBox to focus on a subset of elements */
  function focus(ctx, svg, elements, pad) {
    if (!svg || !elements || !elements.length) return;
    const curRaw = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    const p = pad == null ? 64 : pad;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    elements.forEach((node) => {
      if (!node || typeof node.getBBox !== 'function') return;
      try {
        const b = node.getBBox();
        if (b.width === 0 && b.height === 0) return;
        minX = Math.min(minX, b.x);
        minY = Math.min(minY, b.y);
        maxX = Math.max(maxX, b.x + b.width);
        maxY = Math.max(maxY, b.y + b.height);
      } catch (_) {}
    });
    if (!Number.isFinite(minX)) return;

    const w = Math.max(360, maxX - minX + p * 2);
    const h = Math.max(230, maxY - minY + p * 2);
    const target = {
      x: (minX + maxX) / 2 - w / 2,
      y: (minY + maxY) / 2 - h / 2,
      w,
      h,
    };

    if (curRaw.length !== 4 || !curRaw.every(Number.isFinite) || !ctx || !ctx.raf) {
      svg.setAttribute('viewBox', `${target.x.toFixed(1)} ${target.y.toFixed(1)} ${target.w.toFixed(1)} ${target.h.toFixed(1)}`);
      return;
    }
    const start = { x: curRaw[0], y: curRaw[1], w: curRaw[2], h: curRaw[3] };
    const dur = 420;
    ctx.raf((_, elapsed) => {
      const k = Math.min(1, elapsed / dur);
      const e = 1 - Math.pow(1 - k, 3);
      const box = {
        x: start.x + (target.x - start.x) * e,
        y: start.y + (target.y - start.y) * e,
        w: start.w + (target.w - start.w) * e,
        h: start.h + (target.h - start.h) * e,
      };
      svg.setAttribute('viewBox', `${box.x.toFixed(1)} ${box.y.toFixed(1)} ${box.w.toFixed(1)} ${box.h.toFixed(1)}`);
      return k < 1;
    });
  }

  function setVisible(node, visible) {
    if (!node) return;
    node.classList.toggle('is-hidden', !visible);
    if (node._linkedLabel) node._linkedLabel.classList.toggle('is-hidden', !visible);
  }
  function setDimmed(node, dimmed) {
    if (!node) return;
    node.classList.toggle('is-dim', !!dimmed);
    if (node._linkedLabel) node._linkedLabel.classList.toggle('is-dim', !!dimmed);
  }
  function setHot(node, hot) {
    if (!node) return;
    node.classList.toggle('is-hot', !!hot);
  }

  EV.svg = {
    NS: SVG_NS,
    ISO_STEP,
    ICONS,
    el,
    icon,
    measureText,
    createStage,
    iso,
    fitViewBox,
    focus,
    setVisible,
    setDimmed,
    setHot,
  };
})();
