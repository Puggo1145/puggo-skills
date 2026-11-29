/* ==========================================================================
   Block: flow-motion.js  (shadcn-style editable primitive)
   Connectors with pill labels, rAF animated packet streams (pause & cleanup
   safe), tactile pills, load gauges, stage inspection cards, and FX bursts.
   Edit freely in your explanation workspace!
   ========================================================================== */
(function () {
  'use strict';

  const EV = (window.EV = window.EV || {});

  const PILL_TONES = {
    paper:  { bg: 'var(--iso-pill-bg)', fg: 'var(--iso-ink)' },
    green:  { bg: 'var(--mint-tile)',   fg: 'var(--mint-ink)' },
    violet: { bg: 'var(--violet)',      fg: 'var(--violet-ink)' },
    amber:  { bg: 'var(--amber-tile)',  fg: 'var(--amber-ink)' },
    sand:   { bg: 'var(--sand-tile)',   fg: 'var(--sand-ink)' },
    rose:   { bg: 'var(--rose-tile)',   fg: 'var(--rose-ink)' },
    blue:   { bg: 'var(--blue-tile)',   fg: 'var(--blue-ink)' },
  };

  /**
   * Tactile floating pill badge with 2px offset ink shadow (CJK + Latin safe).
   */
  function pill(opts) {
    const { el, icon, measureText } = EV.svg;
    const o = opts || {};
    const x = o.x || 0;
    const y = o.y || 0;
    const text = String(o.text || '');
    const tone = PILL_TONES[o.tone || 'paper'] || PILL_TONES.paper;
    const fs = o.fontSize || 10.5;
    const hasIcon = !!o.icon;
    const iconW = hasIcon ? 15 : 0;
    const padX = 11;
    const textW = measureText(text, fs);
    const w = Math.max(o.minWidth || 36, textW + iconW + padX * 2);
    const h = o.height || 22;
    const r = h / 2;

    const left =
      o.anchor === 'start' ? x : o.anchor === 'end' ? x - w : x - w / 2;
    const top = y - h / 2;

    const g = el('g', { class: 'ev-pill', 'data-id': o.id || '' });
    // Hard offset shadow
    g.appendChild(
      el('rect', {
        x: left,
        y: top + 2,
        width: w,
        height: h,
        rx: r,
        fill: 'var(--iso-pill-shadow)',
      })
    );
    // Pill body
    g.appendChild(
      el('rect', {
        x: left,
        y: top,
        width: w,
        height: h,
        rx: r,
        fill: tone.bg,
        stroke: 'var(--iso-ink)',
        'stroke-width': '1.35',
      })
    );
    if (hasIcon) {
      g.appendChild(
        icon(o.icon, {
          x: left + padX + 5,
          y: top + h / 2,
          size: 11.5,
          color: tone.fg,
          strokeWidth: 2.2,
        })
      );
    }
    const textX = left + padX + iconW + textW / 2;
    g.appendChild(
      el(
        'text',
        {
          x: textX.toFixed(1),
          y: (top + h / 2 + fs * 0.35).toFixed(1),
          'text-anchor': 'middle',
          'font-size': fs,
          'font-weight': '700',
          fill: tone.fg,
        },
        text
      )
    );
    return g;
  }

  /**
   * Compact floating load/utilization meter pill (e.g. "30%" green, "97%" red).
   */
  function gauge(opts) {
    const { el } = EV.svg;
    const o = opts || {};
    const x = o.x || 0;
    const y = o.y || 0;
    const pct = Math.max(0, Math.min(100, Number(o.pct) || 0));
    const barColor =
      o.tone === 'bad' || pct >= 85
        ? 'var(--status-bad)'
        : o.tone === 'warn' || pct >= 60
        ? 'var(--status-warn)'
        : 'var(--status-good)';
    const w = 96;
    const h = 21;
    const left = x - w / 2;
    const top = y - h / 2;

    const g = el('g', { class: 'ev-pill ev-gauge', 'data-id': o.id || '' });
    g.appendChild(el('rect', { x: left, y: top + 2, width: w, height: h, rx: 10.5, fill: 'var(--iso-pill-shadow)' }));
    g.appendChild(
      el('rect', {
        x: left,
        y: top,
        width: w,
        height: h,
        rx: 10.5,
        fill: 'var(--iso-pill-bg)',
        stroke: 'var(--iso-ink)',
        'stroke-width': '1.35',
      })
    );
    // Track
    const trackX = left + 10;
    const trackW = 44;
    g.appendChild(
      el('rect', {
        x: trackX,
        y: top + 7,
        width: trackW,
        height: 7,
        rx: 3.5,
        fill: 'var(--line)',
      })
    );
    g.appendChild(
      el('rect', {
        x: trackX,
        y: top + 7,
        width: Math.max(4, (trackW * pct) / 100).toFixed(1),
        height: 7,
        rx: 3.5,
        fill: barColor,
      })
    );
    g.appendChild(
      el(
        'text',
        {
          x: left + w - 10,
          y: top + 14.3,
          'text-anchor': 'end',
          'font-size': '10.2',
          'font-weight': '800',
          fill: 'var(--iso-ink)',
        },
        o.label || `${pct}%`
      )
    );
    return g;
  }

  /**
   * Build SVG path string from point list [[x,y], ...] or [{x,y}, ...].
   */
  function pointsToPath(points, curved) {
    const pts = points.map((pt) => (Array.isArray(pt) ? { x: pt[0], y: pt[1] } : pt));
    if (pts.length < 2) return '';
    if (curved && pts.length === 3) {
      return `M${pts[0].x},${pts[0].y} Q${pts[1].x},${pts[1].y} ${pts[2].x},${pts[2].y}`;
    }
    if (curved && pts.length === 2) {
      const mx = (pts[0].x + pts[1].x) / 2;
      const my = (pts[0].y + pts[1].y) / 2 - 26;
      return `M${pts[0].x},${pts[0].y} Q${mx},${my} ${pts[1].x},${pts[1].y}`;
    }
    return pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  }

  /**
   * Connector edge with optional arrowhead and floating pill label.
   * Returns { g, path, label } so you can pass `edge.path` directly to EV.flow.stream()!
   */
  function edge(points, opts) {
    const { el } = EV.svg;
    const o = opts || {};
    const prefix = o.prefix || (EV.svg && EV.svg._activePrefix) || 'ev1';
    const style = o.style || 'solid';
    const d = typeof points === 'string' ? points : pointsToPath(points, o.curved);

    const markerTone =
      style === 'off'
        ? 'arrow-muted'
        : style === 'beat'
        ? 'arrow-green'
        : style === 'cut'
        ? 'arrow-red'
        : style === 'accent'
        ? 'arrow-accent'
        : 'arrow-ink';

    const attrs = {
      d,
      class: `ev-link ${style !== 'solid' ? `ev-link--${style}` : ''}`,
    };
    if (o.arrow === 'end' || o.arrow === true || o.arrow === 'both') {
      attrs['marker-end'] = `url(#${prefix}-${markerTone})`;
    }
    if (o.arrow === 'start' || o.arrow === 'both') {
      attrs['marker-start'] = `url(#${prefix}-${markerTone})`;
    }

    const g = el('g', { class: 'ev-edge', 'data-id': o.id || '' });
    const pathEl = el('path', attrs);
    g.appendChild(pathEl);

    let labelEl = null;
    if (o.label) {
      const pts = Array.isArray(points)
        ? points.map((pt) => (Array.isArray(pt) ? { x: pt[0], y: pt[1] } : pt))
        : [{ x: 0, y: 0 }];
      const mid = pts[Math.floor(pts.length / 2)];
      const prev = pts[Math.max(0, Math.floor(pts.length / 2) - 1)];
      const lx = (o.labelX != null ? o.labelX : (mid.x + prev.x) / 2) + (o.labelDx || 0);
      const ly = (o.labelY != null ? o.labelY : (mid.y + prev.y) / 2) + (o.labelDy || 0);
      labelEl = pill({
        x: lx,
        y: ly,
        text: o.label,
        tone: o.labelTone || 'paper',
        icon: o.labelIcon,
      });
      if (o.inlineLabel !== true && EV.svg && EV.svg._activeLinkLabelLayer) {
        EV.svg._activeLinkLabelLayer.appendChild(labelEl);
        g._linkedLabel = labelEl;
      } else {
        g.appendChild(labelEl);
      }
    }

    return { g, path: pathEl, label: labelEl };
  }

  /**
   * Animate packets gliding smoothly along any SVG <path>.
   * Automatically respects ctx.paused and cleans up DOM nodes on step change/replay!
   */
  function stream(ctx, layer, pathEl, opts) {
    const { el } = EV.svg;
    if (!ctx || !layer || !pathEl) return null;
    const o = opts || {};
    const kind = o.kind || 'req';
    const count = o.count || 2;
    const duration = o.duration || 2100;
    const reverse = !!o.reverse;
    const holdAt = typeof o.holdAt === 'number' ? o.holdAt : null;
    const holdRatio = o.holdRatio || 0.35;
    const isSquare = ['heavy', 'write', 'msg'].includes(kind);

    const nodes = [];
    for (let i = 0; i < count; i++) {
      const g = el('g', { class: `ev-pkt ev-pkt--${kind}` });
      if (isSquare) {
        const sz = kind === 'heavy' ? 11 : 9;
        g.appendChild(el('rect', { x: -sz / 2, y: -sz / 2, width: sz, height: sz, rx: 2.5 }));
      } else {
        g.appendChild(el('circle', { cx: 0, cy: 0, r: o.radius || 5 }));
      }
      layer.appendChild(g);
      nodes.push({ g, lastWrap: -1 });
    }

    const totalLen = typeof pathEl.getTotalLength === 'function' ? pathEl.getTotalLength() : 0;
    if (!totalLen) return null;

    const rafHandle = ctx.raf((_, elapsed) => {
      for (let i = 0; i < nodes.length; i++) {
        const rawPhase = ((elapsed + (i * duration) / count) / duration);
        const wrap = Math.floor(rawPhase);
        let u = rawPhase - wrap;

        let held = false;
        if (holdAt !== null) {
          if (u < holdAt) {
            u = (u / holdAt) * holdAt;
          } else if (u < Math.min(0.96, holdAt + holdRatio)) {
            u = holdAt;
            held = true;
          } else {
            const remStart = Math.min(0.96, holdAt + holdRatio);
            u = holdAt + ((u - remStart) / (1 - remStart)) * (1 - holdAt);
          }
        }

        const t = reverse ? 1 - u : u;
        const pt = pathEl.getPointAtLength(Math.max(0, Math.min(totalLen, t * totalLen)));
        nodes[i].g.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
        nodes[i].g.classList.toggle('is-held', held);

        // Fade softly at endpoints
        const edgeFade = Math.min(1, u / 0.08, (1 - u) / 0.08);
        nodes[i].g.setAttribute('opacity', edgeFade.toFixed(2));

        if (o.onArrive && wrap > nodes[i].lastWrap && nodes[i].lastWrap >= 0) {
          o.onArrive(pt);
        }
        nodes[i].lastWrap = wrap;
      }
    });

    ctx.onCleanup(() => {
      rafHandle.cancel();
      nodes.forEach((n) => n.g.remove());
    });

    return { nodes, cancel: () => rafHandle.cancel() };
  }

  /**
   * Floating on-stage inspection card (like "WHERE THE TIME WENT" or "THE DURABILITY DIAL").
   */
  function card(opts) {
    const { el, icon, measureText } = EV.svg;
    const o = opts || {};
    const x = o.x || 0;
    const y = o.y || 0;
    const rows = o.rows || [];
    const headerH = 30;
    const rowH = 20;
    const footerH = o.footer ? 22 : 6;
    const h = headerH + rows.length * rowH + footerH + 10;

    // Auto-compute sensible width if not specified
    let autoW = measureText(o.title || '', 10.5) + 48;
    rows.forEach((r) => {
      const lineLen =
        typeof r === 'string'
          ? measureText(r, 11.2) + 32
          : measureText(r.label || '', 11.2) + measureText(r.value || '', 11.2) + 46;
      autoW = Math.max(autoW, lineLen);
    });
    if (o.footer) autoW = Math.max(autoW, measureText(o.footer, 10.2) + 32);
    const w = o.width || Math.max(220, Math.min(360, autoW));

    const g = el('g', { class: 'ev-card', 'data-id': o.id || '', transform: `translate(${x} ${y})` });
    // Offset shadow + body
    g.appendChild(el('rect', { x: 0, y: 2.5, width: w, height: h, rx: 10, fill: 'var(--iso-pill-shadow)' }));
    g.appendChild(
      el('rect', {
        x: 0,
        y: 0,
        width: w,
        height: h,
        rx: 10,
        fill: 'var(--elevated)',
        stroke: 'var(--iso-ink)',
        'stroke-width': '1.45',
      })
    );
    // Header divider
    g.appendChild(el('line', { x1: 12, y1: headerH, x2: w - 12, y2: headerH, stroke: 'var(--line)', 'stroke-width': '1' }));

    let titleX = 14;
    if (o.icon) {
      g.appendChild(icon(o.icon, { x: 20, y: 15, size: 12.5, color: 'var(--muted)', strokeWidth: 2 }));
      titleX = 32;
    }
    g.appendChild(
      el(
        'text',
        {
          x: titleX,
          y: 19,
          'font-size': '10',
          'font-weight': '800',
          'letter-spacing': '0.08em',
          fill: 'var(--muted)',
        },
        String(o.title || '').toUpperCase()
      )
    );

    const rowBgMap = {
      green: { bg: 'var(--mint-tile)', fg: 'var(--mint-ink)' },
      red: { bg: 'var(--rose-tile)', fg: 'var(--rose-ink)' },
      amber: { bg: 'var(--amber-tile)', fg: 'var(--amber-ink)' },
      violet: { bg: 'var(--violet)', fg: 'var(--violet-ink)' },
    };

    rows.forEach((r, idx) => {
      const ry = headerH + 8 + idx * rowH;
      const isObj = typeof r === 'object' && r !== null;
      const hl = isObj && r.tone ? rowBgMap[r.tone] : null;
      if (hl) {
        g.appendChild(
          el('rect', { x: 8, y: ry - 1, width: w - 16, height: rowH - 1, rx: 5, fill: hl.bg })
        );
      }
      const fg = hl ? hl.fg : 'var(--ink-2)';
      const fw = hl || (isObj && r.bold) ? '800' : '500';
      if (isObj) {
        g.appendChild(
          el('text', { x: 14, y: ry + 12.5, 'font-size': '11.2', 'font-weight': fw, fill: fg }, r.label || '')
        );
        if (r.value !== undefined) {
          g.appendChild(
            el(
              'text',
              { x: w - 14, y: ry + 12.5, 'text-anchor': 'end', 'font-size': '11.2', 'font-weight': fw, fill: fg },
              String(r.value)
            )
          );
        }
      } else {
        g.appendChild(
          el('text', { x: 14, y: ry + 12.5, 'font-size': '11.2', 'font-weight': '500', fill: fg }, String(r))
        );
      }
    });

    if (o.footer) {
      g.appendChild(
        el(
          'text',
          {
            x: 14,
            y: h - 10,
            'font-size': '10',
            'font-weight': '600',
            fill: 'var(--muted)',
          },
          o.footer
        )
      );
    }

    return g;
  }

  /** Brief expanding arrival/error burst ring at (x, y) */
  function burst(layer, x, y, kind) {
    const { el } = EV.svg;
    if (!layer) return;
    const g = el('g', { class: `ev-fx ev-fx--${kind === 'fail' ? 'fail' : 'ok'}`, transform: `translate(${x} ${y})` });
    g.appendChild(el('circle', { class: 'ev-fx-ring', cx: 0, cy: 0, r: 9 }));
    layer.appendChild(g);
    setTimeout(() => g.remove(), 700);
  }

  /**
   * Isometric-aligned 2-segment elbow connector between two points [x1,y1] -> [x2,y2].
   * Strictly follows the 2:1 orthographic axes:
   *   u (+1): (+1, -0.5) [NE]
   *   v (+1): (+1, +0.5) [SE]
   */
  function isoEdge(fromPt, toPt, opts) {
    const o = opts || {};
    const a = Array.isArray(fromPt) ? { x: fromPt[0], y: fromPt[1] } : fromPt;
    const b = Array.isArray(toPt) ? { x: toPt[0], y: toPt[1] } : toPt;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    // Decompose (dx, dy) = du*(1, -0.5) + dv*(1, +0.5)
    const du = 0.5 * dx - dy;
    const dv = 0.5 * dx + dy;
    let pts = [[a.x, a.y], [b.x, b.y]];
    if (Math.abs(du) > 10 && Math.abs(dv) > 10 && o.bend !== 'direct') {
      const mid =
        o.bend === 'v'
          ? [a.x + dv, a.y + dv * 0.5]
          : [a.x + du, a.y - du * 0.5];
      pts = [[a.x, a.y], [Math.round(mid[0]), Math.round(mid[1])], [b.x, b.y]];
    }
    return edge(pts, o);
  }

  /**
   * Orthographic isometric connector between two EV.iso nodes (or 2D nodeCards).
   * Automatically picks matching face ports and routes strictly along the 2:1 grid axes!
   * - Same v (dv === 0): straight NE <-> SW line (exact -0.5 slope)
   * - Same u (du === 0): straight SE <-> NW line (exact +0.5 slope)
   * - Both du & dv != 0: crisp 2-segment grid-aligned elbow (`bend: 'u'` or `'v'`)
   */
  function connect(nodeA, nodeB, opts) {
    const o = opts || {};
    const ia = nodeA && nodeA._iso;
    const ib = nodeB && nodeB._iso;

    if (ia && ib && nodeA.ports && nodeB.ports) {
      const dx = ib.x - ia.x;
      const dy = ib.y - ia.y;
      const du = 0.5 * dx - dy;
      const dv = 0.5 * dx + dy;
      const eps = 6;

      // Collinear along u-axis (NE <-> SW)
      if (Math.abs(dv) <= eps) {
        const p1 = du >= 0 ? nodeA.ports.ne : nodeA.ports.sw;
        const p2 = du >= 0 ? nodeB.ports.sw : nodeB.ports.ne;
        return edge([p1, p2], o);
      }
      // Collinear along v-axis (SE <-> NW)
      if (Math.abs(du) <= eps) {
        const p1 = dv >= 0 ? nodeA.ports.se : nodeA.ports.nw;
        const p2 = dv >= 0 ? nodeB.ports.nw : nodeB.ports.se;
        return edge([p1, p2], o);
      }
      // L-shaped orthographic elbow along exact isometric grid lines!
      const bend = o.bend || 'u';
      if (bend === 'u') {
        const p1 = du >= 0 ? nodeA.ports.ne : nodeA.ports.sw;
        const p2 = dv >= 0 ? nodeB.ports.nw : nodeB.ports.se;
        const corner = [Math.round(ia.x + du), Math.round(ia.y - du * 0.5)];
        return edge([p1, corner, p2], o);
      }
      const p1 = dv >= 0 ? nodeA.ports.se : nodeA.ports.nw;
      const p2 = du >= 0 ? nodeB.ports.sw : nodeB.ports.ne;
      const corner = [Math.round(ia.x + dv), Math.round(ia.y + dv * 0.5)];
      return edge([p1, corner, p2], o);
    }

    // Fallback for 2D nodeCards
    if (nodeA && nodeB && nodeA.ports && nodeB.ports) {
      const dx = nodeB.ports.center[0] - nodeA.ports.center[0];
      const dy = nodeB.ports.center[1] - nodeA.ports.center[1];
      if (Math.abs(dx) >= Math.abs(dy)) {
        return edge([dx >= 0 ? nodeA.ports.right : nodeA.ports.left, dx >= 0 ? nodeB.ports.left : nodeB.ports.right], o);
      }
      return edge([dy >= 0 ? nodeA.ports.bottom : nodeA.ports.top, dy >= 0 ? nodeB.ports.top : nodeB.ports.bottom], o);
    }

    return edge([nodeA, nodeB], o);
  }

  EV.flow = {
    pill,
    gauge,
    edge,
    isoEdge,
    connect,
    stream,
    card,
    burst,
    pointsToPath,
  };
})();
