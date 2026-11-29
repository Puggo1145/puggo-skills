import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  addBlocks,
  BLOCK_CATALOG,
  buildWorkspace,
  cleanWorkspaces,
  EXAMPLES_DIR,
  initWorkspace,
  listWorkspaces,
  SKILL_ROOT,
  validateWorkspace,
} from './cli.mjs';

function makeTmp() {
  return mkdtempSync(path.join(os.tmpdir(), 'ev-test-'));
}

test('init scaffolds explain.js, custom.css, and local editable shadcn-style blocks', (t) => {
  const base = makeTmp();
  t.after(() => rmSync(base, { recursive: true, force: true }));

  const res = initWorkspace({ slug: 'My Auth Flow', title: 'OAuth 刷新机制', baseDir: base });
  assert.equal(res.slug, 'my-auth-flow');
  assert.ok(existsSync(res.explainFile));
  assert.ok(existsSync(path.join(res.workspaceDir, 'custom.css')));
  for (const b of BLOCK_CATALOG) {
    assert.ok(existsSync(path.join(res.blocksDir, b.file)), `expected ${b.file}`);
  }
  const src = readFileSync(res.explainFile, 'utf8');
  assert.match(src, /lang: "zh"/);
});

test('init with selective blocks auto-includes svg-core and add copies remaining blocks', (t) => {
  const base = makeTmp();
  t.after(() => rmSync(base, { recursive: true, force: true }));

  const res = initWorkspace({ slug: 'minimal', blocks: ['diagrams'], baseDir: base });
  assert.deepEqual(res.blocks, ['svg-core', 'diagrams']);
  assert.ok(!existsSync(path.join(res.blocksDir, 'iso-blocks.js')));

  const added = addBlocks({ target: 'minimal', blocks: ['iso-blocks', 'diagrams'], baseDir: base });
  assert.deepEqual(added.copied, ['iso-blocks']);
  assert.deepEqual(added.skipped, ['svg-core', 'diagrams']);
  assert.ok(existsSync(path.join(res.blocksDir, 'iso-blocks.js')));
});

test('build bundles self-contained HTML and escapes </script> cleanly', (t) => {
  const base = makeTmp();
  t.after(() => rmSync(base, { recursive: true, force: true }));

  const ws = initWorkspace({ slug: 'bundle-check', title: 'Bundle Test', lang: 'en', baseDir: base });
  // Inject a step containing a literal </script> string in prose/code to verify safe escaping
  const src = readFileSync(ws.explainFile, 'utf8').replace('idle', '</script><script>alert(1)</script>');
  writeFileSync(ws.explainFile, src);

  const built = buildWorkspace({ target: 'bundle-check', baseDir: base });
  assert.ok(existsSync(built.htmlPath));
  assert.equal(built.stats.modules, 1);
  assert.equal(built.stats.steps, 3);

  const html = readFileSync(built.htmlPath, 'utf8');
  assert.ok(html.includes('<!DOCTYPE html>'));
  assert.ok(html.includes('window.EXPLAIN_APP'));
  assert.ok(html.includes('--paper: #f4ebe0'));
  assert.ok(html.includes('<\\/script><script>alert(1)<\\/script>'));
});

test('validate catches syntax errors and warns on overly verbose step prose', (t) => {
  const base = makeTmp();
  t.after(() => rmSync(base, { recursive: true, force: true }));

  const ws = initWorkspace({ slug: 'bad-syntax', baseDir: base });
  writeFileSync(ws.explainFile, 'window.EXPLAIN_APP = { broken: ( };');
  const bad = validateWorkspace(ws.workspaceDir);
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.some((e) => e.includes('Syntax error')));

  const ws2 = initWorkspace({ slug: 'verbose-check', baseDir: base });
  const longText = 'word '.repeat(200);
  writeFileSync(
    ws2.explainFile,
    `window.EXPLAIN_APP = { title: 'T', modules: [{ id: 'm', title: 'M', scene: {}, steps: [{ label: 'S1', title: 'S1', body: ${JSON.stringify(longText)} }] }] };`
  );
  const v2 = validateWorkspace(ws2.workspaceDir);
  assert.equal(v2.ok, true);
  assert.ok(v2.warnings.some((w) => w.includes('consider trimming')));
});

