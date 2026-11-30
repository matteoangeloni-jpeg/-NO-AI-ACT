/**
 * Browser-smoke orchestrator (`npm run smoke:all`).
 *
 * Runs the committed Playwright smokes (the list below) against an
 * already-built `dist/`, managing the preview server so the gate is
 * reproducible from a clean clone on both local machines and Linux CI:
 *
 *   1. requires `dist/index.html` (fails fast with instructions otherwise);
 *   2. starts `vite preview` on a fixed port (4200, strict);
 *   3. waits until http://127.0.0.1:4200 actually responds;
 *   4. runs the smokes sequentially, each with BASE set;
 *   5. exits with the FIRST non-zero smoke exit status (all of them always run,
 *      so one failure does not hide another);
 *   6. always tears the preview server down — success, failure, or Ctrl-C —
 *      by killing its whole process group (no orphaned servers).
 *
 * Node standard library only; the only external runtime is Playwright itself,
 * which the smokes import (a committed devDependency).
 */
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { selectSmokes } from './smoke-groups.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PORT = 4200;
const PROBE = `http://127.0.0.1:${PORT}/`;
const BASE = `http://localhost:${PORT}`; // smokes' host allowlists expect "localhost"
const SMOKES = ['gameplay-smoke.mjs', 'keyboard-smoke.mjs', 'draft-smoke.mjs', 'privacy-smoke.mjs', 'layout-smoke.mjs', 'audio-smoke.mjs', 'action-layer-smoke.mjs', 'inspector-desk-smoke.mjs', 'visual-language-smoke.mjs', 'press-pages-smoke.mjs', 'mobile-ux-smoke.mjs', 'analytics-smoke.mjs', 'press-coverage-smoke.mjs', 'usage-notice-smoke.mjs'];
SMOKES.push('european-site-smoke.mjs');
const smokeGroup = process.env.SMOKE_GROUP || 'all';
const selectedSmokes = selectSmokes(SMOKES, smokeGroup);
const output = resolve(root, 'scripts/smoke/out/final-qa');
mkdirSync(output, { recursive: true });
const report = { sha: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
  sourceDiffSha256: createHash('sha256').update(execFileSync('git', ['diff', 'HEAD'], { cwd: root, maxBuffer: 512 * 1024 * 1024 })).digest('hex'),
  builtPlayIndexSha256: existsSync(resolve(root, 'dist/play/index.html'))
    ? createHash('sha256').update(readFileSync(resolve(root, 'dist/play/index.html'))).digest('hex') : null,
  node: process.version, rendererMode: process.env.SMOKE_GPU || 'swiftshader', smokeGroup,
  startedAt: new Date().toISOString(), completed: false, jobs: [] };
const saveReport = () => writeFileSync(resolve(output, 'general-gate-results.json'), JSON.stringify(report, null, 2));
saveReport();

if (!existsSync(resolve(root, 'dist/index.html'))) {
  console.error('smoke:all: dist/index.html not found — run `npm run build` first.');
  process.exit(1);
}

// Start Vite through its installed JS entry point. Spawning `npx` directly
// fails on Windows because the executable is `npx.cmd`, while `node` plus
// the local entry point is identical on every supported platform.
const viteCli = resolve(root, 'node_modules/vite/bin/vite.js');
const server = spawn(process.execPath, [viteCli, 'preview', '--port', String(PORT), '--strictPort'], {
  cwd: root, stdio: ['ignore', 'ignore', 'inherit'], detached: process.platform !== 'win32'
});

let serverExited = false;
server.on('exit', () => { serverExited = true; });

function stopServer() {
  if (serverExited || server.pid === undefined) return;
  try {
    if (process.platform !== 'win32') process.kill(-server.pid, 'SIGTERM');
    else server.kill('SIGTERM');
  } catch { /* already gone */ }
}

for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(sig, () => { stopServer(); process.exit(130); });
}
process.on('exit', stopServer);

// Wait until the preview server answers (or give up).
const DEADLINE = Date.now() + 30_000;
let up = false;
while (Date.now() < DEADLINE) {
  if (serverExited) break; // e.g. port already in use (--strictPort)
  try {
    const res = await fetch(PROBE, { signal: AbortSignal.timeout(2000) });
    if (res.ok) { up = true; break; }
  } catch { /* not up yet */ }
  await new Promise((r) => setTimeout(r, 300));
}
if (!up) {
  console.error(`smoke:all: preview server did not become reachable at ${PROBE}.`);
  stopServer();
  process.exit(1);
}

let firstFailure = 0;
console.log(`smoke:all: group ${smokeGroup} (${selectedSmokes.length}/${SMOKES.length} catalog entries)`);
for (const smoke of selectedSmokes) {
  console.log(`\nsmoke:all → ${smoke}`);
  const started = Date.now();
  const { status } = spawnSync(process.execPath, [resolve(root, 'scripts/smoke', smoke)], {
    cwd: root, stdio: 'inherit', env: { ...process.env, BASE }
  });
  const code = status ?? 1;
  report.jobs.push({ smoke, exitCode: code, durationMs: Date.now() - started });
  saveReport();
  if (code !== 0) {
    console.error(`smoke:all: ${smoke} FAILED (exit ${code})`);
    if (firstFailure === 0) firstFailure = code;
  }
  // Chromium's browser process exits before its GPU helper has necessarily
  // released every framebuffer on Windows. A short settle prevents the next
  // independent smoke from inheriting transient graphics pressure.
  await new Promise((resolveWait) => setTimeout(resolveWait, 1000));
}

stopServer();
report.completed = true;
report.exitCode = firstFailure;
report.finishedAt = new Date().toISOString();
saveReport();
console.log(firstFailure === 0 ? `\nsmoke:all: group ${smokeGroup} PASSED` : `\nsmoke:all: group ${smokeGroup} FAILED`);
process.exit(firstFailure);
