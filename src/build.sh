#!/bin/bash

mkdir -p ../docs/public/wasm/wake/ ../docs/public/wasm/loom/ ../docs/public/wasm/ember/ ../docs/public/wasm/cascade/ ../docs/public/wasm/belt/ ../docs/public/wasm/flux/

# Stamp engines with the revision that last touched planck.c — the
# physics provenance. Stamping the deploy HEAD would churn the displayed
# rev on JS-only commits and make "is this wasm stale?" unanswerable.
# The compile date alongside it proves build freshness.
GIT_REV=$(git log -1 --format=%h -- planck.c 2>/dev/null || git rev-parse --short HEAD 2>/dev/null || echo "nogit")

# Two substrates, one dynamics: oct8 (Moore 8-fold, default) and hex6
# (6-fold odd-r offset, -DTOPOLOGY_HEX). Same laws, different adjacency —
# the site swaps modules so users can compare what persists on each.
build_engine() {
  local out=$1 export_name=$2 defs=$3

  echo "Compiling Planck Field engine ($out)..."

  if emcc planck.c \
    -DGIT_REV=\"$GIT_REV\" \
    $defs \
    -O3 \
    -s WASM=1 \
    -s MODULARIZE=1 \
    -s ALLOW_MEMORY_GROWTH=1 \
    -s EXPORT_NAME="'$export_name'" \
    -s EXPORTED_FUNCTIONS="[
      '_init_grid',
      '_free_grid',
      '_tick',
      '_render_frame',
      '_get_pixel_buffer_pointer',
      '_set_dissipation',
      '_set_thermal_limit',
      '_clear_grid',
      '_get_node_state',
      '_set_node_state',
      '_add_heat',
      '_set_spin',
      '_add_quanta',
      '_set_undo_enabled',
      '_set_seepage_mode',
      '_set_spray_mode',
      '_set_tension_mode',
      '_save_grid_snapshot',
      '_restore_grid_snapshot',
      '_get_snapshot_count',
      '_get_grid_pointer',
      '_get_engine_build',
      '_get_grid_width',
      '_get_grid_height',
      '_get_total_quanta',
      '_get_total_occupancy',
      '_get_total_heat',
      '_get_phase_alignment',
      '_get_yield',
      '_generate_vtk',
      '_free_vtk'
    ]" \
    -s EXPORTED_RUNTIME_METHODS="['ccall', 'cwrap', 'HEAPU8', 'wasmMemory', 'UTF8ToString']" \
    -o ../docs/public/wasm/wake/$out.js; then

    echo "✅ $out compiled successfully."
  else
    echo "❌ Error: $out compilation failed!"
    exit 1
  fi
}

build_engine planck createPlanck ""
build_engine planck-hex createPlanckHex "-DTOPOLOGY_HEX"

# RFC-049: True FCC (A-B-C) 12-port 3D substrate — separate module from
# the 2D engine (own export vocabulary: planck3_*). Flat + chunk/halo +
# ordered-chunk engines; mode-selectable at runtime via planck3_set_mode.
echo "Compiling Planck Field 3D engine (planck3)..."
if emcc planck3.c \
  -DGIT_REV=\"$GIT_REV\" \
  -O3 \
  -s WASM=1 \
  -s MODULARIZE=1 \
  -s ALLOW_MEMORY_GROWTH=1 \
  -s EXPORT_NAME="'createPlanck3'" \
  -s EXPORTED_FUNCTIONS="[
    '_planck3_init',
    '_planck3_init_dims',
    '_planck3_dim',
    '_planck3_chunk_size',
    '_planck3_set_mode',
    '_planck3_prepare',
    '_planck3_tick',
    '_planck3_collect',
    '_planck3_set_node',
    '_planck3_get_node',
    '_planck3_get_heat',
    '_planck3_state_pointer',
    '_planck3_node_count',
    '_planck3_dims',
    '_planck3_total_quanta',
    '_planck3_deadlocked',
    '_planck3_live_cells',
    '_planck3_spray_events',
    '_planck3_spray_quanta',
    '_planck3_reset_stats',
    '_planck3_load_pointer',
    '_planck3_load_commit',
    '_planck3_rg_pointer',
    '_planck3_rg_refresh',
    '_planck3_rg_hmin',
    '_planck3_rg_hmax',
    '_planck3_mean_heat',
    '_planck3_set_dissipation',
    '_planck3_set_thermal_limit',
    '_planck3_set_sync',
    '_planck3_save',
    '_planck3_restore'
  ]" \
  -s EXPORTED_RUNTIME_METHODS="['ccall', 'cwrap', 'HEAPU8', 'wasmMemory']" \
  -o ../docs/public/wasm/loom/planck3.js; then
  echo "✅ planck3 compiled successfully."
else
  echo "❌ Error: planck3 compilation failed!"
  exit 1
fi

