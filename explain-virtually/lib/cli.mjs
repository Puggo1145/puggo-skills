import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const SKILL_ROOT = path.resolve(__dirname, '..');
export const SHELL_DIR = path.join(SKILL_ROOT, 'shell');
export const BLOCKS_DIR = path.join(SKILL_ROOT, 'blocks');
export const EXAMPLES_DIR = path.join(SKILL_ROOT, 'examples');
export const DEFAULT_EXPLANATIONS_DIR = path.join(SKILL_ROOT, '.local', 'explanations');

export const BLOCK_CATALOG = [
  {
    name: 'svg-core',
    file: 'svg-core.js',
    order: 1,
    summary: 'SVG factory, warm pastel gradients & shadows, 30 inline icons, iso(col,row), fitViewBox & camera focus.',
  },
  {
    name: 'iso-blocks',
    file: 'iso-blocks.js',
    order: 2,
    summary: '3D isometric blocks: tile, cylinder, laptop, slab stack, dashed floor zone — all with .ports anchors.',
  },
  {
    name: 'flow-motion',
    file: 'flow-motion.js',
    order: 3,
    summary: 'Edges/arrows with pill labels, pause-safe rAF packet streams, tactile pills, load gauges, stage cards, FX bursts.',
  },
  {
    name: 'diagrams',
    file: 'diagrams.js',
    order: 4,
    summary: 'Non-isometric blocks: 2D nodeCard, sequence/concurrency timelines, memory/queue slots, splitStage + codePanel.',
  },
];

export function sanitizeSlug(input) {
  const cleaned = String(input || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!cleaned) {
    throw new Error('Provide a non-empty slug (e.g. "auth-flow" or "scheduler-loop").');
  }
  return cleaned;
}

export function resolveWorkspaceDir(target, baseDir = DEFAULT_EXPLANATIONS_DIR) {
  if (!target) {
    throw new Error('Missing workspace slug or directory path.');
  }
  if (target.includes('/') || target.includes('\\') || target === '.' || target.startsWith('..')) {
    return path.resolve(target);
  }
  return path.join(baseDir, sanitizeSlug(target));
}

export function resolveBlockNames(names) {
  const available = new Map(BLOCK_CATALOG.map((b) => [b.name, b]));
  if (!names || !names.length || (names.length === 1 && names[0] === 'all')) {
    return BLOCK_CATALOG.map((b) => b.name);
  }
  const resolved = new Set();
  for (const raw of names) {
    const key = String(raw).replace(/\.js$/, '').trim();
    if (!available.has(key)) {
      throw new Error(
        `Unknown block "${raw}". Available blocks: ${BLOCK_CATALOG.map((b) => b.name).join(', ')}`
      );
    }
    resolved.add(key);
  }
  // svg-core is required by the other SVG blocks
  if (resolved.size > 0 && !resolved.has('svg-core')) {
    resolved.add('svg-core');
  }
  return BLOCK_CATALOG.filter((b) => resolved.has(b.name)).map((b) => b.name);
}

