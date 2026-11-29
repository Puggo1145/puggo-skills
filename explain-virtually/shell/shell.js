/* ==========================================================================
   explain-virtually — Interactive Shell Engine (Zero Dependencies)
   Handles layout, adaptive navigation, step routing, keyboard shortcuts,
   safe stage lifecycle & timer cleanup, pan/zoom, metrics, search, theme.
   ========================================================================== */
(function () {
  'use strict';

  const EV = (window.EV = window.EV || {});

  /* ---------- Minimal inline UI icons ---------- */
  const UI_ICONS = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    logo: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="8.5" y="14" width="7" height="7" rx="1.5"/><path d="M6.5 10v2.5a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5V10"/>',
    chevRight: '<path d="m9 18 6-6-6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>',
    doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    replay: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    fit: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3M8 11h6"/>',
    expand: '<path d="M15 3h6v6M21 3l-7 7M9 21H3v-6M3 21l7-7"/>',
    shrink: '<path d="M4 14h6v6M3 21l7-7M20 10h-6V4M21 3l-7 7"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7M19 12H5"/>',
    arrowRight: '<path d="M5 12h14m-7-7 7 7-7 7"/>',
    sparkles: '<path d="M11 3a1 1 0 0 1 2 0l1.1 5.5a2 2 0 0 0 1.4 1.4L21 11a1 1 0 0 1 0 2l-5.5 1.1a2 2 0 0 0-1.4 1.4L13 21a1 1 0 0 1-2 0l-1.1-5.5a2 2 0 0 0-1.4-1.4L3 13a1 1 0 0 1 0-2l5.5-1.1a2 2 0 0 0 1.4-1.4Z"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>',
    warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
    keyboard: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M8 13h8"/>',
    folder: '<path d="M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z"/>',
  };

  function iconSvg(name, size, stroke) {
    const s = size || 15;
    const sw = stroke || 2;
    return `<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${UI_ICONS[name] || ''}</svg>`;
  }

  function folderSvg(color) {
    const c = color || 'sand';
    return `<svg class="folder folder--${c}" width="17" height="14" viewBox="0 0 20 16" aria-hidden="true"><path d="M1.5 3.2A1.7 1.7 0 0 1 3.2 1.5h4.3l1.7 1.8h7.6a1.7 1.7 0 0 1 1.7 1.7v8.1a1.7 1.7 0 0 1-1.7 1.7H3.2a1.7 1.7 0 0 1-1.7-1.7Z"/></svg>`;
  }

  /* ---------- Localization ---------- */
  const STRINGS = {
    en: {
      outline: 'Outline',
      modules: 'Modules',
      stepsUnit: 'steps',
      modulesUnit: 'modules',
      searchPlaceholder: 'Search modules & steps…',
      searchEmpty: 'No matching steps found.',
      progress: 'Progress',
      inThisLesson: 'In this walkthrough',
      stepOf: (a, b) => `Step ${a} of ${b}`,
      stepSlash: (a, b) => `Step ${a} / ${b}`,
      moduleOf: (a, b) => `Module ${a} of ${b}`,
      replay: 'Replay',
      pause: 'Pause',
      resume: 'Resume',
      fit: 'Fit',
      back: 'Back',
      nextPrefix: 'Next: ',
      nextModulePrefix: 'Next module: ',
      doneBtn: 'Finished ✓',
      whatChanged: 'What changed',
      youllLearn: "You'll understand",
      hintStep: 'step',
      hintReplay: 'replay',
      hintPause: 'pause',
      toggleSidebar: 'Toggle sidebar ([)',
      toggleTheme: 'Toggle light / dark theme',
      fullscreen: 'Toggle fullscreen (F)',
    },
    zh: {
      outline: '步骤目录',
      modules: '模块导航',
      stepsUnit: '步',
      modulesUnit: '个模块',
      searchPlaceholder: '搜索模块与步骤…',
      searchEmpty: '未找到匹配的模块或步骤',
      progress: '阅读进度',
      inThisLesson: '本节步骤',
      stepOf: (a, b) => `第 ${a} / ${b} 步`,
      stepSlash: (a, b) => `STEP ${a} / ${b}`,
      moduleOf: (a, b) => `第 ${a} / ${b} 节`,
      replay: '重播',
      pause: '暂停',
      resume: '继续',
      fit: '复原',
      back: '上一步',
      nextPrefix: '下一步：',
      nextModulePrefix: '下一模块：',
      doneBtn: '已完成 ✓',
      whatChanged: '本步变化',
      youllLearn: '本节要点',
      hintStep: '切步',
      hintReplay: '重播',
      hintPause: '暂停',
      toggleSidebar: '收起/展开侧边栏 ([)',
      toggleTheme: '切换浅色 / 深色主题',
      fullscreen: '全屏查看图示 (F)',
    },
  };

  function detectLang(app) {
    if (app.lang === 'zh' || app.lang === 'en') return app.lang;
    const sample = `${app.title || ''} ${app.subtitle || ''}`;
    return /[\u4e00-\u9fff]/.test(sample) ? 'zh' : 'en';
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------- Normalize app config into flat modules + optional groups ---------- */
  function normalizeApp(raw) {
    const groups = [];
    const flatModules = [];

    if (Array.isArray(raw.groups) && raw.groups.length > 0) {
      raw.groups.forEach((g, gi) => {
        const mods = (g.modules || []).map((m, mi) => {
          const mod = Object.assign({}, m, {
            id: m.id || `m-${gi + 1}-${mi + 1}`,
            groupId: g.id || `g-${gi + 1}`,
            groupTitle: g.title || `Group ${gi + 1}`,
            groupIndex: gi,
            indexInGroup: mi,
            groupSize: (g.modules || []).length,
            globalIndex: flatModules.length,
          });
          flatModules.push(mod);
          return mod;
        });
        groups.push({
          id: g.id || `g-${gi + 1}`,
          title: g.title || `Group ${gi + 1}`,
          color: g.color || ['sand', 'violet', 'blue', 'green', 'orange', 'teal', 'rose'][gi % 7],
          modules: mods,
        });
      });
    } else {
      const list = Array.isArray(raw.modules) ? raw.modules : [];
      list.forEach((m, mi) => {
        flatModules.push(
          Object.assign({}, m, {
            id: m.id || `m-${mi + 1}`,
            groupId: null,
            groupTitle: null,
            groupIndex: 0,
            indexInGroup: mi,
            groupSize: list.length,
            globalIndex: mi,
          })
        );
      });
    }

    const navMode =
      groups.length > 0 ? 'grouped' : flatModules.length <= 1 ? 'single' : 'flat';

    return { raw, groups, modules: flatModules, navMode };
  }

  /* ---------- Stage Runtime Context (Safe Timers, rAF, Cleanup, Pan/Zoom) ---------- */
  function createStageContext(stageEl, canvasEl, tools) {
    const timers = new Set();
    const intervals = new Set();
    const rafLoops = new Set();
    const stepCleanups = [];
    const mountCleanups = [];
    let paused = false;
    let panZoomState = null;

    const ctx = {
      stage: canvasEl,
      stageCard: stageEl,
      get paused() {
        return paused;
      },
      setGrid(grid) {
        stageEl.setAttribute('data-grid', grid || 'none');
      },
      timer(fn, ms) {
        let remaining = ms;
        let lastStart = performance.now();
        let id = null;
        const entry = {
          cancel() {
            if (id !== null) clearTimeout(id);
            timers.delete(entry);
          },
          pause() {
            if (id !== null) {
              clearTimeout(id);
              id = null;
              remaining = Math.max(0, remaining - (performance.now() - lastStart));
            }
          },
          resume() {
            if (id === null && remaining >= 0) {
              lastStart = performance.now();
              id = setTimeout(fire, remaining);
            }
          },
        };
        function fire() {
          timers.delete(entry);
          id = null;
          fn();
        }
        timers.add(entry);
        if (!paused) {
          lastStart = performance.now();
          id = setTimeout(fire, remaining);
        }
        return entry;
      },
      interval(fn, ms) {
        let elapsed = 0;
        let lastTick = performance.now();
        let rafId = null;
        let active = true;
        function tick(now) {
          if (!active) return;
          if (!paused) {
            elapsed += now - lastTick;
            if (elapsed >= ms) {
              elapsed %= ms;
              fn();
            }
          }
          lastTick = now;
          rafId = requestAnimationFrame(tick);
        }
        const entry = {
          cancel() {
            active = false;
            if (rafId !== null) cancelAnimationFrame(rafId);
            intervals.delete(entry);
          },
        };
        intervals.add(entry);
        rafId = requestAnimationFrame(tick);
        return entry;
      },
      raf(fn) {
        let active = true;
        let last = performance.now();
        let elapsed = 0;
        let rafId = null;
        function frame(now) {
          if (!active) return;
          const dt = Math.min(80, Math.max(0, now - last));
          last = now;
          if (!paused) {
            elapsed += dt;
            const keep = fn(dt, elapsed);
            if (keep === false) {
              entry.cancel();
              return;
            }
          }
          rafId = requestAnimationFrame(frame);
        }
        const entry = {
          cancel() {
            active = false;
            if (rafId !== null) cancelAnimationFrame(rafId);
            rafLoops.delete(entry);
          },
        };
        rafLoops.add(entry);
        rafId = requestAnimationFrame(frame);
        return entry;
      },
      onCleanup(fn) {
        stepCleanups.push(fn);
      },
      onDestroy(fn) {
        mountCleanups.push(fn);
      },
      clearTimers() {
        timers.forEach((t) => t.cancel());
        intervals.forEach((i) => i.cancel());
        rafLoops.forEach((r) => r.cancel());
        while (stepCleanups.length) {
          const fn = stepCleanups.pop();
          try { fn(); } catch (_) {}
        }
      },
      setPaused(next) {
        paused = !!next;
        stageEl.classList.toggle('is-paused', paused);
        timers.forEach((t) => (paused ? t.pause() : t.resume()));
      },
      enablePanZoom(svgEl) {
        if (!svgEl) return;
        let baseBox = null;
        let curBox = null;
        let dragging = false;
        let startClient = null;
        let startBox = null;

        function readBox() {
          const vb = (svgEl.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
          if (vb.length === 4 && vb.every(Number.isFinite)) {
            return { x: vb[0], y: vb[1], w: vb[2], h: vb[3] };
          }
          return null;
        }
        function applyBox(b) {
          curBox = b;
          svgEl.setAttribute('viewBox', `${b.x.toFixed(2)} ${b.y.toFixed(2)} ${b.w.toFixed(2)} ${b.h.toFixed(2)}`);
          const zoomed = baseBox && (Math.abs(b.w - baseBox.w) > 2 || Math.abs(b.x - baseBox.x) > 2 || Math.abs(b.y - baseBox.y) > 2);
          tools.fitBtn.hidden = !zoomed;
          canvasEl.classList.toggle('is-zoomed', !!zoomed);
        }
        function captureBase() {
          const b = readBox();
          if (b) {
            baseBox = { ...b };
            curBox = { ...b };
            tools.fitBtn.hidden = true;
            canvasEl.classList.remove('is-zoomed');
          }
        }

        function onWheel(e) {
          if (e.target.closest('[data-interactive]')) return;
          if (!baseBox) captureBase();
          if (!curBox) return;
          e.preventDefault();
          const rect = svgEl.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const factor = e.deltaY > 0 ? 1.12 : 1 / 1.12;
          const nextW = Math.min(baseBox.w * 2.4, Math.max(baseBox.w * 0.35, curBox.w * factor));
          const ratio = nextW / curBox.w;
          const nextH = curBox.h * ratio;
          const mx = (e.clientX - rect.left) / rect.width;
          const my = (e.clientY - rect.top) / rect.height;
          applyBox({
            x: curBox.x + (curBox.w - nextW) * mx,
            y: curBox.y + (curBox.h - nextH) * my,
            w: nextW,
            h: nextH,
          });
        }

        function onDown(e) {
          if (e.button !== 0 || e.target.closest('[data-interactive], button, a, input')) return;
          if (!baseBox) captureBase();
          if (!curBox) return;
          dragging = true;
          startClient = { x: e.clientX, y: e.clientY };
          startBox = { ...curBox };
          canvasEl.classList.add('is-dragging');
        }
        function onMove(e) {
          if (!dragging || !startBox) return;
          const rect = svgEl.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const scaleX = startBox.w / rect.width;
          const scaleY = startBox.h / rect.height;
          const s = Math.max(scaleX, scaleY);
          applyBox({
            x: startBox.x - (e.clientX - startClient.x) * s,
            y: startBox.y - (e.clientY - startClient.y) * s,
            w: startBox.w,
            h: startBox.h,
          });
        }
        function onUp() {
          if (!dragging) return;
          dragging = false;
          canvasEl.classList.remove('is-dragging');
        }
        function onDblClick(e) {
          if (e.target.closest('[data-interactive]')) return;
          if (baseBox) applyBox({ ...baseBox });
        }

        canvasEl.classList.add('is-pannable');
        canvasEl.addEventListener('wheel', onWheel, { passive: false });
        canvasEl.addEventListener('pointerdown', onDown);
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        canvasEl.addEventListener('dblclick', onDblClick);

        panZoomState = {
          captureBase,
          fit() {
            if (baseBox) applyBox({ ...baseBox });
          },
          cleanup() {
            canvasEl.classList.remove('is-pannable', 'is-dragging', 'is-zoomed');
            canvasEl.removeEventListener('wheel', onWheel);
            canvasEl.removeEventListener('pointerdown', onDown);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            canvasEl.removeEventListener('dblclick', onDblClick);
            tools.fitBtn.hidden = true;
          },
        };
        mountCleanups.push(() => panZoomState && panZoomState.cleanup());
      },
      captureBaseView() {
        if (panZoomState) panZoomState.captureBase();
      },
      fit() {
        if (panZoomState) panZoomState.fit();
      },
      destroyAll() {
        ctx.clearTimers();
        while (mountCleanups.length) {
          const fn = mountCleanups.pop();
          try { fn(); } catch (_) {}
        }
        panZoomState = null;
      },
    };
    return ctx;
  }

  /* ---------- Main Shell Boot ---------- */
  function boot() {
    const raw = window.EXPLAIN_APP;
    if (!raw) return;

    const app = normalizeApp(raw);
    const lang = detectLang(raw);
    const t = STRINGS[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    if (raw.title) document.title = raw.title;

    // Theme restore
    const savedTheme = (() => {
      try { return localStorage.getItem('ev-theme'); } catch (_) { return null; }
    })();
    if (savedTheme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');

    // Progress state (in-memory + localStorage keyed by title)
    const storageKey = `ev-progress:${raw.id || raw.title || 'default'}`;
    const visited = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(saved)) saved.forEach((k) => visited.add(k));
    } catch (_) {}

    function saveVisited() {
      try { localStorage.setItem(storageKey, JSON.stringify([...visited])); } catch (_) {}
    }

    // Format title with highlight
    function renderBrandTitle() {
      const title = escHtml(raw.title || 'Explain Virtually');
      if (raw.highlight) {
        const hi = escHtml(raw.highlight);
        return title.replace(hi, `<mark>${hi}</mark>`);
      }
      const words = title.split(' ');
      if (words.length >= 2) {
        const last = words.pop();
        return `${words.join(' ')} <mark>${last}</mark>`;
      }
      return title;
    }

    // Build Root Shell DOM
    const root = document.getElementById('app') || document.body;
    root.innerHTML = `
      <div class="window" id="ev-window">
        <header class="topbar">
          <button class="icon-btn" id="ev-sidebar-btn" title="${escHtml(t.toggleSidebar)}" aria-label="${escHtml(t.toggleSidebar)}">${iconSvg('menu', 16)}</button>
          <a class="brand" href="#/">
            <span class="brand__logo">${iconSvg('logo', 15, 2.2)}</span>
            <span class="brand__name">${renderBrandTitle()}</span>
          </a>
          ${raw.badge ? `<span class="brand__badge">${escHtml(raw.badge)}</span>` : ''}
          <span class="topbar__spacer"></span>
          <button class="search-btn" id="ev-search-btn" type="button">
            ${iconSvg('search', 14)}
            <span class="search-btn__hint">${escHtml(t.searchPlaceholder)}</span>
            <kbd>⌘K</kbd>
          </button>
          <button class="icon-btn theme-btn" id="ev-theme-btn" title="${escHtml(t.toggleTheme)}" aria-label="${escHtml(t.toggleTheme)}">
            ${iconSvg(document.documentElement.getAttribute('data-theme') === 'dark' ? 'sun' : 'moon', 15)}
          </button>
        </header>

        <div class="body">
          <aside class="sidebar" id="ev-sidebar">
            <div class="tree-root">
              ${iconSvg('folder', 15)}
              <span>${escHtml(app.navMode === 'single' ? t.outline : t.modules)}</span>
              <span class="tree-root__meta" id="ev-nav-meta"></span>
            </div>
            <nav class="course" id="ev-nav"></nav>
            <section class="card progress" id="ev-progress"></section>
          </aside>

          <main class="sheet">
            <header class="lesson-head">
              <div class="crumb" id="ev-crumb"></div>
              <div class="lesson-head__row">
                <h1 class="title" id="ev-title"></h1>
                <div class="tags" id="ev-tags"></div>
              </div>
              <p class="subtitle" id="ev-subtitle"></p>
            </header>

            <section class="card stage" id="ev-stage" data-grid="none">
              <div class="stage__hud" id="ev-hud"></div>
              <div class="stage__tools">
                <button class="tool" id="ev-fit" hidden title="${escHtml(t.fit)} (0)">${iconSvg('fit', 14)}<span>${escHtml(t.fit)}</span></button>
                <button class="tool" id="ev-replay" title="${escHtml(t.replay)} (R)">${iconSvg('replay', 14)}<span>${escHtml(t.replay)}</span></button>
                <button class="tool" id="ev-pause" title="${escHtml(t.pause)} (Space)">${iconSvg('pause', 14)}<span>${escHtml(t.pause)}</span></button>
                <button class="tool" id="ev-expand" title="${escHtml(t.fullscreen)}">${iconSvg('expand', 14)}</button>
              </div>
              <div class="stage__canvas" id="ev-canvas"></div>
              <div class="stage__legend" id="ev-legend"></div>
            </section>

            <section class="card timeline" id="ev-timeline">
              <div class="timeline__head">
                <span class="eyebrow">${escHtml(t.inThisLesson)}</span>
                <span class="timeline__count" id="ev-timeline-count"></span>
              </div>
              <div class="timeline__track">
                <div class="timeline__rail"><span id="ev-timeline-fill" style="width:0%"></span></div>
                <ol class="timeline__steps" id="ev-timeline-steps"></ol>
              </div>
            </section>
          </main>

          <aside class="rail">
            <section class="card guide" id="ev-guide">
              <div class="guide__meta">
                <span class="eyebrow" id="ev-step-meta"></span>
                <span class="chapter" id="ev-phase" hidden></span>
              </div>
              <div class="guide__content" id="ev-guide-content"></div>
              <div class="guide__nav">
                <button class="btn-ghost" id="ev-back">${iconSvg('arrowLeft', 14, 2.2)}<span>${escHtml(t.back)}</span></button>
                <button class="btn-pop btn-next" id="ev-next">
                  <span class="btn-next__label" id="ev-next-label"></span>
                  ${iconSvg('arrowRight', 14, 2.2)}
                </button>
              </div>
              <div class="guide__hint">
                ${iconSvg('keyboard', 13)}
                <span><kbd>←</kbd> <kbd>→</kbd> ${escHtml(t.hintStep)} · <kbd>R</kbd> ${escHtml(t.hintReplay)} · <kbd>Space</kbd> ${escHtml(t.hintPause)}</span>
              </div>
            </section>
            <section class="card goals" id="ev-goals"></section>
          </aside>
        </div>

        <div class="sx" id="ev-search" hidden>
          <div class="sx__backdrop" id="ev-search-backdrop"></div>
          <div class="sx__dialog" role="dialog" aria-modal="true">
            <div class="sx__bar">
              ${iconSvg('search', 16)}
              <input class="sx__input" id="ev-search-input" type="text" placeholder="${escHtml(t.searchPlaceholder)}" autocomplete="off" />
              <span class="sx__esc">ESC</span>
            </div>
            <div class="sx__list" id="ev-search-list"></div>
          </div>
        </div>
      </div>
    `;

    const els = {
      win: document.getElementById('ev-window'),
      sidebarBtn: document.getElementById('ev-sidebar-btn'),
      themeBtn: document.getElementById('ev-theme-btn'),
      searchBtn: document.getElementById('ev-search-btn'),
      navMeta: document.getElementById('ev-nav-meta'),
      nav: document.getElementById('ev-nav'),
      progress: document.getElementById('ev-progress'),
      crumb: document.getElementById('ev-crumb'),
      title: document.getElementById('ev-title'),
      tags: document.getElementById('ev-tags'),
      subtitle: document.getElementById('ev-subtitle'),
      stage: document.getElementById('ev-stage'),
      hud: document.getElementById('ev-hud'),
      canvas: document.getElementById('ev-canvas'),
      legend: document.getElementById('ev-legend'),
      fitBtn: document.getElementById('ev-fit'),
      replayBtn: document.getElementById('ev-replay'),
      pauseBtn: document.getElementById('ev-pause'),
      expandBtn: document.getElementById('ev-expand'),
      timeline: document.getElementById('ev-timeline'),
      timelineTrack: document.querySelector('.timeline__track'),
      timelineCount: document.getElementById('ev-timeline-count'),
      timelineFill: document.getElementById('ev-timeline-fill'),
      timelineSteps: document.getElementById('ev-timeline-steps'),
      stepMeta: document.getElementById('ev-step-meta'),
      phase: document.getElementById('ev-phase'),
      guideContent: document.getElementById('ev-guide-content'),
      backBtn: document.getElementById('ev-back'),
      nextBtn: document.getElementById('ev-next'),
      nextLabel: document.getElementById('ev-next-label'),
      goals: document.getElementById('ev-goals'),
      searchModal: document.getElementById('ev-search'),
      searchBackdrop: document.getElementById('ev-search-backdrop'),
      searchInput: document.getElementById('ev-search-input'),
      searchList: document.getElementById('ev-search-list'),
    };

    const stageCtx = createStageContext(els.stage, els.canvas, { fitBtn: els.fitBtn });

    let curModIdx = 0;
    let curStepIdx = 0;
    let mountedModId = null;
    let mountedState = null;
    let lastMetricValues = new Map();
    const openGroups = new Set(app.groups.length ? [app.groups[0].id] : []);
    let progressOpen = false;

    function isModuleDone(mod) {
      const steps = mod.steps || [];
      return steps.length > 0 && visited.has(`${mod.id}:${steps.length - 1}`);
    }

    /* ---------- Sidebar Rendering ---------- */
    function renderSidebar() {
      const curMod = app.modules[curModIdx];
      if (!curMod) return;

      if (app.navMode === 'single') {
        const steps = curMod.steps || [];
        els.navMeta.textContent = `${steps.length} ${t.stepsUnit}`;
        els.nav.innerHTML = `<ul class="flat-list">${steps
          .map((s, si) => {
            const isCur = si === curStepIdx;
            const isDone = visited.has(`${curMod.id}:${si}`) && !isCur;
            return `<li class="lesson ${isCur ? 'is-current' : ''} ${isDone ? 'is-done' : ''}">
              <button type="button" data-jump-step="${si}">
                <span class="lesson__num">${si + 1}</span>
                <span class="lesson__title">${escHtml(s.label || s.title)}</span>
              </button>
            </li>`;
          })
          .join('')}</ul>`;
      } else if (app.navMode === 'flat') {
        els.navMeta.textContent = `${app.modules.length} ${t.modulesUnit}`;
        els.nav.innerHTML = `<ul class="flat-list">${app.modules
          .map((m, mi) => {
            const isCur = mi === curModIdx;
            const done = isModuleDone(m);
            const mark = done
              ? `<span class="lesson__mark lesson__mark--done">${iconSvg('checkCircle', 14)}</span>`
              : `<span class="lesson__mark">${iconSvg('doc', 14)}</span>`;
            return `<li class="lesson ${isCur ? 'is-current' : ''} ${done ? 'is-done' : ''}">
              <button type="button" data-jump-mod="${mi}">
                ${mark}
                <span class="lesson__title">${escHtml(m.title)}</span>
                <span class="lesson__meta">${(m.steps || []).length}</span>
              </button>
            </li>`;
          })
          .join('')}</ul>`;
      } else {
        els.navMeta.textContent = `${app.modules.length} ${t.modulesUnit}`;
        els.nav.innerHTML = app.groups
          .map((g) => {
            const isOpen = openGroups.has(g.id);
            const doneCount = g.modules.filter(isModuleDone).length;
            const items = g.modules
              .map((m) => {
                const isCur = m.globalIndex === curModIdx;
                const done = isModuleDone(m);
                const mark = done
                  ? `<span class="lesson__mark lesson__mark--done">${iconSvg('checkCircle', 14)}</span>`
                  : `<span class="lesson__mark">${iconSvg('doc', 14)}</span>`;
                return `<li class="lesson ${isCur ? 'is-current' : ''} ${done ? 'is-done' : ''}">
                  <button type="button" data-jump-mod="${m.globalIndex}">
                    ${mark}
                    <span class="lesson__title">${escHtml(m.title)}</span>
                  </button>
                </li>`;
              })
              .join('');
            return `<div class="mod ${isOpen ? 'is-open' : ''}">
              <button class="mod__head" type="button" data-toggle-group="${escHtml(g.id)}" aria-expanded="${isOpen}">
                <span class="mod__chev">${iconSvg('chevRight', 13, 2.2)}</span>
                ${folderSvg(g.color)}
                <span class="mod__title">${escHtml(g.title)}</span>
                <span class="mod__count">${doneCount}/${g.modules.length}</span>
              </button>
              <div class="mod__body"><div class="mod__clip"><ul class="mod__lessons">${items}</ul></div></div>
            </div>`;
          })
          .join('');
      }

      renderProgress();
    }

    function renderProgress() {
      let done = 0;
      let total = 0;
      let breakdownHtml = '';

      if (app.navMode === 'single') {
        const m = app.modules[0];
        total = (m && m.steps ? m.steps.length : 0);
        done = (m && m.steps ? m.steps.filter((_, i) => visited.has(`${m.id}:${i}`)).length : 0);
      } else {
        total = app.modules.length;
        done = app.modules.filter(isModuleDone).length;
        if (app.navMode === 'grouped') {
          breakdownHtml = `<ul class="progress__list">${app.groups
            .map((g) => {
              const gd = g.modules.filter(isModuleDone).length;
              const gt = g.modules.length;
              const cls = gd === gt && gt > 0 ? 'is-on' : gd > 0 ? 'is-part' : '';
              return `<li>
                <span class="check ${cls}">${iconSvg('check', 10, 3)}</span>
                <span>${escHtml(g.title.replace(/^\d+\.\s*/, ''))}</span>
                <span class="progress__count">${gd}/${gt}</span>
              </li>`;
            })
            .join('')}</ul>`;
        }
      }

      const pct = total ? Math.round((done / total) * 100) : 0;
      els.progress.classList.toggle('is-open', progressOpen);
      els.progress.innerHTML = `
        <button class="progress__head" type="button" id="ev-progress-toggle" aria-expanded="${progressOpen}">
          <span class="eyebrow">${escHtml(t.progress)}</span>
          <span class="progress__pct">${done} / ${total}</span>
          ${app.navMode === 'grouped' ? `<span class="progress__chev">${iconSvg('chevRight', 13, 2.2)}</span>` : ''}
        </button>
        <div class="bar"><span style="width:${pct}%"></span></div>
        ${breakdownHtml ? `<div class="progress__body"><div class="progress__clip">${breakdownHtml}</div></div>` : ''}
      `;
    }

    /* ---------- Metrics HUD ---------- */
    function renderMetrics(mod, step) {
      const metrics = step.metrics !== undefined ? step.metrics : mod.metrics || [];
      if (!metrics || !metrics.length) {
        els.hud.innerHTML = '';
        els.stage.classList.add('has-no-hud');
        lastMetricValues.clear();
        return;
      }
      els.stage.classList.remove('has-no-hud');

      const nextMap = new Map();
      els.hud.innerHTML = metrics
        .map((m, idx) => {
          const key = m.key || m.label || String(idx);
          const valStr = String(m.value ?? '—');
          const prev = lastMetricValues.get(key);
          const changed = prev !== undefined && prev !== valStr;
          nextMap.set(key, valStr);
          const lvl = m.level || 'none';
          return `<div class="chip ${changed ? 'is-changed' : ''}" data-level="${escHtml(lvl)}">
            <span class="chip__label">${escHtml(m.label || '')}</span>
            <span class="chip__value ${changed ? 'is-swap' : ''}">${escHtml(valStr)}</span>
          </div>`;
        })
        .join('');
      lastMetricValues = nextMap;
    }

    /* ---------- Legend ---------- */
    function renderLegend(mod, step) {
      const items = step.legend !== undefined ? step.legend : mod.legend || [];
      if (!items || !items.length) {
        els.legend.innerHTML = '';
        els.stage.classList.add('has-no-legend');
        return;
      }
      els.stage.classList.remove('has-no-legend');
      els.legend.innerHTML = items
        .map((it) => {
          const kind = it.kind || 'req';
          const style = it.color ? `style="background:${escHtml(it.color)}${it.shape === 'square' ? ';border-radius:3px' : ''}"` : '';
          const glyph = kind === 'fail' || kind === 'err' ? '×' : '';
          return `<span><i class="lg lg--${escHtml(kind)}" ${style}>${glyph}</i>${escHtml(it.label || '')}</span>`;
        })
        .join('');
    }

    /* ---------- Bottom Timeline ---------- */
    function renderTimeline(mod) {
      const steps = mod.steps || [];
      const n = Math.max(1, steps.length);
      if (els.timelineTrack) els.timelineTrack.style.setProperty('--n', n);
      els.timelineSteps.style.setProperty('--n', n);
      els.timelineCount.textContent = t.stepOf(curStepIdx + 1, n);
      const pct = n > 1 ? (curStepIdx / (n - 1)) * 100 : 100;
      els.timelineFill.style.width = `${pct}%`;

      els.timelineSteps.innerHTML = steps
        .map((s, si) => {
          const cls = si === curStepIdx ? 'is-current' : si < curStepIdx || visited.has(`${mod.id}:${si}`) ? 'is-done' : '';
          return `<li class="${cls}">
            <button type="button" data-jump-step="${si}" aria-current="${si === curStepIdx ? 'step' : 'false'}">
              <span class="timeline__dot">${si + 1}</span>
              <span class="timeline__label">${escHtml(s.label || `Step ${si + 1}`)}</span>
            </button>
          </li>`;
        })
        .join('');

      checkTimelineTight();
    }

    function checkTimelineTight() {
      const steps = els.timelineSteps.children.length;
      const w = els.timeline.clientWidth || 600;
      els.timeline.classList.toggle('is-tight', steps > 0 && w / steps < 64);
    }

    /* ---------- Right Guide Panel ---------- */
    function renderGuide(mod, step, slideDir) {
      const steps = mod.steps || [];
      els.stepMeta.textContent = t.stepSlash(curStepIdx + 1, steps.length);

      if (step.phase) {
        const text = typeof step.phase === 'string' ? step.phase : step.phase.text;
        const tone = typeof step.phase === 'string' ? step.phase.toLowerCase() : step.phase.tone || 'sand';
        els.phase.textContent = text;
        els.phase.className = `chapter chapter--${tone}`;
        els.phase.hidden = false;
      } else {
        els.phase.hidden = true;
      }

      // Build guide inner HTML
      const parts = [];
      parts.push(`<h2 class="guide__title">${escHtml(step.title || step.label || '')}</h2>`);

      if (step.body) {
        const bodyHtml = /^\s*</.test(step.body)
          ? step.body
          : step.body
              .trim()
              .split(/\n\s*\n/)
              .map((p) => `<p>${p.trim()}</p>`)
              .join('');
        parts.push(`<div class="guide__body">${bodyHtml}</div>`);
      }

      if (Array.isArray(step.takeaways) && step.takeaways.length) {
        parts.push(`<ul class="takeaways">${step.takeaways.map((x) => `<li>${x}</li>`).join('')}</ul>`);
      }

      if (step.code && Array.isArray(step.code.lines)) {
        const hiSet = new Set(step.code.highlight || []);
        const startNo = step.code.startLine || 1;
        const codeRows = step.code.lines
          .map((line, idx) => {
            const no = startNo + idx;
            return `<span class="guide__code-line ${hiSet.has(no) ? 'is-hi' : ''}">${escHtml(line)}</span>`;
          })
          .join('');
        parts.push(`<div class="guide__code">${
          step.code.filename ? `<div class="guide__code-head">${escHtml(step.code.filename)}</div>` : ''
        }<pre>${codeRows}</pre></div>`);
      }

      if (step.compare && Array.isArray(step.compare.rows)) {
        const heads = (step.compare.headers || []).map((h) => `<th>${escHtml(h)}</th>`).join('');
        const rows = step.compare.rows
          .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
          .join('');
        parts.push(`<table class="compare">${heads ? `<thead><tr>${heads}</tr></thead>` : ''}<tbody>${rows}</tbody></table>`);
      }

      if (step.callout) {
        const tone = step.callout.tone || 'insight';
        const iconName = tone === 'warn' ? 'warn' : tone === 'tip' ? 'bulb' : tone === 'next' ? 'arrowRight' : 'sparkles';
        parts.push(`<div class="callout callout--${escHtml(tone)}">
          <div class="callout__icon">${iconSvg(iconName, 15)}</div>
          <div>
            ${step.callout.title ? `<div class="callout__title">${escHtml(step.callout.title)}</div>` : ''}
            <p>${step.callout.text || ''}</p>
          </div>
        </div>`);
      }

      if (Array.isArray(step.changes) && step.changes.length) {
        const glyphMap = { add: '+', mod: '~', del: '−' };
        parts.push(`<div class="changes">
          <div class="eyebrow">${escHtml(t.whatChanged)}</div>
          <ul>${step.changes
            .map((c) => {
              const kind = c.type || 'add';
              return `<li class="chg chg--${escHtml(kind)}"><b>${glyphMap[kind] || '+'}</b><span>${c.text}</span></li>`;
            })
            .join('')}</ul>
        </div>`);
      }

      // Slide animation (only animate on step transitions so initial paint is instant)
      const content = els.guideContent;
      content.classList.remove('is-in');
      content.innerHTML = parts.join('');
      if (slideDir !== 0) {
        content.style.setProperty('--slide', slideDir > 0 ? '14px' : '-14px');
        void content.offsetWidth;
        content.classList.add('is-in');
      }
      content.scrollTop = 0;

      // Back / Next buttons
      els.backBtn.disabled = curStepIdx === 0 && curModIdx === 0;
      if (curStepIdx < steps.length - 1) {
        const nextStep = steps[curStepIdx + 1];
        els.nextLabel.textContent = `${t.nextPrefix}${nextStep.label || nextStep.title}`;
        els.nextBtn.disabled = false;
      } else if (curModIdx < app.modules.length - 1) {
        const nextMod = app.modules[curModIdx + 1];
        els.nextLabel.textContent = `${t.nextModulePrefix}${nextMod.title}`;
        els.nextBtn.disabled = false;
      } else {
        els.nextLabel.textContent = t.doneBtn;
        els.nextBtn.disabled = false;
      }

      // Goals card
      renderGoals(mod);
    }

    function renderGoals(mod) {
      const goals = mod.goals || [];
      if (!goals.length) {
        els.goals.innerHTML = '';
        return;
      }
      const totalSteps = Math.max(1, (mod.steps || []).length);
      els.goals.innerHTML = `
        <div class="eyebrow">${escHtml(t.youllLearn)}</div>
        <ul>${goals
          .map((g, gi) => {
            const text = typeof g === 'string' ? g : g.text;
            const threshold =
              typeof g === 'object' && typeof g.atStep === 'number'
                ? g.atStep - 1
                : Math.floor(((gi + 1) / goals.length) * (totalSteps - 1));
            const hit = curStepIdx >= threshold || visited.has(`${mod.id}:${threshold}`);
            return `<li class="${hit ? 'is-hit' : ''}">
              <span class="check ${hit ? 'is-on' : ''}">${iconSvg('check', 10, 3)}</span>
              <span>${escHtml(text)}</span>
            </li>`;
          })
          .join('')}</ul>
      `;
    }

    /* ---------- Module Header ---------- */
    function renderModuleHeader(mod) {
      const steps = mod.steps || [];
      if (mod.groupTitle) {
        els.crumb.innerHTML = `${escHtml(mod.groupTitle)} <span>/</span> ${escHtml(t.moduleOf(mod.indexInGroup + 1, mod.groupSize))}`;
      } else if (app.modules.length > 1) {
        els.crumb.textContent = t.moduleOf(mod.globalIndex + 1, app.modules.length);
      } else {
        els.crumb.textContent = `${steps.length} ${t.stepsUnit}`;
      }

      els.title.textContent = mod.title || raw.title || '';
      els.subtitle.textContent = mod.subtitle || '';
      els.subtitle.hidden = !mod.subtitle;

      const tags = mod.tags || [];
      els.tags.innerHTML = tags
        .map((tg) => {
          const label = typeof tg === 'string' ? tg : tg.label;
          const tone = typeof tg === 'object' && tg.tone ? `tag--${tg.tone}` : '';
          return `<span class="tag ${escHtml(tone)}">${escHtml(label)}</span>`;
        })
        .join('');
    }

    /* ---------- Stage Mount & Step Execution ---------- */
    function runScene(mod, step, isReplay) {
      const scene = mod.scene;
      if (!scene) {
        els.canvas.innerHTML = '';
        return;
      }

      if (mountedModId !== mod.id) {
        if (mountedModId !== null) {
          const prevMod = app.modules.find((m) => m.id === mountedModId);
          if (prevMod && prevMod.scene && typeof prevMod.scene.destroy === 'function') {
            try { prevMod.scene.destroy(stageCtx, mountedState); } catch (_) {}
          }
        }
        stageCtx.destroyAll();
        els.canvas.innerHTML = '';
        stageCtx.setGrid(scene.grid || 'none');
        mountedModId = mod.id;
        mountedState = typeof scene.mount === 'function' ? scene.mount(stageCtx, mod) : {};
        stageCtx.captureBaseView();
      } else {
        stageCtx.clearTimers();
        if (step.grid !== undefined) stageCtx.setGrid(step.grid);
      }

      // Reset pause visual state when stepping forward/replaying if paused
      if (stageCtx.paused && !isReplay) {
        setPaused(false);
      }

      if (isReplay && typeof scene.replay === 'function') {
        scene.replay(curStepIdx, step, stageCtx, mountedState);
      } else if (typeof scene.step === 'function') {
        scene.step(curStepIdx, step, stageCtx, mountedState);
      }
    }

    function setPaused(next) {
      stageCtx.setPaused(next);
      els.pauseBtn.classList.toggle('is-on', next);
      els.pauseBtn.innerHTML = `${iconSvg(next ? 'play' : 'pause', 14)}<span>${escHtml(next ? t.resume : t.pause)}</span>`;
      const mod = app.modules[curModIdx];
      if (mod && mod.scene && typeof mod.scene.pause === 'function') {
        try { mod.scene.pause(next, stageCtx, mountedState); } catch (_) {}
      }
    }

    /* ---------- Navigation Core ---------- */
    function goTo(modIdx, stepIdx, opts) {
      const options = opts || {};
      if (!app.modules.length) return;
      const nextModIdx = Math.max(0, Math.min(app.modules.length - 1, modIdx));
      const mod = app.modules[nextModIdx];
      const steps = mod.steps || [];
      const nextStepIdx = Math.max(0, Math.min(Math.max(0, steps.length - 1), stepIdx));

      const slideDir =
        options.slideDir !== undefined
          ? options.slideDir
          : nextModIdx !== curModIdx
          ? 0
          : nextStepIdx > curStepIdx
          ? 1
          : nextStepIdx < curStepIdx
          ? -1
          : 0;

      const modChanged = nextModIdx !== curModIdx || mountedModId !== mod.id;
      curModIdx = nextModIdx;
      curStepIdx = nextStepIdx;

      if (mod.groupId) openGroups.add(mod.groupId);
      visited.add(`${mod.id}:${curStepIdx}`);
      saveVisited();

      if (modChanged) {
        lastMetricValues.clear();
        renderModuleHeader(mod);
      }

      const step = steps[curStepIdx] || {};
      renderSidebar();
      renderMetrics(mod, step);
      renderLegend(mod, step);
      renderTimeline(mod);
      renderGuide(mod, step, slideDir);
      runScene(mod, step, false);

      // Update URL hash quietly
      const targetHash = `#/${encodeURIComponent(mod.id)}/${curStepIdx + 1}`;
      if (location.hash !== targetHash && !options.fromHash) {
        try { history.replaceState(null, '', targetHash); } catch (_) { location.hash = targetHash; }
      }
    }

    function next() {
      const mod = app.modules[curModIdx];
      const steps = (mod && mod.steps) || [];
      if (curStepIdx < steps.length - 1) {
        goTo(curModIdx, curStepIdx + 1, { slideDir: 1 });
      } else if (curModIdx < app.modules.length - 1) {
        goTo(curModIdx + 1, 0, { slideDir: 1 });
      }
    }

    function back() {
      if (curStepIdx > 0) {
        goTo(curModIdx, curStepIdx - 1, { slideDir: -1 });
      } else if (curModIdx > 0) {
        const prevMod = app.modules[curModIdx - 1];
        goTo(curModIdx - 1, Math.max(0, (prevMod.steps || []).length - 1), { slideDir: -1 });
      }
    }

    function replay() {
      const mod = app.modules[curModIdx];
      const step = mod && mod.steps && mod.steps[curStepIdx];
      if (!mod || !step) return;
      if (stageCtx.paused) setPaused(false);
      runScene(mod, step, true);
    }

    /* ---------- Search Modal (⌘K) ---------- */
    const searchIndex = [];
    app.modules.forEach((m, mi) => {
      (m.steps || []).forEach((s, si) => {
        searchIndex.push({
          modIdx: mi,
          stepIdx: si,
          modTitle: m.title,
          stepLabel: s.label || `Step ${si + 1}`,
          stepTitle: s.title || '',
          haystack: `${m.groupTitle || ''} ${m.title || ''} ${s.label || ''} ${s.title || ''} ${s.body || ''}`
            .replace(/<[^>]+>/g, ' ')
            .toLowerCase(),
        });
      });
    });

    let searchActive = 0;
    let searchMatches = [];

    function renderSearch(q) {
      const query = (q || '').trim().toLowerCase();
      searchMatches = query
        ? searchIndex.filter((it) => it.haystack.includes(query)).slice(0, 24)
        : searchIndex.slice(0, 24);
      searchActive = Math.min(searchActive, Math.max(0, searchMatches.length - 1));
      if (!searchMatches.length) {
        els.searchList.innerHTML = `<div class="sx__empty">${escHtml(t.searchEmpty)}</div>`;
        return;
      }
      els.searchList.innerHTML = searchMatches
        .map(
          (it, idx) => `<button class="sx__item ${idx === searchActive ? 'is-active' : ''}" type="button" data-sx-idx="${idx}">
            <span class="sx__title">${escHtml(it.stepTitle || it.stepLabel)}</span>
            <span class="sx__meta">${escHtml(it.modTitle)} · #${it.stepIdx + 1}</span>
          </button>`
        )
        .join('');
    }

    function openSearch() {
      els.searchModal.hidden = false;
      els.searchInput.value = '';
      searchActive = 0;
      renderSearch('');
      els.searchInput.focus();
    }
    function closeSearch() {
      els.searchModal.hidden = true;
    }

    /* ---------- Event Wiring ---------- */
    els.sidebarBtn.addEventListener('click', () => {
      if (window.innerWidth <= 1160) {
        els.win.classList.toggle('is-drawer-open');
      } else {
        els.win.classList.toggle('is-sidebar-collapsed');
      }
      setTimeout(checkTimelineTight, 260);
    });

    els.themeBtn.addEventListener('click', () => {
      const nextDark = document.documentElement.getAttribute('data-theme') !== 'dark';
      if (nextDark) document.documentElement.setAttribute('data-theme', 'dark');
      else document.documentElement.removeAttribute('data-theme');
      els.themeBtn.innerHTML = iconSvg(nextDark ? 'sun' : 'moon', 15);
      try { localStorage.setItem('ev-theme', nextDark ? 'dark' : 'light'); } catch (_) {}
    });

    els.nav.addEventListener('click', (e) => {
      const grpBtn = e.target.closest('[data-toggle-group]');
      if (grpBtn) {
        const gid = grpBtn.getAttribute('data-toggle-group');
        if (openGroups.has(gid)) openGroups.delete(gid);
        else openGroups.add(gid);
        renderSidebar();
        return;
      }
      const modBtn = e.target.closest('[data-jump-mod]');
      if (modBtn) {
        els.win.classList.remove('is-drawer-open');
        goTo(Number(modBtn.getAttribute('data-jump-mod')), 0);
        return;
      }
      const stepBtn = e.target.closest('[data-jump-step]');
      if (stepBtn) {
        els.win.classList.remove('is-drawer-open');
        goTo(curModIdx, Number(stepBtn.getAttribute('data-jump-step')));
      }
    });

    els.progress.addEventListener('click', (e) => {
      if (app.navMode === 'grouped' && e.target.closest('#ev-progress-toggle')) {
        progressOpen = !progressOpen;
        renderProgress();
      }
    });

    els.timelineSteps.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-jump-step]');
      if (btn) goTo(curModIdx, Number(btn.getAttribute('data-jump-step')));
    });

    els.backBtn.addEventListener('click', back);
    els.nextBtn.addEventListener('click', next);
    els.replayBtn.addEventListener('click', replay);
    els.pauseBtn.addEventListener('click', () => setPaused(!stageCtx.paused));
    els.fitBtn.addEventListener('click', () => stageCtx.fit());
    els.expandBtn.addEventListener('click', () => {
      const full = els.stage.classList.toggle('is-full');
      els.expandBtn.innerHTML = iconSvg(full ? 'shrink' : 'expand', 14);
    });

    els.searchBtn.addEventListener('click', openSearch);
    els.searchBackdrop.addEventListener('click', closeSearch);
    els.searchInput.addEventListener('input', () => {
      searchActive = 0;
      renderSearch(els.searchInput.value);
    });
    els.searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeSearch(); return; }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        searchActive = Math.min(searchMatches.length - 1, searchActive + 1);
        renderSearch(els.searchInput.value);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        searchActive = Math.max(0, searchActive - 1);
        renderSearch(els.searchInput.value);
      } else if (e.key === 'Enter' && searchMatches[searchActive]) {
        const hit = searchMatches[searchActive];
        closeSearch();
        goTo(hit.modIdx, hit.stepIdx);
      }
    });
    els.searchList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sx-idx]');
      if (!btn) return;
      const hit = searchMatches[Number(btn.getAttribute('data-sx-idx'))];
      if (hit) {
        closeSearch();
        goTo(hit.modIdx, hit.stepIdx);
      }
    });

    // Global Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (els.searchModal.hidden) openSearch();
        else closeSearch();
        return;
      }
      if (!els.searchModal.hidden) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

      if (e.key === 'ArrowRight' || e.key === 'l') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft' || e.key === 'h') { e.preventDefault(); back(); }
      else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); replay(); }
      else if (e.key === ' ') { e.preventDefault(); setPaused(!stageCtx.paused); }
      else if (e.key === '0') { e.preventDefault(); stageCtx.fit(); }
      else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        const full = els.stage.classList.toggle('is-full');
        els.expandBtn.innerHTML = iconSvg(full ? 'shrink' : 'expand', 14);
      } else if (e.key === 'Escape' && els.stage.classList.contains('is-full')) {
        els.stage.classList.remove('is-full');
        els.expandBtn.innerHTML = iconSvg('expand', 14);
      } else if (e.key === '[') {
        e.preventDefault();
        els.sidebarBtn.click();
      } else if (e.key === '/') {
        e.preventDefault();
        openSearch();
      } else if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        const mod = app.modules[curModIdx];
        if (mod && mod.steps && idx < mod.steps.length) goTo(curModIdx, idx);
      }
    });

    // Hash routing
    function parseHash() {
      const m = location.hash.match(/^#\/([^/]+)(?:\/(\d+))?/);
      if (!m) return null;
      const modId = decodeURIComponent(m[1]);
      const modIdx = app.modules.findIndex((x) => x.id === modId);
      if (modIdx < 0) return null;
      const stepIdx = m[2] ? Math.max(0, Number(m[2]) - 1) : 0;
      return { modIdx, stepIdx };
    }
    window.addEventListener('hashchange', () => {
      const parsed = parseHash();
      if (parsed) goTo(parsed.modIdx, parsed.stepIdx, { fromHash: true });
    });

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(checkTimelineTight).observe(els.timeline);
    }

    // Expose programmatic handle for debugging or interactive stage buttons
    EV.app = { goTo, next, back, replay, setPaused };

    // Initial route (instant paint with slideDir: 0)
    const initRoute = parseHash();
    if (initRoute) goTo(initRoute.modIdx, initRoute.stepIdx, { fromHash: true, slideDir: 0 });
    else goTo(0, 0, { fromHash: true, slideDir: 0 });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