# Yarkovsky's Ember — meso3i integer-occupancy multichannel engine
# (True-FCC D3Q19, transit friction + carrier-gated radiation). RG8 pack
# buffer inside the wasm heap feeds texSubImage3D exactly like planck3.
echo "Compiling meso3i friction engine (ember)..."
if emcc meso3i.c \
  -DGIT_REV=\"$GIT_REV\" \
  -O3 \
  -s WASM=1 \
  -s MODULARIZE=1 \
  -s ALLOW_MEMORY_GROWTH=1 \
  -s EXPORT_NAME="'createEmber'" \
  -s EXPORTED_FUNCTIONS="[
    '_meso3i_init',
    '_meso3i_clear',
    '_meso3i_tick',
    '_meso3i_get',
    '_meso3i_set',
    '_meso3i_collmode',
    '_meso3i_friction',
    '_meso3i_fricp',
    '_meso3i_friccurve',
    '_meso3i_reflect',
    '_meso3i_fricmode',
    '_meso3i_dim',
    '_meso3i_nch',
    '_meso3i_cvc',
    '_meso3i_rg_pointer',
    '_meso3i_rg_refresh',
    '_meso3i_rest_mass',
    '_meso3i_mov_mass',
    '_meso3i_cm',
    '_meso3i_drain_edge',
    '_meso3i_save',
    '_meso3i_restore',
    '_meso3i_phot',
    '_meso3i_erate',
    '_meso3i_pair',
    '_meso3i_lat',
    '_meso3i_drest',
    '_meso3i_recomb',
    '_meso3i_annih',
    '_meso3i_friclum',
    '_meso3i_linkcap',
    '_meso3i_iecost',
    '_meso3i_phset',
    '_meso3i_phset_nu',
    '_meso3i_phget_nu',
    '_meso3i_phenergy',
    '_meso3i_phth',
    '_meso3i_nushift',
    '_meso3i_ptget',
    '_meso3i_iptbar',
    '_meso3i_fusemin',
    '_meso3i_fusecad',
    '_meso3i_recomb',
    '_meso3i_annih',
    '_meso3i_friclum',
    '_meso3i_linkcap',
    '_meso3i_iecost',
    '_meso3i_phget',
    '_meso3i_pset',
    '_meso3i_pget',
    '_meso3i_eget',
    '_meso3i_eset',
    '_meso3i_dwell',
    '_meso3i_edge',
    '_meso3i_qmode',
    '_meso3i_qdir',
    '_meso3i_bias',
    '_meso3i_condense',
    '_meso3i_gate',
    '_meso3i_field',
    '_meso3i_qcap',
    '_meso3i_qget',
    '_meso3i_recoil',
    '_meso3i_qset',
    '_meso3i_totals',
    '_meso3i_drest',
    '_meso3i_rget',
    '_meso3i_rset',
    '_meso3i_ev',
    '_meso3i_ev_reset',
    '_meso3i_scatter',
    '_meso3i_iepush',
    '_meso3i_lens',
    '_meso3i_randmode',
    '_meso3i_nuscat',
    '_meso3i_photdecay',
    '_meso3i_nuup',
    '_meso3i_qget',
    '_meso3i_recoil',
    '_malloc',
    '_free'
  ]" \
  -s EXPORTED_RUNTIME_METHODS="['ccall', 'cwrap', 'HEAPU8', 'wasmMemory']" \
  -o ../docs/public/wasm/ember/meso3i.js; then
  echo "✅ meso3i (ember) compiled successfully."
else
  echo "❌ Error: meso3i compilation failed!"
  exit 1
fi

# --- meso_core: stripped production kernel (RFC) ---
if emcc meso_core.c   -DGIT_REV=\"$GIT_REV\"   -O3   -s WASM=1   -s MODULARIZE=1   -s ALLOW_MEMORY_GROWTH=1   -s EXPORT_NAME="'createEmberCore'"   -s EXPORTED_FUNCTIONS="[
    '_meso3i_init',
    '_meso3i_seed',
    '_meso3i_tick',
    '_meso3i_get',
    '_meso3i_set',
    '_meso3i_collmode',
    '_meso3i_friction',
    '_meso3i_fricp',
    '_meso3i_reflect',
    '_meso3i_fricmode',
    '_meso3i_dim',
    '_meso3i_nch',
    '_meso3i_rg_refresh',
    '_meso3i_rest_mass',
    '_meso3i_mov_mass',
    '_meso3i_drain_edge',
    '_meso3i_phot',
    '_meso3i_erate',
    '_meso3i_pair',
    '_meso3i_lat',
    '_meso3i_phset',
    '_meso3i_phget',
    '_meso3i_rget',
    '_meso3i_eget',
    '_meso3i_eset',
    '_meso3i_ptget',
    '_meso3i_ev',
    '_meso3i_ev_reset',
    '_meso3i_drest',
    '_meso3i_dwell',
    '_meso3i_fusemin',
    '_meso3i_fusecad',
    '_meso3i_recomb',
    '_meso3i_annih',
    '_meso3i_friclum',
    '_meso3i_linkcap',
    '_meso3i_iecost',
    '_meso3i_scatter',
    '_meso3i_iepush',
    '_meso3i_lens',
    '_meso3i_randmode',
    '_meso3i_iptbar',
    '_malloc',
    '_free'
  ]"   -o ../docs/public/wasm/ember/meso_core.js; then
    echo "✅ meso_core compiled successfully."
else
    echo "❌ Error: meso_core compilation failed!"
fi


# --- meso_perf: active-site-optimized kernel, identical physics to meso3i ---
# ~44 script/meso harnesses load wasm/ember/meso_perf.js directly. The export
# list is derived from the meso3i_* functions actually defined in
# meso_perf.c (a strict subset of meso3i's surface) so the list can never
# drift out of sync with the source.
echo "Compiling meso_perf optimized kernel (ember)..."
MESO_PERF_EXPORTS=$(grep -oE '^[A-Za-z_][A-Za-z0-9_ ]*meso3i_[a-z_0-9]+ *\(' meso_perf.c \
  | grep -oE 'meso3i_[a-z_0-9]+' | sort -u | sed "s/^/    '_/; s/$/',/")
if emcc meso_perf.c   -DGIT_REV=\"$GIT_REV\"   -O3   -s WASM=1   -s MODULARIZE=1   -s ALLOW_MEMORY_GROWTH=1   -s EXPORT_NAME="'createEmberPerf'"   -s EXPORTED_FUNCTIONS="[
${MESO_PERF_EXPORTS}
    '_malloc',
    '_free'
  ]"   -s EXPORTED_RUNTIME_METHODS="['ccall', 'cwrap', 'HEAPU8', 'wasmMemory']"   -o ../docs/public/wasm/ember/meso_perf.js; then
  echo "✅ meso_perf compiled successfully."
else
  echo "❌ Error: meso_perf compilation failed!"
  exit 1
fi


# --- qi3: transactional substrate ("QI realized") ---
if emcc qi3.c   -DGIT_REV=\"$GIT_REV\"   -O3   -s WASM=1   -s MODULARIZE=1   -s ALLOW_MEMORY_GROWTH=1   -s EXPORT_NAME="'createQi3'"   -s EXPORTED_FUNCTIONS="[
    '_qi3_init',
    '_qi3_channel_count',
    '_qi3_tick',
    '_qi3_mass_set',
    '_qi3_mass_get',
    '_qi3_charge_set',
    '_qi3_charge_get',
    '_qi3_heat_get',
    '_qi3_level_set',
    '_qi3_level_get',
    '_qi3_winding_set',
    '_qi3_winding_get',
    '_qi3_session_state',
    '_qi3_session_strength',
    '_qi3_confirm_get',
    '_qi3_gap_mode',
    '_qi3_gap_scale',
    '_qi3_phase_mode',
    '_qi3_unwind_shift',
    '_qi3_cycle_shift',
    '_qi3_temp_shift',
    '_qi3_fusion_wall',
    '_qi3_bond_dist',
    '_qi3_ack_get',
    '_qi3_event',
    '_qi3_deposit_edge',
    '_qi3_win_edge',
    '_qi3_held_get',
    '_qi3_held_phase',
    '_qi3_loopphase_get',
    '_malloc',
    '_free'
  ]"   -s EXPORTED_RUNTIME_METHODS="['ccall', 'cwrap', 'HEAPU8', 'wasmMemory']"   -o ../docs/public/wasm/ember/qi3.js; then
  echo "✅ qi3 (ember) compiled successfully."