function starterExplainJs({ slug, title, lang }) {
  const isZh = lang === 'zh';
  const safeTitle = title || slug.replace(/[-_]+/g, ' ');
  return `// Interactive visual explanation for: ${safeTitle}
// Edit freely! You also own every helper inside ./blocks/ (shadcn/ui style) —
// tweak them or write raw SVG/HTML directly in scene.mount / scene.step.

window.EXPLAIN_APP = {
  id: ${JSON.stringify(slug)},
  title: ${JSON.stringify(safeTitle)},
  subtitle: ${JSON.stringify(isZh ? '一步步拆解核心运作机制' : 'Step-by-step interactive walkthrough')},
  lang: ${JSON.stringify(lang || 'en')},

  // Simple topic -> use \`modules: [ ... ]\` (1 module auto-shows a clean Step Outline).
  // Complex topic -> use \`groups: [{ id, title, color, modules: [...] }]\`.
  modules: [
    {
      id: 'overview',
      title: ${JSON.stringify(safeTitle)},
      subtitle: ${JSON.stringify(isZh ? '从入口到结果，逐跳观察关键状态变化。' : 'Follow the mechanism step by step from trigger to result.')},
      tags: [
        { label: ${JSON.stringify(isZh ? '3 步' : '3 steps')}, tone: 'violet' },
        { label: ${JSON.stringify(isZh ? '核心流程' : 'Core Flow')}, tone: 'mint' },
      ],
      legend: [
        { kind: 'req', label: ${JSON.stringify(isZh ? '请求 / 调用' : 'request')} },
        { kind: 'res', label: ${JSON.stringify(isZh ? '返回 / 响应' : 'response')} },
      ],
      goals: [
        { text: ${JSON.stringify(isZh ? '核心组件各自的职责边界' : 'What each component owns')}, atStep: 2 },
        { text: ${JSON.stringify(isZh ? '数据与状态如何一步步流转' : 'How state changes across steps')}, atStep: 3 },
      ],
      steps: [
        {
          id: 'trigger',
          label: ${JSON.stringify(isZh ? '触发入口' : 'Trigger')},
          phase: { text: ${JSON.stringify(isZh ? '起点' : 'Overview')}, tone: 'sand' },
          title: ${JSON.stringify(isZh ? '请求从客户端发起' : 'A request enters the system')},
          body: ${JSON.stringify(
            isZh
              ? '<p>在这里用 1–2 段简洁的话讲清问题起点，并用 <span class="term">高亮词</span> 标出核心概念。</p>'
              : '<p>Start with 1–2 crisp paragraphs explaining the starting state, highlighting key <span class="term">terms</span> and <code>symbols</code>.</p>'
          )},
          callout: {
            tone: 'insight',
            title: ${JSON.stringify(isZh ? '核心直觉' : 'Key idea')},
            text: ${JSON.stringify(isZh ? '每一步只引入 1–2 个新元素，让视线保持稳定。' : 'Introduce 1–2 new elements per step so spatial context never jumps.')},
          },
          metrics: [
            { key: 'status', label: ${JSON.stringify(isZh ? '当前状态' : 'State')}, value: 'idle', level: 'none' },
          ],
        },
        {
          id: 'process',
          label: ${JSON.stringify(isZh ? '核心处理' : 'Process')},
          phase: { text: ${JSON.stringify(isZh ? '机制' : 'Flow')}, tone: 'blue' },
          title: ${JSON.stringify(isZh ? '服务接收并转发处理' : 'The service processes the work')},
          body: ${JSON.stringify(
            isZh
              ? '<p>展示核心组件如何协作，并用动画粒子体现数据流向。</p>'
              : '<p>Reveal the next component and animate traffic flowing along the active edge.</p>'
          )},
          changes: [
            { type: 'add', text: ${JSON.stringify(isZh ? '新增 Service 节点与调用链路' : 'Added Service node and active link')} },
          ],
          metrics: [
            { key: 'status', label: ${JSON.stringify(isZh ? '当前状态' : 'State')}, value: 'active', level: 'good' },
          ],
        },
        {
          id: 'recap',
          label: ${JSON.stringify(isZh ? '总结' : 'Recap')},
          phase: { text: ${JSON.stringify(isZh ? '回顾' : 'Recap')}, tone: 'ink' },
          title: ${JSON.stringify(isZh ? '完整链路一目了然' : 'The full path at a glance')},
          takeaways: [
            ${JSON.stringify(isZh ? '<b>结构清晰：</b>保持节点位置固定，逐步点亮链路。' : '<b>Progressive disclosure:</b> keep anchors stable and reveal one mechanism at a time.')},
            ${JSON.stringify(isZh ? '<b>可自由定制：</b>随时修改 <code>blocks/</code> 或直接写原生 SVG/HTML。' : '<b>Full ownership:</b> edit <code>blocks/</code> or drop in custom SVG/HTML anytime.')},
          ],
          metrics: [
            { key: 'status', label: ${JSON.stringify(isZh ? '当前状态' : 'State')}, value: 'done', level: 'good' },
          ],
        },
      ],
      scene: {
        grid: 'iso',
        mount(ctx) {
          const { svg, layers } = EV.svg.createStage(ctx);
          // Always place isometric nodes on integer (u, v) grid coordinates and wire with EV.flow.connect()!
          const client = EV.iso.laptop({ id: 'client', u: 0, v: 0, label: 'Client' });
          const service = EV.iso.tile({ id: 'service', u: 1, v: 0, tone: 'blue', icon: 'server', title: 'Service' });
          const store = EV.iso.cylinder({ id: 'store', u: 2, v: 0, tone: 'purple', icon: 'database', label: 'Store' });
          const edge1 = EV.flow.connect(client, service, { arrow: 'both', label: 'request', labelDy: 24 });
          const edge2 = EV.flow.connect(service, store, { arrow: 'both', label: 'query', labelDy: 24 });

          layers.links.append(edge1.g, edge2.g);
          layers.ents.append(client, service, store);
          EV.svg.fitViewBox(svg, 64);
          return { svg, layers, client, service, store, edge1, edge2 };
        },
        step(i, _step, ctx, s) {
          EV.svg.setVisible(s.service, i >= 1);
          EV.svg.setVisible(s.edge1.g, i >= 1);
          EV.svg.setVisible(s.store, i >= 2);
          EV.svg.setVisible(s.edge2.g, i >= 2);

          if (i >= 1) {
            EV.flow.stream(ctx, s.layers.packets, s.edge1.path, { kind: 'req', count: 2, duration: 2000 });
            EV.flow.stream(ctx, s.layers.packets, s.edge1.path, { kind: 'res', count: 1, duration: 2000, reverse: true });
          }
          if (i >= 2) {
            EV.flow.stream(ctx, s.layers.packets, s.edge2.path, { kind: 'req', count: 1, duration: 1800 });
          }
        },
      },
    },
  ],
};
`;
}

