// Renders each essay's built page to a shareable PDF via headless
// Chrome's --print-to-pdf. The theme's @media print rules hide site
// chrome (nav/sidebar/outline/chip) and force light colors, so the
// output reads as a clean document. Runs after `vitepress build`;
// writes dist/essays/<slug>.pdf so files deploy with the site.
//
// Pages are served over a local HTTP server — VitePress emits absolute
// asset paths (/assets/...) that resolve wrong under file:// URLs.

import { readdir, readFile } from 'node:fs/promises';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { execSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';

const ESSAYS_DIR = './docs/interference/essays';
const DIST = './docs/.vitepress/dist';
const OUT_DIR = path.join(DIST, 'essays');

// First browser found wins; CHROME_PATH overrides. CI provides
// google-chrome via setup-chrome; dev boxes fall back to Edge/Chrome.
function findChrome() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH))
    return process.env.CHROME_PATH;
  for (const name of ['google-chrome', 'chrome', 'chromium', 'msedge']) {
    try {
      const p = execSync(
        process.platform === 'win32' ? `where ${name}` : `which ${name}`,
        { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] },
      ).split('\n')[0].trim();
      if (p && existsSync(p)) return p;
    } catch { /* not on PATH */ }
  }
  for (const p of [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ]) {
    if (existsSync(p)) return p;
  }
  return null;
}

const chrome = findChrome();
if (!chrome) {
  console.error('no Chrome/Edge binary found — set CHROME_PATH');
  process.exit(1);
}
console.log(`using ${chrome}`);
try { console.log(execSync(`"${chrome}" --version`, { encoding: 'utf-8' }).trim()); } catch {}
for (const v of ['http_proxy', 'https_proxy', 'HTTP_PROXY', 'HTTPS_PROXY', 'no_proxy', 'NO_PROXY', 'all_proxy', 'ALL_PROXY'])
  if (process.env[v]) console.log(`${v}=${process.env[v]}`);

// Smoke test: if even about:blank can't print, the problem is the
// browser/environment, not our pages.
{
  const smoke = path.join(tmpdir(), 'smoke.pdf');
  const r = spawnSync(chrome, [
    '--headless', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage',
    `--print-to-pdf=${smoke}`, 'about:blank',
  ], { timeout: 30000 });
  console.log(`smoke: ${existsSync(smoke) ? `${statSync(smoke).size}B pdf` : `no pdf (status ${r.status}, signal ${r.signal})`}`);
}

const pages = (await readdir(ESSAYS_DIR))
  .filter(f => f.endsWith('.md'))
  .map(f => f.replace(/\.md$/, ''));

mkdirSync(OUT_DIR, { recursive: true });

// Minimal static server for dist/ — enough for the print run.
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.join(path.resolve(DIST), url === '/' ? 'index.html' : url);
  if (!file.startsWith(path.resolve(DIST)) || !existsSync(file) || statSync(file).isDirectory()) {
    res.writeHead(404); res.end(); return;
  }
  const ext = path.extname(file);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  if (ext === '.html') {
    // drop external script tags (umami analytics) — a stalled fetch on CI
    // egress holds the page-load event and --print-to-pdf hangs forever
    readFile(file, 'utf-8').then(html => {
      res.end(html.replace(/<script\b[^>]*\bsrc=["']https?:\/\/[^>]*>\s*<\/script>/g, ''));
    });
  } else {
    createReadStream(file).pipe(res);
  }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
async function printPage(slug, out, fastFlags) {
  // Fresh profile dir per call: if Edge/Chrome sees a locked profile it
  // delegates to the running instance and exits before the PDF lands.
  const profile = mkdtempSync(path.join(tmpdir(), 'essay-pdf-'));
  try {
    const res = spawnSync(chrome, [
      '--headless', '--disable-gpu', '--no-pdf-header-footer',
      // CI runners need the sandbox off; harmless locally.
      '--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage',
      // never route through a proxy — proxy-config resolution is a
      // suspect for the runner-only page-load stall
      '--no-proxy-server',
      // belt for the strip above: any stray external fetch fails fast
      // (MAP * also matches IP literals, so exclude the loopback)
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
      // Edge's --headless=new exits silently under some profile setups;
      // classic headless prints reliably on both Edge and Chrome.
      `--user-data-dir=${profile}`,
      // let JS finish (MathJax layout) before the print snapshot
      ...(fastFlags ? [] : ['--virtual-time-budget=20000']),
      `--print-to-pdf=${out}`,
      `${base}/interference/essays/${slug}.html`,
    ], { timeout: 120000 });
    // Edge occasionally returns before the write flushes; poll briefly.
    let size = 0;
    for (let i = 0; i < 40 && !size; i++) {
      await new Promise(r => setTimeout(r, 500));
      try { size = statSync(out).size; } catch { /* not written yet */ }
    }
    if (!size) {
      const tail = (res.stderr || '').toString().trim().split('\n').slice(-5).join(' | ');
      throw new Error(`no pdf (exit ${res.status}): ${tail || 'no stderr'}`);
    }
    console.log(`${slug}.pdf — ${size >> 10} KB`);
  } finally {
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); }
    catch { /* Edge still holds the dir briefly — temp files are harmless */ }
  }
}

let failures = 0;
for (const slug of pages) {
  const htmlPath = path.resolve(DIST, 'interference/essays', `${slug}.html`);
  if (!existsSync(htmlPath)) {
    console.error(`SKIP ${slug} — no built page (run vitepress build first)`);
    failures++;
    continue;
  }
  const out = path.resolve(OUT_DIR, `${slug}.pdf`);
  // Attempt 2 drops --virtual-time-budget — also rules out a virtual
  // clock stall. Edge/Chrome also occasionally delegates to a stale
  // instance and exits without printing, which a retry absorbs.
  for (let attempt = 1; ; attempt++) {
    try {
      await printPage(slug, out, attempt >= 2);
      if (attempt >= 2) console.log(`  (printed without virtual-time-budget)`);
      break;
    } catch (err) {
      if (attempt >= 2) {
        console.error(`FAIL ${slug}: ${err.message.slice(0, 200)}`);
        failures++;
        break;
      }
      console.error(`retry ${slug}: ${err.message.slice(0, 120)}`);
    }
  }
}
server.close();
process.exit(failures ? 1 : 0);
