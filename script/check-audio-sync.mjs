// Validates sync-map ↔ DOM parity for every narrated page.
//
// The drift class this catches: StickyAudioPlayer pairs map entries with
// DOM elements by index — one map entry per narrated AST node, one per
// DOM element matching the shared selector. Any element class counted on
// one side but not the other shifts every later highlight by one
// segment (tables and display math once made highlights run early;
// image-only paragraphs made them run late).
//
// Layers per page:
//   1. narratable-node count (the pipeline's own extraction) ==
//      sync elements in the BUILT html (docs/.vitepress/dist)
//   2. if docs/public/audio/sync-maps/<name>.json exists: entry count
//      == DOM count
//   3. map sanity: monotonically increasing windows, last end <= mp3
//      duration + slack (when the mp3 exists — music-metadata)
//
// Artifact freshness matters: a map whose .hash sidecar doesn't match
// the current narrated text + MAP_VERSION is stale (Kokoro hasn't
// refreshed it — e.g. backend down). Stale artifacts print WARN but do
// not fail — a TTS outage must not gate deploys. Only a current map
// that mismatches is a real drift bug and exits 1.
//
// Run after `vitepress build docs` (and after generate-audio for the
// artifact checks). Exits 1 on any current-artifact mismatch.

import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { remark } from 'remark';
import { parseHTML } from 'linkedom';
import { parseFile as parseAudio } from 'music-metadata';
import { collectSyncElements } from '../docs/.vitepress/lib/sync-elements.mjs';
import {
  walk, SKIP, isRedirectStub, resolveAudioName,
  getRenderableNodes, extractText, sanitizeTextForTTS, proseSource, CONTENT_DIR,
  MAP_VERSION,
} from './kokoro-pipeline.js';

const DIST = './docs/.vitepress/dist';
const SYNC_MAP_DIR = './docs/public/audio/sync-maps';
const AUDIO_DIR = './docs/public/audio';
const END_SLACK = 0.75; // encoder tail silence can run past the last node
const ONLY = process.argv[2]; // optional basename filter for debugging

const stripFrontmatter = proseSource; // same normalization as the pipeline

let failures = 0, checked = 0, mapsChecked = 0, staleMaps = 0;

