/*
 * Dirac's Belt — Engine v3 (bravais3.c, d34434b) live in the browser.
 * Template: belt/main.js (Engine v2) — same WebGL2 instanced-billboard
 * pipeline, orbit camera, slice slab, dock/HUD conventions.
 *
 * Three flagship scenes, one sealed 36B/site lattice:
 *   LOOP  — cert 11 live: a ke=0 walker parked inside an int16 Dirac
 *     wavepacket sips amplitude pass-by-pass (ke steps up 89->178->...),
 *     hops forward, and punches a glowing vison ring into the Z2 gauge
 *     field; a walker parked on a hot site radiates causal Dirac shells
 *     until the site cools.  One ledger: wave_E + wave_heat +
 *     thermo*2^20 stays sealed at resid_total == 0, mints == 0.
 *   AB    — cert 10b live: writer/healer walkers on the defect row and
 *     the two-delta quadrature probe: rePow <-> imPow meters rotate
 *     while |psi|^2 holds flat — the Z2-gauge-invariant AB readout.
 *   CLOCK — certs 2e/2f live: rest tau_x eigenstate (|coh| = 1) vs the
 *     k=2pi/D moving eigenpacket (|coh| = 0.9569 = discrete 1/gamma),
 *     with localTime accumulating proper time slower on the mover.
 *
 * Rendering parity note: bravais3 has no packed volume channel (scalar
 * ABI only by design — the d34434b kernel is frozen for Paper IV) —
 * the JS packs an RGBA8 site texture per frame:
 *   r = heat>>5   g = wall/defect mark   b = wave |psi|   a = walker
 */