else
  echo "❌ Error: qi3 compilation failed!"
  exit 1
fi

# --- moore26: 0.1fm/node engine (26-neighbor Moore stencil, AoS) ---
# The qi3 physics cycle migrated to a macroscopic knot scale. OpenMP
# pragmas are inert under emscripten (-Wno-unknown-pragmas) — wasm runs
# single-threaded; the vacuum-skip ledger carries the perf win there.
# Provenance is per-engine: stamp the last commit touching moore26.c,
# not planck.c — a planck.c rev on a moore26 build mislabels physics.
M26_REV=$(git log -1 --format=%h -- moore26.c 2>/dev/null || echo "$GIT_REV")
if emcc moore26.c \
  -DGIT_REV=\"$M26_REV\" \
  -O3 -Wno-unknown-pragmas \
  -s WASM=1 \
  -s WASM_BIGINT=1 \
  -s MODULARIZE=1 \
  -s ALLOW_MEMORY_GROWTH=1 \
  -s EXPORT_NAME="'createMoore26'" \
  -s EXPORTED_FUNCTIONS="[
    '_moore26_init',
    '_moore26_grid_ready',
    '_moore26_tick',
    '_moore26_winding_get',
    '_moore26_winding_set',
    '_moore26_packet_get',
    '_moore26_packet_total',
    '_moore26_incip_total',
    '_moore26_packet_set',
    '_moore26_packet_nu_set',
    '_moore26_packet_nu_get',
    '_moore26_incipient_get',
    '_moore26_incipient_set',
    '_moore26_incipient_nu_set',
    '_moore26_incipop_get',
    '_moore26_incipient_nu_get',
    '_moore26_geo_gap',
    '_moore26_localdensity_get',
    '_moore26_packet_born_get',
    '_moore26_packet_par_set',
    '_moore26_mass_get',
    '_moore26_well_get',
    '_moore26_mass_set',
    '_moore26_massflight_get',
    '_moore26_massflight_set',
    '_moore26_heat_get',
    '_moore26_phase_get',
    '_moore26_phase_set',
    '_moore26_charge_get',
    '_moore26_charge_set',
    '_moore26_cvc',
    '_moore26_rg_pointer',
    '_moore26_rg_refresh',
    '_moore26_rg2_pointer',
    '_moore26_rg2_refresh',
    '_moore26_clear',
    '_moore26_save',
    '_moore26_restore',
    '_moore26_sum',
    '_moore26_cm',
    '_moore26_events',
    '_moore26_journal_tick','_moore26_journal_kind','_moore26_journal_src','_moore26_journal_dst','_moore26_journal_amt','_moore26_journal_pos',
    '_moore26_state_pointer',
    '_moore26_node_size',
    '_moore26_node_off',
    '_moore26_channel_count',
    '_moore26_fusion_wall_set',
    '_moore26_commit_min_set',
    '_moore26_energy_mass_set',
    '_moore26_ground_floor_set',
    '_moore26_confirm_cap_set',
    '_moore26_recoil_law_set',
    '_moore26_wear_decay_set',
    '_moore26_localtime_get',
    '_moore26_bondtick_get',
    '_moore26_workage_get',
    '_moore26_catch_gate_set',
    '_moore26_capgate_set',
    '_moore26_fuse_gamma_set',
    '_moore26_recon_set',
    '_moore26_swap_set',
    '_moore26_mutfric_set',
    '_moore26_batheq_set',
    '_moore26_pairof_get',
    '_moore26_reconrad_set',
    '_moore26_unbound_set',
    '_moore26_rest_decay_set',
    '_moore26_polrad_set',
    '_moore26_axial_catch_set',
    '_moore26_incip_ttl_set',
    '_moore26_qseed_set',
    '_moore26_mode_ledger_set',
    '_moore26_rung_shift_set',
    '_moore26_attract_set',
    '_moore26_lens_set',
    '_moore26_core_set',
    '_moore26_welltune_set',
    '_moore26_wellmode_set',
    '_moore26_wellpush_set',
    '_moore26_elec_get',
    '_moore26_elec_set',
    '_moore26_elec_tune_set',
    '_moore26_elecpush_set',
    '_moore26_dir_bias_set',
    '_moore26_deflect_align_set',
    '_moore26_reflect_set',
    '_moore26_arm_burst_set',
    '_moore26_stall_load_set',
    '_moore26_carve_load_set',
    '_moore26_cap_same_set',
    '_moore26_cap_base_set',
    '_moore26_cap_shift_set',
    '_moore26_worn_gate_set',
    '_moore26_sat_set',
    '_moore26_charge_shed_set',
    '_moore26_tension_set',
    '_moore26_string_set',
    '_moore26_slack_set',
    '_moore26_dd_shift_set',
    '_moore26_bend_shift_set',
    '_moore26_rad_shift_set',
    '_moore26_phase_gate_set',
    '_moore26_phase_sync_set',
    '_moore26_phase_adv_set',
    '_moore26_offer_torque_set',
    '_moore26_merge_gate_set',
    '_moore26_merge_min_set',
    '_moore26_frame_gate_set',
    '_moore26_packet_frame_get',
    '_moore26_packet_frame_set',
    '_moore26_incip_frame_get',
    '_moore26_vac_floor_set',
    '_moore26_vac_rate_set',
    '_moore26_vac_spec_set',
    '_moore26_heat_set',
    '_moore26_work_cap_set',
    '_moore26_bond_age_set',
    '_moore26_align_gate_set',
    '_moore26_par_gate_set',
    '_moore26_mass_cap_set',
    '_moore26_momentum_set',
    '_moore26_launch_mode_set',
    '_moore26_momentum_at_set',
    '_moore26_momentum_at_get',
    '_moore26_gitrev',
    '_moore26_vol_share_set',
    '_moore26_vol_route_set',
    '_moore26_bond_share_set',
    '_moore26_wrap_set',
    '_moore26_charge_kick_set',
    '_moore26_charge_range_set',
    '_moore26_charge_flow_set',
    '_moore26_transpar_set',
    '_moore26_transgate_set',
    '_moore26_charge_heat_set',
    '_moore26_heat_pump_set',
    '_moore26_pump_carnot_set',
    '_moore26_heat_flow_set',
    '_moore26_mag_kick_set',
    '_moore26_mag_range_set',
    '_moore26_mag_ind_set',
    '_moore26_ind_load_set',
    '_moore26_vac_pol_set',
    '_moore26_vac_wave_set',
    '_moore26_vac_flight_set',
    '_moore26_embath_set',
    '_moore26_pol_prop_set',
    '_moore26_wall_press_set',
    '_moore26_pack_press_set',
    '_moore26_wall_stall_set',
    '_moore26_creep_yield_set',
    '_moore26_creep_get',
    '_moore26_field_react_set',
    '_moore26_wave_press_set',
    '_moore26_diode_set',
    '_moore26_flux_get',
    '_moore26_flux_set',
    '_moore26_fluxp_get','_moore26_fluxv_get',
    '_moore26_fluxv_set',
    '_moore26_skeleton_shift_set',
    '_moore26_chain_share_set',
    '_moore26_spec_mem_set',
    '_moore26_bound_cond_set',
    '_moore26_res_emit_set',
    '_moore26_par_flip_set',
    '_moore26_rail_sigma_set',
    '_moore26_par_asym_set',
    '_moore26_bondpar_set','_moore26_bondpar_get',
    '_moore26_catch_recoil_set',
    '_moore26_desc_set','_moore26_desc_get',
    '_moore26_desc_apply_frame','_moore26_odd_frame_get',
    '_moore26_odd_frame_set','_moore26_spin_couple_set',
    '_moore26_desc_size','_moore26_desc_force_set',
    '_moore26_desc_decoh_set',
    '_moore26_wave_guide_set','_moore26_wave_H_get',
    '_moore26_wave_rem_get','_moore26_wave_rem_at','_moore26_wave_kick_funded',
    '_moore26_maxwell_set',
    '_moore26_maxwell_E_get','_moore26_maxwell_E_set',
    '_moore26_maxwell_B_get','_moore26_maxwell_B_set',
    '_moore26_maxwell_J_add','_moore26_maxwell_dress_charge',
    '_moore26_maxwell_H_get','_moore26_maxwell_div_err_get',
    '_moore26_maxwell_div_at','_moore26_ledger_get',
    '_moore26_ledger_part',
    '_moore26_rail_gate_set',
    '_moore26_evap_shift_set',
    '_moore26_confine_set',
    '_moore26_confinevol_set',
    '_moore26_visc_set',
    '_moore26_chargecore_set',
    '_moore26_proptime_set',
    '_moore26_breakkick_set',
    '_moore26_parcore_set',
    '_moore26_dielectric_set',
    '_moore26_nusplit_set',
    '_moore26_tubetoll_set',
    '_moore26_wearsplit_set',
    '_moore26_grav_rad_set',
    '_moore26_absorb_set',
    '_moore26_chargeflight_get',
    '_moore26_chargeflight_set',
    '_moore26_openbox_set',
    '_moore26_export_get',
    '_malloc',
    '_free'
  ]" \
  -s EXPORTED_RUNTIME_METHODS="['ccall', 'cwrap', 'HEAPU8', 'wasmMemory']" \
  -o ../docs/public/wasm/cascade/moore26.js; then
  echo "✅ moore26 (ember) compiled successfully."
