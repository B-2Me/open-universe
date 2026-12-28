import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { pathToFileURL } from 'url';
import { remark } from 'remark';
import * as mm from 'music-metadata';
import decode from 'audio-decode';
import { execSync } from 'child_process';

// TTS endpoints, tried in order — the primary is a single server that
// big inputs can crash, so an optional secondary turns a dead-backend
// run into a failover. KOKORO_FALLBACK_URL enables it. Raw fetch, not
// the OpenAI SDK: the SDK always sends Authorization, and the fallback
// host 500s on any Bearer header — plus the SDK's hidden auto-retries
// are wasted on a dying backend. KOKORO_FALLBACK_KEY is sent only if set.
const makeTts = ({ baseURL, apiKey, maxChars = Infinity }) => {
  const send = async (input) => {
    const res = await fetch(`${baseURL}/audio/speech`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify({ model: 'kokoro', voice: 'af_bella', input }),
    });
    if (!res.ok) {
      throw new Error(`${res.status} ${(await res.text().catch(() => '')).slice(0, 200)}`);
    }
    return Buffer.from(await res.arrayBuffer());
  };
  // Some upstreams cap input size (the current fallback 429s north of
  // ~3000 chars): bisect oversized input on the ' ... ' seam nearest the
  // midpoint — never inside a node — and concatenate the mp3s.
  return async function call(input) {
    if (input.length <= maxChars) return send(input);
    const mid = input.length / 2;
    let best = -1;
    for (let i = input.indexOf(' ... '); i !== -1; i = input.indexOf(' ... ', i + 5)) {
      if (Math.abs(i - mid) < Math.abs((best < 0 ? i : best) - mid)) best = i;
    }
    if (best <= 0) return send(input); // no seam — can't split safely
    const left = await call(input.slice(0, best));
    const right = await call(input.slice(best + 5));
    return Buffer.concat([left, right]);
  };
};

const ttsEndpoints = [
  makeTts({
    baseURL: process.env.KOKORO_BASE_URL || 'https://voice.i.rickey.io/v1',
    apiKey: process.env.KOKORO_API_KEY || 'open-universe-build',
  }),
];
if (process.env.KOKORO_FALLBACK_URL) {
  ttsEndpoints.push(makeTts({
    baseURL: process.env.KOKORO_FALLBACK_URL,
    apiKey: process.env.KOKORO_FALLBACK_KEY || '',
    maxChars: Number(process.env.KOKORO_FALLBACK_MAXCHARS || 1500),
  }));
}
let preferredEndpoint = 0; // whichever endpoint last succeeded is tried first

const CONTENT_DIR = './docs';
const AUDIO_OUT_DIR = './docs/public/audio';
const SYNC_MAP_DIR = './docs/public/audio/sync-maps';

// Count of consecutive TTS chunks that exhausted every retry — the
// backend-died circuit breaker (see the tts() helper in processFile).
let deadBackendStrikes = 0;

// Sync-map timing scheme version, recorded in the .hash sidecar as
// "vN:<textHash>". Bumping N forces a map-only realign (no TTS regen)
// on the next run; a bare legacy hash realigns too since the map is v1.
const MAP_VERSION = 'v3';

// --- Measured-alignment sync -------------------------------------------------
// Nodes are joined by ' ... ' which TTS voices as real pauses, plus the mp3
// has lead/trail encoder silence. The old map spread totalDuration across
// nodes by char count alone, smearing that silence inside node windows so
// every highlight fired early. Now we decode the mp3, find the actual
// silence gaps, and snap each node's expected boundary to the nearest gap:
// node windows become real speech edges.

const WIN = 2048, HOP = 1024;      // 46ms window / 23ms hop @44.1k
const SIL_FLOOR = 0.04;            // silence = RMS below 4% of peak
const MIN_INTERIOR_SIL = 0.18;     // ' ... ' pauses run ~0.3-1s
const MIN_EDGE_SIL = 0.03;         // lead/trail padding: any clear run
const SNAP_MAX = 1.5;              // refuse to snap a boundary further than this

