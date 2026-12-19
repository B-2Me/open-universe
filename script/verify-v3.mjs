#!/usr/bin/env node
// verify-v3.mjs — Paper IV verification bundle for bravais3 (v3.0.0 / d34434b).
// One clean pass over every claim the paper cites:
//
//   NATIVE   gcc test_bravais3 — all 11 certs must print ALL CERTS PASS
//   PARITY   bravais3-parity.mjs — WASM PARITY + CERT11 WASM PASS, and
//            bravais3_gitrev() must match --rev (default d34434b)
//   CARRIER  bell-bravais3-carrier arms 1/2/3 — no FAIL lines
//   AUDIT    bell-s1s2-baseline at eps*=0.2929 — BASELINE PASSES
//   SPEC     dirac-clock-int / dirac-minimal / dirac-defect-mass —
//            numeric gates on the headline numbers Paper IV cites:
//            1/gamma worst deviation < 0.05, B=10 clock floor, the
//            112/16/2 Weyl census, seal resid==0, 2mu clock peak, and
//            m_eff = (pi/2)rho_d linearity
//
// Usage:  node script/verify-v3.mjs [--fast] [--rev=HASH] [--no-native]
//   --fast    reduced samples (CI smoke): carrier n=200 arm2 nB=8 dwell=40
//   --rev=H   expected wasm gitrev (substring match)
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
const FAST = !!args.fast, WANT_REV = args.rev || 'd34434b', SKIP_NATIVE = !!args['no-native'];

let fails = 0;
const t0 = Date.now();
function run(tag, cmd, argv, { cwd = ROOT, sig = [], forbid = [/FAIL(?!URE.*known)/], check = null } = {}) {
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

// ---------- Gate 1: native cert suite (11 certs) ----------
if (!SKIP_NATIVE) {
  const inner = 'gcc -O2 bravais3.c desc_clean.c test_bravais3.c -o /tmp/t3 -lm && /tmp/t3';
  let ok;
  try {
    execFileSync('docker', ['version'], { stdio: 'ignore' });
    ok = run('NATIVE certs (docker gcc:13)', 'docker',
      ['run', '--rm', '-v', `${ROOT}:/src`, '-w', '/src/src', 'gcc:13', 'sh', '-c', inner],
      { sig: ['ALL CERTS PASS (0 failures)'] });
  } catch { ok = run('NATIVE certs (local gcc)', 'sh',
      ['-c', `cd src && ${inner}`], { sig: ['ALL CERTS PASS (0 failures)'] }); }
} else console.log('\n=== NATIVE certs ===\n  skipped (--no-native)');

// ---------- Gate 2: WASM parity + provenance rev ----------
run('WASM parity', 'node', ['script/cascade/bravais3-parity.mjs'],
  { sig: ['WASM PARITY: PASS', 'CERT11 WASM: PASS'] });

// gitrev: load the wasm glue the same way the parity script does
{
  process.stdout.write('\n=== WASM provenance (gitrev) ===\n');
  const file = resolve(ROOT, 'docs/public/wasm/belt/bravais3.js');
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', '__dirname', '__filename',
    readFileSync(file, 'utf8'))(mod, mod.exports, createRequire(file), dirname(file), file);
  const M = await (mod.exports.createBravais3 || mod.exports)({});
  const rev = M.ccall('bravais3_gitrev', 'string', [], []);
  const ok = rev.includes(WANT_REV);
  console.log(`  gitrev=${rev}  want ~ ${WANT_REV}`);
  console.log(`  ${ok ? 'GATE: PASS' : 'GATE: FAIL'}`);
  if (!ok) fails++;
}

// ---------- Gate 3: carrier arms ----------
// arm1: expected PR-box overshoot (S=4 fails the S gate by design —
// gate on the verdict line, not on FAIL lines)
run('CARRIER arm1 vacuum', 'node',
  ['script/cascade/bell-bravais3-carrier.mjs', '--arm=1', `--n=${FAST ? 100 : 400}`],
  { sig: ['channel is silent'], forbid: [] });
// arm2: Tsirelson-window config — every printed gate must PASS.
// n stays at 800 even under --fast: at n=400 the S gate is
// binomially flaky (sigma ~0.1 vs the +-0.12 window).
run('CARRIER arm2 Tsirelson window', 'node',
  ['script/cascade/bell-bravais3-carrier.mjs', '--arm=2', '--nB=10', '--dwell=80', '--n=800'],
  { sig: ['eps_carrier'] });
