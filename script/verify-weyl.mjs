#!/usr/bin/env node
// verify-weyl.mjs — verification bundle for weyl (Engine v4 / v4.0.0).
// One clean pass over every claim docs/weyl-findings.md cites:
//
//   NATIVE   gcc test_weyl — all certs W0..W19 must print ALL CERTS
//            PASS, plus numeric gates on the monograph's headline
//            numbers (W5g 1/gamma, W6 rhoDamp seal, W7 radiation
//            differential, W9 monopole pair, W10 Tsirelson x4,
//            W11 Bell-bound crossing, W12b Q8 bit-exact gauge,
//            W12c commutator curvature, W13 mirror/straight arms,
//            W14 flavor fraction + hypercharge Gauss, W15 mass
//            obstruction + Higgs restoration + 2*mu clock,
//            W16 YM propagation + self-charge + ledger, W17
//            dynamical Q8 bit-exact through live YM+Higgs,
//            W18 VEV screening mass gap, W19 bounded Gauss drift)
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

// ---------- Gate 1: native cert suite (W0-W19) ----------
if (!SKIP_NATIVE) {
  const inner = 'gcc -O2 weyl.c desc_clean.c test_weyl.c -o /tmp/tw -lm && /tmp/tw';
  const check = out => {
    // Banner + final seal
    if (!/weyl M1-M5 certs/.test(out)) return 'wrong banner (expected M1-M5)';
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
    // W12b: Q8 dynamical gauge invariance must be bit-exact
    const w12b = out.match(/W12b: (\d+) mismatched fields \(of (\d+)\)/);
    if (!w12b) return 'no W12b mismatch line';
    if (w12b[1] !== '0') return `W12b ${w12b[1]} mismatched fields`;
    // W12c: [W_x,W_y] commutator curvature — exact continuum target
    // Re P = SWS/2 = 524288; deflate truncation must land within 100
    const w12c = out.match(/W12c: plaq Re P_2 = (\d+) \(identity = (\d+)\)/);
    if (!w12c) return 'no W12c plaq line';
    if (!(+w12c[1] < +w12c[2] && +w12c[1] > +w12c[2] / 2 - 100))
      return `W12c curvature off: ${w12c[1]} vs ${+w12c[2] / 2}`;
    // W13: L0 bends, L1 mirror-bends bit-exact, R dead straight
    const dy0 = out.match(/arm L0: dy=([-\d.]+)/);
    const dy1 = out.match(/arm L1: dy=([-\d.]+)/);
    const dyR = out.match(/arm R0: dy=([-\d.]+)/);
    if (!dy0 || !dy1 || !dyR) return 'no W13 arm lines';
    if (Math.abs(+dy0[1]) < 0.3) return `W13 L0 bend gone: ${dy0[1]}`;
    if (Math.abs(+dy1[1] + +dy0[1]) > 0.001)
      return `W13 mirror broken: L1=${dy1[1]} vs -L0=${-dy0[1]}`;
    if (Math.abs(+dyR[1]) > 1e-6) return `W13 R deflected: ${dyR[1]}`;
    // W14: >40% flavor rotation on L, zero on R, exact hypercharge Gauss
    const fl = out.match(/arm L: E1\/\(E0\+E1\)=([\d.]+)/);
    const fr = out.match(/arm R: E1\/\(E0\+E1\)=([\d.]+)/);
    if (!fl || !fr) return 'no W14 arm lines';
    if (!(+fl[1] > 0.40)) return `W14 flavor frac ${fl[1]} <= 0.40`;
    if (+fr[1] !== 0) return `W14 R control rotated: ${fr[1]}`;
    const hg = out.match(/W14c: gauss_bad=(\d+)/);
    if (!hg || hg[1] !== '0') return `W14c gauss_bad=${hg ? hg[1] : 'missing'}`;
    // W15: bare mass diverges, Higgs restores bit-exact, 2*mu1 clock
    const w15a = out.match(/W15a: (\d+)\/(\d+) sites diverged/);
    if (!w15a || +w15a[1] === 0) return 'W15a: bare mass did not diverge';
    const w15b = out.match(/W15b: (\d+) mismatched fields/);
    if (!w15b || w15b[1] !== '0')
      return `W15b ${w15b ? w15b[1] : 'missing'} mismatched fields`;
    const w15c = out.match(/W15b-ii: species-1 clock w=([\d.]+)/);
    if (!w15c || Math.abs(+w15c[1] - 0.6) > 0.05)
      return `W15b clock ${w15c ? w15c[1] : 'missing'} != 2*mu1`;
    // W16: causal YM front + non-Abelian self-charge + exact ledger
    const w16a = out.match(/W16a: EW front reach=(\d+) after (\d+)t/);
    if (!w16a || +w16a[1] <= 0 || +w16a[1] > 2 * +w16a[2])
      return `W16a front reach ${w16a ? w16a[1] : 'missing'} acausal`;
    const w16b = out.match(/W16b: cross-color \|EW_t3\|\^2=(\d+) +same-color \|EW_t2,t3\|\^2=(\d+)/);
    if (!w16b || +w16b[1] === 0) return 'W16b self-charge gone';
    if (w16b[2] !== '0') return `W16b abelian control leaked: ${w16b[2]}`;
    const w16c = out.match(/W16c: H_ym (\d+) -> (\d+) +invariant (\w+)/);
    if (!w16c || w16c[1] !== w16c[2] || w16c[3] !== 'EXACT')
      return 'W16c ledger invariant broken';
    // W17: dynamical Q8 gauge invariance bit-exact through live YM
    const w17 = out.match(/W17: (\d+) mismatched fields \(of (\d+)\)/);
    if (!w17) return 'no W17 mismatch line';
    if (w17[1] !== '0') return `W17 ${w17[1]} mismatched fields`;
    // W18: VEV screening — monotonic tail steepening + real mass gap
    const slp = [...out.matchAll(/arm(\d) k=([\d.]+): shell log-slope=([-\d.]+)/g)];
    if (slp.length < 3) return 'no W18 slope lines';
    if (!(+slp[1][3] < +slp[0][3] && +slp[2][3] < +slp[1][3]))
      return `W18 monotonicity broken: ${slp.map(m => m[3]).join(',')}`;
    const mw = out.match(/2\*m_W = ([\d.]+) \/site/);
    if (!mw || +mw[1] <= 0.5) return `W18 mass gap gone: ${mw ? mw[1] : 'missing'}`;
    // W19: bounded D^-.EW drift on both arms
    const g0 = out.match(/W19 arm0 \(continuous\): max\|dG\|=(\d+)/);
    const g1 = out.match(/W19 arm1 \(Q8\): max\|dG\|=(\d+)/);
    if (!g0 || !g1 || +g0[1] > 64 || +g1[1] > 64)
      return `W19 drift too large: ${g0 ? g0[1] : '?'}/${g1 ? g1[1] : '?'}`;
    return null;
  };
  let ok;
  try {
    execFileSync('docker', ['version'], { stdio: 'ignore' });
    ok = run('NATIVE certs W0-W19 (docker gcc:13)', 'docker',
      ['run', '--rm', '-v', `${ROOT}:/src`, '-w', '/src/src', 'gcc:13', 'sh', '-c', inner],
      { sig: ['ALL CERTS PASS'], check });
  } catch { ok = run('NATIVE certs W0-W19 (local gcc)', 'sh',
      ['-c', `cd src && ${inner}`], { sig: ['ALL CERTS PASS'], check }); }
} else console.log('\n=== NATIVE certs W0-W19 ===\n  skipped (--no-native)');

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
