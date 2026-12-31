// Renders each essay's built page to a shareable PDF via headless
// Chrome over CDP (puppeteer-core, system browser). The theme's
// @media print rules hide site chrome (nav/sidebar/outline/chip) and
// force light colors, so the output reads as a clean document. Runs
// after `vitepress build`; writes dist/essays/<slug>.pdf so files
// deploy with the site.
//
// Pages are served over a local HTTP server — VitePress emits absolute
// asset paths (/assets/...) that resolve wrong under file:// URLs.

import { readdir, readFile } from 'node:fs/promises';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { execSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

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

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  pipe: true, // Edge refuses a remote-debugging port; pipes pass locally
  // CI runners need the sandbox off; harmless locally. No explicit
  // user-data-dir — puppeteer manages a temp profile, and Edge refuses
  // CDP when handed a foreign one.
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage',
    '--no-proxy-server'],
  protocolTimeout: 120000,
});

async function printPage(slug, out) {
  const page = await browser.newPage();
  const problems = [];
  const pending = new Map();
  page.on('request', r => pending.set(r.url(), r.resourceType()));
  page.on('requestfinished', r => pending.delete(r.url()));
  page.on('requestfailed', r => { pending.delete(r.url()); problems.push(`reqfail ${r.url().slice(0, 80)} ${r.failure()?.errorText}`); });
  page.on('pageerror', e => problems.push(`pageerror ${String(e).slice(0, 120)}`));
  await page.setRequestInterception(true);
  page.on('request', r => {
    // Kill external http(s) fetches (analytics etc.) — a stalled egress
    // request holds networkidle and the print pipeline hangs.
    const u = new URL(r.url());
    if ((u.protocol !== 'http:' && u.protocol !== 'https:') ||
        u.hostname === '127.0.0.1' || u.hostname === 'localhost') r.continue();
    else r.abort();
  });
  try {
    await page.goto(`${base}/interference/essays/${slug}.html`,
      { waitUntil: 'load', timeout: 60000 });
    // PDF viewers don't play embedded media — add a clickable link to
    // the narrated mp3 instead.
    await page.evaluate(s => {
      // same-origin links print as localhost URLs — repoint to the site
      for (const a of document.querySelectorAll('a[href^="/"], a[href^="http://127.0.0.1"]'))
        a.href = 'https://planckfield.site' + new URL(a.href).pathname;
      const el = document.createElement('p');
      el.style.cssText = 'font-size:12px;color:#555;border:1px solid #ccc;border-radius:6px;padding:8px 12px;';
      el.innerHTML = `\u{1F3A7} Narrated audio: <a href="https://planckfield.site/audio/${s}.mp3">planckfield.site/audio/${s}.mp3</a>`;
      document.querySelector('.vp-doc h1')?.after(el);
    }, slug);
    await page.emulateMediaType('print');
    await page.pdf({ path: out, printBackground: true,
      margin: { top: '0.75in', bottom: '0.75in', left: '0.8in', right: '0.8in' },
      displayHeaderFooter: true, headerTemplate: '<div></div>',
      footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888;"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
    console.log(`${slug}.pdf — ${statSync(out).size >> 10} KB`);
  } catch (err) {
    const stuck = [...pending.entries()].slice(0, 3).map(([u, t]) => `pending(${t}) ${u.slice(0, 60)}`);
    throw new Error(`${err.message.slice(0, 120)}${problems.length ? ` | ${problems.slice(0, 3).join(' | ')}` : ''}${stuck.length ? ` | ${stuck.join(' | ')}` : ''}`);
  } finally {
    await page.close();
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
  try {
    await printPage(slug, path.resolve(OUT_DIR, `${slug}.pdf`));
  } catch (err) {
    console.error(`FAIL ${slug}: ${err.message.slice(0, 240)}`);
    failures++;
  }
}
await browser.close();
server.close();
process.exit(failures ? 1 : 0);