test('demo-explain.js validates and builds cleanly as a multi-group showcase', (t) => {
  const base = makeTmp();
  t.after(() => rmSync(base, { recursive: true, force: true }));

  const ws = initWorkspace({ slug: 'demo', baseDir: base });
  copyFileSync(path.join(EXAMPLES_DIR, 'demo-explain.js'), ws.explainFile);

  const built = buildWorkspace({ target: 'demo', baseDir: base });
  assert.equal(built.warnings.length, 0);
  assert.equal(built.stats.groups, 2);
  assert.equal(built.stats.modules, 3);
  assert.equal(built.stats.steps, 10);
});

test('list and clean manage workspaces under baseDir', (t) => {
  const base = makeTmp();
  t.after(() => rmSync(base, { recursive: true, force: true }));

  initWorkspace({ slug: 'a', baseDir: base });
  initWorkspace({ slug: 'b', baseDir: base });
  initWorkspace({ slug: 'c', baseDir: base });
  assert.equal(listWorkspaces(base).length, 3);

  const cleaned = cleanWorkspaces({ keep: 1, baseDir: base });
  assert.equal(cleaned.kept, 1);
  assert.equal(cleaned.deleted.length, 2);
  assert.equal(listWorkspaces(base).length, 1);
});

test('CLI executable works end-to-end with --help, blocks, and open --dry-run', (t) => {
  const tmpDir = makeTmp();
  t.after(() => rmSync(tmpDir, { recursive: true, force: true }));
  const bin = path.join(SKILL_ROOT, 'bin', 'explain-virtually');

  const help = spawnSync(process.execPath, [bin, '--help'], { encoding: 'utf8' });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /explain-virtually/);

  const blocks = spawnSync(process.execPath, [bin, 'blocks'], { encoding: 'utf8' });
  assert.equal(blocks.status, 0);
  assert.match(blocks.stdout, /iso-blocks/);
  assert.match(blocks.stdout, /diagrams/);

  const wsDir = path.join(tmpDir, 'cli-ws');
  const initRes = spawnSync(process.execPath, [bin, 'init', 'cli-ws', '--dir', wsDir, '--title', 'CLI Smoke'], {
    encoding: 'utf8',
  });
  assert.equal(initRes.status, 0, initRes.stderr);

  const openRes = spawnSync(process.execPath, [bin, 'open', wsDir, '--dry-run'], { encoding: 'utf8' });
  assert.equal(openRes.status, 0, openRes.stderr);
  assert.match(openRes.stdout, /Ready:/);
  assert.ok(existsSync(path.join(wsDir, 'index.html')));

  // Verify --no-remote-fonts omits Google Fonts links
  const offlineRes = spawnSync(process.execPath, [bin, 'build', wsDir, '--no-remote-fonts'], { encoding: 'utf8' });
  assert.equal(offlineRes.status, 0, offlineRes.stderr);
  const offlineHtml = readFileSync(path.join(wsDir, 'index.html'), 'utf8');
  assert.ok(!offlineHtml.includes('fonts.googleapis.com'));
});

test('validate nudges when stage relies exclusively on many nodeCards with zero isometric blocks', (t) => {
  const base = makeTmp();
  t.after(() => rmSync(base, { recursive: true, force: true }));

  const ws = initWorkspace({ slug: 'grid-nudge', baseDir: base });
  const cards = Array.from({ length: 10 }, (_, i) => `EV.diag.nodeCard({ title: 'Box ${i}' });`).join('\n');
  writeFileSync(
    ws.explainFile,
    `window.EXPLAIN_APP = { title: 'T', modules: [{ id: 'm', title: 'M', steps: [{ label: 'S1', title: 'S1' }], scene: { mount() { ${cards} } } }] };`
  );
  const v = validateWorkspace(ws.workspaceDir);
  assert.equal(v.ok, true);
  assert.ok(v.warnings.some((w) => w.includes('EV.iso.*')));
});

test('orthographic isometric projection aligns u/v axes on exact +-0.5 slopes', () => {
  // Verify svg-core.js iso(u, v) produces exact 2:1 orthographic steps
  const svgCoreSrc = readFileSync(path.join(SKILL_ROOT, 'blocks', 'svg-core.js'), 'utf8');
  const sandbox = { window: {} };
  const fn = new Function('window', svgCoreSrc);
  fn(sandbox.window);
  const { iso } = sandbox.window.EV.svg;

  const p0 = iso(0, 0);
  const pu = iso(1, 0);
  const pv = iso(0, 1);
  assert.equal((pu.y - p0.y) / (pu.x - p0.x), -0.5);
  assert.equal((pv.y - p0.y) / (pv.x - p0.x), 0.5);
});