function silenceIntervals(pcm, sr) {
  const dur = pcm.length / sr;
  let peak = 0;
  const rms = [];
  for (let i = 0; i + WIN <= pcm.length; i += HOP) {
    let s = 0;
    for (let j = i; j < i + WIN; j++) s += pcm[j] * pcm[j];
    const v = Math.sqrt(s / WIN);
    rms.push(v);
    if (v > peak) peak = v;
  }
  const floor = peak * SIL_FLOOR;
  const sil = [];
  let run = -1;
  const close = (end) => {
    const atEdge = run <= HOP / sr || end >= dur - HOP / sr;
    if (end - run >= (atEdge ? MIN_EDGE_SIL : MIN_INTERIOR_SIL))
      sil.push({ start: run, end });
    run = -1;
  };
  for (let i = 0; i < rms.length; i++) {
    const t = i * HOP / sr;
    if (rms[i] < floor) { if (run < 0) run = t; }
    else if (run >= 0) close(t);
  }
  if (run >= 0) close(dur);
  return sil;
}

function alignNodes(nodes, sil, dur) {
  // Speech segments = complement of silences.
  const segs = [];
  let prev = 0;
  for (const s of sil) { if (s.start > prev) segs.push({ start: prev, end: s.start }); prev = s.end; }
  if (prev < dur) segs.push({ start: prev, end: dur });
  if (!segs.length) return null;

  // Expected boundaries by char proportion (same anchor as before).
  const totalChars = nodes.reduce((a, n) => a + n.charCount, 0);
  const expected = [];
  let cum = 0;
  for (let i = 0; i < nodes.length - 1; i++) {
    cum += nodes[i].charCount;
    expected.push(dur * cum / totalChars);
  }

  // Gap candidates for boundaries: interior silences (lead/trail can't
  // split two nodes).
  const gaps = [];
  for (let j = 0; j + 1 < segs.length; j++) gaps.push({ start: segs[j].end, end: segs[j + 1].start });

  // Greedy in-order snap: each expected boundary claims the unused gap
  // nearest to it within SNAP_MAX; otherwise it stays proportional.
  const bounds = [segs[0].start];
  let gi = 0;
  let lastBound = segs[0].start;
  for (const e of expected) {
    let best = -1, bd = Infinity;
    for (let g = gi; g < gaps.length; g++) {
      const mid = (gaps[g].start + gaps[g].end) / 2;
      if (mid <= lastBound) continue;
      const d = Math.abs(mid - e);
      if (d < bd) { bd = d; best = g; }
      else if (mid > e) break;
    }
    if (best >= 0 && bd <= SNAP_MAX) {
      bounds.push(gaps[best]);
      lastBound = gaps[best].end;
      gi = best + 1;
    } else {
      bounds.push(e);
      lastBound = e;
    }
  }
  bounds.push(segs[segs.length - 1].end);

  return nodes.map((n, i) => {
    const b = bounds[i + 1];
    return {
      text: n.originalText,
      start: Number((typeof bounds[i] === 'object' ? bounds[i].end : bounds[i]).toFixed(3)),
      end: Number((typeof b === 'object' ? b.start : b).toFixed(3)),
    };
  });
}

function proportionalNodes(nodes, dur) {
  const totalChars = nodes.reduce((a, n) => a + n.charCount, 0);
  let t = 0;
  return nodes.map(n => {
    const end = t + dur * n.charCount / totalChars;
    const e = { text: n.originalText, start: Number(t.toFixed(3)), end: Number(end.toFixed(3)) };
    t = end;
    return e;
  });
}

// Boundary snapping can cross neighbors on tight gaps, producing
// inverted or regressing windows — enforce a monotonic non-overlapping
// tiling: each window starts no earlier than the previous one ended.
function clampWindows(entries) {
  for (let i = 0; i < entries.length; i++) {
    if (i) entries[i].start = Math.max(entries[i].start, entries[i - 1].end);
    entries[i].end = Math.max(entries[i].end, entries[i].start);
  }
  return entries;
}

