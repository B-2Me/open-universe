<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

const host = ref(null)
let cleanup = null, boot = null

/* The dock lives under the canvas; the simulator must never be taller
   than the visible area above it (same fix as Cascade). */
const fit = () => {
  const el = host.value
  if (!el) return
  el.style.setProperty('--tool-top', `${Math.round(el.getBoundingClientRect().top + window.scrollY)}px`)
}

onMounted(async () => {
  document.body.classList.add('belt-page')
  fit()
  requestAnimationFrame(fit)
  window.addEventListener('resize', fit)
  window.addEventListener('load', fit)
  const hud = host.value?.querySelector('[data-hud]')
  try {
    var { initBeltSimulator } = await import('../belt/main.js')
  } catch (e) {
    if (hud) hud.textContent = 'module load failed: ' + (e && e.message || e)
    return
  }
  boot = async () => {
    if (typeof cleanup === 'function') cleanup()
    try {
      cleanup = await initBeltSimulator(host.value)
    } catch (e) {
      if (hud) {
        hud.textContent = 'ERR ' + (e && e.message || e)
        hud.style.pointerEvents = 'auto'
        hud.style.cursor = 'copy'
        hud.title = 'tap to copy'
        hud.addEventListener('click', () =>
          navigator.clipboard?.writeText(hud.textContent), { once: true })
      }
      console.error(e)
    }
  }
  host.value.addEventListener('belt:reinit', boot)
  await boot()
})

onUnmounted(() => {
  document.body.classList.remove('belt-page')
  window.removeEventListener('resize', fit)
  window.removeEventListener('load', fit)
  host.value?.removeEventListener('belt:reinit', boot)
  if (typeof cleanup === 'function') cleanup()
})
</script>