else
  echo "❌ Error: moore26 compilation failed!"
  exit 1
fi

# --- moore26-mt: the same engine, multithreaded ---
# The _Pragma("omp parallel for") on PROC_NODES are inert single-threaded;
# here they actually link libomp -> ~4-5x tick speedup on 8-thread pool.
# REQUIRES emsdk >= 4.x (native wasm libomp; 3.1.61 lacks the __kmpc_*
# runtime). Needs SharedArrayBuffer at runtime -> COOP+COEP headers
# (vite dev sends them; static hosts get them via coi-serviceworker.js).
# FIXED INITIAL_MEMORY=2GB — ALLOW_MEMORY_GROWTH breaks pthreads:
# each growth detaches the SharedArrayBuffer view on every worker and
# the pool errors silently (the 'worker sent an error' spam). Fixed
# memory keeps the buffer stable. INCOMING_MODULE_JS_API whitelists
# mainScriptUrlOrBlob so the loader can hand workers the real script
# URL (document.currentScript is null for async-loaded glue).
# Skipped cleanly on older emsdk so build.sh stays usable everywhere.
if emcc --version 2>/dev/null | grep -qE ' ([4-9]|[0-9]{2,})\.'; then
  if emcc moore26.c \
    -DGIT_REV=\"$M26_REV\" \
    -O3 -fopenmp -msimd128 -mbulk-memory -pthread -Wno-unknown-pragmas \
    -s WASM=1 \
    -s WASM_BIGINT=1 \
    -s MODULARIZE=1 \
    -s INITIAL_MEMORY=2147483648 \
    -s PTHREAD_POOL_SIZE=4 \
    -sINCOMING_MODULE_JS_API=mainScriptUrlOrBlob,locateFile,onRuntimeInitialized \
    -s EXPORT_NAME="'createMoore26MT'" \
    -s EXPORTED_FUNCTIONS="[
      '_moore26_init',
    '_moore26_grid_ready',
      '_moore26_tick',
      '_moore26_winding_get',
      '_moore26_winding_set',
      '_moore26_packet_get',
      '_moore26_packet_total',
      '_moore26_incip_total',
      '_moore26_packet_set',
      '_moore26_packet_nu_set',
      '_moore26_packet_nu_get',
      '_moore26_incipient_get',
      '_moore26_incipop_get',
      '_moore26_incipient_nu_get',
    '_moore26_geo_gap',
      '_moore26_packet_born_get',
    '_moore26_incipient_set',
    '_moore26_incipient_nu_set',
    '_moore26_localdensity_get',
    '_moore26_packet_par_set',
      '_moore26_mass_get',
    '_moore26_well_get',
      '_moore26_mass_set',
      '_moore26_massflight_get',
      '_moore26_massflight_set',
      '_moore26_heat_get',
      '_moore26_phase_get',
      '_moore26_phase_set',
      '_moore26_charge_get',
    '_moore26_charge_set',
      '_moore26_cvc',
      '_moore26_rg_pointer',
      '_moore26_rg_refresh',
      '_moore26_rg2_pointer',
      '_moore26_rg2_refresh',
      '_moore26_clear',
      '_moore26_save',
      '_moore26_restore',
      '_moore26_sum',
      '_moore26_cm',
      '_moore26_events',
      '_moore26_journal_tick','_moore26_journal_kind','_moore26_journal_src','_moore26_journal_dst','_moore26_journal_amt','_moore26_journal_pos',
      '_moore26_state_pointer',
      '_moore26_node_size',
      '_moore26_node_off',
      '_moore26_channel_count',
    '_moore26_fusion_wall_set',
    '_moore26_commit_min_set',
    '_moore26_energy_mass_set',
    '_moore26_ground_floor_set',
    '_moore26_confirm_cap_set',
    '_moore26_recoil_law_set',
    '_moore26_wear_decay_set',
    '_moore26_localtime_get',
    '_moore26_bondtick_get',
    '_moore26_workage_get',
    '_moore26_axial_catch_set',
    '_moore26_catch_gate_set',
    '_moore26_capgate_set',
    '_moore26_fuse_gamma_set',
    '_moore26_recon_set',
    '_moore26_swap_set',
    '_moore26_mutfric_set',
    '_moore26_batheq_set',
    '_moore26_pairof_get',
    '_moore26_reconrad_set',
    '_moore26_unbound_set',
    '_moore26_rest_decay_set',
    '_moore26_polrad_set',
    '_moore26_incip_ttl_set',
    '_moore26_qseed_set',
    '_moore26_mode_ledger_set',
    '_moore26_rung_shift_set',
    '_moore26_attract_set',
    '_moore26_lens_set',
    '_moore26_core_set',
    '_moore26_welltune_set',
    '_moore26_wellmode_set',
    '_moore26_wellpush_set',
    '_moore26_elec_get',
    '_moore26_elec_set',
    '_moore26_elec_tune_set',
    '_moore26_elecpush_set',
    '_moore26_dir_bias_set',
    '_moore26_deflect_align_set',
    '_moore26_reflect_set',
    '_moore26_arm_burst_set',
    '_moore26_stall_load_set',
    '_moore26_carve_load_set',
    '_moore26_cap_same_set',
    '_moore26_cap_base_set',
    '_moore26_cap_shift_set',
    '_moore26_worn_gate_set',
    '_moore26_sat_set',
    '_moore26_charge_shed_set',
    '_moore26_tension_set',
    '_moore26_string_set',
    '_moore26_slack_set',
    '_moore26_dd_shift_set',
    '_moore26_bend_shift_set',
    '_moore26_rad_shift_set',
    '_moore26_phase_gate_set',
    '_moore26_phase_sync_set',
    '_moore26_phase_adv_set',
    '_moore26_offer_torque_set',
    '_moore26_merge_gate_set',
    '_moore26_merge_min_set',
    '_moore26_frame_gate_set',
    '_moore26_packet_frame_get',
    '_moore26_packet_frame_set',
    '_moore26_incip_frame_get',
    '_moore26_vac_floor_set',
    '_moore26_vac_rate_set',
    '_moore26_vac_spec_set',
    '_moore26_heat_set',
    '_moore26_work_cap_set',
    '_moore26_bond_age_set',
    '_moore26_align_gate_set',
    '_moore26_par_gate_set',
    '_moore26_mass_cap_set',
    '_moore26_momentum_set',
    '_moore26_launch_mode_set',
    '_moore26_momentum_at_set',
    '_moore26_momentum_at_get',
    '_moore26_gitrev',
    '_moore26_vol_share_set',
    '_moore26_vol_route_set',
    '_moore26_bond_share_set',
    '_moore26_wrap_set',
    '_moore26_charge_kick_set',
    '_moore26_charge_range_set',
    '_moore26_charge_flow_set',
    '_moore26_transpar_set',
    '_moore26_transgate_set',
    '_moore26_charge_heat_set',
    '_moore26_heat_pump_set',
    '_moore26_pump_carnot_set',
    '_moore26_heat_flow_set',
    '_moore26_mag_kick_set',
    '_moore26_mag_range_set',
    '_moore26_mag_ind_set',
    '_moore26_ind_load_set',
    '_moore26_vac_pol_set',
    '_moore26_vac_wave_set',
    '_moore26_vac_flight_set',
    '_moore26_embath_set',
    '_moore26_pol_prop_set',
    '_moore26_wall_press_set',
    '_moore26_pack_press_set',
    '_moore26_wall_stall_set',
    '_moore26_creep_yield_set',
    '_moore26_creep_get',
    '_moore26_field_react_set',
    '_moore26_wave_press_set',
    '_moore26_diode_set',
    '_moore26_flux_get',
    '_moore26_flux_set',
    '_moore26_fluxp_get','_moore26_fluxv_get',
    '_moore26_fluxv_set',
    '_moore26_skeleton_shift_set',
    '_moore26_chain_share_set',
    '_moore26_spec_mem_set',
    '_moore26_bound_cond_set',
    '_moore26_res_emit_set',
    '_moore26_par_flip_set',
    '_moore26_rail_sigma_set',
    '_moore26_par_asym_set',
    '_moore26_bondpar_set','_moore26_bondpar_get',
    '_moore26_catch_recoil_set',
    '_moore26_desc_set','_moore26_desc_get',
    '_moore26_desc_apply_frame','_moore26_odd_frame_get',
    '_moore26_odd_frame_set','_moore26_spin_couple_set',
    '_moore26_desc_size','_moore26_desc_force_set',
    '_moore26_desc_decoh_set',
    '_moore26_wave_guide_set','_moore26_wave_H_get',
    '_moore26_wave_rem_get','_moore26_wave_rem_at','_moore26_wave_kick_funded',
    '_moore26_maxwell_set',
    '_moore26_maxwell_E_get','_moore26_maxwell_E_set',
    '_moore26_maxwell_B_get','_moore26_maxwell_B_set',
    '_moore26_maxwell_J_add','_moore26_maxwell_dress_charge',
    '_moore26_maxwell_H_get','_moore26_maxwell_div_err_get',
    '_moore26_maxwell_div_at','_moore26_ledger_get',
    '_moore26_ledger_part',
    '_moore26_rail_gate_set',
    '_moore26_evap_shift_set',
    '_moore26_confine_set',
    '_moore26_confinevol_set',
    '_moore26_visc_set',
    '_moore26_chargecore_set',
    '_moore26_proptime_set',
    '_moore26_breakkick_set',
    '_moore26_parcore_set',
    '_moore26_dielectric_set',
    '_moore26_nusplit_set',
    '_moore26_tubetoll_set',
    '_moore26_wearsplit_set',
    '_moore26_grav_rad_set',
    '_moore26_absorb_set',
    '_moore26_chargeflight_get',
    '_moore26_chargeflight_set',
    '_moore26_openbox_set',
    '_moore26_export_get',
      '_malloc',
      '_free'
    ]" \
    -s EXPORTED_RUNTIME_METHODS="['ccall', 'cwrap', 'HEAPU8', 'wasmMemory']" \
    -o ../docs/public/wasm/cascade/moore26-mt.js; then
    echo "✅ moore26-mt (8-thread OpenMP) compiled successfully."
  else
    echo "⚠️ moore26-mt skipped (compile failed) — single-threaded build still available."
  fi