async function buildSyncEntries(nodes, mp3Buf, dur) {
  try {
    const { channelData, sampleRate } = await decode(mp3Buf);
    const aligned = alignNodes(nodes, silenceIntervals(channelData[0], sampleRate), channelData[0].length / sampleRate);
    if (aligned) return clampWindows(aligned);
  } catch (e) { /* decode/analysis failure → fall through */ }
  console.warn('  sync map falling back to proportional timing');
  return clampWindows(proportionalNodes(nodes, dur));
}
// -----------------------------------------------------------------------------

// Helper to get the actual Git commit time (returns milliseconds)
function getGitCommitTimeMs(filePath) {
  try {
    const result = execSync(`git log -1 --format=%ct -- "${filePath}"`, { stdio: 'pipe', encoding: 'utf-8' }).trim();
    return result ? parseInt(result, 10) * 1000 : null;
  } catch (e) {
    return null; // Fails gracefully if the file isn't in git yet
  }
}

// Recursively extract text, deliberately ignoring HTML/Vue component nodes
function extractText(node) {
  if (node.type === 'html') return ''; 
  if (node.value) return node.value;
  if (node.children) return node.children.map(extractText).join('');
  return '';
}

function getRenderableNodes(node, nodes = []) {
  if (!node) return nodes;

  if (node.type === 'heading' || node.type === 'paragraph') {
    nodes.push(node);
  } else if (node.type === 'listItem') {
    const hasBlockChild = node.children && node.children.some(c => c.type === 'paragraph' || c.type === 'heading');
    if (!hasBlockChild) {
      nodes.push(node);
    }
    if (node.children) {
      for (const child of node.children) {
        getRenderableNodes(child, nodes);
      }
    }
  } else if (node.children) {
    for (const child of node.children) {
      getRenderableNodes(child, nodes);
    }
  }
  return nodes;
}

// Generic LaTeX -> spoken English. Opt-in per page via
// `audio_math: true` frontmatter — the mathMap below remains the
// manual override layer for idioms that need exact phrasing.
function latexToSpeech(text) {
  let s = text;

  const greek = {
    alpha:'alpha',beta:'beta',gamma:'gamma',delta:'delta',epsilon:'epsilon',
    zeta:'zeta',eta:'eta',theta:'theta',iota:'iota',kappa:'kappa',lambda:'lambda',
    mu:'mu',nu:'nu',xi:'xi',pi:'pi',rho:'rho',sigma:'sigma',tau:'tau',
    upsilon:'upsilon',phi:'phi',chi:'chi',psi:'psi',omega:'omega',
    Delta:'delta',Gamma:'gamma',Theta:'theta',Lambda:'lambda',Xi:'xi',
    Pi:'pi',Sigma:'sigma',Phi:'phi',Psi:'psi',Omega:'omega'
  };

  const ops = {
    '\\times':'times', '\\cdot':'times', '\\div':'divided by',
    '\\pm':'plus or minus', '\\approx':'approximately', '\\neq':'not equal to',
    '\\le':'less than or equal to', '\\leq':'less than or equal to',
    '\\ge':'greater than or equal to', '\\geq':'greater than or equal to',
    '\\propto':'proportional to', '\\infty':'infinity', '\\sum':'the sum of',
    '\\prod':'the product of', '\\int':'the integral of', '\\partial':'partial',
    '\\nabla':'nabla', '\\to':'to', '\\rightarrow':'goes to',
    '\\leftarrow':'comes from', '\\Rightarrow':'implies', '\\in':'in',
    '\\mathbb{R}':'the reals', '\\mathbb{C}':'the complex numbers',
    '\\mathbb{Z}':'the integers', '\\mathbb{N}':'the naturals',
    '\\hbar':'h-bar', '\\ell':'l', '\\circ':'degrees'
  };

  // \frac{a}{b} -> "a over b" (iterate for nesting)
  for (let i = 0; i < 3; i++) {
    const before = s;
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 over $2 ');
    if (s === before) break;
  }
  // \sqrt{a} -> "square root of a"
  s = s.replace(/\\sqrt\{([^{}]*)\}/g, ' square root of $1 ');
  // \mathbb{X} handled via ops map; \operatorname{...}/\mathrm{...} unwrap
  s = s.replace(/\\(?:mathrm|operatorname|text|mathit|mathbf|mathrm)\{([^{}]*)\}/g, '$1');
  // operator names
  for (const [k, v] of Object.entries(ops)) {
    s = s.split(k).join(` ${v} `);
  }
  // greek commands (longest first so \Delta beats \delta-prefix issues)
  for (const [k, v] of Object.entries(greek).sort((a,b)=>b[0].length-a[0].length)) {
    s = s.replace(new RegExp(`\\\\${k}\\b`, 'g'), ` ${v} `);
  }
  // sub/superscripts: x_{a b} -> "x sub a b"; x^{a b} -> "x to the a b"
  s = s.replace(/_\{([^{}]*)\}/g, ' sub $1 ');
  s = s.replace(/\^\{([^{}]*)\}/g, ' to the $1 ');
  s = s.replace(/_([A-Za-z0-9])/g, ' sub $1');
  s = s.replace(/\^([A-Za-z0-9])/g, ' to the $1');
  // leftover latex commands -> drop the backslash, keep the name
  s = s.replace(/\\([a-zA-Z]+)/g, ' $1 ');
  // braces and math delimiters
  s = s.replace(/[{}$]|\\\(|\\\)|\\\[|\\\]/g, ' ');
  return s;
}

