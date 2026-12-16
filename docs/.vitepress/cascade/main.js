/*
 * Cartan's Cascade — live moore26 0.1fm substrate in the browser.
 *
 * Pipeline (parity with Yarkovsky's Ember): moore26.wasm ticks the
 * 26-channel Moore-stencil lattice; moore26_rg_refresh() packs the four
 * physics layers {structure, phase, heat, charge} into an RGBA8 buffer
 * inside the wasm heap -> gl.texSubImage3D uploads it straight to the
 * GPU -> one drawArraysInstanced call renders every lattice cell.
 *
 * The four render layers (data-view select):
 *   structure — dominant winding + mass: deep indigo -> brilliant cyan
 *   wake      — Jacobi phase field:      translucent green -> yellow
 *   thermal   — heat reservoir:          glowing red -> orange
 *   pol       — signed charge:           deep blue (-q) -> magenta (+q)
 *
 * Controls mirror the cascade test rig:
 *   ☀ drive — convergent quantum feed (26 spokes aimed at the core)
 *   ➤ beam  — {1,1,0} quantum stream (the hexbuckle probe)
 *   ⌖ lump  — drop a wound rest-mass lump onto the slice plane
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
uniform sampler3D u_vol;    // RGBA8: r=structure g=phase b=heat a=charge(+127)
uniform sampler3D u_vol2;   // RGBA8: r=packets(flux) g=dd handedness(+128)
uniform mat4 u_mvp;
uniform float u_size;
uniform float u_z_center, u_z_thickness;
uniform vec3 u_cam_pos, u_view_dir;
uniform float u_dep_center;   // focal depth along the view axis
uniform float u_depth;        // 0 = z-slab, 1 = camera-depth slab
uniform float u_ghost_alpha;
uniform float u_qmin;
uniform float u_trail;      // 1 = show relay wake, 0 = clip it
uniform int u_colorMode;    // 0=structure 1=wake 2=thermal 3=pol 4=composite 5=current 6=handed
out vec4 v_color;
out vec2 v_uv;
uniform int u_nx, u_ny, u_nxy, u_step;
void main() {
  vec2 a_corner = CORNER[gl_VertexID];
  int id = gl_InstanceID;
  int x = (id % u_nx) * u_step;
  int y = ((id / u_nx) % u_ny) * u_step;
  int z = (id / u_nxy) * u_step;
  vec4 rg = texelFetch(u_vol, ivec3(x, y, z), 0);
  vec4 rg2 = texelFetch(u_vol2, ivec3(x, y, z), 0);
  float strc = rg.r * 255.0;
  float ph   = rg.g * 255.0;
  float ht   = rg.b * 255.0;
  float chg  = rg.a * 255.0;   // biased 127 = neutral
  float pk   = rg2.r * 255.0;  // packets in flight — rail current
  float dds  = rg2.g * 255.0;  // signed dd — 128 neutral
  /* dSlow = inert content (structure/phase/heat/charge/dd); d adds
   * live packets. Trail-off clips cells that are BOTH dim and
   * packet-free — the relay-wake signature — while live streams at
   * any brightness stay visible (feed spokes run at pk~2-4). */
  float dSlow = max(strc, max(ph, max(ht, abs(chg - 127.0) * 2.0)));
  dSlow = max(dSlow, abs(dds - 128.0) * 2.0);
  float d = max(dSlow, pk);
  v_uv = a_corner;
  if (d < u_qmin || (u_trail < 0.5 && pk < 1.0 && dSlow < 8.0)) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0); v_color = vec4(0.0); return;
  }
  float halfT = u_z_thickness * 0.5;
  vec3 p = vec3(float(x), float(y), float(z));
  /* depth mode: the slab is perpendicular to the VIEW axis — the
   * front shell peels wherever the camera orbits, so outer cells
   * can't occlude what's at the focal depth. Same Width control. */
  float coord = u_depth > 0.5
      ? dot(p - u_cam_pos, u_view_dir) - u_dep_center
      : float(z) - u_z_center;
  float alpha = abs(coord) <= halfT ? 1.0 : u_ghost_alpha;
  vec4 mv = u_mvp * vec4(p, 1.0);
  float ps = u_size * (0.8 + 1.1 * d / 255.0);
  mv.xy += a_corner * ps;
  gl_Position = mv;
  vec3 rgb;
  // structure: deep indigo -> saturated cyan (winding saturation 128)
  // — the top stop is deliberately NOT white: a solidified knot must
  // read as a stable COLOR, not a hot white blob (whiteness belongs
  // to heat; a cooling knot fading white->cyan looked like decay)
  float s = pow(strc / 255.0, 0.7);
  vec3 strcRamp = (s < 0.25 ? mix(vec3(0.02,0.02,0.14), vec3(0.05,0.16,0.62), s * 4.0)
      :  s < 0.55 ? mix(vec3(0.05,0.16,0.62), vec3(0.00,0.60,1.00), (s - 0.25) * 3.33)
      :  s < 0.80 ? mix(vec3(0.00,0.60,1.00), vec3(0.30,0.82,1.00), (s - 0.55) * 4.0)
      :             mix(vec3(0.30,0.82,1.00), vec3(0.55,0.95,1.00), (s - 0.80) * 5.0));
  // wake: translucent green -> yellow (phase field)
  float w = ph / 255.0;
  vec3 wakeRamp = mix(vec3(0.02,0.30,0.10), vec3(0.85,0.90,0.20), w);
  // thermal: glowing red -> orange (heat reservoir)
  float h = pow(ht / 255.0, 0.75);
  vec3 heatRamp = (h < 0.30 ? mix(vec3(0.10,0.00,0.00), vec3(0.55,0.05,0.00), h * 3.33)
      :  h < 0.65 ? mix(vec3(0.55,0.05,0.00), vec3(0.95,0.30,0.02), (h - 0.30) * 2.86)
      :             mix(vec3(0.95,0.30,0.02), vec3(1.00,0.75,0.30), (h - 0.65) * 2.86));
  // polarization: deep blue (-q) through void -> magenta (+q)
  float cq = (chg - 127.0) / 128.0;                    // -1..+1
  vec3 polRamp = cq < 0.0
      ? mix(vec3(0.02,0.05,0.30), vec3(0.15,0.40,1.00), -cq)
      : mix(vec3(0.30,0.02,0.20), vec3(1.00,0.35,0.85), cq);
  if (u_colorMode == 1) {
    rgb = wakeRamp * (0.4 + 0.6 * w);
  } else if (u_colorMode == 2) {
    rgb = heatRamp * (0.35 + 0.85 * ht / 255.0);
  } else if (u_colorMode == 3) {
    rgb = polRamp * (0.35 + 0.85 * abs(cq));
  } else if (u_colorMode == 4) {
    // composite — cyan structure + red thermal halo + charge tint
    rgb = strcRamp * (0.35 + 0.75 * strc / 255.0) + heatRamp * 0.6
        + polRamp * abs(cq) * 0.9;
    /* soft clip only — additive blending sums sprites in dense
     * knots; tone-map the sum but keep sparse structures visible
     * (alpha untouched — damping it erased the sparse ring) */
    rgb = rgb / (1.0 + rgb) * 0.45;
  } else if (u_colorMode == 5) {
    // current — packets in flight: electric white-gold stream
    float pw = pk / 255.0;
    rgb = mix(vec3(0.10,0.06,0.00), vec3(1.0,0.85,0.35), pw)
        * (0.3 + 1.2 * pw);
  } else if (u_colorMode == 6) {
    // handedness — dd divergence: cool indigo (-dd coil) vs
    // warm amber (+dd coil); neutral structure hides
    float dv = (dds - 128.0) / 127.0;                    // -1..+1
    rgb = dv < 0.0
        ? mix(vec3(0.02,0.04,0.25), vec3(0.30,0.60,1.00), -dv)
        : mix(vec3(0.25,0.08,0.02), vec3(1.00,0.62,0.12), dv);
    rgb *= 0.25 + 1.1 * abs(dv);
  } else {
    rgb = strcRamp * (0.35 + 0.85 * strc / 255.0);
  }
  rgb = rgb * 1.6 + vec3(0.02);   // higher gain — more opaque cells
  v_color = vec4(rgb, alpha);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec4 v_color;
