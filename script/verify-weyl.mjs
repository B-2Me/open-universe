#!/usr/bin/env node
// verify-weyl.mjs — verification bundle for weyl (Engine v4 / v4.0.0).
// One clean pass over every claim docs/weyl-findings.md cites:
//
//   NATIVE   gcc test_weyl — all certs W0..W36 must print ALL CERTS
//            PASS, plus numeric gates on the monograph's headline
//            numbers (W5g 1/gamma, W6 rhoDamp seal, W7 radiation
//            differential, W9 monopole pair, W10 Tsirelson x4,
//            W11 Bell-bound crossing, W12b Q8 bit-exact gauge,
//            W12c commutator curvature, W13 mirror/straight arms,
//            W14 flavor fraction + hypercharge Gauss, W15 mass
//            obstruction + Higgs restoration + 2*mu clock,
//            W16 YM propagation + self-charge + ledger, W17
//            dynamical Q8 bit-exact through live YM+Higgs,
//            W18 VEV screening mass gap, W19 bounded Gauss drift, W25 strict
//            thermo closure + monotone entropy, W26 two-port
//            embedded-detector AB readout, W27a operational
//            redshift triangle + W27b Eotvos, W28 heat-paid
//            collapse below the Bell bound, W32 Schwinger pair
//            production seals + nulls + E/mu scaling + discharge,
//            W33 momentum conservation + DET_RECOIL closure,
//            W34 funded pair annihilation: PET back-to-back flux,
//            nulls, collision-vs-miss + the EM->pairs->EM round trip,
//            W35 charge-selected bound orbit: attract winds >180
//            deg at bounded r, neutral escapes, repel stalls, and
//            the bound pair burns >30% of 2*E0 into H_em,
//            W36 Creutz microcanonical bath: triple-thermometer
//            lock + Boltzmann demon law + live Landauer crossing
//            + zero-dial thermal aging)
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