function sanitizeTextForTTS(text, useMath = false) {
  let sanitized = useMath ? latexToSpeech(text) : text;

  // 1. Translate LaTeX Formulas to Phonetic English
  const mathMap = {
    'F = T \\frac{\\Delta S}{\\Delta x}': 'F equals T times the change in S over the change in X',
    'C_{max}^2 = C_s^2 + C_i^2': 'C max squared equals C S squared plus C I squared',
    'E_{received} = E_{emitted} e^{-\\mu d}': 'E received equals E emitted, times E to the negative mu D',
    '\\Phi = \\tau \\cdot \\Delta_{mod}(s_1, s_2)': 'Phi equals tau times the modular change between S one and S two',
    'Y_{act} = (N_{nodes} \\cdot \\tau_{knot}) \\times \\Omega_{max}': 'Y act equals N nodes times tau knot, multiplied by Omega max',
    'E=mc^2': 'E equals M C squared',
    'C_{max}': 'C max',
    'C_s': 'C S',
    'C_i': 'C I',
    '\\Delta S': 'delta S',
    '\\Delta x': 'delta X',
    '\\Omega_{max}': 'Omega max'
  };

  for (const [formula, spoken] of Object.entries(mathMap)) {
    const escapedFormula = formula.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
    const regex = new RegExp(`\\$*${escapedFormula}\\$*`, 'g');
    sanitized = sanitized.replace(regex, spoken);
  }

  // 2. Translate Roman Numerals
  const romanMap = {
    'I': 'One', 'II': 'Two', 'III': 'Three', 'IV': 'Four', 'V': 'Five',
    'VI': 'Six', 'VII': 'Seven', 'VIII': 'Eight', 'IX': 'Nine', 'X': 'Ten',
    'XI': 'Eleven', 'XII': 'Twelve', 'XIII': 'Thirteen', 'XIV': 'Fourteen',
    'XV': 'Fifteen', 'XVI': 'Sixteen', 'XVII': 'Seventeen', 'XVIII': 'Eighteen',
    'XIX': 'Nineteen', 'XX': 'Twenty'
  };
  
  sanitized = sanitized.replace(/^([^a-zA-Z0-9]*)(I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII|XIII|XIV|XV|XVI|XVII|XVIII|XIX|XX)\.\s/g, (match, prefix, numeral) => {
    return `${prefix}${romanMap[numeral]}. `;
  });

  // 3. Strip HTML Tags
  sanitized = sanitized.replace(/<[^>]+>/g, '');
  
  // 4. Clean up any remaining isolated dollar signs
  sanitized = sanitized.replace(/\$/g, '');

  return sanitized.trim();
}