else
  echo "⚠️ moore26-mt skipped (emsdk < 4.x lacks wasm libomp)."
fi

# --- link3: network-ontology engine (links, sessions, nu spectrum) ---
if emcc link3.c \
  -DGIT_REV=\"$GIT_REV\" \
  -O3 \
  -s WASM=1 \
  -s MODULARIZE=1 \
  -s ALLOW_MEMORY_GROWTH=1 \
  -s EXPORT_NAME="'createLink3'" \
  -s EXPORTED_FUNCTIONS="[
    '_link3_init',
    '_link3_seed',
    '_link3_tick',
    '_link3_get',
    '_link3_set',
    '_link3_phset',
    '_link3_phget',
    '_link3_phnu',
    '_link3_upget',
    '_link3_load',
    '_link3_sess',
    '_link3_sst',
    '_link3_bond',
    '_link3_snu',
    '_link3_snu_set',
    '_link3_rset',
    '_link3_drest',
    '_link3_eget',
    '_link3_eset',
    '_link3_qget',
    '_link3_rest',
    '_link3_nch',
    '_link3_dim',
    '_link3_rest_mass',
    '_link3_mov_mass',
    '_link3_ev',
    '_link3_ev_reset',
    '_link3_friction',
    '_link3_emit',
    '_link3_phot',
    '_link3_phspread',
    '_link3_dwell',
    '_link3_recoil',
    '_link3_comove',
    '_link3_iqmode',
    '_link3_iqcap',
    '_link3_iqdwell',
    '_link3_drain_edge',
    '_link3_photdecay',
    '_link3_fusion',
    '_link3_annih',
    '_link3_egate',
    '_link3_iecost',
    '_link3_ieburst',
    '_link3_grav',
    '_malloc',
    '_free'
  ]" \
  -s EXPORTED_RUNTIME_METHODS="['ccall', 'cwrap', 'HEAPU8', 'wasmMemory']" \
  -o ../docs/public/wasm/ember/link3.js; then
  echo "✅ link3 (ember) compiled successfully."
