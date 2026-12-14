/* m26_submit — remote submit/status/pull for the m26run watch-folder
 * on PC2 (the smatrix_submit analog for moore26 Stage-2 shots).
 *
 *   node script/smatrix/m26_submit.mjs --name=slits-main --lane=a \
 *       --args="--arm=slits --shots=150 --dials=23f,a00"
 *   node script/smatrix/m26_submit.mjs --submit-all          # production lanes
 *   node script/smatrix/m26_submit.mjs --status [--lane=a]   # live heartbeats
 *   node script/smatrix/m26_submit.mjs --pull [--lane=a]     # done results -> results/m26run/
 *   node script/smatrix/m26_submit.mjs --watch               # poll until all quiet
 *
 * Transport = the SMB share PC2 exposes; m26watch.bat on PC2 claims
 * *.job files and runs them into runs\<lane>-<name>\ (status.json
 * heartbeat + result.json — smatrix job-dir conventions). */
import fs from 'node:fs';
import path from 'node:path';

const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const flag = k => process.argv.includes(`--${k}`);
const SHARE = arg('share', '\\\\RAINBOW\\src\\github.com\\nater0000\\open-universe\\src\\m26run');
const LANE = arg('lane', 'a');
const queues = l => path.join(SHARE, 'queues', l);
const runsDir = () => path.join(SHARE, 'runs');
const PULL = 'results/m26run';

/* the production lane set — mirrors jobs-*.txt */
const LANES = {
  a: [
    ['slits-main', '--arm=slits --shots=150 --dials=23f,a00'],
    ['slits-trap', '--arm=slits --shots=100 --dials=2ff,3ff'],
    ['slits-gap',  '--arm=slits --shots=60 --dials=2ff,3ff,23f --lx=12 --delay=6'],
    ['slits-eb16', '--arm=slits --shots=40 --dials=23f,a00 --embath=16 --bath=2000'],
    ['slits-eb64', '--arm=slits --shots=40 --dials=23f,a00 --embath=64 --bath=2000'],
    ['slits-1s',   '--arm=slits --shots=60 --dials=23f,a00 --ns=1'],
  ],
  b: [
    ['split-main', '--arm=splitter --shots=150 --dials=23f,a00'],
    ['split-trap', '--arm=splitter --shots=100 --dials=2ff,3ff'],
    ['split-gap',  '--arm=splitter --shots=60 --dials=2ff,3ff,23f --lx=12 --delay=6'],
    ['knot-main',  '--arm=knot --shots=150 --dials=23f,a00'],
    ['knot-trap',  '--arm=knot --shots=60 --dials=2ff,3ff --b=6'],
    ['knot-b2',    '--arm=knot --shots=60 --dials=23f,a00 --b=2'],
  ],
  c: [
    ['prism-main', '--arm=prism --shots=100 --dials=23f,a00'],
    ['prism-trap', '--arm=prism --shots=60 --dials=2ff,3ff'],
    ['cross-main', '--arm=cross --shots=100 --dials=23f,a00 --mode=cross'],
    ['cross-a',    '--arm=cross --shots=60 --dials=23f,a00 --mode=loneA'],
    ['cross-b',    '--arm=cross --shots=60 --dials=23f,a00 --mode=loneB'],
  ],
};

function submit(name, lane, args) {
  const qd = queues(lane);
  fs.mkdirSync(qd, { recursive: true });
  fs.writeFileSync(path.join(qd, name + '.job'), args + '\n');
  console.log(`queued ${lane}/${name}: ${args}`);
}
function lanesToScan() { return LANE === 'all' ? fs.readdirSync(runsDir()) : [LANE]; }
function status() {
  const rows = [];
  for (const l of lanesToScan()) {
    const dir = runsDir();
    for (const d of fs.readdirSync(dir).filter(d => d.startsWith(l + '-'))) {
      const sp = path.join(dir, d, 'status.json');
      const done = fs.existsSync(path.join(dir, d, 'result.json'));
      let st = done ? 'done' : 'starting';
      if (fs.existsSync(sp)) { const j = JSON.parse(fs.readFileSync(sp, 'utf8')); st = `shot ${j.shot}/${j.shots} clk=${j.clicks} lost=${j.lost} ev88=${j.ev88} ${(j.ms / 1000).toFixed(0)}s`; }
      rows.push(`${d.padEnd(18)} ${done ? 'DONE  ' : 'run   '} ${st}`);
    }
  }
  console.log(rows.length ? rows.join('\n') : 'no run dirs yet');
}
function pull() {
  fs.mkdirSync(PULL, { recursive: true });
  let n = 0;
  for (const d of fs.readdirSync(runsDir())) {
    const rp = path.join(runsDir(), d, 'result.json');
    if (!fs.existsSync(rp)) continue;
    const dst = path.join(PULL, d + '.json');
    if (!fs.existsSync(dst)) { fs.copyFileSync(rp, dst); n++; console.log(`pulled ${d}`); }
  }
  console.log(n ? `${n} new result(s)` : 'nothing new');
}

if (flag('submit-all')) for (const [l, jobs] of Object.entries(LANES)) for (const [n, a] of jobs) submit(n, l, a);
else if (flag('status')) status();
else if (flag('pull')) pull();
else if (flag('watch')) {
  const iv = setInterval(() => {
    status(); console.log('---');
    const done = fs.readdirSync(runsDir()).every(d => fs.existsSync(path.join(runsDir(), d, 'result.json')));
    if (done) { console.log('all jobs done'); clearInterval(iv); pull(); }
  }, 30000);
  status();
}
else if (arg('name', '') && arg('args', '')) submit(arg('name'), LANE, arg('args'));
else console.log('usage: --submit-all | --status [--lane=x] | --pull | --watch | --name=N --lane=L --args="..."');