// Pages that get no narration: the landing hero and the live
// instruments (the Tools — simulators, not prose).
const SKIP = new Set(['loom-demo', 'wake-demo', 'ember-demo', 'mill-demo', 'hopfion-zoo']);

// Redirect stubs (docs/*.md with `redirect:` frontmatter — the short
// share URLs) emit a one-line bounce page, not prose. Skipping them
// keeps the flat mp3 namespace free of alias pages and saves a TTS
// call per stub. Same marker the config's readingOrder guard skips.
const isRedirectStub = (head) => /^redirect:/m.test(head.slice(0, 800));

// Pre-parse normalization: frontmatter off, and `:::` VitePress
// container fences dropped — they are structure, not prose: narrating
// them reads "colon colon colon" aloud and their <details> wrappers
// have no sync-map element, which desyncs highlight pairing.
const proseSource = (c) =>
  c.replace(/^[\s﻿]*---\r?\n[\s\S]*?\r?\n---/, '')
   .replace(/^:{3,}[^\n]*$/gm, '');

// Output naming follows the audio: frontmatter when present — the flat
// /audio/ namespace can't disambiguate duplicate page basenames (the two
// ontology.md files), so pages pick a distinct mp3 name in frontmatter
// and the sync map/hash artifacts key off the same name.
function resolveAudioName(content, filename) {
  const m = /^[\s\uFEFF]*---\r?\n[\s\S]*?^audio:\s*\/audio\/(\S+)\.mp3/m.exec(content);
  return m ? m[1] : filename;
}