else
  echo "❌ Error: link3 compilation failed!"
  exit 1
fi

# --- link3_perf: optimized iteration (strided odd-skip) ---
if emcc link3_perf.c   -DGIT_REV=\"$GIT_REV\"   -O3   -s WASM=1   -s MODULARIZE=1   -s ALLOW_MEMORY_GROWTH=1   -s EXPORT_NAME="'createLink3P'"   -s EXPORTED_FUNCTIONS="[
    '_link3p_init',
    '_link3p_seed',
    '_link3p_tick',
    '_link3p_get',
    '_link3p_set',
    '_link3p_phset',
    '_link3p_phget',
    '_link3p_phnu',
    '_link3p_upget',
    '_link3p_load',
    '_link3p_sess',
    '_link3p_sst',
    '_link3p_bond',
    '_link3p_snu',
    '_link3p_snu_set',
    '_link3p_rset',
    '_link3p_drest',
    '_link3p_eget',
    '_link3p_eset',
    '_link3p_qget',
    '_link3p_rest',
    '_link3p_nch',
    '_link3p_dim',
    '_link3p_rest_mass',
    '_link3p_mov_mass',
    '_link3p_ev',
    '_link3p_ev_reset',
    '_link3p_friction',
    '_link3p_emit',
    '_link3p_phot',
    '_link3p_phspread',
    '_link3p_dwell',
    '_link3p_recoil',
    '_link3p_comove',
    '_link3p_iqmode',
    '_link3p_iqcap',
    '_link3p_iqdwell',
    '_link3p_drain_edge',
    '_link3p_photdecay',
    '_link3p_fusion',
    '_link3p_annih',
    '_link3p_egate',
    '_link3p_iecost',
    '_link3p_ieburst',
    '_link3p_grav',
    '_malloc',
    '_free'
  ]"   -o ../docs/public/wasm/ember/link3_perf.js; then
    echo "link3_perf compiled successfully."
else
    echo "Error: link3_perf compilation failed!"
fi

# --- bravais: Engine v2 — the sealed O_h^D lattice ---
# Clean-room kernel (not a moore26 fork): uint8_t frame in 2O x C2 with
# 96x96 BVCAY/BVINV, link-resident PE cuts, parityU walls, exact-integer
# thermo core, link-local heat-funded demon, and a sparse bondTab with
# u6(g_c) wing transport.  Scalar-only API (walker_get fields, ledger_get,
# stat_get) so wasm32 never sees the struct layout.
BRAVAIS_REV=$(git log -1 --format=%h -- bravais.c 2>/dev/null || echo "$GIT_REV")
if emcc bravais.c   -DGIT_REV=\"$BRAVAIS_REV\"   -O3   -s WASM=1   -s MODULARIZE=1   -s ALLOW_MEMORY_GROWTH=1   -s EXPORT_NAME="'createBravais'"   -s EXPORTED_FUNCTIONS="[
    '_bravais_init',
    '_bravais_tick',
    '_bravais_wall',
    '_bravais_setwall',
    '_bravais_exch_mode',
    '_bravais_swap_mode',
    '_bravais_last_bsm',
    '_bravais_bsm_get',
    '_bravais_bond_get',
    '_bravais_bond_product',
    '_bravais_wset',
    '_bravais_cut',
    '_bravais_seed_walker',
    '_bravais_heat_range',
    '_bravais_setheat',
    '_bravais_siteheat',
    '_bravais_setmass',
    '_bravais_sitemass',
    '_bravais_convert',
    '_bravais_decay',
    '_bravais_Eab',
    '_bravais_chsh',
    '_bravais_chsh4',
    '_bravais_census',
    '_bravais_nwk',
    '_bravais_walker_get',
    '_bravais_bmul',
    '_bravais_bvg',
    '_bravais_ledger_get',
    '_bravais_stat_get',
    '_bravais_gauge_mode',
    '_bravais_gauge_mu',
    '_bravais_link_flip',
    '_bravais_link_rotate',
    '_bravais_link_get',
    '_bravais_link_visons',
    '_bravais_visons',
    '_bravais_EL',
    '_bravais_bond_psi',
    '_bravais_gitrev',
    '_malloc',
    '_free'
  ]"   -s EXPORTED_RUNTIME_METHODS="['ccall', 'cwrap', 'HEAPU8', 'wasmMemory', 'UTF8ToString']"   -o ../docs/public/wasm/belt/bravais.js; then
    echo "bravais (Engine v2) compiled successfully."
