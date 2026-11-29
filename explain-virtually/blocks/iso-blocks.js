/* ==========================================================================
   Block: iso-blocks.js  (shadcn-style editable primitive)
   True 2:1 orthographic isometric blocks matching designed-to-scale craft:
   tile, cylinder, laptop, slab stack, and isometric parallelogram zone.
   Pass grid coords `{ u, v }` (recommended!) or `{ x, y }`.
   Every block exposes symmetric `.ports` and `._iso` for EV.flow.connect().
   Edit freely in your explanation workspace!
   ========================================================================== */
(function () {
  'use strict';

  const EV = (window.EV = window.EV || {});

  function getPrefix(opts) {
    return (opts && opts.prefix) || (EV.svg && EV.svg._activePrefix) || 'ev1';
  }

  /** Resolve `{ u, v }` grid coordinates OR explicit `{ x, y }` into `{ x, y, u, v }` */
  function resolvePos(o) {
    if (typeof o.u === 'number' || typeof o.v === 'number') {
      const u = Number(o.u) || 0;
      const v = Number(o.v) || 0;
      const pt = EV.svg.iso(u, v, o.step ? { step: o.step } : undefined);
      return { x: pt.x + (o.dx || 0), y: pt.y + (o.dy || 0), u, v };
    }
    return { x: o.x || 0, y: o.y || 0, u: null, v: null };
  }

  /** Rounded isometric diamond path centered at (cx, cy) with radii (rx, ry = rx/2) */
  function isoDiamondPath(cx, cy, rx, ry, cornerRatio) {
    const r = cornerRatio == null ? 0.16 : cornerRatio;
    const t = [cx, cy - ry];
    const ri = [cx + rx, cy];
    const b = [cx, cy + ry];
    const l = [cx - rx, cy];
    const lerp = (a, c, k) => [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k];

    const tL = lerp(t, l, r), tR = lerp(t, ri, r);
    const rT = lerp(ri, t, r), rB = lerp(ri, b, r);
    const bR = lerp(b, ri, r), bL = lerp(b, l, r);
    const lB = lerp(l, b, r), lT = lerp(l, t, r);

    return (
      `M${tL[0].toFixed(1)},${tL[1].toFixed(1)} ` +
      `Q${t[0]},${t[1]} ${tR[0].toFixed(1)},${tR[1].toFixed(1)} ` +
      `L${rT[0].toFixed(1)},${rT[1].toFixed(1)} ` +
      `Q${ri[0]},${ri[1]} ${rB[0].toFixed(1)},${rB[1].toFixed(1)} ` +
      `L${bR[0].toFixed(1)},${bR[1].toFixed(1)} ` +
      `Q${b[0]},${b[1]} ${bL[0].toFixed(1)},${bL[1].toFixed(1)} ` +
      `L${lB[0].toFixed(1)},${lB[1].toFixed(1)} ` +
      `Q${l[0]},${l[1]} ${lT[0].toFixed(1)},${lT[1].toFixed(1)} Z`
    );
  }

  /** Rounded extruded 3D isometric prism silhouette (top diamond at cy, depth d downward) */
  function isoExtrudedPath(cx, cy, rx, ry, d) {
    const r = 0.16;
    const t = [cx, cy - ry];
    const ri = [cx + rx, cy];
    const b = [cx, cy + ry];
    const l = [cx - rx, cy];
    const lerp = (a, c, k) => [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k];

    const tL = lerp(t, l, r), tR = lerp(t, ri, r);
    const rT = lerp(ri, t, r);
    const lT = lerp(l, t, r);

    const rr = [ri[0], ri[1] + d];
    const bb = [b[0], b[1] + d];
    const ll = [l[0], l[1] + d];
    const rBd = lerp(rr, bb, r);
    const bRd = lerp(bb, rr, r);
    const bLd = lerp(bb, ll, r);
    const lBd = lerp(ll, bb, r);
    const edgeDrop = Math.min(d * 0.45, ry * 0.28);

    return (
      `M${tL[0].toFixed(1)},${tL[1].toFixed(1)} ` +
      `Q${t[0]},${t[1]} ${tR[0].toFixed(1)},${tR[1].toFixed(1)} ` +
      `L${rT[0].toFixed(1)},${rT[1].toFixed(1)} ` +
      `Q${ri[0]},${ri[1]} ${ri[0]},${(ri[1] + edgeDrop).toFixed(1)} ` +
      `L${rr[0]},${(rr[1] - edgeDrop).toFixed(1)} ` +
      `Q${rr[0]},${rr[1]} ${rBd[0].toFixed(1)},${rBd[1].toFixed(1)} ` +
      `L${bRd[0].toFixed(1)},${bRd[1].toFixed(1)} ` +
      `Q${bb[0]},${bb[1]} ${bLd[0].toFixed(1)},${bLd[1].toFixed(1)} ` +
      `L${lBd[0].toFixed(1)},${lBd[1].toFixed(1)} ` +
      `Q${ll[0]},${ll[1]} ${ll[0]},${(ll[1] - edgeDrop).toFixed(1)} ` +
      `L${l[0]},${(l[1] + edgeDrop).toFixed(1)} ` +
      `Q${l[0]},${l[1]} ${lT[0].toFixed(1)},${lT[1].toFixed(1)} Z`
    );
  }

  /**
   * Sculpted 3D isometric service / component block (chunky ceramic-tile proportions).
   * Centered on ground plane (x, y) so all 4 isometric ports (ne/sw/se/nw) have exact +-0.5 slopes.
   */
  function tile(opts) {
    const { el, icon } = EV.svg;
    const o = opts || {};
    const p = getPrefix(o);
    const pos = resolvePos(o);
    const { x, y } = pos;
    const rx = o.rx || 56;
    const ry = o.ry || Math.round(rx / 2);
    const depth = o.depth || 38;
    const tone = o.tone || 'blue';
    const topY = y - depth / 2;

    const stateCls = o.status === 'bad' ? ' is-hot' : o.status === 'ok' ? ' is-ok-glow' : '';
    const g = el('g', { class: `ev-ent ev-ent--tile${stateCls}`, 'data-id': o.id || '' });
    const bodyPath = isoExtrudedPath(x, topY, rx, ry, depth);
    const topPath = isoDiamondPath(x, topY, rx, ry);

    // Warm ground drop shadow
    g.appendChild(
      el('path', {
        d: bodyPath,
        transform: 'translate(0 9)',
        fill: 'var(--iso-shadow)',
        opacity: '0.24',
        filter: `url(#${p}-blur-lg)`,
      })
    );
    // Side walls
    g.appendChild(el('path', { d: bodyPath, fill: `url(#${p}-g-${tone}-side)` }));
    // Subtle right-face shading clipped cleanly inside the rounded extruded corners
    const r = 0.16;
    const edgeDrop = Math.min(depth * 0.45, ry * 0.28);
    const rrX = x + rx, rrY = topY + depth;
    const bbX = x, bbY = topY + ry + depth;
    const rBdX = rrX + (bbX - rrX) * r, rBdY = rrY + (bbY - rrY) * r;
    const bRdX = bbX + (rrX - bbX) * r, bRdY = bbY + (rrY - bbY) * r;
    g.appendChild(
      el('path', {
        d:
          `M${x},${topY + ry} L${x + rx * (1 - r)},${topY + ry * r} ` +
          `Q${x + rx},${topY} ${x + rx},${(topY + edgeDrop).toFixed(1)} ` +
          `L${rrX},${(rrY - edgeDrop).toFixed(1)} ` +
          `Q${rrX},${rrY} ${rBdX.toFixed(1)},${rBdY.toFixed(1)} ` +
          `L${bRdX.toFixed(1)},${bRdY.toFixed(1)} ` +
          `Q${bbX},${bbY} ${x},${bbY - 4} Z`,
        fill: '#3a2a14',
        opacity: '0.06',
      })
    );
    // Top face
    g.appendChild(el('path', { d: topPath, fill: `url(#${p}-g-${tone}-top)` }));
    // Soft inner specular sheen on top face
    g.appendChild(
      el('path', {
        d: isoDiamondPath(x, topY - 1, rx * 0.84, ry * 0.72),
        fill: '#ffffff',
        opacity: '0.2',
        filter: `url(#${p}-blur-sm)`,
      })
    );
    // Crisp sculpted front bevel highlight (white specular + whisper warm shadow underneath)
    g.appendChild(
      el('path', {
        d: `M${x - rx + 4},${topY + 1.5} L${x - 6},${topY + ry - 1.5} Q${x},${topY + ry + 1.5} ${x + 6},${topY + ry - 1.5} L${x + rx - 4},${topY + 1.5}`,
        fill: 'none',
        stroke: '#ffffff',
        'stroke-opacity': '0.72',
        'stroke-width': '1.6',
        'stroke-linecap': 'round',
      })
    );
    g.appendChild(
      el('path', {
        d: `M${x - rx + 4},${topY + 3.5} L${x - 6},${topY + ry + 0.5} Q${x},${topY + ry + 3.5} ${x + 6},${topY + ry + 0.5} L${x + rx - 4},${topY + 3.5}`,
        fill: 'none',
        stroke: '#5a4123',
        'stroke-opacity': '0.08',
        'stroke-width': '2.2',
        'stroke-linecap': 'round',
      })
    );
    // Outer espresso ink outline only (no dark line slicing across the label!)
    g.appendChild(
      el('path', {
        d: bodyPath,
        fill: 'none',
        stroke: 'var(--iso-ink)',
        'stroke-width': '1.9',
        'stroke-linejoin': 'round',
      })
    );

    // Icon & 1-2 short label lines centered cleanly on the block
    const hasSub = !!o.subtitle;
    if (o.icon) {
      const iconY = o.title ? (hasSub ? topY - 9 : topY - 6) : topY + 2;
      g.appendChild(icon(o.icon, { x, y: iconY, size: o.iconSize || 18 }));
    }
    if (o.title) {
      const titleY = o.icon ? (hasSub ? topY + 13 : topY + 18) : topY + (hasSub ? 4 : 9);
      g.appendChild(
        el(
          'text',
          {
            x,
            y: titleY,
            'text-anchor': 'middle',
            'font-size': o.titleSize || 12.5,
            'font-weight': '800',
            fill: 'var(--iso-ink)',
          },
          o.title
        )
      );
    }
    if (hasSub) {
      const subY = o.icon ? topY + 27 : topY + 19;
      g.appendChild(
        el(
          'text',
          {
            x,
            y: subY,
            'text-anchor': 'middle',
            'font-size': 10,
            'font-weight': '600',
            fill: 'var(--ink-2)',
            opacity: '0.82',
          },
          o.subtitle
        )
      );
    }

    // Mathematically symmetric 2:1 orthographic face ports (with clean 8px visual breathing gap)
    const out = ry + depth / 2 + 8;
    g._iso = pos;
    g.ports = {
      center: [x, y],
      top: [x, topY - ry - 6],
      bottom: [x, y + ry + depth / 2 + 6],
      left: [x - rx - 6, y],
      right: [x + rx + 6, y],
      ne: [x + out, y - out * 0.5],
      sw: [x - out, y + out * 0.5],
      se: [x + out, y + out * 0.5],
      nw: [x - out, y - out * 0.5],
    };
    return g;
  }

  /**
   * 3D isometric database / storage / cache cylinder.
   */
  function cylinder(opts) {
    const { el, icon } = EV.svg;
    const o = opts || {};
    const p = getPrefix(o);
    const pos = resolvePos(o);
    const { x, y } = pos;
    const rx = o.rx || 41;
    const ry = o.ry || 20.5;
    const h = o.height || 44;
    const tone = o.tone || 'purple';
    const topY = y - h / 2;
    const botY = y + h / 2;

    const g = el('g', { class: 'ev-ent ev-ent--cylinder', 'data-id': o.id || '' });

    // Warm ground shadow
    g.appendChild(
      el('ellipse', {
        cx: x,
        cy: botY + 6,
        rx: rx + 3,
        ry: ry + 2,
        fill: 'var(--iso-shadow)',
        opacity: '0.22',
        filter: `url(#${p}-blur-md)`,
      })
    );
    // Body fill + specular cylinder sheen
    const sideD = `M${x - rx},${topY} V${botY} A${rx},${ry} 0 0 0 ${x + rx},${botY} V${topY} Z`;
    g.appendChild(el('path', { d: sideD, fill: `url(#${p}-g-${tone}-side)` }));
    g.appendChild(el('path', { d: sideD, fill: `url(#${p}-cyl-sheen)` }));
    // Top cap
    g.appendChild(el('ellipse', { cx: x, cy: topY, rx, ry, fill: `url(#${p}-g-${tone}-top)` }));
    // Rim specular highlight
    g.appendChild(
      el('path', {
        d: `M${x - rx + 3},${topY + 2} A${rx - 3},${ry - 2} 0 0 0 ${x + rx - 3},${topY + 2}`,
        fill: 'none',
        stroke: '#ffffff',
        'stroke-opacity': '0.68',
        'stroke-width': '1.4',
      })
    );
    // Crisp ink outlines
    g.appendChild(
      el('path', {
        d: `M${x - rx},${topY} V${botY} A${rx},${ry} 0 0 0 ${x + rx},${botY} V${topY}`,
        fill: 'none',
        stroke: 'var(--iso-ink)',
        'stroke-width': '1.9',
        'stroke-linejoin': 'round',
      })
    );
    g.appendChild(
      el('ellipse', {
        cx: x,
        cy: topY,
        rx,
        ry,
        fill: 'none',
        stroke: 'var(--iso-ink)',
        'stroke-width': '1.9',
      })
    );
    if (o.icon) {
      g.appendChild(icon(o.icon, { x, y: y + 8, size: 17 }));
    }
    if (o.label && EV.flow && EV.flow.pill) {
      const labelAnchor = o.labelSide === 'bottom' ? 'center' : 'start';
      const lx = o.labelSide === 'bottom' ? x : x + rx + 12;
      const ly = o.labelSide === 'bottom' ? botY + ry + 20 : y + 2;
      g.appendChild(
        EV.flow.pill({
          x: lx,
          y: ly,
          text: o.label,
          icon: o.labelIcon || 'database',
          anchor: labelAnchor,
        })
      );
    }

    const out = Math.round(rx + 12);
    g._iso = pos;
    g.ports = {
      center: [x, y],
      top: [x, topY - ry - 6],
      bottom: [x, botY + ry + 6],
      left: [x - rx - 6, y],
      right: [x + rx + 6, y],
      ne: [x + out, y - out * 0.5],
      sw: [x - out, y + out * 0.5],
      se: [x + out, y + out * 0.5],
      nw: [x - out, y - out * 0.5],
    };
    return g;
  }

  /**
   * 2:1 orthographic isometric client laptop on a sculpted warm slab.
   */
  function laptop(opts) {
    const { el } = EV.svg;
    const o = opts || {};
    const p = getPrefix(o);
    const pos = resolvePos(o);
    const { x, y } = pos;
    const s = o.scale || 1;

    const g = el('g', {
      class: 'ev-ent ev-ent--laptop',
      'data-id': o.id || '',
      transform: `translate(${x} ${y}) scale(${s})`,
    });

    // Sculpted base slab centered on (0, 0)
    const rx = 58, ry = 29, depth = 16;
    const topY = -depth / 2 + 6;
    const slabBody = isoExtrudedPath(0, topY, rx, ry, depth);
    const slabTop = isoDiamondPath(0, topY, rx, ry);
    g.appendChild(
      el('path', {
        d: slabBody,
        transform: 'translate(0 8)',
        fill: 'var(--iso-shadow)',
        opacity: '0.24',
        filter: `url(#${p}-blur-md)`,
      })
    );
    g.appendChild(el('path', { d: slabBody, fill: `url(#${p}-g-slab-side)` }));
    g.appendChild(el('path', { d: slabTop, fill: `url(#${p}-g-slab-top)` }));
    g.appendChild(
      el('path', {
        d: `M${-rx + 5},${topY + 1.5} L0,${topY + ry - 1} L${rx - 5},${topY + 1.5}`,
        fill: 'none',
        stroke: '#ffffff',
        'stroke-opacity': '0.68',
        'stroke-width': '1.4',
      })
    );
    g.appendChild(el('path', { d: slabBody, fill: 'none', stroke: 'var(--iso-ink)', 'stroke-width': '1.85' }));

    // Keyboard deck strictly aligned to 2:1 isometric axes (+2,-1) and (+2,+1)
    // Hinge line: (-26, -4) -> (+4, -19)  (dx=+30, dy=-15 -> exact -0.5 slope!)
    // Front edge: (+4, +11) -> (+34, -4)  (dx=+30, dy=-15 -> exact -0.5 slope!)
    g.appendChild(
      el('polygon', {
        points: '-26,-4 4,-19 34,-4 4,11',
        fill: 'var(--elevated)',
        stroke: 'var(--iso-ink)',
        'stroke-width': '1.6',
        'stroke-linejoin': 'round',
      })
    );
    // Subtle key rows parallel to hinge (-0.5 slope)
    for (let r = 0; r < 3; r++) {
      const ox = -14 + r * 6;
      const oy = -4 + r * 3;
      g.appendChild(
        el('line', {
          x1: ox,
          y1: oy,
          x2: ox + 20,
          y2: oy - 10,
          stroke: 'var(--muted-2)',
          'stroke-width': '1.4',
          'stroke-dasharray': '3.2 2.4',
        })
      );
    }
    // Trackpad
    g.appendChild(
      el('polygon', {
        points: '4,2 14,-3 20,0 10,5',
        fill: 'var(--line-soft)',
        stroke: 'var(--muted-2)',
        'stroke-width': '0.9',
      })
    );

    // Tilted upright screen strictly parallel to hinge (-0.5 slope)
    g.appendChild(
      el('polygon', {
        points: '-26,-5 4,-20 4,-54 -26,-39',
        fill: 'var(--iso-ink)',
        stroke: 'var(--iso-ink)',
        'stroke-width': '2',
        'stroke-linejoin': 'round',
      })
    );
    g.appendChild(
      el('polygon', {
        points: '-22,-8 1,-19.5 1,-49 -22,-37.5',
        fill: `url(#${p}-screen)`,
      })
    );
    // Tiny window controls & skeleton card on screen
    g.appendChild(el('circle', { cx: -18, cy: -36, r: 1.5, fill: '#e5534b' }));
    g.appendChild(el('circle', { cx: -13.5, cy: -38.2, r: 1.5, fill: '#e8a33a' }));
    g.appendChild(el('circle', { cx: -9, cy: -40.5, r: 1.5, fill: '#4caf50' }));
    g.appendChild(
      el('polygon', {
        points: '-20,-15 -2,-24 -2,-33 -20,-24',
        fill: '#ffffff',
        opacity: '0.72',
      })
    );

    if (o.label && EV.flow && EV.flow.pill) {
      g.appendChild(
        EV.flow.pill({
          x: 0,
          y: 54,
          text: o.label,
          icon: o.labelIcon || 'user',
        })
      );
    }

    const out = Math.round(54 * s);
    g._iso = pos;
    g.ports = {
      center: [x, y],
      top: [x, y - 54 * s],
      bottom: [x, y + 44 * s],
      left: [x - 62 * s, y],
      right: [x + 62 * s, y],
      ne: [x + out, y - out * 0.5],
      sw: [x - out, y + out * 0.5],
      se: [x + out, y + out * 0.5],
      nw: [x - out, y - out * 0.5],
    };
    return g;
  }

  /**
   * Row or stack of small 3D slabs aligned to the isometric axes (pages, queues, rollout logs).
   * Pass `{ u, v }` or `{ x, y }`, plus `count` + `activeIndices` OR `items: [{ label, state/tone }]`.
   * Set `axis: 'u'` (NE) or `axis: 'v'` (SE, default) for exact 2:1 alignment.
   */
  function stack(opts) {
    const { el } = EV.svg;
    const o = opts || {};
    const p = getPrefix(o);
    const pos = resolvePos(o);
    const { x, y } = pos;
    const items = Array.isArray(o.items) ? o.items : null;
    const count = items ? items.length : o.count || 6;
    const rx = o.rx || 18;
    const ry = o.ry || 9;
    const depth = o.depth || 10;
    const step = o.gap || 26;
    const dirY = o.axis === 'u' ? -step * 0.5 : step * 0.5;
    const dx = o.dx != null ? o.dx : step;
    const dy = o.dy != null ? o.dy : dirY;
    const tone = o.tone || 'purple';
    const activeTone = o.activeTone || 'green';
    const activeSet = new Set(o.activeIndices || []);
    const stateToneMap = { active: 'green', hit: 'green', dirty: 'orange', warn: 'yellow', bad: 'rose', empty: 'slab' };

    // Center the row nicely around (x, y) unless anchored at start
    const startX = o.anchor === 'start' ? x : x - ((count - 1) * dx) / 2;
    const startY = o.anchor === 'start' ? y : y - ((count - 1) * dy) / 2;

    const g = el('g', { class: 'ev-ent ev-ent--stack', 'data-id': o.id || '' });
    for (let i = 0; i < count; i++) {
      const item = items ? (typeof items[i] === 'object' ? items[i] : { label: String(items[i]) }) : null;
      const cx = startX + i * dx;
      const cy = startY + i * dy;
      const t = (item && (item.tone || stateToneMap[item.state])) || (activeSet.has(i) ? activeTone : tone);
      const slab = el('g', { class: 'ev-slab', 'data-index': i });
      const body = isoExtrudedPath(cx, cy - depth / 2, rx, ry, depth);
      const top = isoDiamondPath(cx, cy - depth / 2, rx, ry);
      slab.appendChild(el('path', { d: body, fill: `url(#${p}-g-${t}-side)` }));
      slab.appendChild(el('path', { d: top, fill: `url(#${p}-g-${t}-top)` }));
      slab.appendChild(
        el('path', {
          d: body,
          fill: 'none',
          stroke: 'var(--iso-ink)',
          'stroke-width': '1.45',
          'stroke-linejoin': 'round',
        })
      );
      if (item && item.label) {
        slab.appendChild(
          el(
            'text',
            { x: cx, y: cy - depth / 2 + 3.2, 'text-anchor': 'middle', 'font-size': '8.8', 'font-weight': '800', fill: 'var(--iso-ink)' },
            item.label
          )
        );
      }
      g.appendChild(slab);
    }
    if (o.label && EV.flow && EV.flow.pill) {
      g.appendChild(
        EV.flow.pill({
          x: startX + ((count - 1) * dx) / 2,
          y: Math.min(startY, startY + (count - 1) * dy) - 28,
          text: o.label,
          icon: o.labelIcon,
        })
      );
    }

    g._iso = pos;
    return g;
  }

  /**
   * True 2:1 orthographic isometric dashed boundary zone.
   * Recommended: pass grid bounds `{ u1, v1, u2, v2, pad = 0.45, label }` so the dashed
   * parallelogram hugs any rectangular cluster of (u, v) nodes without slicing through them!
   * Also supports legacy `{ x, y, rx, ry }`.
   */
  function zone(opts) {
    const { el } = EV.svg;
    const o = opts || {};
    const g = el('g', { class: 'ev-zone', 'data-id': o.id || '' });

    let d;
    let labelX = o.x || 0;
    let labelY = (o.y || 0) + (o.ry || 55) + 16;

    if (typeof o.u1 === 'number' && typeof o.u2 === 'number') {
      const pad = o.pad == null ? 0.46 : o.pad;
      const uMin = Math.min(o.u1, o.u2) - pad;
      const uMax = Math.max(o.u1, o.u2) + pad;
      const vMin = Math.min(o.v1 || 0, o.v2 || 0) - pad;
      const vMax = Math.max(o.v1 || 0, o.v2 || 0) + pad;
      const stepOpts = o.step ? { step: o.step } : undefined;

      // 4 exact isometric parallelogram corners
      const pTop = EV.svg.iso(uMax, vMin, stepOpts);   // north-most
      const pRight = EV.svg.iso(uMax, vMax, stepOpts); // east-most
      const pBot = EV.svg.iso(uMin, vMax, stepOpts);   // south-most
      const pLeft = EV.svg.iso(uMin, vMin, stepOpts);  // west-most

      const pts = [pTop, pRight, pBot, pLeft];
      const r = 0.08;
      const lerp = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
      const segs = pts.map((curr, idx) => {
        const prev = pts[(idx + 3) % 4];
        const next = pts[(idx + 1) % 4];
        const s = lerp(curr, prev, r);
        const e = lerp(curr, next, r);
        return `${idx === 0 ? 'M' : 'L'}${s.x.toFixed(1)},${s.y.toFixed(1)} Q${curr.x.toFixed(1)},${curr.y.toFixed(1)} ${e.x.toFixed(1)},${e.y.toFixed(1)}`;
      });
      d = segs.join(' ') + ' Z';
      labelX = pBot.x;
      labelY = pBot.y + 18;
    } else {
      const x = o.x || 0;
      const y = o.y || 0;
      const rx = o.rx || 110;
      const ry = o.ry || 55;
      d = isoDiamondPath(x, y, rx, ry, 0.08);
      labelX = x;
      labelY = y + ry + 16;
    }

    g.appendChild(
      el('path', {
        d,
        fill: o.fill || 'var(--paper-2)',
        'fill-opacity': o.fillOpacity == null ? '0.42' : o.fillOpacity,
        stroke: 'var(--muted-2)',
        'stroke-width': '1.45',
        'stroke-dasharray': '5.5 4.5',
      })
    );
    if (o.label) {
      g.appendChild(
        el(
          'text',
          {
            x: labelX,
            y: labelY,
            'text-anchor': 'middle',
            'font-size': '10',
            'font-weight': '800',
            'letter-spacing': '0.1em',
            fill: 'var(--muted)',
          },
          String(o.label).toUpperCase()
        )
      );
    }
    return g;
  }

  EV.iso = {
    diamondPath: isoDiamondPath,
    extrudedPath: isoExtrudedPath,
    tile,
    cylinder,
    laptop,
    stack,
    zone,
  };
})();