for await (const filePath of walk(CONTENT_DIR)) {
  const filename = path.basename(filePath, '.md');
  if (SKIP.has(filename)) continue;
  if (ONLY && filename !== ONLY) continue;
  const content = await readFile(filePath, 'utf-8');
  if (isRedirectStub(content)) continue;

  // AST side — identical extraction to kokoro-pipeline.processFile.
  const useMath = /^audio_math:\s*true/m.test(content);
  const ast = remark().parse(stripFrontmatter(content));
  const narratable = getRenderableNodes({ children: ast.children })
    .filter(n => sanitizeTextForTTS(extractText(n).replace(/\n/g, ' '), useMath))
    .length;

  // DOM side — the actual built page, not a re-render.
  const rel = path.relative(CONTENT_DIR, filePath).replace(/\\/g, '/');
  const distPath = path.join(DIST, rel.replace(/\.md$/, '.html'));
  if (!existsSync(distPath)) {
    console.log(`SKIP ${rel} — no built page (run vitepress build first)`);
    continue;
  }
  const html = await readFile(distPath, 'utf-8');
  const { document } = parseHTML(html);
  const domEls = collectSyncElements(document);
  const domCount = domEls.length;

  checked++;
  if (narratable !== domCount) {
    failures++;
    console.log(`FAIL ${rel}: ${narratable} narrated nodes vs ${domCount} DOM elements`);
    // Diff the two sequences to show which side has unpaired items.
    const nodeTexts = getRenderableNodes({ children: ast.children })
      .map(n => sanitizeTextForTTS(extractText(n).replace(/\n/g, ' '), useMath))
      .filter(Boolean);
    const elTexts = domEls.map(el => el.textContent.replace(/\s+/g, ' ').trim());
    let i = 0, j = 0, shown = 0;
    const LIMIT = ONLY ? 40 : 6;
    while (i < nodeTexts.length && j < elTexts.length && shown < LIMIT) {
      const a = nodeTexts[i].slice(0, 28).toLowerCase();
      const b = elTexts[j].slice(0, 28).toLowerCase();
      if (a === b || a.startsWith(b.slice(0, 20)) || b.startsWith(a.slice(0, 20))) { i++; j++; continue; }
      if (j + 1 < elTexts.length && nodeTexts[i].slice(0, 28).toLowerCase() === elTexts[j + 1].slice(0, 28).toLowerCase()) {
        console.log(`  dom-extra "${elTexts[j].slice(0, 70)}" <${domEls[j].tagName.toLowerCase()}>`); j++; shown++; continue;
      }
      if (i + 1 < nodeTexts.length && nodeTexts[i + 1].slice(0, 28).toLowerCase() === b) {
        console.log(`  node-extra "${nodeTexts[i].slice(0, 70)}"`); i++; shown++; continue;
      }
      console.log(`  mismatch node="${nodeTexts[i].slice(0, 45)}" el="${elTexts[j].slice(0, 45)}"`);
      i++; j++; shown++;
    }
    for (let k = i; k < nodeTexts.length && shown < LIMIT; k++, shown++)
      console.log(`  node-extra(tail) "${nodeTexts[k].slice(0, 70)}"`);
    for (let k = j; k < elTexts.length && shown < LIMIT; k++, shown++)
      console.log(`  dom-extra(tail) "${elTexts[k].slice(0, 70)}" <${domEls[k].tagName.toLowerCase()}>`);
  }

  // Artifact layer — only when the pipeline has produced a map.
  const outName = resolveAudioName(content, filename);
  const mapPath = path.join(SYNC_MAP_DIR, `${outName}.json`);
  const mp3Path = path.join(AUDIO_DIR, `${outName}.mp3`);
  const hashPath = path.join(SYNC_MAP_DIR, `${outName}.hash`);
  if (!existsSync(mapPath)) {
    console.log(`WARN ${rel}: no sync map artifact yet`);
    continue;
  }

  // Stale-vs-current: the .hash sidecar records vN:<sha256 of the exact
  // narrated text>. A map whose hash predates the current text — or whose
  // version predates the current alignment scheme — is an artifact Kokoro
  // hasn't refreshed yet (e.g. backend down): report as warnings, since a
  // TTS outage must not gate the deploy. A CURRENT map that mismatches is
  // a genuine drift bug and fails the build.
  const rawNodes = getRenderableNodes({ children: ast.children });
  const h = createHash('sha256');
  for (const n of rawNodes) h.update(sanitizeTextForTTS(extractText(n), useMath) || '');
  const textHash = h.digest('hex').slice(0, 16);
  const stored = existsSync(hashPath) ? (await readFile(hashPath, 'utf-8')).trim() : '';
  const stale = stored !== `${MAP_VERSION}:${textHash}`;
  const report = stale
    ? (msg) => console.log(`WARN ${msg} (stale artifact: ${stored || 'no hash'})`)
    : (msg) => { console.log(`FAIL ${msg}`); failures++; };
  if (!stale) mapsChecked++; else staleMaps++;

  const map = JSON.parse(await readFile(mapPath, 'utf-8'));
  if (map.length !== domCount)
    report(`${outName}.json: ${map.length} entries vs ${domCount} DOM elements`);

  let prevEnd = -Infinity;
  for (const [i, e] of map.entries()) {
    // end == start is legal: a node with no own speech collapses to a
    // zero-width window after clamping — it simply never highlights.
    if (!(e.start >= 0 && e.end >= e.start))
      report(`${outName}.json[${i}]: bad window ${e.start}–${e.end}`);
    if (e.start < prevEnd - 0.05)
      report(`${outName}.json[${i}]: overlaps previous window`);
    prevEnd = e.end;
  }

  if (existsSync(mp3Path)) {
    try {
      const { format } = await parseAudio(mp3Path);
      if (map.length && map[map.length - 1].end > format.duration + END_SLACK)
        report(`${outName}.json: last end ${map[map.length - 1].end}s > mp3 ${format.duration.toFixed(2)}s`);
    } catch {
      console.log(`WARN ${outName}.mp3: unreadable, duration check skipped`);
    }
  }
}

console.log(`\n${checked} pages checked, ${mapsChecked} current sync maps validated${staleMaps ? `, ${staleMaps} stale` : ''}, ${failures} failure(s)`);
process.exit(failures ? 1 : 0);
