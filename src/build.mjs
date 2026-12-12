// Builds app/crisprscope.js from the files in src/ (needs: npm install esbuild).
// The background workers are bundled first and embedded as text, so the
// finished page runs even when index.html is opened straight from disk.
import { build } from 'esbuild';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = dirname(fileURLToPath(import.meta.url));
const workers = {};
for (const [name, file] of [['prep', 'workers/prep-worker.js'], ['align', 'workers/align-worker.js']]) {
  const r = await build({ entryPoints: [join(src, file)], bundle: true, format: 'iife', write: false, target: 'es2020' });
  workers[name] = r.outputFiles[0].text;
}
const out = join(src, '..', 'app', 'crisprscope.js');
mkdirSync(dirname(out), { recursive: true });
await build({
  entryPoints: [join(src, 'app.js')], bundle: true, format: 'iife', target: 'es2020', outfile: out,
  banner: { js: `/* CRISPRscope. Built from src/ by src/build.mjs; edit the files in src/, not this one. */\nconst __WORKERS__ = ${JSON.stringify(workers)};` },
});
console.log('built', out);
