/*
 * Wilson's Flux — live weyl Engine v4 lattice QED in the browser.
 *
 * Pipeline (parity with Cartan's Cascade): flux.wasm ticks the
 * 360B-NodeState chiral-bispinor + U(1)-holonomy lattice;
 * weyl_rg_refresh(mode) packs the four flux channels into an RGBA8
 * buffer inside the wasm heap -> gl.texSubImage3D uploads it straight
 * to the GPU -> one drawArraysInstanced call renders every site.
 *
 * The four render layers (data-view select):
 *   matter    — |psi|^2: species-0 cyan / species-1 amber
 *   electric  — |E|^2 on the links: gold halo / wavefronts
 *   magnetic  — |curlA|^2 plaquette flux: violet
 *   proper t. — |coh| = 1/gamma clock density: ice blue
 *
 * Scenarios are the certified presets straight out of test_weyl.c:
 *   cyclotron (W4) — k=pi/8 packet curving in a static B_z patch,
 *                    live C(psi) antimatter + ±B mirror flips
 *   rutherford(W8) — two-species scattering, +q/-q/0 charge select
 *   antenna  (W1e) — driven J_z dipole, sin^2(theta) doughnut
 *   boost    (W5)  — uniform E_x, live |coh| = 1/gamma dilation
 *   monopole (W9c) — compact Wilson U(1), quantized -1/+1 pair
 *   weak  (W13/14) — chiral SU(2)_L: e_L packet flips to nu_L amber
 *                    in a W+ slab; e_R singlet control stays cyan
 *   orbit  (W35)   — -q electron captures around a +q nucleus in a
 *                    WALL_DET-rimmed open box (bound/annih/neutral)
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
uniform sampler3D u_vol;    // RGBA8: r=|psi0|^2 g=|psi1|^2/|coh| b=|E|^2 a=|B|^2
uniform mat4 u_mvp;
uniform float u_size;
uniform float u_z_center, u_z_thickness;
uniform vec3 u_cam_pos, u_view_dir;
uniform float u_dep_center;
uniform float u_depth;        // 0 = z-slab, 1 = camera-depth slab
uniform float u_ghost_alpha;
uniform float u_qmin;
uniform int u_colorMode;      // 0=composite 1=matter 2=electric 3=magnetic 4=proper-time
uniform int u_nx, u_ny, u_nxy, u_step;
uniform int u_clip, u_nd;   // openbox rim clip: draw only [clip, nd-clip)
out vec4 v_color;
out vec2 v_uv;
void main() {
  vec2 a_corner = CORNER[gl_VertexID];
  int id = gl_InstanceID;
  int x = (id % u_nx) * u_step;
  int y = ((id / u_nx) % u_ny) * u_step;
  int z = (id / u_nxy) * u_step;
  /* hide the sponge crust / rhoExt wall-image faces / WALL_DET rim —
   * the visible volume is strictly the clean interior */
  if (u_clip > 0) {
    int hi = u_nd - u_clip;
    if (x < u_clip || y < u_clip || z < u_clip
        || x >= hi || y >= hi || z >= hi) {
      gl_Position = vec4(0.0, 0.0, 2.0, 1.0); v_color = vec4(0.0); return;
    }
  }
  vec4 rg = texelFetch(u_vol, ivec3(x, y, z), 0);
  float m0 = rg.r * 255.0;   // species-0 matter density (log scale)
  float m1 = rg.g * 255.0;   // species-1 (mode 0) or |coh| (mode 1)
  float el = rg.b * 255.0;   // electric |E|^2
  float mg = rg.a * 255.0;   // magnetic |curlA|^2
  float d = max(m0, max(m1, max(el, mg)));
  v_uv = a_corner;
  if (d < u_qmin) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); v_color = vec4(0.0); return; }
  float halfT = u_z_thickness * 0.5;
  vec3 p = vec3(float(x), float(y), float(z));
  float coord = u_depth > 0.5
      ? dot(p - u_cam_pos, u_view_dir) - u_dep_center
      : float(z) - u_z_center;
  float alpha = abs(coord) <= halfT ? 1.0 : u_ghost_alpha;
  vec4 mv = u_mvp * vec4(p, 1.0);
  float ps = u_size * (0.8 + 1.1 * d / 255.0);
  mv.xy += a_corner * ps;
  gl_Position = mv;
  // matter-0: deep indigo -> cyan (same ramp as cascade's structure)
  float s0 = pow(m0 / 255.0, 0.7);
  vec3 m0Ramp = (s0 < 0.25 ? mix(vec3(0.02,0.02,0.14), vec3(0.05,0.16,0.62), s0 * 4.0)
      :  s0 < 0.55 ? mix(vec3(0.05,0.16,0.62), vec3(0.00,0.60,1.00), (s0 - 0.25) * 3.33)
      :  s0 < 0.80 ? mix(vec3(0.00,0.60,1.00), vec3(0.30,0.82,1.00), (s0 - 0.55) * 4.0)
      :             mix(vec3(0.30,0.82,1.00), vec3(0.55,0.95,1.00), (s0 - 0.80) * 5.0));
  // matter-1: ember amber -> white (the second species reads warm)
  float s1 = pow(m1 / 255.0, 0.7);
  vec3 m1Ramp = mix(vec3(0.30,0.10,0.02), vec3(1.00,0.72,0.25), s1);
  // electric: dark gold -> bright gold (link energy)
  float e = pow(el / 255.0, 0.75);
  vec3 elRamp = mix(vec3(0.10,0.06,0.00), vec3(1.0,0.85,0.30), e);
  // magnetic: deep violet -> bright violet (plaquette flux)
  float b = pow(mg / 255.0, 0.75);
  vec3 mgRamp = mix(vec3(0.06,0.02,0.14), vec3(0.72,0.45,1.00), b);
  /* Additive volume: every fragment's contribution must stay small
   * because a uniform field slab stacks ~N layers deep. The composite
   * knee keeps matter (sparse, high value) dominant while smooth DC
   * fields render as translucent atmosphere rather than a white wall. */
  vec3 rgb;
  if (u_colorMode == 1) {
    rgb = m0Ramp * (0.30 + 0.70 * m0 / 255.0)
        + m1Ramp * (0.30 + 0.70 * m1 / 255.0);
    rgb *= 0.55;
  } else if (u_colorMode == 2) {
    rgb = elRamp * (0.30 + 0.90 * el / 255.0) * 0.45;
  } else if (u_colorMode == 3) {
    rgb = mgRamp * (0.30 + 0.90 * mg / 255.0) * 0.45;
  } else if (u_colorMode == 4) {
    /* proper time: rg.g carries |coh| (0..255 -> 0..1). A resting
     * packet glows ice-blue; a boosted packet dims — the 1/gamma
     * clock, live. Faint matter keeps the silhouette for context. */
    float c = m1 / 255.0;
    rgb = mix(vec3(0.02,0.05,0.18), vec3(0.55,0.90,1.00), c)
        * (0.25 + 1.0 * c)
        + m0Ramp * 0.20 * m0 / 255.0;
    rgb *= 0.55;
  } else {
    rgb = m0Ramp * (0.30 + 0.70 * m0 / 255.0)
        + m1Ramp * (0.25 + 0.60 * m1 / 255.0)
        + elRamp * 0.18 + mgRamp * 0.20;
    rgb = rgb / (1.0 + rgb);
  }
  /* Density-weighted: a voxel's contribution scales with its
   * relative brightness squared, so a volume-filling low-density
   * haze (post-dispersion thermalized wavefunction) contributes a
   * faint fog instead of 25 additive layers of mid-grey. */
  float wgt = d / 255.0;
  rgb = rgb * (0.35 + 0.65 * wgt * wgt) + vec3(0.004);
  v_color = vec4(rgb, alpha);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec4 v_color;