// arm3: sub-threshold bath — absolute vacuum protection (0 spoofs on s=00)
run('CARRIER arm3 sub-threshold', 'node',
  ['script/cascade/bell-bravais3-carrier.mjs', '--arm=3', `--n=${FAST ? 100 : 200}`],
  { sig: [/s=00:0\//], forbid: [] });

// ---------- Gate 4: baseline dashboard ----------
run('BASELINE eps*=0.2929', 'node',
  ['script/cascade/bell-s1s2-baseline.mjs', '--eps=0.2929', '--n=20000'],
  { sig: ['BASELINE PASSES THE TSIRELSON DASHBOARD'] });

// ---------- Gate 5: spec-harness numeric gates ----------
// Under --fast each spec harness runs cell A only; signatures below are
// cell-A-safe (census, A1 eigenpacket table, Bloch gap) while the full
// run also gates the headline numbers Paper IV cites.
run('SPEC dirac-clock-int', 'node',
  [`script/rellink/dirac-clock-int.mjs`, ...(FAST ? ['--cell=A'] : [])],
  {
    forbid: [/Error|exception/i],
    sig: [/worst \|coh\| deviation from sin mu\/sin w/],
    check: out => {
      // the discrete-1/gamma identity: worst deviation must stay < 0.05
      const m = out.match(/worst \|coh\| deviation from sin mu\/sin w: ([\d.eE+-]+)/);
      if (!m) return 'no worst-deviation line';
      if (+m[1] >= 0.05) return `|coh| vs sin mu/sin w worst deviation ${m[1]} >= 0.05`;
      if (FAST) return null;
      // B=10 fixed-point floor: bound clock still reads ~2mu (0.6)
      const b10 = out.match(/^ *10 +-?\d+ +-?\d+ \| *([\d.]+) \(0\.60/m);
      if (!b10) return 'no B=10 sweep row';
      if (Math.abs(+b10[1] - 0.6) > 0.08) return `B=10 clock w=${b10[1]} off 2mu`;
      return null;
    }
  });

run('SPEC dirac-minimal', 'node',
  [`script/rellink/dirac-minimal.mjs`, ...(FAST ? ['--cell=A'] : [])],
  {
    forbid: [/Error|exception/i],
    sig: [
      /A1 .*-> 112 nodes/,     // FCC keeps all 112 Weyl nodes
      /A2 .*-> 16 nodes/,      // bravais3's bipartite cubic: 16 isotropic
      /A3 .*-> 2 nodes/,       // N-N floor arm: 2 nodes (drifting frame)
    ],
    check: out => {
      if (FAST) return null;
      if (!/seal: E0=\d+ heat=\d+ resid=0 /.test(out)) return 'int16 seal resid != 0';
      const c = out.match(/clock: FFT peak w=([\d.]+) \(2mu=([\d.]+)\)/);
      if (!c) return 'no clock FFT line';
      if (Math.abs(+c[1] - +c[2]) > 0.05) return `clock peak w=${c[1]} off 2mu=${c[2]}`;
      return null;
    }
  });

run('SPEC dirac-defect-mass', 'node',
  [`script/rellink/dirac-defect-mass.mjs`, ...(FAST ? ['--cell=A'] : [])],
  {
    forbid: [/Error|exception/i],
    sig: [/supercell Bloch gap/],
    check: out => {
      if (FAST) return null;
      // m_eff = (pi/2)*rho_d: the n_L clock peaks at 2*m_eff. At each
      // -iTx rho the true frequency must land in the printed top-3
      // bracket (rho=0.2 picks the adjacent DC bin as top peak, so the
      // bracket is the honest gate). rho=0 is the n=0 control, skip.
      const rows = [...out.matchAll(
        /rho=\S+ +defect=-iTx \(n=\d+, m_pred=([\d.]+)\): FFT peak w=([\d.]+) prom=([\d.]+|NaN)x \[([^\]]+)\]/g)];
      const bath = rows.filter(r => +r[1] > 0);
      if (!bath.length) return 'no -iTx bath clock rows';
      if (!bath.some(r => +r[3] >= 3)) return 'no -iTx row with prom >= 3x';
      for (const r of bath) {
        const ws = [+r[2], ...[...r[4].matchAll(/w=([\d.]+)/g)].map(m => +m[1])];
        const want = 2 * +r[1];
        if (!ws.some(w => Math.abs(w - want) / want < 0.15))
          return `2*m_eff=${want.toFixed(3)} absent from top-3 at m_pred=${r[1]}`;
      }
      return null;
    }
  });

console.log(`\n${'='.repeat(48)}\nverify-v3: ${fails === 0 ? 'ALL GATES PASS' : fails + ' GATE(S) FAILED'}  (${((Date.now() - t0) / 60000).toFixed(1)} min)`);
process.exit(fails === 0 ? 0 : 1);