<template>
  <div ref="host" class="belt-simulator">
    <div class="belt-stage">
      <canvas class="belt-canvas" aria-label="Dirac's Belt — bravais Engine v2 lattice renderer"></canvas>
      <div class="belt-overlay-tl">
        <div class="belt-hud" data-hud title="t = ticks · resid = sealed 5-column ledger residual (should be 0) · inside = walkers in the demon cavity · refused/failopen = demon counter · spent = heat spent on refusals · S_fix = Bell readout · ke = walker kinetic registers · visons/gaugeE = Z2 gauge-field registers (wake) · wr/sf = writer/surfer">booting…</div><button class="belt-copy" data-copy title="Copy telemetry" aria-label="Copy telemetry">⧉</button>
        <div class="belt-status" data-status></div>
      </div>
      <button class="belt-uitoggle" data-fs title="Fullscreen" aria-label="Toggle fullscreen">⛶</button>
      <canvas class="belt-graph" data-graph width="150" height="52" title="Turnstile: inside-u census history · Belt/Swap: S_fix(t) — 2.8284 ceiling, 1.4142 parity flip · Wake: vison count (anneal falls to the kinetic floor)" role="img" aria-label="Telemetry graph — census history, correlation ceiling, and vison count over time"></canvas>
    </div>
    <div class="belt-dock">
      <canvas class="belt-gizmo" data-gizmo width="64" height="64" title="Orientation — double-click to reset view" role="img" aria-label="Orientation gizmo, double-click to reset view"></canvas>
      <div class="belt-dock-scroll">
        <div class="belt-well belt-transport">
          <div class="belt-grp grp-time">
            <div class="belt-grp-row">
              <em>time</em>
              <button data-play class="tog on" title="Play / pause"><span class="g">⏸</span><span class="l">play</span></button>
              <button data-step title="Step one tick"><span class="g">⏭</span><span class="l">step</span></button>
              <button data-reset title="Reset the scenario"><span class="g">⟲</span><span class="l">reset</span></button>
            </div>
          </div>
          <div class="belt-grp grp-ops">
            <div class="belt-grp-row">
              <em>ops</em>
              <button data-spin class="tog on" title="Auto-rotate"><span class="g">🪐</span><span class="l">orbit</span></button>
              <button data-depth class="tog" title="Depth slice — slab follows the camera"><span class="g">◐</span><span class="l">depth</span></button>
            </div>
          </div>
          <div class="belt-grp grp-scen">
            <div class="belt-grp-row">
              <em>instrument</em>
              <select data-scenario title="Scenario" aria-label="Scenario">
                <option value="turnstile" selected>turnstile</option>
                <option value="belt">the belt</option>
                <option value="swap">swap</option>
                <option value="wake">the wake</option>
              </select>
            </div>
          </div>
          <div class="belt-grp grp-inject">
            <div class="belt-grp-row">
              <em>inject</em>
              <button data-ignite title="Heat x<8 to 8192 — arm the Carnot gradient (turnstile)"><span class="g">☀</span><span class="l">ignite</span></button>
              <button data-iso title="Uniform 8192 bath — the demon does zero work isothermal"><span class="g">≈</span><span class="l">iso</span></button>
              <button data-cool title="Drain all heat"><span class="g">❄</span><span class="l">cool</span></button>
              <button data-fire title="Mass-defect pair-birth (belt) / redeal herald (swap)"><span class="g">⌖</span><span class="l">fire</span></button>
              <button data-wall title="Seal wing-A's path — ke→heat Δ=32 (belt/swap)"><span class="g">◼</span><span class="l">wall</span></button>
              <button data-cluster title="Drop a 12-link vison cluster (wake)"><span class="g">⚡</span><span class="l">cluster</span></button>
              <button data-gas title="Release an ergodic walker gas — anneals visons onto their kinetic floor (wake)"><span class="g">🫧</span><span class="l">gas</span></button>
            </div>
          </div>
        </div>
        <div class="belt-well belt-selects">
          <div class="belt-field">
            <span>color</span>
            <select data-colormode title="Color mode" aria-label="Color mode">
              <option value="0" selected>species</option>
              <option value="1">heat</option>
              <option value="2">composite</option>
            </select>
          </div>
          <div class="belt-field belt-sliders">
            <label>zoom <input type="range" data-zoom min="8" max="60" value="34"><output>34</output></label>
            <label>slice <input type="range" data-zcenter min="0" max="15" value="8"><output>8</output></label>
            <label>width <input type="range" data-zthick min="1" max="16" value="16"><output>16</output></label>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.belt-simulator {
  position: relative;
  display: flex;
  flex-direction: column;
  max-width: 1100px;
  margin: 0 auto;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  background: #090b10;
  --belt-btn-top: #1c2740;
  --belt-btn-bot: #101828;
  --belt-muted: #8fa3c8;
  --belt-accent: #77ffee;
  --belt-bevel-light: rgba(255,255,255,0.10);
  --belt-bevel-dark: rgba(0,0,0,0.55);
}
.belt-stage { position: relative; min-height: 320px; flex: 1; }
.belt-canvas {
  display: block; width: 100%; height: 100%;
  position: absolute; inset: 0; touch-action: none; cursor: grab;
}
.belt-canvas:active { cursor: grabbing; }
.belt-overlay-tl { position: absolute; top: 10px; left: 10px; z-index: 3; pointer-events: none; }
.belt-hud {
  display: inline-block; font: 11px/1.5 monospace; color: #9fb4d8;
  background: rgba(10,14,22,0.72); border: 1px solid #22304a;
  border-radius: 6px; padding: 4px 8px; max-width: 92%;
  pointer-events: none;
}
.belt-copy {
  margin-left: 6px; font: 12px monospace; padding: 3px 7px;
  background: rgba(10,14,22,0.72); color: #9fb4d8;
  border: 1px solid #22304a; border-radius: 6px; cursor: pointer;
  pointer-events: auto;
}
.belt-status {
  margin-top: 6px; font: 11px monospace; color: var(--belt-accent);
  text-shadow: 0 1px 4px #000; max-width: 60ch;
}
.belt-graph {
  position: absolute; top: 10px; right: 52px; z-index: 3;
  border-radius: 6px; background: rgba(10,14,22,0.72);
  border: 1px solid #22304a;
}
.belt-uitoggle {
  position: absolute; top: 10px; right: 10px; z-index: 4;
  font: 14px monospace; padding: 4px 8px;
  background: rgba(10,14,22,0.72); color: #9fb4d8;
  border: 1px solid #22304a; border-radius: 6px; cursor: pointer;
}
.belt-dock {
  position: relative; display: flex; justify-content: center;
  padding: 8px; background: #0c1018; border-top: 1px solid #1a2436;
}
.belt-gizmo {
  position: absolute; right: 8px; top: -72px; z-index: 5;
  opacity: 0.75; cursor: pointer;
}
.belt-dock-scroll {
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  max-width: 100%;
}
.belt-well {
  display: flex; gap: 10px; align-items: stretch;
  background: #101625; border: 1px solid #1c2740;
  border-radius: 10px; padding: 6px 10px;
  box-shadow: inset 0 1px 0 var(--belt-bevel-light), 0 2px 8px rgba(0,0,0,0.4);
}
.belt-grp { display: flex; align-items: center; }
.belt-grp-row { display: flex; gap: 5px; align-items: center; }
.belt-grp-row > em {
  font: 9px monospace; color: #5a6480; font-style: normal;
  letter-spacing: 0.1em; text-transform: uppercase; margin-right: 2px;
}
.belt-grp-row > button {
  display: flex; flex-direction: column; align-items: center;
  gap: 1px; min-width: 40px; padding: 5px 7px;
  font: 10px monospace; color: var(--belt-muted);
  background: linear-gradient(180deg, var(--belt-btn-top), var(--belt-btn-bot));
  border: 1px solid #263350; border-radius: 7px; cursor: pointer;
  box-shadow: inset 0 1px 0 var(--belt-bevel-light), 0 1px 3px rgba(0,0,0,0.5);
}
.belt-grp-row > button .g { font-size: 14px; line-height: 1; }
.belt-grp-row > button .l { font-size: 8px; letter-spacing: 0.05em; }
.belt-grp-row > button:hover { color: #d0e2ff; border-color: #3a5580; }
.belt-grp-row > button.on {
  color: #eafffb; border-color: rgba(119,255,238,0.5);
  box-shadow: inset 0 1px 0 var(--belt-bevel-light), 0 0 10px rgba(119,255,238,0.25);
}
.belt-dock select {
  font: 11px monospace; color: var(--belt-muted);
  background: linear-gradient(180deg, var(--belt-btn-top), var(--belt-btn-bot)),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='6'%3E%3Cpath d='M0 0l4 6 4-6z' fill='%239eefff'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: 0 0, right 8px center;
  border: 1px solid #263350; border-radius: 6px;
  padding: 4px 18px 4px 8px; cursor: pointer;
  -webkit-appearance: none; appearance: none;
}
.belt-dock select option { background: #131c30; color: var(--belt-muted); }
.belt-field { display: flex; align-items: center; gap: 8px; }
.belt-field > span {
  font: 9px monospace; color: #5a6480;
  letter-spacing: 0.1em; text-transform: uppercase;
}
.belt-sliders label {
  display: flex; align-items: center; gap: 5px;
  font: 10px monospace; color: var(--belt-muted); white-space: nowrap;
}
.belt-sliders input[type='range'] {
  -webkit-appearance: none; appearance: none;
  width: 70px; height: 22px; background: transparent; cursor: pointer;
}
.belt-sliders input[type='range']::-webkit-slider-runnable-track {
  height: 4px; border-radius: 2px;
  background: linear-gradient(180deg, #04070d, #0d1524);
  box-shadow: inset 0 1px 3px rgba(0,0,0,0.8), 0 1px 0 var(--belt-bevel-light);
}
.belt-sliders input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none; width: 14px; height: 14px; margin-top: -5px;
  border-radius: 50%;
  background: linear-gradient(180deg, var(--belt-btn-top), var(--belt-btn-bot));
  border: 1px solid var(--belt-bevel-dark);
}
.belt-sliders input[type='range']::-moz-range-track {
  height: 4px; border-radius: 2px;
  background: linear-gradient(180deg, #04070d, #0d1524);
}
.belt-sliders input[type='range']::-moz-range-thumb {
  width: 13px; height: 13px; border-radius: 50%;
  background: linear-gradient(180deg, var(--belt-btn-top), var(--belt-btn-bot));
  border: 1px solid var(--belt-bevel-dark);
}
.belt-sliders output { min-width: 2ch; color: var(--belt-accent); opacity: 0.9; }

@media (min-width: 821px) and (pointer: fine) {
  .belt-simulator { height: calc(100svh - var(--tool-top, 76px) - 8px); }
  .belt-stage { flex: 1; min-height: 200px; }
}
@media (pointer: coarse), (max-width: 820px) {
  .belt-simulator { min-height: 0; max-width: none; border-radius: 0; }
  .belt-stage { min-height: 46vh; }
  .belt-dock-scroll { max-height: 44vh; max-height: 44svh; overflow-y: auto; }
  .belt-transport, .belt-selects { flex-wrap: wrap; justify-content: center; }
  .belt-grp-row { flex-wrap: wrap; justify-content: center; gap: 5px; }
  .belt-grp-row > em { display: none; }
  .belt-graph { top: 46px; right: 6px; width: 110px; height: 40px; }
  .belt-gizmo { width: 42px; height: 42px; top: -48px; opacity: 0.65; }
}
@media (max-height: 640px) { .belt-simulator { min-height: 0; } }
</style>

<style>
.belt-page .VPDocFooter,
.belt-page .VPBackToTop,
.belt-page .VPLocalNav,
.belt-page .aside-top { display: none !important; }
html:has(.belt-simulator) { overscroll-behavior: none; }
.belt-page .VPContent { padding-top: 0 !important; }
.belt-page .belt-doc {
  max-width: 768px; margin: 0 auto; padding: 24px 24px 72px;
}
</style>