// ---------- minimal mat4 (column-major, OpenGL order) ----------
const m4 = {
  mul(a, b) {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
    return o;
  },
  persp(fov, asp, near, far) {
    const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
    return [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
  },
  rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
  translate(x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; },
};

const VERT = `#version 300 es
precision highp float;
precision highp sampler3D;
const vec2 CORNER[6] = vec2[6](
  vec2(-1.0,-1.0), vec2(1.0,-1.0), vec2(1.0,1.0),
  vec2(-1.0,-1.0), vec2(1.0,1.0),  vec2(-1.0,1.0));
uniform sampler3D u_vol;    // RGBA8: r=heat g=wall/defect b=wave a=walker
uniform mat4 u_mvp;
uniform float u_size;
uniform float u_z_center, u_z_thickness;
uniform vec3 u_cam_pos, u_view_dir;
uniform float u_dep_center;
uniform float u_depth;
uniform float u_ghost_alpha;
uniform float u_qmin;
uniform int u_colorMode;    // 0=scene 1=heat 2=wave
uniform int u_nx, u_ny, u_nxy;
out vec4 v_color;
out vec2 v_uv;
void main() {
  vec2 a_corner = CORNER[gl_VertexID];
  int id = gl_InstanceID;
  int x = id % u_nx;
  int y = (id / u_nx) % u_ny;
  int z = id / u_nxy;
  vec4 rg = texelFetch(u_vol, ivec3(x, y, z), 0);
  float ht  = rg.r * 255.0;   // heat>>5
  float wl  = rg.g * 255.0;   // 255=wall 200=defected link count
  float wv  = rg.b * 255.0;   // wave |psi| amplitude
  float wk  = rg.a * 255.0;   // 128=g walker 255=u walker
  float d = max(max(ht, wl), max(wv, wk));
  v_uv = a_corner;
  if (d < u_qmin) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0); v_color = vec4(0.0); return;
  }
  float halfT = u_z_thickness * 0.5;
  vec3 p = vec3(float(x), float(y), float(z));
  float coord = u_depth > 0.5
      ? dot(p - u_cam_pos, u_view_dir) - u_dep_center
      : float(z) - u_z_center;
  float alpha = abs(coord) <= halfT ? 1.0 : u_ghost_alpha;
  vec4 mv = u_mvp * vec4(p, 1.0);
  float ps = u_size * (0.8 + 1.4 * d / 255.0);
  mv.xy += a_corner * ps;
  gl_Position = mv;

  vec3 rgb;
  // heat ramp — deep ember -> orange
  float h = pow(clamp(ht / 160.0, 0.0, 1.0), 0.75);
  vec3 heatRamp = (h < 0.30 ? mix(vec3(0.10,0.00,0.00), vec3(0.55,0.05,0.00), h * 3.33)
      :  h < 0.65 ? mix(vec3(0.55,0.05,0.00), vec3(0.95,0.30,0.02), (h - 0.30) * 2.86)
      :             mix(vec3(0.95,0.30,0.02), vec3(1.00,0.75,0.30), (h - 0.65) * 2.86));
  // wave ramp — violet -> white (the int16 Dirac field)
  float w2 = pow(clamp(wv / 200.0, 0.0, 1.0), 0.7);
  vec3 waveRamp = (w2 < 0.35 ? mix(vec3(0.10,0.02,0.25), vec3(0.45,0.15,0.85), w2 * 2.86)
      :  w2 < 0.75 ? mix(vec3(0.45,0.15,0.85), vec3(0.75,0.55,1.00), (w2 - 0.35) * 2.5)
      :              mix(vec3(0.75,0.55,1.00), vec3(1.00,0.95,1.00), (w2 - 0.75) * 4.0));
  // species — gerade cyan / ungerade amber
  vec3 gCol = vec3(0.10, 0.75, 0.95);
  vec3 uCol = vec3(1.00, 0.62, 0.15);
  vec3 wkCol = wk > 160.0 ? uCol : gCol;
  vec3 wallCol = vec3(0.55, 0.60, 0.75);
  vec3 defCol  = vec3(0.25, 0.45, 1.00);      // Z2 defect — electric blue

  if (u_colorMode == 1) {
    rgb = heatRamp * (0.35 + 0.85 * h);
    if (wl > 200.5) rgb = wallCol * 0.7;
    if (wk > 0.5) rgb = wkCol * 0.9 + heatRamp * 0.3;
  } else if (u_colorMode == 2) {
    rgb = waveRamp * (0.4 + 0.8 * w2);
    if (wl > 200.5) rgb = wallCol * 0.8;
    if (wl > 0.5 && wl < 200.5) rgb = defCol * 0.9;
    if (wk > 0.5) rgb = wkCol * 0.9 + waveRamp * 0.3;
  } else {
    // scene — wave glow, defect chrome, heat faint, walkers dominant
    rgb = heatRamp * 0.30 + waveRamp * 0.75;
    if (wl > 0.5 && wl < 200.5 && wk < 0.5) rgb = defCol;
    if (wl > 200.5) rgb = wallCol;
    if (wk > 0.5) rgb = wkCol;
  }
  rgb = rgb * 1.6 + vec3(0.02);
  v_color = vec4(rgb, alpha);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec4 v_color;
in vec2 v_uv;
out vec4 frag;
void main() {
  vec2 p = abs(v_uv);
  float hex = max(p.x * 0.866 + p.y * 0.5, p.y);
  if (hex > 1.0) discard;
  float a = 1.0 - smoothstep(0.55, 1.0, hex);
  frag = vec4(v_color.rgb * v_color.a * a, 1.0);
}`;

const N = 16, SWS = 16384, WQ = 1048576;
const rand = s => () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x80000000;

export async function initBelt3Simulator(root, opts = {}) {
  const wasmUrl = opts.wasmUrl || '/wasm/belt/bravais3.js';
  const canvas = root.querySelector('canvas.belt-canvas');
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
  const hud = root.querySelector('[data-hud]');
  if (!gl) { hud.textContent = 'WebGL2 unavailable'; return () => {}; }

  const statusEl = root.querySelector('[data-status]');
  let statusTimer = 0;
  const say = (msg, ms = 3500) => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    clearTimeout(statusTimer);
    statusTimer = ms > 0 ? setTimeout(() => { statusEl.textContent = ''; }, ms) : 0;
  };

  // ---------- wasm ----------
  say('loading engine…');
  await new Promise((res, rej) => {
    const sc = document.createElement('script');
    sc.src = wasmUrl; sc.onload = res;
    sc.onerror = () => rej(new Error('bravais3.js load failed: ' + wasmUrl));
    document.head.appendChild(sc);
  });
  if (typeof createBravais3 !== 'function') throw new Error('createBravais3 missing — rebuild src/build.sh');
  const wasm = await createBravais3();
  const rev = wasm.ccall('bravais3_gitrev', 'string', [], []);

  // ---------- engine ----------
  const g = n => wasm['_bravais3_' + n];
  g('init')(N, N, N, 7);
  const rng = rand(99);

  // combined ledger in wave units: 1 thermo quantum = 2^20
  const ledgerSum = () => 8 * g('ledger_get')(0) + g('ledger_get')(1)
    + g('ledger_get')(2) + g('ledger_get')(3)
    + g('ledger_get')(4) + g('ledger_get')(5);
  const totalE = () => ledgerSum() * WQ
    + Math.round(g('wave_E')()) + Math.round(g('wave_heat')());

  // ---------- scenario state ----------
  const st = {
    scenario: 'loop',
    t: 0, running: true,
    initLedger: 0, injected: 0,
    probePhase: 0, probeAuto: false,
    keHist: [], cohHist: [], reHist: [], imHist: [],
    prevLt: -1, ltRate: 0, flagKe: false, flagVis: false,
    prevVis: 0, prevRe: 0, prevIm: 0,
  };

  const seedPacket = () => {              // cert 11a two-comp delta
    g('psi_set')(4, 5, 5, 0, SWS); g('psi_set')(4, 5, 5, 2, SWS);
  };
  const parkWalker = (x, y, z) => {       // dir=+x, ke=0, heavy
    const w = g('seed_walker')(x, y, z, 0);
    if (w < 0) return -1;
    g('wset')(w, 5, 0); g('wset')(w, 6, 12); g('wset')(w, 8, 0);
    return w;
  };
  const probeQuad = () => {               // cert 10b two-delta readout
    let re = 0, im = 0;
    for (let u = 0; u < 4; u++) {
      const vr = g('psi_get')(5, 6, 5, 2 * u), vi = g('psi_get')(5, 6, 5, 2 * u + 1);
      re += vr * vr; im += vi * vi;
    }
    return { re, im };
  };

  function applyScenario(s) {
    st.scenario = s;
    vol.fill(0);
    st.t = 0; st.probePhase = 0; st.probeAuto = false; st.injected = 0;
    st.keHist.length = 0; st.cohHist.length = 0;
    st.reHist.length = 0; st.imHist.length = 0;
    st.prevLt = -1; st.flagKe = st.flagVis = false; st.prevVis = 0;
    g('init')(N, N, N, 7);
    g('gauge_mode')(0, 8); g('couple_mode')(0, 20);
    g('setmu')(0.3); g('clear_psi')();

    if (s === 'loop') {
      g('gauge_mode')(1, 8);
      g('couple_mode')(3, 20); g('couple_atten')(0);
      parkWalker(4, 5, 5);
      seedPacket();
      say('loop — ke=0 walker parked in a Dirac packet: watch it sip, gain ke, and punch a vison ring');
    } else if (s === 'ab') {
      g('gauge_mode')(1, 8);
      const a = g('seed_walker')(4, 5, 5, 0);
      g('wset')(a, 5, 0); g('wset')(a, 6, 12); g('wset')(a, 8, 64);
      const b = g('seed_walker')(3, 5, 5, 0);
      g('wset')(b, 5, 0); g('wset')(b, 6, 12); g('wset')(b, 8, 16);
      say('ab — writer ahead of a healer on the defect row; hit ◐ probe to read the quadrature');
    } else if (s === 'clock') {
      const a0 = SWS >> 1;                 // rest tau_x eigenstate
      for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
        for (const u of [0, 2, 4, 6]) g('psi_set')(x, y, z, u, a0);
      say('clock — rest tau_x eigenstate: |coh| should pin at 1.0 (gamma = 1)');
    } else if (s === 'dilated') {
      // moving k=2pi/D eigenpacket: v = M^2 u (cert 2f embedded vector)
      const EV = [0.433025, -0.417329, 0.433215, -0.417061,
                  0.224954, -0.296248, 0.224731, -0.296378];
      const k2p = 2 * Math.PI / N;
      for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const th = k2p * x;
        for (let u = 0; u < 4; u++) {
          const re = EV[2 * u] * Math.cos(th) - EV[2 * u + 1] * Math.sin(th);
          const im = EV[2 * u] * Math.sin(th) + EV[2 * u + 1] * Math.cos(th);
          g('psi_set')(x, y, z, 2 * u, Math.round(SWS * re));
          g('psi_set')(x, y, z, 2 * u + 1, Math.round(SWS * im));
        }
      }
      say('dilated — moving eigenpacket v=M^2u: |coh| should hold the 0.9569 1/gamma reading');
    }
    st.initLedger = totalE();
  }

  // boundary work (re-seeds, heat injections, probes) is metered so
  // resid_total stays honest
  const meter = fn => {
    const before = totalE();
    fn();
    st.injected += totalE() - before;
  };
  const actions = {
    packet() { if (st.scenario !== 'loop') return;
               meter(() => seedPacket());
               say('fresh delta seeded — the parked walker sips it pass-by-pass'); },
    radiator() { if (st.scenario !== 'loop') return;
                 const w = parkWalker(6, 5, 5);
                 if (w < 0) { say('walker table full'); return; }
                 meter(() => g('setheat')(6, 5, 5, 64));
                 say('radiator parked on a hot site — causal Dirac shells until it cools'); },
    wall()   { const x = st.scenario === 'loop'
                 ? (g('walker_get')(0, 0) + 3) % N : 7;
               meter(() => g('setwall')(x, 5, 5, 2));
               say('seal wall dropped — stalled ke books 1:1 into site heat'); },
    probe()  { if (st.scenario !== 'ab') return;
               st.probeAuto = !st.probeAuto;
               setTog('[data-probe]', st.probeAuto);
               say(st.probeAuto
                 ? 'auto-probe on — two-delta quadrature readout every ~40 ticks (metered)'
                 : 'auto-probe off'); },
    writer() { if (st.scenario !== 'ab') return;
               const w = g('seed_walker')(3, 5, 5, 0);
               if (w < 0) { say('walker table full'); return; }
               g('wset')(w, 5, 0); g('wset')(w, 6, 12); g('wset')(w, 8, 64);
               say('fresh writer on the defect row'); },
    cool()   { meter(() => g('heat_range')(0, 15, 0)); say('bath drained'); },
  };

  // ---------- volume pack (JS-side RGBA8 — scalar ABI only) ----------
  const vol = new Uint8Array(N * N * N * 4);
  const DECAY = 0.9;
  function packVolume() {
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = ((z * N + y) * N + x) * 4;
      const h = g('siteheat')(x, y, z);
      const r = h > 8160 ? 255 : h >> 5;
      // defect marks: count canonical defected links (a=0,1,2)
      let gg = 0;
      if (st.scenario === 'loop' || st.scenario === 'ab') {
        let nb = g('link_get')(x, y, z, 0) + g('link_get')(x, y, z, 1)
               + g('link_get')(x, y, z, 2);
        if (nb) gg = Math.min(200, 100 + nb * 50);
      }
      // wave amplitude: sqrt(sum_u psi_u^2) -> 8-bit
      let E2 = 0;
      for (let u = 0; u < 8; u++) { const p = g('psi_get')(x, y, z, u); E2 += p * p; }
      const b = E2 > 0 ? Math.min(255, Math.sqrt(E2) / 128) : 0;
      vol[i]     = vol[i] + (r - vol[i]) * 0.25;
      vol[i + 1] = Math.max(gg, vol[i + 1] * DECAY);
      vol[i + 2] = vol[i + 2] + (b - vol[i + 2]) * 0.4;
      vol[i + 3] = vol[i + 3] * DECAY;
    }
    const nwk = g('nwk')();
    for (let i = 0; i < nwk; i++) {
      const x = g('walker_get')(i, 0), y = g('walker_get')(i, 1),
            z = g('walker_get')(i, 2), F = g('walker_get')(i, 3);
      if (x < 0) continue;
      const j = ((z * N + y) * N + x) * 4;
      const a = (F & 1) ? 255 : 128;
      if (a > vol[j + 3]) vol[j + 3] = a;
    }
    return vol;
  }

  // ---------- GL ----------
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);

  const U = {};
  for (const n of ['u_mvp', 'u_vol', 'u_size', 'u_z_center', 'u_z_thickness',
    'u_cam_pos', 'u_view_dir', 'u_dep_center', 'u_depth',
    'u_ghost_alpha', 'u_qmin', 'u_colorMode', 'u_nx', 'u_ny', 'u_nxy'])
    U[n] = gl.getUniformLocation(prog, n);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_3D, tex);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, N, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]])
    gl.texParameteri(gl.TEXTURE_3D, k, v);
  gl.uniform1i(U.u_vol, 0);
  gl.activeTexture(gl.TEXTURE0);

  gl.uniform1i(U.u_nx, N); gl.uniform1i(U.u_ny, N); gl.uniform1i(U.u_nxy, N * N);

  // ---------- camera ----------
  const cen = N / 2 - 0.5;
  const cam = { yaw: 0.7, pitch: 0.45, dist: 22, cx: cen, cy: cen, cz: cen };
  const tgt = { ...cam };
  const ui = {
    zCenter: N >> 1, zThick: N, ghostAlpha: 0.08, depthSlice: false,
    colorMode: 0, size: 0.09, qmin: 6, orbit: true, running: true,
  };
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  const pointers = new Map();
  let pinchD0 = 0, pinchDist0 = 0;
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    tgt.yaw = cam.yaw; tgt.pitch = cam.pitch;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchD0 = Math.hypot(a.x - b.x, a.y - b.y); pinchDist0 = tgt.dist;
    }
  });
  canvas.addEventListener('pointermove', e => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    if (pointers.size === 2) {
      p.x = e.clientX; p.y = e.clientY;
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d > 4 && pinchD0 > 4) tgt.dist = Math.max(6, Math.min(80, pinchDist0 * pinchD0 / d));
      return;
    }
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    tgt.yaw += dx * 0.008;
    tgt.pitch = Math.max(-1.5, Math.min(1.5, tgt.pitch + dy * 0.008));
  });
  const drop = e => { pointers.delete(e.pointerId); };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    tgt.dist = Math.max(6, Math.min(80, tgt.dist * (1 + Math.sign(e.deltaY) * 0.08)));
  }, { passive: false });

  // ---------- dock wiring ----------
  const bind = (sel, ev, fn) => {
    const el = root.querySelector(sel);
    if (el) el.addEventListener(ev, fn);
    return el;
  };
  const setTog = (sel, on) => { const el = root.querySelector(sel); if (el) el.classList.toggle('on', on); };

  bind('[data-play]', 'click', e => {
    ui.running = !ui.running;
    setTog('[data-play]', ui.running);
    e.currentTarget.querySelector('.g').textContent = ui.running ? '⏸' : '▶';
  });
  bind('[data-step]', 'click', () => { ui.running = false; setTog('[data-play]', false); tickOnce(); });
  bind('[data-reset]', 'click', () => applyScenario(st.scenario));
  bind('[data-spin]', 'click', () => { ui.orbit = !ui.orbit; setTog('[data-spin]', ui.orbit); });
  bind('[data-scenario]', 'change', e => applyScenario(e.target.value));
  for (const [sel, a] of [['[data-packet]', 'packet'], ['[data-radiator]', 'radiator'],
                          ['[data-wall]', 'wall'], ['[data-probe]', 'probe'],
                          ['[data-writer]', 'writer'], ['[data-cool]', 'cool']])
    bind(sel, 'click', () => actions[a] && actions[a]());
  bind('[data-colormode]', 'change', e => { ui.colorMode = +e.target.value; });
  bind('[data-zcenter]', 'input', e => { ui.zCenter = +e.target.value; });
  bind('[data-zthick]', 'input', e => { ui.zThick = +e.target.value; });
  bind('[data-zoom]', 'input', e => { tgt.dist = +e.target.value; });
  bind('[data-mu]', 'input', e => {
    const mu = +e.target.value / 100;
    g('setmu')(mu);
    const o = e.target.parentElement?.querySelector('output');
    if (o) o.textContent = mu.toFixed(2);
  });
  bind('[data-depth]', 'click', e => {
    ui.depthSlice = !ui.depthSlice;
    setTog('[data-depth]', ui.depthSlice);
    say(ui.depthSlice ? 'depth slice — slab follows the camera' : 'z-slice');
  });
  bind('[data-fs]', 'click', () => {
    const st2 = root.querySelector('.belt-stage');
    if (!document.fullscreenElement) st2?.requestFullscreen?.();
    else document.exitFullscreen?.();
  });
  const copyBtn = root.querySelector('[data-copy]');
  if (copyBtn) copyBtn.addEventListener('click', () =>
    navigator.clipboard?.writeText(hud.textContent));

  // ---------- gizmo + sparkline ----------
  const gizmo = root.querySelector('[data-gizmo]');
  const gtx = gizmo?.getContext('2d');
  const spark = root.querySelector('[data-graph]');
  const stx = spark?.getContext('2d');

  function drawGizmo() {
    if (!gtx) return;
    const S = gizmo.width, c = S / 2;
    gtx.clearRect(0, 0, S, S);
    const ax = [[1, 0, 0, '#e05555'], [0, 1, 0, '#59d98c'], [0, 0, 1, '#5a9fe0']];
    const rot = m4.mul(m4.rotY(cam.yaw), m4.rotX(cam.pitch));
    for (const [x, y, z, col] of ax) {
      const rx = x * rot[0] + y * rot[4] + z * rot[8];
      const ry = x * rot[1] + y * rot[5] + z * rot[9];
      gtx.strokeStyle = col; gtx.lineWidth = 2;
      gtx.beginPath(); gtx.moveTo(c, c); gtx.lineTo(c + rx * c * 0.8, c - ry * c * 0.8); gtx.stroke();
    }
  }
  gizmo?.addEventListener('dblclick', () => { Object.assign(tgt, { yaw: 0.7, pitch: 0.45, dist: 34 }); });

  const sparkLine = (hist, col, n, lo, hi) => {
    if (hist.length < 2) return;
    const W = spark.width, H = spark.height;
    stx.strokeStyle = col; stx.beginPath();
    hist.forEach((v, i) => {
      const sx = 2 + i * (W - 4) / n, sy = H - 3 - Math.min(1, Math.max(0, (v - lo) / (hi - lo))) * (H - 6);
      i ? stx.lineTo(sx, sy) : stx.moveTo(sx, sy);
    });
    stx.stroke();
  };

  function drawSpark() {
    if (!stx) return;
    const W = spark.width, H = spark.height;
    stx.clearRect(0, 0, W, H);
    stx.strokeStyle = '#22304a'; stx.strokeRect(0.5, 0.5, W - 1, H - 1);
    stx.fillStyle = '#5a6480'; stx.font = '9px monospace';
    if (st.scenario === 'loop') {
      sparkLine(st.keHist, '#59d98c', 120, 0, 200);
      stx.fillText('ke (harvest → 32)', 3, 9);
    } else if (st.scenario === 'ab') {
      sparkLine(st.reHist, '#9d7bff', 60, 0, 1.2e8);
      sparkLine(st.imHist, '#f0a13c', 60, 0, 1.2e8);
      stx.fillText('rePow violet / imPow amber', 3, 9);
    } else {
      sparkLine(st.cohHist, '#59d98c', 120, 0.5, 1.0);
      stx.fillText('|coh| (0.5–1.0)', 3, 9);
    }
  }

  // ---------- frame loop ----------
  function tickOnce() {
    // probe FSM (ab): forced x-tick, forced y-tick, read quadrature
    if (st.scenario === 'ab' && st.probePhase === 1) {
      g('wave_axis')(0); g('tick')(0); st.t++;
      st.probePhase = 2; return;
    }
    if (st.scenario === 'ab' && st.probePhase === 2) {
      g('wave_axis')(1); g('tick')(0); g('wave_axis')(-1); st.t++;
      const { re, im } = probeQuad();
      st.reHist.push(re); st.imHist.push(im);
      if (st.reHist.length > 60) { st.reHist.shift(); st.imHist.shift(); }
      if (st.prevRe > 0 && re < st.prevRe * 0.3 && im > st.prevIm * 3)
        say('quadrature flipped — flux rotated interference into the imaginary channel', 5000);
      st.prevRe = re; st.prevIm = im;
      st.probePhase = 0; return;
    }
    g('tick')(0); st.t++;

    if (st.scenario === 'loop') {
      const ke = g('walker_get')(0, 8);
      if (!st.flagKe && ke >= 32) {
        st.flagKe = true;
        say(`harvest complete — ke=${ke} ≥ 32: the wave funded the vison write`, 5000);
      }
      const vis = g('visons')();
      if (!st.flagVis && vis >= 4) {
        st.flagVis = true;
        say(`vison ring live — visons=${vis}, blue chrome = Z2 defect bits`, 5000);
      }
      st.prevVis = vis;
      if (st.t % 3 === 0) { st.keHist.push(ke); if (st.keHist.length > 120) st.keHist.shift(); }
      if (st.probeAuto === false && st.probePhase === 0 && st.t % 200 === 0) { /* noop */ }
    }
    if (st.scenario === 'ab') {
      if (st.probeAuto && st.probePhase === 0 && st.t % 40 === 0) {
        meter(() => {
          g('clear_psi')();
          g('psi_set')(4, 5, 5, 0, SWS); g('psi_set')(4, 7, 5, 0, SWS);
        });
        st.probePhase = 1;
      }
    }
    if (st.scenario === 'clock' || st.scenario === 'dilated') {
      if (st.t % 2 === 0) {
        const xr = g('coh_get')(0), xi = g('coh_get')(1), nn = g('coh_get')(2);
        st.cohHist.push(Math.sqrt(xr * xr + xi * xi) / nn);
        if (st.cohHist.length > 120) st.cohHist.shift();
      }
      const lt = g('localtime_total')();
      if (st.prevLt >= 0) st.ltRate = st.ltRate * 0.9 + (lt - st.prevLt) * 0.1;
      st.prevLt = lt;
    }
  }

  let raf = 0, alive = true, frames = 0, fpsT = performance.now(), fps = 0;
  let tickAcc = 0, lastT = performance.now();
  function frame() {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const tnow = performance.now();
    const dtMs = Math.min(250, tnow - lastT); lastT = tnow;
    if (ui.orbit && !pointers.size) tgt.yaw += 0.0008;
    const k = 0.18;
    cam.yaw += (tgt.yaw - cam.yaw) * k;
    cam.pitch += (tgt.pitch - cam.pitch) * k;
    cam.dist += (tgt.dist - cam.dist) * k;

    // ~25 ticks/s — a walker crosses the lattice in ~0.6s
    if (ui.running) {
      tickAcc += dtMs;
      let n = 0;
      while (tickAcc >= 40 && n < 6) { tickOnce(); tickAcc -= 40; n++; }
      if (tickAcc >= 40) tickAcc = 0;
    }

    const v = packVolume();
    gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, N, N, N, gl.RGBA, gl.UNSIGNED_BYTE, v);

    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== (w * devicePixelRatio | 0)) { canvas.width = w * devicePixelRatio; canvas.height = h * devicePixelRatio; }
    gl.viewport(0, 0, canvas.width, canvas.height);
    const cyw = Math.cos(cam.yaw), syw = Math.sin(cam.yaw);
    const cph = Math.cos(cam.pitch), sph = Math.sin(cam.pitch);
    const eye = [cam.cx + syw * cph * cam.dist, cam.cy - sph * cam.dist, cam.cz + cyw * cph * cam.dist];
    const vd = [-syw * cph, sph, -cyw * cph];
    const proj = m4.persp(0.9, canvas.width / Math.max(1, canvas.height), 0.5, 400);
    const view = m4.mul(m4.translate(0, 0, -cam.dist),
      m4.mul(m4.rotX(cam.pitch), m4.mul(m4.rotY(cam.yaw),
        m4.translate(-cam.cx, -cam.cy, -cam.cz))));
    const mvp = m4.mul(proj, view);

    gl.uniformMatrix4fv(U.u_mvp, false, mvp);
    gl.uniform1f(U.u_size, ui.size);
    gl.uniform1f(U.u_z_center, ui.zCenter);
    gl.uniform1f(U.u_z_thickness, ui.zThick);
    gl.uniform3f(U.u_cam_pos, eye[0], eye[1], eye[2]);
    gl.uniform1f(U.u_view_dir, vd[0], vd[1], vd[2]);
    gl.uniform1f(U.u_dep_center, cam.dist * 0.55);
    gl.uniform1f(U.u_depth, ui.depthSlice ? 1 : 0);
    gl.uniform1f(U.u_ghost_alpha, ui.ghostAlpha);
    gl.uniform1f(U.u_qmin, ui.qmin);
    gl.uniform1i(U.u_colorMode, ui.colorMode);
    gl.clearColor(0.035, 0.045, 0.065, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, N * N * N);

    drawGizmo(); drawSpark();

    // HUD — unified integer ledger pinned always-on
    frames++;
    const now = performance.now();
    if (now - fpsT > 500) { fps = frames * 1000 / (now - fpsT); frames = 0; fpsT = now; }
    const resid = st.initLedger + st.injected - totalE();
    let tele = `t=${st.t} resid=${resid} mints=${g('wave_mints')() | 0}`
             + ` E_w=${(g('wave_E')() / 1e6).toFixed(1)}M wH=${(g('wave_heat')() / 1e6).toFixed(1)}M`;
    if (st.scenario === 'loop') {
      tele += ` · ke=${g('walker_get')(0, 8)} visons=${g('visons')()}`
            + ` heat=${g('siteheat')(6, 5, 5)}`;
    } else if (st.scenario === 'ab') {
      const re = st.reHist.length ? st.reHist[st.reHist.length - 1] : 0;
      const im = st.imHist.length ? st.imHist[st.imHist.length - 1] : 0;
      tele += ` · rePow=${(re / 1e6).toFixed(1)}M imPow=${(im / 1e6).toFixed(1)}M`
            + ` |ψ|²=${((re + im) / 1e6).toFixed(1)}M visons=${g('visons')()}`
            + (st.probeAuto ? ' · auto' : '');
    } else {
      const c = st.cohHist.length ? st.cohHist[st.cohHist.length - 1] : 0;
      tele += ` · |coh|=${c.toFixed(4)} ltRate=${st.ltRate.toFixed(0)}/t`;
    }
    hud.textContent = `${tele} · rev ${rev} · ${fps | 0}fps`;
  }

  applyScenario(st.scenario);
  hud.textContent = `engine rev ${rev} — ticking`;
  frame();

  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    root.dispatchEvent(new Event('belt:reinit'));
  });

  return () => {
    alive = false; cancelAnimationFrame(raf);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
