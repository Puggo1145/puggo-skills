/* ==========================================================================
   Block: diagrams.js  (shadcn-style editable primitive)
   Non-isometric LEGO bricks for explaining ANY code/system mechanism:
   - nodeCard: 2D tactile architecture / state-machine / AST / module box
   - sequence: lifelines + progressive message arrows + lock/wait bars
   - slots:    data structure / queue / cache / ring-buffer / stack strip
   - splitStage & codePanel: synchronized real-code + visual walkthrough
   Edit freely in your explanation workspace!
   ========================================================================== */
(function () {
  'use strict';

  const EV = (window.EV = window.EV || {});

  const CARD_TONES = {
    blue:   { head: 'var(--blue-tile)',   ink: 'var(--blue-ink)' },
    green:  { head: 'var(--green)',       ink: 'var(--green-ink)' },
    violet: { head: 'var(--violet)',      ink: 'var(--violet-ink)' },
    sand:   { head: 'var(--sand-tile)',   ink: 'var(--sand-ink)' },
    amber:  { head: 'var(--amber-tile)',  ink: 'var(--amber-ink)' },
    rose:   { head: 'var(--rose-tile)',   ink: 'var(--rose-ink)' },
    paper:  { head: 'var(--paper-2)',     ink: 'var(--ink)' },
  };

  /**
   * 2D tactile card node for architecture graphs, state machines, ASTs, or module boundaries.
   * Centered around (x, y) unless anchor:'top-left'.
   */
  function nodeCard(opts) {
    const { el, icon, measureText } = EV.svg;
    const o = opts || {};
    const items = o.items || [];
    const tone = CARD_TONES[o.tone || 'blue'] || CARD_TONES.blue;
    const titleSize = o.titleSize || 11.5;
    const subSize = o.subtitleSize || 9.8;
    const bodySize = o.bodySize || 10.4;
    const rowH = o.rowHeight || Math.round(bodySize * 1.85);
    const headerH = o.subtitle ? Math.round(titleSize + subSize + 21) : Math.round(titleSize + 19);
    const bodyH = items.length ? items.length * rowH + 12 : 0;
    const minW = Math.max(
      128,
      measureText(o.title || '', titleSize) + (o.icon ? 46 : 28),
      measureText(o.subtitle || '', subSize) + 28,
      ...items.map((it) => measureText(typeof it === 'string' ? it : `${it.k} ${it.v}`, bodySize) + 30)
    );
    const w = o.w || minW;
    const h = o.h || headerH + bodyH;
    const left = o.anchor === 'top-left' ? o.x || 0 : (o.x || 0) - w / 2;
    const top = o.anchor === 'top-left' ? o.y || 0 : (o.y || 0) - h / 2;

    const g = el('g', {
      class: `ev-ent ev-nodecard ${o.state ? `is-${o.state}` : ''}`,
      'data-id': o.id || '',
    });

    // Offset drop shadow
    g.appendChild(
      el('rect', { x: left + 2, y: top + 3, width: w, height: h, rx: 10, fill: 'var(--iso-pill-shadow)' })
    );
    // Card base
    g.appendChild(
      el('rect', {
        x: left,
        y: top,
        width: w,
        height: h,
        rx: 10,
        fill: bodyH ? 'var(--elevated)' : tone.head,
        stroke: 'var(--iso-ink)',
        'stroke-width': o.state === 'active' ? '2.2' : '1.6',
      })
    );
    // Header fill when body rows exist
    if (bodyH) {
      g.appendChild(
        el('path', {
          d: `M${left + 10},${top} H${left + w - 10} Q${left + w},${top} ${left + w},${top + 10} V${top + headerH} H${left} V${top + 10} Q${left},${top} ${left + 10},${top} Z`,
          fill: tone.head,
        })
      );
      g.appendChild(
        el('line', {
          x1: left,
          y1: top + headerH,
          x2: left + w,
          y2: top + headerH,
          stroke: 'var(--iso-ink)',
          'stroke-width': '1.2',
        })
      );
    }

    let textX = left + 12;
    const titleY = o.subtitle ? top + Math.round(titleSize + 8) : top + Math.round(headerH / 2 + titleSize * 0.35);
    if (o.icon) {
      g.appendChild(icon(o.icon, { x: left + 19, y: titleY - titleSize * 0.32, size: Math.max(13, titleSize + 2), color: tone.ink }));
      textX = left + 32;
    }
    g.appendChild(
      el(
        'text',
        { x: textX, y: titleY, 'font-size': titleSize, 'font-weight': '800', fill: tone.ink },
        o.title || ''
      )
    );
    if (o.subtitle) {
      g.appendChild(
        el(
          'text',
          { x: textX, y: titleY + Math.round(subSize + 5), 'font-size': subSize, 'font-weight': '600', fill: tone.ink, opacity: '0.78' },
          o.subtitle
        )
      );
    }

    // Optional body rows
    items.forEach((it, idx) => {
      const ry = top + headerH + Math.round(bodySize + 7) + idx * rowH;
      if (typeof it === 'object' && it !== null) {
        g.appendChild(
          el('text', { x: left + 12, y: ry, 'font-size': bodySize, 'font-weight': '600', fill: 'var(--muted)' }, it.k || '')
        );
        g.appendChild(
          el(
            'text',
            { x: left + w - 12, y: ry, 'text-anchor': 'end', 'font-size': bodySize, 'font-weight': '700', fill: 'var(--ink)' },
            String(it.v ?? '')
          )
        );
      } else {
        g.appendChild(
          el('text', { x: left + 12, y: ry, 'font-size': bodySize, 'font-weight': '600', fill: 'var(--ink-2)' }, String(it))
        );
      }
    });

    // Attach helpful anchor coordinates so wiring edges is effortless
    g.ports = {
      top: [left + w / 2, top],
      bottom: [left + w / 2, top + h],
      left: [left, top + h / 2],
      right: [left + w, top + h / 2],
      center: [left + w / 2, top + h / 2],
    };
    return g;
  }

  /**
   * Sequence / Concurrency Timeline Diagram in SVG.
   * Renders actor pills, dashed lifelines, optional wait/lock spans, and
   * progressive message arrows up to `activeCount` (with the newest highlighted).
   */
  function sequence(parent, opts) {
    const { el, measureText } = EV.svg;
    const o = opts || {};
    const actors = o.actors || [];
    const messages = o.messages || [];
    const spans = o.spans || [];
    const prefix = o.prefix || (EV.svg && EV.svg._activePrefix) || 'ev1';
    const colGap = o.colGap || 175;
    const rowGap = o.rowGap || 44;
    const startX = o.x || 0;
    const startY = o.y || 0;
    const activeCount = o.activeCount == null ? messages.length : o.activeCount;
    const totalH = Math.max(120, messages.length * rowGap + 52);

    const g = el('g', { class: 'ev-sequence' });
    const actorX = new Map();

    // Actor headers & vertical lifelines
    actors.forEach((a, idx) => {
      const id = typeof a === 'string' ? a : a.id;
      const label = typeof a === 'string' ? a : a.label || a.id;
      const tone = typeof a === 'object' && a.tone ? a.tone : 'paper';
      const iconName = typeof a === 'object' ? a.icon : null;
      const cx = startX + idx * colGap;
      actorX.set(id, cx);

      // Dashed lifeline
      g.appendChild(
        el('line', {
          x1: cx,
          y1: startY + 18,
          x2: cx,
          y2: startY + totalH,
          stroke: 'var(--line-tree)',
          'stroke-width': '1.4',
          'stroke-dasharray': '5 5',
        })
      );
      // Actor header pill
      g.appendChild(
        EV.flow.pill({ x: cx, y: startY, text: label, tone, icon: iconName, height: 26, fontSize: 11 })
      );
    });

    // Optional activation / lock / wait bars on lifelines
    const spanHandles = [];
    spans.forEach((sp) => {
      const cx = actorX.get(sp.actor);
      if (cx == null) return;
      const y1 = startY + 34 + sp.fromRow * rowGap;
      const y2 = startY + 34 + sp.toRow * rowGap;
      const fill =
        sp.tone === 'warn' || sp.tone === 'wait'
          ? 'var(--amber-tile)'
          : sp.tone === 'bad'
          ? 'var(--rose-tile)'
          : sp.tone === 'violet'
          ? 'var(--violet)'
          : 'var(--green)';
      const spGroup = el('g', { class: 'ev-ent ev-seq-span' });
      spGroup.appendChild(
        el('rect', {
          x: cx - 7,
          y: y1,
          width: 14,
          height: Math.max(18, y2 - y1),
          rx: 5,
          fill,
          stroke: 'var(--iso-ink)',
          'stroke-width': '1.3',
        })
      );
      if (sp.label) {
        spGroup.appendChild(
          EV.flow.pill({
            x: cx + 16,
            y: (y1 + y2) / 2,
            text: sp.label,
            tone: sp.tone === 'wait' ? 'amber' : sp.tone || 'amber',
            anchor: 'start',
            height: 20,
            fontSize: 9.8,
          })
        );
      }
      g.appendChild(spGroup);
      spanHandles.push({ el: spGroup, spec: sp });
    });

    // Message arrows (stored as live handles so setActiveCount(n) updates cleanly without rebuilding!)
    const rowHandles = [];
    messages.forEach((m, idx) => {
      const x1 = actorX.get(m.from);
      const x2 = actorX.get(m.to);
      if (x1 == null || x2 == null) return;
      const y = startY + 42 + idx * rowGap;
      const row = el('g', { class: 'ev-edge' });
      const isSelf = m.from === m.to;

      let lineEl = null;
      let bgRect = null;
      let textEl = null;

      if (isSelf) {
        lineEl = el('path', {
          d: `M${x1},${y - 8} H${x1 + 42} V${y + 10} H${x1 + 4}`,
          fill: 'none',
          'stroke-dasharray': m.dashed ? '5 4' : undefined,
        });
        row.appendChild(lineEl);
        textEl = el('text', { x: x1 + 48, y: y + 4, 'font-size': '10.5' }, m.label || '');
        row.appendChild(textEl);
      } else {
        const dir = x2 > x1 ? 1 : -1;
        const pad = 10;
        lineEl = el('line', {
          x1: x1 + dir * pad,
          y1: y,
          x2: x2 - dir * pad,
          y2: y,
          'stroke-dasharray': m.dashed ? '5 4' : undefined,
        });
        row.appendChild(lineEl);
        const mx = (x1 + x2) / 2;
        if (m.label) {
          const lw = measureText(m.label, 10.5) + 16;
          bgRect = el('rect', { x: mx - lw / 2, y: y - 19, width: lw, height: 17, rx: 8.5 });
          textEl = el('text', { x: mx, y: y - 7.5, 'text-anchor': 'middle', 'font-size': '10.5' }, m.label);
          row.append(bgRect, textEl);
        }
      }
      g.appendChild(row);
      rowHandles.push({ el: row, lineEl, bgRect, textEl, spec: m, idx });
    });

    function setActiveCount(count) {
      const active = count == null ? messages.length : count;
      spanHandles.forEach(({ el: spEl, spec }) => {
        const show = spec.atStep == null || active >= spec.atStep;
        spEl.classList.toggle('is-hidden', !show);
      });
      rowHandles.forEach(({ el: row, lineEl, bgRect, textEl, spec: m, idx }) => {
        const visible = idx < active;
        const isLatest = idx === active - 1;
        row.classList.toggle('is-hidden', !visible);
        row.classList.toggle('is-dim', visible && !isLatest);

        const marker =
          m.tone === 'bad'
            ? `${prefix}-arrow-red`
            : m.tone === 'good'
            ? `${prefix}-arrow-green`
            : isLatest
            ? `${prefix}-arrow-accent`
            : `${prefix}-arrow-ink`;
        const strokeColor =
          m.tone === 'bad'
            ? 'var(--status-bad)'
            : m.tone === 'good'
            ? 'var(--status-good)'
            : isLatest
            ? '#d0683a'
            : 'var(--iso-ink)';

        lineEl.setAttribute('stroke', strokeColor);
        lineEl.setAttribute('stroke-width', isLatest ? '2.3' : '1.7');
        lineEl.setAttribute('marker-end', `url(#${marker})`);
        if (bgRect) {
          bgRect.setAttribute('fill', isLatest ? 'var(--sand-tile)' : 'var(--stage-bg)');
          bgRect.setAttribute('stroke', isLatest ? 'var(--iso-ink)' : 'none');
          bgRect.setAttribute('stroke-width', isLatest ? '1.1' : '0');
        }
        if (textEl) {
          textEl.setAttribute('font-weight', isLatest ? '800' : '600');
          textEl.setAttribute('fill', isLatest ? 'var(--ink)' : 'var(--ink-2)');
        }
      });
    }

    setActiveCount(activeCount);
    g.setActiveCount = setActiveCount;
    g.rows = rowHandles;
    g.spans = spanHandles;

    if (parent) parent.appendChild(g);
    return g;
  }

  /**
   * Data Structure / Memory / Queue / Ring-Buffer / Cache Slot Strip in SVG.
   */
  function slots(parent, opts) {
    const { el } = EV.svg;
    const o = opts || {};
    const items = o.items || [];
    const x = o.x || 0;
    const y = o.y || 0;
    const cellW = o.cellW || 68;
    const cellH = o.cellH || 42;
    const vertical = o.orientation === 'vertical';

    const stateFill = {
      empty: 'var(--paper-2)',
      active: 'var(--green)',
      hit: 'var(--mint-tile)',
      miss: 'var(--rose-tile)',
      dirty: 'var(--amber-tile)',
      violet: 'var(--violet)',
      blue: 'var(--blue-tile)',
    };

    const g = el('g', { class: 'ev-ent ev-slots', 'data-id': o.id || '', transform: `translate(${x} ${y})` });
    if (o.title) {
      g.appendChild(
        el(
          'text',
          { x: 0, y: -12, 'font-size': '10.2', 'font-weight': '800', 'letter-spacing': '0.08em', fill: 'var(--muted)' },
          String(o.title).toUpperCase()
        )
      );
    }

    const totalW = vertical ? cellW : items.length * cellW;
    const totalH = vertical ? items.length * cellH : cellH;
    // Outer shadow
    g.appendChild(el('rect', { x: 2, y: 3, width: totalW, height: totalH, rx: 8, fill: 'var(--iso-pill-shadow)' }));
    g.appendChild(
      el('rect', {
        x: 0,
        y: 0,
        width: totalW,
        height: totalH,
        rx: 8,
        fill: 'var(--elevated)',
        stroke: 'var(--iso-ink)',
        'stroke-width': '1.6',
      })
    );

    items.forEach((it, idx) => {
      const obj = typeof it === 'object' && it !== null ? it : { value: it };
      const cx = vertical ? 0 : idx * cellW;
      const cy = vertical ? idx * cellH : 0;
      const fill = stateFill[obj.state] || 'var(--elevated)';

      g.appendChild(
        el('rect', {
          x: cx + 1,
          y: cy + 1,
          width: cellW - 2,
          height: cellH - 2,
          rx: 6,
          fill,
        })
      );
      if (idx > 0) {
        g.appendChild(
          vertical
            ? el('line', { x1: 0, y1: cy, x2: cellW, y2: cy, stroke: 'var(--iso-ink)', 'stroke-width': '1.2' })
            : el('line', { x1: cx, y1: 0, x2: cx, y2: cellH, stroke: 'var(--iso-ink)', 'stroke-width': '1.2' })
        );
      }
      if (obj.key !== undefined) {
        g.appendChild(
          el(
            'text',
            { x: cx + cellW / 2, y: cy + 14, 'text-anchor': 'middle', 'font-size': '9.2', 'font-weight': '700', fill: 'var(--muted)' },
            String(obj.key)
          )
        );
      }
      g.appendChild(
        el(
          'text',
          {
            x: cx + cellW / 2,
            y: cy + (obj.key !== undefined ? 31 : cellH / 2 + 4),
            'text-anchor': 'middle',
            'font-size': '11.2',
            'font-weight': '800',
            fill: obj.state === 'empty' ? 'var(--muted-2)' : 'var(--ink)',
          },
          String(obj.value ?? '·')
        )
      );

      // Optional pointer badge (e.g. "head", "tail", "PC")
      if (obj.pointer) {
        const px = vertical ? cellW + 14 : cx + cellW / 2;
        const py = vertical ? cy + cellH / 2 : cellH + 18;
        g.appendChild(
          EV.flow.pill({
            x: px,
            y: py,
            text: obj.pointer,
            tone: 'amber',
            anchor: vertical ? 'start' : 'center',
            height: 19,
            fontSize: 9.8,
          })
        );
      }
    });

    if (parent) parent.appendChild(g);
    return g;
  }

  /**
   * Split HTML stage into left + right panes (for pairing a live diagram with real code).
   */
  function splitStage(ctx, opts) {
    const o = opts || {};
    ctx.stage.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'ev-split';
    if (o.leftWidth) wrap.style.setProperty('--ev-split-left', o.leftWidth);

    const left = document.createElement('div');
    left.className = 'ev-split__pane';
    const right = document.createElement('div');
    right.className = 'ev-split__pane';
    right.setAttribute('data-interactive', 'true');

    wrap.append(left, right);
    ctx.stage.appendChild(wrap);
    return { wrap, left, right };
  }

  /**
   * Synchronized real-code walkthrough card with active-line highlight and inline runtime notes.
   */
  function codePanel(parent, opts) {
    const o = opts || {};
    const lines = o.lines || [];
    const hi = new Set(o.highlight || []);
    const notes = o.annotations || {};
    const startNo = o.startLine || 1;
    const dimOthers = o.dimOthers !== false && hi.size > 0;

    const box = document.createElement('div');
    box.className = 'ev-codebox';
    box.setAttribute('data-interactive', 'true');

    if (o.filename || o.badge) {
      const head = document.createElement('div');
      head.className = 'ev-codebox__head';
      head.innerHTML = `<span>${escapeText(o.filename || '')}</span>${o.badge ? `<span>${escapeText(o.badge)}</span>` : ''}`;
      box.appendChild(head);
    }

    const body = document.createElement('div');
    body.className = 'ev-codebox__body';
    let firstActive = null;

    lines.forEach((text, idx) => {
      const lineNo = startNo + idx;
      const isAct = hi.has(lineNo);
      const row = document.createElement('div');
      row.className = `ev-codeline ${isAct ? 'is-active' : dimOthers ? 'is-dim' : ''}`;

      const num = document.createElement('span');
      num.className = 'ev-codeline__no';
      num.textContent = String(lineNo);

      const code = document.createElement('span');
      code.className = 'ev-codeline__text';
      code.textContent = text;

      row.append(num, code);
      if (notes[lineNo]) {
        const note = document.createElement('span');
        note.className = 'ev-codeline__note';
        note.textContent = notes[lineNo];
        row.appendChild(note);
      }
      if (isAct && !firstActive) firstActive = row;
      body.appendChild(row);
    });

    box.appendChild(body);
    parent.innerHTML = '';
    parent.appendChild(box);
    if (firstActive && typeof firstActive.scrollIntoView === 'function') {
      firstActive.scrollIntoView({ block: 'nearest' });
    }
    return box;
  }

  function escapeText(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  EV.diag = {
    nodeCard,
    sequence,
    slots,
    splitStage,
    codePanel,
  };
})();