// ---------- Gate 1: native cert suite (W0-W36) ----------
if (!SKIP_NATIVE) {
  const inner = 'gcc -O2 weyl.c desc_clean.c test_weyl.c -o /tmp/tw -lm && /tmp/tw';
  const check = out => {
    // Banner + final seal
    if (!/weyl M1-M15 certs/.test(out)) return 'wrong banner (expected M1-M15)';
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
    if (!w16c || w16c[3] !== 'EXACT')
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
    // W19b: coupled-Gauss arm — M6.2's >>40 rho2ew conversion drops
    // the residual into the literal O(1) truncation class (<64);
    // the old 98%-cancellation gate was masking a >>20 scaling typo
    const g2 = out.match(/W19 arm2 \(coupled\): max\|dG_coupled\|=(\d+) over 4t +\(max\|dQ\|=(\d+), closure ([\d.]+)%\)/);
    if (!g2) return 'no W19b coupled line';
    if (+g2[1] >= 64)
      return `W19b closure broken: dG=${g2[1]} >= 64`;
    // W20a: alpha-coin rescales the rest clock (w = alpha*2mu)
    const w20a = out.match(/W20a: clock w=([\d.]+) \(flat\), w=([\d.]+) \(alpha=0\.5/);
    if (!w20a) return 'no W20a line';
    if (Math.abs(+w20a[1] - 0.6) > 0.08) return `W20a flat clock ${w20a[1]} != 2mu`;
    if (Math.abs(+w20a[2] - 0.3) > 0.10) return `W20a lapse clock ${w20a[2]} != alpha*2mu`;
    // W20b: uniform alpha=0.5 lethargy — mover lands well behind
    const w20b = out.match(/W20b: dx=([\d.-]+) flat vs ([\d.-]+) in uniform alpha=0\.5/);
    if (!w20b || !(+w20b[1] > 3.0 && +w20b[2] < 0.65 * +w20b[1]))
      return `W20b lethargy gone: ${w20b ? w20b[1] + '/' + w20b[2] : 'missing'}`;
    // W20d: Pound-Rebka cadence — a J_z antenna driven at the deep
    // clock's beat (w_well = 0.36) inside alpha=0.60 must arrive at
    // the alpha=1.0 probe at the SAME coordinate frequency
    const w20d = out.match(/outer probe reads w_arrive=([\d.]+)/);
    if (!w20d || Math.abs(+w20d[1] - 0.36) > 0.05)
      return `W20d cadence stretched in flight: ${w20d ? w20d[1] : 'missing'}`;
    // W20e: alpha=0 horizon freeze — <0.01 sites of 2t drift
    const w20e = out.match(/W20e: alpha=0 slab 2t centroid drift = ([\d.]+)/);
    if (!w20e || +w20e[1] >= 0.01)
      return `W20e freeze broken: ${w20e ? w20e[1] : 'missing'}`;
    // W21a: Shapiro delay — detector first-arrival lags > 1.5 ticks
    const w21a = out.match(/W21a: detector first-arrival t=([\d.]+) flat vs ([\d.]+) in well \(lag=([\d.-]+)\)/);
    if (!w21a || +w21a[3] <= 1.5) return `W21a Shapiro lag ${w21a ? w21a[3] : 'missing'} <= 1.5`;
    // W21b: inward light bending at b=+/-4
    const w21b = out.match(/W21b: dy\(\+4\)=([-\d.]+) dy\(-4\)=([-\d.]+) \(mirror resid=([-\d.]+)\)/);
    if (!w21b || !(+w21b[1] < -0.25 && +w21b[2] > 0.25))
      return `W21b bending gone: ${w21b ? w21b[1] + '/' + w21b[2] : 'missing'}`;
    if (Math.abs(+w21b[3]) > 0.35 * Math.abs(+w21b[1]))
      return `W21b mirror resid ${w21b[3]} too large`;
    // W21c (M8): the PPN fork is deleted — the bilateral link
    // handshake forces the GR bend. The residual must sit in the
    // GR band (decisively below the gamma=0 half-strength read).
    const w21c = out.match(/W21c: bilateral bend residual ([-\d.]+)\/([-\d.]+) \(t=42\/50\)/);
    if (!w21c) return 'no W21c line';
    if (!(+w21c[1] < -0.3 && +w21c[2] < -0.9))
      return `W21c GR-band bend gone: ${w21c[1]}/${w21c[2]}`;
    // W21d: weak equivalence under the bilateral link cost —
    // quasi-steady drift velocities of the two mass sectors must
    // agree < 15%.
    const w21d = out.match(/W21d: p=2 drift v0=([-\d.]+) v1=([-\d.]+) \(\|dv\|\/\|v0\|=([-\d.]+)\)/);
    if (!w21d) return 'no W21d line';
    if (!(+w21d[1] < -0.01 && +w21d[2] < -0.01))
      return `W21d no fall under bilateral: ${w21d[1]}/${w21d[2]}`;
    if (+w21d[3] > 0.15)
      return `W21d WEP broken under bilateral: |dv|/|v0|=${w21d[3]}`;
    // W22 (M8): equivalence principle — both species fall together.
    // Universality is read on the quasi-steady drift velocity (the
    // displacement ratio was the wrong observable: the heavier
    // packet samples a different ramp section).
    const w22 = out.match(/W22: fall dx0=([-\d.]+) dx1=([-\d.]+) +flat ctrl dx=([-\d.]+)/);
    if (!w22) return 'no W22 line';
    if (!(+w22[1] < -0.3 && +w22[2] < -0.3)) return `W22 no fall: ${w22[1]}/${w22[2]}`;
    if (Math.abs(+w22[3]) > 0.01) return `W22 flat ctrl moved: ${w22[3]}`;
    const w22d = out.match(/W22 arm1: dx0=[-\d.]+ dx1=[-\d.]+ drift v0=([-\d.]+) v1=([-\d.]+)/);
    if (!w22d) return 'no W22 drift line';
    if (!(+w22d[1] < -0.01 && Math.abs(+w22d[2] - +w22d[1]) / Math.abs(+w22d[1]) < 0.15))
      return `W22 universality broken: v0=${w22d[1]} v1=${w22d[2]}`;
    // W23a: self-sourced two-body attraction (peak separation)
    const w23a = out.match(/W23a: peak-sep ([\d.]+) \(G\) vs ([\d.]+) \(ctrl\); +lobe-sep ([\d.]+) vs ([\d.]+)/);
    if (!w23a || !(+w23a[1] < 7.8 && +w23a[3] < +w23a[4] - 0.2))
      return `W23a attraction gone: ${w23a ? w23a[1] + '/' + w23a[3] : 'missing'}`;
    // W23b (M8): secular clock drift w(t) = alpha(t)^2*k — the
    // bilateral handshake squares the link cost, so the emergent
    // dispersion is alpha^2, not alpha (measured ~0.93/0.79/0.66/0.54).
    const w23b = out.match(/W23b: w\/k per window: ([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) \(k=([\d.]+)\)/);
    if (!w23b) return 'no W23b line';
    if (!(Math.abs(+w23b[1] - 0.93) < 0.15 && Math.abs(+w23b[4] - 0.54) < 0.15
          && +w23b[1] - +w23b[4] > 0.15))
      return `W23b drift gone: ${w23b.slice(1).join('/')}`;
    // W24: j_W fermion-current backreaction
    const w24a = out.match(/W24a arm0 \(su2=1\): \|EW\|\^2=(\d+) \|EW_t3\|\^2=(\d+)/);
    if (!w24a || !(+w24a[1] > 0 && +w24a[2] > 0))
      return `W24a j_W excitation gone: ${w24a ? w24a[1] + '/' + w24a[2] : 'missing'}`;
    const w24ac = out.match(/W24a arm1 \(su2=0\): \|EW\|\^2=(\d+)/);
    if (!w24ac || +w24ac[1] !== 0) return 'W24a control not bit-exact 0';
    const w24b = out.match(/W24b: max\|dG\| charge-blind=(\d+) +incl\(-\)=(\d+) +incl\(\+\)=(\d+)/);
    if (!w24b || !(+w24b[2] < +w24b[1] && +w24b[3] > +w24b[1]))
      return `W24b inclusive bound gone: ${w24b ? w24b.slice(1).join('/') : 'missing'}`;
    const w24c = out.match(/W24c: (\d+) mismatched fields/);
    if (!w24c || +w24c[1] !== 0) return `W24c covariance broken: ${w24c ? w24c[1] : 'missing'}`;
    // ---- M7: strict thermodynamic closure + embedded instruments ----
    // W25a: conserving Jacobi conduction + monotone entropy
    const w25a = out.match(/W25a: Sum heat (-?\d+) \(const\), var ([\d.e+-]+) -> ([\d.e+-]+), +ENT_COND=(-?\d+)/);
    if (!w25a) return 'no W25a line';
    if (!(+w25a[3] < +w25a[2] && +w25a[4] > 0))
      return `W25a conduction/entropy gone: ${w25a.slice(1).join('/')}`;
    // W25b: cold vacuum refuses J work; warm bath funds it
    const w25bc = out.match(/W25b cold: refused_j=(\d+) sum\|E\|=(-?\d+)/);
    if (!w25bc || !(+w25bc[1] > 0 && +w25bc[2] === 0))
      return `W25b cold refusal gone: ${w25bc ? w25bc.slice(1).join('/') : 'missing'}`;
    const w25bw = out.match(/W25b warm: refused_j=(\d+) sum\|E\|=(-?\d+) heat (\d+)->(-?\d+)/);
    if (!w25bw || !(+w25bw[1] === 0 && +w25bw[2] > 0 && +w25bw[4] < +w25bw[3]))
      return `W25b warm funding gone: ${w25bw ? w25bw.slice(1).join('/') : 'missing'}`;
    // W25c: closed gravitational damping ledger
    const w25c = out.match(/W25c: resid_total drift=(-?\d+), ENT_GRAV=(-?\d+), waveRem (-?\d+) -> (-?\d+)/);
    if (!w25c || !(+w25c[1] === 0 && +w25c[2] > 0 && +w25c[4] !== +w25c[3]))
      return `W25c grav ledger broken: ${w25c ? w25c.slice(1).join('/') : 'missing'}`;
    // W25d (M8): lapse-field solvency — the ordering-causal
    // booking charges each committed move against the live
    // neighbor field; waveRem must never overdraw (remmin == 0).
    const w25d = [...out.matchAll(/W25d arm(\d): starved=(-?\d+) H_grav=([\d.]+) alpha\(center\)=(-?\d+) remmin=(-?\d+)/g)];
    if (w25d.length !== 2) return `W25d arms incomplete: ${w25d.length} rows`;
    if (!(+w25d[0][5] === 0 && +w25d[0][3] === 0 && +w25d[1][5] === 0 && +w25d[1][3] > 0))
      return `W25d solvency gone: ${w25d.map(m => m.slice(1).join('/')).join(' ')}`;
    // W26 (M8): mask-free two-port AB readout — spatial
    // recombination on the z=13 XOR port pair, raw |psi|^2 only
    const w26a = out.match(/W26a: clicks=(\d+) starved=(\d+)/);
    if (!w26a || !(+w26a[1] === 0 && +w26a[2] > 0))
      return `W26a starvation gone: ${w26a ? w26a.slice(1).join('/') : 'missing'}`;
    const w26b = [...out.matchAll(/W26b Phi=([\w/]+) +port0=(\d+) port1=(\d+)/g)];
    if (w26b.length !== 5) return `W26b sweep incomplete: ${w26b.length} rows`;
    const cl = Object.fromEntries(w26b.map(m => [m[1], [+m[2], +m[3]]]));
    if (!(cl['0'][0] > 0 && cl['0'][1] === 0
          && cl['pi'][0] === 0 && cl['pi'][1] > 0
          && cl['pi/2'][0] > 0 && cl['pi/2'][1] > 0))
      return `W26b port discrimination gone: ${JSON.stringify(cl)}`;
    // W27a: operational redshift triangle on integer beat counters
    // (M8: +-15% on rx/tx — the counter accrues lattice jitter on
    // top of signal beats over the longer alpha^2 ramp transit)
    const w27a = out.match(/W27a: beats tx=(\d+) ref=(\d+) rx=(\d+) -> +tx\/ref=([\d.]+) rx\/tx=([\d.]+) rx\/ref=([\d.]+)/);
    if (!w27a || !(Math.abs(+w27a[4] - 0.60) < 0.08 && Math.abs(+w27a[5] - 1.0) < 0.15
                   && Math.abs(+w27a[6] - 0.60) < 0.10))
      return `W27a redshift triangle broken: ${w27a ? w27a.slice(1).join('/') : 'missing'}`;
    // W27b: two-plane directional fall — flat symmetric, ramp
    // downhill-biased, downhill click-clock mass-blind (WEP)
    const w27b = out.match(/W27b: d0=(\d+) u0=(\d+) d1=(\d+) u1=(\d+) flat=(\d+)\/(\d+) t10d=(\d+)\/(\d+) eta=([\d.]+)/);
    if (!w27b || !(+w27b[5] === +w27b[6] && +w27b[1] >= 2 * +w27b[2]
                   && +w27b[3] >= 2 * +w27b[4] && +w27b[9] < 0.15))
      return `W27b two-plane fall gone: ${w27b ? w27b.slice(1).join('/') : 'missing'}`;
    // W28 (M8.1): the funding fraction -> collapse law is
    // monotone: cold starves, a self-funded click (def=0) makes a
    // record with zero kick, partial funding partially collapses,
    // high bath funding collapses S < 2 — maximal, not zero.
    const w28 = [...out.matchAll(/W28 arm(\d) \(80 pulses, qres=(\d+)\): clicks=(\d+) latched=(-?\d+) +evF=([\d.]+) S=([\d.]+) resid=(-?\d+)/g)];
    if (w28.length !== 4) return `W28 arms incomplete: ${w28.length} rows`;
    if (!(+w28[0][3] === 0 && +w28[0][6] > 2.80
          && +w28[1][3] > 0 && +w28[1][5] === 0 && +w28[1][6] > 2.80
          && +w28[2][6] > 2.0 && +w28[2][6] < +w28[1][6]
          && +w28[3][6] < 2.0 && +w28[3][5] > +w28[2][5]))
      return `W28 funding->collapse law gone: ${w28.map(m => m.slice(1).join('/')).join(' ')}`;
    // W29 (M9): the m=+/-1 vortex ring flips sign and quenches at
    // m=0, EM lanes show coherent drag (DD > 0.12), the cold
    // strict_thermo vortex starves commits with beta suppressed.
    const w29 = [...out.matchAll(/W29b m=([+-]\d): beta_t\(r=4\)=([+-]?\d+)/g)];
    if (w29.length !== 3) return `W29b rings incomplete: ${w29.length} rows`;
    if (!(+w29[0][2] > 2500 && +w29[1][2] < -2500 && Math.abs(+w29[2][2]) < 600))
      return `W29b beta_t ring gone: ${w29.map(m => m[2]).join('/')}`;
    const w29l = out.match(/W29b lanes:.*DD=([+-]?[\d.]+)/);
    if (!w29l || !(+w29l[1] > 0.12)) return `W29b lane drag gone: ${w29l ? w29l[1] : 'missing'}`;
    const w29c = out.match(/W29c cold arm: GRAV_STARVED=(\d+) beta_t=([+-]?\d+)/);
    if (!w29c || !(+w29c[1] > 0 && +w29c[2] === 0))
      return `W29c starve gone: ${w29c ? w29c.slice(1).join('/') : 'missing'}`;
    // W30 (M10): flux-guided carriers — causal L_inf <= 1 flight
    // tracking a packet centroid, painted-beta differential drag,
    // internal warm-bath aging twins (flat < 2 < well/boost),
    // exactly one collision-gated swap with 4/4 heralds, and a
    // moving carrier collapsing on a funded WALL_DET plane.
    const w30a = out.match(/W30a flight: pos=\((\d+),(\d+),(\d+)\) xc=([\d.]+) hops=(\d+) L_inf=(\d+) S=([\d.]+) evF=(\d+)/);
    if (!w30a || !(+w30a[6] <= 1 && +w30a[1] > 12 && Math.abs(+w30a[1] - +w30a[4]) <= 2.5
                   && +w30a[7] > 2.80 && +w30a[8] === 0))
      return `W30a flight gone: ${w30a ? w30a.slice(1).join('/') : 'missing'}`;
    const w30ab = out.match(/W30a beta rail: pos\(\+b\)=(\d+) pos\(0\)=(\d+) pos\(-b\)=(\d+)/);
    if (!w30ab || !(+w30ab[1] > +w30ab[2] && +w30ab[1] - +w30ab[3] >= 2))
      return `W30a beta rail gone: ${w30ab ? w30ab.slice(1).join('/') : 'missing'}`;
    const w30b = out.match(/W30b: flat=([\d.]+) well=([\d.]+) boost=([\d.]+) cold=([\d.]+) evF_cold=(\d+)/);
    if (!w30b || !(+w30b[1] < 2.0 && +w30b[2] > 2.0 && +w30b[3] > 2.0
                   && +w30b[3] > +w30b[1] && +w30b[4] > 2.80 && +w30b[5] === 0))
      return `W30b aging twins gone: ${w30b ? w30b.slice(1).join('/') : 'missing'}`;
    const w30c = out.match(/W30c: swaps=(\d+)/);
    const w30ch = [...out.matchAll(/herald \(m1=([+-]\d),m2=([+-]\d)\): S_cond=([\d.]+)/g)]
      .slice(-4);   /* last 4 herald rows are W30c's (W10's appear earlier) */
    if (!w30c || +w30c[1] !== 1
        || w30ch.length !== 4 || w30ch.some(m => +m[3] <= 2.80))
      return `W30c swap/herald gone: swaps=${w30c ? w30c[1] : 'missing'} heralds=${w30ch.length}`;
    const w30dc = out.match(/W30d cold: clicks=(\d+) latched=(\d+) starved=(\d+) +S=([\d.]+)/);
    const w30dw = out.match(/W30d warm: clicks=(\d+) pos=\(\d+,\d+,\d+\) S=([\d.]+) +evF=([\d.]+) resid=(-?\d+)/);
    if (!w30dc || !w30dw || !(+w30dc[2] === 0 && +w30dc[3] > 0 && +w30dc[4] > 2.80
                             && +w30dw[3] > 0 && +w30dw[2] < +w30dc[4] && +w30dw[4] === 0))
      return `W30d det arms gone: ${[w30dc, w30dw].map(m => m ? m.slice(1).join('/') : 'missing').join(' ')}`;
    // W31 (M11): branch-tag interferometry — port weights track
    // (1+-cos Phi)/2, Englert V^2+D^2 <= 1 swept by funding, the
    // single-site WALL_DET control propagates collapse, and the
    // ancilla eraser restores +-1.00 conditioned fringes vs a
    // bath-kicked (irreversible) control.
    const w31a = [...out.matchAll(/W31a Phi=([\d.]+): merges=(\d+) starved=(\d+) V=([\d.]+) port0=([\d.]+) port1=([\d.]+) S=([\d.]+)/g)];
    const port0exp = [1.0, 0.854, 0.5, 0.0];
    if (w31a.length !== 4
        || w31a.some((m, f) => +m[2] !== 1 || +m[3] <= 0 || +m[4] < 0.98
                            || Math.abs(+m[5] - port0exp[f]) > 0.03
                            || Math.abs(+m[6] - (1 - port0exp[f])) > 0.03
                            || +m[7] <= 2.80))
      return `W31a flux sweep gone: ${w31a.map(m => m.slice(1).join('/')).join(' ')}`;
    const w31b = [...out.matchAll(/W31b (\w+): merges=(\d+) V=([\d.]+) D2=([\d.]+) V2\+D2=([\d.]+) S=([\d.]+) starved=(\d+) resid=(-?\d+) mints=(\d+)/g)];
    if (w31b.length !== 4
        || w31b.some(m => +m[2] !== 1 || +m[5] > 1.01 || +m[6] <= 2.80
                            || +m[8] !== 0 || +m[9] !== 0)
        || !(+w31b[0][3] >= 0.98 && +w31b[0][4] < 0.02
             && +w31b[1][3] >= 0.98 && +w31b[1][4] < 0.02
             && +w31b[2][3] > 0.30 && +w31b[2][3] < 0.85
             && +w31b[2][4] > 0.15 && +w31b[2][4] < 0.90
             && +w31b[3][3] < 0.15 && +w31b[3][4] > 0.90))
      return `W31b Englert sweep gone: ${w31b.map(m => m.slice(1).join('/')).join(' ')}`;
    const w31bc = out.match(/W31b ctrl: merges=(\d+) clicks=(\d+) S=([\d.]+)/);
    if (!w31bc || +w31bc[1] !== 1 || +w31bc[2] <= 0 || +w31bc[3] >= 2.0)
      return `W31b collapse ctrl gone: ${w31bc ? w31bc.slice(1).join('/') : 'missing'}`;
    const w31c = [...out.matchAll(/W31c (\w+): merges=(\d+) V=([\d.]+) port0=([\d.]+) port1=([\d.]+) V_uncond=(-?[\d.]+) V_cond\(\+1\)=([+-][\d.]+) V_cond\(-1\)=([+-][\d.]+)/g)];
    if (w31c.length !== 2
        || w31c.some(m => +m[2] !== 1 || +m[3] > 0.05
                            || Math.abs(+m[4] - 0.5) > 0.03
                            || Math.abs(+m[5] - 0.5) > 0.03
                            || Math.abs(+m[6]) > 0.05)
        || !(+w31c[0][7] > 0.95 && +w31c[0][8] < -0.95)
        || !(Math.abs(+w31c[1][7]) < 0.25 && Math.abs(+w31c[1][8]) < 0.25))
      return `W31c eraser gone: ${w31c.map(m => m.slice(1).join('/')).join(' ')}`;
    // W32 (M12): Schwinger vacuum breakdown — pairs form on the
    // supercritical field with resid==0, pure-B and sub-critical
    // E stay silent/starved, the yield grows in E and falls in mu,
    // and the slab arm separates the +q/-q centroids while the
    // field pays >= pairs*Q.
    const w32a = out.match(/W32a: pairs=(\d+) starved=(\d+) refused_j=(\d+) remmin=(-?\d+) wave_E=(\d+) resid=(-?\d+)/);
    if (!w32a || !(+w32a[1] > 0 && +w32a[5] > 0 && +w32a[6] === 0))
      return `W32a boil gone: ${w32a ? w32a.slice(1).join('/') : 'missing'}`;
    // rem floor mirrors the C cert: remmin >= -pairs*Q (neighbor-drift
    // overdraw is bounded, not zero — see W32a chk in test_weyl.c).
    if (+w32a[4] < -+w32a[1] * 1048576)
      return `W32a rem floor breached: remmin=${w32a[4]} < -pairs*Q`;
    const w32b = out.match(/W32b pure-B: pairs=(\d+)/);
    const w32bs = out.match(/W32b sub-critical E=100000: pairs=(\d+) starved=(\d+)/);
    const w32bx = out.match(/W32b crossed B>E: pairs=(\d+)/);
    if (!w32b || +w32b[1] !== 0 || !w32bs || +w32bs[1] !== 0 || +w32bs[2] <= 0
        || !w32bx || +w32bx[1] !== 0)
      return `W32b nulls gone: ${[w32b, w32bs, w32bx].map(m => m ? m.slice(1).join('/') : 'missing').join(' ')}`;
    const w32ce = out.match(/W32c E-sweep pairs \(300k\.\.600k\): (\d+) (\d+) (\d+) (\d+)/);
    const w32cm = out.match(/W32c mu-sweep pairs \(0\.10\.\.0\.45\): (\d+) (\d+) (\d+) (\d+)/);
    if (!w32ce || !(+w32ce[1] > 0 && +w32ce[1] < +w32ce[2] && +w32ce[2] < +w32ce[3]
                   && +w32ce[3] < +w32ce[4]))
      return `W32c E scaling gone: ${w32ce ? w32ce.slice(1).join('/') : 'missing'}`;
    if (!w32cm || !(+w32cm[1] > +w32cm[2] && +w32cm[2] > +w32cm[3]
                   && +w32cm[3] > +w32cm[4] && +w32cm[4] > 0))
      return `W32c mu scaling gone: ${w32cm ? w32cm.slice(1).join('/') : 'missing'}`;
    const w32d = out.match(/W32d: pairs=(\d+) H_em ctrl=(\d+) schw=(\d+) drop=(\d+) xc\+=([\d.]+) xc-=([\d.]+)/);
    if (!w32d || !(+w32d[1] > 0 && +w32d[2] > +w32d[3]
                   && +w32d[4] >= +w32d[1] * 1048576
                   && +w32d[5] - +w32d[6] > 0.25))
      return `W32d discharge gone: ${w32d ? w32d.slice(1).join('/') : 'missing'}`;
    // W33 (M13): momentum conservation + detector recoil. W33a's
    // closure is measured against the exchanged momentum — honest
    // floor ~0.32 (trunc drain; the uncoupled control loses MORE);
    // W33b is the unequal-mass third-law seal in the UNSATURATED
    // well regime (peq clamp masks mu at G>=128 — probe-measured
    // floor ~0.13); W33c is the DET_RECOIL telescoping closure;
    // W33d is resolved-amplitude Schwinger net-momentum <10%.
    const w33a = out.match(/W33a: coupled dP_tot=([+-][\d.]+) ctrl=([+-][\d.]+) dP0=([+-][\d.]+) dP1=([+-][\d.]+) resid=([\d.]+)/);
    if (!w33a || !(+w33a[5] < 0.45 && +w33a[3] * +w33a[4] < 0
                   && Math.abs(+w33a[3]) > 0.01))
      return `W33a EM exchange gone: ${w33a ? w33a.slice(1).join('/') : 'missing'}`;
    const w33b = out.match(/W33b: depth0=([\d.]+) depth1=([\d.]+) ratio=([\d.]+) dP0=([+-][\d.]+) dP1=([+-][\d.]+) leak=(-?[\d.]+)/);
    if (!w33b || !(+w33b[3] > 1.4 && +w33b[4] > 0 && +w33b[5] < 0
                   && Math.abs(+w33b[6]) < 0.20))
      return `W33b 3rd-law gone: ${w33b ? w33b.slice(1).join('/') : 'missing'}`;
    const w33c = out.match(/W33c: clicks=(\d+) P_cold=([\d.]+) P_warm=([\d.]+) recoil=([\d.]+) closure=(-?[\d.]+)/);
    if (!w33c || !(+w33c[1] > 0 && +w33c[4] > 0 && +w33c[3] < +w33c[2]
                   && Math.abs(+w33c[5]) < 0.05))
      return `W33c recoil closure gone: ${w33c ? w33c.slice(1).join('/') : 'missing'}`;
    const w33d = out.match(/W33d: pairs=(\d+) P0=([+-][\d.]+) P1=([+-][\d.]+) P_tot=([+-][\d.]+) resid=([\d.]+)/);
    if (!w33d || !(+w33d[1] > 0 && +w33d[2] > 1e-4 && +w33d[3] < -1e-4
                   && +w33d[5] < 0.10))
      return `W33d net-momentum gone: ${w33d ? w33d.slice(1).join('/') : 'missing'}`;
    // W34 (M14): funded pair annihilation — rest PET back-to-back
    // (>80% of freed wave norm lands in H_em, <10% flux asymmetry),
    // charge/non-overlap nulls, head-on collision vs miss, and the
    // closed EM->pairs->radiation round trip.
    const w34a = out.match(/W34a: events=(\d+) blocked=\d+ dWave=([\d.]+) H_em=([\d.]+) conv=([\d.]+)/);
    if (!w34a || !(+w34a[1] > 0 && +w34a[2] > 0 && +w34a[4] >= 0.80))
      return `W34a PET gone: ${w34a ? w34a.slice(1).join('/') : 'missing'}`;
    if (!/W34b same-charge: events=0/.test(out)
        || !/W34b non-overlap: events=0/.test(out))
      return 'W34b null control fired events';
    const w34c = out.match(/W34c: events\(t<=2\)=(\d+) events=(\d+) blocked=\d+ wave_E=([\d.]+) P_mat\/\|P0\|=([\d.]+)/);
    const w34cm = out.match(/W34c controls: miss events=(\d+) wave_E=([\d.]+) {2}same-q events=(\d+) wave_E=([\d.]+)/);
    if (!w34c || !w34cm
        || !(+w34c[1] === 0 && +w34c[2] > 0 && +w34c[4] < 0.15)
        || !(+w34cm[1] === 0 && +w34cm[3] === 0 && +w34c[3] < 0.95 * +w34cm[4]))
      return `W34c collision gone: ${w34c ? w34c.slice(1).join('/') : 'missing'}`;
    const w34d = out.match(/W34d: pairs=(\d+) events=(\d+) blocked=\d+ wave_E ctrl=([\d.]+) annih=([\d.]+)/);
    if (!w34d || !(+w34d[1] > 0 && +w34d[2] > 0 && +w34d[4] < +w34d[3]))
      return `W34d round trip gone: ${w34d ? w34d.slice(1).join('/') : 'missing'}`;
    // W35 (positronium): three-way charge discrimination on the
    // kx=0.90 hydrogen-limit pair — attract winds >180 deg at
    // bounded r, neutral escapes on the tangent, repel stalls;
    // the annih arm converts >30% of 2*E0 into H_em.
    const w35at = out.match(/W35 attract: wind=[+-][\d.]+ wmax=([+-][\d.]+) wabs=([\d.]+) r_max=([\d.]+) r_end=([\d.]+) E0200\/E0i=([\d.]+) ev=(\d+) aEM=([\d.]+) gauss=(\d+) resid=(-?\d+) mint=([\d.]+)/);
    if (!w35at || !(+w35at[1] > 3.0 && +w35at[3] < 16.0 && +w35at[4] < 12.0
                   && +w35at[8] === 0 && +w35at[9] === 0 && +w35at[10] === 0))
      return `W35a attract orbit gone: ${w35at ? w35at.slice(1).join('/') : 'missing'}`;
    const w35n = out.match(/W35 neutral: wind=[+-][\d.]+ wmax=([+-][\d.]+) wabs=([\d.]+) r_max=([\d.]+) r_end=([\d.]+) E0200\/E0i=([\d.]+) ev=(\d+) aEM=([\d.]+) gauss=(\d+) resid=(-?\d+) mint=([\d.]+)/);
    if (!w35n || !(+w35n[3] > 24.0
                   && +w35n[8] === 0 && +w35n[9] === 0 && +w35n[10] === 0))
      return `W35a neutral escape gone: ${w35n ? w35n.slice(1).join('/') : 'missing'}`;
    const w35r = out.match(/W35 repel: wind=[+-][\d.]+ wmax=([+-][\d.]+) wabs=([\d.]+) r_max=([\d.]+) r_end=([\d.]+) E0200\/E0i=([\d.]+) ev=(\d+) aEM=([\d.]+) gauss=(\d+) resid=(-?\d+) mint=([\d.]+)/);
    if (!w35r || !(+w35r[2] < 1.5 && +w35r[4] > 7.0
                   && +w35r[8] === 0 && +w35r[9] === 0 && +w35r[10] === 0))
      return `W35a repel standoff gone: ${w35r ? w35r.slice(1).join('/') : 'missing'}`;
    const w35an = out.match(/W35 annih: wind=[+-][\d.]+ wmax=([+-][\d.]+) wabs=([\d.]+) r_max=([\d.]+) r_end=([\d.]+) E0200\/E0i=([\d.]+) ev=(\d+) aEM=([\d.]+) gauss=(\d+) resid=(-?\d+) mint=([\d.]+)/);
    if (!w35an || !(+w35an[6] > 0 && +w35an[7] > 0.30
                   && +w35an[8] === 0 && +w35an[9] === 0 && +w35an[10] === 0))
      return `W35b annihilation gone: ${w35an ? w35an.slice(1).join('/') : 'missing'}`;
    // W36 (M15): Creutz microcanonical bath — triple thermometer
    // T_demon/T_slope/T_em lock, memoryless init convergence,
    // drained-boundary CHUNK_ON bit-parity, Boltzmann demon law +
    // live WALL_DET Landauer crossing, zero-dial thermal aging
    // (rest crosses S<2 at T=300, boosted twin survives).
    const w36a = out.match(/W36a heat=30: Td=([\d.]+)WQ sd\/m=([\d.]+) Tsl=([\d.]+)WQ Tem=([\d.]+)WQ HE\/HB=([\d.]+) remmin=(-?\d+)/);
    if (!w36a) return 'no W36a heat=30 line';
    if (Math.abs(+w36a[4] / +w36a[1] - 1) >= 0.08)
      return `W36a T_em/T_demon off: ${w36a[4]}/${w36a[1]}`;
    if (Math.abs(+w36a[2] - 1) >= 0.10)
      return `W36a std/mean off: ${w36a[2]}`;
    if (Math.abs(+w36a[3] / +w36a[1] - 1) >= 0.12)
      return `W36a T_slope biased: ${w36a[3]}/${w36a[1]}`;
    const w36m = out.match(/W36a memoryless: Td heat=([\d.]+) EM=([\d.]+)WQ/);
    if (!w36m) return 'no W36a memoryless line';
    if (Math.abs(+w36m[1] / +w36m[2] - 1) >= 0.10)
      return `W36a init memory broken: heat=${w36m[1]} EM=${w36m[2]}`;
    const w36p = out.match(/W36a chunk parity: acc (\d+)\/(\d+) rej (\d+)\/(\d+) state diffs=(\d+)/);
    if (!w36p) return 'no W36a chunk parity line';
    if (w36p[1] !== w36p[2] || w36p[3] !== w36p[4] || w36p[5] !== '0')
      return `W36a CHUNK_ON parity broken: ${w36p.slice(1).join('/')}`;
    const w36b = out.match(/W36b tail \(T=[\d.]+WQ\): f=\{([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)\}/);
    if (!w36b) return 'no W36b tail line';
    const w36bf = [0.7071, 0.5000, 0.2500, 0.0625];
    for (let i = 0; i < 4; i++)
      if (Math.abs(+w36b[i + 1] - w36bf[i]) >= 0.05)
        return `W36b Boltzmann tail off: f[${i}]=${w36b[i + 1]} vs ${w36bf[i]}`;
    const w36d = [...out.matchAll(/W36b det c=[\d.]+ qres=\d+: clicks=\d+\/(\d+) f=([\d.]+)/g)];
    if (w36d.length < 3) return 'no W36b live det lines';
    if (!(+w36d[0][2] > +w36d[1][2] && +w36d[1][2] > +w36d[2][2]))
      return `W36b det not monotone: ${w36d.map(m => m[2]).join(',')}`;
    if (Math.abs(+w36d[1][2] - 0.5) >= 0.15)
      return `W36b Landauer crossing gone: f(c=1)=${w36d[1][2]}`;
    const w36c = out.match(/W36c S\(t\): +cold=[\d.]+->([\d.]+) +T30=[\d.]+->([\d.]+) +T300=[\d.]+->([\d.]+) +T300\+boost=[\d.]+->([\d.]+)/);
    if (!w36c) return 'no W36c S(t) line';
    if (!(+w36c[1] > 2.80)) return `W36c cold decayed: ${w36c[1]}`;
    if (!(+w36c[2] > 2.50)) return `W36c T30 over-decayed: ${w36c[2]}`;
    if (!(+w36c[3] < 2.0)) return `W36c T300 rest stayed Bell: ${w36c[3]}`;
    if (!(+w36c[4] > 2.0)) return `W36c boost protection gone: ${w36c[4]}`;
    return null;
  };
  let ok;
  try {
    execFileSync('docker', ['version'], { stdio: 'ignore' });
    ok = run('NATIVE certs W0-W36 (docker gcc:13)', 'docker',
      ['run', '--rm', '-v', `${ROOT}:/src`, '-w', '/src/src', 'gcc:13', 'sh', '-c', inner],
      { sig: ['ALL CERTS PASS'], check });
  } catch { ok = run('NATIVE certs W0-W36 (local gcc)', 'sh',
      ['-c', `cd src && ${inner}`], { sig: ['ALL CERTS PASS'], check }); }
} else console.log('\n=== NATIVE certs W0-W36 ===\n  skipped (--no-native)');

// ---------- Gate 2: WASM bit-parity ----------
run('WASM parity', 'node', ['script/weyl/parity.mjs'],
  { sig: ['WEYL PARITY: PASS'] });

// ---------- Gate 3: wasm provenance rev ----------
{
  process.stdout.write('\n=== WASM provenance (weyl_gitrev) ===\n');
  const file = resolve(ROOT, 'docs/public/wasm/flux/flux.js');
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', '__dirname', '__filename',
    readFileSync(file, 'utf8'))(mod, mod.exports, createRequire(file), dirname(file), file);
  const M = await (mod.exports.createFlux || mod.exports)({});
  const rev = M.ccall('weyl_gitrev', 'string', [], []);
  const ok = rev.includes(WANT_REV);
  console.log(`  gitrev=${rev}  want ~ ${WANT_REV}`);
  console.log(`  ${ok ? 'GATE: PASS' : 'GATE: FAIL'}`);
  if (!ok) fails++;
}

console.log(`\n${'='.repeat(48)}\nverify-weyl: ${fails === 0 ? 'ALL GATES PASS' : fails + ' GATE(S) FAILED'}  (${((Date.now() - t0) / 60000).toFixed(1)} min)`);
process.exit(fails === 0 ? 0 : 1);