async function processFile(filePath) {
  const filename = path.basename(filePath, '.md');
  if (SKIP.has(filename)) return;

  const content = await fs.readFile(filePath, 'utf-8');
  if (isRedirectStub(content)) return;
  const outName = resolveAudioName(content, filename);

  const finalAudioPath = path.join(AUDIO_OUT_DIR, `${outName}.mp3`);
  const syncMapPath = path.join(SYNC_MAP_DIR, `${outName}.json`);
  const hashPath = path.join(SYNC_MAP_DIR, `${outName}.hash`);

  const useMath = /^audio_math:\s*true/m.test(content);
  const bodyContent = proseSource(content);

  const parsedAST = remark().parse(bodyContent);
  const rawNodes = getRenderableNodes({ children: parsedAST.children });

  // Content-hash skip: the sync map records the hash of the exact text
  // that was narrated, so a cached artifact regenerates only when the
  // prose actually changed — mtime races (CI checkout, cache restore)
  // can't misfire either way.
  const textHash = (() => {
    const h = crypto.createHash('sha256');
    for (const node of rawNodes) h.update(sanitizeTextForTTS(extractText(node), useMath) || '');
    return h.digest('hex').slice(0, 16);
  })();

  // Three states: fully current (hash match → skip), audio current but map
  // stale (text unchanged, map needs realign → decode existing mp3, no TTS),
  // or needs full regen.
  let audioFresh = false;
  try {
    const [prevHash, , ] = await Promise.all([
      fs.readFile(hashPath, 'utf-8'), fs.stat(finalAudioPath), fs.stat(syncMapPath),
    ]);
    const stored = prevHash.trim();
    if (stored === `${MAP_VERSION}:${textHash}`) {
      console.log(`Skipping ${filename} (content + map version unchanged)`);
      return;
    }
    // Bare hash or other-version hash with same text → audio is current.
    if (stored === textHash || stored.endsWith(`:${textHash}`)) audioFresh = true;
  } catch (err) {
    try {
      const mdStat = await fs.stat(filePath);
      const mp3Stat = await fs.stat(finalAudioPath);
      const mdTime = getGitCommitTimeMs(filePath) ?? mdStat.mtimeMs;
      const mp3Time = getGitCommitTimeMs(finalAudioPath) ?? mp3Stat.mtimeMs;
      if (mp3Time >= mdTime) {
        // Audio is fresh; the map still needs the realign pass.
        audioFresh = true;
      }
    } catch (e) { /* missing artifact → generate */ }
  }
  
  const contentNodes = [];

  for (const node of rawNodes) {
    let rawText = extractText(node).replace(/\n/g, ' ');
    let sanitizedText = sanitizeTextForTTS(rawText, useMath);
    
    if (sanitizedText) {
      contentNodes.push({ 
        originalText: sanitizedText, 
        ttsText: sanitizedText,          
        charCount: sanitizedText.length
      });
    }
  }

  if (contentNodes.length === 0) return;

  // The ' ... ' separator is load-bearing twice: it gives the narrator a
  // breath between blocks AND creates the silence gaps buildSyncEntries
  // aligns node boundaries to. It's also the chunk seam: big monolith
  // requests crash the TTS backend (observed: premature close, then a
  // dead-backend 502 cascade), so long pages go up as several requests
  // split only on ' ... ' joins — every chunk boundary is already a
  // narrated pause, so concatenating the mp3s keeps the alignment
  // signal intact.
  const TTS_CHUNK_CHARS = 6000;
  const chunks = [];
  {
    let cur = [], len = 0;
    for (const n of contentNodes) {
      const t = n.ttsText;
      if (cur.length && len + t.length > TTS_CHUNK_CHARS) {
        chunks.push(cur.join(' ... '));
        cur = []; len = 0;
      }
      cur.push(t); len += t.length + 5;
    }
    if (cur.length) chunks.push(cur.join(' ... '));
  }

  // Retry through the backend's restart window — once a request kills
  // it, everything 502s until it comes back (~30-60s observed). Each
  // attempt walks every configured endpoint (a failover, not just a
  // retry); whichever answers stays preferred for the next chunk. But
  // if ALL backends stay dead, don't burn retries on every remaining
  // chunk — after three exhausted attempts run() fails pages fast.
  const tts = async (input) => {
    if (deadBackendStrikes >= 3) {
      throw new Error('TTS backends unreachable — earlier requests exhausted all retries');
    }
    for (let attempt = 1; ; attempt++) {
      let lastErr;
      const order = [preferredEndpoint,
        ...ttsEndpoints.map((_, i) => i).filter(i => i !== preferredEndpoint)];
      for (const idx of order) {
        try {
          const mp3 = await ttsEndpoints[idx](input);
          preferredEndpoint = idx;
          deadBackendStrikes = 0;
          return mp3;
        } catch (err) { lastErr = err; }
      }
      if (attempt >= 8) { deadBackendStrikes++; throw lastErr; }
      const wait = Math.min(60000, 5000 * attempt);
      console.warn(`  TTS attempt ${attempt} failed on all endpoints (${String(lastErr.message).slice(0, 80)}); retrying in ${wait / 1000}s`);
      await new Promise(r => setTimeout(r, wait));
    }
  };

  await fs.mkdir(AUDIO_OUT_DIR, { recursive: true });
  await fs.mkdir(SYNC_MAP_DIR, { recursive: true });

  // Atomic commit: generate + analyze first, write to .tmp, then rename.
  // A TTS/decode failure or mid-write crash must never replace a working
  // (mp3, map) pair — stale audio beats no audio.
  const tmpAudio = finalAudioPath + '.tmp';
  const tmpMap = syncMapPath + '.tmp';
  try {
    let buffer, parts;
    if (audioFresh) {
      console.log(`Realigning sync map for ${filename} (audio current, no TTS call)`);
      buffer = await fs.readFile(finalAudioPath);
    } else {
      console.log(`Generating MP3 & sync map for ${filename} (${contentNodes.length} nodes, ${chunks.length} chunk(s))...`);
      parts = [];
      for (let i = 0; i < chunks.length; i++) {
        if (chunks.length > 1) console.log(`  chunk ${i + 1}/${chunks.length}`);
        parts.push(await tts(chunks[i]));
      }
      buffer = Buffer.concat(parts);
      await fs.writeFile(tmpAudio, buffer);
    }

    // parseBuffer on a concatenated mp3 reports only the first stream's
    // duration — when the audio went up in chunks, sum the per-part
    // durations instead.
    let totalDuration = 0;
    for (const part of parts || [buffer]) {
      totalDuration += (await mm.parseBuffer(part)).format.duration;
    }

    const syncEntries = await buildSyncEntries(contentNodes, buffer, totalDuration);

    await fs.writeFile(tmpMap, JSON.stringify(syncEntries, null, 2));

    // Renames are atomic; hash is written last as the commit marker. A
    // crash between the two renames self-heals next run: the mismatched
    // pair fails the hash check and the realign path rebuilds the map.
    if (!audioFresh) await fs.rename(tmpAudio, finalAudioPath);
    await fs.rename(tmpMap, syncMapPath);
    await fs.writeFile(hashPath, `${MAP_VERSION}:${textHash}\n`);
  } catch (err) {
    await Promise.all([
      fs.unlink(tmpAudio).catch(() => {}),
      fs.unlink(tmpMap).catch(() => {}),
    ]);
    throw err;
  }

  let updatedContent = content;
  if (!updatedContent.includes('audio: ')) {
    updatedContent = updatedContent.replace(
      /^[\s\uFEFF]*---\r?\n([\s\S]*?)\r?\n---/, 
      `---\n$1\naudio: /audio/${outName}.mp3\n---`
    );
    await fs.writeFile(filePath, updatedContent);
  }

  console.log(`Successfully generated audio and sync map for ${filename}`);
}