export function initWorkspace({ slug, title, lang, dir, blocks, force = false, baseDir = DEFAULT_EXPLANATIONS_DIR }) {
  const safeSlug = sanitizeSlug(slug);
  const workspaceDir = dir ? path.resolve(dir) : path.join(baseDir, safeSlug);

  if (existsSync(path.join(workspaceDir, 'explain.js')) && !force) {
    throw new Error(`Workspace already exists at ${workspaceDir}. Pass --force to overwrite or edit explain.js directly.`);
  }

  const blocksTargetDir = path.join(workspaceDir, 'blocks');
  mkdirSync(blocksTargetDir, { recursive: true });

  const blockNames = resolveBlockNames(blocks);
  for (const name of blockNames) {
    const meta = BLOCK_CATALOG.find((b) => b.name === name);
    copyFileSync(path.join(BLOCKS_DIR, meta.file), path.join(blocksTargetDir, meta.file));
  }

  const detectedLang = lang || (/[\u4e00-\u9fff]/.test(title || '') ? 'zh' : 'en');
  writeFileSync(path.join(workspaceDir, 'explain.js'), starterExplainJs({ slug: safeSlug, title, lang: detectedLang }));
  if (!existsSync(path.join(workspaceDir, 'custom.css')) || force) {
    writeFileSync(
      path.join(workspaceDir, 'custom.css'),
      '/* Optional per-explanation CSS overrides (automatically bundled by build). */\n'
    );
  }

  return {
    slug: safeSlug,
    workspaceDir,
    explainFile: path.join(workspaceDir, 'explain.js'),
    blocksDir: blocksTargetDir,
    blocks: blockNames,
  };
}

export function addBlocks({ target, blocks, force = false, baseDir = DEFAULT_EXPLANATIONS_DIR }) {
  const workspaceDir = resolveWorkspaceDir(target, baseDir);
  if (!existsSync(workspaceDir)) {
    throw new Error(`Workspace not found: ${workspaceDir}`);
  }
  const blocksTargetDir = path.join(workspaceDir, 'blocks');
  mkdirSync(blocksTargetDir, { recursive: true });

  const blockNames = resolveBlockNames(blocks);
  const copied = [];
  const skipped = [];
  for (const name of blockNames) {
    const meta = BLOCK_CATALOG.find((b) => b.name === name);
    const dst = path.join(blocksTargetDir, meta.file);
    if (existsSync(dst) && !force) {
      skipped.push(name);
      continue;
    }
    copyFileSync(path.join(BLOCKS_DIR, meta.file), dst);
    copied.push(name);
  }
  return { workspaceDir, copied, skipped };
}

function collectWorkspaceBlockFiles(workspaceDir) {
  const dir = path.join(workspaceDir, 'blocks');
  if (!existsSync(dir)) return [];
  const orderMap = new Map(BLOCK_CATALOG.map((b) => [b.file, b.order]));
  return readdirSync(dir)
    .filter((f) => f.endsWith('.js'))
    .sort((a, b) => {
      const oa = orderMap.get(a) ?? 99;
      const ob = orderMap.get(b) ?? 99;
      return oa !== ob ? oa - ob : a.localeCompare(b);
    })
    .map((f) => path.join(dir, f));
}

