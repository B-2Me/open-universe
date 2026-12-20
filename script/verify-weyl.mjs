#!/usr/bin/env node
// verify-weyl.mjs — verification bundle for weyl (Engine v4 / v4.0.0).
// One clean pass over every claim docs/weyl-findings.md cites:
//
//   NATIVE   gcc test_weyl — all certs W0..W11 must print ALL CERTS
//            PASS, plus numeric gates on the monograph's headline
//            numbers (W5g 1/gamma, W6 rhoDamp seal, W7 radiation
//            differential, W9 monopole pair, W10 Tsirelson x4,
//            W11 Bell-bound crossing)
//   PARITY   script/weyl/parity.mjs — WEYL PARITY: PASS, i.e. the
//            native and wasm legs print the identical state hash
//            through compact_u1 + spec2 + dress_gauss + desc bridge
//   REV      weyl_gitrev() must match --rev (default: live
//            `git log -1 -- src/weyl.c`, so the gate can't rot)
//
// Usage:  node script/verify-weyl.mjs [--rev=HASH] [--no-native]
//   --rev=H      expected wasm gitrev (substring match)
//   --no-native  skip the docker gcc cert build (wasm paths only)
// Exits non-zero on any FAIL line, non-zero child, or missing signature.
import { spawnSync, execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] ?? '1'] : [a, '1'];
}));
const WANT_REV = args.rev ||
  execFileSync('git', ['log', '-1', '--format=%h', '--', 'src/weyl.c'],
    { cwd: ROOT, encoding: 'utf8' }).trim() || 'nogit';
const SKIP_NATIVE = !!args['no-native'];

let fails = 0;
const t0 = Date.now();
function run(tag, cmd, argv, { cwd = ROOT, sig = [], forbid = [/FAIL/], check = null } = {}) {
  process.stdout.write(`\n=== ${tag} ===\n  $ ${cmd} ${argv.join(' ')}\n`);
  const r = spawnSync(cmd, argv, { cwd, encoding: 'utf8', maxBuffer: 64 << 20 });
  const out = (r.stdout || '') + (r.stderr || '');
  const tail = out.trim().split('\n').slice(-6).join('\n');
  console.log(tail);
  let ok = r.status === 0;
  if (r.error) { ok = false; console.log(`  !! spawn error: ${r.error.message}`); }
  for (const re of forbid) if (re.test(out)) { ok = false; console.log(`  !! forbidden pattern: ${re}`); }
  for (const s of sig) {
    const hit = s instanceof RegExp ? s.test(out) : out.includes(s);
    if (!hit) { ok = false; console.log(`  !! missing signature: "${s}"`); }
  }
  if (check) { const err = check(out); if (err) { ok = false; console.log(`  !! numeric gate: ${err}`); } }
  console.log(`  ${ok ? 'GATE: PASS' : 'GATE: FAIL'}  (${((Date.now() - t0) / 1000).toFixed(0)}s elapsed)`);
  if (!ok) fails++;
  return ok;
}