in vec2 v_uv;
out vec4 frag;
void main() {
  /* cubic lattice -> soft round billboard (the hex glyph belonged
   * to cascade's FCC tiling) */
  float r2 = dot(v_uv, v_uv);
  if (r2 > 1.0) discard;
  float a = 1.0 - smoothstep(0.55, 0.95, r2);
  frag = vec4(v_color.rgb * v_color.a * a, 1.0);
}`;

export async function initFluxSimulator(root, opts = {}) {
  const wasmUrl = opts.wasmUrl || '/wasm/flux/flux.js';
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
  say('loading engine…');
  const loadScript = (src) => new Promise((res, rej) => {
    const sc = document.createElement('script');
    sc.src = src; sc.onload = res; sc.onerror = () => rej(new Error('load failed: ' + src));
    document.head.appendChild(sc);
  });
  if (typeof createFlux === 'undefined') await loadScript(wasmUrl);
  say('instantiating wasm…');
  const wasm = await createFlux();
  const G = (n) => wasm[`_weyl_${n}`];

  const qs = new URLSearchParams(location.search);
  const dw = parseInt(qs.get('w') || '0');
  let [W3, H3, D3] = opts.dims || (dw >= 16 ? [dw, dw, dw] : [32, 32, 32]);
  const N3 = W3 * H3 * D3, cenX = W3 / 2, cenY = H3 / 2, cenZ = D3 / 2;
  const SWS = 1 << 20;
  const ae = (x, y, z, which, a, v) => G('ae_set')(x, y, z, which, a, BigInt(Math.round(v)));

  // ---------- seeds (ported from test_weyl.c) ----------
  const seedGauss = (sp, cx, cy, cz, sg, kx, mode, amp = 1, sr2 = 0) => {
    const r2max = sr2 || 9 * sg * sg;
    let nrm = 0;
    for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++) for (let x = 0; x < W3; x++) {
      let dx = (x - cx + W3) % W3, dy = (y - cy + H3) % H3, dz = (z - cz + D3) % D3;
      if (dx > W3 / 2) dx -= W3; if (dy > H3 / 2) dy -= H3; if (dz > D3 / 2) dz -= D3;
      const r2 = dx * dx + dy * dy + dz * dz;
      if (r2 <= r2max) nrm += Math.exp(-r2 / (sg * sg));
    }
    const A = amp * SWS / Math.sqrt(nrm * 2);
    for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++) for (let x = 0; x < W3; x++) {
      let dx = (x - cx + W3) % W3, dy = (y - cy + H3) % H3, dz = (z - cz + D3) % D3;
      if (dx > W3 / 2) dx -= W3; if (dy > H3 / 2) dy -= H3; if (dz > D3 / 2) dz -= D3;
      const r2 = dx * dx + dy * dy + dz * dz;
      if (r2 > r2max) continue;
      const g = A * Math.exp(-r2 / (2 * sg * sg));
      const th = kx * x;
      const re = Math.round(g * Math.cos(th)), im = Math.round(g * Math.sin(th));
      /* mode 0: L+R (u 0..7) · 1: L only (u 0..3) · 2: R only (u 4..7) */
      const u0 = mode === 2 ? 4 : 0, uEnd = mode === 1 ? 4 : 8;
      for (let u = u0; u < uEnd; u += 2) {
        G('psi_set_s')(sp, x, y, z, u, re);
        G('psi_set_s')(sp, x, y, z, u + 1, im);
      }
    }
  };

  /* W35's exact positive-energy (mu,kx) Dirac seed — L weighted by
   * sqrt(1+nz), R by sqrt(1-nz) with nz = sin(kx)/sin(omega): the
   * equal-L=R seed parks up to 24% of the packet in a backward-moving
   * negative-energy ghost at high kx; this drops it to 0. */
  const seedPos = (sp, cx, cy, cz, sg, kx, samp, mu, sr2 = 0) => {
    const r2max = sr2 || 9 * sg * sg;
    let nrm = 0;
    for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++) for (let x = 0; x < W3; x++) {
      let dx = (x - cx + W3) % W3, dy = (y - cy + H3) % H3, dz = (z - cz + D3) % D3;
      if (dx > W3 / 2) dx -= W3; if (dy > H3 / 2) dy -= H3; if (dz > D3 / 2) dz -= D3;
      const r2 = dx * dx + dy * dy + dz * dz;
      if (r2 <= r2max) nrm += Math.exp(-r2 / (sg * sg));
    }
    const A = samp * SWS / Math.sqrt(nrm * 2);
    const sw = Math.hypot(Math.sin(mu) * Math.cos(kx), Math.sin(kx));
    const nz = sw > 0 ? Math.sin(kx) / sw : 0;
    const gL = Math.sqrt(1 + nz), gR = Math.sqrt(1 - nz);
    for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++) for (let x = 0; x < W3; x++) {
      let dx = (x - cx + W3) % W3, dy = (y - cy + H3) % H3, dz = (z - cz + D3) % D3;
      if (dx > W3 / 2) dx -= W3; if (dy > H3 / 2) dy -= H3; if (dz > D3 / 2) dz -= D3;
      const r2 = dx * dx + dy * dy + dz * dz;
      if (r2 > r2max) continue;
      const g = A * Math.exp(-r2 / (2 * sg * sg));
      const th = kx * x;
      const reL = Math.round(g * gL * Math.cos(th)), imL = Math.round(g * gL * Math.sin(th));
      const reR = Math.round(g * gR * Math.cos(th)), imR = Math.round(g * gR * Math.sin(th));
      for (let u = 0; u < 4; u += 2) {
        G('psi_set_s')(sp, x, y, z, u, reL);
        G('psi_set_s')(sp, x, y, z, u + 1, imL);
        G('psi_set_s')(sp, x, y, z, u + 4, reR);
        G('psi_set_s')(sp, x, y, z, u + 5, imR);
      }
    }
  };

  /* W4's uniform-B_z patch: A_y ramps up on [8,20), returns on
   * [20,28) — net flux zero on the torus (Stokes). sgn flips it
   * LIVE — B is a static field here, so a flip rewrites the links
   * mid-flight without touching the wave. */
  const paintBz = (sgn) => {
    const BZ = 512;
    /* patch x in [C-8, C+12) — the 32^3 [8,28) geometry
     * center-translated; identical ramp shape at any W3 */
    const c8 = (W3 >> 1) - 8;
    for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++) for (let x = 0; x < W3; x++) {
      let ay = 0;
      if (x >= c8 && x < c8 + 12) ay = sgn * BZ * (x - c8);
      else if (x >= c8 + 12 && x < c8 + 20) ay = sgn * BZ * 12 * (c8 + 20 - x) / 8;
      ae(x, y, z, 0, 1, ay);
    }
  };
  const conjAll = () => {
    for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++) for (let x = 0; x < W3; x++)
      G('charge_conj')(x, y, z);
  };

  /* W29b's m-wound lump: azimuthal phase ramp e^{i m phi} — the
   * T_0a swirl that sources the beta_t frame-drag ring. */
  const seedVortex = (m) => {
    const sg = 4.0; let nrm = 0;
    for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++) for (let x = 0; x < W3; x++) {
      const dx = x - (W3 >> 1), dy = y - (H3 >> 1), dz = z - (D3 >> 1);
      const r2 = dx * dx + dy * dy + dz * dz;
      if (r2 <= 9 * sg * sg) nrm += Math.exp(-r2 / (sg * sg));
    }
    const A = SWS / Math.sqrt(nrm * 2);
    for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++) for (let x = 0; x < W3; x++) {
      const dx = x - (W3 >> 1), dy = y - (H3 >> 1), dz = z - (D3 >> 1);
      const r2 = dx * dx + dy * dy + dz * dz;
      if (r2 > 9 * sg * sg) continue;
      const g = A * Math.exp(-r2 / (2 * sg * sg)), ph = m * Math.atan2(dy, dx);
      const re = Math.round(g * Math.cos(ph)), im = Math.round(g * Math.sin(ph));
      for (let c = 0; c < 8; c += 2) {
        G('psi_set_s')(0, x, y, z, c, re);
        G('psi_set_s')(0, x, y, z, c + 1, im);
      }
    }
  };

  /* W29b's forward EM beam: E_y gaussian front on x in [4,7] inside
   * a 3x3 lane cross-section at y=yc, z=D/2 — a +x mover. */
  const seedBeam = (yc) => {
    /* launch x in [C-12, C-9] — the 32^3 [4,7] geometry
     * center-translated so the beam reaches the well/lump on
     * the same ~9-site transit at any W3 */
    const x0 = (W3 >> 1) - 16;
    for (let x = 4; x <= 7; x++) {
      const g = 800.0 * Math.exp(-(x - 5.5) * (x - 5.5) / 2.0);
      const gp = 800.0 * (-(x - 5.5)) * Math.exp(-(x - 5.5) * (x - 5.5) / 2.0);
      for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
        ae(x0 + x, yc + dy, (D3 >> 1) + dz, 0, 1, g);
        ae(x0 + x, yc + dy, (D3 >> 1) + dz, 1, 1, gp);
      }
    }
  };

  /* mean tangential beta on the radius-r ring, z=D/2 plane (the
   * W29b frame-drag probe, in SWS units -> /SWS = fraction of c) */
  const betaTRing = (r) => {
    let s = 0, n = 0;
    for (let a = 0; a < 2 * r; a++) {
      const ph = Math.PI * a / r;
      const x = Math.round(cenX + r * Math.cos(ph));
      const y = Math.round(cenY + r * Math.sin(ph));
      s += -G('beta_get')(x, y, D3 >> 1, 0) * Math.sin(ph)
         +  G('beta_get')(x, y, D3 >> 1, 1) * Math.cos(ph);
      n++;
    }
    return s / n;
  };

  // ---------- scenarios ----------
  let instrSites = null, abPorts = null;   // HUD readout coords, set per-seed
  let ancMark = false, eraserDone = false; // W31c: mid-flight mark / post-merge choice
  let obClip = 0, orbE0i = 0;              // sponge-clip + orbit telemetry
  const setOb = (n) => { obClip = n; G('openbox')(n); };
  const markX = (W3 >> 1) >> 1;             // W3/4 — the -x arm's far side (x=8 @ 32^3)
  const seedScenario = (s) => {
    const C = W3 >> 1;
    ui.antennaOn = false; ancMark = false; eraserDone = false;
    obClip = 0; orbE0i = 0;
    /* the Data-view select is NEVER rewritten — the layer the user
     * picked survives every reseed; scenarios only suggest a view in
     * their say() text */
    if (s === 'cyclotron') {
      /* demo tuning vs the W4 cert recipe: heavier mu slows
       * dispersion so the arc stays readable, and an openbox
       * sponge drains the wrap-around haze the closed torus
       * would otherwise recycle back through the volume */
      G('setmu')(0.45);
      setOb(5);
      paintBz(ui.bFlip ? -1 : 1);
      seedGauss(0, C - 4, C, C, 2.5, Math.PI / 8, 1);
      say(`cyclotron — k=π/8 packet in a B_z patch, zero force code${ui.antimatter ? ' · C(ψ)' : ''}`);
    } else if (s === 'rutherford') {
      G('spec2')(1);
      G('setmu_s')(0, 0.2); G('setmu_s')(1, 0.8);
      G('qsign')(0, ui.charge); G('qsign')(1, 1);
      setOb(4); G('em_evolve')(1); G('j_couple')(1);
      G('qshift')(27);
      seedGauss(1, C, C, C, 2.5, 0, 0);          // heavy target
      seedGauss(0, C - 6, C + 6, C, 2.5, Math.PI / 8, 1); // projectile, b=6
      G('dress_gauss')(); G('seal_reset')();
      G('dirac_evolve')(0);
      for (let t = 0; t < 24; t++) G('tick')();  // EM-only Coulomb relax
      G('dirac_evolve')(1);
      const q = ui.charge > 0 ? '+q (repel)' : ui.charge < 0 ? '−q (attract)' : '0 (neutral)';
      say(`rutherford — projectile ${q} vs +q target, Coulomb pre-relaxed`);
    } else if (s === 'antenna') {
      setOb(6); G('em_evolve')(1);
      ui.antennaOn = true;
      say('dipole antenna — oscillating J_z source in the sponge');
    } else if (s === 'boost') {
      G('setmu')(0.2);
      seedGauss(0, C, C, C, 2.5, 0, 0);          // rest packet
      for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++) for (let x = 0; x < W3; x++)
        ae(x, y, z, 1, 0, 200);                  // uniform E_x = 200
      G('em_evolve')(1);
      say('electric boost — uniform E_x; watch |coh| dilate (view: proper time)');
    } else if (s === 'monopole') {
      G('compact_u1')(1); G('em_evolve')(1);
      // W9c-ii: ±0.6P on adjacent A_z links -> quantized -1/+1 pair
      const P6 = Math.round(0.6 * 65536);
      ae(C, C + 1, C, 0, 2, P6);
      ae(C, C, C, 0, 2, -P6);
      say('monopole pair — 1.2P fractional flux, compact Wilson U(1)');
    } else if (s === 'weak') {
      /* W14 cert port: a slab of off-diagonal W^+ links
       * (W_x = exp(i·theta·tau_1), theta = P/32) on x in [10,22).
       * An L-only species-0 packet (cyan) traverses it and rotates
       * into species 1 (amber) — a real e_L -> nu_L transition.
       * The R-only control beside it is an SU(2)_L singlet: it
       * crosses the same patch untouched, staying cyan — maximal
       * parity violation made visible. */
      G('setmu')(0.0); G('setmu_s')(1, 0.0);
      const PP32 = Math.round(65536 / 32);
      for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++)
        for (let x = C - 6; x < C + 6; x++)
          G('W_set_angle')(x, y, z, 0, 1, BigInt(PP32));
      seedGauss(0, C - 8, C - 6, C, 2.5, Math.PI / 8, 1);   // e_L packet
      seedGauss(0, C - 8, C + 6, C, 2.5, Math.PI / 8, 2);   // e_R control
      G('su2_on')(1);
      say('weak SU(2)_L — e_L (top) turns amber as nu_L grows; e_R (bottom) sails straight');
    } else if (s === 'gravity') {
      /* W22 family — three sub-modes on the lapse sector:
       *  free fall   — static α(r) well; two masses at the rim drop
       *                side by side (mass cancels in x''=-grad α)
       *  lensing     — same well, an EM beam grazes it: light bends
       *                twice the clock-only rate — γ_PPN=1 forced
       *                by the bilateral link handshake (M8, no dial)
       *  self-sourced— no painted well: grav_couple lets a resting
       *                lump's mass-energy dig its own α(r) in
       *                front of you (watch the violet well deepen) */
      G('spec2')(1);
      G('setmu_s')(0, 0.25); G('setmu_s')(1, 0.5);
      G('lapse_on')(1);
      if (ui.gravMode === 'selfsourced') {
        G('grav_couple')(0.8, 0.3);
        seedGauss(0, C, C, C, 3.0, 0, 0);
        say('self-sourced gravity — the lump digs its own α(r) well; view: magnetic for the deepening violet');
      } else {
        const depth = 0.45, sig2 = 32;
        for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++) for (let x = 0; x < W3; x++) {
          let dx = (x - C + W3) % W3, dy = (y - C + H3) % H3, dz = (z - C + D3) % D3;
          if (dx > W3 / 2) dx -= W3; if (dy > H3 / 2) dy -= H3; if (dz > D3 / 2) dz -= D3;
          const a = Math.round(SWS * (1 - depth * Math.exp(-(dx * dx + dy * dy + dz * dz) / sig2)));
          G('alpha_set')(x, y, z, Math.max(0, Math.min(SWS, a)));
        }
        if (ui.gravMode === 'lensing') {
          G('em_evolve')(1);
          seedBeam(C - 6); seedBeam(C + 6);   // grazing lanes, b=±6
          say('light lensing — EM beams graze the α(r) well and bend inward · γ_PPN=1 forced (M8)');
        } else {
          seedGauss(0, C - 8, C - 3, C, 2.0, 0, 0);   // light packet, rim
          seedGauss(1, C - 8, C + 3, C, 2.0, 0, 0);   // heavy packet beside it
          say('gravity well — two masses free-fall into the α(r) well together · γ_PPN=1 forced by bilateral link handshake (M8, no dial)');
        }
      }
    } else if (s === 'instruments') {
      /* W27a port, upgraded to the full redshift triangle: an α ramp
       * puts the TX clock (sigma=4 pure-L, mu=0.45, 2.5x norm) deep
       * in an α=0.60 well; it broadcasts its OWN xi2 heartbeat into
       * J_z via WALL_TX_DIRAC through a 2-tap FIR antenna — no
       * authored sin(wt). A flat-α reference clock at α=1 counts its
       * own zitter, and a WALL_CLK_EM receiver in flight counts the
       * arriving carrier beats: tx/ref ~ 0.60, rx/tx ~ 1.00 — the
       * operational redshift triangle, integer counters only.
       * strict_thermo: the TX pays each radiated quantum out of its
       * site's local heat. */
      const SC = W3 / 32;
      const TX = [Math.round(10 * SC), C, C],
            RF = [Math.round(24 * SC), Math.round(C + 12 * SC), C],
            RX = [Math.round(24 * SC), C, C];
      G('setmu')(0.45);
      setOb(4); G('em_evolve')(1); G('lapse_on')(1);
      for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++) for (let x = 0; x < W3; x++) {
        const a = x < 16 * SC ? 0.60 : x < 20 * SC
          ? 0.60 + 0.40 * (x - 16 * SC) / (4 * SC) : 1.00;
        G('alpha_set')(x, y, z, Math.round(a * SWS));
      }
      G('strict_thermo')(1); G('tx_shift')(20);
      seedGauss(0, TX[0], TX[1], TX[2], 4.0, 0, 1, 2.5);   // TX clock in the well
      seedGauss(0, RF[0], RF[1], RF[2], 4.0, 0, 1);        // flat reference clock
      G('setwall')(TX[0], TX[1], TX[2], 0x0A);             // TX_DIRAC|CLK_DIRAC
      G('setwall')(RF[0], RF[1], RF[2], 0x02);             // CLK_DIRAC
      G('setwall')(RX[0], RX[1], RX[2], 0x04);             // CLK_EM
      G('setheat')(TX[0], TX[1], TX[2], 60000000);         // the TX's wallet
      instrSites = { TX, RF, RX };
      say('instruments — W27a redshift triangle: clock in an α=0.60 well → tx/ref ≈ 0.60, rx/tx ≈ 1.00');
    } else if (s === 'abports') {
      /* W26 port: two point sources at (C-4,C-3,C-3)/(C-4,C-1,C-3)
       * take one forced x-hop + one forced y-hop — the two histories
       * enclose the flux link at (C-3,C-3,C-3,axis0). ~12 ticks of
       * free propagation recombine |psi|^2 on the z=C+5 plane into an
       * XOR port pair — (C+1,...) bright at Phi=0, (C-7,...) bright
       * at Phi=pi, both at Phi=pi/2. The fringe is read SPATIALLY by
       * bath-funded WALL_DET absorbers (M8 deleted DET_MASK — a
       * detector sees only its site's raw |psi|^2); strict_thermo
       * funds each click out of the port's 400k-quantum wallet. */
      const PP16 = 1 << 16;
      const FLUX = [0, PP16 / 8, PP16 / 4, 3 * PP16 / 8, PP16 / 2];
      const FNAM = ['0', 'π/4', 'π/2', '3π/4', 'π'];
      G('setmu')(0.0);
      G('strict_thermo')(1); G('j_couple')(0);
      G('det_cfg')(150000n, 5000n, 4);
      const P0 = [C + 1, C - 2, C + 5], P1 = [C - 7, C - 2, C + 5];
      G('setwall')(P0[0], P0[1], P0[2], 0x01); G('setwall')(P1[0], P1[1], P1[2], 0x01);
      G('setheat')(P0[0], P0[1], P0[2], 400000); G('setheat')(P1[0], P1[1], P1[2], 400000);
      G('psi_set')(C - 4, C - 3, C - 3, 0, SWS);
      G('psi_set')(C - 4, C - 1, C - 3, 0, SWS);
      ae(C - 3, C - 3, C - 3, 0, 1, FLUX[ui.flux]);
      G('wave_axis')(0); G('tick')();
      G('wave_axis')(1); G('tick')();
      G('wave_axis')(-1);
      ui.tick = 2;
      abPorts = { P0, P1 };
      say(`ab ports — Φ=${FNAM[ui.flux]} enclosed; the fringe picks its port over the next ~12 ticks (W26)`);
    } else if (s === 'framedrag') {
      /* W29b port: an m=+1 vortex lump — the azimuthal e^{iφ} phase
       * ramp is a T_0a swirl — sources the beta_t gravitomagnetic
       * ring under lapse + grav + beta coupling (G_β = 4·G_GRAV,
       * the linearized-GR factor). 80 ticks of well-dig spin the
       * ring up, then two EM beams launch on the y=±4 lanes: the
       * co-rotating lane rides the drag ahead of the counter-
       * rotating one — frame dragging on a universal shift field,
       * v_drag ≈ β for light and matter alike (W29). */
      setOb(4); G('em_evolve')(1);
      G('setmu')(0.25); G('setmu_s')(1, 0.25); G('spec2')(1);
      G('lapse_on')(1); G('grav_couple')(0.8, 0.3);
      G('beta_couple')(12800.0, 0.3);
      seedVortex(1);
      for (let t = 0; t < 80; t++) G('tick')();   // beta_t ring dig
      ui.tick = 80;
      seedBeam(C - 4); seedBeam(C + 4);           // counter/co lanes
      say('frame drag — m=+1 vortex dug a β_t ring (80t); watch the EM lanes split (W29b)');
    } else if (s === 'eraser') {
      /* W31 port: ONE carrier split into sibling branches riding the
       * sp0/sp1 T_0a rails counter-propagating around the x-cycle —
       * they enclose the painted A_x ring holonomy (the Φ select) and
       * recombine at first contact into the (1 ± V·cos Φ)/2 port
       * readout of indistinguishable branch histories — the bookkeeping
       * complement of abports' raw |ψ|² fringe (the carrier never
       * interferes; the bookkept path records do).
       * The eraser select picks Arm 1's sensor: the four bath arms
       * park a non-absorbing funded WALL_WP which-path marker whose
       * funding sweeps Englert V²+D² = 1 live (cold starves, self
       * clicks for free, partial/full kick the path record); the
       * three ancilla modes leave the arms clean — the frame loop
       * fires the delayed-choice weyl_desc_path_gate ops (mint +
       * cnot + optional bath kick + hadamard) the tick the merge
       * lands, on the surviving WDC_PATH records. */
      const APER = [0, 256, 512, 768, 1024].map(v => Math.round(v * 32 / W3)); // Φ / W3 links
      const FNAM = ['0', 'π/4', 'π/2', '3π/4', 'π'];
      const QRES = { cold: 200000n, self: 500n, partial: 4000n, full: 200000n };
      G('setmu')(0.2); G('spec2')(1); G('setmu_s')(1, 0.2);
      G('strict_thermo')(1); G('desc_mobile')(1, 0);
      if (ui.eraser in QRES) {
        G('det_cfg')(QRES[ui.eraser], 1n, 0);
        G('setwall')(markX, C, C, 0x10);     // non-absorbing which-path sensor
        if (ui.eraser !== 'cold') G('setheat')(markX, C, C, 2000000000);
      }
      for (let x = 0; x < W3; x++) ae(x, C, C, 0, 0, APER[ui.flux]);
      seedGauss(0, C, C, C, 2.0, +Math.PI / 8, 0);
      seedGauss(1, C, C, C, 2.0, -Math.PI / 8, 0);
      G('desc_attach_s')(0, 0, C, C, C);
      G('desc_split')(0, 1, 0, 1, C, C, C);
      say(`quantum eraser — Φ=${FNAM[ui.flux]}, arm-1 sensor: ${ui.eraser}; branches reunite in ~70 ticks (W31)`);
    } else if (s === 'schwinger') {
      /* W32d port: a charged capacitor slab — a supercritical E_x
       * layer on x in [10,22) — boils +q/-q pairs out of the vacuum.
       * Each event collapses one link by a flux quantum and writes a
       * C-conjugate rest pair straddling it (2|psi|^2 == Q exactly —
       * the cyan/amber single-site flashes); the tunneling rate keys
       * on the Lorentz-invariant E_eff, so a crossed B > E would
       * boost the field away entirely instead of tunneling. Pauli-
       * blocked targets starve into SCHW_STARVED. The field pays the
       * pair's rest quantum plus refunds the excess through waveRem
       * — resid stays bit-exact, the slab's discharge is the bill. */
      const SC = W3 / 32;
      G('spec2')(1); G('qsign')(0, 1); G('qsign')(1, -1);
      G('setmu')(0.25); G('setmu_s')(1, 0.25);
      G('qshift')(20); G('emcs')(8);
      G('em_evolve')(1); G('j_couple')(1); G('strict_thermo')(1);
      G('schwinger')(1, 0.125);
      for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++)
        for (let x = Math.round(10 * SC); x < Math.round(22 * SC); x++)
          ae(x, y, z, 1, 0, 400000);            // supercritical E_x slab
      say('vacuum breakdown — supercritical E_x slab boils +q/−q pairs out of empty space; the field pays each pair (W32)');
    } else if (s === 'annih') {
      /* W34a port: a dressed +q/−q rest pair at the same site — every
       * overlapping pair converts into back-to-back EM radiation
       * through apply_eloop, with the wave sector draining to ~0 and
       * the ledger staying bit-exact (cert: conv=1.000, asym=0.034,
       * 4|pem|/H_em=0.0027). */
      G('spec2')(1); G('qsign')(0, 1); G('qsign')(1, -1);
      G('setmu')(0.25); G('setmu_s')(1, 0.25);
      G('qshift')(27); G('emcs')(0);
      setOb(0); G('em_evolve')(1); G('j_couple')(1);
      G('strict_thermo')(1); G('dirac_evolve')(1);
      seedGauss(0, C, C, C, 2.0, 0, 0);
      seedGauss(1, C, C, C, 2.0, 0, 0);
      G('dress_gauss')(); G('seal_reset')();
      G('annih')(1, 1.0);
      say('pair annihilation — a dressed +q/−q rest pair flashes into symmetric back-to-back radiation (W34a); view: electric for the flash');
    } else if (s === 'orbit') {
      /* probe_boundary2 Part 2d port (W35 family): a +q nucleus at
       * center and a -q electron launched tangentially at r0=7 with
       * the exact positive-energy (mu,kx) spinor — the equal-L=R
       * seed's negative-energy ghost would drag the centroid and
       * wreck the wind. The 50t Coulomb pre-relax + zeroA() strips
       * the temporal-gauge A_y drift that otherwise pitches the
       * launch into a backward plunge (the Probe-8 bug). The 1-cell
       * WALL_DET black-body rim severs the torus seam — ~4 orders
       * less corner bleed, gerr_int=0 and resid=0 on [2,30). */
      G('spec2')(1);
      G('setmu')(1.30); G('setmu_s')(1, 1.48);
      G('qsign')(0, ui.orbMode === 'neutral' ? 0 : -1);
      G('qsign')(1, 1);
      setOb(2); G('qshift')(26); G('emcs')(0);
      G('em_evolve')(1); G('j_couple')(1); G('strict_thermo')(1);
      G('dirac_evolve')(0);
      seedGauss(1, C, C, C, 2.5, 0, 0, 1.0, 11);        // +q nucleus
      seedPos(0, C, C + 7, C, 2.5, 0.60, 0.20, 1.30, 11); // electron, r0=7
      G('dress_gauss')(); G('seal_reset')();
      for (let t = 0; t < 50; t++) G('tick')();        // Coulomb relax
      for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++)
        for (let x = 0; x < W3; x++) for (let a = 0; a < 3; a++)
          ae(x, y, z, 0, a, 0);                        // zeroA()
      G('seal_reset')();
      /* black-body psi absorber rim. det_cfg's qres/qtrig/dead are
       * GLOBAL statics — safe here only because this preset has no
       * interior WALL_DET/WALL_WP instruments (never do this on
       * eraser/abports). */
      G('det_cfg')(0n, 0n, 0);
      for (let z = 0; z < D3; z++) for (let y = 0; y < H3; y++)
        for (let x = 0; x < W3; x++)
          if (x === 0 || x === W3 - 1 || y === 0 || y === H3 - 1
              || z === 0 || z === D3 - 1)
            G('setwall')(x, y, z, 0x01);
      if (ui.orbMode === 'annih') G('annih')(1, 0.5);
      orbE0i = G('coh_get_s')(0, 2);
      ui.tick = 50;
      G('dirac_evolve')(1);
      say(ui.orbMode === 'neutral'
        ? 'orbit · neutral — the packet flies straight and the absorber rim eats it: zero wrap, zero corner bleed'
        : ui.orbMode === 'annih'
        ? 'orbit · annih — bound capture, then the pair burns into EM radiation (W35b)'
        : 'orbit · bound — the −q electron captures and wraps ~170° around the +q nucleus (W35a)');
    } else if (s === 'vacuum') {
      say('cold vacuum');
    }
  };

  // ---------- init ----------
  G('init')(W3, H3, D3, 42);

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
    'u_ghost_alpha', 'u_qmin', 'u_colorMode',
    'u_cam_pos', 'u_view_dir', 'u_dep_center', 'u_depth',
    'u_nx', 'u_ny', 'u_nxy', 'u_step', 'u_clip', 'u_nd'])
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

  const upload = () => {
    /* mode 1 puts |coh| on the G channel for the proper-time view */
    G('rg_refresh')(ui.colorMode === 4 ? 1 : 0);
    const rgPtr = G('rg_pointer')();
    const h8 = wasm.HEAPU8 || new Uint8Array(wasm.wasmMemory.buffer);
    gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, W3, H3, D3, gl.RGBA, gl.UNSIGNED_BYTE,
      h8.subarray(rgPtr, rgPtr + N3 * 4));
  };

  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    say('GPU context lost — restarting…', 5000);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    root.dispatchEvent(new CustomEvent('flux:reinit'));
  });

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(false);          // additive glow must not write depth
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);

  // ---------- camera ----------
  const cam = { yaw: 0.7, pitch: 0.45, dist: 70, cx: cenX, cy: cenY, cz: cenZ };
  const tgt = { ...cam };
  let lastInteract = 0, dirty = true;
  const poke = () => { lastInteract = performance.now(); };
  let dragging = false, lx = 0, ly = 0;
  const pts = new Map();
  let pinch = null;
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('pointerdown', e => {
    poke();
    dragging = true; lx = e.clientX; ly = e.clientY;
    tgt.yaw = cam.yaw; tgt.pitch = cam.pitch;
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
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 0) dragging = false;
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
    qmin: 24, size: 0.55, colorMode: 0, tps: 20, tickDebt: 0,
    turntable: !matchMedia('(prefers-reduced-motion: reduce)').matches,
    scenario: qs.get('sc') || 'cyclotron',
    charge: qs.get('charge') != null ? +qs.get('charge') : 1, antimatter: false, bFlip: false,
    gravMode: qs.get('grav') || 'freefall',
    orbMode: qs.get('orbmode') || 'bound',
    flux: qs.get('flux') != null ? +qs.get('flux') : 0,
    eraser: qs.get('eraser') || 'cold',
    antennaOn: false, replay: true,
  };
  for (const [sel, max, val] of [['[data-zcenter]', D3 - 1, D3 >> 1], ['[data-zthick]', D3, D3]]) {
    const el = root.querySelector(sel);
    if (el) { el.max = max; el.value = val;
      const o = el.parentElement?.querySelector('output'); if (o) o.value = val; }
  }
  let rStep = 1;
  const strideInfo = () => {
    const nx = Math.ceil(W3 / rStep), ny = Math.ceil(H3 / rStep), nz = Math.ceil(D3 / rStep);
    return { nx, ny, nxy: nx * ny, count: nx * ny * nz };
  };
  const bootT = performance.now();
  let lowT = null, highT = null, lastSpent = 0;

  /* ledger baselines — captured post-seed, reported as deltas (the
   * same resid==0 bookkeeping the certs gate on) */
  let em0 = 0, iw0 = 0;
  const WQ = 1 << 20;
  const captureBaselines = () => {
    em0 = G('H_em')() + G('rem_total')() + G('heat_total')() * WQ;
    iw0 = G('wave_E')() + G('wave_heat')();
  };
  /* deep-link overrides (?layer= etc.) — an explicit param beats the
   * select's default and survives every reseed. */
  const QSLAYER = (() => {
    const l = qs.get('layer'); if (l == null) return null;
    const named = { composite: 0, matter: 1, electric: 2, magnetic: 3,
                    propertime: 4, 'proper-time': 4, 'proper time': 4 }[l];
    if (named != null) return named;
    const n = +l; return Number.isFinite(n) && n >= 0 && n <= 4 ? n : null;
  })();
  const syncToolButtons = () => {
    if (QSLAYER != null) ui.colorMode = QSLAYER;
    const sc = root.querySelector('[data-scenario]');
    if (sc) sc.value = ui.scenario;
    const q = root.querySelector('[data-charge]');
    if (q) q.value = String(ui.charge);
    const vw = root.querySelector('[data-view]');
    if (vw) vw.value = String(ui.colorMode);
    const gm = root.querySelector('[data-gravmode]');
    if (gm) gm.value = ui.gravMode;
    const om = root.querySelector('[data-orbmode]');
    if (om) om.value = ui.orbMode;
    const er = root.querySelector('[data-eraser]');
    if (er) er.value = ui.eraser;
    const fx = root.querySelector('[data-flux]');
    if (fx) fx.value = String(ui.flux);
    const cb = root.querySelector('[data-antimatter]');
    if (cb) { cb.classList.toggle('on', ui.antimatter); cb.setAttribute('aria-pressed', String(ui.antimatter)); }
    const bb = root.querySelector('[data-bflip]');
    if (bb) { bb.classList.toggle('on', ui.bFlip); bb.setAttribute('aria-pressed', String(ui.bFlip)); }
    const mb = root.querySelector('[data-compact]');
    if (mb) { const on = G('em_get')(11) === 1; mb.classList.toggle('on', on); mb.setAttribute('aria-pressed', String(on)); }
    /* per-scenario control visibility */
    root.querySelectorAll('[data-only]').forEach(el => {
      el.style.display = el.dataset.only.split(',').includes(ui.scenario) ? '' : 'none';
    });
    /* collapse the whole phys group when no scenario button survives —
     * leaves no empty labeled group eating dock width */
    const phys = root.querySelector('.grp-phys');
    if (phys) {
      const any = [...phys.querySelectorAll('button[data-only]')]
        .some(b => b.style.display !== 'none');
      phys.style.display = any ? '' : 'none';
    }
  };

  const spinBtn = root.querySelector('[data-spin]');
  if (spinBtn && !ui.turntable) { spinBtn.classList.remove('on'); spinBtn.setAttribute('aria-pressed', 'false'); }
  seedScenario(ui.scenario);
  captureBaselines();
  syncToolButtons();
  const bind = (sel, ev, fn) => { const el = root.querySelector(sel); if (el) el.addEventListener(ev, fn); return el; };
  /* dock accordion — the Tuning well collapses by class on the dock
   * root (cascade/mill pattern; flux shipped the markup with no bind) */
  bind('[data-tune]', 'click', e => {
    const dock = root.querySelector('.cascade-dock');
    const open = dock?.classList.toggle('tune-open');
    const b = e.currentTarget;
    b.setAttribute('aria-expanded', String(!!open));
    b.classList.toggle('on', !!open);
    b.setAttribute('aria-pressed', String(!!open));
  });
  const toggle = (sel, key, onSay, offSay) => bind(sel, 'click', e => {
    ui[key] = !ui[key];
    const b = e.currentTarget;
    b.classList.toggle('on', ui[key]);
    b.setAttribute('aria-pressed', String(ui[key]));
    say(ui[key] ? onSay : offSay);
  });
  bind('[data-play]', 'click', e => { ui.playing = !ui.playing; const g = e.currentTarget.querySelector('.g'); if (g) g.textContent = ui.playing ? '⏸' : '▶'; else e.currentTarget.textContent = ui.playing ? '⏸' : '▶'; });
  bind('[data-step]', 'click', () => {
    if (ui.antennaOn) G('j_add')(cenX | 0, cenY | 0, cenZ | 0, 2, Math.round(4000 * Math.sin(2 * Math.PI * ui.tick / 8)));
    G('tick')();
    ui.tick++; upload(); dirty = true;
  });
  bind('[data-reset]', 'click', () => {
    G('init')(W3, H3, D3, 42); ui.tick = 0;
    seedScenario(ui.scenario);
    captureBaselines(); syncToolButtons();
    upload(); dirty = true;
  });
  bind('[data-scenario]', 'change', e => {
    /* W26's XOR ports were probe-calibrated on the 16^3 cert box —
     * the fringe needs the symmetric winded paths of the small torus
     * to recombine; on 32^3 they decohere. Reload at w=16. */
    if (e.target.value === 'abports' && W3 !== 16) {
      const p = new URLSearchParams(location.search);
      p.set('w', '16'); p.set('sc', 'abports');
      location.search = p.toString(); return;
    }
    G('init')(W3, H3, D3, 42); ui.tick = 0;
    ui.scenario = e.target.value;
    ui.antimatter = false; ui.bFlip = false;
    seedScenario(ui.scenario);
    captureBaselines(); syncToolButtons();
    upload(); dirty = true;
  });
  bind('[data-charge]', 'change', e => {
    ui.charge = +e.target.value;
    G('init')(W3, H3, D3, 42); ui.tick = 0;
    seedScenario(ui.scenario);
    captureBaselines();
    upload(); dirty = true;
  });
  bind('[data-flux]', 'change', e => {
    ui.flux = +e.target.value;
    G('init')(W3, H3, D3, 42); ui.tick = 0;
    seedScenario(ui.scenario);
    captureBaselines();
    upload(); dirty = true;
  });
  bind('[data-gravmode]', 'change', e => {
    ui.gravMode = e.target.value;
    G('init')(W3, H3, D3, 42); ui.tick = 0;
    seedScenario(ui.scenario);
    captureBaselines();
    upload(); dirty = true;
  });
  bind('[data-eraser]', 'change', e => {
    ui.eraser = e.target.value;
    G('init')(W3, H3, D3, 42); ui.tick = 0;
    seedScenario(ui.scenario);
    captureBaselines();
    upload(); dirty = true;
  });
  bind('[data-orbmode]', 'change', e => {
    ui.orbMode = e.target.value;
    G('init')(W3, H3, D3, 42); ui.tick = 0;
    seedScenario(ui.scenario);
    captureBaselines();
    upload(); dirty = true;
  });
  /* M8: the PPN fork dial is gone — the link-hop cost is the
   * bilateral handshake alpha_src*alpha_dst/SWS everywhere, so
   * gamma=1 is forced by locality (no engine code path for
   * gamma=0 exists).  The gravity preset's static badge reports
   * that fact; nothing to bind. */
  /* live physics toggles — no reseed: C(psi) is a global involution
   * and the B flip rewrites the static link ramp mid-flight, so the
   * packet keeps flying through the mirror (that IS the W4 cert). */
  bind('[data-antimatter]', 'click', e => {
    ui.antimatter = !ui.antimatter;
    conjAll();
    const b = e.currentTarget;
    b.classList.toggle('on', ui.antimatter);
    b.setAttribute('aria-pressed', String(ui.antimatter));
    say(ui.antimatter
      ? 'C(ψ) applied — the packet is now antimatter (same |ψ|², flipped charge)'
      : 'C(ψ) again — back to matter');
    dirty = true;
  });
  bind('[data-bflip]', 'click', e => {
    ui.bFlip = !ui.bFlip;
    paintBz(ui.bFlip ? -1 : 1);
    const b = e.currentTarget;
    b.classList.toggle('on', ui.bFlip);
    b.setAttribute('aria-pressed', String(ui.bFlip));
    say(ui.bFlip ? 'B → −B — watch the arc mirror (bit-exact per W4)' : 'B restored');
    dirty = true;
  });
  bind('[data-replay]', 'click', e => {
    ui.replay = !ui.replay;
    const b = e.currentTarget;
    b.classList.toggle('on', ui.replay);
    b.setAttribute('aria-pressed', String(ui.replay));
    say(ui.replay ? 'replay on — reseeds when the packet thermalizes' : 'replay off');
  });
  bind('[data-compact]', 'click', e => {
    const on = G('em_get')(11) !== 1;
    G('compact_u1')(on ? 1 : 0);
    const b = e.currentTarget;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
    say(on ? 'compact Wilson U(1) — B_sin plaquettes' : 'linear Maxwell');
    dirty = true;
  });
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
  bind('[data-view]', 'change', e => { ui.colorMode = +e.target.value; upload(); dirty = true; });
  const gridSel = root.querySelector('[data-grid]');
  if (gridSel) {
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
      ? 'depth slice — slab follows the camera'
      : 'z-slice — slab fixed on the lattice z axis');
    dirty = true;
  });
  bind('[data-zoom]', 'input', e => { tgt.dist = +e.target.value; readout(e); poke(); dirty = true; });
  const HELP = {
    'grp-time': ['time controls', '⏸ play/pause the tick loop · ⏭ step exactly one tick · ⟲ reset — re-initializes the scenario.'],
    'grp-ops': ['session ops', '🪐 orbit — turntable camera; double-click the gizmo to reset the view.'],
    'grp-phys': ['physics toggles', 'live instruments — no reseed needed: C(ψ) — charge-conjugates every site (the packet turns antimatter mid-flight; |ψ|² untouched) · ±B — flips the static B_z patch, the arc mirrors bit-exact (W4) · ↻ — replay loop: reseeds the packet once it thermalizes (the arc is a first-30-tick phenomenon) · compact — switches the Ampère update to Wilson B_sin plaquettes (W9).'],
    charge: ['Charge', 'projectile charge sign (rutherford) — +q repels the +q target, −q attracts, 0 flies straight through (W8). Re-seeds the scenario.'],
    flux: ['Enclosed flux Φ', 'ab ports: the holonomy on the link the two AB histories enclose — Φ=0 clicks the Φ₀ port, Φ=π clicks the Φ_π port, Φ=π/2 splits both (W26) · quantum eraser: the painted A_x ring holonomy the two branch histories enclose — ports track (1 ± V·cos Φ)/2 (W31). Re-seeds the scenario.'],
    eraser: ['Arm-1 sensor (W31)', 'what tags the amber branch mid-flight: cold — an unfunded WALL_WP, starved every sense attempt (V=1) · self-funded — the wave pays the latch itself, def=0, no bath share (V=1) · partial — half bath-funded marking (V≈0.57, D²≈0.67, V²+D²=1) · full — fully funded which-path (V≈0, D²=1) · ancilla — a local cnot to a minted ancilla lands mid-flight at x=8: the merge fringe dies · ancilla+H — post-merge hadamard on the ancilla restores ±1.00 conditioned fringes (delayed choice) · ancilla+bath — the ancilla pays the bath first: erasure is irreversible. Re-seeds.'],
    gravmode: ['Gravity mode', 'lapse-sector sub-scenario — free fall: two masses drop together into a painted α(r) well (W22/WEP) · light lensing: EM beams graze the same well and bend at γ_PPN=1 · self-sourced: no painted well — a resting lump digs its own α(r) via grav coupling. Re-seeds.'],
    orbmode: ['Orbit mode', 'charge-select the launch (W35) — bound: −q electron captures and wraps ~170° around the +q nucleus · annih: the bound pair then burns into EM radiation · neutral: q=0 sails straight and the absorber rim eats it. Re-seeds.'],
    ppn: ['PPN constraint', 'γ_PPN = 1 is FORCED (M8): every link transfer is a bilateral handshake — the sender throttles outbound flux by α_src and the receiver accepts at α_dst, so the link cost is α_src·α_dst = α² at uniform depth. One factor of slow local clock plus one of reduced link bandwidth, the GR reading g_xx = 1/α² — no dial, no gamma=0 code path exists.'],
    view: ['View', 'render channel — composite: all layers · matter: |ψ|² species-0 cyan + species-1 amber · electric: |E|² link energy · magnetic: |curlA|² plaquette flux · proper time: |coh| = 1/γ clock density.'],
    scenario: ['Scenario', 'reseed the field — the certified W-presets: cyclotron (W4) · rutherford (W8) · antenna (W1e) · boost (W5) · monopole (W9c) · weak SU(2) (W13/W14) · gravity (W22, three modes) · instruments (W27a) · ab ports (W26) · frame drag (W29b) · quantum eraser (W31) · schwinger (W32) · annihilation (W34) · orbit (W35) · vacuum.'],
    grid: ['Grid', 'lattice resolution — 32³ is the default; 64³ gives the field more runway (scenes re-seed scaled). Changing it reloads the field.'],
    slice: ['Slice', 'position of the slice plane — cells outside the Width window ghost to silhouettes. Shift+scroll on the canvas scrubs it.'],
    slab: ['Width', 'slice thickness in cells — max shows the whole volume, 1 isolates a single lattice plane.'],
    size: ['Size', 'billboard size per cell — pure cosmetics.'],
    speed: ['Speed', 'tick governor in ticks/sec — c is 1 cell/tick, so uncapped the lattice outruns the eye.'],
    qmin: ['Q≥', 'density floor — a cell is clipped unless its brightest channel reads at least this. Raise it to strip haze.'],
    zoom: ['Zoom', 'camera distance — same as scroll/pinch or the lens dial at the canvas edge.'],
  };
  const SCEN_HELP = {
    cyclotron: 'a k=π/8 wave packet inside a uniform B_z patch — it curves into a cyclotron arc with ZERO v×B code anywhere (W4).\n· C(ψ) flips it to antimatter live — |ψ|² is bit-untouched\n· ±B mirrors the arc bit-exactly\n· view: matter or magnetic.',
    rutherford: 'two species — a heavy +q target (amber) and a light projectile (cyan) at impact b=6, sharing only link phases (W8).\n· charge +q repels · −q attracts · 0 flies straight\n· the target Coulomb field was pre-relaxed 24 ticks EM-only.',
    antenna: 'a driven J_z oscillator radiating into the open-box sponge (W1e) — the sin²θ doughnut with the polar null.\n· view: electric for the E lobes, magnetic for the B torus.',
    boost: 'a resting packet inside uniform E_x = 200 (W5) — it accelerates purely through Peierls phases and its internal clock dilates.\n· view: proper time — |coh| = 1/γ dims as it speeds up\n· HUD |coh| readout tracks the dilation live.',
    monopole: 'compact Wilson U(1) with a 1.2P fractional-flux seed — a quantized DeGrand–Toussaint −1/+1 monopole pair whose flux spreads radially (W9c).\n· view: magnetic\n· compact toggle compares linear vs Wilson dynamics.',
    weak: 'chiral SU(2)_L — a slab of off-diagonal W^+ links rotates the LEFT-handed doublet (W14).\n· the e_L packet (top) crosses and flips flavor: cyan → amber ν_L\n· the e_R control (bottom) is a weak singlet — it traverses the same slab untouched, dead straight and still cyan.\n· parity violation is structural, not tuned: W links act only on L. View: matter.',
    gravity: 'the lapse sector α(r), three ways (W22):\n· free fall — static well; cyan μ=0.25 + amber μ=0.50 packets at the rim drop inward side by side: mass cancels in ẍ=−∇α, Galileo-universal\n· light lensing — EM beams graze the well at b=±6 and bend inward; γ_PPN=1 is FORCED by the bilateral handshake (M8, no dial)\n· self-sourced — no painted well: a resting lump digs its own α(r) through grav coupling; the violet well deepens live (view: magnetic)\n· no force, no puller anywhere — the substrate\'s update cadence is tilted underneath.',
    instruments: 'a Dirac clock broadcasting its OWN heartbeat through the full W27a redshift triangle (W27a):\n· the TX clock sits deep in an α=0.60 well — WALL_TX_DIRAC turns its xi2 zitter into J_z via a 2-tap FIR antenna (no authored sin ωt)\n· a flat-α reference clock counts its own beats; an EM receiver counts the arriving carrier\n· HUD triangle: tx/ref ≈ 0.60 (operational redshift), rx/tx ≈ 1.00 (cadence invariant in flight)\n· strict_thermo: the TX pays every radiated quantum from its site\'s heat — cold vacuum refuses. View: electric for the dipole lobes.',
    abports: 'the Aharonov–Bohm fringe, read by the lattice itself (W26):\n· two point sources take a forced x-hop + y-hop — the histories enclose the flux link Φ (the Φ select sweeps it)\n· ~12 ticks of free propagation recombines |ψ|² on the z=C+5 plane into an XOR port pair: Φ=0 clicks the Φ₀ port, Φ=π the Φ_π port, Φ=π/2 splits both\n· WALL_DET absorbers are bath-funded (strict_thermo) — each click is paid in local heat; click counts live in the HUD\n· view: matter.',
    eraser: 'branch-tag interferometry + funded which-path + delayed-choice eraser (W31):\n· ONE carrier is split into sibling branches riding the cyan sp0 (+x) and amber sp1 (−x) rails around the torus — they enclose the painted A_x ring Φ (the Φ select) and re-collide into port weights (1 ± V·cos Φ)/2 — bookkeeping of indistinguishable paths, complementing ab ports\' raw |ψ|² fringe\n· the sensor select sweeps Englert V²+D²=1 purely by bath funding (cold→self→partial→full) on a non-absorbing WALL_WP that never touches the wave or the spin record\n· ancilla modes run W31c\'s delayed choice: cnot the branch to a fresh ancilla mid-flight (fringe dies at merge), then post-merge hadamard restores ±100% conditioned fringes — unless the ancilla paid the bath first\n· view: matter.',
    framedrag: 'gravitomagnetic frame dragging (W29b):\n· an m=+1 vortex lump — an azimuthal e^{iφ} phase ramp — is a T_0a swirl that sources the β_t shift ring at G_β = 4·G_GRAV (the linearized-GR factor)\n· the preset digs 80 ticks up front, then launches EM beams on the y=±4 lanes: the co-rotating lane rides the drag ahead of the counter-rotating one\n· HUD reports β_t(r=4) live in units of c; v_drag ≈ β is universal — EM and both Dirac sectors, matter and C(ψ) alike (W29a)\n· view: electric for the lanes, magnetic for the well.',
    schwinger: 'vacuum breakdown — Schwinger pair production (W32, Engine v5.1):\n· the charged slab x∈[10,22) carries supercritical E_x — links that hold more than the flux-quantum release collapse one step and a C-conjugate +q/−q rest pair materializes straddling each event: cyan (+q) and amber (−q) single-site flashes\n· the tunneling rate keys on the Lorentz-invariant E_eff — a crossed B > E would boost E away entirely instead of boiling; Pauli-blocked sites count into starved\n· the field pays each pair\'s rest quantum (2|ψ|² == Q exactly) and refunds the excess through waveRem — the ledger stays bit-exact while the slab visibly discharges\n· HUD reports pairs/starved live; replay loops the discharge\n· view: matter for the pair flashes, electric for the draining slab.',
    orbit: 'charge-selected orbital capture (W35, Engine v5.3):\n· bound — a −q electron on a tangential launch captures around the +q nucleus and wraps ~170° before sloshing; the WALL_DET black-body rim eats every tail that reaches a wall — zero torus wrap, zero corner bleed\n· annih — same capture, then weyl_annih burns the bound pair: ~72% of the matched pair energy converts into H_em radiation\n· neutral — q=0 control flies straight into the rim\n· the 50-tick Coulomb pre-relax + zeroA() keeps the launch clean (a leftover temporal-gauge A drift otherwise plunges it into the core)\n· HUD tracks the electron fraction e⁻ live; view: matter for the pair, electric for the burn.',
    annih: 'funded pair annihilation — matter back to light (W34, Engine v5.3):\n· two opposite-charge Dirac packets are dressed at the same site — the +q/−q rest pair\'s full wave energy converts into symmetric back-to-back EM radiation through apply_eloop plaquette deposits\n· cert numbers: conv=1.000 of freed wave energy lands in H_em, flux asymmetry 0.034, net EM momentum 0.0027 — genuinely symmetric, not one-sided\n· the ledger stays bit-exact: resid=0, gauss=0, divB=0, zero quanta minted\n· HUD reports events/blocked live; replay re-flashes the burst\n· view: electric for the outgoing flash, matter to watch the pair drain.',
    vacuum: 'truly empty lattice — nothing seeded.\n· turn on the compact dial or switch scenarios to inject physics.',
  };
  const card = root.querySelector('[data-card]');
  const cardTitle = root.querySelector('[data-card-title]');
  const cardBody = root.querySelector('[data-card-body]');
  let cardKey = null;
  const showCard = (key) => {
    const h = HELP[key]; if (!h || !card) return;
    if (!card.hidden && cardKey === key) { card.hidden = true; cardKey = null; return; }
    cardTitle.textContent = h[0];
    cardBody.style.whiteSpace = 'pre-line';
    cardBody.textContent = key === 'scenario' && SCEN_HELP[ui.scenario]
      ? SCEN_HELP[ui.scenario] : h[1];
    card.hidden = false; cardKey = key;
  };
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

  // zoom lens + orientation gizmo (same widgets as cascade)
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
    gizmo.addEventListener('dblclick', e => { e.preventDefault(); resetView(); });
    gizmo.addEventListener('contextmenu', e => e.preventDefault());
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
        const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
        const cyw = Math.cos(cam.yaw), syw = Math.sin(cam.yaw);
        let ox = syw * cp, oy = -sp, oz = cyw * cp;
        const vx = -ox, vy = -oy, vz = -oz;
        let rx = -vz, ry = 0, rz = vx;
        const rl = Math.hypot(rx, ry, rz) || 1;
        rx /= rl; rz /= rl;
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
  setRange('[data-size]', Math.round(ui.size * 100));
  setRange('[data-speed]', ui.tps);

  const resize = () => {
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const w = canvas.clientWidth * dpr | 0, h = canvas.clientHeight * dpr | 0;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; dirty = true; }
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  /* sampled Gauss audit — a full O(N) sweep through the wasm
   * boundary is too heavy every frame; every ~120 ticks sample
   * every 8th site (512 calls) when j_couple is on. */
  let gaussBad = -1;
  const auditGauss = () => {
    if (G('em_get')(5) !== 1) { gaussBad = -1; return; }
    let bad = 0;
    for (let z = 4; z < D3 - 4; z += 4) for (let y = 4; y < H3 - 4; y += 4)
      for (let x = 4; x < W3 - 4; x += 4)
        if (Number(G('gauss_err')(x, y, z)) !== 0) bad++;
    gaussBad = bad;
  };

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
        if (ui.antennaOn)
          G('j_add')(cenX | 0, cenY | 0, cenZ | 0, 2,
            Math.round(4000 * Math.sin(2 * Math.PI * ui.tick / 8)));
        G('tick')();
        /* W31c stage 1 (mid-flight mark): inside the tick loop so a
         * multi-tick frame can never skip the x=8 crossing. */
        if (ui.scenario === 'eraser' && !ancMark && ui.eraser.startsWith('anc')
            && G('desc_pos')(1, 0) === markX && Number(G('desc_merges')()) === 0) {
          ancMark = true;
          G('desc_path_gate')(0, 2, 0);           // mint ancilla M
          G('desc_path_gate')(1, 1, 2);           // cnot(P1 -> M): mark lands mid-flight
          say('which-path mark landed — branch 1 carries the ancilla; the merge fringe dies');
        }
        const ms = performance.now() - t0;
        spent += ms;
        ui.tick++;
        ui.tickDebt -= quantum;
        ui.tickMs = ui.tickMs * 0.9 + ms * 0.1;
        if (ui.tickMs > ui.budget) break;
      }
      lastSpent = spent;
      if (ui.tick % 120 === 0) auditGauss();
      /* W31c stage 2 (delayed choice, post-merge): merge timing is
       * frame-granular — the merge latches, so once per frame is
       * exact here. */
      if (ui.scenario === 'eraser' && ancMark && !eraserDone
          && Number(G('desc_merges')()) > 0) {
        eraserDone = true;
        if (ui.eraser === 'ancb') G('desc_path_gate')(3, 2, 0);  // M pays the bath
        if (ui.eraser !== 'anc') G('desc_path_gate')(2, 2, 0);   // H(M): delayed choice
        say(ui.eraser === 'anc' ? 'merge with the mark on — unconditional fringe erased (V≈0)'
          : ui.eraser === 'anch' ? 'hadamard on the ancilla — ±1.00 conditioned fringes restored'
          : 'bath-paid ancilla — erasure is irreversible (V_cond ≈ 0)');
      }
      /* replay: the arc is a T≲30 phenomenon on a 32³ box — a
       * dispersed packet thermalizes into uniform haze, so loop the
       * seed like a cloud-chamber recording. The eraser loops too —
       * the merge+ops land ~70t, replay re-runs the whole choice. */
      if (ui.replay && ((ui.scenario === 'cyclotron' && ui.tick > 260)
                     || (ui.scenario === 'eraser' && ui.tick > 220)
                     || (ui.scenario === 'schwinger' && ui.tick > 200)
                     || (ui.scenario === 'orbit' && ui.tick > 450)
                     || (ui.scenario === 'annih' && ui.tick > 120))) {
        G('init')(W3, H3, D3, 42);
        ui.tick = 0;
        seedScenario(ui.scenario);
        captureBaselines();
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
      gl.uniform1f(U.u_qmin, ui.qmin);
      gl.uniform1i(U.u_colorMode, ui.colorMode);
      const si = strideInfo();
      gl.uniform1i(U.u_nx, si.nx); gl.uniform1i(U.u_ny, si.ny);
      gl.uniform1i(U.u_nxy, si.nxy); gl.uniform1i(U.u_step, rStep);
      gl.uniform1i(U.u_clip, obClip); gl.uniform1i(U.u_nd, W3);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, si.count);
      syncZoom();
      drawGizmo(); drawLens();
      dirty = false;
    }

    if (hud && (ui.tick < 10 || ui.tick % 10 === 0 || !ui.playing)) {
      /* |coh| = |2<L†R>| / Σ|psi|² — the live 1/γ clock (W5/W11) */
      const xr = G('coh_get')(0), xi = G('coh_get')(1), n = G('coh_get')(2);
      const coh = n > 0 ? Math.hypot(xr, xi) / n : 0;
      const dW = G('wave_E')() + G('wave_heat')() - iw0;
      const dEM = G('H_em')() + G('rem_total')() + G('heat_total')() * WQ - em0;
      const gs = gaussBad < 0 ? 'gauss —' : `gauss=${gaussBad}`;
      let flavor = '';
      if (ui.scenario === 'weak') {
        const e0 = G('coh_get_s')(0, 2), e1 = G('coh_get_s')(1, 2);
        flavor = e0 + e1 > 0 ? ` · E₁/E=${(e1 / (e0 + e1)).toFixed(3)}` : '';
      }
      let extra = '';
      if (ui.scenario === 'instruments' && instrSites) {
        const btx = G('clk_beats')(...instrSites.TX),
              brf = G('clk_beats')(...instrSites.RF),
              brx = G('clk_beats')(...instrSites.RX);
        extra = ` · tx=${btx} ref=${brf} rx=${brx} · tx/ref=${brf ? (btx / brf).toFixed(2) : '—'}`;
      } else if (ui.scenario === 'abports' && abPorts) {
        extra = ` · portΦ0=${G('det_clicks')(...abPorts.P0)} portΦπ=${G('det_clicks')(...abPorts.P1)}`;
      } else if (ui.scenario === 'eraser') {
        const v = G('desc_vis')() / 16384, d2 = G('desc_dist2')(1) / 16384;
        extra = ` · merges=${Number(G('desc_merges')())} V=${v.toFixed(2)}`
          + ` D²=${d2.toFixed(2)} V²+D²=${(v * v + d2).toFixed(2)}`
          + ` p0=${(G('desc_port')(0) / 16384).toFixed(2)}/p1=${(G('desc_port')(1) / 16384).toFixed(2)}`;
        const sv = Number(G('det_starved')());
        if (sv) extra += ` starved=${sv}`;
        if (ancMark || eraserDone) {
          extra += ` · Vu=${(G('desc_overlap')(0, 1) / 16384).toFixed(2)}`;
          if (ui.eraser !== 'anc')
            extra += ` Vc±=${(G('desc_overlap_cond')(0, 1, 2, 1) / 16384).toFixed(2)}`
              + `/${(G('desc_overlap_cond')(0, 1, 2, -1) / 16384).toFixed(2)}`;
        }
      } else if (ui.scenario === 'framedrag') {
        extra = ` · β_t(r4)=${(betaTRing(4) / SWS).toFixed(4)}c`;
      } else if (ui.scenario === 'schwinger') {
        extra = ` · pairs=${G('schw_pairs')()} starved=${G('schw_starved')()}`;
      } else if (ui.scenario === 'annih') {
        extra = ` · events=${G('annih_events')()} blocked=${G('annih_blocked')()} EM=${Number(G('annih_em')()).toExponential(1)}`;
      } else if (ui.scenario === 'orbit' && orbE0i > 0) {
        extra = ` · e⁻=${(G('coh_get_s')(0, 2) / orbE0i).toFixed(3)}`;
        if (ui.orbMode === 'annih')
          extra += ` ev=${G('annih_events')()} aEM=${(Number(G('annih_em')()) / (2 * orbE0i)).toFixed(3)}`;
      }
      hud.textContent = `${ui.playing ? '' : 'PAUSED · '}T=${ui.tick} · |coh|=${coh.toFixed(3)}${flavor} · dW=${dW.toExponential(1)} · dEM=${dEM.toExponential(1)}${extra} · ${gs} · ${fps.toFixed(0)}fps · ${ui.tickMs.toFixed(0)}ms/t`;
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