// Recursive walk — section pages like docs/interference/*.md are prose
// too and deserve narration. Basenames must stay unique: <name>.mp3 is
// flat inside docs/public/audio/.
async function* walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'public' || entry.name === 'node_modules') continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else if (entry.name.endsWith('.md')) yield p;
  }
}

async function run() {
  const files = [];
  const outNames = new Map();
  for await (const filePath of walk(CONTENT_DIR)) {
    files.push(filePath);
    const filename = path.basename(filePath, '.md');
    if (SKIP.has(filename)) continue;
    const head = (await fs.readFile(filePath, 'utf-8')).slice(0, 2000);
    if (isRedirectStub(head)) continue;
    const outName = resolveAudioName(head, filename);
    if (!outNames.has(outName)) outNames.set(outName, []);
    outNames.get(outName).push(filePath);
  }
  // A flat output dir means duplicate page basenames collide silently —
  // the second file overwrites the first's mp3 + map + hash. Fail loudly
  // unless frontmatter disambiguates them (audio: /audio/<other>.mp3).
  const dupes = [...outNames.entries()].filter(([, ps]) => ps.length > 1);
  if (dupes.length) {
    throw new Error(`audio output name collision: ${dupes.map(([n, ps]) => `${n} <- ${ps.join(', ')}`).join('; ')}`);
  }
  // One bad page must not starve the rest — a TTS/decode failure used to
  // abort the whole run while the top-level catch still exited 0, so CI
  // shipped deploys with only cache-restored audio. Isolate per page,
  // then report every failure at the end.
  const only = process.argv.find(a => a.startsWith('--only='))?.slice(7);
  const failures = [];
  for (const filePath of files) {
    if (only && !path.basename(filePath, '.md').includes(only)) continue;
    try {
      await processFile(filePath);
    } catch (err) {
      console.error(`FAILED ${filePath}: ${err.message}`);
      failures.push(filePath);
    }
  }
  if (failures.length) {
    console.error(`\n${failures.length} of ${files.length} page(s) failed:`);
    for (const f of failures) console.error(`  ${f}`);
    process.exitCode = 1;
  }
}

// Guard: importing this file (e.g. a test harness) must not trigger a run.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().catch(err => { console.error(err); process.exitCode = 1; });
}

export {
  silenceIntervals, alignNodes, buildSyncEntries, proportionalNodes,
  walk, SKIP, isRedirectStub, resolveAudioName,
  getRenderableNodes, extractText, sanitizeTextForTTS, proseSource, CONTENT_DIR,
  MAP_VERSION,
};