// ---------- Gate 1: native cert suite (W0-W11) ----------
if (!SKIP_NATIVE) {
  const inner = 'gcc -O2 weyl.c desc_clean.c test_weyl.c -o /tmp/tw -lm && /tmp/tw';
  const check = out => {
    // Banner + final seal
    if (!/weyl M1-M3 certs/.test(out)) return 'wrong banner (expected M1-M3)';
    // W5g: |coh| tracks discrete 1/gamma under sub-Schwinger boost
    if (!/worst=\d/.test(out) && !/dev=\d/.test(out)) return 'no W5g 1/gamma rows';
    // W6: doubled-norm bookkeeping seal, exact integer identity
    const rd = out.match(/booking: Sum rhoDamp0=(\d+) +2\*WHEAT=(\d+)/);
    if (!rd) return 'no rhoDamp booking line';
    if (rd[1] !== rd[2]) return `rhoDamp seal broken: ${rd[1]} != ${rd[2]}`;
    // W7: driven radiation must exceed the undriven ringdown trap
    const drv = out.match(/arm q=1 drive=400: B2_shell=([\d.]+)/);
    const und = out.match(/arm q=1 drive=0: B2_shell=([\d.]+)/);
    if (!drv || !und) return 'no W7 arm lines';
    if (!(+drv[1] > +und[1] + 1000)) return `W7 differential gone: ${drv[1]} vs ${und[1]}`;
    // W8: all three arms audited clean
    if (!/gauss_bad=0\s*$/.test(out.split('\n').find(l => l.includes('dy_rep')) || ''))
      return 'W8 summary gauss_bad != 0';
    // W9: quantized DeGrand-Toussaint monopole pair
    const mon = out.match(/1\.2P plaquette: div\(m\)=([-\d.]+) div\(p\)=([-\d.]+)/);
    if (!mon) return 'no monopole line';
    if (Math.abs(+mon[1] + 1) > 1e-6 || Math.abs(+mon[2] - 1) > 1e-6)
      return `monopole charges off: ${mon[1]}/${mon[2]}`;
    // W10: 4 heralds + 0-kick sanity + separable controls all printed;
    // every herald sector must sit at the Tsirelson bound
    const ts = out.match(/S_cond=2\.8284/g);
    if (!ts || ts.length < 5) return `Tsirelson sectors: ${ts ? ts.length : 0} < 5`;
    const unc = out.match(/S_uncond=([\d.]+)/);
    if (!unc || +unc[1] >= 0.05) return `unconditional S=${unc ? unc[1] : '?'} >= 0.05`;
    // W11: the proper-clock crossing — rest below, boost above S=2
    const pc = out.match(/proper-clock: evF rest=([\d.]+) boost=([\d.]+) +S\(A,B\) rest=([\d.]+) boost=([\d.]+)/);
    if (!pc) return 'no proper-clock line';
    if (!(+pc[2] < +pc[1])) return `evF ordering broken: rest=${pc[1]} boost=${pc[2]}`;
    if (!(+pc[3] < 2.0)) return `rest S=${pc[3]} not below classical bound`;
    if (!(+pc[4] > 2.0)) return `boost S=${pc[4]} not above classical bound`;
    const lc = out.match(/lab-clock: +evF rest=([\d.]+) boost=([\d.]+)/);
    if (!lc || lc[1] !== lc[2]) return 'lab-clock twins diverged';
    return null;
  };
  let ok;
  try {
    execFileSync('docker', ['version'], { stdio: 'ignore' });
    ok = run('NATIVE certs W0-W11 (docker gcc:13)', 'docker',
      ['run', '--rm', '-v', `${ROOT}:/src`, '-w', '/src/src', 'gcc:13', 'sh', '-c', inner],
      { sig: ['ALL CERTS PASS'], check });
  } catch { ok = run('NATIVE certs W0-W11 (local gcc)', 'sh',
      ['-c', `cd src && ${inner}`], { sig: ['ALL CERTS PASS'], check }); }
} else console.log('\n=== NATIVE certs W0-W11 ===\n  skipped (--no-native)');

// ---------- Gate 2: WASM bit-parity ----------
run('WASM parity', 'node', ['script/weyl/parity.mjs'],
  { sig: ['WEYL PARITY: PASS'] });

// ---------- Gate 3: wasm provenance rev ----------
{
  process.stdout.write('\n=== WASM provenance (weyl_gitrev) ===\n');
  const file = resolve(ROOT, 'docs/public/wasm/weyl/weyl.js');
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', '__dirname', '__filename',
    readFileSync(file, 'utf8'))(mod, mod.exports, createRequire(file), dirname(file), file);
  const M = await (mod.exports.createWeyl || mod.exports)({});
  const rev = M.ccall('weyl_gitrev', 'string', [], []);
  const ok = rev.includes(WANT_REV);
  console.log(`  gitrev=${rev}  want ~ ${WANT_REV}`);
  console.log(`  ${ok ? 'GATE: PASS' : 'GATE: FAIL'}`);
  if (!ok) fails++;
}

console.log(`\n${'='.repeat(48)}\nverify-weyl: ${fails === 0 ? 'ALL GATES PASS' : fails + ' GATE(S) FAILED'}  (${((Date.now() - t0) / 60000).toFixed(1)} min)`);
process.exit(fails === 0 ? 0 : 1);