export function validateWorkspace(workspaceDir) {
  const errors = [];
  const warnings = [];
  const explainPath = path.join(workspaceDir, 'explain.js');
  if (!existsSync(explainPath)) {
    return { ok: false, errors: [`Missing explain.js in ${workspaceDir}`], warnings, stats: null };
  }

  const blockFiles = collectWorkspaceBlockFiles(workspaceDir);
  for (const bf of blockFiles) {
    const src = readFileSync(bf, 'utf8');
    try {
      new vm.Script(src, { filename: path.basename(bf) });
    } catch (err) {
      errors.push(`Syntax error in blocks/${path.basename(bf)}: ${err.message}`);
    }
  }

  const explainSrc = readFileSync(explainPath, 'utf8');
  try {
    new vm.Script(explainSrc, { filename: 'explain.js' });
  } catch (err) {
    errors.push(`Syntax error in explain.js: ${err.message}`);
    return { ok: false, errors, warnings, stats: null };
  }

  // Safely inspect window.EXPLAIN_APP structure without executing mount/step
  const sandbox = {
    window: {},
    EV: {},
    console: { log() {}, warn() {}, error() {} },
  };
  let app = null;
  try {
    vm.runInNewContext(explainSrc, sandbox, { filename: 'explain.js', timeout: 500 });
    app = sandbox.window.EXPLAIN_APP;
  } catch (err) {
    warnings.push(`Could not statically inspect EXPLAIN_APP (${err.message}); syntax check still passed.`);
  }

  let stats = null;
  if (app) {
    if (!app.title) warnings.push('EXPLAIN_APP.title is empty.');
    const modules = [];
    if (Array.isArray(app.groups) && app.groups.length > 0) {
      app.groups.forEach((g) => {
        if (Array.isArray(g.modules)) modules.push(...g.modules);
      });
    } else if (Array.isArray(app.modules)) {
      modules.push(...app.modules);
    }

    if (modules.length === 0) {
      errors.push('EXPLAIN_APP defines zero modules (expected `modules: [...]` or `groups: [{ modules: [...] }]`).');
    }

    let totalSteps = 0;
    modules.forEach((m, mi) => {
      const mLabel = m.id || m.title || `module#${mi + 1}`;
      if (!m.title) warnings.push(`Module "${mLabel}" is missing a title.`);
      if (!m.scene) warnings.push(`Module "${mLabel}" has no scene object (center stage will be blank).`);
      if (!Array.isArray(m.steps) || m.steps.length === 0) {
        errors.push(`Module "${mLabel}" has no steps.`);
        return;
      }
      totalSteps += m.steps.length;
      m.steps.forEach((s, si) => {
        if (!s.title && !s.label) {
          errors.push(`Module "${mLabel}" step ${si + 1} is missing both title and label.`);
        }
        const plainBody = String(s.body || '').replace(/<[^>]+>/g, '');
        if (plainBody.length > 680) {
          warnings.push(
            `Module "${mLabel}" step ${si + 1} ("${s.label || s.title}") body is ${plainBody.length} chars — consider trimming for crisp scannability.`
          );
        }
      });
    });

    stats = {
      title: app.title || '',
      groups: Array.isArray(app.groups) ? app.groups.length : 0,
      modules: modules.length,
      steps: totalSteps,
      blocks: blockFiles.map((f) => path.basename(f, '.js')),
    };

    // Soft visual-hygiene nudges so the center stage stays visual rather than a text-box slide deck
    const nodeCardCalls = (explainSrc.match(/\bnodeCard\s*\(/g) || []).length;
    const isoCalls = (explainSrc.match(/\bEV\.iso\.\w+\s*\(/g) || []).length;
    if (nodeCardCalls >= 8 && isoCalls === 0) {
      warnings.push(
        `Detected ${nodeCardCalls} nodeCard() calls and 0 EV.iso.* calls — consider using tactile 3D isometric blocks (tile/cylinder/laptop/stack/zone) with short 1–3 word labels instead of text-box grids.`
      );
    }
  } else if (errors.length === 0 && !warnings.length) {
    errors.push('explain.js did not assign `window.EXPLAIN_APP = { ... }`.');
  }

  return { ok: errors.length === 0, errors, warnings, stats };
}

function escapeInlineScript(js) {
  return String(js).replace(/<\/script/gi, '<\\/script');
}

function escapeInlineStyle(css) {
  return String(css).replace(/<\/style/gi, '<\\/style');
}

export function buildWorkspace({
  target,
  outPath,
  skipValidate = false,
  remoteFonts = true,
  baseDir = DEFAULT_EXPLANATIONS_DIR,
}) {
  const workspaceDir = resolveWorkspaceDir(target, baseDir);
  if (!existsSync(workspaceDir)) {
    throw new Error(`Workspace not found: ${workspaceDir}`);
  }

  const validation = skipValidate
    ? { ok: true, errors: [], warnings: [], stats: null }
    : validateWorkspace(workspaceDir);

  if (!validation.ok) {
    throw new Error(`Validation failed:\n- ${validation.errors.join('\n- ')}`);
  }

  const shellCss = readFileSync(path.join(SHELL_DIR, 'shell.css'), 'utf8');
  const customCssPath = path.join(workspaceDir, 'custom.css');
  const customCss = existsSync(customCssPath) ? readFileSync(customCssPath, 'utf8') : '';
  const shellJs = readFileSync(path.join(SHELL_DIR, 'shell.js'), 'utf8');
  const blockFiles = collectWorkspaceBlockFiles(workspaceDir);
  const blocksJs = blockFiles
    .map((f) => `/* --- block: ${path.basename(f)} --- */\n${readFileSync(f, 'utf8')}`)
    .join('\n\n');
  const explainJs = readFileSync(path.join(workspaceDir, 'explain.js'), 'utf8');

  const pageTitle = (validation.stats && validation.stats.title) || path.basename(workspaceDir);
  const safeTitle = String(pageTitle)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const fontLinks = remoteFonts
    ? `  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700;800&display=swap" />
`
    : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
${fontLinks}  <style>
${escapeInlineStyle(shellCss)}
${customCss ? `\n/* --- custom.css --- */\n${escapeInlineStyle(customCss)}` : ''}
  </style>
</head>
<body>
  <div id="app"></div>
  <script>
${escapeInlineScript(shellJs)}
  </script>
  <script>
${escapeInlineScript(blocksJs)}
  </script>
  <script>
${escapeInlineScript(explainJs)}
  </script>
</body>
</html>
`;

  const htmlPath = outPath ? path.resolve(outPath) : path.join(workspaceDir, 'index.html');
  mkdirSync(path.dirname(htmlPath), { recursive: true });
  writeFileSync(htmlPath, html, 'utf8');

  return {
    workspaceDir,
    htmlPath,
    warnings: validation.warnings,
    stats: validation.stats,
    bytes: Buffer.byteLength(html, 'utf8'),
  };
}

export function openInBrowser(htmlPath, { dryRun = false } = {}) {
  if (!existsSync(htmlPath)) {
    throw new Error(`HTML file does not exist: ${htmlPath}`);
  }
  const platform = process.platform;
  const cmd = platform === 'darwin' ? 'open' : platform === 'win32' ? 'cmd' : 'xdg-open';
  const args = platform === 'win32' ? ['/c', 'start', '', htmlPath] : [htmlPath];
  if (dryRun) {
    return { opened: false, cmd, args, htmlPath };
  }
  const res = spawnSync(cmd, args, { stdio: 'ignore' });
  if (res.error) {
    throw new Error(`Failed to open browser with "${cmd}": ${res.error.message}`);
  }
  return { opened: res.status === 0, cmd, args, htmlPath };
}

export function listWorkspaces(baseDir = DEFAULT_EXPLANATIONS_DIR) {
  if (!existsSync(baseDir)) return [];
  return readdirSync(baseDir)
    .map((entry) => {
      const full = path.join(baseDir, entry);
      const st = statSync(full);
      if (!st.isDirectory()) return null;
      return {
        slug: entry,
        dir: full,
        hasExplain: existsSync(path.join(full, 'explain.js')),
        hasHtml: existsSync(path.join(full, 'index.html')),
        mtimeMs: st.mtimeMs,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.mtimeMs - a.mtimeMs);
}

export function cleanWorkspaces({ keep = 5, baseDir = DEFAULT_EXPLANATIONS_DIR } = {}) {
  const all = listWorkspaces(baseDir);
  const toDelete = all.slice(Math.max(0, keep));
  for (const item of toDelete) {
    rmSync(item.dir, { recursive: true, force: true });
  }
  return { kept: all.length - toDelete.length, deleted: toDelete.map((x) => x.slug) };
}
