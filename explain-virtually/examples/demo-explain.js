/* ==========================================================================
   Reference Example: Multi-pattern Interactive Explanation
   Demonstrates three distinct visualization modes in one warm-paper app:
   1. Isometric architecture + progressive disclosure + animated packets
   2. Sequence & concurrency lock timeline (race vs row lock)
   3. Data structure (ring buffer / queue slots) synced with real code
   ========================================================================== */

window.EXPLAIN_APP = {
  id: 'demo-request-and-queue',
  title: 'Request & Queue Internals',
  highlight: 'Internals',
  badge: 'explain-virtually demo',
  lang: 'en',

  groups: [
    {
      id: 'flow',
      title: '01. Request Path',
      color: 'sand',
      modules: [
        {
          id: 'edge-cache',
          title: 'Cache-Aside Read Path',
          subtitle: 'How an API gateway avoids hitting Postgres on hot reads — and what breaks on a miss.',
          tags: [
            { label: '4 steps', tone: 'violet' },
            { label: 'Isometric', tone: 'mint' },
          ],
          legend: [
            { kind: 'req', label: 'read request' },
            { kind: 'res', label: 'cached hit' },
            { kind: 'slow', label: 'DB fallback' },
          ],
          goals: [
            { text: 'How the API checks Redis before touching Postgres', atStep: 2 },
            { text: 'Why a cache miss costs an extra write-back hop', atStep: 3 },
            { text: 'Where latency actually goes between hit and miss', atStep: 4 },
          ],
          steps: [
            {
              id: 'hit-enter',
              label: 'Request',
              phase: { text: 'Problem', tone: 'problem' },
              title: 'Hot product pages hammer the database',
              body: `
                <p>Every visitor opens <code>GET /items/42</code>. Sending every read straight to Postgres turns a read-heavy catalog into a CPU bottleneck.</p>
                <p>Let's trace how a <span class="term">cache-aside</span> layer absorbs repeat traffic.</p>
              `,
              callout: {
                tone: 'insight',
                title: 'Key idea',
                text: 'Keep the database as source of truth, and serve hot reads from memory in under 2 ms.',
              },
              metrics: [
                { key: 'hit', label: 'Cache Hit', value: '—', level: 'none' },
                { key: 'p95', label: 'Latency', value: '—', level: 'none' },
                { key: 'db', label: 'DB Load', value: '—', level: 'none' },
              ],
            },
            {
              id: 'cache-hit',
              label: 'Cache Hit',
              phase: { text: 'Flow', tone: 'flow' },
              title: 'Fast path: Redis answers in memory',
              body: `
                <p>The API hashes the key <code>item:42</code> and queries Redis first. The entry is warm, so the response returns immediately.</p>
                <p>Postgres stays completely untouched — zero SQL parsing, zero disk I/O.</p>
              `,
              callout: {
                tone: 'tip',
                title: 'Good to know',
                text: 'Always attach a TTL (e.g. 60 s) so stale keys expire automatically even if an invalidation drops.',
              },
              changes: [
                { type: 'add', text: 'API Gateway + Redis cache' },
                { type: 'mod', text: 'Latency drops to ~3 ms' },
              ],
              metrics: [
                { key: 'hit', label: 'Cache Hit', value: 'HIT', level: 'good' },
                { key: 'p95', label: 'Latency', value: '3 ms', level: 'good' },
                { key: 'db', label: 'DB Load', value: '0%', level: 'good' },
              ],
            },
            {
              id: 'cache-miss',
              label: 'Cache Miss',
              phase: { text: 'Trade-off', tone: 'tradeoff' },
              title: 'Cold path: miss falls back to Postgres',
              body: `
                <p>When <code>item:42</code> expires, Redis returns <code>nil</code>. The API queries Postgres, then writes the result back to Redis before replying.</p>
                <p>Watch the amber fallback request cross to Postgres and warm the cache for the next visitor.</p>
              `,
              callout: {
                tone: 'warn',
                title: 'Watch out',
                text: 'If 500 requests miss on the exact same key at once, all 500 slam Postgres — use singleflight / request coalescing.',
              },
              changes: [
                { type: 'add', text: 'Postgres fallback query (28 ms)' },
                { type: 'add', text: 'SET item:42 EX 60 backfill' },
              ],
              metrics: [
                { key: 'hit', label: 'Cache Hit', value: 'MISS', level: 'warn' },
                { key: 'p95', label: 'Latency', value: '34 ms', level: 'warn' },
                { key: 'db', label: 'DB Load', value: '42%', level: 'warn' },
              ],
            },
            {
              id: 'recap',
              label: 'Recap',
              phase: { text: 'Recap', tone: 'recap' },
              title: 'One extra hop buys 10x read headroom',
              takeaways: [
                '<b>Hot path:</b> <code>API → Redis</code> finishes in ~3 ms without touching disk.',
                '<b>Cold path:</b> <code>API → Postgres → Redis SET</code> pays ~34 ms once, then warms future reads.',
                '<b>Guardrail:</b> pair TTLs with singleflight to prevent thundering herds.',
              ],
              metrics: [
                { key: 'hit', label: 'Hit Ratio', value: '94%', level: 'good' },
                { key: 'p95', label: 'Avg Latency', value: '5 ms', level: 'good' },
                { key: 'db', label: 'DB Load', value: '12%', level: 'good' },
              ],
            },
          ],
          scene: {
            grid: 'iso',
            mount(ctx) {
              const { svg, layers } = EV.svg.createStage(ctx);
              // Integer (u, v) grid coordinates guarantee exact 2:1 orthographic alignment!
              // u (+1) = NE forward, v (+1) = SE branch.
              const backendZone = EV.iso.zone({ u1: 1, v1: -1, u2: 2, v2: 0, pad: 0.48, label: 'Data Tier' });
              const client = EV.iso.laptop({ id: 'client', u: 0, v: 0, label: 'Browser' });
              const api = EV.iso.tile({ id: 'api', u: 1, v: 0, tone: 'blue', icon: 'server', title: 'API', subtitle: 'stateless' });
              const redis = EV.iso.tile({ id: 'redis', u: 1, v: -1, tone: 'green', icon: 'zap', title: 'Redis', subtitle: 'in-memory' });
              const db = EV.iso.cylinder({ id: 'db', u: 2, v: 0, tone: 'purple', icon: 'database', label: 'Postgres' });

              const eClientApi = EV.flow.connect(client, api, { arrow: 'both', label: 'GET /items/42', labelDx: 18, labelDy: 24 });
              const eApiRedis = EV.flow.connect(api, redis, { arrow: 'both', label: 'GET item:42', labelDx: -16, labelDy: 24 });
              const eApiDb = EV.flow.connect(api, db, { arrow: 'both', label: 'SELECT id=42', labelDx: 24, labelDy: 24 });

              layers.floor.append(backendZone);
              layers.links.append(eClientApi.g, eApiRedis.g, eApiDb.g);
              layers.ents.append(client, api, redis, db);
              EV.svg.fitViewBox(svg, 68);

              return { svg, layers, backendZone, client, api, redis, db, eClientApi, eApiRedis, eApiDb };
            },
            step(i, _step, ctx, s) {
              s.layers.over.innerHTML = '';
              s.layers.hud.innerHTML = '';

              EV.svg.setVisible(s.backendZone, i >= 2);
              EV.svg.setVisible(s.api, i >= 1);
              EV.svg.setVisible(s.redis, i >= 1);
              EV.svg.setVisible(s.eClientApi.g, i >= 1);
              EV.svg.setVisible(s.eApiRedis.g, i >= 1);

              EV.svg.setVisible(s.db, i >= 2);
              EV.svg.setVisible(s.eApiDb.g, i >= 2);
              EV.svg.setDimmed(s.db, i === 3);

              if (i === 0) {
                s.layers.over.appendChild(EV.flow.pill({ x: s.client.ports.top[0], y: s.client.ports.top[1] - 12, text: 'GET /items/42', icon: 'globe' }));
              }
              if (i === 1) {
                s.layers.over.appendChild(EV.flow.pill({ x: s.redis.ports.top[0], y: s.redis.ports.top[1] - 14, text: 'HIT · 1.2 ms', tone: 'green', icon: 'check' }));
                EV.flow.stream(ctx, s.layers.packets, s.eClientApi.path, { kind: 'req', count: 2, duration: 1900 });
                EV.flow.stream(ctx, s.layers.packets, s.eClientApi.path, { kind: 'res', count: 2, duration: 1900, reverse: true });
                EV.flow.stream(ctx, s.layers.packets, s.eApiRedis.path, { kind: 'res', count: 2, duration: 1500 });
              }
              if (i === 2) {
                s.layers.over.appendChild(EV.flow.pill({ x: s.redis.ports.top[0], y: s.redis.ports.top[1] - 14, text: 'MISS → backfill', tone: 'amber', icon: 'alert' }));
                s.layers.over.appendChild(EV.flow.gauge({ x: s.db.ports.top[0], y: s.db.ports.top[1] - 14, pct: 42 }));
                EV.flow.stream(ctx, s.layers.packets, s.eClientApi.path, { kind: 'req', count: 2, duration: 2200 });
                EV.flow.stream(ctx, s.layers.packets, s.eApiDb.path, { kind: 'slow', count: 2, duration: 2100 });
                EV.flow.stream(ctx, s.layers.packets, s.eApiRedis.path, { kind: 'write', count: 1, duration: 2000 });
              }
              if (i === 3) {
                s.layers.hud.appendChild(
                  EV.flow.card({
                    x: s.api._iso.x + 70,
                    y: s.api._iso.y + 52,
                    title: 'Latency Breakdown',
                    icon: 'clock',
                    rows: [
                      { label: 'Cache hit (94%)', value: '3 ms', tone: 'green' },
                      { label: 'Cache miss (6%)', value: '34 ms', tone: 'amber' },
                      { label: 'Weighted avg', value: '~5 ms', bold: true },
                    ],
                    footer: 'TTL 60 s + singleflight guard',
                  })
                );
                EV.flow.stream(ctx, s.layers.packets, s.eClientApi.path, { kind: 'res', count: 2, duration: 2200, reverse: true });
              }
            },
          },
        },
      ],
    },
    {
      id: 'internals',
      title: '02. Concurrency & Code',
      color: 'violet',
      modules: [
        {
          id: 'row-lock-seq',
          title: 'Row Lock Sequence',
          subtitle: 'Why SELECT ... FOR UPDATE serializes two competing checkouts.',
          tags: [
            { label: '3 steps', tone: 'sand' },
            { label: 'Sequence', tone: 'blue' },
          ],
          goals: [
            { text: 'How two concurrent transactions interleave in time', atStep: 2 },
            { text: 'Where the second transaction pauses until COMMIT', atStep: 3 },
          ],
          steps: [
            {
              id: 'ana-locks',
              label: 'Lock Row',
              phase: { text: 'Flow', tone: 'flow' },
              title: 'Ana acquires the row lock first',
              body: '<p>Ana begins a transaction and runs <code>SELECT * FROM seats WHERE id=7 FOR UPDATE</code>. Postgres attaches an exclusive lock to row 7.</p>',
              metrics: [
                { key: 'lock', label: 'Row 7 Lock', value: 'Ana', level: 'good' },
                { key: 'sold', label: 'Tickets Sold', value: '0', level: 'none' },
              ],
            },
            {
              id: 'ben-waits',
              label: 'Ben Waits',
              phase: { text: 'Mechanism', tone: 'tradeoff' },
              title: 'Ben blocks at the database — no race',
              body: '<p>Ben executes the exact same query 2 ms later. Instead of reading stale <code>left = 1</code>, Postgres holds Ben on the lock queue until Ana commits.</p>',
              changes: [{ type: 'mod', text: 'Ben paused in lock wait queue' }],
              metrics: [
                { key: 'lock', label: 'Row 7 Lock', value: 'Ana (Ben waiting)', level: 'warn' },
                { key: 'sold', label: 'Tickets Sold', value: '0', level: 'none' },
              ],
            },
            {
              id: 'commit-wake',
              label: 'Commit & Wake',
              phase: { text: 'Solution', tone: 'solution' },
              title: 'Ana commits; Ben wakes up to left = 0',
              body: '<p>When Ana runs <code>COMMIT</code>, the lock releases. Ben immediately sees the updated row (<code>left = 0</code>) and returns a clean "sold out".</p>',
              takeaways: [
                '<b>Serialized decision:</b> only one transaction decides on row 7 at a time.',
                '<b>Keep locks brief:</b> never make external HTTP calls while holding a row lock.',
              ],
              metrics: [
                { key: 'lock', label: 'Row 7 Lock', value: 'released', level: 'good' },
                { key: 'sold', label: 'Tickets Sold', value: '1 (no oversell)', level: 'good' },
              ],
            },
          ],
          scene: {
            grid: 'line',
            mount(ctx) {
              const { svg, layers } = EV.svg.createStage(ctx, { grid: 'line' });
              const seq = EV.diag.sequence(layers.ents, {
                x: -200,
                y: -120,
                colGap: 200,
                rowGap: 42,
                activeCount: 2,
                actors: [
                  { id: 'ana', label: 'Tx A (Ana)', tone: 'violet', icon: 'user' },
                  { id: 'db', label: 'Postgres Row 7', tone: 'blue', icon: 'database' },
                  { id: 'ben', label: 'Tx B (Ben)', tone: 'amber', icon: 'user' },
                ],
                spans: [
                  { actor: 'ben', fromRow: 2, toRow: 4, tone: 'wait', label: 'waits ~40 ms', atStep: 3 },
                ],
                messages: [
                  { from: 'ana', to: 'db', label: 'SELECT ... FOR UPDATE' },
                  { from: 'db', to: 'ana', label: 'locked · left = 1', dashed: true, tone: 'good' },
                  { from: 'ben', to: 'db', label: 'SELECT ... FOR UPDATE' },
                  { from: 'ana', to: 'db', label: 'UPDATE left=0; COMMIT' },
                  { from: 'db', to: 'ben', label: 'unlocked · left = 0', dashed: true },
                  { from: 'ben', to: 'ben', label: 'return 409 Sold Out', tone: 'bad' },
                ],
              });
              EV.svg.fitViewBox(svg, 50);
              return { svg, seq };
            },
            step(i, _step, _ctx, s) {
              const counts = [2, 3, 6];
              s.seq.setActiveCount(counts[i] || 6);
            },
          },
        },
        {
          id: 'ring-buffer-code',
          title: 'Ring Buffer + Code Sync',
          subtitle: 'Watch head/tail pointers advance side by side with the actual TypeScript push logic.',
          tags: [
            { label: '3 steps', tone: 'mint' },
            { label: 'Code + State', tone: 'violet' },
          ],
          goals: [
            { text: 'How modulo arithmetic wraps the tail pointer without copying', atStep: 2 },
            { text: 'How a full buffer overwrites the oldest slot cleanly', atStep: 3 },
          ],
          steps: [
            {
              id: 'push-normal',
              label: 'Append',
              phase: { text: 'Concept', tone: 'concept' },
              title: 'Write at tail and advance modulo N',
              body: '<p>A <span class="term">ring buffer</span> stores fixed capacity in one array. Appending <code>E3</code> writes directly at <code>buf[tail]</code> in O(1).</p>',
              metrics: [
                { key: 'head', label: 'head', value: '0', level: 'none' },
                { key: 'tail', label: 'tail', value: '3', level: 'good' },
              ],
            },
            {
              id: 'wrap-around',
              label: 'Wrap Around',
              phase: { text: 'Flow', tone: 'flow' },
              title: 'Tail wraps from index 3 back to 0',
              body: '<p>After inserting <code>E4</code> at index 3, <code>(3 + 1) % 4</code> wraps <code>tail</code> smoothly back to slot 0 without shifting elements.</p>',
              changes: [{ type: 'mod', text: 'tail wraps 3 → 0 (buffer full)' }],
              metrics: [
                { key: 'head', label: 'head', value: '0', level: 'none' },
                { key: 'tail', label: 'tail', value: '0 (full)', level: 'warn' },
              ],
            },
            {
              id: 'overwrite',
              label: 'Evict Oldest',
              phase: { text: 'Recap', tone: 'recap' },
              title: 'Full buffer evicts oldest by advancing head',
              body: '<p>Writing <code>E5</code> overwrites slot 0 (<code>E1</code>) and nudges <code>head</code> forward to 1. Zero allocations, bounded memory forever.</p>',
              takeaways: [
                '<b>O(1) push:</b> never calls <code>Array.shift()</code>.',
                '<b>Bounded RAM:</b> ideal for telemetry logs and rolling metrics.',
              ],
              metrics: [
                { key: 'head', label: 'head', value: '1', level: 'good' },
                { key: 'tail', label: 'tail', value: '1', level: 'good' },
              ],
            },
          ],
          scene: {
            grid: 'none',
            mount(ctx) {
              const split = EV.diag.splitStage(ctx, { leftWidth: '44%' });
              const { svg, layers } = EV.svg.createStage(ctx, { container: split.left, panZoom: false });
              return { split, svg, layers };
            },
            step(i, _step, _ctx, s) {
              const codeLines = [
                'push(item: T) {',
                '  this.buf[this.tail] = item;',
                '  this.tail = (this.tail + 1) % this.cap;',
                '  if (this.size === this.cap) {',
                '    this.head = (this.head + 1) % this.cap;',
                '  } else {',
                '    this.size++;',
                '  }',
                '}',
              ];

              const configs = [
                {
                  hi: [2, 3, 7],
                  notes: { 2: 'buf[2] = E3', 3: 'tail = 3', 7: 'size = 3' },
                  slots: [
                    { key: '0', value: 'E1', pointer: 'head' },
                    { key: '1', value: 'E2' },
                    { key: '2', value: 'E3', state: 'active' },
                    { key: '3', value: '·', state: 'empty', pointer: 'tail' },
                  ],
                },
                {
                  hi: [2, 3, 7],
                  notes: { 2: 'buf[3] = E4', 3: '(3+1)%4 → 0', 7: 'size = 4' },
                  slots: [
                    { key: '0', value: 'E1', pointer: 'head=tail' },
                    { key: '1', value: 'E2' },
                    { key: '2', value: 'E3' },
                    { key: '3', value: 'E4', state: 'active' },
                  ],
                },
                {
                  hi: [2, 4, 5],
                  notes: { 2: 'evict E1 → E5', 4: 'size === 4', 5: 'head → 1' },
                  slots: [
                    { key: '0', value: 'E5', state: 'dirty' },
                    { key: '1', value: 'E2', pointer: 'head=tail' },
                    { key: '2', value: 'E3' },
                    { key: '3', value: 'E4' },
                  ],
                },
              ];

              const cfg = configs[i] || configs[0];
              s.layers.ents.innerHTML = '';
              EV.diag.slots(s.layers.ents, {
                x: -145,
                y: -30,
                title: 'RingBuffer<string> (cap = 4)',
                cellW: 72,
                cellH: 52,
                items: cfg.slots,
              });
              EV.svg.fitViewBox(s.svg, 46, { minWidth: 340, minHeight: 200 });

              EV.diag.codePanel(s.split.right, {
                filename: 'ring-buffer.ts',
                badge: 'O(1) bounded',
                lines: codeLines,
                highlight: cfg.hi,
                annotations: cfg.notes,
              });
            },
          },
        },
      ],
    },
  ],
};
