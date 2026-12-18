// Builds two outputs from src/ with no dependencies:
//   site/                      index.html + app.css + app.js + manifest + icons + optional service worker
//   dist-single/ppl-tracker.html  one self-contained file (CSS, JS and icons inlined, no service worker)
// First it turns workouts.md into src/plan.js (scripts/plan.mjs); a mistake in workouts.md stops the build.
//   --plan FILE   build from another workouts file (the e2e fixture) instead of workouts.md
//   --out DIR     write site/, dist-single/ and a copy of src/ (with that plan) under DIR instead of the repo
import { readFile, writeFile, mkdir, rm, copyFile, cp } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { writePlan } from './plan.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? path.resolve(process.argv[i + 1]) : null; };
const planMd = arg('--plan') || path.join(repo, 'workouts.md');
const root = arg('--out') || repo;
if (root !== repo) {
  // a private copy of src/ so the generated plan.js never touches the real one
  await rm(path.join(root, 'src'), { recursive: true, force: true });
  await mkdir(root, { recursive: true });
  await cp(path.join(repo, 'src'), path.join(root, 'src'), { recursive: true });
}
await writePlan({ md: planMd, out: path.join(root, 'src', 'plan.js') });
const src = (p) => path.join(root, 'src', p);
const read = (p) => readFile(src(p), 'utf8');

// Concatenate the ES modules into one classic script (works from file://, where module imports don't).
const MODULES = ['plan.js', 'exercises.js', 'schedule.js', 'store.js', 'volume.js', 'volume-ui.js', 'calendar-ui.js', 'sync.js', 'app.js'];
let body = '';
for (const m of MODULES) {
  let code = await read(m);
  code = code.replace(/^import[\s\S]*?from\s+['"][^'"]+['"];?[ \t]*$/gm, '');
  code = code.replace(/^export\s+(?=(?:async\s+)?function|const|let|class)/gm, '');
  if (/^\s*(import|export)\b/m.test(code)) throw new Error(`Unhandled import/export in ${m}`);
  body += `\n// ---- ${m} ----\n${code}`;
}
const js = `(function () {\n'use strict';\n${body}\nstartApp();\n})();\n`;
const css = (await read('app.css')) + '\n' + (await read('volume.css')) + '\n' + (await read('calendar.css'));
const html = await read('index.html');

await rm(path.join(root, 'site'), { recursive: true, force: true });
await rm(path.join(root, 'dist-single'), { recursive: true, force: true });
await mkdir(path.join(root, 'site'), { recursive: true });
await mkdir(path.join(root, 'dist-single'), { recursive: true });

// syntax check the bundle
const tmpJs = path.join(root, 'site', 'app.js');
await writeFile(tmpJs, js);
execFileSync(process.execPath, ['--check', tmpJs]);

// ---- site/ ----
await writeFile(path.join(root, 'site', 'app.css'), css);
// Firebase (cloud sync), bundled into one classic script. Only the hosted site loads it, after the app.
const esbuild = await import('esbuild');
await esbuild.build({
  entryPoints: [path.join(repo, 'scripts/firebase-entry.js')], bundle: true, minify: true, format: 'iife',
  target: ['es2020', 'safari15'], legalComments: 'none', outfile: path.join(root, 'site', 'firebase.js'), logLevel: 'error',
});
for (const f of ['icon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png']) {
  await copyFile(src(`icons/${f}`), path.join(root, 'site', f));
}
const manifest = {
  name: 'PPL Workout Tracker', short_name: 'PPL', start_url: './', scope: './', display: 'standalone',
  orientation: 'portrait', background_color: '#0B1D3A', theme_color: '#0B1D3A',
  icons: [
    { src: './icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: './icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: './icon.svg', sizes: 'any', type: 'image/svg+xml' },
  ],
};
await writeFile(path.join(root, 'site', 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));
const siteHead = [
  '<link rel="manifest" href="./manifest.webmanifest">',
  '<link rel="icon" href="./icon.svg" type="image/svg+xml">',
  '<link rel="apple-touch-icon" href="./apple-touch-icon.png">',
  '<link rel="stylesheet" href="./app.css">',
].join('\n');
const siteHtml = html
  .replace('<!--HTML_ATTRS-->', ' data-sw="1"')
  .replace('<!--HEAD-->', siteHead)
  .replace('<!--BODY_END-->', '<script src="./firebase.js" data-firebase async></script>\n<script src="./app.js"></script>');
await writeFile(path.join(root, 'site', 'index.html'), siteHtml);

const fbJs = await readFile(path.join(root, 'site', 'firebase.js'), 'utf8');
const version = createHash('sha256').update(js + css + siteHtml + fbJs).digest('hex').slice(0, 10);
const precache = ['./', './index.html', './app.css', './app.js', './firebase.js', './manifest.webmanifest', './icon.svg', './apple-touch-icon.png', './icon-192.png', './icon-512.png'];
const sw = `// Optional offline cache for the served site/ build. The single-file build never registers this.
const CACHE = 'ppl-${version}';
const ASSETS = ${JSON.stringify(precache)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match('./index.html'))));
});
`;
await writeFile(path.join(root, 'site', 'sw.js'), sw);
// GitHub Pages: serve files as-is, no Jekyll processing
await writeFile(path.join(root, 'site', '.nojekyll'), '');

// ---- dist-single/ppl-tracker.html ----
const b64 = async (p) => (await readFile(src(p))).toString('base64');
const singleHead = [
  `<link rel="icon" href="data:image/svg+xml;base64,${await b64('icons/icon.svg')}" type="image/svg+xml">`,
  `<link rel="apple-touch-icon" href="data:image/png;base64,${await b64('icons/apple-touch-icon.png')}">`,
  `<style>\n${css}</style>`,
].join('\n');
const safeJs = js.replace(/<\/script/gi, '<\\/script');
const single = html
  .replace('<!--HTML_ATTRS-->', '')
  .replace('<!--HEAD-->', () => singleHead)
  .replace('<!--BODY_END-->', () => `<script>\n${safeJs}</script>`);
await writeFile(path.join(root, 'dist-single', 'ppl-tracker.html'), single);

console.log(`built site/ (cache ${version}) and dist-single/ppl-tracker.html (${(single.length / 1024).toFixed(1)} KB)`);