else
    echo "Error: bravais compilation failed!"
    exit 1
fi

# --- bravais3: Engine v3 — unified simple-cubic bipartite kernel ---
# M1: 36B NodeState (int16 A2 Dirac bispinor + Z2 link gauge + thermo
# registers), zero-multiply face-hop wave tick, canonical 3-bit defect
# store, square-plaquette visons, int64 wave_heat seal partition.
BRAVAIS3_REV=$(git log -1 --format=%h -- bravais3.c 2>/dev/null || echo "$GIT_REV")
if emcc bravais3.c desc_clean.c   -DGIT_REV=\"$BRAVAIS3_REV\"   -O3   -s WASM=1   -s MODULARIZE=1   -s ALLOW_MEMORY_GROWTH=1   -s EXPORT_NAME="'createBravais3'"   -s EXPORTED_FUNCTIONS="[
    '_bravais3_init',
    '_bravais3_tick',
    '_bravais3_setmu',
    '_bravais3_wave_axis',
    '_bravais3_psi_set',
    '_bravais3_psi_get',
    '_bravais3_clear_psi',
    '_bravais3_seal_reset',
    '_bravais3_wave_E',
    '_bravais3_wave_heat',
    '_bravais3_wave_mints',
    '_bravais3_wave_minde',
    '_bravais3_coh_get',
    '_bravais3_cf',
    '_bravais3_sf',
    '_bravais3_localtime_get',
    '_bravais3_localtime_total',
    '_bravais3_link_get',
    '_bravais3_link_get_dir',
    '_bravais3_link_flip',
    '_bravais3_link_visons',
    '_bravais3_link_rotate',
    '_bravais3_visons',
    '_bravais3_coboundary',
    '_bravais3_setheat',
    '_bravais3_siteheat',
    '_bravais3_setmass',
    '_bravais3_sitemass',
    '_bravais3_setwall',
    '_bravais3_wall',
    '_bravais3_cut',
    '_bravais3_heat_range',
    '_bravais3_node_off',
    '_bravais3_node_size',
    '_bravais3_EL',
    '_bravais3_bmul',
    '_bravais3_bvg',
    '_bravais3_rand',
    '_bravais3_seed_walker',
    '_bravais3_wset',
    '_bravais3_walker_get',
    '_bravais3_walkers',
    '_bravais3_nwk',
    '_bravais3_decay',
    '_bravais3_convert',
    '_bravais3_gauge_mode',
    '_bravais3_gauge_mu',
    '_bravais3_couple_mode',
    '_bravais3_couple_atten',
    '_bravais3_couple_emit',
    '_bravais3_couple_get',
    '_bravais3_exch_mode',
    '_bravais3_swap_mode',
    '_bravais3_bond_get',
    '_bravais3_bond_product',
    '_bravais3_bond_psi',
    '_bravais3_bsm_get',
    '_bravais3_last_bsm',
    '_bravais3_chsh',
    '_bravais3_Eab',
    '_bravais3_ledger',
    '_bravais3_ledger_get',
    '_bravais3_stats',
    '_bravais3_stat_get',
    '_bravais3_census',
    '_bravais3_desc_mode',
    '_bravais3_desc_decoh',
    '_bravais3_desc_mint',
    '_bravais3_desc_pair',
    '_bravais3_desc_norm2',
    '_bravais3_desc_contract',
    '_bravais3_desc_corr',
    '_bravais3_desc_eab',
    '_bravais3_desc_ev87',
    '_bravais3_desc_last_bsm',
    '_bravais3_desc_bsm',
    '_bravais3_desc_ry2',
    '_bravais3_desc_kick',
    '_bravais3_desc_kicks',
    '_bravais3_gitrev',
    '_malloc',
    '_free'
  ]"   -s EXPORTED_RUNTIME_METHODS="['ccall', 'cwrap', 'HEAPU8', 'wasmMemory', 'UTF8ToString']"   -o ../docs/public/wasm/belt/bravais3.js; then
    echo "bravais3 (Engine v3) compiled successfully."
else
    echo "Error: bravais3 compilation failed!"
    exit 1
fi

