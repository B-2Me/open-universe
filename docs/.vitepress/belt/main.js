/*
 * Dirac's Belt — Engine v2 (bravais.c) live in the browser.
 * Template: Cartan's Cascade (moore26) — same WebGL2 instanced-billboard
 * pipeline, orbit camera, slice slab, dock/HUD conventions.
 *
 * Two instruments on one sealed O_h^D lattice:
 *   TURNSTILE — the cert3 demon cavity live: U walls at x=5/11, ungated
 *     cuts at 4.5/11.5, species-gated cut at x=7.5 (admits g, refuses u
 *     ONLY while the crossed link's hot endpoint beats the cold one by
 *     >= cost — the Carnot gradient IS the fuel).  Ignite the bath and
 *     watch u get pumped then the gate fail open; run it isothermal and
 *     the demon does exactly zero work.
 *   THE BELT — cert4 live: a mass-defect decay mints a conjugate
 *     (DeltaF=-e) pair on opposing order-4 rails, born at v~0.66c on
 *     the deterministic hop accumulator.  S_fix holds 2.8284 while the
 *     wings keep the dn=0 lockstep; seal one wing's path and watch its
 *     ke=32 book 1:1 into site heat as S drops to 1.4142 — the live
 *     hop-parity clock.
 *   SWAP — cert6 live: two decay pairs on the same diagonal rail.  The
 *     inner wings meet head-on at (8,9,5); a Bell-state measurement
 *     heralds one of {Phi+,Phi-,Psi+,Psi-} and re-bonds the OUTER wings
 *     A<->D — which never meet as separate pairs (their antipodal wrap
 *     crossings are always post-swap, guarded by b1!=b2).  Psi- heralds
 *     pin S_fix at 2.8284.
 *   THE WAKE — cert7 live: the dynamic Z2 gauge field.  A ke=64 writer
 *     sheds 4-vison rings per crossing and parks; a ke=16 surfer reads
 *     the wake (g->u parity flip), harvests both rings (16->48->80),
 *     and re-excites fresh links downstream.  `cluster` drops a
 *     12-link vison seed, `gas` releases an ergodic annealer — watch
 *     visons fall onto their kinetic floor while heat ticks up 1:1.
 *   LEDGER — mass*8+heat+drained+ke+gaugeE vs init+injected: user
 *     actions are boundary work and are metered into `injected`; the
 *     resid stays 0.
 *
 * Rendering parity note: bravais has no packed volume channel (scalar
 * ABI only by design) — the JS packs an RGBA8 site texture per frame:
 *   r = heat>>5   g = wall   b = cut-adjacent mark   a = walker parity
 * Odd-parity sites are structural vacuum — the shader culls them.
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
uniform sampler3D u_vol;    // RGBA8: r=heat g=wall b=cutmark a=walker
uniform mat4 u_mvp;
uniform float u_size;
uniform float u_z_center, u_z_thickness;
uniform vec3 u_cam_pos, u_view_dir;
uniform float u_dep_center;
uniform float u_depth;
uniform float u_ghost_alpha;
uniform float u_qmin;
uniform int u_colorMode;    // 0=species 1=heat 2=composite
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
  float wl  = rg.g * 255.0;   // wall flag
  float ct  = rg.b * 255.0;   // cut mark: 64=ungated 200=gated
  float wk  = rg.a * 255.0;   // 128=g walker 255=u walker
  // odd-parity = structural vacuum (never occupied) — but JS-side wall/
  // cut/defect marks may legitimately mark them for full-density planes
  if (((x + y + z) & 1) != 0 && (wl + ct + wk + ht) == 0.0) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0); v_color = vec4(0.0); return;
  }
  float d = max(max(ht, wl), max(ct * 0.5, wk));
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
  // heat ramp — deep ember -> orange (parity with cascade thermal mode)
  float h = pow(clamp(ht / 160.0, 0.0, 1.0), 0.75);
  vec3 heatRamp = (h < 0.30 ? mix(vec3(0.10,0.00,0.00), vec3(0.55,0.05,0.00), h * 3.33)
      :  h < 0.65 ? mix(vec3(0.55,0.05,0.00), vec3(0.95,0.30,0.02), (h - 0.30) * 2.86)
      :             mix(vec3(0.95,0.30,0.02), vec3(1.00,0.75,0.30), (h - 0.65) * 2.86));
  // species ramp — gerade cyan / ungerade amber
  vec3 gCol = vec3(0.10, 0.75, 0.95);
  vec3 uCol = vec3(1.00, 0.62, 0.15);
  vec3 wkCol = wk > 160.0 ? uCol : gCol;
  vec3 wallCol = vec3(0.55, 0.60, 0.75);
  vec3 cutCol  = ct > 150.0 ? vec3(0.95, 0.75, 0.20) : vec3(0.25, 0.65, 0.75);

  if (u_colorMode == 1) {
    rgb = heatRamp * (0.35 + 0.85 * h);
    if (wl > 0.5) rgb = wallCol * 0.7;
    if (wk > 0.5) rgb = wkCol * 0.9 + heatRamp * 0.3;
  } else if (u_colorMode == 2) {
    rgb = heatRamp * 0.55 + (wk > 0.5 ? wkCol : vec3(0.0));
    rgb = rgb / (1.0 + rgb) * 0.55;
    if (wl > 0.5) rgb = wallCol * 0.8;
    if (ct > 0.5 && wk < 0.5) rgb = cutCol * 0.75;
  } else {
    // species — walkers dominate; walls/cuts are chrome; heat faint
    rgb = heatRamp * 0.30;
    if (ct > 0.5 && wk < 0.5) rgb = cutCol * 0.8;
    if (wl > 0.5) rgb = wallCol;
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
  float a = 1.0 - smoothstep(0.55, 1.0, hex);   // soft edge — perimeter pixels
                                               // don't snap as dots drift under orbit
  frag = vec4(v_color.rgb * v_color.a * a, 1.0);
}`;

const N = 16;
const rand = s => () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x80000000;

export async function initBeltSimulator(root, opts = {}) {
  const wasmUrl = opts.wasmUrl || '/wasm/belt/bravais.js';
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
    sc.onerror = () => rej(new Error('bravais.js load failed: ' + wasmUrl));
    document.head.appendChild(sc);
  });
  if (typeof createBravais !== 'function') throw new Error('createBravais missing — rebuild src/build.sh');
  const wasm = await createBravais();
  const rev = wasm.ccall('bravais_gitrev', 'string', [], []);

  // ---------- engine ----------
  wasm._bravais_init(N, N, N, 7);
  const rng = rand(99);
  const EDX = [[1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],[1,0,1],[-1,0,-1],
               [1,0,-1],[-1,0,1],[0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1]];
  const ledgerTotal = () =>
    wasm._bravais_ledger_get(0) * 8 + wasm._bravais_ledger_get(1)
    + wasm._bravais_ledger_get(2) + wasm._bravais_ledger_get(3)
    + wasm._bravais_ledger_get(4);

  // ---------- scenario state ----------
  const BELL = ['Φ⁺', 'Φ⁻', 'Ψ⁺', 'Ψ⁻'];
  const st = {
    scenario: 'turnstile',
    t: 0, running: true,
    initLedger: 0, injected: 0,
    bond: -1, bsm: -1, wallDropped: false, stalled: false,
    stallPos: [8, 7, 5],
    pulse: 0, pulsePos: [8, 7, 5],
    sHist: [], iuHist: [], vHist: [],
    parFlips: 0, parPrev: -1,
    heatMarks: [],      // cut adjacency painted into vol.b
  };

  const seedWalker = (x0, x1, parity) => {
    for (let tries = 0; tries < 4000; tries++) {
      const x = x0 + ((rng() * (x1 - x0 + 1)) | 0), y = (rng() * N) | 0, z = (rng() * N) | 0;
      if ((x + y + z) & 1) continue;
      if (wasm._bravais_seed_walker(x, y, z, parity) >= 0) return true;
    }
    return false;
  };
  const seedN = (n, pick) => { for (let i = 0; i < n; i++) pick(); };

  function applyScenario(s) {
    st.scenario = s;
    vol.fill(0);   // wipe decay trails from the previous scenario
    st.t = 0; st.bond = -1; st.bsm = -1; st.wallDropped = false; st.stalled = false;
    st.pulse = 0; st.sHist.length = 0; st.iuHist.length = 0; st.injected = 0;
    st.vHist.length = 0; st.parFlips = 0; st.parPrev = -1;
    wasm._bravais_init(N, N, N, 7);
    wasm._bravais_swap_mode(0);
    wasm._bravais_gauge_mode(s === 'wake' ? 1 : 0, 8);
    if (s === 'wake') {
      // cert7c geometry live: writer ahead on ch0 sheds rings and
      // parks; the ke=16 surfer reads the wake (g->u), harvests
      // 16->48->80, and re-excites fresh links downstream.
      const a = wasm._bravais_seed_walker(4, 5, 5, 0);
      const b = wasm._bravais_seed_walker(3, 4, 5, 0);
      wasm._bravais_wset(a, 5, 0); wasm._bravais_wset(a, 6, 12); wasm._bravais_wset(a, 8, 64);
      wasm._bravais_wset(b, 5, 0); wasm._bravais_wset(b, 6, 12); wasm._bravais_wset(b, 8, 16);
      say('wake — ke=64 writer ahead of a ke=16 surfer on ch0: watch the wake light up');
    } else if (s === 'turnstile') {
      wasm._bravais_wall(5, 1); wasm._bravais_wall(11, 1);
      wasm._bravais_cut(4, -1, 0, 0); wasm._bravais_cut(11, -1, 0, 0);
      wasm._bravais_cut(7, 0, 256, 0);      // gated admit-g, cost 256, hot = x<=7 side
      seedN(24, () => seedWalker(8, 10, 2 * ((rng() * 48) | 0) + 1));      // u inside
      seedN(24, () => {                     // u outside (not on wall/cavity sites)
        for (let tries = 0; tries < 4000; tries++) {
          const x = (rng() * N) | 0, y = (rng() * N) | 0, z = (rng() * N) | 0;
          if ((x + y + z) & 1 || (x >= 5 && x <= 11)) continue;
          if (wasm._bravais_seed_walker(x, y, z, 2 * ((rng() * 48) | 0) + 1) >= 0) return true;
        }
        return false;
      });
      wasm._bravais_heat_range(0, 7, 8192);  // Carnot gradient armed
      say('turnstile — gradient armed: demon cut at x=7.5 admits g, refuses u while funded');
    } else if (s === 'swap') {
      wasm._bravais_swap_mode(1);
      wasm._bravais_setmass(4, 5, 5, 64); wasm._bravais_decay(4, 5, 5, 1);
      wasm._bravais_setmass(12, 13, 5, 64); wasm._bravais_decay(12, 13, 5, 1);
      say('swap — two pairs on one rail; inner wings collide at (8,9,5) for the BSM');
    } else {
      wasm._bravais_setmass(6, 5, 5, 64);
      st.bond = wasm._bravais_decay(6, 5, 5, 0);
      say(st.bond >= 0
        ? 'belt — conjugate pair minted at v≈0.66c, S_fix should pin at 2.8284'
        : 'decay failed — walker table full?');
    }
    st.initLedger = ledgerTotal();
  }

  // actions that move energy/mass across the boundary are metered so
  // the resid stays honest: resid = init + injected − current
  const meter = fn => {
    const before = ledgerTotal();
    fn();
    st.injected += ledgerTotal() - before;
  };
  const actions = {
    ignite() { if (st.scenario === 'turnstile') meter(() => wasm._bravais_heat_range(0, 7, 8192));
               say('gradient re-armed — hot bath x<8 at 8192'); },
    iso()    { if (st.scenario === 'turnstile') meter(() => wasm._bravais_heat_range(0, 15, 8192));
               say('isothermal bath — the demon does zero work without a gradient'); },
    cool()   { meter(() => wasm._bravais_heat_range(0, 15, 0)); say('bath drained'); },
    fire()   { if (st.scenario === 'swap') { applyScenario('swap'); say('redeal — new herald roll'); }
               else if (st.scenario === 'belt' && st.bond < 0)
                 meter(() => { wasm._bravais_setmass(6, 5, 5, 64);
                               st.bond = wasm._bravais_decay(6, 5, 5, 0); });
               else say('pair already live'); },
    wall()   { if ((st.scenario === 'belt' || st.scenario === 'swap') && !st.wallDropped) {
                 if (st.scenario === 'swap') {
                   if (st.bond < 0) { say('no swapped bond yet — wait for the herald'); return; }
                   const ax = wasm._bravais_walker_get(0, 0), ay = wasm._bravais_walker_get(0, 1);
                   st.stallPos = [(ax - 4 + 16) % 16, (ay - 4 + 16) % 16, 5];
                 }
                 wasm._bravais_setwall(...st.stallPos, 2); st.wallDropped = true;
                 say('seal wall in wing-A\'s path — watch ke→heat book Δ=32 and S drop'); } },
    // wake: random-walk 12 localized link flips — bypasses the ke rule,
    // so the minted gauge_E is metered as boundary work (resid stays 0)
    cluster() { if (st.scenario !== 'wake') return;
                meter(() => {
                  let x = 4 + ((rng() * 8) | 0), y = 4 + ((rng() * 8) | 0), z = 4 + ((rng() * 8) | 0);
                  for (let i = 0; i < 12; i++) {
                    const c = (rng() * 12) | 0;
                    wasm._bravais_link_flip(x, y, z, c);
                    x = (x + EDX[c][0] + N) % N; y = (y + EDX[c][1] + N) % N; z = (z + EDX[c][2] + N) % N;
                  }
                });
                say(`vison cluster dropped — visons=${wasm._bravais_visons()}; release the gas to anneal`); },
    gas() { if (st.scenario !== 'wake') return;
            let n = 0;
            for (let i = 0; i < 24; i++) if (seedWalker(0, N - 1, (rng() * 96) | 0)) n++;
            say(`ergodic gas released — ${n} massless walkers annealing the cluster`); },
  };

  // ---------- volume pack (JS-side RGBA8 — scalar ABI only) ----------
  // Persistent buffer with exponential decay: fresh marks overwrite,
  // stale marks fade over ~15 frames — kills the per-frame fill(0)
  // strobe (teleporting walkers, near-qmin heat sites popping in/out).
  const vol = new Uint8Array(N * N * N * 4);
  const DECAY = 0.9;
  function packVolume() {
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const even = !((x + y + z) & 1);
      const i = ((z * N + y) * N + x) * 4;
      let r = 0, g = 0, b = 0;
      if (even) {
        const h = wasm._bravais_siteheat(x, y, z);
        r = h > 8160 ? 255 : h >> 5;
      }
      // walls/cuts mark BOTH parities — the structural planes render solid
      if (st.scenario === 'turnstile') {
        if (x === 5 || x === 11) g = 255;                             // U walls
        if (x === 4 || x === 11) b = 64;                              // ungated cuts 4.5/11.5
        if (x === 7) b = 200;                                         // gated cut 7.5
      } else if (st.wallDropped && x === st.stallPos[0] && y === st.stallPos[1] && z === st.stallPos[2]) {
        g = 255;
      }
      if (st.scenario === 'wake') {          // defected-link count -> blue
        let nb = 0;
        for (let c = 0; c < 12; c++) nb += wasm._bravais_link_get(x, y, z, c);
        if (nb) b = Math.min(255, 85 + nb * 85);
      }
      // heat via EMA (both edges smoothed — ambient field shouldn't twinkle);
      // walls/cuts/defects via max-decay trails
      vol[i]     = vol[i] + (r - vol[i]) * 0.25;
      vol[i + 1] = Math.max(g, vol[i + 1] * DECAY);
      vol[i + 2] = Math.max(b, vol[i + 2] * DECAY);
      vol[i + 3] = vol[i + 3] * DECAY;         // walkers: fade-only; fresh marks below
    }
    const nwk = wasm._bravais_nwk();
    for (let i = 0; i < nwk; i++) {
      const x = wasm._bravais_walker_get(i, 0), y = wasm._bravais_walker_get(i, 1),
            z = wasm._bravais_walker_get(i, 2), F = wasm._bravais_walker_get(i, 3);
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
  let pinchD0 = 0, pinchDist0 = 0, dragBtn = 0;
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    dragBtn = e.button;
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
      const dx = ((a.x + b.x) / 2 - (p._cx ?? (a.x + b.x) / 2));
      tgt.yaw += dx * 0.005;
      p._cx = null;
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
  for (const [sel, a] of [['[data-ignite]', 'ignite'], ['[data-iso]', 'iso'], ['[data-cool]', 'cool'],
                          ['[data-fire]', 'fire'], ['[data-wall]', 'wall'],
                          ['[data-cluster]', 'cluster'], ['[data-gas]', 'gas']])
    bind(sel, 'click', () => actions[a] && actions[a]());
  bind('[data-colormode]', 'change', e => { ui.colorMode = +e.target.value; });
  bind('[data-zcenter]', 'input', e => { ui.zCenter = +e.target.value; });
  bind('[data-zthick]', 'input', e => { ui.zThick = +e.target.value; });
  bind('[data-zoom]', 'input', e => { tgt.dist = +e.target.value; });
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

  function drawSpark() {
    if (!stx) return;
    const W = spark.width, H = spark.height;
    stx.clearRect(0, 0, W, H);
    stx.strokeStyle = '#22304a'; stx.strokeRect(0.5, 0.5, W - 1, H - 1);
    if ((st.scenario === 'belt' || st.scenario === 'swap') && st.sHist.length > 1) {
      stx.strokeStyle = '#59d98c'; stx.beginPath();
      st.sHist.forEach((v, i) => {
        const sx = 2 + i * (W - 4) / 60, sy = H - 3 - Math.min(1, v / 3) * (H - 6);
        i ? stx.lineTo(sx, sy) : stx.moveTo(sx, sy);
      });
      stx.stroke();
      stx.fillStyle = '#5a6480'; stx.font = '9px monospace';
      stx.fillText(st.scenario === 'swap' && st.bsm >= 0
        ? `S_fix(A,D) ${BELL[st.bsm]}` : 'S_fix', 3, 9);
    } else if (st.scenario === 'turnstile' && st.iuHist.length > 1) {
      const mx = Math.max(8, ...st.iuHist);
      stx.strokeStyle = '#f0a13c'; stx.beginPath();
      st.iuHist.forEach((v, i) => {
        const sx = 2 + i * (W - 4) / 120, sy = H - 3 - (v / mx) * (H - 6);
        i ? stx.lineTo(sx, sy) : stx.moveTo(sx, sy);
      });
      stx.stroke();
      stx.fillStyle = '#5a6480'; stx.font = '9px monospace';
      stx.fillText('inside-u', 3, 9);
    } else if (st.scenario === 'wake' && st.vHist.length > 1) {
      const mx = Math.max(4, ...st.vHist);
      stx.strokeStyle = '#9d7bff'; stx.beginPath();
      st.vHist.forEach((v, i) => {
        const sx = 2 + i * (W - 4) / 120, sy = H - 3 - (v / mx) * (H - 6);
        i ? stx.lineTo(sx, sy) : stx.moveTo(sx, sy);
      });
      stx.stroke();
      stx.fillStyle = '#5a6480'; stx.font = '9px monospace';
      stx.fillText('visons', 3, 9);
    }
  }

  // ---------- frame loop ----------
  function tickOnce() {
    wasm._bravais_tick(0); st.t++;
    // thermalization detector (belt/swap): wing A parks at the seal wall
    if ((st.scenario === 'belt' || st.scenario === 'swap') && st.wallDropped
        && !st.stalled && wasm._bravais_walker_get(0, 5) < 0) {
      st.stalled = true; st.pulse = 90;
      st.pulsePos = [wasm._bravais_walker_get(0, 0), wasm._bravais_walker_get(0, 1)];
      say('wing-A thermalized — ke=32 booked into site heat (Δ=32), hop parity broken', 5000);
    }
    // swap herald: the tick B,C co-occupy, last_bsm flips >= 0 and A,D
    // pick up the swapped bond — neither wing ever met the other.
    if (st.scenario === 'swap') {
      if (st.bond < 0 && wasm._bravais_last_bsm() >= 0) {
        st.bsm = wasm._bravais_last_bsm();
        st.bond = wasm._bravais_walker_get(0, 7);   // wing-A's new handle
        st.pulse = 90;
        say(`BSM herald ${BELL[st.bsm]} — A,D bonded; they never met as separate pairs`
            + (st.bsm === 3 ? ' (Ψ⁻ — S_fix pins at 2.8284)' : ''), 6000);
      }
      st.sHist.push(st.bond >= 0
        ? wasm._bravais_chsh4(st.bond, 0, 1, 3, 4) : 0);
      if (st.sHist.length > 60) st.sHist.shift();
    }
    if (st.scenario === 'belt' && st.bond >= 0) {
      st.sHist.push(wasm._bravais_chsh4(st.bond, 0, 1, 3, 4));
      if (st.sHist.length > 60) st.sHist.shift();
    }
    if (st.scenario === 'turnstile' && st.t % 4 === 0) {
      st.iuHist.push(wasm._bravais_census(6, 10, 1));
      if (st.iuHist.length > 120) st.iuHist.shift();
    }
    if (st.scenario === 'wake') {
      const F = wasm._bravais_walker_get(1, 3);
      if (st.parPrev >= 0 && F >= 0 && (F & 1) !== (st.parPrev & 1)) st.parFlips++;
      if (F >= 0) st.parPrev = F;
      if (st.t % 4 === 0) {
        st.vHist.push(wasm._bravais_visons());
        if (st.vHist.length > 120) st.vHist.shift();
      }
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

    // ~25 ticks/s — a walker crosses the lattice in ~0.6s, trackable pace
    // (fixed ticks/frame ran ~190/s = motion too fast to read, pure strobe)
    if (ui.running) {
      tickAcc += dtMs;
      let n = 0;
      while (tickAcc >= 40 && n < 6) { tickOnce(); tickAcc -= 40; n++; }
      if (tickAcc >= 40) tickAcc = 0;
    }

    // volume upload
    const v = packVolume();
    gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, N, N, N, gl.RGBA, gl.UNSIGNED_BYTE, v);

    // camera matrices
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
    gl.uniform3f(U.u_view_dir, vd[0], vd[1], vd[2]);
    gl.uniform1f(U.u_dep_center, cam.dist * 0.55);
    gl.uniform1f(U.u_depth, ui.depthSlice ? 1 : 0);
    gl.uniform1f(U.u_ghost_alpha, ui.ghostAlpha);
    gl.uniform1f(U.u_qmin, ui.qmin);
    gl.uniform1i(U.u_colorMode, ui.colorMode);
    gl.clearColor(0.035, 0.045, 0.065, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, N * N * N);

    drawGizmo(); drawSpark();

    // HUD
    frames++;
    const now = performance.now();
    if (now - fpsT > 500) { fps = frames * 1000 / (now - fpsT); frames = 0; fpsT = now; }
    const resid = st.initLedger + st.injected - ledgerTotal();
    let tele = `t=${st.t} resid=${resid}`;
    if (st.scenario === 'turnstile') {
      tele += ` · inside ${wasm._bravais_census(6, 10, 0)}g/${wasm._bravais_census(6, 10, 1)}u`
            + ` · refused ${wasm._bravais_stat_get(0)} failopen ${wasm._bravais_stat_get(4)}`
            + ` · spent ${wasm._bravais_stat_get(3)}`;
    } else if (st.scenario === 'swap') {
      const S = st.sHist.length ? st.sHist[st.sHist.length - 1] : 0;
      tele += st.bond >= 0
        ? ` · herald ${BELL[st.bsm]} · S_fix(A,D)=${S.toFixed(4)}`
          + ` · ke=${wasm._bravais_walker_get(0, 8)}/${wasm._bravais_walker_get(3, 8)}`
          + (st.wallDropped ? ` · wall${st.stalled ? ' HIT' : ' armed'}` : '')
        : ' · wings inbound — BSM at (8,9,5)';
    } else if (st.scenario === 'wake') {
      tele += ` · visons=${wasm._bravais_visons()} gaugeE=${wasm._bravais_ledger_get(4)}`
            + ` · wr/ke=${wasm._bravais_walker_get(0, 8)}`
            + ` · sf/ke=${wasm._bravais_walker_get(1, 8)}(${st.parFlips} flips)`;
    } else if (st.bond >= 0) {
      const S = st.sHist.length ? st.sHist[st.sHist.length - 1] : 0;
      tele += ` · S_fix=${S.toFixed(4)} · ke=${wasm._bravais_walker_get(0, 8)}/${wasm._bravais_walker_get(1, 8)}`
            + (st.wallDropped ? ` · wall${st.stalled ? ' HIT' : ' armed'}` : '');
    }
    hud.textContent = `${tele} · rev ${rev} · ${fps | 0}fps`;

    if (st.pulse > 0) st.pulse--;
  }

  applyScenario(st.scenario);
  hud.textContent = `engine rev ${rev} — ticking`;
  frame();

  // context loss → ask the Vue shell to reboot the whole pipeline
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    root.dispatchEvent(new Event('belt:reinit'));
  });

  return () => {
    alive = false; cancelAnimationFrame(raf);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