in vec2 v_uv;
out vec4 frag;
void main() {
  /* hexagonal cell silhouette — the lattice is FCC; in {111}
   * projection its cells tile as hexagons, so a hex glyph reads
   * as a lattice site instead of a blurry disc. SDF over uv. */
  vec2 p = abs(v_uv);
  float hex = max(p.x * 0.866 + p.y * 0.5, p.y);
  if (hex > 1.0) discard;
  float a = 1.0 - smoothstep(0.72, 0.96, hex);   // tighter rim — cells read solid
  /* additive output — overlapping glows brighten, nothing occludes:
   * this is what makes the billboards read as transparent light. */
  frag = vec4(v_color.rgb * v_color.a * a, 1.0);
}`;

export async function initCascadeSimulator(root, opts = {}) {
  const wasmUrl = opts.wasmUrl || '/wasm/cascade/moore26.js';
  const canvas = root.querySelector('canvas');
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
  const hud = root.querySelector('[data-hud]');
  if (!gl) { hud.textContent = 'WebGL2 unavailable'; return () => {}; }

  const statusEl = root.querySelector('[data-status]');
  let statusTimer = 0;
  const say = (msg, ms = 3000) => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    clearTimeout(statusTimer);
    statusTimer = ms > 0 ? setTimeout(() => { statusEl.textContent = ''; }, ms) : 0;
  };

  // ---------- wasm ----------
  // Threaded build (moore26-mt, emsdk 6.0.13 + OpenMP) gives ~4-5x
  // the tick rate — but needs SharedArrayBuffer, which requires a
  // crossOriginIsolated page (COOP+COEP). Feature-detect and fall
  // back to the single-threaded build transparently.
  say('loading engine…');
  const canMT = typeof SharedArrayBuffer !== 'undefined' &&
                (typeof crossOriginIsolated === 'undefined' || crossOriginIsolated);
  const mtUrl = wasmUrl.replace(/moore26\.js$/, 'moore26-mt.js');
  const mtdUrl = wasmUrl.replace(/moore26\.js$/, 'moore26-mtd.js');
  const mtnmUrl = wasmUrl.replace(/moore26\.js$/, 'moore26-mtnm.js');
  /* mt is opt-in (?mt or opts.useMT): the 8-thread build works (verified
   * ~4.4x in Node) but the browser worker bootstrap errors — noisy
   * default. ?mtd loads the PTHREADS_DEBUG+ASSERTIONS build for the
   * real worker error instead of 'undefined:undefined'. */
  const qs = new URLSearchParams(location.search);
  /* mt is the DEFAULT when SharedArrayBuffer + crossOriginIsolated are
     available (verified ~5x). ?st / opts.noMT forces single-threaded. */
  /* mt is opt-in (?mt / ?mtnm / ?mtnmd / ?mtd) — a wasm OpenMP tick
   * trades CPU for latency; st is the default so the page doesn't
   * pin extra cores unless asked */
  const wantMT = canMT && (qs.has('mt') || qs.has('mtnm') || qs.has('mtnmd') || qs.has('mtd'));
  const useDebug = qs.has('mtd');
  const useNM = qs.has('mtnm') || qs.has('mtnmd');
  const loadScript = (src) => new Promise((res, rej) => {
    const sc = document.createElement('script');
    sc.src = src; sc.onload = res; sc.onerror = () => rej(new Error('load failed: ' + src));
    document.head.appendChild(sc);
  });
  let wasm = null;
  let mtLive = 0;   // nonzero when a threaded engine actually booted
  /* Not isolated and no header path (static host)? Arm the COI service
   * worker — it reloads once with COOP+COEP so SharedArrayBuffer turns
   * on. The dev server sends the headers itself, so this no-ops here. */
  if (!canMT) {
    try { await loadScript('/coi-serviceworker.js'); } catch (_) {}
  }
  /* ?mtnm loads the NON-modular build — MODULARIZE glue defines the
   * factory but doesn't auto-run inside spawned workers (they eval it,
   * define the export, and sit silent -> 'loading-workers' hangs).
   * Non-modular glue auto-initializes inside the worker — the model
   * pthread workers are actually designed around. */
  if (useNM) {
    /* non-modular glue auto-runs but has no Module.ready promise —
     * gate on onRuntimeInitialized (fires only after the pthread pool
     * is up). ?mtnm loads the release build, ?mtnmd the PTHREADS_DEBUG
     * variant for real worker errors. */
    const nmSrc = qs.has('mtnmd') ? mtnmUrl.replace('moore26-mtnm.js', 'moore26-mtnmd.js') : mtnmUrl;
    try { await loadScript(nmSrc); } catch (_) { }
    if (typeof Module !== 'undefined') {
      try {
        wasm = await Promise.race([
          new Promise(res => { Module.onRuntimeInitialized = () => res(Module); }),
          new Promise((_, rej) => setTimeout(() => rej(new Error('mtnm boot timeout')), 8000)),
        ]);
        mtLive = 2;
        say(`moore26-mtnm — non-modular OpenMP ×${mtLive}`, 4000);
      } catch (e) { wasm = null; say('mtnm unavailable — falling back', 4000); }
    }
  } else {
    const mtFactory = useDebug ? 'createMoore26MTD' : 'createMoore26MT';
    const mtSrc = useDebug ? mtdUrl : mtUrl;
    if (wantMT && typeof globalThis[mtFactory] === 'undefined') {
      try { await loadScript(mtSrc); } catch (_) { /* fall through to st */ }
    }
    if (wantMT && typeof globalThis[mtFactory] !== 'undefined') {
      say('instantiating threaded wasm…');
      try {
        /* locateFile + absolute mainScriptUrlOrBlob: workers resolve
         * relative paths differently than the main thread — the wasm
         * fetch inside the worker silently 404s/fails without the
         * absolute URL (the 'undefined:undefined' silent error). */
        const abs = (p) => new URL(p, location.href).href;
        wasm = await Promise.race([
          globalThis[mtFactory]({
            mainScriptUrlOrBlob: abs(mtSrc),
            locateFile: (path) => path.endsWith('.wasm') ? abs('/wasm/cascade/' + path) : path,
          }),
          new Promise((_, rej) => setTimeout(() => rej(new Error('mt boot timeout')), 6000)),
        ]);
        mtLive = 2;
        say(useDebug ? `moore26-mtd — debug OpenMP ×${mtLive}` : `moore26-mt — OpenMP ×${mtLive}`, 4000);
      } catch (e) { wasm = null; say('mt unavailable — falling back to single-threaded', 4000); }
    }
  }
  if (!wasm) {
    if (typeof createMoore26 === 'undefined') await loadScript(wasmUrl);
    say('instantiating wasm…');
    wasm = await createMoore26();
  }
  const dw = parseInt(qs.get('w') || '0');
  let [W3, H3, D3] = opts.dims || (dw >= 16 ? [dw, dw, dw] : [32, 32, 32]);   // power-of-2 required;
                            // 64^3 runs ~550ms/tick single-threaded wasm —
                            // 32^3 keeps the sim interactive (~70ms/tick)
  wasm._moore26_init(W3, H3, D3);
  /* iOS Safari wasm memory cap: a failed grid calloc leaves a dead
   * engine (setters no-op, never crash — but the sim shows nothing).
   * Probe grid_ready and retry at 32^3 before giving up. */
  const gridReady = () => !wasm._moore26_grid_ready || wasm._moore26_grid_ready();
  if (!gridReady() && W3 > 32) {
    [W3, H3, D3] = [32, 32, 32];
    wasm._moore26_init(W3, H3, D3);
  }
  if (!gridReady()) {
    hud.textContent = 'engine out of memory — mobile wasm cap. Reload or try a smaller grid (?w=16).';
    return () => {};
  }
  /* every engine dial is applied in seedScenario below — init
   * resets the lattice but NOT the q* statics, so the sealed
   * configuration lives in exactly one place. */
  const N3 = W3 * H3 * D3;
  const CX = W3 >> 1, CY = H3 >> 1, CZ = D3 >> 1;
  const cenX = W3 * 0.5, cenY = H3 * 0.5, cenZ = D3 * 0.5;
  const NCH = wasm._moore26_channel_count();

  // channel vectors out of the engine itself
  const CV = [];
  for (let c = 0; c < NCH; c++)
    CV.push([wasm._moore26_cvc(c, 0), wasm._moore26_cvc(c, 1), wasm._moore26_cvc(c, 2)]);

  // Convergent quantum feed: each channel sources quantums at a point
  // RAY cells back along its direction — 26 spokes aimed at the core.
  // Pressure-regulated: stops pouring once the spoke cell is full, so
  // the field equilibrates against absorption instead of saturating
  // to white at 32^3.
  const RAY = 3, FEED_CAP = 2, FEED_NU = 96, BEAM_CAP = 10;
  /* packets live only on the even sublattice — snap a source cell so
   * x+y+z is even (nudge z) or the packet freezes on an interstitial */
  const evenSnap = (x, y, z) => ((x + y + z) & 1) ? [x, y, z + 1] : [x, y, z];
  /* bounds-checked writers — every seed path goes through these so
   * an off-grid coordinate skips instead of trapping the wasm on a
   * smaller grid (the 32^3 default + hardcoded 64^3 coords was the
   * iPhone load-time OOB). */
  const wset = (x, y, z, c, v) => {
    if (x < 0 || x >= W3 || y < 0 || y >= H3 || z < 0 || z >= D3 || c < 0 || c >= NCH) return;
    wasm._moore26_winding_set(x, y, z, c, v);
  };
  const mset = (x, y, z, v) => {
    if (x < 0 || x >= W3 || y < 0 || y >= H3 || z < 0 || z >= D3) return;
    wasm._moore26_mass_set(x, y, z, v);
  };
  const pset = (x, y, z, c, v) => {
    if (x < 0 || x >= W3 || y < 0 || y >= H3 || z < 0 || z >= D3 || c < 0 || c >= NCH) return;
    wasm._moore26_packet_set(x, y, z, c, v);
  };
  const cset = (x, y, z, v) => {
    if (x < 0 || x >= W3 || y < 0 || y >= H3 || z < 0 || z >= D3) return;
    if (wasm._moore26_charge_set) wasm._moore26_charge_set(x, y, z, v);
  };
  const nuset = (x, y, z, c, v) => {
    if (x < 0 || x >= W3 || y < 0 || y >= H3 || z < 0 || z >= D3 || c < 0 || c >= NCH) return;
    wasm._moore26_packet_nu_set(x, y, z, c, v);
    /* parity tag — the packet's charge sign = its channel's member
     * parity (even +1 / odd -1), so the charge-sign binding law
     * has quanta to act on */
    if (wasm._moore26_packet_par_set)
      wasm._moore26_packet_par_set(x, y, z, c, (c & 1) ? -1 : 1);
  };
  /* precomputed feed table — a fixed set of shell sources + aimed
   * channels, cycled through per tick. The substrate is 0.1fm cells:
   * runtime Math.random per packet buys nothing over a deterministic
   * seeded table, and 256 sources is plenty of variation. Same field
   * every boot — runs are reproducible. */
  const FEED_TBL = [];
  {
    const FEED_R = Math.round(Math.min(W3, H3, D3) * 0.4);
    const br = FEED_R / 2;
    let seed = 0x9e3779b9;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 0x100000000;
    for (let k = 0; k < 1024; k++) {
      const th = rnd() * 2 * Math.PI;
      const ph = Math.acos(2 * rnd() - 1);
      let [sx, sy, sz] = evenSnap(
        Math.round(CX + FEED_R * Math.sin(ph) * Math.cos(th)),
        Math.round(CY + FEED_R * Math.sin(ph) * Math.sin(th)),
        Math.round(CZ + FEED_R * Math.cos(ph)));
      const dx = CX + br * (rnd() * 2 - 1) - sx;
      const dy = CY + br * (rnd() * 2 - 1) - sy;
      const dz = CZ + br * (rnd() * 2 - 1) - sz;
      let bc = 6, bs = -1;
      for (let c = 6; c < 18; c++) {
        const sc = CV[c][0] * dx + CV[c][1] * dy + CV[c][2] * dz;
        if (sc > bs) { bs = sc; bc = c; }
      }
      FEED_TBL.push([sx, sy, sz, bc]);
    }
  }
  let feedIdx = 0;
  /* two separate equilibria — the feed is a bulk bath (global packet
   * budget), the beam is a rate-limited probe stream (per-cell cap
   * keeps its sources topped up). A shared pool would let the feed
   * starve the beam to nothing. */
  const FEED_BUDGET = 512;
  const inject = () => {
    const room = Number(wasm._moore26_sum(2)) < FEED_BUDGET;
    for (let c = 6; c < 18; c++) {          /* FCC transport: edge channels only */
      const [vx, vy, vz] = CV[c];
      /* a beam on FCC: no pure +x exists, and the 4-edge family fans
       * into a cone. One edge channel (6 = {1,1,0}) is a straight
       * line — a real collimated stream. */
      const isBeam = (ui.beam || ui.boostT > 0) && c === 6;
      if (isBeam) {
        /* the beam is a probe stream on {1,1,0} — it drifts +y as it
         * advances, so a CY-centered source misses the core entirely.
         * Offset the source down by the travel distance: y = CY - (CX-2)
         * climbs +y through the center, then exits the far corner. */
        for (let dy = -2; dy <= 2; dy++)
          for (let dz = -1; dz <= 1; dz++) {
            let [sx, sy, sz] = evenSnap(2, CY - (CX - 2) + dy, CZ + dz);
            if (sy < 1 || sy >= H3 - 1 || sz < 1 || sz >= D3 - 1) continue;
            const cur = wasm._moore26_packet_get(sx, sy, sz, c);
            if (cur < BEAM_CAP) {
              pset(sx, sy, sz, c, cur + 2);
              nuset(sx, sy, sz, c, ui.beamNu || FEED_NU);
            }
          }
      }
    }
    if (ui.drive && room) {
      /* spherical feed — sources scattered on a shell at FEED_R,
       * each firing the edge channel aimed at the core. Isotropic
       * rain instead of 12 axis rays — the visible sphere. The
       * FEED_BUDGET cap keeps convergence from saturating. */
      for (let k = 0; k < 16; k++) {
        const [sx, sy, sz, bc] = FEED_TBL[feedIdx = (feedIdx + 1) & 1023];
        const cur = wasm._moore26_packet_get(sx, sy, sz, bc);
        if (cur < FEED_CAP) {
          pset(sx, sy, sz, bc, cur + 1);
          nuset(sx, sy, sz, bc, FEED_NU);
        }
      }
    }
    /* sustained electrodes — charge bleeds via cq transfers, so a
     * demo knot's ±104 is gone in tens of ticks. Re-pin it each
     * tick like a held potential. */
    if (ui.chargeSites) {
      for (const [cx, cy, cz, chg] of ui.chargeSites)
        for (let dz = -4; dz <= 4; dz++)
          for (let dy = -4; dy <= 4; dy++)
            for (let dx = -1; dx <= 1; dx++)
              cset(cx + dx, cy + dy, cz + dz, chg);
    }
    if (ui.pump && ui.pumpAt && room) {
      /* quantum pump — a directed gun firing ch6 packets at the
       * scenario's seed: drives accretion without the isotropic
       * flood. Source sits ~14 cells upstream on the {1,1,0} axis. */
      const [tx, ty, tz] = ui.pumpAt;
      for (let k = 0; k < 4; k++) {
        const jx = tx - 10 + ((k * 7) & 3), jy = ty - 10 + ((k * 5) & 3);
        let [sx, sy, sz] = evenSnap(jx, jy, tz + (k & 1));
        if (sx < 1 || sx >= W3 - 1 || sy < 1 || sy >= H3 - 1 || sz < 1 || sz >= D3 - 1) continue;
        const cur = wasm._moore26_packet_get(sx, sy, sz, 6);
        const cap = ui.pumpRate || 8;
        if (cur < cap) {
          pset(sx, sy, sz, 6, cur + 4);
          nuset(sx, sy, sz, 6, FEED_NU);
        }
      }
    }
    /* laser pump — reseed the gain medium's winding each tick so the
     * line stays pinned at geo_gap=32 (a cw laser, not a decaying
     * flashlamp — unpumped, the line drifts down and detunes) */
    if (ui.laserCells) {
      for (const [kx, ky, kz] of ui.laserCells)
        for (let c = 6; c < 18; c++) wset(kx, ky, kz, c, 128);
    }
  };

  // ⌖: drop a wound rest-mass lump onto the slice plane — mass core +
  // a wound shell on the face channel pairs (a bound knot, not bare mass).
  const LUMP_R = 3, LUMP_M = 256, LUMP_W = 96;
  const seedLump = (lx, ly, lz) => {
    let n = 0;
    for (let dz = -LUMP_R; dz <= LUMP_R; dz++)
    for (let dy = -LUMP_R; dy <= LUMP_R; dy++)
    for (let dx = -LUMP_R; dx <= LUMP_R; dx++) {
      if (dx * dx + dy * dy + dz * dz > LUMP_R * LUMP_R) continue;
      const x = lx + dx, y = ly + dy, z = lz + dz;
      if (x < 0 || x >= W3 || y < 0 || y >= H3 || z < 0 || z >= D3) continue;
      mset(x, y, z, LUMP_M);
      for (let e = 3; e < 6; e++) {         // edge wound pairs (xy+xz) —
                                            // face pairs are dead under FCC
        wset(x, y, z, 2 * e, LUMP_W);
        wset(x, y, z, 2 * e + 1, LUMP_W);
      }
      n++;
    }
    return n;
  };

  // ——: paint a stretched flux tube at the picked point — two mass
  // anchors joined by a saturated winding run on the {1,1,0} EDGE pair
  // (channels 6/7 — the +/-x face pair is a dead register under the
  // FCC gate). The tube runs the lattice diagonal so its axis is a
  // real transport direction. The signature demo: >=12 saturated
  // nodes triggers macroscopic string-breaking — charged fragments.
  /* ——: a flux tube on the {1,1,0} EDGE pair (channels 6/7).
   * len=17 default: >=12 saturated nodes fractures into charged
   * recoil fragments — the string-break. half=5 (11 nodes) stays
   * just under the length gate: a STABLE saturated string — the
   * scenario shows structure that holds; the paint tool snaps it. */
  const seedTube = (lx, ly, lz, half = 8, w = 128) => {
    let n = 0;
    const cells = [];
    for (let i = -half; i <= half; i++) {
      const x = lx + i, y = ly + i, z = lz;
      if (x < 1 || x >= W3 - 1 || y < 1 || y >= H3 - 1) continue;
      if (i === -half || i === half) mset(x, y, z, 512);
      wset(x, y, z, 6, w);
      wset(x, y, z, 7, w);
      cells.push([x, y, z]);
      n++;
    }
    return { n, cells };
  };

  /* best edge channel for a direction — every string segment picks
   * its own channel pair so bends stay on live transport axes */
  const pickChan = (dx, dy, dz = 0) => {
    let best = 6, bs = -1;
    for (let c = 6; c < 18; c++) {
      const s = CV[c][0] * dx + CV[c][1] * dy + CV[c][2] * dz;
      if (s > bs) { bs = s; best = c; }
    }
    return best;
  };

  /* hexbuckle — the ensemble's bent flux string: a parabolic U-bend
   * (dip depth D) with mass anchors at the ends. The curvature is
   * the flexoelectric subject — bombard it and watch the charge
   * dipole. */
  const seedBuckle = (D = 16) => {
    const A = W3 >> 3;
    const pts = [];
    for (let t = 0; t <= 1.0001; t += 0.05)
      pts.push([Math.round(CX + A * (2 * t - 1)),
                Math.round(CY - D / 2 + D * (4 * t * (1 - t))), CZ]);
    mset(pts[0][0], pts[0][1], CZ, 512);
    const [ex, ey] = pts[pts.length - 1];
    mset(ex, ey, CZ, 512);
    let n = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x, y] = pts[i], [nx, ny] = pts[i + 1];
      const c = pickChan(nx - x, ny - y);
      wset(x, y, CZ, c, 128);
      wset(x, y, CZ, c ^ 1, 128);
      n++;
    }
    return n;
  };

  /* ——— verified-species seeds ————————————————————————————————
   * these recipes come straight out of the headless census runs —
   * same channel tables, same parity rules, same windings that
   * produced persistent currents, wound balls, and ev6 fractures */

  /* ring — a closed {111} waveguide: channels [6,12,16,7,13,17]
   * with engine vectors {1,1,0},{1,0,-1},{0,1,-1},{-1,-1,0},
   * {-1,0,1},{0,-1,1} sum to zero — a true closed loop on even
   * cells. rail_gate makes it a lossless persistent current:
   * packets ride the dominant member, skip negotiation, and the
   * decay exemption keeps them alive indefinitely. */
  const RING_CH = [6, 12, 16, 7, 13, 17];
  /* side k: repeat each leg k times — the hexagon still sums to
   * zero (k * 0) for any k, so a 6-cell ring scales to 6k cells.
   * rail bypass turns the corners the same way at any size. */
  const seedRing = (cx, cy, cz, stream = 3, side = 1) => {
    let x, y, z;
    [x, y, z] = evenSnap(cx, cy, cz);   /* ring start must be even
                                         * — packets freeze on odd */
    let n = 0;
    for (let i = 0; i < 6; i++) {
      const c = RING_CH[i];
      for (let s = 0; s < side; s++) {
        for (let e = 0; e < 13; e++) {
          wset(x, y, z, 2 * e, 20);
          wset(x, y, z, 2 * e + 1, 20);
        }
        wset(x, y, z, c, 110);   // dominant member
        if (stream) {
          pset(x, y, z, c, stream);
          nuset(x, y, z, c, 128);
        }
        const v = CV[c];
        x += v[0]; y += v[1]; z += v[2]; n++;
      }
    }
    return n;
  };

  /* wound ball — the spinning condenser: r≤3 ball, every edge pair
   * wound 120/180 (bias sign picks the handedness), mass spark 10.
   * bias>0 → -dd (the sterile churning species); bias<0 → +dd (the
   * accreting species — ~1.7x the mass: the substrate chirality). */
  const seedWound = (cx, cy, cz, bias, w = 120) => {
    /* w scales the whole recipe — 120/180 is the verified species;
     * a sparse 50/75 seed shows the interior + accretion arc */
    const a = bias > 0 ? w : Math.round(w * 1.5),
          b = bias > 0 ? Math.round(w * 1.5) : w;
    let n = 0;
    for (let dz = -3; dz <= 3; dz++)
    for (let dy = -3; dy <= 3; dy++)
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy + dz * dz > 9) continue;
      const x = cx + dx, y = cy + dy, z = cz + dz;
      if (x < 0 || x >= W3 || y < 0 || y >= H3 || z < 0 || z >= D3) continue;
      for (let e = 0; e < 13; e++) {
        wset(x, y, z, 2 * e, a);
        wset(x, y, z, 2 * e + 1, b);
      }
      mset(x, y, z, 10);
      n++;
    }
    return n;
  };

  /* chiral pair — one of each handedness. The -dd ball churns and
   * stays small; the +dd ball accretes ~1.7x — the parity-violating
   * asymmetry side by side. Flip the View to 'handed' to see the
   * coils' opposite sign. */
  const seedPair = (cx, cy, cz) => {
    const n = seedWound(cx - 6, cy, cz, 1) + seedWound(cx + 6, cy, cz, -1);
    return n;
  };

  /* meson — two -dd condensers joined by a heavy tube (winding 200
   * dominant member on the ch6/8 zigzag — outranks the knots' own
   * 180 so the rail pierces their shells). The strong-force demo:
   * the tube mediates traffic; watch 'current' view. */
  const seedMeson = (cx, cy, cz) => {
    let n = seedWound(cx - 6, cy, cz, 1) + seedWound(cx + 6, cy, cz, 1);
    let x = cx - 4, y = cy, i = 0;
    while (x <= cx + 4) {
      for (let e = 0; e < 13; e++) {
        wset(x, y, cz, 2 * e, 25);
        wset(x, y, cz, 2 * e + 1, 25);
      }
      wset(x, y, cz, i % 2 ? 8 : 6, 200);
      x += 1; y += i % 2 ? -1 : 1; i++; n++;
    }
    return n;
  };

  /* bond — walk the edge graph from A to B, boosting the dominant
   * member to 200 on each hop: a flux tube that out-ranks the
   * knots' 180 so it pierces their shells. Even-parity cells
   * throughout (edge hops preserve parity). */
  const seedBond = (ax, ay, az, bx, by, bz) => {
    let x = ax, y = ay, z = az, n = 0;
    for (let s = 0; s < 40 && !(x === bx && y === by && z === bz); s++) {
      let bc = 6, bs = -2;
      for (let c = 6; c < 18; c++) {
        const v = CV[c];
        const sc = v[0] * (bx - x) + v[1] * (by - y) + v[2] * (bz - z);
        if (sc > bs) { bs = sc; bc = c; }
      }
      const v = CV[bc];
      x += v[0]; y += v[1]; z += v[2];
      for (let e = 0; e < 13; e++) {
        wset(x, y, z, 2 * e, 25);
        wset(x, y, z, 2 * e + 1, 25);
      }
      wset(x, y, z, bc, 200);
      n++;
    }
    return n;
  };

  /* proton candidate — three -dd condensers BOUND by flux tubes:
   * the 3-quark bound-state attempt with actual confinement
   * infrastructure, not three free knots in a vacuum. The tubes
   * still slowly bleed, but they mechanically link the trio. */
  const seedProton = (cx, cy, cz) => {
    /* even-parity triangle — bonds must land on even cells or
     * they hold structure but can't conduct */
    const A = [cx, cy - 6, cz], B = [cx - 6, cy + 6, cz], C = [cx + 6, cy + 6, cz];
    let n = seedWound(A[0], A[1], A[2], 1)
          + seedWound(B[0], B[1], B[2], 1)
          + seedWound(C[0], C[1], C[2], 1);
    n += seedBond(A[0], A[1], A[2], B[0], B[1], B[2]);
    n += seedBond(B[0], B[1], B[2], C[0], C[1], C[2]);
    n += seedBond(C[0], C[1], C[2], A[0], A[1], A[2]);
    return n;
  };

  /* zoo — the species census side by side: plain ball (condenser),
   * ring (rail), wound ball (spinning condenser). Verified:
   * balls accrete, rings are pure structure, wound balls hold
   * 9x the mass with locked circulation. */
  /* charged condenser — a wound lump carrying net charge on
   * every cell: the charge-sign binding law's test object */
  /* charged condenser — a LIGHT knot (mass 48, winding 48, not
   * the saturated 256/96 lump — the charge register shouldn't
   * blow the view to white) with net charge on every cell. */
  const seedChargedLump = (cx, cy, cz, chg) => {
    let n = 0;
    for (let dz = -3; dz <= 3; dz++)
      for (let dy = -3; dy <= 3; dy++)
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy + dz * dz > 9) continue;
          for (let e = 0; e < 13; e++) {
            wset(cx + dx, cy + dy, cz + dz, 2 * e, 48);
            wset(cx + dx, cy + dy, cz + dz, 2 * e + 1, 48);
          }
          mset(cx + dx, cy + dy, cz + dz, 48);
          cset(cx + dx, cy + dy, cz + dz, chg);
          n++;
        }
    return n;
  };
  const seedZoo = (cx, cy, cz) => {
    let n = seedLump(cx - 10, cy, cz);            // plain knot
    n += seedRing(cx - 2, cy - 1, cz, 0);         // bare ring
    n += seedWound(cx + 10, cy, cz, 1);           // wound ball —
                                                  // pulled off the
                                                  // edge band
    return n;
  };

  /* dial setter with a stale-artifact guard — a knob absent from an
   * older wasm build degrades to a no-op instead of a crash */
  const set = (n, v) => { const f = wasm[`_moore26_${n}_set`]; if (f) f(v); };
  /* scenario dispatch — shared by the Scenario select AND reset,
   * so ⟲ restores the same seed every time. */
  const seedScenario = (s) => {
    /* per-scenario state that inject()/tick consult — clear first so
     * a stale fixture can't leak into the next seed */
    ui.laserCells = null; ui.beamNu = 0;
    /* the sealed Campaign-6 configuration — every scenario runs the
     * measured engine, not the legacy zero-default paths. Same dial
     * set the unified headless audits seal their numbers against:
     * E_REST mass law, sheet-aware merge arbitration, mode-ledgered
     * heat, funded absorption recoil, reflecting declines, the wide
     * arbitration window, and lossless-vacuum flight (the toll lives
     * inside occupied media only). Dial statics persist across
     * moore26_init, so every branch below re-states its settings. */
    set('energy_mass', 1);       /* m0 = E_REST — the sealed mass law */
    set('frame_gate', 1);        /* sheet-aware merge arbitration */
    set('mode_ledger', 1);       /* heat underpinned by modes */
    set('rung_shift', 1);        /* rung-cascade rate */
    set('catch_recoil', 1);      /* funded absorption kicks */
    set('reflect', 255);         /* declined offers reflect */
    set('incip_ttl', 200);       /* wide arbitration window */
    set('vac_flight', 1);        /* lossless vacuum — toll in media */
    set('evap_shift', 4);        /* calibrated mass tax */
    /* measured emission law: radiated quanta carry the structure's
     * characteristic line (geo_gap), not shed/2 — the spectral
     * signature is what makes radiative decay readable */
    set('res_emit', 1);
    /* Deliberately OFF: rest_decay (drains desc-bearing parked mass —
     * the demo's seeds ARE the scene, not audit apparatus) and the
     * bath/stress arms (vac_pol/embath/wave_press/vac_wave/maxwell —
     * arm-specific noise floors, not engine defaults). Pinned anyway —
     * dials persist across moore26_init, so OFF must be restated. */
    set('rest_decay', 0);
    set('vac_pol', 0); set('embath', 0); set('wave_press', 0);
    set('vac_wave', 0); set('maxwell', 0);
    /* moving-body arms (walker/glide): the funded-kick recoil law
     * burns mass per hop — the composite-dissolution failure the
     * intact-band audit found — so they run the legacy flat kick.
     * skel=6 is the mid-band intact setting; the unified audit
     * baseline elsewhere is 3. */
    const moving = (s === 'glide' || s === 'walker');
    set('recoil_law', moving ? 0 : 4);
    set('skeleton_shift', moving ? 6 : 3);
    /* glide/walker = the momentum scenarios: inertial drift ON so the
     * knot can walk on stored p; all other scenarios run it off.
     * They also get the full torus (wrap=7): the box's open walls park
     * a walker with its p intact — a wall-pin reads as a stall. On the
     * torus the walk runs indefinitely, Newton-1 for real. Every other
     * scenario keeps the bounded box (emitters need walls/absorb). */
    set('momentum', moving ? 255 : 0);
    set('wrap', moving ? 7 : 0);
    /* composite-coherence tuners — bond-share carries the impulse
     * through committed conduits (1 bond/tick internal sound speed);
     * vol-route draws lockstep hops from the shared reservoir.
     * Only the walker needs them. */
    set('bond_share', s === 'walker' ? 1 : 0);
    set('vol_route', s === 'walker' ? 1 : 0);
    /* scenario-specific registers: ring needs the rail bypass ON
     * (persistent current); the rest run negotiation as normal */
    /* rail_gate: the waveguide bypass — ring AND link both carry
     * painted rail streams; without it packets fly straight off the
     * diamond corners into vacuum instead of circulating the loops */
    set('rail_gate', (s === 'ring' || s === 'link') ? 64 : 0);
    if (s === 'glide') {
      /* bare-mass knot + seeded momentum — the Newton-1 coast. Mass
       * goes on ODD cells only: the matter lattice walks odd->odd
       * through the even conduit; even cells just feed field-drag.
       * No winding on purpose: committed winding can't hop (the
       * speed-structure exclusion) — a wound knot sheds its mass and
       * strands a winding exoskeleton at the origin. Bare mass
       * coasts farther and leaves only faint relay crumbs behind. */
      for (let dz = -1; dz <= 1; dz++)
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const x = CX + dx, y = CY + dy, z = CZ + dz;
            const odd = ((x + y + z) & 1) !== 0;
            if (odd) mset(x, y, z, 200);
            if (wasm._moore26_momentum_at_set)
              wasm._moore26_momentum_at_set(x, y, z, 3, odd ? 3200 : 400);
          }
      return 27;
    }
    /* absorbing wall for emitter scenarios — torus wrap would
     * recirculate the pumped stream back into the scene. laser too:
     * the amplified beam should exit, not wrap and re-hit */
    set('absorb', (s === 'attract' || s === 'repel' || s === 'laser') ? 1 : 0);
    /* tube scenario = the STRING LIFECYCLE in three ribbons:
     * top: a 220 string — glows then conducts its winding into the
     * vacuum (bare tubes dim; the energy spreads, not vanishes)
     * mid: a 17-node FUSE string at 118 — ramps to criticality over
     * ~10 ticks and fractures live (the watchable snap)
     * bot: a 140 string — slowest drain, stays lit longest */
    if (s === 'tube') {
      seedTube(CX, CY, CZ - 4, 5, 240);            // bright bleeder
      fuse = seedTube(CX, CY, CZ, 8, 124).cells;   // fuse -> snap
      return seedTube(CX, CY, CZ + 4, 5, 200).n;   // lit slow-drain
    }
    if (s === 'lump') return seedLump(CX, CY, CZ);
    if (s === 'buckle') return seedBuckle(16);
    /* ring scale: the big 36-cell loop at center + two tiny 6-cell
     * loops near the edges — same topology, very different size.
     * All starts are even-parity (odd cells can't carry packets) */
    /* the ring ladder — four {111} loops at sides 1,2,4,6 (6,12,24,
     * 36 cells) — same topology, a size series. All starts even-
     * parity, all spans on-grid. */
    if (s === 'ring') {
      /* positions are grid fractions — the ladder must fit the
       * 32^3 default, not just 64^3 (hardcoded 64-grid coords was
       * the iPhone OOB) */
      /* spread so no two rails share a cell — each loop is an
       * independent persistent current, not a coupled junction */
      seedRing((W3 * 11 >> 4), (W3 * 13 >> 4), (W3 * 4 >> 4), 2, 1);
      seedRing((W3 * 12 >> 4), (W3 * 11 >> 4), (W3 * 10 >> 4), 2, 2);
      seedRing((W3 * 10 >> 4), (W3 * 2 >> 4), (W3 * 6 >> 4), 2, 4);
      return seedRing(CX - 6, CY - 6, CZ + 6, 2, 6);  // 36-cell center
    }
    /* wound = a SPARSE seed + quantum pump — you watch the condenser
     * accrete into the saturated ball instead of starting finished */
    /* link — the Hopf link: two perpendicular diamond loops
     * interlocked — the 2-component species. Diamonds close in
     * one plane (xy via 6/8/7/9, xz via 10/12/11/13); B's center
     * threads A's hole so the loops can't separate without
     * breaking a rail. */
    if (s === 'link') {
      const dia = (cx, cy, cz, ch) => {
        let x = cx, y = cy, z = cz, n = 0;
        for (let i = 0; i < 4; i++) {
          const c = ch[i];
          for (let s = 0; s < 2; s++) {
            for (let e = 0; e < 13; e++) {
              wset(x, y, z, 2 * e, 20);
              wset(x, y, z, 2 * e + 1, 20);
            }
            wset(x, y, z, c, 110);
            pset(x, y, z, c, 2);
            nuset(x, y, z, c, 128);
            const v = CV[c]; x += v[0]; y += v[1]; z += v[2]; n++;
          }
        }
        return n;
      };
      /* A: xy-diamond centered (32,32,32); B: xz-diamond offset
       * +2x — its plane threads A's hole → interlocked */
      dia(CX - 2, CY, CZ, [6, 8, 7, 9]);
      return dia(CX, CY, CZ, [10, 12, 11, 13]);
    }
    /* attract — the VERIFIED probe geometry, scaled: the ev45=331
     * run put a charged knot at (3/8)W and a ch6 {+1,+1} stream 10
     * cells upstream. +q upstream repels the +par stream, -q at the
     * far end attracts it — same measurement, made visible. */
    /* charged WALL — a slab of charged cells spanning the stream
     * path: every +par packet must negotiate the sign gate, so the
     * repulsion/attraction is a barrier vs a doorway, not a subtle
     * bend. attract = -q wall (swallows the stream); repel = +q
     * wall (the stream piles up against it). */
    const chargeWall = (wx, chg) => {
      let n = 0;
      for (let dy = -5; dy <= 5; dy++)
        for (let dz = -5; dz <= 5; dz++) {
          const x = wx, y = CY + dy, z = CZ + dz;
          /* saturated winding (140 ~ confirm cap) — offers must
           * JAM on the wall before they confirm, which is what
           * stacks armed>=cap and fires the sign gate */
          wset(x, y, z, 6, 140); wset(x, y, z, 7, 140);
          cset(x, y, z, chg); n++;
        }
      return n;
    };
    if (s === 'attract' || s === 'repel') {
      ui.pump = true; ui.pumpRate = 20;
      const wx = (W3 * 5 >> 3);
      ui.pumpAt = [wx, CY, CZ];
      /* |q|=40: same-sign -> cap=4, opposite -> cap=8 — the real
       * contrast (|q|=104 clamped both to 4 — no difference) */
      const chg = s === 'repel' ? 40 : -40;
      ui.chargeSites = [[wx, CY - 4, CZ, chg], [wx, CY + 4, CZ, chg]];
      return chargeWall(wx, chg);
    }
    /* laser — the measured stimulated-emission demo: a gain medium
     * of wound cells lying ON the beam path, pumped so geo_gap stays
     * pinned at 32, probed by a resonant nu=32 beam. Offers arm at
     * the line -> ev17 fires: the probe transmits AND clones — the
     * stream gets brighter through the knot, not dimmer */
    if (s === 'laser') {
      ui.laserCells = [];
      /* three even cells along ch6 {1,1,0} through center — the beam
       * passes through all of them. All 6 edge pairs @128: committed
       * volume 1536 > 512 floor, weakest pair 128 -> geo_gap = 32 */
      for (const d of [-1, 0, 1]) {
        const kx = CX + d, ky = CY + d, kz = CZ;
        mset(kx, ky, kz, 256);
        for (let c = 6; c < 18; c++) wset(kx, ky, kz, c, 128);
        ui.laserCells.push([kx, ky, kz]);
      }
      ui.beam = true; ui.beamNu = 32;   /* resonant probe at the line */
      return 3;
    }
    /* walker — the bonded-pair composite: two odd-cell masses linked
     * by a committed conduit, drift + bond-share + vol-route ON.
     * The impulse crosses the bond at 1 bond/tick; both cells draw
     * identical hops from their equilibrated reservoir and translate
     * in LOCKSTEP — structure that walks, not mass escaping a shell.
     * Seeded upwind of the {1,1,0} path for ~24 cells of runway
     * before the boundary (relays can't hop off-grid — the walk
     * honestly ends at the wall). */
    if (s === 'walker') {
      /* three-cell chain — odd members at cx-2/cx/cx+2 linked by two
       * committed conduits (cx must be ODD so members sit on the
       * relay lattice at every grid size). On the scenario's torus
       * the trio loops the {1,1,0} diagonal indefinitely — ~1
       * cell/tick in lockstep, verified 4+ circuits / 400t. */
      const cx = CX - 7, cy = Math.max(2, CY - 8);   /* odd cx at any even W3; cy>=2 keeps the chain off the boundary plane */
      const members = [[cx - 2, cy, CZ], [cx, cy, CZ], [cx + 2, cy, CZ]];
      for (const [kx, ky, kz] of [[cx - 1, cy, CZ], [cx + 1, cy, CZ]])
        for (let c = 6; c < 18; c++) wset(kx, ky, kz, c, 64);
      for (const [x, y, z] of members) {
        mset(x, y, z, 200);
        if (wasm._moore26_momentum_at_set)
          wasm._moore26_momentum_at_set(x, y, z, 3, 3200);
      }
      return members.length;
    }
    if (s === 'pair') return seedPair(CX, CY, CZ);
    if (s === 'meson') return seedMeson(CX, CY, CZ);
      /* quark = a sparse +dd seed under the quantum pump — the
     * accreting species forming live (amber coil, grows fastest) */
    if (s === 'quark') {
      ui.pump = true; ui.pumpAt = [CX, CY, CZ];
      return seedWound(CX, CY, CZ, -1, 50);
    }
    if (s === 'proton') return seedProton(CX, CY, CZ);
    if (s === 'zoo') return seedZoo(CX, CY, CZ);
    return 0;
  };

  // Camera ray -> lattice cell on the slice plane
  const pickCell = (cx, cy) => {
    const r = canvas.getBoundingClientRect();
    const nx = ((cx - r.left) / r.width) * 2 - 1;
    const ny = 1 - ((cy - r.top) / r.height) * 2;
    const asp = canvas.width / Math.max(1, canvas.height);
    const th = Math.tan(0.45);
    const vx = nx * th * asp, vy = ny * th, vz = -1;
    const cyw = Math.cos(cam.yaw), syw = Math.sin(cam.yaw);
    const cph = Math.cos(cam.pitch), sph = Math.sin(cam.pitch);
    const d1 = { x: vx, y: vy * cph + vz * sph, z: -vy * sph + vz * cph };
    const dW = { x: d1.x * cyw - d1.z * syw, y: d1.y, z: d1.x * syw + d1.z * cyw };
    const c1 = { x: 0, y: cam.dist * sph, z: cam.dist * cph };
    const cW = { x: -c1.z * syw + cam.cx, y: c1.y + cam.cy, z: c1.z * cyw + cam.cz };
    if (Math.abs(dW.z) < 1e-3) return null;
    const t = (ui.zCenter - cW.z) / dW.z;
    if (t <= 0) return null;
    return {
      lx: Math.round(cW.x + t * dW.x),
      ly: Math.round(cW.y + t * dW.y),
      lz: Math.round(ui.zCenter),
    };
  };

  // ---------- GL ----------
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);

  const U = {};
  for (const n of ['u_mvp', 'u_vol', 'u_size', 'u_z_center', 'u_z_thickness',
    'u_ghost_alpha', 'u_qmin', 'u_trail', 'u_colorMode', 'u_vol2',
    'u_cam_pos', 'u_view_dir', 'u_dep_center', 'u_depth',
    'u_nx', 'u_ny', 'u_nxy', 'u_step'])
    U[n] = gl.getUniformLocation(prog, n);

  const maxTex = gl.getParameter(gl.MAX_3D_TEXTURE_SIZE);
  if (Math.max(W3, H3, D3) > maxTex) {
    hud.textContent = `grid ${W3}x${H3}x${D3} exceeds GL 3D texture limit (${maxTex})`;
    return () => {};
  }
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_3D, tex);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, W3, H3, D3, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]])
    gl.texParameteri(gl.TEXTURE_3D, k, v);
  gl.uniform1i(U.u_vol, 0);
  gl.activeTexture(gl.TEXTURE0);
  const tex2 = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_3D, tex2);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, W3, H3, D3, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]])
    gl.texParameteri(gl.TEXTURE_3D, k, v);
  gl.uniform1i(U.u_vol2, 1);
  gl.activeTexture(gl.TEXTURE0);
  /* stale mt/-nm glue may predate rg2 — upload a zeroed texture so
   * current/handed views degrade to dark rather than crashing */
  const hasRg2 = typeof wasm._moore26_rg2_refresh === 'function';
  const zeroTex = hasRg2 ? null : (() => {
    const z = new Uint8Array(N3 * 4);
    for (let i = 1; i < z.length; i += 4) z[i] = 128;  // neutral handedness
    return z;
  })();
  const upload = () => {
    wasm._moore26_rg_refresh();
    if (hasRg2) wasm._moore26_rg2_refresh();
    /* refresh both buffers BEFORE grabbing the heap view — the rg
     * mallocs can grow wasm memory and invalidate a stale h8. */
    const rgPtr = wasm._moore26_rg_pointer();
    const rg2Ptr = hasRg2 ? wasm._moore26_rg2_pointer() : 0;
    const h8 = wasm.HEAPU8 || new Uint8Array(wasm.wasmMemory.buffer);
    gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, W3, H3, D3, gl.RGBA, gl.UNSIGNED_BYTE,
      h8.subarray(rgPtr, rgPtr + N3 * 4));
    gl.activeTexture(gl.TEXTURE1);
    gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, W3, H3, D3, gl.RGBA, gl.UNSIGNED_BYTE,
      hasRg2 ? h8.subarray(rg2Ptr, rg2Ptr + N3 * 4) : zeroTex);
    gl.activeTexture(gl.TEXTURE0);
  };

  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    say('GPU context lost — restarting…', 5000);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    /* context restore re-inits the WHOLE sim — the wasm module and
     * its grid state are lost with it (the sim restarts fresh).
     * This is the 'state draining' that shows under GPU pressure. */
    root.dispatchEvent(new CustomEvent('cascade:reinit'));
  });

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(false);          // additive glow must not write depth —
                                // a near dim quad would occlude a far
                                // bright one (the black-disc artifact)
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);   // additive — transparent glow, overlaps brighten

  // ---------- camera ----------
  const cam = { yaw: 0.7, pitch: 0.45, dist: 70, cx: cenX, cy: cenY, cz: cenZ };
  const tgt = { ...cam };
  let lastInteract = 0, dirty = true;
  const poke = () => { lastInteract = performance.now(); };
  let dragging = false, lx = 0, ly = 0;
  const pts = new Map();   /* active pointers — multi-touch track */
  let pinch = null;        /* {d, cx, cy, dist} while 2 fingers down */
  /* suppress the browser context menu — right-drag is camera control */
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  /* inject as a reusable fn — tap fires once, hold-to-repeat fires
   * every ~350ms while the pointer stays down */
  const fireInject = (cell, shiftKey) => {
      if (cell) {
        if (ui.tubeArm) {
          /* the fuse — paint sub-critical (120) then ramp +1/tick:
           * the string glows to criticality for ~8 ticks before the
           * engine's own gate fires the fracture. A watchable snap.
           * evenSnap: tube cells must sit on the transport parity or
           * the string can't conduct — an odd-plane tube is inert */
          const [tx, ty, tz] = evenSnap(cell.lx, cell.ly, cell.lz);
          const { n, cells } = seedTube(tx, ty, tz, 8, 124);
          if (n) fuse = cells;
          say(n ? `fuse lit — string saturating…` : 'off-lattice', 3500);
        } else if (ui.ringArm) {
          /* even-parity snap — ring cells must carry packets */
          const px = cell.lx, py = cell.ly, pz = cell.lz;
          let [rx, ry, rz] = [px, py, pz];
          if ((rx + ry + rz) & 1) rz = Math.min(rz + 1, D3 - 1);
          const n = seedRing(rx, ry, rz, 2);
          /* painted rails only carry a persistent current when the
           * waveguide bypass is on — enable it and say so */
          wasm._moore26_rail_gate_set(64);
          say(n ? `waveguide loop painted — ${n} cells, stream riding (rail bypass on)` : 'off-lattice', 3500);
        } else if (ui.thrustArm) {
          /* the kick — write momentum[THRUST_AXIS] directly on a 3³
           * block at the tap point: an impulse on that pair axis, then
           * it coasts on stored p. Shift-click kicks the opposite
           * direction. THRUST_AXIS is pair5 = {1,0,1} — deliberately
           * NOT the walker's pair3 {1,1,0}, so kicking a walker always
           * adds a visible new component instead of topping up a
           * saturated axis (a saturated kick was a silent no-op).
           * Two gotchas: the engine only listens to p when inertial
           * drift is ON (walker/glide turn it on — other scenarios run
           * it off, so enable it here like the ring tool arms
           * rail_gate); and kicking vacuum does nothing — say so
           * honestly. */
          if (wasm._moore26_momentum_at_set) {
            const dir = shiftKey ? -1 : 1;
            let mass = 0;
            for (let dz = -1; dz <= 1; dz++)
              for (let dy = -1; dy <= 1; dy++)
                for (let dx = -1; dx <= 1; dx++) {
                  const kx = cell.lx + dx, ky = cell.ly + dy, kz = cell.lz + dz;
                  if (kx >= 0 && kx < W3 && ky >= 0 && ky < H3 && kz >= 0 && kz < D3) {
                    /* odd cells carry the walk — strong p there;
                     * even cells just feed the field-drag */
                    const odd = ((kx + ky + kz) & 1) !== 0;
                    wasm._moore26_momentum_at_set(kx, ky, kz, 5, (odd ? 3200 : 400) * dir);
                    mass += wasm._moore26_mass_get(kx, ky, kz);
                  }
                }
            if (wasm._moore26_momentum_set) wasm._moore26_momentum_set(255);
            say(mass > 0
              ? `${dir > 0 ? '+' : '-'}{1,0,1} impulse applied — inertial drift on, coasting`
              : 'kick went to vacuum — tap on a structure to move it', 3500);
          } else say('momentum register not in this wasm build', 3500);
        } else {
          /* shift-click flips the handedness — paint chiral pairs */
          const n = seedWound(cell.lx, cell.ly, cell.lz, shiftKey ? -1 : 1);
          say(n ? `${shiftKey ? '+dd' : '-dd'} condenser dropped — ${n} sites bound` : 'off-lattice', 2500);
        }
      } else say('edge-on view — pick while the slice plane is facing you', 4500);
  };
  let holdTimer = null;
  canvas.addEventListener('pointerdown', e => {
    poke();
    /* left button paints when a tool is armed — right/middle drag is
     * always camera orbit, tool or not */
    if (e.button === 0 && (ui.lumpArm || ui.tubeArm || ui.ringArm || ui.thrustArm)) {
      const cell = pickCell(e.clientX, e.clientY);
      fireInject(cell, e.shiftKey);
      /* hold-to-repeat — keep injecting while the pointer stays down */
      holdTimer = setInterval(() => {
        const c2 = pickCell(e.clientX, e.clientY);
        if (c2) fireInject(c2, e.shiftKey);
      }, 350);
      canvas.setPointerCapture(e.pointerId);
      return;
    }
    dragging = true; lx = e.clientX; ly = e.clientY;
    tgt.yaw = cam.yaw; tgt.pitch = cam.pitch;
    /* multi-pointer track — two fingers = pinch zoom + centroid orbit */
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) {
      const p = [...pts.values()];
      pinch = { d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y),
                cx: (p[0].x + p[1].x) / 2, cy: (p[0].y + p[1].y) / 2,
                dist: tgt.dist };
    }
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    poke();
    const rec = pts.get(e.pointerId);
    if (rec) { rec.x = e.clientX; rec.y = e.clientY; }
    if (pinch && pts.size >= 2) {
      /* pinch — scale distance by finger spread, orbit by centroid */
      const p = [...pts.values()];
      const nd = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      const ncx = (p[0].x + p[1].x) / 2, ncy = (p[0].y + p[1].y) / 2;
      if (pinch.d > 1) tgt.dist = Math.max(8, Math.min(400, pinch.dist * pinch.d / nd));
      tgt.yaw += (ncx - pinch.cx) * 0.006;
      tgt.pitch = Math.max(-1.55, Math.min(1.55, tgt.pitch + (ncy - pinch.cy) * 0.006));
      pinch.cx = ncx; pinch.cy = ncy;
      lx = e.clientX; ly = e.clientY;
      dirty = true;
      return;
    }
    tgt.yaw += (e.clientX - lx) * 0.006;
    tgt.pitch = Math.max(-1.55, Math.min(1.55, tgt.pitch + (e.clientY - ly) * 0.006));
    lx = e.clientX; ly = e.clientY;
    dirty = true;
  });
  const endPt = (e) => {
    if (holdTimer) { clearInterval(holdTimer); holdTimer = null; }
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 0) dragging = false;
    /* resume orbit baseline from the surviving finger's position */
    else if (pts.size === 1) { const p = [...pts.values()][0]; lx = p.x; ly = p.y; }
  };
  canvas.addEventListener('pointerup', endPt);
  canvas.addEventListener('pointercancel', endPt);
  const keepAwake = async () => {
    if (!document.hidden && !wakeLock && 'wakeLock' in navigator)
      try { wakeLock = await navigator.wakeLock.request('screen'); } catch (_) {}
  };
  let wakeLock = null;
  keepAwake();
  document.addEventListener('visibilitychange', keepAwake);
  canvas.addEventListener('wheel', e => {
    e.preventDefault(); poke();
    if (e.shiftKey) {
      /* shift+scroll scrubs the slice plane (advertised in HELP.slice) */
      ui.zCenter = Math.max(0, Math.min(D3 - 1, ui.zCenter + Math.sign(e.deltaY)));
      const zc = root.querySelector('[data-zcenter]');
      if (zc) { zc.value = ui.zCenter; zc.dispatchEvent(new Event('input')); }
    } else {
      tgt.dist = Math.max(8, Math.min(400, tgt.dist * (1 + e.deltaY * 0.001)));
    }
    dirty = true;
  }, { passive: false });

  // ---------- state / UI ----------
  const ui = {
    playing: true, tickMs: 0, budget: 400, tick: 0,
    zCenter: D3 >> 1, zThick: D3, ghostAlpha: 0.06, depthSlice: false,
    qmin: 1, size: 0.7, colorMode: 4, tps: 4, tickDebt: 0, trail: false,
    turntable: !matchMedia('(prefers-reduced-motion: reduce)').matches,
    drive: false, beam: false, lumpArm: false, tubeArm: false, ringArm: false, thrustArm: false,
    pump: false, pumpAt: null, pumpRate: 0, chargeSites: null, scenario: 'walker',
    boostT: 0, laserCells: null, beamNu: 0,
  };
  for (const [sel, max, val] of [['[data-zcenter]', D3 - 1, D3 >> 1], ['[data-zthick]', D3, D3]]) {
    const el = root.querySelector(sel);
    if (el) { el.max = max; el.value = val;
      const o = el.parentElement?.querySelector('output'); if (o) o.value = val; }
  }
  let rStep = 1, lastEv6 = 0, fuse = null;
  const strideInfo = () => {
    const nx = Math.ceil(W3 / rStep), ny = Math.ceil(H3 / rStep), nz = Math.ceil(D3 / rStep);
    return { nx, ny, nxy: nx * ny, count: nx * ny * nz };
  };
  const bootT = performance.now();
  let lowT = null, highT = null, lastSpent = 0;

  const spinBtn = root.querySelector('[data-spin]');
  if (spinBtn && !ui.turntable) { spinBtn.classList.remove('on'); spinBtn.setAttribute('aria-pressed', 'false'); }
  seedScenario(ui.scenario);   /* boot seeds the default scenario (walker) */
  const bind = (sel, ev, fn) => { const el = root.querySelector(sel); if (el) el.addEventListener(ev, fn); return el; };
  const toggle = (sel, key, onSay, offSay) => bind(sel, 'click', e => {
    ui[key] = !ui[key];
    const b = e.currentTarget;
    b.classList.toggle('on', ui[key]);
    b.setAttribute('aria-pressed', String(ui[key]));
    say(ui[key] ? onSay : offSay);
  });
  bind('[data-play]', 'click', e => { ui.playing = !ui.playing; const g = e.currentTarget.querySelector('.g'); if (g) g.textContent = ui.playing ? '⏸' : '▶'; else e.currentTarget.textContent = ui.playing ? '⏸' : '▶'; });
  bind('[data-step]', 'click', () => {
    if (ui.drive || ui.beam || ui.pump) inject();
    wasm._moore26_tick();
    ui.tick++; upload(); dirty = true;
  });
  const thrustBtn = root.querySelector('[data-thrust]');
  const setThrustArm = (on) => {
    ui.thrustArm = on;
    canvas.style.cursor = on ? TOOL_CURSOR : '';
    if (thrustBtn) { thrustBtn.classList.toggle('armed', on); thrustBtn.setAttribute('aria-pressed', String(on)); }
    say(on ? 'thrust tool armed — tap a structure to kick it along {1,0,1} · shift-tap = {-1,0,-1} · ⚡ to cancel' : '', 0);
  };
  bind('[data-thrust]', 'click', () => { setLumpArm(false); setTubeArm(false); setRingArm(false); setThrustArm(!ui.thrustArm); });
  bind('[data-reset]', 'click', () => {
    /* re-init = full scenario reset, not just clear — restores the
     * initial quiet field the feed/beam/lump tools build on. */
    wasm._moore26_init(W3, H3, D3); ui.tick = 0; fuse = null;
    rStep = 1; lowT = highT = null;
    /* reset restores the CURRENT scenario (re-seed, keep toggles) —
     * without this, reset always dropped to cold vacuum */
    seedScenario(ui.scenario);
    /* the scenario may re-arm emitters (laser re-arms the beam) —
     * re-sync the buttons or they can lie about the live stream */
    for (const [sel, on] of [['[data-drive]', ui.drive], ['[data-beam]', ui.beam]]) {
      const b = root.querySelector(sel);
      if (b) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
    }
    upload(); dirty = true;
    say(ui.drive ? 'cleared — spokes are still feeding' : 'cleared — cold vacuum');
  });

  bind('[data-scenario]', 'change', e => {
    wasm._moore26_init(W3, H3, D3); ui.tick = 0; fuse = null;
    rStep = 1; lowT = highT = null;
    /* a scenario REPLACES the scene: clear + restore default toggles
     * (feed on, beam/tools off) so the seed isn't drowned by whatever
     * was running — reset alone keeps toggles untouched. */
    /* scenarios start QUIET — seeds behave on their own; feed/beam
     * are opt-in probes. Only 'vacuum' keeps the drive: the
     * convergent feed IS the vacuum scenario. */
    ui.scenario = e.target.value;
    ui.drive = false;   /* every scenario starts quiet — ☀ opts in */
    ui.beam = false;
    /* armed-tool flags go through the setters — raw ui.*Arm=false
     * left the button 'armed' class + tool cursor stale */
    setLumpArm(false); setTubeArm(false); setRingArm(false); setThrustArm(false);
    ui.pump = false; ui.pumpAt = null; ui.chargeSites = null; ui.pumpRate = 0;   // scenario dispatch re-arms
    const tSync = (sel, on) => { const b = root.querySelector(sel); if (b) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); } };
    const s = ui.scenario;
    seedScenario(s);
    /* sync toggles to the state the scenario left — laser re-arms
     * the beam, so a hardcoded 'false' would lie about the stream */
    tSync('[data-drive]', ui.drive); tSync('[data-beam]', ui.beam);
    upload(); dirty = true;
    say(s === 'vacuum' ? 'cold vacuum' : `seeded ${s}`);
  });
  toggle('[data-drive]', 'drive',
    'convergent feed on — 26 quantum spokes pouring at the core',
    'feed cut — the core starves');
  toggle('[data-beam]', 'beam',
    '{1,1,0} quantum beam on — the probe stream',
    'beam off');
  /* armed-tool cursor — white crosshair edged in black: reads on the
   * dark canvas AND any bright field underneath (a fixed cursor can't
   * sample the pixel under it, so carry both colors). */
  const TOOL_CURSOR = `url("data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24">' +
    '<path d="M12 3v18M3 12h18" stroke="black" stroke-width="4.5" stroke-linecap="round"/>' +
    '<path d="M12 3v18M3 12h18" stroke="white" stroke-width="2" stroke-linecap="round"/>' +
    '</svg>')}") 12 12, crosshair`;
  const lumpBtn = root.querySelector('[data-lump]');
  const tubeBtn = root.querySelector('[data-tube]');
  const ringBtn = root.querySelector('[data-ringt]');
  const setLumpArm = (on) => {
    ui.lumpArm = on;
    canvas.style.cursor = on ? TOOL_CURSOR : '';
    if (lumpBtn) { lumpBtn.classList.toggle('armed', on); lumpBtn.setAttribute('aria-pressed', String(on)); }
    say(on ? 'lump tool armed — tap to drop a -dd condenser · shift-tap = +dd · ⌖ to cancel' : '', 0);
  };
  const setTubeArm = (on) => {
    ui.tubeArm = on;
    canvas.style.cursor = on ? TOOL_CURSOR : '';
    if (tubeBtn) { tubeBtn.classList.toggle('armed', on); tubeBtn.setAttribute('aria-pressed', String(on)); }
    say(on ? 'tube tool armed — tap to paint a saturated flux string · — to cancel' : '', 0);
  };
  const setRingArm = (on) => {
    ui.ringArm = on;
    canvas.style.cursor = on ? TOOL_CURSOR : '';
    if (ringBtn) { ringBtn.classList.toggle('armed', on); ringBtn.setAttribute('aria-pressed', String(on)); }
    say(on ? 'ring tool armed — tap to paint a waveguide loop + stream · ◦ to cancel' : '', 0);
  };
  bind('[data-lump]', 'click', () => { setTubeArm(false); setRingArm(false); setThrustArm(false); setLumpArm(!ui.lumpArm); });
  bind('[data-tube]', 'click', () => { setLumpArm(false); setRingArm(false); setThrustArm(false); setTubeArm(!ui.tubeArm); });
  bind('[data-ringt]', 'click', () => { setLumpArm(false); setTubeArm(false); setThrustArm(false); setRingArm(!ui.ringArm); });
  bind('[data-spin]', 'click', e => {
    ui.turntable = !ui.turntable;
    e.currentTarget.setAttribute('aria-pressed', String(ui.turntable));
    e.currentTarget.classList.toggle('on', ui.turntable);
    poke();
  });
  const readout = e => {
    const o = e.target.parentElement?.querySelector('output');
    if (o) o.value = e.target.value;
  };
  bind('[data-zcenter]', 'input', e => { ui.zCenter = +e.target.value; readout(e); dirty = true; });
  bind('[data-zthick]', 'input', e => { ui.zThick = +e.target.value; readout(e); dirty = true; });
  bind('[data-qmin]', 'input', e => { ui.qmin = +e.target.value; readout(e); dirty = true; });
  bind('[data-size]', 'input', e => { ui.size = +e.target.value / 100; readout(e); dirty = true; });
  bind('[data-speed]', 'input', e => { ui.tps = +e.target.value; readout(e); });
  bind('[data-colormode]', 'change', e => { ui.colorMode = +e.target.value; dirty = true; });
  /* grid size is an init-time dim — reload with ?w rather than
   * trying to hot-resize the engine + 3D textures */
  const gridSel = root.querySelector('[data-grid]');
  if (gridSel) {
    /* an exotic ?w= (16, 128, ...) isn't in the menu — add it so the
     * select reflects the live grid instead of lying with 32³ */
    if (![...gridSel.options].some(o => o.value === String(W3)))
      gridSel.add(new Option(`grid ${W3}³`, W3));
    gridSel.value = String(W3);
  }
  bind('[data-grid]', 'change', e => {
    const p = new URLSearchParams(location.search);
    p.set('w', e.target.value);
    location.search = p.toString();
  });
  bind('[data-depth]', 'click', e => {
    ui.depthSlice = !ui.depthSlice;
    const b = e.currentTarget;
    b.classList.toggle('on', ui.depthSlice);
    b.setAttribute('aria-pressed', String(ui.depthSlice));
    say(ui.depthSlice
      ? 'depth slice — slab follows the camera; front shell peels away'
      : 'z-slice — slab fixed on the lattice z axis');
    dirty = true;
  });
  bind('[data-trail]', 'click', e => {
    ui.trail = !ui.trail;
    const b = e.currentTarget;
    b.classList.toggle('on', ui.trail);
    b.setAttribute('aria-pressed', String(ui.trail));
    say(ui.trail
      ? 'trail on — the relay wake shows (the substrate writes its own history)'
      : 'trail hidden — relay crumbs clipped below the floor');
    dirty = true;
  });
  bind('[data-zoom]', 'input', e => { tgt.dist = +e.target.value; readout(e); poke(); dirty = true; });
  /* ? help cards — one delegated listener covers every chip. The card
   * floats in the overlay stack until dismissed. */
  const HELP = {
    'grp-time': ['time controls', '⏸ play/pause the tick loop · ⏭ step exactly one tick · ⟲ reset — re-initializes the quiet field scenario.'],
    'grp-ops': ['session ops', '⟳ orbit — turntable camera; double-click the gizmo to reset the view.'],
    'grp-inject': ['injection tools', 'things you paint into the field: ⌖ lump — drop a -dd condenser (shift-tap = +dd) · — tube — paint a saturating fuse string · ◦ ring — paint a waveguide loop with a live stream · ⚡ thrust — kick a structure on the {1,0,1} axis (shift-tap = {-1,0,-1}).'],
    'grp-emit': ['emitters', 'sustained sources — toggle on, they run every tick: ☀ feed — convergent 26-spoke quantum drive pouring at the core · ➤ beam — quantum stream on {1,1,0}, the probe bombardment.'],
    focus: ['Focus', 'camera presets — named orbits plus a matched slice jump. Double-tap the gizmo to reset to Full lattice.'],
    view: ['View', 'render channel — composite: all layers · structure: occupancy · wake: phase · thermal: heat reservoir · pol: net charge · current: packets in flight (rail streams) · handed: dd coil handedness (indigo -dd, amber +dd).'],
    scenario: ['Scenario', 'reseed the field — then tap ? again for help specific to the selected scenario.'],
    grid: ['Grid', 'lattice resolution — 32³ is the default; 64³ gives structures more runway (scenes re-seed scaled to the grid). Changing it reloads the field — the engine allocates its buffers at init.'],
    slice: ['Slice', 'position of the slice plane — cells outside the Width window ghost to silhouettes. Shift+scroll on the canvas scrubs it.'],
    slab: ['Width', 'slice thickness in cells — max shows the whole volume, 1 isolates a single lattice plane.'],
    size: ['Size', 'billboard size per cell — pure cosmetics. Bigger fuses the lattice into foam, smaller resolves the discrete sites.'],
    speed: ['Speed', 'tick governor in ticks/sec — c here is 1 cell/tick, so uncapped the lattice outruns the eye.'],
    qmin: ['Q≥', 'density floor — a cell is clipped unless its brightest channel reads at least this. Raise it to strip haze and expose skeletons.'],
    zoom: ['Zoom', 'camera distance — same as scroll/pinch or the lens dial at the canvas edge.'],
  };
  /* per-scenario help — the ? chip beside the dropdown shows the
   * text for whatever scenario is currently loaded */
  const SCEN_HELP = {
    vacuum:  'truly empty lattice — nothing seeded.\n· ☀ feed is an opt-in probe: switch it on for the convergent drive.',
    tube:    'the string lifecycle:\n· top string bleeds its winding into the vacuum (tubes dim by conduction)\n· mid fuse string saturates and fractures live — the string-break\n· bottom drains slowly\npaint a longer one with — for another snap.',
    lump:    'a bound wound knot — it radiates from its surface only; interior density stalls decay.',
    buckle:  'a U-bent string — the curvature-screening probe (formerly flexoelectric). Fire ➤ beam at the bend and watch the charge response (pol view).',
    ring:    '{111} waveguide loops at four sizes (6/12/24/36 cells) — packets ride loss-free as persistent current.\nView: current.',
    link:    'the Hopf link — two perpendicular diamond loops interlocked. Stream rides both rails.\nView: current.',
    pair:    'one condenser of each handedness — a -dd and a +dd coil side by side.\nView: handed (indigo vs amber).',
    attract: 'a -q charged wall with a +par stream aimed at it — opposite-sign packets bind and pass through.\nWatch the stream continue past the wall.',
    repel:   'a +q charged wall with a +par stream aimed at it — same-sign packets are declined.\nWatch the spray pile up at the wall and the downstream thin out.',
    glide:   'a bare-mass knot coasting on seeded momentum — the Newton-1 relay.\n· mass walks odd->odd through the even conduit, ~1 cell/tick\n· each hop is a complete local handoff — there is no moving object, only transactions\n· the faint wake it leaves is the trail of formation events; the ≈ trail toggle hides it.\n· this scene runs on the torus — the knot wraps the seam and coasts forever.',
    quark:   'a sparse +dd condenser seed under the quantum pump — the accreting species forming live (amber coil).',
    walker:  'a bonded triad — three masses linked by committed conduits, momentum shared through the bonds.\n· the impulse crosses each bond at 1 bond/tick — an internal sound speed\n· the cells draw identical hops from their shared reservoir: LOCKSTEP, geometry held\n· a structure that walks — the triad is a relation, not a transported object\n· the lattice is a torus here — it walks the {1,1,0} diagonal forever.',
    laser:   'stimulated emission — three wound cells sit on the beam path, pumped so their line stays at nu=32, probed by a resonant nu=32 stream.\n· probes arm at the line and fire ev17: the transmitted packet gets a collimated clone — the beam leaves BRIGHTER than it entered\n· the pumped winding holds the line; unwound, the medium would detune and go dark — that detuning IS the measured linewidth.',
    meson:   'two -dd condensers bridged by a heavy flux tube — the strong-force demo.\n· the tube feeds the knots and may fracture (string-break)\n· the knots plateau while the bridge conducts',
    proton:  'three -dd condensers in a triangle — the 3-quark bound-state attempt.',
    zoo:     'the species census: plain ball (condenser) + bare ring (rail) + wound ball (spinning condenser), side by side.',
  };
  const card = root.querySelector('[data-card]');
  const cardTitle = root.querySelector('[data-card-title]');
  const cardBody = root.querySelector('[data-card-body]');
  let cardKey = null;
  const showCard = (key) => {
    const h = HELP[key]; if (!h || !card) return;
    /* same chip a second time = toggle closed */
    if (!card.hidden && cardKey === key) { card.hidden = true; cardKey = null; return; }
    cardTitle.textContent = h[0];
    cardBody.style.whiteSpace = 'pre-line';   // \n renders as a real line break
    cardBody.textContent = key === 'scenario' && SCEN_HELP[ui.scenario]
      ? SCEN_HELP[ui.scenario] : h[1];
    card.hidden = false; cardKey = key;
  };
  /* one suppression for every element in the sim — canvas, widgets,
   * dock, overlays. Right-drag stays camera/tool control. */
  root.addEventListener('contextmenu', e => e.preventDefault());
  root.addEventListener('click', e => {
    const hb = e.target.closest('[data-help]');
    if (hb) { e.preventDefault(); showCard(hb.dataset.help); }
    else if (e.target.closest('[data-card-x]')) { card.hidden = true; cardKey = null; }
    else if (e.target.closest('[data-copy]')) {
      const txt = hud?.textContent || '';
      navigator.clipboard?.writeText(txt).then(() => {
        const b = e.target.closest('[data-copy]');
        if (b) { b.textContent = '✓'; setTimeout(() => b.textContent = '⧉', 900); }
      });
    }
  });

  bind('[data-tune]', 'click', e => {
    const dock = root.querySelector('.cascade-dock');
    const open = dock?.classList.toggle('tune-open');
    e.currentTarget.setAttribute('aria-expanded', String(!!open));
  });
  // zoom lens — radial-drag dial floating on the canvas (Mill pattern):
  // drag up = zoom in, down = zoom out; double-click resets.
  const zlens = root.querySelector('[data-zoomlens]');
  const zctx = zlens?.getContext('2d');
  if (zlens && zctx) {
    let zy = null;
    zlens.addEventListener('contextmenu', e => e.preventDefault());
    zlens.addEventListener('pointerdown', e => {
      zy = e.clientY; zlens.setPointerCapture(e.pointerId);
    });
    zlens.addEventListener('pointermove', e => {
      if (zy === null) return;
      tgt.dist = Math.max(8, Math.min(400, tgt.dist + (e.clientY - zy) * 0.5));
      zy = e.clientY; dirty = true;
    });
    zlens.addEventListener('pointerup', () => { zy = null; syncZoom(); });
    zlens.addEventListener('dblclick', e => { e.preventDefault(); tgt.dist = 80; dirty = true; });
  }
  const drawLens = () => {
    if (!zctx) return;
    const S = zlens.width, c = S / 2, R = S * 0.42;
    zctx.clearRect(0, 0, S, S);
    zctx.strokeStyle = 'rgba(160, 200, 255, 0.22)';
    zctx.lineWidth = S * 0.016;
    zctx.beginPath(); zctx.arc(c, c, R, 0, 7); zctx.stroke();
    const zoom = 80 / tgt.dist;
    zctx.fillStyle = 'rgba(127, 255, 238, 0.95)';
    zctx.font = `600 ${S * 0.21}px monospace`;
    zctx.textAlign = 'center'; zctx.textBaseline = 'middle';
    zctx.fillText(zoom.toFixed(1) + 'x', c, c);
  };

  const zoomEl = root.querySelector('[data-zoom]');
  const syncZoom = () => {
    if (!zoomEl) return;
    const v = Math.round(tgt.dist);
    if (+zoomEl.value !== v) {
      zoomEl.value = v;
      const o = zoomEl.parentElement?.querySelector('output');
      if (o) o.textContent = v;
    }
  };

  // orientation gizmo
  const gizmo = root.querySelector('[data-gizmo]');
  const g2 = gizmo?.getContext('2d');
  const drawGizmo = () => {
    if (!g2) return;
    const S = gizmo.width, c = S / 2, r = S * 0.36;
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const cx = Math.cos(cam.pitch), sx = Math.sin(cam.pitch);
    const rot = (x, y, z) => {
      const x1 = cy * x + sy * z, z1 = -sy * x + cy * z;
      return [x1, cx * y - sx * z1, sx * y + cx * z1];
    };
    g2.clearRect(0, 0, S, S);
    for (const [x, y, z, col] of [[1,0,0,'#ffb347'], [0,1,0,'#7fe'], [0,0,1,'#b78aff']]) {
      const [vx, vy, vz] = rot(x, y, z);
      g2.globalAlpha = 0.35 + 0.65 * (vz * 0.5 + 0.5);
      g2.strokeStyle = col; g2.lineWidth = S * 0.045; g2.lineCap = 'round';
      g2.beginPath(); g2.moveTo(c, c); g2.lineTo(c + vx * r, c - vy * r); g2.stroke();
      g2.fillStyle = col;
      g2.beginPath(); g2.arc(c + vx * r, c - vy * r, S * 0.055, 0, 7); g2.fill();
    }
    g2.globalAlpha = 1;
  };
  if (gizmo) {
    let lastTap = 0;
    const resetView = () => { tgt.yaw = 0.7; tgt.pitch = 0.45; dirty = true; };
    /* reset rotation only — zoom (dist) stays where the user left it */
    gizmo.addEventListener('dblclick', e => { e.preventDefault(); resetView(); });
    gizmo.addEventListener('contextmenu', e => e.preventDefault());
    /* drag on the gizmo orbits the camera (either button); a plain
     * tap keeps the double-tap-reset behavior */
    let gDown = null, gDrag = false;
    gizmo.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      gDown = [e.clientX, e.clientY]; gDrag = false;
      tgt.yaw = cam.yaw; tgt.pitch = cam.pitch;
      gizmo.setPointerCapture(e.pointerId);
    });
    gizmo.addEventListener('pointermove', e => {
      if (!gDown) return;
      const dx = e.clientX - gDown[0], dy = e.clientY - gDown[1];
      if (Math.abs(dx) + Math.abs(dy) > 3) gDrag = true;
      if (gDrag) {
        /* view-space orbit — rotate the camera offset about the
         * view's up/right axes so a drag always moves the scene the
         * same way on screen, at any pitch. The old fixed yaw/pitch
         * deltas degenerate to roll near the poles. */
        {
          const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
          const cyw = Math.cos(cam.yaw), syw = Math.sin(cam.yaw);
          let ox = syw * cp, oy = -sp, oz = cyw * cp;   // offset dir
          const vx = -ox, vy = -oy, vz = -oz;          // view dir
          // right = normalize(cross(view, worldUp))
          let rx = -vz, ry = 0, rz = vx;
          const rl = Math.hypot(rx, ry, rz) || 1;
          rx /= rl; rz /= rl;
          // up2 = cross(right, view)
          const ux = ry * vz - rz * vy, uy = rz * vx - rx * vz, uz = rx * vy - ry * vx;
          const rot = (v, a, t) => {
            const c = Math.cos(t), s = Math.sin(t);
            const [X, Y, Z] = v, [ax, ay, az] = a;
            const d = ax * X + ay * Y + az * Z;
            return [
              X * c + (ay * Z - az * Y) * s + ax * d * (1 - c),
              Y * c + (az * X - ax * Z) * s + ay * d * (1 - c),
              Z * c + (ax * Y - ay * X) * s + az * d * (1 - c)];
          };
          let o = rot([ox, oy, oz], [ux, uy, uz], -dx * 0.008);
          o = rot(o, [rx, ry, rz], dy * 0.008);
          const ol = Math.hypot(o[0], o[1], o[2]) || 1;
          tgt.yaw = Math.atan2(o[0] / ol, o[2] / ol);
          tgt.pitch = Math.max(-1.55, Math.min(1.55, Math.asin(-o[1] / ol)));
        }
        gDown = [e.clientX, e.clientY];
        dirty = true;
      }
    });
    gizmo.addEventListener('pointerup', () => {
      if (gDown && !gDrag) {
        const t = performance.now();
        if (t - lastTap < 330) resetView();
        lastTap = t;
      }
      gDown = null;
    });
  }
  bind('[data-uitoggle]', 'click', () => root.classList.toggle('dock-hidden'));
  /* fullscreen — iPhone Safari has no element fullscreen API at all
   * (requestFullscreen is iPad/desktop only, webkit-prefixed there):
   * hide the button where no backend exists instead of dead-tapping */
  {
    const fsBtn = root.querySelector('[data-fs]');
    const enter = root.requestFullscreen || root.webkitRequestFullscreen;
    if (!enter) fsBtn.style.display = 'none';
    else bind('[data-fs]', 'click', () => {
      const cur = document.fullscreenElement || document.webkitFullscreenElement;
      if (cur) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    });
  }

  const PRESETS = {
    full:    { yaw: 0.7,  pitch: 0.45, dist: 80,  zCenter: D3 >> 1, zThick: D3 },
    core:    { yaw: 0.9,  pitch: 0.6,  dist: 45,  zCenter: D3 >> 1, zThick: D3 },
    slab:    { yaw: 0.7,  pitch: 0.15, dist: 110, zCenter: D3 >> 1, zThick: 4 },
    side:    { yaw: 0.35, pitch: 0.10, dist: 120, zCenter: D3 >> 1, zThick: D3 },
    lattice: { yaw: 0.7,  pitch: 0.6,  dist: 110, zCenter: D3 >> 1, zThick: 1 },
  };
  const setRange = (sel, v) => {
    const el = root.querySelector(sel);
    if (el) { el.value = v; el.dispatchEvent(new Event('input')); }
  };
  const applyPreset = (name) => {
    const p = PRESETS[name];
    if (!p) return;
    Object.assign(tgt, { yaw: p.yaw, pitch: p.pitch, dist: p.dist, cx: cenX, cy: cenY, cz: cenZ });
    ui.zCenter = p.zCenter; ui.zThick = p.zThick;
    setRange('[data-zcenter]', ui.zCenter); setRange('[data-zthick]', ui.zThick);
    poke(); dirty = true;
  };
  for (const el of root.querySelectorAll('[data-preset]')) {
    if (el.tagName === 'SELECT')
      el.addEventListener('change', () => applyPreset(el.value));
    else
      el.addEventListener('click', () => applyPreset(el.dataset.preset));
  }
  /* sync the cosmetic sliders to boot state — the markup defaults
   * (Size 55, Speed 20) don't match ui.size=0.70 / ui.tps=4 */
  setRange('[data-size]', Math.round(ui.size * 100));
  setRange('[data-speed]', ui.tps);

  const resize = () => {
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const w = canvas.clientWidth * dpr | 0, h = canvas.clientHeight * dpr | 0;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; dirty = true; }
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // ---------- main loop ----------
  upload();
  let raf = 0, lastT = performance.now(), fps = 0, lastDrawT = 0;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = now - lastT; lastT = now;
    fps = fps * 0.95 + (1000 / Math.max(1, dt)) * 0.05;

    const renderMs = Math.max(1, dt - lastSpent);
    if (now - bootT < 4000) { lowT = null; highT = null; }
    else if (renderMs > 30) {
      lowT = lowT || now; highT = null;
      if (now - lowT > 2500 && rStep < 4) { rStep *= 2; lowT = null; dirty = true; }
    } else {
      lowT = null;
      if ((renderMs < 14 || fps > 55) && rStep > 1) {
        highT = highT || now;
        if (now - highT > 4000) { rStep = Math.max(1, rStep / 2); highT = null; dirty = true; }
      } else highT = null;
    }

    /* pause freezes everything — ticks AND camera drift (a paused
     * sim that still rotates reads as 'still running' to the eye) */
    if (ui.turntable && ui.playing && now - lastInteract > 4000) { tgt.yaw += 0.0014; dirty = true; }

    if (cam.yaw !== tgt.yaw || cam.pitch !== tgt.pitch || cam.dist !== tgt.dist
        || cam.cx !== tgt.cx || cam.cy !== tgt.cy || cam.cz !== tgt.cz) {
      const k = Math.min(1, dt * 0.012);
      cam.yaw += (tgt.yaw - cam.yaw) * k;
      cam.pitch += (tgt.pitch - cam.pitch) * k;
      cam.dist += (tgt.dist - cam.dist) * k;
      cam.cx += (tgt.cx - cam.cx) * k;
      cam.cy += (tgt.cy - cam.cy) * k;
      cam.cz += (tgt.cz - cam.cz) * k;
      dirty = true;
    }

    if (ui.playing) {
      ui.tickDebt = Math.min(ui.tickDebt + dt, 2000);
      const quantum = 1000 / ui.tps;
      let spent = 0;
      while (ui.tickDebt >= quantum && spent < ui.budget) {
        const t0 = performance.now();
        /* laser pump lives in inject() — it must run even when the
         * user pauses the beam, or the gain medium decays unpumped */
        if (ui.drive || ui.beam || ui.pump || ui.boostT || ui.laserCells) inject();
        if (ui.boostT && !--ui.boostT) {
          const tb = root.querySelector('[data-thrust]');
          if (tb) { tb.classList.remove('on'); tb.setAttribute('aria-pressed', 'false'); }
          say('coasting — momentum conserved');
        }
        if (fuse) {
          /* fuse ramp: +1 winding/member/tick until the fracture
           * gate takes over — the string visibly glows critical */
          let done = true;
          for (const [fx, fy, fz] of fuse) {
            const a = wasm._moore26_winding_get(fx, fy, fz, 6);
            if (a < 128) {
              wset(fx, fy, fz, 6, a + 1);
              wset(fx, fy, fz, 7, a + 1);
              done = false;
            }
          }
          if (done) fuse = null;   /* engine fractures it this tick */
        }
        wasm._moore26_tick();
        const ms = performance.now() - t0;
        spent += ms;
        ui.tick++;
        ui.tickDebt -= quantum;
        ui.tickMs = ui.tickMs * 0.9 + ms * 0.1;
        if (ui.tickMs > ui.budget) break;
      }
      lastSpent = spent;
      /* event telemetry → toast: the string-break is a 1-tick event,
       * invisible at 4tps without an announcement */
      const ev6 = Number(wasm._moore26_events(6));
      if (ev6 > lastEv6) {
        lastEv6 = ev6;
        say('⚡ string-break — tube fractured, pair produced', 3000);
      }
      if (ui.tick > 0 && spent > 0) { upload(); dirty = true; }
    } else lastSpent = 0;

    resize();
    if (dirty && now - lastDrawT >= 33) {
      lastDrawT = now;
      const proj = m4.persp(0.9, canvas.width / Math.max(1, canvas.height), 1, 1200);
      const view = m4.mul(m4.translate(0, 0, -cam.dist),
        m4.mul(m4.rotX(cam.pitch), m4.mul(m4.rotY(cam.yaw),
          m4.translate(-cam.cx, -cam.cy, -cam.cz))));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0.02, 0.02, 0.05, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(U.u_mvp, false, m4.mul(proj, view));
      /* depth-slice uniforms — camera world pos + view axis so the
       * shader can ghost cells by view-depth, not just lattice z */
      {
        const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
        const cyw = Math.cos(cam.yaw), syw = Math.sin(cam.yaw);
        gl.uniform3f(U.u_cam_pos,
          cam.cx + syw * cp * cam.dist,
          cam.cy - sp * cam.dist,
          cam.cz + cyw * cp * cam.dist);
        gl.uniform3f(U.u_view_dir, -syw * cp, sp, -cyw * cp);
        gl.uniform1f(U.u_dep_center, cam.dist + ui.zCenter - (D3 >> 1));
        gl.uniform1f(U.u_depth, ui.depthSlice ? 1 : 0);
      }
      gl.uniform1f(U.u_size, ui.size);
      gl.uniform1f(U.u_z_center, ui.zCenter);
      gl.uniform1f(U.u_z_thickness, ui.zThick);
      gl.uniform1f(U.u_ghost_alpha, ui.ghostAlpha);
      /* trail off -> raise the clip floor past relay residue
       * (crumbs mass<=3, worn winding <=4) — the wake the substrate
       * writes. Real structure sits far above 8. */
      gl.uniform1f(U.u_qmin, ui.qmin);
      gl.uniform1f(U.u_trail, ui.trail ? 1 : 0);
      gl.uniform1i(U.u_colorMode, ui.colorMode);
      const si = strideInfo();
      gl.uniform1i(U.u_nx, si.nx); gl.uniform1i(U.u_ny, si.ny);
      gl.uniform1i(U.u_nxy, si.nxy); gl.uniform1i(U.u_step, rStep);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, si.count);
      syncZoom();
      drawGizmo(); drawLens();
      dirty = false;
    }

    if (hud && (ui.tick < 10 || ui.tick % 10 === 0 || !ui.playing)) {
      /* i64 exports marshal as BigInt in the threaded (emsdk 6.x)
       * build — coerce to Number so arithmetic doesn't throw. */
      const mass = Number(wasm._moore26_sum(0)), wind = Number(wasm._moore26_sum(1));
      const phot = Number(wasm._moore26_sum(2)), chg = Number(wasm._moore26_sum(4));
      const cx = Number(wasm._moore26_cm(0)) / 256, cyy = Number(wasm._moore26_cm(1)) / 256, cz = Number(wasm._moore26_cm(2)) / 256;
      const cm = mass > 0 ? `core@(${cx.toFixed(1)},${cyy.toFixed(1)},${cz.toFixed(1)})` : 'no knot';
      /* relative clock: 1 tick = light crossing 1 node = 0.1fm/c
       * (~3.3e-25 s, ~6.2e18 Planck times) — same convention as
       * the size scale. The physical-time equivalents ride along. */
      const age = Math.round(ui.tick * 0.1);
      const sec = ui.tick * 3.33e-25, tP = ui.tick * 6.18e18;
      hud.textContent = `${ui.playing ? '' : 'PAUSED · '}T=${age}fm/c ≈${sec.toExponential(1)}s ≈${tP.toExponential(1)}tP · mass=${mass} · wind=${(wind/1000).toFixed(0)}k · pkt=${phot} · |q|=${chg} · ${cm} · ${fps.toFixed(0)}fps · ${ui.tickMs.toFixed(0)}ms/t${mtLive ? `·mt${mtLive}` : ''}`;
    }
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    document.removeEventListener('visibilitychange', keepAwake);
    wakeLock?.release().catch(() => {});
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