# --- weyl: Engine v4 — relativistic chiral bispinor + U(1) holonomy ---
# M1-M3: 200B NodeState (Q1.20 int32 bispinor [8] + int64 U(1) link A[3]
# + int32 E[3]/J[3] + waveRem bank + uint64 localTime + species-1 psi1[8]
# + rhoDamp/jRem/rhoRem0/rhoExt Gauss bookkeeping), Strang-split Dirac
# with Peierls link phases, temporal-gauge Maxwell 2-substep (compact
# Wilson B_sin option), exact H_EM ledger, C(psi) charge-conjugation
# involution, J_Dirac -> E backreaction, desc_clean bridge.
# M4-M5: +96B SU(2)_L sector (W[3] links, H/PiH site Higgs, EW
# chromoelectric) -> 296B... M5.1/M6: +16B clock/lapse sector
# (alpha, alphaC/alphaS half-angle coeffs, phiVel) -> 336B ... M7: +24B
# instrument sector (detClicks/detFirstTick/detDead/clkBeats/txPrev)
# -> 360B NodeState (8-byte alignment rounds 356) ... M9: +24B ADM
# shift sector (beta[3] + betaVel[3]) -> 384B.
# NOTE: weyl_ae_set / weyl_gauge_cob take i64 args — pass BigInt from JS.
WEYL_REV=$(git log -1 --format=%h -- weyl.c 2>/dev/null); [ -z "$WEYL_REV" ] && WEYL_REV=$GIT_REV
if emcc weyl.c desc_clean.c   -DGIT_REV=\"$WEYL_REV\"   -O3   -s WASM=1   -s MODULARIZE=1   -s ALLOW_MEMORY_GROWTH=1   -s WASM_BIGINT=1   -s EXPORT_NAME="'createFlux'"   -s EXPORTED_FUNCTIONS="[
    '_weyl_init',
    '_weyl_tick',
    '_weyl_setmu',
    '_weyl_em_evolve',
    '_weyl_em_coil',
    '_weyl_openbox',
    '_weyl_emcs',
    '_weyl_chunk',
    '_weyl_wave_axis',
    '_weyl_em_get',
    '_weyl_proc_count',
    '_weyl_nchunks',
    '_weyl_seal_reset',
    '_weyl_psi_set',
    '_weyl_psi_get',
    '_weyl_psi_set_s',
    '_weyl_psi_get_s',
    '_weyl_clear_psi',
    '_weyl_charge_conj',
    '_weyl_charge_conj_s',
    '_weyl_ae_set',
    '_weyl_ae_get',
    '_weyl_j_add',
    '_weyl_clear_ae',
    '_weyl_B_get',
    '_weyl_divB',
    '_weyl_curlE',
    '_weyl_gauge_cob',
    '_weyl_gauge_psi',
    '_weyl_gauge_psi_s',
    '_weyl_compact_u1',
    '_weyl_divB_compact',
    '_weyl_coh_site',
    '_weyl_decoh_clock',
    '_weyl_desc_attach',
    '_weyl_desc_attach_s',
    '_weyl_desc_arm',
    '_weyl_desc_pos',
    '_weyl_desc_mobile',
    '_weyl_desc_swaps',
    '_weyl_desc_hops',
    '_weyl_desc_ptr',
    '_weyl_desc_tick',
    '_weyl_desc_norm2',
    '_weyl_desc_contract',
    '_weyl_desc_split',
    '_weyl_desc_path_ptr',
    '_weyl_desc_path_gate',
    '_weyl_desc_overlap',
    '_weyl_desc_overlap_cond',
    '_weyl_desc_dist2',
    '_weyl_desc_merges',
    '_weyl_desc_vis',
    '_weyl_desc_port',
    '_weyl_j_couple',
    '_weyl_dirac_evolve',
    '_weyl_qshift',
    '_weyl_spec2',
    '_weyl_qsign',
    '_weyl_setmu_s',
    '_weyl_divE',
    '_weyl_gauss_err',
    '_weyl_dress_gauss',
    '_weyl_work_total',
    '_weyl_rhodamp_get',
    '_weyl_wave_E',
    '_weyl_wave_heat',
    '_weyl_wave_mints',
    '_weyl_wave_minde',
    '_weyl_H_em',
    '_weyl_rem_total',
    '_weyl_heat_total',
    '_weyl_bound_count',
    '_weyl_cf',
    '_weyl_sf',
    '_weyl_coh_get',
    '_weyl_coh_get_s',
    '_weyl_localtime_get',
    '_weyl_localtime_total',
    '_weyl_E_sum',
    '_weyl_setmass',
    '_weyl_sitemass',
    '_weyl_setheat',
    '_weyl_siteheat',
    '_weyl_setwall',
    '_weyl_node_off',
    '_weyl_node_size',
    '_weyl_rand',
    '_weyl_rf',
    '_weyl_rg_pointer',
    '_weyl_rg_refresh',
    '_weyl_su2_on',
    '_weyl_higgs_on',
    '_weyl_W_set',
    '_weyl_W_get',
    '_weyl_W_set_angle',
    '_weyl_H_set',
    '_weyl_H_get',
    '_weyl_su2_plaq',
    '_weyl_su2_gauge_site',
    '_weyl_ym_on',
    '_weyl_ym_couple',
    '_weyl_EW_set',
    '_weyl_EW_get',
    '_weyl_PiH_set',
    '_weyl_PiH_get',
    '_weyl_ym_gauss',
    '_weyl_ym_charge',
    '_weyl_ym_energy',
    '_weyl_jw_get',
    '_weyl_lapse_on',
    '_weyl_grav_starved',
    '_weyl_wave_remmin',
    '_weyl_grav_couple',
    '_weyl_alpha_set',
    '_weyl_phivel_set',
    '_weyl_beta_couple',
    '_weyl_beta_set',
    '_weyl_beta_get',
    '_weyl_alpha_get',
    '_weyl_strict_thermo',
    '_weyl_heat_cond',
    '_weyl_det_cfg',
    '_weyl_tx_shift',
    '_weyl_det_clicks',
    '_weyl_det_first_tick',
    '_weyl_clk_beats',
    '_weyl_H_grav',
    '_weyl_det_latched',
    '_weyl_det_starved',
    '_weyl_det_recoil',
    '_weyl_pmat',
    '_weyl_pem',
    '_weyl_refused_j',
    '_weyl_entropy_get',
    '_weyl_schwinger',
    '_weyl_schw_pairs',
    '_weyl_schw_starved',
    '_weyl_annih',
    '_weyl_annih_events',
    '_weyl_annih_blocked',
    '_weyl_annih_em',
    '_weyl_therm_on',
    '_weyl_therm_acc',
    '_weyl_therm_rej',
    '_weyl_demon_mean',
    '_weyl_waverem_get',
    '_weyl_exch_on',
    '_weyl_desc_stat',
    '_weyl_z2_flip',
    '_weyl_z2_get',
    '_weyl_desc_ex_bunch',
    '_weyl_desc_ex_anti',
    '_weyl_desc_z2',
    '_weyl_exch_events',
    '_weyl_exch_z2_flips',
    '_weyl_gitrev',
    '_malloc',
    '_free'
  ]"   -s EXPORTED_RUNTIME_METHODS="['ccall', 'cwrap', 'HEAPU8', 'wasmMemory', 'UTF8ToString']"   -o ../docs/public/wasm/flux/flux.js; then
    echo "weyl (Engine v4) compiled successfully."
else
    echo "Error: weyl compilation failed!"
    exit 1
fi
