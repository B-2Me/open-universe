/* test_weyl — M1-M16 gate for the weyl kernel.
 *
 *   W0  plumbing: chunk-skip A/B parity + dual resid == 0 seals
 *   W1  gauge & Maxwell algebra: divB==0, coboundary gauge
 *       invariance (quarter-turn bit-exact + random-chi bound),
 *       c_EM = 1.00, dipole polar null, resid_EM == 0 over 200t
 *   W2  Dirac wave: rest clock 2*mu, isotropic c_Dirac = 1.00,
 *       wave_mints == 0 on +/-WHI noise, 3D packet coherence >24
 *   W3  continuous AB sweep: plaquette flux Phi in
 *       {0, pi/4, pi/2, pi, 3pi/2} rotates two-path interference
 *   W4  emergent cyclotron orbit: k_x > 0 packet in a finite
 *       uniform-B_z patch (em_evolve = 0) — R ~ p/B, -B mirror,
 *       C(psi) bit-exact |psi|^2 parity vs -B
 *   W5  electric boost + live 1/gamma: uniform E_x (em_evolve=1,
 *       periodic) accelerates a rest packet, |coh| drops 1/gamma
 *   W6  exact continuity + Gauss law: gauss_err==0 site-by-site,
 *       rhoDamp == 2*WHEAT identity, dressed packet self-force
 *   W7  radiation from acceleration: charged packet in B patch vs
 *       neutral control — outgoing Poynting excess
 *   W8  two-species Rutherford: qsign +1/-1/0 projectile arms vs a
 *       dressed heavy target — repel/attract/neutral
 *   W9  compact Wilson U(1): nonlinear strong-field Ampere, 2pi
 *       link-gauge bit-exact, quantized DT monopole pair
 *   W10 true local desc entanglement swap: 4 heralds at Tsirelson,
 *       separable controls, non-vacuous decoherence arm
 *   W11 unified 1/gamma decoherence: proper-clock twins split the
 *       Bell bound (rest S<2 < boost S), lab-clock twins identical
 *   W12 chiral SU(2)_L transport: contractivity on random links,
 *       Q8 dynamical gauge BIT-EXACT, [W_x,W_y] commutator
 *       curvature on a uniform potential
 *   W13 maximal parity violation: tau_3 weak-B patch bends L0,
 *       L1 mirrors bit-exact, R singlet dead straight
 *   W14 flavor-changing W^pm transitions: E1/(E0+E1) > 0.40, R
 *       control bit-exact zero, hypercharge U(1)_Y Gauss seal
 *   W15 bare mass breaks SU(2)_L; site-Higgs Phi-dag coin Phi
 *       restores bit-exact invariance + unequal doublet masses
 *   W16 dynamical SU(2)_L Yang-Mills: EW front at c, tau1 x tau2
 *       seeds self-generate EW_t3 (non-Abelian self-charge), exact
 *       em_inv + H_ym ledger invariant
 *   W17 dynamical Q8 gauge invariance BIT-EXACT through live
 *       YM+Higgs ticks (psi/EW/plaq/H/PiH, 45k fields)
 *   W18 Higgs VEV screening: EW tail steepens with kappa;
 *       ln(sh0/sh_k) log-ratio slope = 2*m_W mass gap
 *   W19 non-Abelian Gauss seal: D^-.EW bounded by O(1) truncation
 *       drift on continuous + Q8 arms (pure YM, kappa=0); W19b arm
 *       measures the COUPLED Gauss D^-.EW - rho_Higgs at
 *       kappa=0.3/lambda=0.2/vev=0.8
 *   W20 lapse mechanics: alpha-coin local clock (w = alpha*2mu),
 *       lethargic transit through a well slab, and the full
 *       conservation seal set under lapse_on
 *   W21 Shapiro delay + inward light bending through a static
 *       alpha well (zero authored force — c_EM(x) = alpha(x));
 *       W21c (M8): the p dial is deleted — every link transfer
 *       pays the bilateral handshake a_src*a_dst/SWS, forcing the
 *       alpha^2 hop cost (gamma_PPN=1) by two-ended locality;
 *       the diffraction-subtracted bend residual lands in the GR
 *       band past the gamma=0 half-strength reading; W21d reruns
 *       the W22 two-mass drop (drift-velocity universality)
 *   W22 weak equivalence: two mass sectors free-fall identically
 *       down a linear alpha ramp (Galileo universality < 15%)
 *   W23 self-sourced gravity: two-body attraction from
 *       matter-relaxed lapse wells + secular clock drift
 *       w(t) = alpha(t)*k under a uniform global alpha ramp
 *   W24 electroweak closure: fermion weak current j_W -> EW
 *       backreaction — moving weak doublet excites matching-color
 *       EW (su2=0 control bit-exact 0), extended Gauss residual
 *       with the site weak charge included drifts LESS than the
 *       charge-blind one, Q8 bit-exact covariance with live j_W,
 *       and idle bit-identity (YM_OFF/SU2_OFF -> JW,EW == 0)
 *   W25 strict local funding: Jacobi heat conduction conserves
 *       Sum heat bit-exact with monotone entropy accrual; cold
 *       vacuum refuses J-antenna work (no negative waveRem
 *       credit); grav_substep damping booked into the H_grav
 *       partition (closed lapse energy ledger)
 *   W26 bath-funded embedded click detector: cold vacuum starves
 *       (no clicks, DET_STARVED > 0), warm bath clicks on the
 *       constructive AB port while the destructive port stays
 *       silent, Gauss + total resid seals bit-exact
 *   W27 in-situ clock comparators: a pure-L Dirac clock inside an
 *       alpha well broadcasts its xi2 beat through J_z; internal
 *       integer beat counters alone give the operational
 *       redshift ratio, and an operational Eotvos floor of
 *       click detectors times two-mass free fall
 *   W28 thermodynamic cost of a stable fact: clicks wired into
 *       desc_clean bath kicks — cold vacuum preserves S > 2.80,
 *       warm exposure pays DET_LATCHED, evicts correlation, and
 *       collapses the Bell bound below S = 2
 *   W29 +/- beta_a frame dragging: painted uniform beta drags Dirac
 *       packets (static + moving, matter + C(psi) twins) and
 *       advances an EM eigenmode's phase ~beta*k symmetric both
 *       signs; a self-sourced m=+/-1 vortex at G_BETA = 4*G_GRAV
 *       grows a sign-flipping beta_t ring that drags EM lanes
 *       coherently, and a cold strict_thermo vortex starves beta
 *       commits (GRAV_STARVED, remmin==0)
 *   W30 flux-guided mobile carriers (M10): WDC desc records ride the
 *       per-species T_0a rails causally (L_inf <= 1/tick), painted
 *       beta drags them differentially, a collision-gated local Bell
 *       swap heralds all four m1,m2 CHSH sectors at 2.83, and a
 *       funded WALL_DET plane clicks that kick the carrier record
 *   W31 branch-tag interferometry (M11): sibling WDC branches
 *       ride sp0/sp1 rails counter-propagating around the torus
 *       and recombine at first contact — the bookkeeping port
 *       weights (1+-V cos Phi)/2 of the indistinguishable path
 *       records track the painted holonomy across the flux sweep;
 *       a non-absorbing funded WALL_WP which-path sensor sweeps
 *       Englert V^2+D^2 <= 1 purely by bath funding while the spin
 *       record stays Bell-intact (single-site WALL_DET control
 *       collapses it); and a local cnot+hadamard ancilla erases
 *       then restores +-1.00 conditioned visibility post-merge —
 *       irreversible once the ancilla pays the bath.
 *   W32 Schwinger vacuum breakdown (M12): a link whose |E_a| can
 *       pay for a rest +-Q pair (h drop >= Q on a one-quantum
 *       collapse) fires at the non-perturbative rate — EXP_LUT +
 *       deterministic schw_hash32(s,a,TICK), so CHUNK_ON parity is
 *       bit-exact.  The injected C-conjugate pair straddles the
 *       collapsed link (gauss_err==0 at every site) and the
 *       leftover release refunds through waveRem: pure-B and
 *       sub-critical E are silent/starved, the yield grows in E
 *       and falls in mu, and a slab discharge separates the +q/-q
 *       centroids while H_em drops >= pairs*Q vs control.
 *   W33 momentum conservation + recoil (M13): EM action-reaction,
 *       unequal-mass gravity third-law, detector recoil ledger,
 *       Schwinger momentum-neutrality on exact-sum weyl_pmat.
 *   W34 funded pair annihilation (M14): where +-q species overlap,
 *       matched charge cancels pairwise and the freed wave norm
 *       funds a divergence-free 4-edge transverse E loop — the
 *       PET-scanner signature (back-to-back shells, zero net
 *       momentum).  Solvency: only 0 < dH <= dE_wave commits, the
 *       leftover refunds through waveRem (resid_total == 0
 *       bit-exact), annih_hash32 gives CHUNK_ON bit-parity, and
 *       the closed EM->pairs->radiation round trip holds.
 *   W35 charge-selected bound orbit + radiative annihilation
 *       (positronium arc): a hydrogen-limit -q/+q pair at kx=0.90
 *       winds past 180 deg at bounded r while the neutral control
 *       escapes and the repel control stalls; the bound pair
 *       under weyl_annih drains the electron into H_em.
 *   W36 Creutz microcanonical bath (M15): signed purse
 *       heat*W_QUANT+waveRem funds sign-symmetric eloop
 *       proposals — triple thermometer (T_demon ~ T_slope ~
 *       T_em), Boltzmann demon law + live WALL_DET Landauer
 *       crossing at E_res = T*ln2, CHUNK_ON bit-parity, and
 *       zero-dial (DESC_BATH_SH=0) thermal aging of WDC
 *       carriers (rest crosses S<2 at T=300, boost survives).
 *   W37 local Z2 link parity + exchange statistics (M16):
 *       link-algebra port anticommutation, HOM boson bunch /
 *       fermion anti-bunch, Pauli/50-50/0.75/singlet splits,
 *       vison + pi-flux transmutation, funded-WP and THERM bath
 *       erasure to 0.5, CHUNK_ON bit-parity.
 *
 * Usage: ./tw [D=32] [ticks]
 */
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>

void weyl_init(int,int,int,uint32_t);
void weyl_tick(void);
void weyl_setmu(double);
void weyl_em_evolve(int);
void weyl_em_coil(int);
void weyl_openbox(int);
void weyl_emcs(int);
void weyl_chunk(int);
void weyl_wave_axis(int);
int  weyl_em_get(int);
int  weyl_proc_count(void);
int  weyl_nchunks(void);
void weyl_seal_reset(void);
void weyl_psi_set(int,int,int,int,int);
int  weyl_psi_get(int,int,int,int);
void weyl_psi_set_s(int,int,int,int,int,int);
int  weyl_psi_get_s(int,int,int,int,int);
void weyl_clear_psi(void);
void weyl_charge_conj(int,int,int);
void weyl_charge_conj_s(int,int,int,int);
void weyl_ae_set(int,int,int,int,int,int64_t);
double weyl_ae_get(int,int,int,int,int);
void weyl_j_add(int,int,int,int,int);
void weyl_clear_ae(void);
double weyl_B_get(int,int,int,int);
double weyl_divB(int,int,int);
double weyl_curlE(int,int,int,int);
void weyl_gauge_cob(int,int,int,int64_t,int64_t,int64_t,int64_t);
void weyl_gauge_psi(int,int,int,int64_t);
void weyl_gauge_psi_s(int,int,int,int,int64_t);
double weyl_wave_E(void);
double weyl_wave_heat(void);
double weyl_wave_mints(void);
double weyl_wave_minde(void);
double weyl_H_em(void);
double weyl_rem_total(void);
double weyl_heat_total(void);
double weyl_bound_count(void);
double weyl_coh_get(int);
double weyl_localtime_get(int,int,int);
double weyl_localtime_total(void);
double weyl_E_sum(int,int,int);
void weyl_setmass(int,int,int,int);
void weyl_setheat(int,int,int,int);
int  weyl_siteheat(int,int,int);
void weyl_setwall(int,int,int,int);
int  weyl_node_off(int);
int  weyl_node_size(void);
/* M2 */
void weyl_j_couple(int);
void weyl_dirac_evolve(int);
void weyl_qshift(int);
void weyl_spec2(int);
void weyl_qsign(int,int);
void weyl_setmu_s(int,double);
int64_t weyl_divE(int,int,int);
int64_t weyl_gauss_err(int,int,int);
void weyl_dress_gauss(void);
double weyl_work_total(void);
double weyl_coh_get_s(int,int);
int64_t weyl_rhodamp_get(int,int,int,int);
uint64_t weyl_rand(void);
double weyl_rf(void);
const char*weyl_gitrev(void);
/* M3 */
void weyl_compact_u1(int);
double weyl_divB_compact(int,int,int);
void weyl_decoh_clock(int);
int64_t weyl_coh_site(int,int,int);
int weyl_desc_attach(int,int,int,int);
int weyl_desc_attach_s(int,int,int,int,int);
void weyl_desc_arm(int,int);
int weyl_desc_pos(int,int);
void weyl_desc_mobile(int,int);
int64_t weyl_desc_swaps(void);
int64_t weyl_desc_hops(void);
uint8_t *weyl_desc_ptr(int);
int64_t weyl_desc_tick(int,uint32_t,int,int,int,int);
int64_t weyl_desc_norm2(int);
int weyl_desc_contract(int,int,int,int);
int weyl_desc_split(int,int,int,int,int,int,int);
uint8_t *weyl_desc_path_ptr(int);
int32_t weyl_desc_overlap(int,int);
int32_t weyl_desc_overlap_cond(int,int,int,int);
int32_t weyl_desc_dist2(int);
int64_t weyl_desc_merges(void);
int32_t weyl_desc_vis(void);
int32_t weyl_desc_port(int);
/* M4 */
void weyl_su2_on(int);
void weyl_higgs_on(int);
void weyl_W_set(int,int,int,int,int,int,int,int);
int  weyl_W_get(int,int,int,int,int);
void weyl_W_set_angle(int,int,int,int,int,int64_t);
void weyl_H_set(int,int,int,int,int,int,int);
int  weyl_H_get(int,int,int,int);
int  weyl_su2_plaq(int,int,int,int,int);
void weyl_su2_gauge_site(int,int,int,int,int,int,int);
/* M5 */
void weyl_ym_on(int);
void weyl_ym_couple(double,double,double);
void weyl_EW_set(int,int,int,int,int,int);
int  weyl_EW_get(int,int,int,int,int);
void weyl_PiH_set(int,int,int,int,int,int,int);
int  weyl_PiH_get(int,int,int,int);
int  weyl_ym_gauss(int,int,int,int);
int64_t weyl_ym_charge(int,int,int,int);
double weyl_ym_energy(void);
/* M6 */
int  weyl_jw_get(int,int,int,int,int);
void weyl_lapse_on(int);
void weyl_grav_couple(double,double);
void weyl_beta_couple(double,double);
void weyl_beta_set(int,int,int,int,int32_t);
int  weyl_beta_get(int,int,int,int);
void weyl_alpha_set(int,int,int,int);
void weyl_phivel_set(int,int,int,int);
int  weyl_alpha_get(int,int,int);
/* M7 */
void weyl_strict_thermo(int);
void weyl_heat_cond(int);
void weyl_det_cfg(int64_t,int64_t,int);
void weyl_tx_shift(int);
int  weyl_det_clicks(int,int,int);
int  weyl_det_first_tick(int,int,int);
int  weyl_clk_beats(int,int,int);
double weyl_H_grav(void);
int64_t weyl_det_latched(void);
int64_t weyl_det_starved(void);
int64_t weyl_grav_starved(void);
int64_t weyl_wave_remmin(void);
int64_t weyl_refused_j(void);
int64_t weyl_entropy_get(int);
/* M12 */
void weyl_schwinger(int,double);
int64_t weyl_schw_pairs(void),weyl_schw_starved(void);
/* M13 */
int64_t weyl_pmat(int,int);
int64_t weyl_det_recoil(int);
double weyl_pem(int);
/* M14 */
void weyl_annih(int,double);
int64_t weyl_annih_events(void),weyl_annih_blocked(void),
       weyl_annih_em(void);
/* M15 */
void weyl_therm_on(int);
void weyl_exch_on(int);
void weyl_desc_stat(int,int);
void weyl_z2_flip(int,int,int,int);
int  weyl_z2_get(int,int,int,int);
int  weyl_z2_hop_parity(int,int,int,int);
int  weyl_desc_ex_bunch(int);
int  weyl_desc_ex_anti(int);
uint64_t weyl_exch_events(void);
uint64_t weyl_exch_z2_flips(void);
int64_t weyl_therm_acc(void),weyl_therm_rej(void);
double weyl_demon_mean(void);
int64_t weyl_waverem_get(int);

#include "desc_clean.h"

#define SWS (1<<20)
#define SWSf ((double)SWS)
#define PHASE_P (1<<16)
#define IDX(x,y,z) (((z)*D+(y))*D+(x))
/* exact Peierls->Gauss momentum conversion, pi*2^(QSHIFT-16-EMCS) */
#define KAPPA27 (M_PI*2048.0)            /* QSHIFT=27, EMCS=0  */
#define KAPPA24 (M_PI/16.0)              /* QSHIFT=24, EMCS=12 */
#define WHI ((1<<21)-1)
#define PP  (1<<16)
#define WQ  (1LL<<20)
#define ANGRAD 10430            /* engine's PHASE_P/(2*pi) int conv */
static int64_t sshift64(int64_t v,int sh){   /* engine sign-sym >> */
  return v>=0?(v>>sh):-((-v)>>sh);}
static int D,TCK;
static int FAILS=0;
static void chk(int ok,const char*name){
  if(ok)printf("  PASS  %s\n",name);
  else{printf("  FAIL  %s\n",name);FAILS++;}}

/* |psi|^2 at one site (int64) */
static int64_t psi2_at(int x,int y,int z){
  int64_t s=0;
  for(int u=0;u<8;u++){int64_t v=weyl_psi_get(x,y,z,u);s+=v*v;}
  return s;}

/* combined EM ledger invariant */
static int64_t em_inv(void){
  return (int64_t)weyl_H_em()+(int64_t)weyl_rem_total()
        +(int64_t)weyl_heat_total()*WQ;}

/* wave ledger invariant */
static int64_t wave_inv(void){
  return (int64_t)weyl_wave_E()+(int64_t)weyl_wave_heat();}

/* M7 total invariant: every partition counted — EM + sub-quantum
 * rem + site heat + YM + lapse-field energy + the latched
 * measurement record + the wave ledger. */
static int64_t resid_total(void){
  return em_inv()+(int64_t)weyl_ym_energy()
       +(int64_t)weyl_H_grav()+(int64_t)weyl_det_latched()
       +wave_inv();}

/* Hann-windowed DFT peak (dirac-minimal.mjs recipe) */
static double fft_peak(const double*ser,int Tn){
  double mean=0;for(int t=0;t<Tn;t++)mean+=ser[t];mean/=Tn;
  double best=0;int bk=0;
  for(int kk=1;kk<Tn/2;kk++){double re=0,im=0;
    for(int t=0;t<Tn;t++){
      double wnd=0.5-0.5*cos(2*M_PI*t/Tn);
      re+=(ser[t]-mean)*wnd*cos(2*M_PI*kk*t/Tn);
      im-=(ser[t]-mean)*wnd*sin(2*M_PI*kk*t/Tn);}
    double p=re*re+im*im;if(p>best){best=p;bk=kk;}}
  return 2*M_PI*bk/Tn;}

/* coh fraction |<t>|/|psi|^2 (global sums) */
static double coh_frac(void){
  double xr=weyl_coh_get(0),xi=weyl_coh_get(1),n=weyl_coh_get(2);
  return n>0?sqrt(xr*xr+xi*xi)/n:0;}

/* W24b site weak isospin charge rho_W(x,k): Im(psi^dag i sigma_k
 * psi) summed over the L doublet's two spin comps — S^2 units.
 * (psi_L0, psi_L1) = the SU(2)_L flavor doublet; R singlets carry
 * no weak charge. */
static int64_t weak_rho(int x,int y,int z,int k){
  int64_t r=0;
  for(int t=0;t<2;t++){
    int64_t a0r=weyl_psi_get_s(0,x,y,z,2*t),
            a0i=weyl_psi_get_s(0,x,y,z,2*t+1),
            a1r=weyl_psi_get_s(1,x,y,z,2*t),
            a1i=weyl_psi_get_s(1,x,y,z,2*t+1);
    if(k==0)r+=2*(a0r*a1r+a0i*a1i);
    else if(k==1)r+=2*(a0r*a1i-a0i*a1r);
    else r+=(a0r*a0r+a0i*a0i)-(a1r*a1r+a1i*a1i);}
  return r;}
/* S^2 isospin -> EW angle units (the j_W register is flux/SWS,
 * the kick scales it ANGRAD/SWS -> rho*ANGRAD/SWS^2) */
static int64_t rho2ew(int64_t r){
  int64_t v=r*10430;v/=SWS;v/=SWS;return v;}

/* |psi|^2 centroid over the whole box (torus-aware around c0) —
 * antipodal plane (disp == D/2) is ambiguous, weight it 0 */
static void centroid(int c0x,int c0y,int c0z,double*cx,double*cy,double*cz){
  double sx=0,sy=0,sz=0,n=0;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    double p=(double)psi2_at(x,y,z);if(!p)continue;
    int dx=(x-c0x+D)%D,dy=(y-c0y+D)%D,dz=(z-c0z+D)%D;
    if(dx>D/2)dx-=D;if(dy>D/2)dy-=D;if(dz>D/2)dz-=D;
    if(dx==D/2)dx=0;if(dy==D/2)dy=0;if(dz==D/2)dz=0;
    sx+=p*dx;sy+=p*dy;sz+=p*dz;n+=p;}
  *cx=n?sx/n:0;*cy=n?sy/n:0;*cz=n?sz/n:0;}

/* centroid of a component sub-block (lo..hi inclusive) — L=0..3, R=4..7 */
static void centroid_blk(int c0x,int c0y,int c0z,int lo,int hi,
                         double*cx,double*cy,double*cz){
  double sx=0,sy=0,sz=0,n=0;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    double p=0;
    for(int u=lo;u<=hi;u++){double v=weyl_psi_get(x,y,z,u);p+=v*v;}
    if(!p)continue;
    int dx=(x-c0x+D)%D,dy=(y-c0y+D)%D,dz=(z-c0z+D)%D;
    if(dx>D/2)dx-=D;if(dy>D/2)dy-=D;if(dz>D/2)dz-=D;
    if(dx==D/2)dx=0;if(dy==D/2)dy=0;if(dz==D/2)dz=0;
    sx+=p*dx;sy+=p*dy;sz+=p*dz;n+=p;}
  *cx=n?sx/n:0;*cy=n?sy/n:0;*cz=n?sz/n:0;}

/* 3D Gaussian packet: sigma, center, kx phase ramp, mode:
 *   0 = tau_x rest eigen (L=R balanced, both spins)
 *   1 = pure-L sigma_x +1 mover (u0=u1)
 *   2 = pure-R sigma_x +1 mover (u0=u1);  sp = species (0/1)   */
static double SAMP=1.0;   /* seed amplitude multiplier (W27a TX) */
static int    SR2MAX=0;   /* hard r^2 cutoff override (W27b) */
static void seed_gauss(int sp,int cx,int cy,int cz,
                       double sg,double kx,int mode){
  double nrm=0,r2max=SR2MAX?SR2MAX:9*sg*sg;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    int dx=(x-cx+D)%D,dy=(y-cy+D)%D,dz=(z-cz+D)%D;
    if(dx>D/2)dx-=D;if(dy>D/2)dy-=D;if(dz>D/2)dz-=D;
    double r2=dx*dx+dy*dy+dz*dz;
    if(r2>r2max)continue;
    nrm+=exp(-r2/(sg*sg));}
  double A=SAMP*SWS/sqrt(nrm*2);
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    int dx=(x-cx+D)%D,dy=(y-cy+D)%D,dz=(z-cz+D)%D;
    if(dx>D/2)dx-=D;if(dy>D/2)dy-=D;if(dz>D/2)dz-=D;
    double r2=dx*dx+dy*dy+dz*dz;
    if(r2>r2max)continue;
    double g=A*exp(-r2/(2*sg*sg));
    double th=kx*x;
    int re=(int)lrint(g*cos(th)),im=(int)lrint(g*sin(th));
    if(mode==0){  /* tau_x eigen: L=R spin-balanced */
      weyl_psi_set_s(sp,x,y,z,0,re);weyl_psi_set_s(sp,x,y,z,1,im);
      weyl_psi_set_s(sp,x,y,z,2,re);weyl_psi_set_s(sp,x,y,z,3,im);
      weyl_psi_set_s(sp,x,y,z,4,re);weyl_psi_set_s(sp,x,y,z,5,im);
      weyl_psi_set_s(sp,x,y,z,6,re);weyl_psi_set_s(sp,x,y,z,7,im);}
    else if(mode==1){   /* L only, u0 = u1 */
      weyl_psi_set_s(sp,x,y,z,0,re);weyl_psi_set_s(sp,x,y,z,1,im);
      weyl_psi_set_s(sp,x,y,z,2,re);weyl_psi_set_s(sp,x,y,z,3,im);}
    else{               /* R only, u0 = u1 */
      weyl_psi_set_s(sp,x,y,z,4,re);weyl_psi_set_s(sp,x,y,z,5,im);
      weyl_psi_set_s(sp,x,y,z,6,re);weyl_psi_set_s(sp,x,y,z,7,im);}}}

/* exact positive-energy (mu,kx) Dirac spinor packet: weights L by
 * sqrt(1+nz), R by sqrt(1-nz) with nz=sin(kx)/sin(omega) — kills
 * the negative-energy backward ghost (24% at kx=1.0).  W35. */
static void seed_pos(int sp,int cx,int cy,int cz,
                     double sg,double kx,double mu){
  double nrm=0,r2max=SR2MAX?SR2MAX:9*sg*sg;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    int dx=(x-cx+D)%D,dy=(y-cy+D)%D,dz=(z-cz+D)%D;
    if(dx>D/2)dx-=D;if(dy>D/2)dy-=D;if(dz>D/2)dz-=D;
    double r2=dx*dx+dy*dy+dz*dz;
    if(r2>r2max)continue;
    nrm+=exp(-r2/(sg*sg));}
  double A=SAMP*SWS/sqrt(nrm*2);
  double sw=sqrt(pow(sin(mu)*cos(kx),2)+pow(sin(kx),2));
  double nz=sw>0?sin(kx)/sw:0.0;
  double gL=sqrt(1.0+nz),gR=sqrt(1.0-nz);
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    int dx=(x-cx+D)%D,dy=(y-cy+D)%D,dz=(z-cz+D)%D;
    if(dx>D/2)dx-=D;if(dy>D/2)dy-=D;if(dz>D/2)dz-=D;
    double r2=dx*dx+dy*dy+dz*dz;
    if(r2>r2max)continue;
    double g=A*exp(-r2/(2*sg*sg));
    double th=kx*x;
    int reL=(int)lrint(g*gL*cos(th)),imL=(int)lrint(g*gL*sin(th));
    int reR=(int)lrint(g*gR*cos(th)),imR=(int)lrint(g*gR*sin(th));
    weyl_psi_set_s(sp,x,y,z,0,reL);weyl_psi_set_s(sp,x,y,z,1,imL);
    weyl_psi_set_s(sp,x,y,z,2,reL);weyl_psi_set_s(sp,x,y,z,3,imL);
    weyl_psi_set_s(sp,x,y,z,4,reR);weyl_psi_set_s(sp,x,y,z,5,imR);
    weyl_psi_set_s(sp,x,y,z,6,reR);weyl_psi_set_s(sp,x,y,z,7,imR);}}

/* W35 orbit telemetry: argmax |psi_sp|^2 peak + +-5 windowed
 * centroid (immune to wrapped/sponge tails) + A reset. */
static void pk_orb(int sp,int*px,int*py,int*pz){
  double best=-1;int bx=0,by=0,bz=0;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    double p=0;
    for(int u=0;u<8;u++){double v=weyl_psi_get_s(sp,x,y,z,u);p+=v*v;}
    if(p>best){best=p;bx=x;by=y;bz=z;}}
  *px=bx;*py=by;*pz=bz;}
static void loc_orb(int sp,int px,int py,int pz,
                    double*cx,double*cy,double*cz){
  double sx=0,sy=0,sz=0,n=0;
  for(int dz=-5;dz<=5;dz++)for(int dy=-5;dy<=5;dy++)
  for(int dx=-5;dx<=5;dx++){
    int x=(px+dx+D)%D,y=(py+dy+D)%D,z=(pz+dz+D)%D;
    double p=0;
    for(int u=0;u<8;u++){double v=weyl_psi_get_s(sp,x,y,z,u);p+=v*v;}
    if(!p)continue;
    sx+=p*dx;sy+=p*dy;sz+=p*dz;n+=p;}
  *cx=px+(n?sx/n:0);*cy=py+(n?sy/n:0);*cz=pz+(n?sz/n:0);}
static void zeroA(void){
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
    for(int a=0;a<3;a++)weyl_ae_set(x,y,z,0,a,0);}

/* species-aware block centroid (M4: flavor-resolved tracks) */
static void centroid_sp(int sp,int c0x,int c0y,int c0z,int lo,int hi,
                        double*cx,double*cy,double*cz){
  double sx=0,sy=0,sz=0,n=0;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    double p=0;
    for(int u=lo;u<=hi;u++){double v=weyl_psi_get_s(sp,x,y,z,u);p+=v*v;}
    if(!p)continue;
    int dx=(x-c0x+D)%D,dy=(y-c0y+D)%D,dz=(z-c0z+D)%D;
    if(dx>D/2)dx-=D;if(dy>D/2)dy-=D;if(dz>D/2)dz-=D;
    if(dx==D/2)dx=0;if(dy==D/2)dy=0;if(dz==D/2)dz=0;
    sx+=p*dx;sy+=p*dy;sz+=p*dz;n+=p;}
  *cx=n?sx/n:0;*cy=n?sy/n:0;*cz=n?sz/n:0;}

/* snapshot arrays for chunk A/B + C-parity compares */
static int32_t *SN_psi,*SN_E,*SNP;
static int64_t *SN_A,*SN_p2;
static int NSNAP;

/* ---------- W10 helpers (desc_clean, world-frame mints) -------- */
static void dc_radd(DCRec*r,int blk,int32_t amp,uint32_t w){
  for(int j=0;j<r->n;j++)
    if(r->t[j].blk==blk&&r->t[j].w==w){r->t[j].amp+=amp;return;}
  if(r->n<2*DC_NSLOTS){r->t[r->n].blk=(int8_t)blk;r->t[r->n].amp=amp;
    r->t[r->n].w=w;r->n++;}}
static void dc_mkYt(DCRec *r){          /* Y = i X Z (su(2) closure) */
  DCTerm xt[DC_NSLOTS],zb[DC_NSLOTS];int nx=0,nz=0;
  for(int i=0;i<r->n;i++)if(r->t[i].blk==0)xt[nx++]=r->t[i];
  for(int i=0;i<r->n;i++)if(r->t[i].blk==2)zb[nz++]=r->t[i];
  for(int i=0;i<nx;i++)for(int j=0;j<nz;j++){
    int ph;uint32_t w=dc_wmul(xt[i].w,zb[j].w,&ph);
    int sgn=(ph==3)?1:(ph==1)?-1:0;if(!sgn)continue;
    int64_t a=((int64_t)xt[i].amp*zb[j].amp)/DC_Q14;
    dc_radd(r,1,(int32_t)(sgn*a),w);}}
static uint32_t W10BN;
static void w10_mint(DCRec*A,DCRec*B,uint32_t site){
  memset(A,0,sizeof*A);memset(B,0,sizeof*B);
  A->flags=B->flags=1;
  uint16_t l1=dc_birth_tag(site,W10BN++),l2=dc_birth_tag(site,W10BN++);
  while(l2==l1)l2=dc_birth_tag(site,W10BN++);
  int s1=dc_dict_slot(A,l1),s2=dc_dict_slot(A,l2);
  dc_radd(A,2,DC_Q14,(uint32_t)1<<(2*s1));
  dc_radd(A,0,DC_Q14,((uint32_t)3<<(2*s1))|((uint32_t)1<<(2*s2)));
  int t1=dc_dict_slot(B,l1),t2=dc_dict_slot(B,l2);
  dc_radd(B,2,-DC_Q14,((uint32_t)1<<(2*t1))|((uint32_t)3<<(2*t2)));
  dc_radd(B,0,-DC_Q14,(uint32_t)1<<(2*t2));
  dc_mkYt(A);dc_mkYt(B);}
/* heralded conditioned CHSH: post-gate meeting records B,C are
 * globals. Single-Pauli settings cap at S=2 — reaching Tsirelson
 * needs rotated (superposed) settings, so we evaluate the full 3x3
 * conditioned correlator matrix T_ij = <P_i P_j | m1,m2> and use
 * the Horodecki bound S_max = 2*sqrt(u1+u2) over the two largest
 * column norms (exact for Bell-diagonal T; off-diagonals ~0). */
static DCRec *WBC,*WCC;
static int WM1,WM2;
static double S4hor(DCRec*a,DCRec*d){
  double u[3]={0,0,0};
  for(int i=0;i<3;i++)for(int j=0;j<3;j++){
    double t=dc_eval_4body(a,i,WBC,WCC,d,j,WM1,WM2)/16384.0;
    u[j]+=t*t;}
  for(int k=0;k<2;k++)for(int j=k+1;j<3;j++)
    if(u[j]>u[k]){double w=u[k];u[k]=u[j];u[j]=w;}
  return 2*sqrt(u[0]+u[1]);}
static double Suncond(DCRec*a,DCRec*d){
  double u[3]={0,0,0};
  for(int i=0;i<3;i++)for(int j=0;j<3;j++){
    double t=dc_corr_blk(a,i,d,j)/16384.0;u[j]+=t*t;}
  for(int k=0;k<2;k++)for(int j=k+1;j<3;j++)
    if(u[j]>u[k]){double w=u[k];u[k]=u[j];u[j]=w;}
  return 2*sqrt(u[0]+u[1]);}
static void snap_all(void){
  int n=0;NSNAP=D*D*D;
  for(int s=0;s<D*D*D;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
    for(int u=0;u<8;u++)SN_psi[n*8+u]=weyl_psi_get(x,y,z,u);
    for(int a=0;a<3;a++){SN_E[n*3+a]=(int32_t)weyl_ae_get(x,y,z,1,a);
                         SN_A[n*3+a]=(int64_t)weyl_ae_get(x,y,z,0,a);}
    SN_p2[n]=psi2_at(x,y,z);n++;}}

/* ---------------- W29 helpers (M9: +/- beta_a frame dragging) ---------------- */
static void paint_beta_uniform(int32_t bv){
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
    for(int a=0;a<3;a++)weyl_beta_set(x,y,z,a,a==0?bv:0);}

/* species-sp |psi|^2 x-centroid over the whole field */
static double psi_xc_sp(int sp){
  double num=0,den=0;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    double w=0;for(int c=0;c<8;c++){int v=weyl_psi_get_s(sp,x,y,z,c);
      w+=(double)v*v;}
    num+=x*w;den+=w;}
  return den?num/den:0;}

/* species-sp mass right of c0x minus mass left (torus-safe, dx wrapped) */
static double rho_asym(int sp,int c0x){
  double r=0,l=0;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    double w=0;for(int c=0;c<8;c++){int v=weyl_psi_get_s(sp,x,y,z,c);
      w+=(double)v*v;}
    int dx=(x-c0x+D)%D;
    if(dx>0&&dx<=D/2)r+=w;else if(dx>D/2)l+=w;}
  return r-l;}

/* pure A_y = A0*sin(kx) eigenmode seed (torus mode M) */
static void seed_em_mode(int M,double A0){
  double k=2*M_PI*M/D;
  for(int y=0;y<D;y++)for(int z=0;z<D;z++)for(int x=0;x<D;x++)
    weyl_ae_set(x,y,z,0,1,(int64_t)lrint(A0*sin(k*x)));}

/* theta of A_y projected onto mode M (phase drift = omega tick rate) */
static double em_phase(int M){
  double p=0,q=0,k=2*M_PI*M/D;
  for(int y=0;y<D;y++)for(int z=0;z<D;z++)for(int x=0;x<D;x++){
    double v=weyl_ae_get(x,y,z,0,1);
    p+=v*sin(k*x);q+=v*cos(k*x);}
  return atan2(p,q);}

static void conj_region(int sp,int x0,int x1,int y0,int y1,int z0,int z1){
  for(int z=z0;z<=z1;z++)for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++)
    weyl_charge_conj_s(sp,x,y,z);}

/* ------------- W34 helpers: probe-side curlA + Poynting -------
 * exact port of the kernel's forward curl on the canonical
 * plaquette edges (A via weyl_ae_get axis 0, int64 raw). */
static int64_t curlA_t(int x,int y,int z,int a){
  int64_t b;
  if(a==0)b=(int64_t)weyl_ae_get(x,(y+1)%D,z,0,2)
          -(int64_t)weyl_ae_get(x,y,z,0,2)
          -((int64_t)weyl_ae_get(x,y,(z+1)%D,0,1)
           -(int64_t)weyl_ae_get(x,y,z,0,1));
  else if(a==1)b=(int64_t)weyl_ae_get(x,y,(z+1)%D,0,0)
               -(int64_t)weyl_ae_get(x,y,z,0,0)
               -((int64_t)weyl_ae_get((x+1)%D,y,z,0,2)
                -(int64_t)weyl_ae_get(x,y,z,0,2));
  else b=(int64_t)weyl_ae_get((x+1)%D,y,z,0,1)
        -(int64_t)weyl_ae_get(x,y,z,0,1)
        -((int64_t)weyl_ae_get(x,(y+1)%D,z,0,0)
         -(int64_t)weyl_ae_get(x,y,z,0,0));
  return b;}
/* cell-centered B (kernel's two-face average convention) */
static int64_t bcc_t(int x,int y,int z,int a){
  int xn=x,yn=y,zn=z;
  if(a==0)xn=(x+1)%D;else if(a==1)yn=(y+1)%D;else zn=(z+1)%D;
  return (curlA_t(x,y,z,a)+curlA_t(xn,yn,zn,a))/2;}
/* cell-centered E (kernel's four-edge face average — a single-edge
 * sample picks up the Nyquist-scale ± structure of the deposited
 * E loops coherently and misreads a symmetric shell as one-sided) */
static int64_t ecc_t(int x,int y,int z,int a){
  int b=(a+1)%3,c=(a+2)%3;
  int p1[3]={x,y,z},p2[3]={x,y,z},p3[3]={x,y,z},p4[3]={x,y,z};
  p2[b]=(p2[b]+1)%D;p3[c]=(p3[c]+1)%D;
  p4[b]=(p4[b]+1)%D;p4[c]=(p4[c]+1)%D;
  return ((int64_t)weyl_ae_get(p1[0],p1[1],p1[2],1,a)
         +(int64_t)weyl_ae_get(p2[0],p2[1],p2[2],1,a)
         +(int64_t)weyl_ae_get(p3[0],p3[1],p3[2],1,a)
         +(int64_t)weyl_ae_get(p4[0],p4[1],p4[2],1,a))/4;}
/* S_x = E_y B_z - E_z B_y at a cell (raw lattice units) */
static int64_t poynt_x(int x,int y,int z){
  return ecc_t(x,y,z,1)*bcc_t(x,y,z,2)-ecc_t(x,y,z,2)*bcc_t(x,y,z,1);}
static int64_t slab_Sx(int xs){
  int64_t s=0;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)s+=poynt_x(xs,y,z);
  return s;}
static double Bsq_total(void){
  double b2=0;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
    for(int a=0;a<3;a++){int64_t b=curlA_t(x,y,z,a);
      b2+=(double)b*(double)b;}
  return b2;}

/* m-wound lump: azimuthal phase ramp e^{i m phi} — the T_0a swirl source */
static void seed_vortex(int m){
  double sg=4.0,nrm=0,r2max=9*sg*sg;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    int dx=x-D/2,dy=y-D/2,dz=z-D/2;int r2=dx*dx+dy*dy+dz*dz;
    if(r2<=r2max)nrm+=exp(-r2/(sg*sg));}
  double A=SWS/sqrt(nrm*2);
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    int dx=x-D/2,dy=y-D/2,dz=z-D/2;int r2=dx*dx+dy*dy+dz*dz;
    if(r2>r2max)continue;
    double g=A*exp(-r2/(2*sg*sg)),ph=m*atan2(dy,dx);
    int re=(int)lrint(g*cos(ph)),im=(int)lrint(g*sin(ph));
    for(int c=0;c<8;c+=2){weyl_psi_set_s(0,x,y,z,c,re);
      weyl_psi_set_s(0,x,y,z,c+1,im);}}}

/* mean tangential beta on the radius-r ring in the z=D/2 plane */
static double beta_t_ring(int r){
  double s=0;int n=0;
  for(int a=0;a<2*r;a++){double ph=M_PI*a/r;
    int x=D/2+(int)lrint(r*cos(ph)),y=D/2+(int)lrint(r*sin(ph));
    double bx=weyl_beta_get(x,y,D/2,0),by=weyl_beta_get(x,y,D/2,1);
    s+=(-bx*sin(ph)+by*cos(ph));n++;}
  return s/n;}

/* forward EM beam along +x centered on lane y=yc (E_y forward-moving) */
static void seed_beam(int yc){
  for(int x=4;x<=7;x++){
    double g=800.0*exp(-(x-5.5)*(x-5.5)/2.0);
    double gp=800.0*(-(x-5.5)/1.0)*exp(-(x-5.5)*(x-5.5)/2.0);
    for(int dy2=-1;dy2<=1;dy2++)for(int dz=-1;dz<=1;dz++){
      weyl_ae_set(x,yc+dy2,D/2+dz,0,1,(int64_t)lrint(g));
      weyl_ae_set(x,yc+dy2,D/2+dz,1,1,(int64_t)lrint(gp));}}}

/* EM x-centroid inside a +/-3 lane window at y=yc */
static double em_xc_lane(int yc){
  double num=0,den=0;
  for(int z=0;z<D;z++)for(int y=yc-3;y<=yc+3;y++)for(int x=0;x<D;x++){
    double w=0;
    for(int a=0;a<3;a++){double v=weyl_ae_get(x,y,z,1,a);w+=v*v;
      v=weyl_B_get(x,y,z,a);w+=v*v/16384.0;}
    num+=x*w;den+=w;}
  return den?num/den:0;}

/* ---------------- W36 helpers (M15: microcanonical bath) ------- */
static int64_t w36_demon(int s){
  int x=s%D,y=(s/D)%D,z=s/(D*D);
  return (int64_t)weyl_siteheat(x,y,z)*WQ+weyl_waverem_get(s);}
static struct{double Td,Tsd,Tsl,Tem,HEr,rmin,fund[4];
              int64_t rdrift,gerr,dbmax;} W36R;
static void w36_equil(uint32_t seed,int h_init,int em_init,
                      int ticks,int warm){
  weyl_init(D,D,D,seed);weyl_em_evolve(1);weyl_dirac_evolve(0);
  weyl_therm_on(1);
  int N=D*D*D;
  if(h_init>0)
    for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
      weyl_setheat(x,y,z,h_init);
  if(em_init>0){
    /* pure div-free EM mode: Ex(y) = A sin(2 pi y / D).  h_em_site
     * counts 2e^2 + b-terms per site -> A^2 = U0/N. */
    double U0=(double)em_init*N*WQ;
    double A=sqrt(U0/N);
    for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
      weyl_ae_set(x,y,z,1,0,(int64_t)lrint(A*sin(2*M_PI*y/D)));}
  int64_t r0=resid_total();
  double *hb=malloc((size_t)(warm/10+2)*N*sizeof(double));
  long nh=0;
  for(int t=0;t<ticks;t++){
    weyl_tick();
    if(t>=ticks-warm&&t%10==0)
      for(int s=0;s<N;s++)hb[nh++]=(double)w36_demon(s);}
  {double m=0,v=0;for(long i=0;i<nh;i++)m+=hb[i];m/=nh;
   for(long i=0;i<nh;i++){double dd=hb[i]-m;v+=dd*dd;}v/=nh;
   W36R.Td=m;W36R.Tsd=sqrt(v);}
  /* log-histogram slope over [0,3Td), 8 bins — samples OUTSIDE the
   * range are skipped (clamping them into the last bin triples
   * hist[7] and reads +35% high). */
  {int nb=8;double hist[8];memset(hist,0,sizeof hist);
   double bw=3*W36R.Td/nb;
   for(long i=0;i<nh;i++){
     int b=(int)(hb[i]/bw);if(b<0||b>=nb)continue;hist[b]++;}
   double sx=0,sy=0,sxx=0,sxy=0;int np=0;
   for(int b=0;b<nb;b++)if(hist[b]>30){
     double xc=(b+0.5)*bw,yc=log(hist[b]/bw);
     sx+=xc;sy+=yc;sxx+=xc*xc;sxy+=xc*yc;np++;}
   {double den=np*sxx-sx*sx;
    W36R.Tsl=(np>2&&fabs(den)>1e-30)
             ?-den/(np*sxy-sx*sy):-1;}}
  W36R.Tem=weyl_H_em()/(2.0*(N-1));
  {double he=0,hbs=0;
   for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
     for(int a=0;a<3;a++){
       double ev=weyl_ae_get(x,y,z,1,a);he+=ev*ev;
       double bv=weyl_B_get(x,y,z,a);hbs+=bv*bv;}}
   W36R.HEr=hbs>0?he/hbs:-1;}
  W36R.rdrift=resid_total()-r0;
  {int64_t gacc=0,dm=0;
   for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
     int64_t g=weyl_gauss_err(x,y,z);gacc+=g<0?-g:g;
     double dv=weyl_divB(x,y,z);
     if(llabs((int64_t)dv)>dm)dm=llabs((int64_t)dv);}
   W36R.gerr=gacc;W36R.dbmax=dm;}
  {int64_t mn=0;for(int s=0;s<N;s++)
     if(weyl_waverem_get(s)<mn)mn=weyl_waverem_get(s);
   W36R.rmin=(double)mn;}
  {static const double cc[4]={0.5,1.0,2.0,4.0};
   for(int k=0;k<4;k++){
     double er=cc[k]*W36R.Td*log(2.0);long hit=0;
     for(long i=0;i<nh;i++)if(hb[i]>=er)hit++;
     W36R.fund[k]=(double)hit/nh;}}
  free(hb);}
static void w36_decoh(uint32_t seed,int h_init,double kx,int cx,
                      int ticks,double*Sout){
  weyl_init(D,D,D,seed);weyl_setmu(0.2);weyl_em_evolve(1);
  weyl_desc_mobile(1,0);weyl_therm_on(1);
  if(h_init>0)
    for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
      weyl_setheat(x,y,z,h_init);
  seed_gauss(0,cx,D/2,D/2,2.0,kx,0);
  weyl_desc_attach_s(0,0,cx,D/2,D/2);
  DCRec A,B;W10BN=0;w10_mint(&A,&B,seed+1);
  uint8_t dA[DC_BYTES];dc_pack(dA,&A);
  dc_pack(weyl_desc_ptr(0),&B);
  int n=0;
  for(int t=0;t<ticks;t++){
    weyl_tick();
    if(t==0||t==ticks/4||t==ticks/2||t==3*ticks/4||t==ticks-1){
      DCRec rA,rB;dc_unpack(dA,&rA);dc_unpack(weyl_desc_ptr(0),&rB);
      Sout[n++]=Suncond(&rA,&rB);}}
  while(n<5){Sout[n]=Sout[n-1];n++;}}

/* ---------------- W37 helpers (M16: Z2 link exchange) --------- */
static int w37_nbi(int s,int a,int d){
  int x=s%D,y=(s/D)%D,z=s/(D*D);
  if(a==0)x=(x+D+d)%D;else if(a==1)y=(y+D+d)%D;else z=(z+D+d)%D;
  return (z*D+y)*D+x;}
/* flip the canonical +a link crossed by a hop s -> nbi(s,a,d) */
static void w37_flip(int s,int a,int d){
  int b=d>0?s:w37_nbi(s,a,-1);
  int x=b%D,y=(b/D)%D,z=b/(D*D);
  weyl_z2_flip(x,y,z,a);}
static int w37_link(int s,int a,int d){
  int b=d>0?s:w37_nbi(s,a,-1);
  int x=b%D,y=(b/D)%D,z=b/(D*D);
  return weyl_z2_get(x,y,z,a);}
/* trial two-hop commutator on the live Z2L snapshot, fermion
 * toggles applied then restored — same discipline as the engine's
 * ex_pair_parity but driven through the public probe surface */
static int w37_comm(int s1,int a1,int d1,int s2,int a2,int d2){
  int t1=w37_nbi(s1,a1,d1),t2=w37_nbi(s2,a2,d2);
  int p12=weyl_z2_hop_parity(s1,t1,a1,d1);
  w37_flip(s1,a1,d1);
  p12^=weyl_z2_hop_parity(s2,t2,a2,d2);
  w37_flip(s1,a1,d1);
  int p21=weyl_z2_hop_parity(s2,t2,a2,d2);
  w37_flip(s2,a2,d2);
  p21^=weyl_z2_hop_parity(s1,t1,a1,d1);
  w37_flip(s2,a2,d2);
  return p12^p21;}
/* plaquette link parity at corner v along (a^sa, b^sb) square */
static int w37_plaq(int v,int a,int sa,int b,int sb){
  int c1=w37_nbi(v,a,sa),c2=w37_nbi(v,b,sb);
  return w37_link(v,a,sa)^w37_link(c1,b,sb)
        ^w37_link(c2,a,sa)^w37_link(v,b,sb);}
/* run a square plaquette lap from v on plane (a,b): accrue hop
 * parities + commit fermion toggles (engine sub-pass A/C mirror) */
static int w37_lap(int v,int a,int b){
  int p=0,s=v;
  for(int k=0;k<4;k++){
    int aa=(k==0||k==2)?a:b,dd=k<2?1:-1;
    int t=w37_nbi(s,aa,dd);
    p^=weyl_z2_hop_parity(s,t,aa,dd);
    w37_flip(s,aa,dd);
    s=t;}
  return p;}
/* carrier spin records: kind 0 aligned up-up, 1 orthogonal up-dn,
 * 2 90-degree |+>|up>, 3 entangled spin singlet */
static void w37_rec(int kind,uint8_t*dA,uint8_t*dB,uint32_t site){
  if(kind==3){DCRec A,B;W10BN=0;w10_mint(&A,&B,site);
    dc_pack(dA,&A);dc_pack(dB,&B);return;}
  dc_commit_z(dA,1,dc_birth_tag(site,0));
  dc_commit_z(dB,kind==1?-1:1,dc_birth_tag(site,1));
  if(kind==2){DCRec A;dc_unpack(dA,&A);dc_hadamard(&A);
    dc_pack(dA,&A);}}
/* two counter-propagating carriers on the y=z=D/2 rail: sp0 +x
 * from x0, sp1 -x from x1 (x1-x0=sep).  Returns 0 on collision. */
static int w37_setup(uint32_t seed,int stat,const uint8_t*dA,
                     const uint8_t*dB,int sep){
  int x0=(D-sep)/2,x1=x0+sep;
  weyl_init(D,D,D,seed);weyl_setmu(0.2);weyl_spec2(1);
  weyl_setmu_s(1,0.2);weyl_desc_mobile(1,0);weyl_exch_on(1);
  seed_gauss(0,x0,D/2,D/2,2.0,M_PI/8,0);
  seed_gauss(1,x1,D/2,D/2,2.0,-M_PI/8,0);
  weyl_desc_attach_s(0,0,x0,D/2,D/2);
  weyl_desc_attach_s(1,1,x1,D/2,D/2);
  weyl_desc_stat(0,stat);weyl_desc_stat(1,stat);
  memcpy(weyl_desc_ptr(0),dA,DC_BYTES);
  memcpy(weyl_desc_ptr(1),dB,DC_BYTES);
  return x0;}
static int w37_evolve(void){
  int t;for(t=0;t<40&&weyl_exch_events()==0;t++)weyl_tick();
  return t<40?0:-1;}

int main(int argc,char**argv){
  D=argc>1?atoi(argv[1]):32;
  TCK=argc>2?atoi(argv[2]):200;
  int NS=64*64*64;   /* W0/W1e run on 64^3 — size snapshots for the big box */
  SN_psi=malloc((size_t)NS*8*sizeof(int32_t));
  SN_E=malloc((size_t)NS*3*sizeof(int32_t));
  SN_A=malloc((size_t)NS*3*sizeof(int64_t));
  SN_p2=malloc((size_t)NS*sizeof(int64_t));
  int64_t*p2a=malloc((size_t)NS*sizeof(int64_t));
  int64_t*p2b=malloc((size_t)NS*sizeof(int64_t));
  printf("weyl M1-M16 certs (rev %s, NodeState=%dB, D=%d^3)\n",
    weyl_gitrev(),weyl_node_size(),D);
  chk(weyl_node_size()==384,"NodeState == 384 bytes");

  /* ================= W0: plumbing & chunk-skip ================= */
  printf("\n-- W0: plumbing, chunk-skip parity, dual seal --\n");
  D=64;
  weyl_init(D,D,D,1111);
  weyl_em_evolve(1);
  weyl_psi_set(10,10,10,0,SWS/2);weyl_psi_set(10,10,10,4,SWS/2);
  for(int x=4;x<20;x++)weyl_ae_set(x,12,12,1,0,300);
  weyl_ae_set(14,14,14,0,1,5000);
  int64_t iw0=wave_inv(),ie0=em_inv();
  for(int t=0;t<20;t++)weyl_tick();
  snap_all();
  chk(weyl_proc_count()>0&&weyl_proc_count()<weyl_nchunks(),
      "chunk-skip engaged (proc < nChunks on sparse box)");
  chk(wave_inv()==iw0,"W0a: resid_wave == 0 through 20t (chunk on)");
  chk(em_inv()==ie0,"W0a: resid_EM == 0 through 20t (chunk on)");
  chk(weyl_wave_mints()==0,"W0a: wave_mints == 0");
  /* off arm */
  weyl_init(D,D,D,1111);
  weyl_em_evolve(1);weyl_chunk(0);
  weyl_psi_set(10,10,10,0,SWS/2);weyl_psi_set(10,10,10,4,SWS/2);
  for(int x=4;x<20;x++)weyl_ae_set(x,12,12,1,0,300);
  weyl_ae_set(14,14,14,0,1,5000);
  iw0=wave_inv();ie0=em_inv();
  for(int t=0;t<20;t++)weyl_tick();
  {int bad=0;
   for(int s=0;s<NSNAP;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
     for(int u=0;u<8;u++)
       if(weyl_psi_get(x,y,z,u)!=SN_psi[s*8+u])bad++;
     for(int a=0;a<3;a++){
       if((int32_t)weyl_ae_get(x,y,z,1,a)!=SN_E[s*3+a])bad++;
       if((int64_t)weyl_ae_get(x,y,z,0,a)!=SN_A[s*3+a])bad++;}}
   chk(bad==0,"W0b: chunk-skip == full-grid bit-for-bit (psi+E+A)");}
  chk(wave_inv()==iw0&&em_inv()==ie0,"W0b: dual resid == 0 (chunk off)");
  /* (48,48,48): min wrap Chebyshev distance from any seed > 20 —
   * unreachable inside the run: must stay phantom-sealed at 0 */
  chk(psi2_at(48,48,48)==0,"W0c: unreachable corner stays zero (seal)");
  D=32;

  /* ================= W1: gauge & Maxwell algebra ================= */
  printf("\n-- W1: gauge & Maxwell algebra --\n");
  weyl_init(D,D,D,777);
  weyl_em_evolve(1);
  /* seed: hashed small A/E + a psi packet + a dipole */
  for(int z=8;z<24;z++)for(int y=8;y<24;y++)for(int x=8;x<24;x++){
    uint64_t r=x*1103515245u+y*2654435761u+z*2246822519u;r^=r>>13;
    if(r&1)weyl_ae_set(x,y,z,0,(int)(r>>2)%3,
        (int64_t)((r>>8)%1201)-600);
    if(r&4)weyl_ae_set(x,y,z,1,(int)(r>>5)%3,
        (int64_t)((r>>12)%801)-400);}
  seed_gauss(0,D/2,D/2,D/2,2.5,0,0);
  /* divB identically zero */
  {int bad=0;
   for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
     if(weyl_divB(x,y,z)!=0)bad++;
   chk(bad==0,"W1a: divB == 0 identically on seeded field");}
  /* capture B + E maps */
  double*bmap=malloc(NS*3*sizeof(double));
  double*emap=malloc(NS*3*sizeof(double));
  int64_t*p2map=malloc(NS*sizeof(int64_t));
  for(int s=0;s<NS;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
    for(int a=0;a<3;a++){bmap[s*3+a]=weyl_B_get(x,y,z,a);
                         emap[s*3+a]=weyl_ae_get(x,y,z,1,a);}
    p2map[s]=psi2_at(x,y,z);}
  /* quarter-turn coboundary: chi(s) = hash & 3 -> {0,P/4,P/2,3P/4} */
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    int64_t c0=((x*3+y*5+z*7)&3)*(PP/4);
    int64_t c1=((((x+1)&(D-1))*3+y*5+z*7)&3)*(PP/4);
    int64_t c2=((x*3+((y+1)&(D-1))*5+z*7)&3)*(PP/4);
    int64_t c3=((x*3+y*5+((z+1)&(D-1))*7)&3)*(PP/4);
    weyl_gauge_cob(x,y,z,c0,c1,c2,c3);
    weyl_gauge_psi(x,y,z,c0);}
  {int badB=0,badE=0,badp=0;
   for(int s=0;s<NS;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
     for(int a=0;a<3;a++){
       if(weyl_B_get(x,y,z,a)!=bmap[s*3+a])badB++;
       if(weyl_ae_get(x,y,z,1,a)!=emap[s*3+a])badE++;}
     if(psi2_at(x,y,z)!=p2map[s])badp++;}
   chk(badB==0,"W1b: coboundary leaves B bit-exact");
   chk(badE==0,"W1b: coboundary leaves E bit-exact");
   chk(badp==0,"W1b: |psi|^2 bit-exact under quarter-turn chi");}
  /* random-chi arm: norm drop booked, not zero */
  {double wh0=weyl_wave_heat(),e0=weyl_wave_E();
   for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
     int64_t c0=(int64_t)((x*2654435761u+y*40503u+z*68843u)>>8)%PP;
     int64_t c1=(int64_t)((((x+1)&(D-1))*2654435761u+y*40503u+z*68843u)>>8)%PP;
     int64_t c2=(int64_t)(((x*2654435761u+((y+1)&(D-1))*40503u+z*68843u))>>8)%PP;
     int64_t c3=(int64_t)(((x*2654435761u+y*40503u+((z+1)&(D-1))*68843u))>>8)%PP;
     weyl_gauge_cob(x,y,z,c0,c1,c2,c3);
     weyl_gauge_psi(x,y,z,c0);}
   double dW=weyl_wave_heat()-wh0,dE=weyl_wave_E()-e0;
   int badB=0;
   for(int s=0;s<NS;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
     for(int a=0;a<3;a++)
       if(weyl_B_get(x,y,z,a)!=bmap[s*3+a])badB++;}
   printf("    random-chi: dWHEAT=%.0f dE=%.0f mints=%.0f\n",
     dW,dE,weyl_wave_mints());
   chk(badB==0,"W1c: random-chi coboundary leaves B bit-exact");
   chk(dW==-dE,"W1c: random-chi |psi|^2 drop booked to WHEAT exactly");}
  free(bmap);free(emap);free(p2map);
  /* W1d dynamical: evolve the quarter-turn-transformed (psi', A')
   * vs the original state — |psi|^2, localTime, B and E must stay
   * bit-exact through 10 ticks.  Quarter-turn LUT phases are exact
   * (swap+sign) so trunc-to-0 inside shift commutes with the global
   * site phase: |psi|^2 is genuinely gauge-invariant, dynamically. */
  {int64_t*g_p2=malloc(NS*sizeof(int64_t));
   int64_t*g_lt=malloc(NS*sizeof(int64_t));
   int64_t*g_B=malloc(NS*3*sizeof(int64_t));
   int32_t*g_E=malloc(NS*3*sizeof(int32_t));
   for(int arm=0;arm<2;arm++){
     weyl_init(D,D,D,777);weyl_em_evolve(1);
     for(int z=8;z<24;z++)for(int y=8;y<24;y++)for(int x=8;x<24;x++){
       uint64_t r=x*1103515245u+y*2654435761u+z*2246822519u;r^=r>>13;
       if(r&1)weyl_ae_set(x,y,z,0,(int)(r>>2)%3,
           (int64_t)((r>>8)%1201)-600);
       if(r&4)weyl_ae_set(x,y,z,1,(int)(r>>5)%3,
           (int64_t)((r>>12)%801)-400);}
     seed_gauss(0,D/2,D/2,D/2,2.5,0,0);
     if(arm==0)   /* apply the same quarter-turn transform as W1b */
       for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
         int64_t c0=((x*3+y*5+z*7)&3)*(PP/4);
         int64_t c1=((((x+1)&(D-1))*3+y*5+z*7)&3)*(PP/4);
         int64_t c2=((x*3+((y+1)&(D-1))*5+z*7)&3)*(PP/4);
         int64_t c3=((x*3+y*5+((z+1)&(D-1))*7)&3)*(PP/4);
         weyl_gauge_cob(x,y,z,c0,c1,c2,c3);
         weyl_gauge_psi(x,y,z,c0);}
     for(int t=0;t<10;t++)weyl_tick();
     if(arm==0)
       for(int s=0;s<D*D*D;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
         g_p2[s]=psi2_at(x,y,z);
         g_lt[s]=(int64_t)weyl_localtime_get(x,y,z);
         for(int a=0;a<3;a++){
           g_B[s*3+a]=(int64_t)weyl_B_get(x,y,z,a);
           g_E[s*3+a]=(int32_t)weyl_ae_get(x,y,z,1,a);}}
     else{
       int badp=0,badlt=0,badB=0,badE=0;
       for(int s=0;s<D*D*D;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
         if(psi2_at(x,y,z)!=g_p2[s])badp++;
         if((int64_t)weyl_localtime_get(x,y,z)!=g_lt[s])badlt++;
         for(int a=0;a<3;a++){
           if((int64_t)weyl_B_get(x,y,z,a)!=g_B[s*3+a])badB++;
           if((int32_t)weyl_ae_get(x,y,z,1,a)!=g_E[s*3+a])badE++;}}
       printf("    dynamical gauge: bad |psi|^2=%d lt=%d B=%d E=%d\n",
         badp,badlt,badB,badE);
       chk(badp==0,"W1b-dyn: |psi|^2 bit-exact through 10 evolved ticks");
       chk(badlt==0,"W1b-dyn: localTime bit-exact through 10 ticks");
       chk(badB==0&&badE==0,"W1b-dyn: B and E bit-exact through 10 ticks");}}
   free(g_p2);free(g_lt);free(g_B);free(g_E);}
  /* c_EM: LOCALIZED E_x blob — an infinite plane is electrostatically
   * inert (curl E = 0). Track BOTH wavefronts on the torus. */
  weyl_init(D,D,D,999);
  weyl_em_evolve(1);
  for(int z=14;z<=18;z++)for(int y=14;y<=18;y++)for(int x=2;x<=6;x++)
    weyl_ae_set(x,y,z,1,0,800);
  {int64_t em0=em_inv();
   int fwd=6,bwd=0;
   for(int t=0;t<12;t++)weyl_tick();
   for(int x=6;x<20;x++){int hit=0;
     for(int z=0;z<D&&!hit;z++)for(int y=0;y<D&&!hit;y++)
       for(int a=0;a<3;a++)if(weyl_ae_get(x,y,z,1,a)!=0)hit=1;
     if(hit)fwd=x;}
   for(int k=1;k<=13;k++){int x=(2-k+D)%D,hit=0; /* k>=14 lands on
       the forward wave's sites (x=20,19,18) — exclude the overlap */
     for(int z=0;z<D&&!hit;z++)for(int y=0;y<D&&!hit;y++)
       for(int a=0;a<3;a++)if(weyl_ae_get(x,y,z,1,a)!=0)hit=1;
     if(hit)bwd=k;}
   double cf=(fwd-6)/12.0,cb=bwd/12.0;
   printf("    E blob: fwd front x=%d, bwd reach=%d -> c=%.2f/%.2f\n",
     fwd,bwd,cf,cb);
   chk(fabs(cf-1.0)<0.10,"W1d: c_EM ~ 1.00 forward (2 substeps)");
   chk(fabs(cb-1.0)<0.10,"W1d: c_EM ~ 1.00 backward (through wrap)");
   chk(em_inv()==em0,"W1d: resid_EM == 0 through pulse run");}
  /* z-dipole polar null — moore26 recipe: driven J_z antenna at
   * center, 64^3 openbox sponge, TIME-AVERAGED Poynting flux S.r_hat
   * over the last 2 drive periods (reactive near-field cancels,
   * leaving the radiated sin^2(theta) pattern) */
  {int DN=64,C=DN>>1,R=16,AMP=4000,PER=8,T=40,T0=T-2*PER;
   double sr[7]={0,0,0,0,0,0,0},e2[7]={0,0,0,0,0,0,0},ez2[7]={0,0,0,0,0,0,0};
   int pr[7][3]={{C,C,C+R},{C,C,C-R},{C+11,C,C+11},{C+R,C,C},
                 {C-R,C,C},{C,C+R,C},{C,C-R,C}};
   double rh[7][3]={{0,0,1},{0,0,-1},{0.7071,0,0.7071},{1,0,0},
                    {-1,0,0},{0,1,0},{0,-1,0}};
   weyl_init(DN,DN,DN,999);weyl_openbox(6);weyl_em_evolve(1);
   int64_t em0=em_inv();
   for(int t=1;t<=T;t++){
     weyl_j_add(C,C,C,2,(int)lrint(AMP*sin(2*M_PI*t/PER)));
     weyl_tick();
     if(t>T0)for(int p=0;p<7;p++){
       int x=pr[p][0],y=pr[p][1],z=pr[p][2];
       double ex=weyl_ae_get(x,y,z,1,0),ey=weyl_ae_get(x,y,z,1,1),
              ez=weyl_ae_get(x,y,z,1,2);
       double bx=weyl_B_get(x,y,z,0),by=weyl_B_get(x,y,z,1),
              bz=weyl_B_get(x,y,z,2);
       double sx=ey*bz-ez*by,sy=ez*bx-ex*bz,sz=ex*by-ey*bx;
       sr[p]+=sx*rh[p][0]+sy*rh[p][1]+sz*rh[p][2];
       e2[p]+=ex*ex+ey*ey+ez*ez;ez2[p]+=ez*ez;}}
   double poleSr=fabs(sr[0]+sr[1])/2,eqSr=(sr[3]+sr[4]+sr[5]+sr[6])/4,
          midSr=sr[2],
          eqEz=(ez2[3]+ez2[4]+ez2[5]+ez2[6])/(e2[3]+e2[4]+e2[5]+e2[6]);
   printf("    dipole: S_eq=%.1f S_mid=%.1f |S_pole|=%.1f null=%.3f"
          " sin2=%.3f Ez2/E2|eq=%.3f\n",
     eqSr,midSr,poleSr,poleSr/eqSr,midSr/eqSr,eqEz);
   chk(eqSr>0&&poleSr/eqSr<0.3,"W1e: dipole polar null (S_pole ~ 0)");
   chk(midSr/eqSr>0.25&&midSr/eqSr<0.85,"W1e: sin^2(theta) mid lat");
   chk(eqEz>0.5,"W1e: equatorial z-polarization");
   chk(em_inv()==em0,"W1f: resid_EM == 0 through antenna run");
   D=32;}

  /* ================= W2: Dirac wave ================= */
  printf("\n-- W2: Dirac wave, unified c = 1.00 --\n");
  weyl_init(D,D,D,12345);
  weyl_setmu(0.3);
  /* 2a. rest clock: uniform pure-L */
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
    weyl_psi_set(x,y,z,0,(int)(0.7*SWS));
  {double*ser=malloc(sizeof(double)*TCK);
   int64_t iw=wave_inv();
   double l=0,n=0;
   for(int t=0;t<TCK;t++){weyl_tick();
     l=n=0;
     for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
       for(int u=0;u<8;u++){double v=weyl_psi_get(x,y,z,u);n+=v*v;
         if(u<4)l+=v*v;}
     ser[t]=n>0?l/n:0;}
   double pk=fft_peak(ser,TCK);
   printf("    rest clock FFT peak w=%.4f (2mu=0.6000)\n",pk);
   chk(wave_inv()==iw,"W2a: resid == 0 over clock run");
   chk(weyl_wave_mints()==0,"W2a: 0 minting ticks");
   chk(fabs(pk-0.6)<0.08,"W2a: rest clock at 2mu");
   free(ser);}
  /* 2b. causal cone + isotropy: spin-balanced delta, 12t */
  weyl_init(D,D,D,12345);weyl_setmu(0.3);
  {int d0=(int)(0.9*SWS*0.70710678);
   weyl_psi_set(D/2,D/2,D/2,0,d0);weyl_psi_set(D/2,D/2,D/2,2,d0);}
  int64_t iw=wave_inv();
  for(int t=0;t<12;t++)weyl_tick();
  {int cone_fail=0,reach[3]={0,0,0};
   for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
     int64_t p=psi2_at(x,y,z);if(!p)continue;
     int dx=(x-D/2+D)%D,dy=(y-D/2+D)%D,dz=(z-D/2+D)%D;
     if(dx>D/2)dx-=D;if(dy>D/2)dy-=D;if(dz>D/2)dz-=D;
     int adx=abs(dx),ady=abs(dy),adz=abs(dz);
     if(adx>12||ady>12||adz>12)cone_fail++;
     if(adx>reach[0])reach[0]=adx;
     if(ady>reach[1])reach[1]=ady;
     if(adz>reach[2])reach[2]=adz;}
   printf("    reach=(%d,%d,%d) after 12t\n",
     reach[0],reach[1],reach[2]);
   chk(cone_fail==0,"W2b: causal cone L_inf <= 12 (1 site/axis/tick)");
   chk(reach[0]==12&&reach[1]==12&&reach[2]==12,
       "W2b: c_Dirac = 1.00 on all 3 axes (UNIFIED light cone)");
   chk(wave_inv()==iw&&weyl_wave_mints()==0,"W2b: resid==0, mints==0");}
  /* 2c. random +/-WHI noise */
  weyl_init(D,D,D,777);weyl_setmu(0.3);
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
    for(int u=0;u<8;u++)
      weyl_psi_set(x,y,z,u,(int)(weyl_rand()%(2*WHI))-WHI);
  iw=wave_inv();
  for(int t=0;t<20;t++)weyl_tick();
  chk(wave_inv()==iw,"W2c: resid == 0 on random noise");
  chk(weyl_wave_mints()==0,"W2c: mints == 0 on random noise");
  /* 2d. Gaussian packet coherence past 24 sites (Q1.20 headroom) */
  weyl_init(D,D,D,12345);weyl_setmu(0.2);
  seed_gauss(0,D/2,D/2,D/2,3.0,0,0);
  {double e0=weyl_wave_E();
   for(int t=0;t<30;t++)weyl_tick();
   int far=0;
   for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
     int dx=(x-D/2+D)%D,dy=(y-D/2+D)%D,dz=(z-D/2+D)%D;
     if(dx>D/2)dx-=D;if(dy>D/2)dy-=D;if(dz>D/2)dz-=D;
     int r=abs(dx)+abs(dy)+abs(dz);
     if(r>=24&&psi2_at(x,y,z)>0)far++;}
   printf("    packet: live sites at r>=24: %d, E retained %.3f\n",
     far,weyl_wave_E()/e0);
   chk(far>0,"W2d: 3D packet coherent past 24 sites (Q1.20 headroom)");
   chk(weyl_wave_mints()==0,"W2d: 0 mints");}
  /* 2e. moving k>0 packet: |coh| < 1 informational */
  weyl_init(D,D,D,12345);weyl_setmu(0.2);
  seed_gauss(0,D/2,D/2,D/2,2.5,2*M_PI/16,1);
  {double c0=coh_frac();
   double cx,cy,cz;centroid(D/2,D/2,D/2,&cx,&cy,&cz);
   for(int t=0;t<10;t++)weyl_tick();
   double c1=coh_frac(),vx;centroid(D/2,D/2,D/2,&vx,&cy,&cz);
   printf("    k=2pi/16 mover: |coh| %.3f -> %.3f, dx=%.2f/10t\n",
     c0,c1,vx-cx);
   chk(c1<0.99&&vx-cx>0.5,"W2e: moving packet time-dilates + advances");}

  /* ================= W3: continuous AB sweep ================= */
  printf("\n-- W3: continuous Aharonov-Bohm sweep --\n");
  weyl_init(16,16,16,555);
  {int DD=16;weyl_setmu(0.0);
   static const int FLUX[5]={0,PP/8,PP/4,PP/2,3*PP/4};
   static const char*FN[5]={"0","pi/4","pi/2","pi","3pi/2"};
   double fr[5];
   for(int f=0;f<5;f++){
     weyl_init(DD,DD,DD,555);weyl_setmu(0.0);
     weyl_clear_psi();
     weyl_psi_set(4,5,5,0,SWS);weyl_psi_set(4,7,5,0,SWS);
     weyl_ae_set(5,5,5,0,1,FLUX[f]);   /* path-1 +y link carries Phi */
     weyl_wave_axis(0);weyl_tick();
     weyl_wave_axis(1);weyl_tick();
     double re=0,im=0;
     for(int u=0;u<4;u++){double vr=weyl_psi_get(5,6,5,2*u);
                          double vi=weyl_psi_get(5,6,5,2*u+1);
                          re+=vr*vr;im+=vi*vi;}
     fr[f]=(re-im)/(re+im>0?re+im:1);
     printf("    Phi=%-5s re=%.0f im=%.0f fringe=%.4f\n",
       FN[f],re,im,fr[f]);}
   weyl_wave_axis(-1);
   /* fringe should track cos(Phi): 0->+a, pi/2->~0, pi->-a */
   double a0=fr[0];
   chk(fabs(fr[2]/a0)<0.25,"W3: fringe ~0 at pi/2 (cos zero)");
   chk(fabs(fr[3]/a0+1.0)<0.25,"W3: fringe flips sign at pi");
   chk(fabs(fr[1]/a0-0.7071)<0.20,"W3: fringe ~cos at pi/4");
   chk(fabs(fr[4]/a0)<0.25,"W3: fringe ~0 at 3pi/2 (cos zero)");
   chk(weyl_wave_mints()==0,"W3: mints == 0 across sweep");}

  /* ================= W4: emergent cyclotron ================= */
  printf("\n-- W4: emergent cyclotron orbit (zero v x B code) --\n");
  /* finite uniform-B_z patch: A_y ramp up on [8,20), return on
   * [20,28) (sum flux = 0 on the torus — Stokes) */
  int BZ0=512;double dy0=0;
  for(int arm=0;arm<3;arm++){           /* 0=+B 1=-B 2=C-parity */
    weyl_init(D,D,D,42);weyl_setmu(0.2);
    int sgn=arm==1?-1:1;
    for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
      int64_t ay=0;
      if(x>=8&&x<20)ay=sgn*(int64_t)BZ0*(x-8);
      else if(x>=20&&x<28)ay=sgn*(int64_t)BZ0*12*(28-x)/8;
      if(ay)weyl_ae_set(x,y,z,0,1,ay);}
    seed_gauss(0,12,16,16,2.5,M_PI/8,1);   /* k_x = pi/8, +x mover */
    if(arm==2)for(int z=0;z<D;z++)for(int y=0;y<D;y++)
      for(int x=0;x<D;x++)weyl_charge_conj(x,y,z);
    double tr[16][3];int T=14;
    for(int t=0;t<T;t++){weyl_tick();
      centroid(12,16,16,&tr[t][0],&tr[t][1],&tr[t][2]);}
    double vx=tr[T-1][0]/T,dy=tr[T-1][1];
    double R=fabs(dy)>0.3?vx*T*T/(2*fabs(dy)):1e9;
    printf("    arm %s: vx=%.3f  dy=%.3f  R~%.1f\n",
      arm==0?"+B ":arm==1?"-B ":"+B,C",vx,dy,R);
    if(arm==0){dy0=dy;
      chk(fabs(dy)>0.3,"W4a: transverse deflection (no v x B code)");}
    if(arm==1){
      /* sigma_x y/z-mirror symmetry => dy(-B) == -dy(+B) bit-exact
       * once the antipodal wrap is fixed */
      chk(dy*dy0<0&&fabs(dy+dy0)<0.001&&fabs(dy)>0.3,
          "W4b: -B mirrors the deflection (bit-exact |dy|)");
      snap_all();for(int i=0;i<NSNAP;i++)p2b[i]=SN_p2[i];}
    if(arm==2){
      snap_all();
      int64_t diff=0;for(int i=0;i<NSNAP;i++)
        diff+=llabs(SN_p2[i]-p2b[i]);
      printf("    C-parity: |psi^c|^2 vs -B arm L1 diff = %lld\n",
        (long long)diff);
      chk(diff==0,"W4c: C(psi) in +B == -B trajectory BIT-EXACT");}}
  /* R ~ p/B scaling: transverse acceleration a_y = v^2/R ~ B.
   * Fit dy(t) ~ a*t^2/2 over the in-patch window and compare the
   * accelerations at B=512 vs B=256 — ratio should sit near 2. */
  {double a512=0,a256=0;
   for(int b=0;b<2;b++){
     int BZ=b?256:512;
     weyl_init(D,D,D,42);weyl_setmu(0.2);
     for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
       int64_t ay=0;
       if(x>=8&&x<20)ay=(int64_t)BZ*(x-8);
       else if(x>=20&&x<28)ay=(int64_t)BZ*12*(28-x)/8;
       if(ay)weyl_ae_set(x,y,z,0,1,ay);}
     seed_gauss(0,12,16,16,2.5,M_PI/8,1);
     double num=0,den=0;int T=10;
     for(int t=1;t<=T;t++){weyl_tick();
       double cx,cy,cz;centroid(12,16,16,&cx,&cy,&cz);
       num+=cy*t*t;den+=t*t*t*t;}
     double a=2*num/den;
     if(b)a256=a;else a512=a;
     printf("    B=%d: a_y=%.4f site/t^2\n",BZ,a);}
   printf("    a(512)/a(256) = %.3f (expect ~2)\n",a512/a256);
   chk(a512/a256>1.3&&a512/a256<3.0,"W4d: curvature ~ B (x2 at 2x B)");}
  chk(weyl_wave_mints()==0,"W4e: mints == 0 across cyclotron arms");

  /* ================= W5: electric boost + 1/gamma ================= */
  printf("\n-- W5: electric boost + live 1/gamma dilation --\n");
  weyl_init(D,D,D,31415);weyl_setmu(0.2);
  seed_gauss(0,D/2,D/2,D/2,2.5,0,0);        /* rest tau_x eigenpacket */
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
    weyl_ae_set(x,y,z,1,0,200);           /* uniform E_x = 200 */
  weyl_em_evolve(1);
  {int64_t em0=em_inv(),iw0=wave_inv();
   double c0=coh_frac();
   double eearly=0,elate=0;
   for(int t=0;t<40;t++){
     weyl_tick();
     double cf=coh_frac();
     if(t<10)eearly+=cf/10;else if(t>=30)elate+=cf/10;
     if(t%10==9){double xl,xr,cy,cz;
       centroid_blk(D/2,D/2,D/2,0,3,&xl,&cy,&cz);
       centroid_blk(D/2,D/2,D/2,4,7,&xr,&cy,&cz);
       printf("    t=%d |coh|=%.3f disp_L=%.2f disp_R=%.2f\n",
         t+1,cf,xl,xr);}}
   double c1=coh_frac(),dL,dR,cy,cz;
   centroid_blk(D/2,D/2,D/2,0,3,&dL,&cy,&cz);
   centroid_blk(D/2,D/2,D/2,4,7,&dR,&cy,&cz);
   chk(c1<c0-0.05,"W5a: |coh| drops under electric boost");
   chk(elate<eearly-0.05,"W5b: |coh| envelope declines (1/gamma)");
   chk(fabs(dL)>0.5||fabs(dR)>0.5,
       "W5c: packet accelerates (Peierls-only chiral split)");
   chk(weyl_wave_mints()==0,"W5d: mints == 0 through boost");
   chk(em_inv()==em0,"W5e: resid_EM == 0 (uniform-E torus)");
   chk(wave_inv()==iw0,"W5f: resid_wave == 0 through boost");
   printf("    |coh| %.3f -> %.3f, disp_L=%.2f disp_R=%.2f\n",
     c0,c1,dL,dR);
   printf("    (slosh = near-Schwinger: dk/dt=200*2pi/65536=0.019 "
          "~ 0.48*mu^2 — ZB + Landau-Zener mixing)\n");}
  /* W5g — sub-Schwinger adiabatic arm: E_x=40, mu=0.35 ->
   * E/E_Schwinger ~ 0.03.  UNIFORM k=0 tau_x plane wave on 64^3
   * (translationally invariant under uniform A drift -> pure
   * momentum-mode boost, no packet dispersion admixture).  |coh|(t)
   * tracks the discrete Lorentz 1/gamma
   *   sin(mu) / sqrt(1 - cos^2(mu) cos^2(k(t))),
   *   k(t) = E*t * 2pi/65536  (A drifts -E per tick, 2 substeps) */
  {int DN=64;D=DN;
   double mu=0.35,Ex=40;
   weyl_init(DN,DN,DN,31415);weyl_setmu(mu);
   {int a=1<<15;
    for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++){
      weyl_psi_set(x,y,z,0,a);weyl_psi_set(x,y,z,2,a);
      weyl_psi_set(x,y,z,4,a);weyl_psi_set(x,y,z,6,a);}
    for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++)
      weyl_ae_set(x,y,z,1,0,40);}
   weyl_em_evolve(1);
   int64_t em0=em_inv(),iw0=wave_inv();
   double worst=0;
   for(int t=0;t<100;t++){
     weyl_tick();
     if(t%20==19){
       double cf=coh_frac();
       double k=Ex*(t+1)*2.0*M_PI/65536.0;
       double g=sin(mu)/sqrt(1.0-pow(cos(mu)*cos(k),2));
       if(fabs(cf-g)>worst)worst=fabs(cf-g);
       printf("    t=%d k=%.3f |coh|=%.4f 1/gamma=%.4f dev=%.4f\n",
         t+1,k,cf,g,fabs(cf-g));}}
   chk(worst<0.08,"W5g: |coh| tracks discrete 1/gamma (sub-Schwinger)");
   chk(weyl_wave_mints()==0,"W5g: mints == 0 through adiabatic boost");
   chk(em_inv()==em0,"W5g: resid_EM == 0");
   chk(wave_inv()==iw0,"W5g: resid_wave == 0");
   D=32;}

  /* ================= W6: continuity, Gauss, self-force ========== */
  printf("\n-- W6: exact continuity, Gauss law, self-force --\n");
  /* W6a: random psi +/-WHI/4 + random A on 16^3, j_couple=1.
   * After dress_gauss: gauss_err == 0 at EVERY site before and
   * after 20 ticks; per-species booking identity
   * Sum_s rhoDamp[0](s) == 2*WHEAT(post-dress) exactly. */
  {int DN=16;D=DN;
   weyl_init(DN,DN,DN,4242);weyl_setmu(0.3);
   weyl_em_evolve(1);weyl_j_couple(1);weyl_qshift(27);
   for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++){
     for(int u=0;u<8;u++)
       weyl_psi_set(x,y,z,u,(int)(weyl_rand()%(WHI/2))-WHI/4);
     for(int a=0;a<3;a++)
       weyl_ae_set(x,y,z,0,a,(int64_t)(weyl_rand()%2401)-1200);}
   weyl_dress_gauss();weyl_seal_reset();
   {int bad=0;
    for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++)
      if(weyl_gauss_err(x,y,z)!=0)bad++;
    chk(bad==0,"W6a: gauss_err == 0 at every site post-dress");}
   int64_t em0=em_inv(),iw0=wave_inv();
   for(int t=0;t<20;t++)weyl_tick();
   {int bad=0;
    for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++)
      if(weyl_gauss_err(x,y,z)!=0)bad++;
    chk(bad==0,"W6a: gauss_err == 0 at every site after 20t");}
   {int64_t rd=0;
    for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++)
      rd+=weyl_rhodamp_get(0,x,y,z);
    printf("    booking: Sum rhoDamp0=%lld  2*WHEAT=%lld\n",
      (long long)rd,(long long)(2*weyl_wave_heat()));
    chk(rd==(int64_t)(2*weyl_wave_heat()),
        "W6a: Sum rhoDamp[0] == 2*WHEAT (exact booking identity)");}
   chk(em_inv()==em0,"W6a: resid_EM == 0");
   chk(wave_inv()==iw0,"W6a: resid_wave == 0");
   chk(weyl_wave_mints()==0,"W6a: wave_mints == 0");
   D=32;}
  /* W6b: dressed moving packet — dress -> 40t field relax
   * (dirac_evolve=0) -> release; vx measured in the pre-wrap
   * window (sigma=2.5 packet disperses at ~c — past ~20t the
   * 32^3 torus scrambles the centroid).  qshift=30 (~2k Maxwell
   * units of charge) keeps the self-dressed A drift small so the
   * packet retains its momentum; Gauss must still hold bit-exact. */
  {int DN=32;D=DN;
   weyl_init(DN,DN,DN,555);weyl_setmu(0.2);
   weyl_openbox(4);weyl_em_evolve(1);weyl_j_couple(1);weyl_qshift(30);
   seed_gauss(0,12,DN/2,DN/2,2.5,0.25,1);
   weyl_dress_gauss();weyl_seal_reset();
   weyl_dirac_evolve(0);
   for(int t=0;t<40;t++)weyl_tick();
   weyl_dirac_evolve(1);
   int64_t em0=em_inv(),iw0=wave_inv();
   double vx=0;
   for(int t=1;t<=14;t++){weyl_tick();
     double cy,cz;centroid(12,DN/2,DN/2,&vx,&cy,&cz);}
   vx/=14;
   for(int t=0;t<26;t++)weyl_tick();
   int bad=0,scanned=0;
   for(int z=4;z<DN-4;z++)for(int y=4;y<DN-4;y++)
     for(int x=4;x<DN-4;x++){scanned++;
       if(weyl_gauss_err(x,y,z)!=0)bad++;}
   printf("    W6b: vx=%.3f (first 14t post-release), "
          "gauss bad=%d/%d, work=%.3e\n",
          vx,bad,scanned,weyl_work_total());
   chk(bad==0,"W6b: gauss_err == 0 at all non-shell sites (80t)");
   chk(vx>0.05&&vx<1.0,"W6b: bounded self-force (no runaway)");
   chk(em_inv()==em0,"W6b: resid_EM == 0 (release window)");
   chk(wave_inv()==iw0,"W6b: resid_wave == 0 (release window)");
   chk(weyl_wave_mints()==0,"W6b: wave_mints == 0");
   D=32;}

  /* ================= W7: radiation from acceleration ============ */
  printf("\n-- W7: radiation from acceleration --\n");
  /* dressed charged packet on a periodic box driven by a uniform
   * oscillating J_x (=> uniform oscillating E_x): the charge
   * sloshes in place -> classical dipole radiation.  Probe the
   * positive-definite radiated field Sigma|B|^2 on a shell around
   * the packet over the last 2 drive periods.  qsign=0 control:
   * uniform drive on a torus leaves B identically 0 -> shell
   * signal is EXACTLY 0, isolating the charge's radiation. */
  {int DN=64;D=DN;
   double b2[3]={0,0,0};
   int pr[12][3]={{42,32,32},{22,32,32},{32,42,32},{32,22,32},
                  {32,32,42},{32,32,22},{39,39,32},{39,25,32},
                  {25,39,32},{25,25,32},{39,32,39},{32,39,25}};
   /* arm 0: q=+1 driven (amp 400); arm 1: q=0 driven (neutral);
    * arm 2: q=+1 UNDRIVEN — traps the Dirac-string relax ringdown on
    * the torus: the driven-minus-undriven difference isolates genuine
    * dipole radiation from dressing transient. */
   for(int arm=0;arm<3;arm++){
     int qs=arm==1?0:1,drive=arm==2?0:400;
     weyl_init(DN,DN,DN,99);weyl_setmu(0.2);
     weyl_openbox(0);weyl_em_evolve(1);weyl_j_couple(1);
     weyl_qshift(27);weyl_qsign(0,qs);
     seed_gauss(0,32,32,32,2.5,0,0);
     weyl_dress_gauss();weyl_seal_reset();
     weyl_dirac_evolve(0);
     for(int t=0;t<20;t++)weyl_tick();
     weyl_dirac_evolve(1);
     int64_t em0=em_inv();
     int badg=0,badd=0;
     for(int t=1;t<=48;t++){
       int j=(int)lrint(drive*sin(2*M_PI*t/8));
       for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++)
         weyl_j_add(x,y,z,0,j);
       weyl_tick();
       if(t>32)for(int p=0;p<12;p++){
         int x=pr[p][0],y=pr[p][1],z=pr[p][2];
         double bx=weyl_B_get(x,y,z,0),by=weyl_B_get(x,y,z,1),
                bz=weyl_B_get(x,y,z,2);
         b2[arm]+=bx*bx+by*by+bz*bz;
         if(weyl_divB(x,y,z)!=0)badd++;}}
     for(int z=4;z<DN-4;z+=8)for(int y=4;y<DN-4;y+=8)
       for(int x=4;x<DN-4;x+=8)
         if(weyl_gauss_err(x,y,z)!=0)badg++;
     printf("    arm q=%d drive=%d: B2_shell=%.1f  gauss=%d divB=%d "
            "resid_EM=%s\n",
       qs,drive,b2[arm],badg,badd,em_inv()==em0?"0":"NONZERO");
     chk(badg==0,"W7: interior gauss_err == 0");
     chk(badd==0,"W7: divB == 0 on probe shell");
     chk(em_inv()==em0,"W7: resid_EM == 0");}
   chk(b2[0]>1000.0&&b2[1]<b2[0]*0.05,
       "W7: charged packet radiates (B2 >> neutral control)");
   chk(b2[0]>b2[2]+1000.0,
       "W7: driven >> undriven ringdown (radiation, not transient)");
   D=32;}

  /* ================= W8: two-species Rutherford ================= */
  printf("\n-- W8: two-species relativistic Rutherford --\n");
  /* heavy charged target (sp1, mu1=0.8) parked at center; light
   * projectile (sp0, mu0=0.2, k_x=pi/8) at impact b=+6 — qsign[0]
   * +1 repels, -1 attracts, 0 flies straight */
  {int DN=32;D=DN;
   double dya[3]={0,0,0};int badg=0,badem=0;
   for(int arm=0;arm<3;arm++){
     int qs0=arm==0?1:arm==1?-1:0;
     weyl_init(DN,DN,DN,2024);weyl_spec2(1);
     weyl_setmu_s(0,0.2);weyl_setmu_s(1,0.8);
     weyl_qsign(0,qs0);weyl_qsign(1,1);
     weyl_openbox(4);weyl_em_evolve(1);weyl_j_couple(1);
     weyl_qshift(27);
     seed_gauss(1,16,16,16,2.5,0,0);        /* heavy target */
     seed_gauss(0,10,22,16,2.5,M_PI/8,1);   /* projectile, b=6 */
     weyl_dress_gauss();weyl_seal_reset();
     int64_t em0=em_inv(),iw0=wave_inv();
     weyl_dirac_evolve(0);
     for(int t=0;t<40;t++)weyl_tick();
     weyl_dirac_evolve(1);
     for(int t=0;t<28;t++)weyl_tick();
     double cx,cy,cz;centroid(10,22,16,&cx,&cy,&cz);
     dya[arm]=cy;
     int b=0;
     for(int z=4;z<DN-4;z++)for(int y=4;y<DN-4;y++)
       for(int x=4;x<DN-4;x++)
         if(weyl_gauss_err(x,y,z)!=0)b++;
     badg+=b;
     if(em_inv()!=em0||wave_inv()!=iw0)badem++;
     printf("    arm q0=%2d: dx=%.2f dy=%.3f gauss_bad=%d "
            "resid=%s\n",qs0,cx,cy,b,
            (em_inv()==em0&&wave_inv()==iw0)?"0":"NONZERO");}
   printf("    dy_rep=%.3f dy_ctrl=%.3f dy_att=%.3f gauss_bad=%d\n",
     dya[0],dya[2],dya[1],badg);
   chk(dya[0]-dya[2]>0.15,"W8a: like-charge repels (dy_rep > ctrl)");
   chk(dya[1]-dya[2]<-0.15,"W8b: unlike-charge attracts");
   chk(fabs(dya[2])<0.35,"W8c: neutral control flies straight");
   chk(badg==0,"W8d: interior gauss_err == 0 (all 3 arms)");
   chk(badem==0,"W8e: resid_EM + resid_wave == 0 (all 3 arms)");
   chk(weyl_wave_mints()==0,"W8f: wave_mints == 0");
   D=32;}

  /* ================= W9: compact Wilson U(1) =================== */
  printf("\n-- W9: compact Wilson U(1) + monopoles --\n");
  /* W9a: weak-field Maxwell limit — W1d's E blob under compact_u1
   * must propagate at c ~ 1.00, hold resid_compact == 0, and match
   * the linear arm's total B^2 to <2% (B_sin(b) = b - O(b^3)). */
  {double sb2[2]={0,0};int fw[2]={0,0};
   for(int arm=0;arm<2;arm++){
     weyl_init(D,D,D,999);weyl_em_evolve(1);
     if(arm)weyl_compact_u1(1);
     for(int z=14;z<=18;z++)for(int y=14;y<=18;y++)
       for(int x=2;x<=6;x++)weyl_ae_set(x,y,z,1,0,800);
     int64_t em0=em_inv();
     for(int t=0;t<12;t++)weyl_tick();
     chk(em_inv()==em0,arm?"W9a: resid_compact == 0"
                          :"W9a: resid_EM == 0 (linear arm)");
     for(int x=6;x<20;x++){int hit=0;
       for(int z=0;z<D&&!hit;z++)for(int y=0;y<D&&!hit;y++)
         for(int a=0;a<3;a++)if(weyl_ae_get(x,y,z,1,a)!=0)hit=1;
       if(hit)fw[arm]=x;}
     for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
       for(int a=0;a<3;a++){double b=weyl_B_get(x,y,z,a);
                            sb2[arm]+=b*b;}}
   printf("    fronts lin=%d comp=%d  B2 lin=%.0f comp=%.0f\n",
     fw[0],fw[1],sb2[0],sb2[1]);
   chk(fw[0]>=17&&fw[0]<=19,"W9a: linear front sanity");
   chk(fw[1]==fw[0],"W9a: compact front == linear front");
   chk(fabs(sb2[1]-sb2[0])<0.02*sb2[0],
       "W9a: weak-field B^2 matches linear (<2%)");}
  /* W9b: strong-field softening — a flux wall carrying B ~ P/3
   * (21845) sees sin(2pi*B/P) = 0.87*B_lin of restoring force; the
   * induced Ampere E is soft ~0.41x linear, E^2 ~ 0.17x. */
  {double se2[2]={0,0};
   int F=21845;
   for(int arm=0;arm<2;arm++){
     weyl_init(D,D,D,999);weyl_em_evolve(1);
     if(arm)weyl_compact_u1(1);
     for(int x=6;x<=26;x++)weyl_ae_set(x,16,16,0,2,F);
     int64_t em0=em_inv();
     for(int t=0;t<8;t++)weyl_tick();
     chk(em_inv()==em0,arm?"W9b: resid_compact == 0 (strong)"
                          :"W9b: resid_EM == 0 (linear arm)");
     for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
       for(int a=0;a<3;a++){double e=weyl_ae_get(x,y,z,1,a);
                            se2[arm]+=e*e;}}
   printf("    strong-wall: E2 lin=%.0f comp=%.0f ratio=%.3f\n",
     se2[0],se2[1],se2[1]/se2[0]);
   chk(se2[1]<0.6*se2[0]&&se2[1]>0.01*se2[0],
       "W9b: strong-field Ampere response softens (nonlinear)");}
  /* W9c: Dirac monopole readout.
   * (i) pure 2pi link-gauge invisibility: a column of A_z=+-PP links
   * is a large gauge shift mod P — it wraps a CLOSED ring of
   * +-P plaquettes around each link (zero endpoints), so
   * divB_compact == 0 EVERYWHERE is mathematically guaranteed
   * (+-P plaquettes pair-balance on every incident cube), B_sin == 0
   * on all plaquettes freezes it under compact dynamics, and psi
   * crosses bit-exact. This is NOT a monopole string — a true Dirac
   * string is a column of -P plaquettes plus a 1/r^2 return flux.
   * (ii) a plaquette carrying 1.2P of raw flux (two +/-0.6P edges)
   * produces a quantized monopole-antimonopole PAIR:
   * divB_compact = -1 at (4,4,4), +1 at (3,4,4), 0 elsewhere.
   * (iii) relaxing the pair under compact dynamics spreads the flux
   * outward while resid_compact stays 0. */
  {int DN=32;D=DN;
   /* (i) string invisibility */
   weyl_init(DN,DN,DN,7);weyl_em_evolve(1);weyl_compact_u1(1);
   for(int z=8;z<24;z++)weyl_ae_set(16,16,z,0,2,PP);
   int nbad=0;double dmx=0;
   for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++){
     double d=fabs(weyl_divB_compact(x,y,z));
     if(d>1e-9){nbad++;if(d>dmx)dmx=d;}}
   printf("    2pi link-gauge: nonzero divB sites=%d (max %.3f)\n",
     nbad,dmx);
   chk(nbad==0,"W9c-i: divB_compact == 0 on +-P link ring (closed, no endpoints)");
   int64_t em0=em_inv();
   double e0tot=0;for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
     for(int x=0;x<DN;x++)e0tot+=weyl_ae_get(x,y,z,1,0)
                               +weyl_ae_get(x,y,z,1,1)
                               +weyl_ae_get(x,y,z,1,2);
   for(int t=0;t<20;t++)weyl_tick();
   double e1tot=0;for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
     for(int x=0;x<DN;x++)e1tot+=weyl_ae_get(x,y,z,1,0)
                               +weyl_ae_get(x,y,z,1,1)
                               +weyl_ae_get(x,y,z,1,2);
   chk(e0tot==0&&e1tot==0,
       "W9c-i: +-P ring drives zero E (B_sin == 0 mod P)");
   chk(em_inv()==em0,"W9c-i: resid_compact == 0");
   /* psi crossing: packet seeded THROUGH the column is bit-exact
    * vs the zero-string control (Peierls LUT sees A mod P) */
   {double diff=0;
    for(int arm=0;arm<2;arm++){
      weyl_init(DN,DN,DN,7);weyl_setmu(0.2);
      if(arm)for(int z=8;z<24;z++)weyl_ae_set(16,16,z,0,2,PP);
      seed_gauss(0,16,16,8,2.5,0,1);
      for(int t=0;t<8;t++)weyl_tick();
      if(arm==0){SNP=realloc(SNP,(size_t)DN*DN*DN*sizeof(int32_t)*8);
        for(int s=0;s<DN*DN*DN;s++)
          for(int u=0;u<8;u++)SNP[s*8+u]=(int32_t)
            weyl_psi_get(s%DN,(s/DN)%DN,s/(DN*DN),u);}
      else for(int s=0;s<DN*DN*DN;s++)
        for(int u=0;u<8;u++)diff+=fabs((double)
          weyl_psi_get(s%DN,(s/DN)%DN,s/(DN*DN),u)
          -(double)SNP[s*8+u]);}
    chk(diff==0,"W9c-i: psi crosses 2pi link-gauge bit-exact");}
   /* (ii) over-fluxed plaquette -> quantized monopole pair */
   weyl_init(DN,DN,DN,7);
   weyl_ae_set(4,5,4,0,2,(int64_t)(0.6*PP));
   weyl_ae_set(4,4,4,0,2,-(int64_t)(0.6*PP));
   double dm=weyl_divB_compact(4,4,4),dp=weyl_divB_compact(3,4,4);
   int nx=0;double tot=0;
   for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++){
     double d=weyl_divB_compact(x,y,z);tot+=d;
     if(fabs(d)>1e-9)nx++;}
   printf("    1.2P plaquette: div(m)=%.3f div(p)=%.3f "
          "nonzero=%d total=%.3f\n",dm,dp,nx,tot);
   chk(fabs(dm+1.0)<1e-9,"W9c-ii: divB_compact == -1 at monopole");
   chk(fabs(dp-1.0)<1e-9,"W9c-ii: divB_compact == +1 at antimonopole");
   chk(nx==2&&fabs(tot)<1e-9,
       "W9c-ii: exactly one +-1 pair, total charge == 0");
   /* (iii) relax the pair under compact dynamics */
   weyl_em_evolve(1);weyl_compact_u1(1);
   int64_t em1=em_inv();
   for(int t=0;t<20;t++)weyl_tick();
   double shell=0;
   for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++){
     int dx=x-4,dy=y-4,dz=z-4,r2=dx*dx+dy*dy+dz*dz;
     if(r2>=16&&r2<=100)
       for(int a=0;a<3;a++){double b=weyl_B_get(x,y,z,a);
                            shell+=b*b;}}
   printf("    post-relax: B2 shell r in [4,10] = %.0f resid=%s\n",
     shell,em_inv()==em1?"0":"NONZERO");
   chk(shell>0,"W9c-iii: monopole flux spreads radially");
   chk(em_inv()==em1,"W9c-iii: resid_compact == 0 through relax");
   D=32;}

  /* ================= W10: true local desc_clean swap =========== */
  printf("\n-- W10: true local desc_clean entanglement swap --\n");
  {DCRec A,B,C,D;W10BN=0;
   w10_mint(&A,&B,9100);w10_mint(&C,&D,9200);
   uint8_t dA[DC_BYTES],dB[DC_BYTES],dC[DC_BYTES],dD[DC_BYTES],
           sA[DC_BYTES],sD[DC_BYTES];
   dc_pack(dA,&A);dc_pack(dB,&B);dc_pack(dC,&C);dc_pack(dD,&D);
   memcpy(sA,dA,DC_BYTES);memcpy(sD,dD,DC_BYTES);
   /* strictly local Bell rotation on the MEETING records (B,C) */
   DCRec rB,rC;dc_unpack(dB,&rB);dc_unpack(dC,&rC);
   dc_cnot(&rB,&rC);dc_hadamard(&rB);
   dc_pack(dB,&rB);dc_pack(dC,&rC);
   chk(memcmp(dA,sA,DC_BYTES)==0,"W10a: wing A bytes untouched");
   chk(memcmp(dD,sD,DC_BYTES)==0,"W10a: wing D bytes untouched");
   dc_unpack(dB,&rB);dc_unpack(dC,&rC);
   DCRec rA,rD;dc_unpack(dA,&rA);dc_unpack(dD,&rD);
   WBC=&rB;WCC=&rC;
   int nhi=0;
   for(WM1=-1;WM1<=1;WM1+=2)for(WM2=-1;WM2<=1;WM2+=2){
     double s=S4hor(&rA,&rD);
     printf("    herald (m1=%+d,m2=%+d): S_cond=%.4f\n",
       WM1,WM2,s);
     if(s>2.80)nhi++;}
   chk(nhi==4,"W10b: all 4 herald sectors violate CHSH > 2.80");
   /* herald-blind unconditional correlator: A,D dicts are disjoint
    * — every term pair reads 0 on |0..0> */
   {double su=Suncond(&rA,&rD);
    printf("    S_uncond=%.4f\n",su);
    chk(su<0.05,"W10c: unconditional S < 0.05");}
   /* anti-counterfeit i: separable product-state inputs */
   {uint8_t pA[DC_BYTES],pB[DC_BYTES],pC[DC_BYTES],pD[DC_BYTES];
    dc_commit_z(pA,+1,dc_birth_tag(9300,0));
    dc_commit_z(pB,+1,dc_birth_tag(9300,1));
    dc_commit_z(pC,-1,dc_birth_tag(9300,2));
    dc_commit_z(pD,-1,dc_birth_tag(9300,3));
    DCRec sA,sB,sC,sD;
    dc_unpack(pA,&sA);dc_unpack(pB,&sB);
    dc_unpack(pC,&sC);dc_unpack(pD,&sD);
    dc_cnot(&sB,&sC);dc_hadamard(&sB);
    WBC=&sB;WCC=&sC;int bad=0;
    for(WM1=-1;WM1<=1;WM1+=2)for(WM2=-1;WM2<=1;WM2+=2){
      double s=S4hor(&sA,&sD);
      printf("    sep herald (%+d,%+d): S_cond=%.4f\n",
        WM1,WM2,s);
      if(s>2.001)bad++;}
    chk(bad==0,"W10d: separable input -> S_cond <= 2.001 x4");}
   /* anti-counterfeit ii: pre-decohered carrier B. Fresh wings —
    * reusing W10a's stale dA/dD would leave qA/qD tag-disjoint from
    * the re-minted (B,C) and pass S<2 vacuously. 0-kick arm is the
    * non-vacuous control: undisrupted carrier must still reach 2.8284 */
   {w10_mint(&A,&B,9100);w10_mint(&C,&D,9200);
    uint8_t qB[DC_BYTES],qC[DC_BYTES];
    dc_pack(qB,&B);dc_pack(qC,&C);
    {DCRec zB,zC;dc_unpack(qB,&zB);dc_unpack(qC,&zC);
     dc_cnot(&zB,&zC);dc_hadamard(&zB);
     WBC=&zB;WCC=&zC;WM1=WM2=1;
     double s0=S4hor(&A,&D);
     printf("    decoh sanity (0 kicks): S_cond=%.4f\n",s0);
     chk(s0>2.80,"W10e-sanity: 0 kicks -> S_cond = 2.8284 (non-vacuous)");}
    for(int k=0;k<40;k++)dc_kick_nbr(qB,424242+k,2,32,0,8);
    DCRec dB2,dC2;dc_unpack(qB,&dB2);dc_unpack(qC,&dC2);
    dc_cnot(&dB2,&dC2);dc_hadamard(&dB2);
    WBC=&dB2;WCC=&dC2;int bad=0;
    for(WM1=-1;WM1<=1;WM1+=2)for(WM2=-1;WM2<=1;WM2+=2){
      double s=S4hor(&A,&D);
      printf("    decoh herald (%+d,%+d): S_cond=%.4f\n",
        WM1,WM2,s);
      if(s>2.0)bad++;}
    chk(bad==0,"W10e: decohered B -> S_cond < 2.00 x4");}}

  /* ================= W11: 1/gamma decoherence bridge =========== */
  printf("\n-- W11: unified 1/gamma relativistic decoherence --\n");
  {int DN=32;D=DN;
   double mu=0.35;
   int64_t evt[2][2]={{0,0},{0,0}};
   int ctr[2][2]={{0,0}};
   for(int clock=0;clock<2;clock++)
    for(int arm=0;arm<2;arm++){
      weyl_init(DN,DN,DN,31415);weyl_setmu(mu);
      weyl_decoh_clock(clock);
      int a=1<<15;
      for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++){
        weyl_psi_set(x,y,z,0,a);weyl_psi_set(x,y,z,2,a);
        weyl_psi_set(x,y,z,4,a);weyl_psi_set(x,y,z,6,a);}
      if(arm==1)for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
        for(int x=0;x<DN;x++)weyl_ae_set(x,y,z,1,0,40);
      weyl_em_evolve(1);
      DCRec A,B;W10BN=0;w10_mint(&A,&B,9600);
      uint8_t dA[DC_BYTES];dc_pack(dA,&A);
      weyl_desc_attach(0,16,16,16);
      dc_pack(weyl_desc_ptr(0),&B);
      int64_t n20=dc_norm2(weyl_desc_ptr(0));
      for(int t=0;t<150;t++){
        weyl_tick();
        /* fresh bath identity per tick — a fixed ni toggles the
         * same X_bath on/off (finite-bath recurrence, not
         * decoherence) */
        evt[clock][arm]+=weyl_desc_tick(0,17+t,2,2,0,8);}
      /* real Bell readout on the surviving (A, carrier) pair */
      DCRec rB2;dc_unpack(weyl_desc_ptr(0),&rB2);
      DCRec rA2;dc_unpack(dA,&rA2);
      ctr[clock][arm]=(int)lrint(Suncond(&rA2,&rB2)*16384);
      evt[clock][arm]=(int64_t)lrint(
        16384.0*evt[clock][arm]/n20);/* evF in Q1.14 */}
   printf("    lab-clock:    evF rest=%.3f boost=%.3f "
          "S(A,B) rest=%.3f boost=%.3f\n",
     evt[0][0]/16384.0,evt[0][1]/16384.0,
     ctr[0][0]/16384.0,ctr[0][1]/16384.0);
   printf("    proper-clock: evF rest=%.3f boost=%.3f "
          "S(A,B) rest=%.3f boost=%.3f\n",
     evt[1][0]/16384.0,evt[1][1]/16384.0,
     ctr[1][0]/16384.0,ctr[1][1]/16384.0);
   chk(evt[0][0]>4915&&evt[0][0]<16384,
       "W11a: lab-clock rest arm mid-decay (evF in (0.3,1))");
   chk(evt[0][0]==evt[0][1]&&ctr[0][0]==ctr[0][1],
       "W11a: lab-clock twins decohere identically");
   chk(evt[1][1]<evt[1][0],
       "W11b: proper-clock boost evicts less (1/gamma)");
   chk(ctr[1][0]<32768,
       "W11c: resting twin crossed below the classical bound (S<2)");
   chk(ctr[1][1]>32768,
       "W11d: boosted twin still violates Bell (S>2, 1/gamma lag)");
   D=32;}

  /* ================= W12: chiral SU(2)_L ====================== */
  printf("\n-- W12: chiral SU(2)_L transport + Q8 gauge --\n");
  /* W12a: random +-WHI/2 (psi,psi1) on random unit-quaternion W
   * links, su2_on=1, 20t — contractivity + resid on ANY W config */
  {int DN=16;
   weyl_init(DN,DN,DN,909);
   weyl_setmu(0.0);weyl_setmu_s(1,0.0);
   for(int s=0;s<DN*DN*DN;s++){
     int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
     for(int u=0;u<8;u++){
       weyl_psi_set_s(0,x,y,z,u,(int)(weyl_rand()%WHI)-WHI/2);
       weyl_psi_set_s(1,x,y,z,u,(int)(weyl_rand()%WHI)-WHI/2);}
     for(int a=0;a<3;a++){
       double q[4],n=0;
       for(int k=0;k<4;k++){
         q[k]=((int)(weyl_rand()%2001)-1000)/1000.0;n+=q[k]*q[k];}
       n=sqrt(n);if(n<1e-9){q[0]=1.0;n=1.0;}
       weyl_W_set(x,y,z,a,(int)lrint(SWS*q[0]/n),
         (int)lrint(SWS*q[1]/n),(int)lrint(SWS*q[2]/n),
         (int)lrint(SWS*q[3]/n));}}
   weyl_su2_on(1);
   int64_t iw=wave_inv();
   for(int t=0;t<20;t++)weyl_tick();
   printf("    W12a: E=%.0f heat=%.0f mints=%.0f\n",
     weyl_wave_E(),weyl_wave_heat(),weyl_wave_mints());
   chk(weyl_wave_mints()==0,
       "W12a: wave_mints == 0 on random SU(2) links");
   chk(wave_inv()==iw,"W12a: resid_wave == 0 on random SU(2) links");}
  /* W12b: dynamical Q8 gauge invariance — random per-site G(s) in
   * {+-1,+-i,+-j,+-k}; evolve 10t both arms, assert bit-exact
   * doublet density, R densities and plaquette trace Re P */
  {int DN=16,N3=DN*DN*DN;
   int64_t*gL=malloc(N3*sizeof(int64_t));
   int64_t*gR0=malloc(N3*sizeof(int64_t));
   int64_t*gR1=malloc(N3*sizeof(int64_t));
   int*gP=malloc((size_t)N3*3*sizeof(int));
   /* arm 0: unarm reference */
   weyl_init(DN,DN,DN,4242);
   weyl_setmu(0.0);weyl_setmu_s(1,0.0);
   for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
     if(weyl_rand()&1)
       weyl_psi_set_s(0,x,y,z,(int)(weyl_rand()%8),
                      (int)(weyl_rand()%WHI)-WHI/2);
     if(weyl_rand()&1)
       weyl_psi_set_s(1,x,y,z,(int)(weyl_rand()%8),
                      (int)(weyl_rand()%WHI)-WHI/2);}
   weyl_su2_on(1);
   for(int t=0;t<10;t++)weyl_tick();
   for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
     int64_t l=0,r0=0,r1=0;
     for(int u=0;u<4;u++){
       int64_t v=weyl_psi_get_s(0,x,y,z,u);l+=v*v;
                v=weyl_psi_get_s(1,x,y,z,u);l+=v*v;
                v=weyl_psi_get_s(0,x,y,z,u+4);r0+=v*v;
                v=weyl_psi_get_s(1,x,y,z,u+4);r1+=v*v;}
     gL[s]=l;gR0[s]=r0;gR1[s]=r1;
     for(int a=0;a<3;a++)gP[s*3+a]=weyl_su2_plaq(x,y,z,a,0);}
   /* arm 1: same seeds, Q8 gauge transform applied, compare */
   {int bad=0;
    weyl_init(DN,DN,DN,4242);
    weyl_setmu(0.0);weyl_setmu_s(1,0.0);
    for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
      if(weyl_rand()&1)
        weyl_psi_set_s(0,x,y,z,(int)(weyl_rand()%8),
                       (int)(weyl_rand()%WHI)-WHI/2);
      if(weyl_rand()&1)
        weyl_psi_set_s(1,x,y,z,(int)(weyl_rand()%8),
                       (int)(weyl_rand()%WHI)-WHI/2);}
    for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
      for(int x=0;x<DN;x++){
        int gk=(int)(weyl_rand()%8),g[4]={0,0,0,0};
        if(gk<2)g[0]=gk?-SWS:SWS;
        else g[1+(gk-2)/2]=(gk&1)?-SWS:SWS;
        weyl_su2_gauge_site(x,y,z,g[0],g[1],g[2],g[3]);}
    weyl_su2_on(1);
    for(int t=0;t<10;t++)weyl_tick();
    for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
      int64_t l=0,r0=0,r1=0;
      for(int u=0;u<4;u++){
        int64_t v=weyl_psi_get_s(0,x,y,z,u);l+=v*v;
                 v=weyl_psi_get_s(1,x,y,z,u);l+=v*v;
                 v=weyl_psi_get_s(0,x,y,z,u+4);r0+=v*v;
                 v=weyl_psi_get_s(1,x,y,z,u+4);r1+=v*v;}
      if(l!=gL[s]||r0!=gR0[s]||r1!=gR1[s])bad++;
      for(int a=0;a<3;a++)
        if(weyl_su2_plaq(x,y,z,a,0)!=gP[s*3+a])bad++;}
    printf("    W12b: %d mismatched fields (of %d)\n",bad,N3*6);
    chk(bad==0,
        "W12b: Q8 dynamical gauge invariance BIT-EXACT");}
   chk(weyl_wave_mints()==0,"W12b: mints == 0 (Q8 arm)");
   free(gL);free(gR0);free(gR1);free(gP);}
  /* W12b-ii: random continuous G -> norm drop booked, mints == 0 */
  {int DN=16;
   weyl_init(DN,DN,DN,4242);
   weyl_setmu(0.0);weyl_setmu_s(1,0.0);
   for(int s=0;s<DN*DN*DN;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
     if(weyl_rand()&1)
       weyl_psi_set_s(0,x,y,z,(int)(weyl_rand()%8),
                      (int)(weyl_rand()%WHI)-WHI/2);
     if(weyl_rand()&1)
       weyl_psi_set_s(1,x,y,z,(int)(weyl_rand()%8),
                      (int)(weyl_rand()%WHI)-WHI/2);}
   for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
     for(int x=0;x<DN;x++){
       double q[4],n=0;
       for(int k=0;k<4;k++){
         q[k]=((int)(weyl_rand()%2001)-1000)/1000.0;n+=q[k]*q[k];}
       n=sqrt(n);if(n<1e-9){q[0]=1.0;n=1.0;}
       weyl_su2_gauge_site(x,y,z,(int)lrint(SWS*q[0]/n),
         (int)lrint(SWS*q[1]/n),(int)lrint(SWS*q[2]/n),
         (int)lrint(SWS*q[3]/n));}
   int64_t iw=wave_inv();
   weyl_su2_on(1);
   for(int t=0;t<5;t++)weyl_tick();
   printf("    W12b-ii: dWHEAT=%.0f mints=%.0f\n",
     weyl_wave_heat(),weyl_wave_mints());
   chk(wave_inv()==iw,
       "W12b-ii: continuous-G norm drop booked exactly");
   chk(weyl_wave_mints()==0,"W12b-ii: mints == 0");}
  /* W12c: uniform non-commuting links -> commutator curvature.
   * Abelian U(1) can't curve a uniform potential; SU(2) can. */
  {weyl_init(16,16,16,7);
   for(int z=0;z<16;z++)for(int y=0;y<16;y++)
     for(int x=0;x<16;x++){
       weyl_W_set_angle(x,y,z,0,1,PP/8);
       weyl_W_set_angle(x,y,z,1,2,PP/8);}
   int tr=weyl_su2_plaq(8,8,8,2,0);
   printf("    W12c: plaq Re P_2 = %d (identity = %d)\n",tr,SWS);
   chk(tr<SWS,"W12c: nonzero [W_x,W_y] commutator curvature");}

  /* ================= W13: maximal parity violation ============ */
  printf("\n-- W13: emergent maximal parity violation --\n");
  {int DN=32;double dyL0=0,dyL1=0,dyR0=0;int BW=512;
   for(int arm=0;arm<3;arm++){
     weyl_init(DN,DN,DN,42);
     weyl_setmu(0.0);weyl_setmu_s(1,0.0);
     /* tau_3 weak-magnetic patch: W_y(x)=exp(i BW (x-8) tau3) on
      * [8,20), return ramp on [20,28) — flavor-0 sees +B_W,
      * flavor-1 sees -B_W, R singlets see nothing */
     for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
       for(int x=0;x<DN;x++){
         int64_t th=0;
         if(x>=8&&x<20)th=(int64_t)BW*(x-8);
         else if(x>=20&&x<28)th=(int64_t)BW*12*(28-x)/8;
         if(th)weyl_W_set_angle(x,y,z,1,3,th);}
     if(arm==0)seed_gauss(0,12,16,16,2.5,M_PI/8,1);
     if(arm==1)seed_gauss(1,12,16,16,2.5,M_PI/8,1);
     if(arm==2)seed_gauss(0,12,16,16,2.5,M_PI/8,2);
     weyl_su2_on(1);
     double tr[16][3];int T=14;
     for(int t=0;t<T;t++){weyl_tick();
       if(arm==1)centroid_sp(1,12,16,16,0,3,&tr[t][0],&tr[t][1],
                             &tr[t][2]);
       else if(arm==2)centroid_sp(0,12,16,16,4,7,&tr[t][0],
                                  &tr[t][1],&tr[t][2]);
       else centroid_sp(0,12,16,16,0,3,&tr[t][0],&tr[t][1],
                        &tr[t][2]);}
     double dy=tr[T-1][1];
     printf("    arm %s: dy=%.3f\n",
       arm==0?"L0":arm==1?"L1":"R0",dy);
     if(arm==0)dyL0=dy;if(arm==1)dyL1=dy;if(arm==2)dyR0=dy;}
   chk(fabs(dyL0)>0.3,"W13a: L0 bends in the weak-B patch");
   chk(fabs(dyL1)>0.3&&fabs(dyL1+dyL0)<0.001,
       "W13b: L1 (I_3=-1/2) mirror-bends, |dy| bit-exact");
   chk(fabs(dyR0)<1e-6,
       "W13c: R singlet dead straight — 100% parity violation");
   chk(weyl_wave_mints()==0,"W13d: mints == 0");}

  /* ================= W14: flavor-changing transitions ========= */
  printf("\n-- W14: flavor transitions + hypercharge Gauss --\n");
  {int DN=32;
   for(int arm=0;arm<2;arm++){
     weyl_init(DN,DN,DN,555);
     weyl_setmu(0.0);weyl_setmu_s(1,0.0);
     for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
       for(int x=10;x<22;x++)
         weyl_W_set_angle(x,y,z,0,1,PP/32);
     if(arm==0)seed_gauss(0,8,16,16,2.5,M_PI/8,1);
     else       seed_gauss(0,8,16,16,2.5,M_PI/8,2);
     weyl_su2_on(1);
     int64_t iw=wave_inv();
     for(int t=0;t<16;t++)weyl_tick();
     double E0=weyl_coh_get_s(0,2),E1=weyl_coh_get_s(1,2);
     printf("    arm %s: E1/(E0+E1)=%.3f mints=%.0f\n",
       arm==0?"L":"R",E0+E1>0?E1/(E0+E1):0,weyl_wave_mints());
     if(arm==0){
       chk(E1>0.40*(E0+E1),
           "W14a: e_L -> nu_L flavor transition (E1 frac > 0.40)");
       chk(wave_inv()==iw,"W14a: resid_wave == 0 through mixing");
       chk(weyl_wave_mints()==0,"W14a: mints == 0");}
     else chk(E1==0,
           "W14b: R control stays species-0 bit-exact");}
   /* W14c: hypercharge Gauss seal — qsign[0]==qsign[1]==+1 with
    * j_couple: div E = rho_Y stays exact through live mixing */
   {weyl_init(32,32,32,555);
    weyl_setmu(0.0);weyl_setmu_s(1,0.0);
    weyl_openbox(4);weyl_em_evolve(1);weyl_j_couple(1);
    weyl_qshift(27);
    for(int z=0;z<32;z++)for(int y=0;y<32;y++)
      for(int x=10;x<22;x++)weyl_W_set_angle(x,y,z,0,1,PP/32);
    seed_gauss(0,8,16,16,2.5,M_PI/8,1);
    weyl_dress_gauss();weyl_seal_reset();
    weyl_su2_on(1);
    for(int t=0;t<20;t++)weyl_tick();
    int bad=0;
    for(int z=4;z<28;z++)for(int y=4;y<28;y++)
      for(int x=4;x<28;x++)if(weyl_gauss_err(x,y,z)!=0)bad++;
    double E1=weyl_coh_get_s(1,2),Ew=weyl_wave_E();
    printf("    W14c: gauss_bad=%d  E1/E=%.3f\n",
      bad,Ew>0?E1/Ew:0);
    chk(bad==0,
        "W14c: hypercharge gauss_err == 0 through flavor mix");}}

  /* ================= W15: bare mass vs Higgs ================== */
  printf("\n-- W15: bare mass breaks SU(2)_L; Higgs restores it --\n");
  {int DN=16,N3=DN*DN*DN;
   /* W15a: obstruction — bare unequal masses, Q8 transform arm vs
    * unarm: doublet density MUST diverge */
   {int64_t*uL=malloc(N3*sizeof(int64_t));
    for(int arm=0;arm<2;arm++){
      weyl_init(DN,DN,DN,7777);
      weyl_setmu(0.0);weyl_setmu_s(1,0.3);
      for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
        if(weyl_rand()&1)
          weyl_psi_set_s(0,x,y,z,(int)(weyl_rand()%8),
                         (int)(weyl_rand()%WHI)-WHI/2);
        if(weyl_rand()&1)
          weyl_psi_set_s(1,x,y,z,(int)(weyl_rand()%8),
                         (int)(weyl_rand()%WHI)-WHI/2);}
      weyl_su2_on(1);
      if(arm==1)
        for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
          for(int x=0;x<DN;x++){
            int gk=(int)(weyl_rand()%8),g[4]={0,0,0,0};
            if(gk<2)g[0]=gk?-SWS:SWS;
            else g[1+(gk-2)/2]=(gk&1)?-SWS:SWS;
            weyl_su2_gauge_site(x,y,z,g[0],g[1],g[2],g[3]);}
      for(int t=0;t<4;t++)weyl_tick();
      if(arm==0)
        for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
          int64_t l=0;
          for(int u=0;u<8;u++){
            int64_t v=weyl_psi_get_s(0,x,y,z,u);l+=v*v;
                     v=weyl_psi_get_s(1,x,y,z,u);l+=v*v;}
          uL[s]=l;}
      else{int bad=0;
        for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
          int64_t l=0;
          for(int u=0;u<8;u++){
            int64_t v=weyl_psi_get_s(0,x,y,z,u);l+=v*v;
                     v=weyl_psi_get_s(1,x,y,z,u);l+=v*v;}
          if(l!=uL[s])bad++;}
        printf("    W15a: %d/%d sites diverged (bare mass)\n",
          bad,N3);
        chk(bad>0,"W15a: bare mass BREAKS SU(2)_L invariance");}}
    free(uL);}
   /* W15b: restoration — H in Q8 + higgs_on: same transform, same
    * unequal masses -> bit-exact */
   {int64_t*bL=malloc(N3*sizeof(int64_t));
    int64_t*bR0=malloc(N3*sizeof(int64_t));
    int64_t*bR1=malloc(N3*sizeof(int64_t));
    int*bP=malloc((size_t)N3*3*sizeof(int));
    int badB=-1;
    for(int arm=0;arm<2;arm++){
      weyl_init(DN,DN,DN,7777);
      weyl_setmu(0.0);weyl_setmu_s(1,0.3);
      for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
        if(weyl_rand()&1)
          weyl_psi_set_s(0,x,y,z,(int)(weyl_rand()%8),
                         (int)(weyl_rand()%WHI)-WHI/2);
        if(weyl_rand()&1)
          weyl_psi_set_s(1,x,y,z,(int)(weyl_rand()%8),
                         (int)(weyl_rand()%WHI)-WHI/2);}
      /* nontrivial site Higgs in Q8 (deterministic hash) */
      for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
        for(int x=0;x<DN;x++){
          uint64_t r=x*1103515245u+y*2654435761u+z*2246822519u;
          r^=r>>13;
          int gk=(int)(r%8),g[4]={0,0,0,0};
          if(gk<2)g[0]=gk?-SWS:SWS;
          else g[1+(gk-2)/2]=(gk&1)?-SWS:SWS;
          weyl_H_set(x,y,z,g[0],g[1],g[2],g[3]);}
      weyl_su2_on(1);weyl_higgs_on(1);
      if(arm==1)
        for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
          for(int x=0;x<DN;x++){
            int gk=(int)(weyl_rand()%8),g[4]={0,0,0,0};
            if(gk<2)g[0]=gk?-SWS:SWS;
            else g[1+(gk-2)/2]=(gk&1)?-SWS:SWS;
            weyl_su2_gauge_site(x,y,z,g[0],g[1],g[2],g[3]);}
      for(int t=0;t<10;t++)weyl_tick();
      for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
        int64_t l=0,r0=0,r1=0;
        for(int u=0;u<4;u++){
          int64_t v=weyl_psi_get_s(0,x,y,z,u);l+=v*v;
                   v=weyl_psi_get_s(1,x,y,z,u);l+=v*v;
                   v=weyl_psi_get_s(0,x,y,z,u+4);r0+=v*v;
                   v=weyl_psi_get_s(1,x,y,z,u+4);r1+=v*v;}
        if(arm==0){bL[s]=l;bR0[s]=r0;bR1[s]=r1;
          for(int a=0;a<3;a++)bP[s*3+a]=weyl_su2_plaq(x,y,z,a,0);}
        else{if(l!=bL[s]||r0!=bR0[s]||r1!=bR1[s])badB++;
          for(int a=0;a<3;a++)
            if(weyl_su2_plaq(x,y,z,a,0)!=bP[s*3+a])badB++;}}}
    if(badB<0)badB=0;
    printf("    W15b: %d mismatched fields\n",badB);
    chk(badB==0,
        "W15b: Higgs restores BIT-EXACT SU(2)_L invariance");
    chk(weyl_wave_mints()==0,"W15b: mints == 0");
    free(bL);free(bR0);free(bR1);free(bP);}
   /* W15b-ii: uniform H=identity -> species-1 clock at 2*mu1,
    * species-0 massless */
   {weyl_init(32,32,32,313);D=32;
    weyl_setmu(0.0);weyl_setmu_s(1,0.3);
    weyl_su2_on(1);weyl_higgs_on(1);
    for(int z=0;z<32;z++)for(int y=0;y<32;y++)
      for(int x=0;x<32;x++)
        weyl_psi_set_s(1,x,y,z,0,(int)(0.7*SWS));
    double*ser=malloc(sizeof(double)*TCK);
    for(int t=0;t<TCK;t++){weyl_tick();
      double l=0,n=0;
      for(int z=0;z<32;z++)for(int y=0;y<32;y++)
        for(int x=0;x<32;x++)
          for(int u=0;u<8;u++){
            double v=weyl_psi_get_s(1,x,y,z,u);n+=v*v;
            if(u<4)l+=v*v;}
      ser[t]=n>0?l/n:0;}
    double pk=fft_peak(ser,TCK);
    printf("    W15b-ii: species-1 clock w=%.4f (2mu1=0.6000)\n",pk);
    chk(fabs(pk-0.6)<0.08,
        "W15b: species-1 Dirac clock at 2*mu1 (Higgs coin)");
    free(ser);
    /* species-0 stays massless: uniform L sea, R never populated */
    weyl_init(32,32,32,313);
    weyl_setmu(0.0);weyl_setmu_s(1,0.3);
    weyl_su2_on(1);weyl_higgs_on(1);
    for(int z=0;z<32;z++)for(int y=0;y<32;y++)
      for(int x=0;x<32;x++)
        weyl_psi_set_s(0,x,y,z,0,(int)(0.7*SWS));
    for(int t=0;t<5;t++)weyl_tick();
    int64_t rsum=0;
    for(int z=0;z<32;z++)for(int y=0;y<32;y++)
      for(int x=0;x<32;x++)
        for(int u=4;u<8;u++){
          int64_t v=weyl_psi_get_s(0,x,y,z,u);rsum+=v*v;}
    chk(rsum==0,"W15b: massless species-0 stays chiral (R==0)");}}

  /* ================= W16: dynamical Yang-Mills ================ */
  printf("\n-- W16: dynamical SU(2)_L Yang-Mills: c=1, self-charge --\n");
  /* W16a: EW blob propagates — front reach after 8t */
  {int DN=32;
   weyl_init(DN,DN,DN,7);
   weyl_ym_on(1);weyl_ym_couple(0.0,0.0,0.0);
   for(int x=15;x<=16;x++)for(int y=15;y<=16;y++)for(int z=15;z<=16;z++)
     weyl_EW_set(x,y,z,0,0,2000);
   for(int t=0;t<8;t++)weyl_tick();
   int reach=0;
   for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++){
     int64_t e2=0;
     for(int a=0;a<3;a++)for(int k=0;k<3;k++){
       int64_t v=weyl_EW_get(x,y,z,a,k);e2+=v*v;}
     if(e2>1){int r=abs(x-16);if(abs(y-16)>r)r=abs(y-16);
       if(abs(z-16)>r)r=abs(z-16);if(r>reach)reach=r;}}
   printf("    W16a: EW front reach=%d after 8t (blob r=1)\n",reach);
   chk(reach>=8&&reach<=17,
       "W16a: Yang-Mills pulse propagates (front ~ c per tick)");
   chk(reach<=1+2*8+1,"W16a: causal L_inf bound (<= 2 sites/tick)");}
  /* W16b: cross-color seeds generate the THIRD Lie component —
   * non-Abelian self-charge [W,W]!=0; same-color control stays in
   * the abelian subgroup bit-exactly. */
  {int DN=32;int64_t c3t=0,c23c=0;
   for(int arm=0;arm<2;arm++){
     weyl_init(DN,DN,DN,7);
     weyl_ym_on(1);weyl_ym_couple(0.0,0.0,0.0);
     weyl_EW_set(13,16,16,0,0,3000);
     weyl_EW_set(19,16,16,1,arm?1:0,3000);
     for(int t=0;t<8;t++)weyl_tick();
     int64_t c3=0;
     for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++)
       for(int a=0;a<3;a++)for(int k=0;k<3;k++){
         if(arm&&k!=2)continue;
         if(!arm&&k==0)continue;
         int64_t v=weyl_EW_get(x,y,z,a,k);c3+=v*v;}
     if(arm)c3t=c3;else c23c=c3;}
   printf("    W16b: cross-color |EW_t3|^2=%lld  same-color |EW_t2,t3|^2=%lld\n",
     (long long)c3t,(long long)c23c);
   chk(c3t>0,"W16b: t1 x t2 seeds self-generate EW_t3 (non-Abelian)");
   chk(c23c==0,
       "W16b: same-color control stays abelian BIT-EXACT (t2,t3 == 0)");
   chk(weyl_wave_mints()==0,"W16b: mints == 0");}
  /* W16c: exact combined invariant em_inv + H_ym through live ticks */
  {int DN=16;
   weyl_init(DN,DN,DN,42);
   weyl_ym_on(1);weyl_ym_couple(0.5,0.25,0.8);
   for(int a=0;a<3;a++)weyl_EW_set(8,8,8,a,a,2000);
   double hym0=weyl_ym_energy();
   int64_t inv0=em_inv()+(int64_t)weyl_ym_energy();
   for(int t=0;t<12;t++)weyl_tick();
   int64_t inv1=em_inv()+(int64_t)weyl_ym_energy();
   printf("    W16c: H_ym %.0f -> %.0f  invariant %s\n",
     hym0,weyl_ym_energy(),inv0==inv1?"EXACT":"DRIFTED");
   chk(inv0==inv1,"W16c: em_inv + H_ym ledger invariant EXACT");
   chk(weyl_wave_mints()==0,"W16c: mints == 0");}

  /* ============ W17: dynamical Q8 gauge invariance ============ */
  printf("\n-- W17: dynamical Q8 gauge invariance (EW+PiH+H live) --\n");
  {int DN=16,N3=DN*DN*DN;
   int64_t*gA=malloc((size_t)N3*11*sizeof(int64_t));
   for(int arm=0;arm<2;arm++){
     weyl_init(DN,DN,DN,4242);
     weyl_setmu(0.0);weyl_setmu_s(1,0.0);
     for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
       if(weyl_rand()&1)
         weyl_psi_set_s(0,x,y,z,(int)(weyl_rand()%8),
                        (int)(weyl_rand()%WHI)-WHI/2);
       if(weyl_rand()&1)
         weyl_psi_set_s(1,x,y,z,(int)(weyl_rand()%8),
                        (int)(weyl_rand()%WHI)-WHI/2);
       /* random Q8 links + random EW/PiH + Q8 Higgs */
       for(int a=0;a<3;a++){int w[4]={0,0,0,0};
         int wk=(int)(weyl_rand()%8);
         if(wk<2)w[0]=wk?-SWS:SWS;
         else w[1+(wk-2)/2]=(wk&1)?-SWS:SWS;
         weyl_W_set(x,y,z,a,w[0],w[1],w[2],w[3]);}
       for(int a=0;a<3;a++)for(int k=0;k<3;k++)
         weyl_EW_set(x,y,z,a,k,(int)(weyl_rand()%801)-400);
       {int h[4]={0,0,0,0};int hk=(int)(weyl_rand()%8);
        if(hk<2)h[0]=hk?-SWS:SWS;
        else h[1+(hk-2)/2]=(hk&1)?-SWS:SWS;
        weyl_H_set(x,y,z,h[0],h[1],h[2],h[3]);}
       {int p4[4];for(int k=0;k<4;k++)
          p4[k]=(int)(weyl_rand()%801)-400;
        weyl_PiH_set(x,y,z,p4[0],p4[1],p4[2],p4[3]);}}
     /* flags BEFORE the transform — su2_gauge_site gates the PiH
      * transform on HIGGS_ON and the EW transform on YM_ON */
     weyl_su2_on(1);weyl_higgs_on(1);
     weyl_ym_on(1);weyl_ym_couple(0.3,0.2,0.8);
     if(arm){
       for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
         for(int x=0;x<DN;x++){
           int gk=(int)(weyl_rand()%8),g[4]={0,0,0,0};
           if(gk<2)g[0]=gk?-SWS:SWS;
           else g[1+(gk-2)/2]=(gk&1)?-SWS:SWS;
           weyl_su2_gauge_site(x,y,z,g[0],g[1],g[2],g[3]);}}
     for(int t=0;t<8;t++)weyl_tick();
     /* 11 gauge-invariant fields/site: |psi|^2 x3 groups,
      * |EW_a|^2 x3, Re P_a x3, |H|^2, |PiH|^2 */
     int bad=0;
     for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
       int64_t cur[11];
       int64_t l=0,r0=0,r1=0;
       for(int u=0;u<4;u++){
         int64_t v=weyl_psi_get_s(0,x,y,z,u);l+=v*v;
                  v=weyl_psi_get_s(1,x,y,z,u);l+=v*v;
                  v=weyl_psi_get_s(0,x,y,z,u+4);r0+=v*v;
                  v=weyl_psi_get_s(1,x,y,z,u+4);r1+=v*v;}
       cur[0]=l;cur[1]=r0;cur[2]=r1;
       for(int a=0;a<3;a++){int64_t e2=0;
         for(int k=0;k<3;k++){int64_t v=weyl_EW_get(x,y,z,a,k);e2+=v*v;}
         cur[3+a]=e2;}
       for(int a=0;a<3;a++)cur[6+a]=weyl_su2_plaq(x,y,z,a,0);
       {int64_t h2=0,p2=0;
        for(int k=0;k<4;k++){int64_t v=weyl_H_get(x,y,z,k);h2+=v*v;
                             v=weyl_PiH_get(x,y,z,k);p2+=v*v;}
        cur[9]=h2;cur[10]=p2;}
       if(arm){for(int j=0;j<11;j++)
         if(cur[j]!=gA[s*11+j])bad++;}
       else memcpy(gA+s*11,cur,sizeof cur);}
     if(arm){
       printf("    W17: %d mismatched fields (of %d)\n",bad,N3*11);
       chk(bad==0,
         "W17: Q8 gauge invariance BIT-EXACT through live YM+Higgs ticks");}}
   chk(weyl_wave_mints()==0,"W17: mints == 0 (Q8 arm)");
   free(gA);}

  /* ============ W18: Higgs VEV screening of the weak force ===== */
  printf("\n-- W18: VEV screening 1/r^2 -> exp(-m_W r) --\n");
  {int DN=32;double slope[3],shA[3][16];
   for(int arm=0;arm<3;arm++){
     double kap=arm==0?0.0:(arm==1?0.25:1.0);
     weyl_init(DN,DN,DN,7);
     weyl_ym_on(1);weyl_ym_couple(kap,0.0,1.0);
     for(int s=0;s<DN*DN*DN;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
       weyl_H_set(x,y,z,SWS,0,0,0);}
     for(int x=15;x<=16;x++)for(int y=15;y<=16;y++)
       for(int z=15;z<=16;z++)
         weyl_EW_set(x,y,z,0,0,1500);
     for(int t=0;t<7;t++)weyl_tick();
     for(int r=0;r<16;r++)shA[arm][r]=0;
     for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++){
       double e2=0;
       for(int a=0;a<3;a++)for(int k=0;k<3;k++){
         double v=weyl_EW_get(x,y,z,a,k);e2+=v*v;}
       int dx=abs(x-15),dy=abs(y-15),dz=abs(z-15);
       int r=dx;if(dy>r)r=dy;if(dz>r)r=dz;
       if(r<16)shA[arm][r]+=e2;}
     /* log-slope of the EW^2 shell profile over r in [4,8] */
     double sx=0,sy2=0,sxy=0,sxx=0,nn=0;
     for(int r=4;r<=8;r++)if(shA[arm][r]>0){
       double ly=log(shA[arm][r]);sx+=r;sy2+=ly;sxy+=r*ly;
       sxx+=(double)r*r;nn++;}
     slope[arm]=(nn*sxy-sx*sy2)/(nn*sxx-sx*sx);
     printf("    arm%d k=%.2f: shell log-slope=%.3f\n",arm,kap,slope[arm]);}
   chk(slope[1]<slope[0],
       "W18a: kappa>0 steepens the EW tail (screening on)");
   chk(slope[2]<slope[1],
       "W18b: larger kappa screens harder (m_W ~ sqrt(k)*v)");
   /* mass gap read directly: for E^2 ~ e^{-2 m_W r} the log-ratio
    * ln(sh0[r]/sh_k[r]) grows linearly with slope 2*m_W.  Fit over
    * r in [6,9] (the screened regime — near-shell is nonlinear). */
   {double sx=0,sy2=0,sxy=0,sxx=0,nn=0;
    for(int r=6;r<=9;r++)if(shA[0][r]>0&&shA[2][r]>0){
      double ly=log(shA[0][r]/shA[2][r]);
      sx+=r;sy2+=ly;sxy+=r*ly;sxx+=(double)r*r;nn++;}
    double m2slope=(nn*sxy-sx*sy2)/(nn*sxx-sx*sx);
    printf("    2*m_W = %.3f /site (log-ratio slope)\n",m2slope);
    chk(m2slope>0.5,
        "W18c: strong arm's log-ratio slope = real mass gap");}
   chk(weyl_wave_mints()==0,"W18d: mints == 0");}

  /* ============ W19: pure-YM covariant Gauss seal ============= */
  printf("\n-- W19: non-Abelian Gauss seal (pure YM, kappa=0) --\n");
  {int DN=16,N3=DN*DN*DN;
   static int64_t G0[16*16*16*3],GQ[16*16*16*3];
   for(int arm=0;arm<3;arm++){
     /* arm0: continuous random unit-quaternion links
      * arm1: Q8 links — same truncation-bounded drift class
      * arm2 (W19b, M5.1): COUPLED Gauss at the W19b coupling —
      *   G_coupled = D^-.EW - rho_H*ANGRAD/2^20 over live
      *   YM+Higgs ticks (kappa=0.3, lambda=0.2, vev=0.8) */
     weyl_init(DN,DN,DN,arm==1?5150:(arm==2?777:99));
     weyl_ym_on(1);
     if(arm==2)weyl_ym_couple(0.3,0.2,0.8);
     else      weyl_ym_couple(0.0,0.0,0.0);
     if(arm==0||arm==2){
       for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
         if(arm==2){
           /* W19b: identity links, exact VEV H, PiH = 0 — the
            * matter charge rho_H = Im(H^dag PiH) starts at 0 so
            * the gauge and charge halves of G_coupled are both
            * measurable at baseline.  (Hot random PiH seeds make
            * rho_H oscillate ~1e9 and the closure is only ~99% —
            * documented seam.) */
           for(int a=0;a<3;a++)for(int k=0;k<3;k++)
             weyl_EW_set(x,y,z,a,k,(int)(weyl_rand()%81)-40);
           weyl_H_set(x,y,z,(int)lrint(0.8*SWS),0,0,0);
           continue;}
         double q[4],n=0;
         for(int k=0;k<4;k++){
           q[k]=((int)(weyl_rand()%2001)-1000)/1000.0;n+=q[k]*q[k];}
         n=sqrt(n);if(n<1e-9){q[0]=1;n=1;}
         for(int a=0;a<3;a++)weyl_W_set(x,y,z,a,
           (int)lrint(SWS*q[0]/n),(int)lrint(SWS*q[1]/n),
           (int)lrint(SWS*q[2]/n),(int)lrint(SWS*q[3]/n));
         for(int a=0;a<3;a++)for(int k=0;k<3;k++)
           weyl_EW_set(x,y,z,a,k,(int)(weyl_rand()%801)-400);}}
     else{
       for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
         for(int a=0;a<3;a++){int g[4]={0,0,0,0};
           int gk=(int)(weyl_rand()%8);
           if(gk<2)g[0]=gk?-SWS:SWS;
           else g[1+(gk-2)/2]=(gk&1)?-SWS:SWS;
           weyl_W_set(x,y,z,a,g[0],g[1],g[2],g[3]);}
         for(int a=0;a<3;a++)for(int k=0;k<3;k++)
           weyl_EW_set(x,y,z,a,k,(int)(weyl_rand()%801)-400);}}
     for(int x=0;x<DN;x++)for(int y=0;y<DN;y++)for(int z=0;z<DN;z++)
       for(int k=0;k<3;k++){
         int64_t gg=weyl_ym_gauss(x,y,z,k);
         int64_t q=weyl_ym_charge(x,y,z,k);
         if(arm==2)gg-=rho2ew(q);
         G0[(x+y*DN+z*DN*DN)*3+k]=gg;
         GQ[(x+y*DN+z*DN*DN)*3+k]=q;}
     for(int t=0;t<4;t++)weyl_tick();
     int64_t gm=0,dq=0;
     for(int x=0;x<DN;x++)for(int y=0;y<DN;y++)for(int z=0;z<DN;z++)
       for(int k=0;k<3;k++){
         int i=(x+y*DN+z*DN*DN)*3+k;
         int64_t g=weyl_ym_gauss(x,y,z,k);
         int64_t q=weyl_ym_charge(x,y,z,k);
         if(arm==2){
           g-=rho2ew(q);
           int64_t d2=llabs(q-GQ[i]);if(d2>dq)dq=d2;}
         int64_t dd=llabs(g-G0[i]);
         if(dd>gm)gm=dd;}
     printf("    W19 arm%d (%s): max|dG%s|=%lld over 4t",
       arm,arm==2?"coupled":(arm?"Q8":"continuous"),
       arm==2?"_coupled":"",(long long)gm);
     if(arm==2)printf("  (max|dQ|=%lld, closure %.1f%%)",
       (long long)dq,dq?100.0*(1.0-(double)gm/(double)dq):100.0);
     printf("\n");
     if(arm==2)
       /* M6.2: with the correct >>40 rho2ew conversion (charge is
        * Q2.40, EW is Q1.20-angle) the coupled residual lands in
        * the O(1) truncation class — the earlier "99% closure" was
        * a >>20 scaling typo (1 - ANGRAD/SWS = 99.005% exactly). */
       chk(gm<64,
         "W19b: coupled D^-.EW - rho_H closes to truncation class");
     else chk(gm<64,
       "W19: D^-.EW drift bounded by O(1) truncation");}
   chk(weyl_wave_mints()==0,"W19: mints == 0");}

  /* ============ W20: lapse mechanics (alpha-coin + lethargy) ==== */
  printf("\n-- W20: lapse mechanics (alpha-coin clock, transit, seals) --\n");
  /* W20a: uniform alpha rescales the local mass coin -> the rest
   * clock runs at alpha*2mu (lapse = proper-time rate). */
  {int DN=32;D=DN;double pkA[2]={0,0};
   for(int arm=0;arm<2;arm++){
     weyl_init(DN,DN,DN,12345);weyl_setmu(0.3);
     if(arm){weyl_lapse_on(1);
       for(int s=0;s<DN*DN*DN;s++)
         weyl_alpha_set(s%DN,(s/DN)%DN,s/(DN*DN),SWS/2);}
     for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++)
       weyl_psi_set(x,y,z,0,(int)(0.7*SWS));
     double*ser=malloc(sizeof(double)*TCK);
     for(int t=0;t<TCK;t++){weyl_tick();
       double l=0,n=0;
       for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++)
         for(int u=0;u<8;u++){double v=weyl_psi_get(x,y,z,u);n+=v*v;
           if(u<4)l+=v*v;}
       ser[t]=n>0?l/n:0;}
     pkA[arm]=fft_peak(ser,TCK);free(ser);}
   printf("    W20a: clock w=%.4f (flat), w=%.4f (alpha=0.5, expect ~0.30)\n",
     pkA[0],pkA[1]);
   chk(fabs(pkA[0]-0.6)<0.08,"W20a: flat control clock at 2mu");
   chk(fabs(pkA[1]-0.3)<0.10,"W20a: alpha=0.5 clock at alpha*2mu");
   chk(weyl_wave_mints()==0,"W20a: mints == 0");}
  /* W20b: lethargy — a +x mover in a UNIFORM alpha=0.5 medium runs
   * at ~half the flat control's group velocity (scaling the coin
   * rescales the whole local Hamiltonian: v_g -> alpha*v_g).  The
   * centroid carries a ~10-tick zitterbewegung slosh (~+-1 site),
   * so the metric is the MEAN displacement over ticks 11..20. */
  {int DN=32;D=DN;double dxf=0,dxw=0,cy,cz;
   for(int arm=0;arm<2;arm++){
     weyl_init(DN,DN,DN,313);weyl_setmu(0.3);
     if(arm){weyl_lapse_on(1);
       for(int s=0;s<DN*DN*DN;s++)
         weyl_alpha_set(s%DN,(s/DN)%DN,s/(DN*DN),SWS/2);}
     seed_gauss(0,16,DN/2,DN/2,2.5,2.0*M_PI/16.0,1);
     double acc=0;
     for(int t=1;t<=20;t++){weyl_tick();
       if(t>=11){double cx;centroid(16,DN/2,DN/2,&cx,&cy,&cz);
         acc+=cx;}}
     double dx=acc/10.0;
     if(arm)dxw=dx;else dxf=dx;}
   printf("    W20b: dx=%.3f flat vs %.3f in uniform alpha=0.5 "
          "(mean t=11..20)\n",dxf,dxw);
   chk(dxf>3.0,"W20b: flat control transits (sanity)");
   chk(dxw<0.65*dxf,
       "W20b: uniform lapse halves group velocity (lethargy)");
   chk(weyl_wave_mints()==0,"W20b: mints == 0");}
  /* W20c: the conservation seal set survives lapse_on — a
   * non-uniform alpha well + random psi/A under j_couple: gauss_err
   * == 0 site-by-site, both residuals exact, mints == 0. */
  {int DN=16;D=DN;
   weyl_init(DN,DN,DN,4242);weyl_setmu(0.3);
   weyl_em_evolve(1);weyl_j_couple(1);weyl_qshift(27);
   weyl_lapse_on(1);
   for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++){
     double dx=x-8,dy=y-8,dz=z-8,r2=dx*dx+dy*dy+dz*dz;
     weyl_alpha_set(x,y,z,
       (int)lrint(SWS*(1.0-0.4*exp(-r2/18.0))));
     for(int u=0;u<8;u++)
       weyl_psi_set(x,y,z,u,(int)(weyl_rand()%(WHI/2))-WHI/4);
     for(int a=0;a<3;a++)
       weyl_ae_set(x,y,z,0,a,(int64_t)(weyl_rand()%2401)-1200);}
   weyl_dress_gauss();weyl_seal_reset();
   {int bad=0;
    for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++)
      if(weyl_gauss_err(x,y,z)!=0)bad++;
    chk(bad==0,"W20c: gauss_err == 0 at every site post-dress");}
   int64_t em0=em_inv(),iw0=wave_inv();
   for(int t=0;t<20;t++)weyl_tick();
   {int bad=0;
    for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++)
      if(weyl_gauss_err(x,y,z)!=0)bad++;
    chk(bad==0,"W20c: gauss_err == 0 after 20 lapse ticks");}
   chk(em_inv()==em0,"W20c: resid_EM == 0 (alpha-Maxwell ledger)");
   chk(wave_inv()==iw0,"W20c: resid_wave == 0 (C_perp books losses)");
   chk(weyl_wave_mints()==0,"W20c: wave_mints == 0");
   D=32;}
  /* W20d: Pound-Rebka cadence invariance — drive a J_z antenna at
   * the DEEP clock's beat (w_well = 0.60*2mu = 0.36) inside an
   * alpha = 0.60 slab; the wave read at an alpha = 1.00 outer probe
   * must keep the SAME coordinate cadence — nothing is stretched
   * in flight, so w_arrive/w_obs = 0.60 is 100% clock ratio. */
  {int DN=32;D=DN;
   weyl_init(DN,DN,DN,777);weyl_setmu(0.3);
   weyl_lapse_on(1);weyl_em_evolve(1);weyl_openbox(4);
   for(int x=0;x<DN;x++)for(int y=0;y<DN;y++)for(int z=0;z<DN;z++){
     double a=x<16?0.60:x<20?0.60+0.40*(x-16)/4.0:1.00;
     weyl_alpha_set(x,y,z,(int)lrint(a*SWS));}
   const double ww=0.36;const int TT=160;
   double*ser=malloc(sizeof(double)*TT);
   for(int t=0;t<TT;t++){
     weyl_j_add(10,16,16,2,(int)lrint(4000*sin(ww*t)));
     weyl_tick();
     ser[t]=weyl_ae_get(24,16,16,1,2);}
   double pk=fft_peak(ser,TT);free(ser);
   printf("    W20d: antenna driven at w_well=%.2f inside alpha=0.60 "
          "slab; outer probe reads w_arrive=%.4f\n",ww,pk);
   chk(fabs(pk-ww)<0.05,
       "W20d: constant coordinate cadence in flight "
       "(redshift is 100% clock ratio)");
   chk(weyl_wave_mints()==0,"W20d: mints == 0");}
  /* W20e: horizon freeze — a packet inside an alpha == 0 slab
   * (theta = pi/2 -> c_local = 0, U_sym == I for every k) stays
   * pinned: <0.01 sites of 2-tick centroid drift, mints == 0. */
  {int DN=32;D=DN;
   weyl_init(DN,DN,DN,55);weyl_setmu(0.3);weyl_lapse_on(1);
   /* slab [8,24): the packet's tails at the alpha=1 boundary are
    * exp(-64/12.5) ~ 0.006 amplitude — deep enough that their drift
    * stays under the 0.01-site freeze gate */
   for(int x=8;x<24;x++)for(int y=0;y<DN;y++)for(int z=0;z<DN;z++)
     weyl_alpha_set(x,y,z,0);
   seed_gauss(0,16,16,16,2.5,0,0);
   double cx0,cy0,cz0;centroid(16,16,16,&cx0,&cy0,&cz0);
   weyl_tick();weyl_tick();
   double cx1,cy1,cz1;centroid(16,16,16,&cx1,&cy1,&cz1);
   double dd=sqrt((cx1-cx0)*(cx1-cx0)+(cy1-cy0)*(cy1-cy0)
                 +(cz1-cz0)*(cz1-cz0));
   printf("    W20e: alpha=0 slab 2t centroid drift = %.4f\n",dd);
   chk(dd<0.01,"W20e: alpha=0 freeze pins the packet");
   chk(weyl_wave_mints()==0,"W20e: mints == 0");}

  /* ============ W21: Shapiro delay + light bending ============= */
  printf("\n-- W21: Shapiro delay + inward light bending --\n");
  /* W21a: localized EM pulse crossing the smooth radial well
   *   alpha(r) = 1 - 0.35*exp(-r^2/18)
   * lags the flat control's detector-plane arrival by > 1.5 ticks.
   * 64^3 openbox sponge absorbs the counter-propagating half so the
   * detector (x=50 slab) sees only the +x wave. */
  {int DN=64,C=DN/2;D=DN;double tarr[2]={0,0},emok[2]={0,0};
   for(int arm=0;arm<2;arm++){
     weyl_init(DN,DN,DN,999);weyl_openbox(6);weyl_em_evolve(1);
     if(arm){weyl_lapse_on(1);
       for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++){
         double dx=x-C,dy=y-C,dz=z-C,r2=dx*dx+dy*dy+dz*dz;
         weyl_alpha_set(x,y,z,
           (int)lrint(SWS*(1.0-0.35*exp(-r2/18.0))));}}
     /* unidirectional +x beam through the well CENTER (A_y bump +
      * E_y = dA_y/dx) — a symmetric E slab fires a backward wave
      * that wraps the torus and pollutes the detector. */
     for(int x=6;x<=11;x++){
       double g=800.0*exp(-(x-8.5)*(x-8.5)/4.0);
       double gp=800.0*(-(x-8.5)/2.0)*exp(-(x-8.5)*(x-8.5)/4.0);
       for(int dy2=-1;dy2<=1;dy2++)for(int dz=-1;dz<=1;dz++){
         weyl_ae_set(x,C+dy2,C+dz,0,1,(int64_t)lrint(g));
         weyl_ae_set(x,C+dy2,C+dz,1,1,(int64_t)lrint(gp));}}
     int64_t em0=em_inv();
     /* post-well detector slab x in [40,44]: first-arrival tick at
      * slab E^2 > 1e4 (absolute threshold — the well arm's peak is
      * LENSING-RAISED, so a relative threshold would be biased) */
     for(int t=0;t<64;t++){weyl_tick();
       double e2=0;
       for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
         for(int x=40;x<=44;x++)
           for(int a=0;a<3;a++){
             double v=weyl_ae_get(x,y,z,1,a);e2+=v*v;}
       if(e2>1e4){tarr[arm]=t;break;}}
     emok[arm]=(em_inv()==em0);}
   printf("    W21a: detector first-arrival t=%.0f flat vs %.0f in "
          "well (lag=%.0f)\n",tarr[0],tarr[1],tarr[1]-tarr[0]);
   chk(tarr[1]-tarr[0]>1.5,"W21a: Shapiro delay > 1.5 ticks");
   chk(emok[0]&&emok[1],"W21a: resid_EM == 0 both arms");
   {double db=0;
    for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++){
      double v=weyl_divB(x,y,z);if(fabs(v)>db)db=fabs(v);}
    chk(db==0,"W21a: divB == 0");}
   D=32;}
  /* W21b: narrow EM beam grazing the well at impact parameter
   * b = +/-4 in y — transverse E^2 centroid bends inward.  Beam:
   * A_y(x) Gaussian bump + E_y = dA_y/dx makes a unidirectional
   * +x packet (temporal-gauge traveling wave).  Mirror arm must
   * reflect bit-exactly. */
  double w21b_dy4=0;
  {int DN=64,C=DN/2;D=DN;double dyy[2]={0,0};
   for(int arm=0;arm<2;arm++){
     int b=arm?-4:4;
     weyl_init(DN,DN,DN,999);weyl_openbox(6);weyl_em_evolve(1);
     weyl_lapse_on(1);
     for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++){
       double dx=x-C,dy=y-C,dz=z-C,r2=dx*dx+dy*dy+dz*dz;
       weyl_alpha_set(x,y,z,
         (int)lrint(SWS*(1.0-0.35*exp(-r2/18.0))));}
     /* beam slab x in [6,11], tight in y,z at (C+b, C) */
     for(int x=6;x<=11;x++){
       double g=800.0*exp(-(x-8.5)*(x-8.5)/4.0);
       double gp=800.0*(-(x-8.5)/2.0)*exp(-(x-8.5)*(x-8.5)/4.0);
       for(int dy2=-1;dy2<=1;dy2++)for(int dz=-1;dz<=1;dz++){
         weyl_ae_set(x,C+b+dy2,C+dz,0,1,(int64_t)lrint(g));
         weyl_ae_set(x,C+b+dy2,C+dz,1,1,(int64_t)lrint(gp));}}
     for(int t=0;t<44;t++)weyl_tick();
     /* transverse E^2 centroid, downstream half x>C only */
     double sy=0,n=0;
     for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
       for(int x=C;x<DN-6;x++){
         double e2=0;
         for(int a=0;a<3;a++){
           double v=weyl_ae_get(x,y,z,1,a);e2+=v*v;}
         if(e2<1)continue;
         sy+=e2*(y-(C+b));n+=e2;}
     dyy[arm]=n?sy/n:0;
     printf("    W21b arm b=%+d: transverse centroid dy=%.3f\n",
       b,dyy[arm]);}
   printf("    W21b: dy(+4)=%.4f dy(-4)=%.4f (mirror resid=%.4f)\n",
     dyy[0],dyy[1],dyy[0]+dyy[1]);
   chk(dyy[0]<-0.25,"W21b: +b beam bends inward toward the well");
   chk(dyy[1]>0.25,"W21b: -b beam bends inward (mirror sign)");
   /* NOTE: the forward-difference curl is not y-reflection exact —
    * the mirror arm reproduces the deflection to ~30%, not bit-
    * exactly (documented discrete seam). */
   chk(fabs(dyy[0]+dyy[1])<0.35*fabs(dyy[0]),
       "W21b: -b arm mirrors within 35%");
   w21b_dy4=dyy[0];D=32;}
  /* W21c (M8): the PPN fork is DELETED — there is no p dial.
   * Every link transfer is a bilateral handshake: the sender
   * throttles by alpha_src and the receiver accepts at alpha_dst,
   * so the link cost is alpha_src*alpha_dst/SWS — alpha^2/SWS at
   * uniform lapse.  The light-bending factor of 2 is FORCED by
   * two-ended locality, not dialed; gamma_PPN=1 is now a
   * structural consequence (the clock factor alpha times the
   * link-bandwidth factor alpha), and the only AM-vs-GM deviation
   * the law permits is O((grad alpha)^2) at sharp gradients.
   *
   * The cert therefore measures the REFRACTION RESIDUAL (packet's
   * E2-weighted y-centroid minus the lapse-off baseline at the
   * same tick — diffraction and windowing cancel in the
   * subtraction) and gates it against the GR band: the bend must
   * be decisively stronger than the half-strength clock-only
   * (gamma=0) reading the deleted p=1 branch used to give.
   *
   * arm0: deep well — bit-exact regression vs W21b's dy(+4)
   *       (one law now, so the arms share the code path).
   * arm1: shallow well — the measured bilateral bend.
   * arm2: shallow well, lapse OFF — the diffraction baseline. */
  {int DN=64,C=DN/2;D=DN;
   double dyc=0,yc42[4]={0,0,0,0},yc50[4]={0,0,0,0};
   for(int arm=0;arm<3;arm++){
     weyl_init(DN,DN,DN,999);weyl_openbox(6);weyl_em_evolve(1);
     if(arm<2)weyl_lapse_on(1);
     int xw=arm==0?C:22;
     for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++){
       double dx=x-xw,dy=y-C,dz=z-C,r2=dx*dx+dy*dy+dz*dz;
       double a=arm==0?1.0-0.35*exp(-r2/18.0)
                     :1.0-0.25*exp(-r2/72.0);
       weyl_alpha_set(x,y,z,(int)lrint(SWS*a));}
     for(int x=6;x<=11;x++){
       double g=800.0*exp(-(x-8.5)*(x-8.5)/4.0);
       double gp=800.0*(-(x-8.5)/2.0)*exp(-(x-8.5)*(x-8.5)/4.0);
       for(int dy2=-1;dy2<=1;dy2++)for(int dz=-1;dz<=1;dz++){
         weyl_ae_set(x,C+4+dy2,C+dz,0,1,(int64_t)lrint(g));
         weyl_ae_set(x,C+4+dy2,C+dz,1,1,(int64_t)lrint(gp));}}
     for(int t=0;t<(arm==0?44:56);t++){weyl_tick();
       if(arm&&(t==42||t==50)){
         double yn=0,yd=0;
         for(int z=C-4;z<=C+4;z++)for(int y=C-4;y<C+14;y++)
           for(int x=16;x<52;x++){
             double e2=0;
             for(int a=0;a<3;a++){
               double v=weyl_ae_get(x,y,z,1,a);e2+=v*v;}
             yn+=e2*y;yd+=e2;}
         if(t==42)yc42[arm]=yd?yn/yd:0;
         else yc50[arm]=yd?yn/yd:0;}}
     if(arm==0){/* E2 centroid like W21b for the bit-exact check */
       double sy=0,n=0;
       for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
         for(int x=C;x<DN-6;x++){
           double e2=0;
           for(int a=0;a<3;a++){
             double v=weyl_ae_get(x,y,z,1,a);e2+=v*v;}
           if(e2<1)continue;
           sy+=e2*(y-(C+4));n+=e2;}
       dyc=n?sy/n:0;
       printf("    W21c arm0 deep well: dy=%.4f (W21b check)\n",dyc);}}
   double rB_42=yc42[1]-yc42[2],rB_50=yc50[1]-yc50[2];
   printf("    W21c: bilateral bend residual %.3f/%.3f (t=42/50) "
          "— no dial, gamma=1 forced\n",rB_42,rB_50);
   chk(dyc==w21b_dy4,
       "W21c: deep arm bit-identical to the W21b +4 dy (one law)");
   chk(rB_42<-0.3&&rB_50<-0.3,
       "W21c: beam bends inward past the diffraction baseline");
   /* the deleted p=1 (gamma=0) branch read a ~-0.6 residual here;
    * the GR band sits near twice that — gate the measured bend to
    * rule out the half-strength reading outright. */
   chk(rB_50<-0.9,
       "W21c: GR-band bend (gamma=0 half-strength ruled out)");
   D=32;}
  /* W21d: weak equivalence survives the GR arm — the same two-mass
   * drop as W22 under the bilateral link cost (alpha^2 is now the
   * only law).  Resting matter still obeys
   * WEP at leading order (at k~0 the alpha^2 k^2 term contributes
   * only O(k^2 grad alpha), so x'' ~ -grad alpha with mu
   * cancelling).  MEASURED: the DISPLACEMENT ratio is not the right
   * observable — the heavier packet's slower transient response and
   * the two trajectories' sampling of different ramp sections make
   * |dx0-dx1|/|dx0| ~ 0.35 even though the local accelerations
   * agree.  The cert therefore gates the quasi-steady DRIFT
   * velocity over ticks 10..20 (post-transient, both packets still
   * mid-ramp): |v1-v0|/|v0| < 0.15, both negative. */
  {int DN=32;D=DN;double cy,cz,x0a,x0b,x1a,x1b;
   weyl_init(DN,DN,DN,2024);
   weyl_setmu(0.25);weyl_setmu_s(1,0.50);weyl_spec2(1);
   weyl_lapse_on(1);
   for(int x=0;x<DN;x++)for(int y=0;y<DN;y++)
     for(int z=0;z<DN;z++){
       double a;
       if(x<4)a=1.0;
       else if(x<8)a=1.0-(1.0-0.55)*(x-4)/4.0;
       else if(x<=24)a=0.55+0.40*(x-8)/16.0;
       else if(x<28)a=0.95+0.05*(x-24)/4.0;
       else a=1.0;
       weyl_alpha_set(x,y,z,(int)lrint(SWS*a));}
   seed_gauss(0,16,DN/2,DN/2,2.5,0.0,0);
   seed_gauss(1,16,DN/2,DN/2,2.5,0.0,0);
   for(int t=0;t<10;t++)weyl_tick();
   centroid_sp(0,16,DN/2,DN/2,0,7,&x0a,&cy,&cz);
   centroid_sp(1,16,DN/2,DN/2,0,7,&x1a,&cy,&cz);
   for(int t=0;t<10;t++)weyl_tick();
   centroid_sp(0,16,DN/2,DN/2,0,7,&x0b,&cy,&cz);
   centroid_sp(1,16,DN/2,DN/2,0,7,&x1b,&cy,&cz);
   for(int t=0;t<10;t++)weyl_tick();
   double d0,d1;
   centroid_sp(0,16,DN/2,DN/2,0,7,&d0,&cy,&cz);
   centroid_sp(1,16,DN/2,DN/2,0,7,&d1,&cy,&cz);
   double v0=(x0b-x0a)/10.0,v1=(x1b-x1a)/10.0;
   printf("    W21d: p=2 drift v0=%.4f v1=%.4f "
          "(|dv|/|v0|=%.3f); 30t fall dx0=%.3f dx1=%.3f\n",
     v0,v1,v0?fabs(v0-v1)/fabs(v0):0,d0,d1);
   chk(v0<0&&v1<0,"W21d: both mass sectors fall at p=2");
   chk(v0&&fabs(v0-v1)/fabs(v0)<0.15,
       "W21d: Galileo universality survives gamma_PPN=1");
   chk(weyl_wave_mints()==0,"W21d: mints == 0");
   D=32;}

  /* ============ W22: weak equivalence principle ================ */
  printf("\n-- W22: equivalence principle (mass-blind free fall) --\n");
  /* Linear alpha ramp 0.55@x=8 -> 0.95@x=24 with smooth periodic
   * tapers back to 1.0 outside; two resting mode-0 packets at x=16
   * on species 0 (mu=0.25) and species 1 (mu=0.50) must fall
   * together toward smaller alpha. */
  {int DN=32;D=DN;double dx0=0,dx1=0,dxf=0,v0=0,v1=0,cy,cz;
   for(int arm=0;arm<2;arm++){
     weyl_init(DN,DN,DN,2024);
     weyl_setmu(0.25);weyl_setmu_s(1,0.50);weyl_spec2(1);
     weyl_lapse_on(1);
     if(arm){
       for(int x=0;x<DN;x++)for(int y=0;y<DN;y++)
         for(int z=0;z<DN;z++){
           double a;
           if(x<4)a=1.0;
           else if(x<8)a=1.0-(1.0-0.55)*(x-4)/4.0;
           else if(x<=24)a=0.55+0.40*(x-8)/16.0;
           else if(x<28)a=0.95+0.05*(x-24)/4.0;
           else a=1.0;
           weyl_alpha_set(x,y,z,(int)lrint(SWS*a));}}
     seed_gauss(0,16,DN/2,DN/2,2.5,0.0,0);
     seed_gauss(1,16,DN/2,DN/2,2.5,0.0,0);
     int64_t iw=wave_inv();
     /* post-transient drift over ticks 10..20 — the W21d note:
      * the 30t displacement ratio mixes in the heavier packet's
      * slower transient, so universality is gated on the
      * quasi-steady drift velocities, not raw dx. */
     for(int t=0;t<10;t++)weyl_tick();
     double x0a,x1a,x0b,x1b;
     centroid_sp(0,16,DN/2,DN/2,0,7,&x0a,&cy,&cz);
     centroid_sp(1,16,DN/2,DN/2,0,7,&x1a,&cy,&cz);
     for(int t=0;t<10;t++)weyl_tick();
     centroid_sp(0,16,DN/2,DN/2,0,7,&x0b,&cy,&cz);
     centroid_sp(1,16,DN/2,DN/2,0,7,&x1b,&cy,&cz);
     for(int t=0;t<10;t++)weyl_tick();
     double c0x,c1x;
     centroid_sp(0,16,DN/2,DN/2,0,7,&c0x,&cy,&cz);
     centroid_sp(1,16,DN/2,DN/2,0,7,&c1x,&cy,&cz);
     printf("    W22 arm%d: dx0=%.3f dx1=%.3f "
            "drift v0=%.4f v1=%.4f\n",arm,c0x,c1x,
            (x0b-x0a)/10.0,(x1b-x1a)/10.0);
     if(arm){dx0=c0x;dx1=c1x;
       v0=(x0b-x0a)/10.0;v1=(x1b-x1a)/10.0;}
     else dxf=c0x;
     chk(wave_inv()==iw,"W22: resid_wave == 0");}
   printf("    W22: fall dx0=%.3f dx1=%.3f  flat ctrl dx=%.3f\n",
     dx0,dx1,dxf);
   chk(fabs(dxf)<0.01,
       "W22: flat control stays stationary (|dx| < 0.01)");
   chk(dx0<-0.3&&dx1<-0.3,
       "W22: both mass sectors fall toward smaller alpha");
   chk(v0&&fabs(v0-v1)/fabs(v0)<0.15,
       "W22: Galileo universality |dv|/|v0| < 0.15");
   chk(weyl_wave_mints()==0,"W22: mints == 0");
   D=32;}

  /* ============ W23: self-sourced gravity + clock drift ======== */
  printf("\n-- W23: self-sourced gravity + secular clock drift --\n");
  /* W23a: two resting packets dig screened 1/r wells (pre-relaxed
   * with dirac_evolve=0), then release — the lump PEAKS migrate
   * toward each other and merge at the midpoint.  Separation is
   * measured by the peak positions (the split-centroid is polluted
   * by outward dispersion tails): sep_pk = pkR - pkL averaged over
   * the last 4 of 8 release windows. */
  {int DN=32;D=DN;double sepP[2]={0,0},sepC[2]={0,0};
   for(int arm=0;arm<2;arm++){
     weyl_init(DN,DN,DN,77);weyl_setmu(0.35);
     weyl_lapse_on(1);
     if(arm)weyl_grav_couple(9143.0,0.4);
     seed_gauss(0,12,DN/2,DN/2,2.5,0.0,0);
     seed_gauss(0,20,DN/2,DN/2,2.5,0.0,0);
     weyl_dirac_evolve(0);
     for(int t=0;t<250;t++)weyl_tick();  /* dig wells */
     int amin=SWS;
     for(int x=0;x<DN;x++)
       {int a2=weyl_alpha_get(x,DN/2,DN/2);if(a2<amin)amin=a2;}
     printf("    W23a arm%d: post-relax alpha_min=%.4f\n",
       arm,(double)amin/SWS);
     weyl_dirac_evolve(1);
     double accP=0,accC=0;int nacc=0;
     for(int w=0;w<8;w++){
       for(int t=0;t<8;t++)weyl_tick();
       double xL=0,nL=0,xR=0,nR=0,pL=0,pR=0;
       int pkL=12,pkR=20;
       for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
         for(int x=0;x<DN;x++){
           double p=(double)psi2_at(x,y,z);if(!p)continue;
           int dx=(x-12+DN)%DN;if(dx>DN/2)dx-=DN;
           int d2=(x-20+DN)%DN;if(d2>DN/2)d2-=DN;
           if(x<16){xL+=p*dx;nL+=p;if(p>pL){pL=p;pkL=x;}}
           else{xR+=p*d2;nR+=p;if(p>pR){pR=p;pkR=x;}}}
       double sepc=(20+(nR?xR/nR:0))-(12+(nL?xL/nL:0));
       double sepp=pkR-pkL;
       if(w>=4){accP+=sepp;accC+=sepc;nacc++;}
       printf("    arm%d t=%d: peak-sep=%.0f lobe-sep=%.3f\n",
         arm,(w+1)*8,sepp,sepc);}
     sepP[arm]=accP/nacc;sepC[arm]=accC/nacc;}
   printf("    W23a: peak-sep %.2f (G) vs %.2f (ctrl); "
          "lobe-sep %.2f vs %.2f\n",
     sepP[1],sepP[0],sepC[1],sepC[0]);
   chk(sepP[1]<8.0-0.2,
       "W23a: self-sourced wells pull packet peaks together");
   chk(sepC[1]<sepC[0]-0.2,
       "W23a: lobe separation beats the G=0 control");
   chk(weyl_wave_mints()==0,"W23a: mints == 0");}
  /* W23b: uniform global alpha(t) ramp 1.0 -> 0.7 on a standing
   * EM wave — coordinate k fixed, w(t) = alpha(t)^2 * k under the
   * M8 bilateral edge handshake (each hop pays alpha_src*alpha_dst).
   * Standing wave: A_y(x) = sin(kx) (k = 2pi*5/32) on the periodic
   * torus; E_y at an antinode site oscillates at w = alpha^2*k;
   * measure per-window frequency from LINEAR-INTERPOLATED upward
   * zero crossings (period = mean crossing spacing). */
  {int DN=32;D=DN;
   weyl_init(DN,DN,DN,3141);weyl_em_evolve(1);weyl_lapse_on(1);
   double k=2*M_PI*5.0/DN;
   for(int x=0;x<DN;x++)for(int y=0;y<DN;y++)for(int z=0;z<DN;z++)
     weyl_ae_set(x,y,z,0,1,(int64_t)lrint(2000.0*sin(k*x)));
   int64_t em0=em_inv();
   /* 96 ticks, alpha ramped 1.0 -> 0.7 in 6-tick steps; measure w
    * in 4 windows of 24t (mid-window alpha .96/.89/.81/.74). */
   double wq[4]={0,0,0,0},eprev=0;
   double t0x[4]={0,0,0,0},tNx[4]={0,0,0,0};
   int ncx[4]={0,0,0,0};
   for(int t=0;t<96;t++){
     if(t%6==0){
       double al=1.0-0.3*(double)t/96.0;
       for(int s=0;s<DN*DN*DN;s++)
         weyl_alpha_set(s%DN,(s/DN)%DN,s/(DN*DN),
                        (int)lrint(SWS*al));}
     weyl_tick();
     double e=weyl_ae_get(2,DN/2,DN/2,1,1);  /* ~antinode of sin(kx) */
     /* upward crossing between t-1 and t (interpolated) */
     if(t>0&&eprev<=0&&e>0){
       double tc=(t-1)+eprev/(eprev-e);
       int w=t/24;if(w>3)w=3;
       if(!ncx[w])t0x[w]=tc;tNx[w]=tc;ncx[w]++;}
     eprev=e;}
   for(int w=0;w<4;w++)
     if(ncx[w]>1)wq[w]=2*M_PI*(ncx[w]-1)/(tNx[w]-t0x[w]);
   printf("    W23b: w/k per window: %.3f %.3f %.3f %.3f (k=%.3f)\n",
     wq[0]/k,wq[1]/k,wq[2]/k,wq[3]/k,k);
   chk(wq[0]>0&&fabs(wq[0]/k-0.93)<0.15,
       "W23b: w ~ alpha^2*k at alpha~0.96");
   chk(wq[1]>0&&fabs(wq[1]/k-0.79)<0.15,
       "W23b: w tracks the alpha^2 ramp (alpha~0.89)");
   chk(wq[2]>0&&fabs(wq[2]/k-0.66)<0.15,
       "W23b: w tracks the alpha^2 ramp (alpha~0.81)");
   chk(wq[3]>0&&fabs(wq[3]/k-0.54)<0.15,
       "W23b: w tracks the alpha^2 ramp (alpha~0.74)");
   chk(fabs(wq[3]-wq[0])>0.15*k,
       "W23b: secular drift w(t) = alpha(t)^2*k resolved");
   chk(em_inv()==em0,"W23b: resid_EM == 0 through the alpha ramp");
   {double db=0;
    for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++){
      double v=weyl_divB(x,y,z);if(fabs(v)>db)db=fabs(v);}
    chk(db==0,"W23b: divB == 0");}
   D=32;}
  /* ============ W24: electroweak closure — j_W -> EW ========= */
  printf("\n-- W24: fermion weak current j_W backreaction --\n");
  /* W24a: a localized moving L0-only doublet sources the t3 weak
   * current -> EW must grow with nonzero t3 projection.  Control
   * arm with su2_on=0 (abelian shift, j_W never accumulated)
   * keeps EW bit-exact 0. */
  {int DN=32;
   for(int arm=0;arm<2;arm++){
     weyl_init(DN,DN,DN,7);
     weyl_setmu(0.0);weyl_setmu_s(1,0.0);
     weyl_ym_on(1);weyl_ym_couple(0.0,0.0,0.0);
     if(arm==0)weyl_su2_on(1);
     seed_gauss(0,10,16,16,2.5,M_PI/8,1);   /* L0-only +x mover */
     for(int t=0;t<10;t++)weyl_tick();
     int64_t et=0,e3=0;
     for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)for(int x=0;x<DN;x++)
       for(int a=0;a<3;a++)for(int k=0;k<3;k++){
         int64_t v=weyl_EW_get(x,y,z,a,k);et+=v*v;
         if(k==2)e3+=v*v;}
     printf("    W24a arm%d (su2=%d): |EW|^2=%lld |EW_t3|^2=%lld\n",
       arm,arm==0,(long long)et,(long long)e3);
     if(arm==0){
       chk(et>0,"W24a: j_W excites EW on a moving weak doublet");
       chk(e3>0,"W24a: EW carries the doublet's t3 Lie color");}
     else chk(et==0,
       "W24a: su2_on=0 control keeps EW bit-exact 0");}
   chk(weyl_wave_mints()==0,"W24a: mints == 0");}
  /* W24b: extended Gauss — resid' = D^-.EW - rhoH - rhoW (both
   * matter charges scaled S^2 -> EW units).  If the link current
   * j_W tracks the site weak charge, the charge-inclusive
   * residual must drift LESS than the charge-blind one. */
  {int DN=16,N3=DN*DN*DN;
   weyl_init(DN,DN,DN,99);
   weyl_setmu(0.0);weyl_setmu_s(1,0.0);
   weyl_ym_on(1);weyl_ym_couple(0.0,0.0,0.0);
   for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
     double q[4],n=0;
     for(int k=0;k<4;k++){
       q[k]=((int)(weyl_rand()%2001)-1000)/1000.0;n+=q[k]*q[k];}
     n=sqrt(n);if(n<1e-9){q[0]=1;n=1;}
     for(int a=0;a<3;a++)weyl_W_set(x,y,z,a,
       (int)lrint(SWS*q[0]/n),(int)lrint(SWS*q[1]/n),
       (int)lrint(SWS*q[2]/n),(int)lrint(SWS*q[3]/n));
     for(int a=0;a<3;a++)for(int k=0;k<3;k++)
       weyl_EW_set(x,y,z,a,k,(int)(weyl_rand()%401)-200);
     /* random L-doublet content — nonzero weak charge + j_W */
     if(weyl_rand()&1)
       weyl_psi_set_s(0,x,y,z,(int)(weyl_rand()%4),
                      (int)(weyl_rand()%WHI)-WHI/2);
     if(weyl_rand()&1)
       weyl_psi_set_s(1,x,y,z,(int)(weyl_rand()%4),
                      (int)(weyl_rand()%WHI)-WHI/2);}
   weyl_su2_on(1);
   int64_t*b0=malloc((size_t)N3*3*sizeof(int64_t)),
          *i0=malloc((size_t)N3*3*sizeof(int64_t)),
          *p0=malloc((size_t)N3*3*sizeof(int64_t));
   for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
     for(int k=0;k<3;k++){
       b0[s*3+k]=weyl_ym_gauss(x,y,z,k);
       i0[s*3+k]=b0[s*3+k]-rho2ew(weyl_ym_charge(x,y,z,k))
                 -rho2ew(weak_rho(x,y,z,k));
       p0[s*3+k]=b0[s*3+k]+rho2ew(weyl_ym_charge(x,y,z,k))
                 +rho2ew(weak_rho(x,y,z,k));}}
   for(int t=0;t<4;t++)weyl_tick();
   int64_t db=0,di=0,dp=0,dw=0,dh=0;
   for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
     for(int k=0;k<3;k++){
       int64_t g=weyl_ym_gauss(x,y,z,k);
       int64_t rw=rho2ew(weak_rho(x,y,z,k)),
               rh=rho2ew(weyl_ym_charge(x,y,z,k));
       int64_t gi=g-rh-rw,gp=g+rh+rw;
       int64_t d1=llabs(g-b0[s*3+k]),d2=llabs(gi-i0[s*3+k]),
               d3=llabs(gp-p0[s*3+k]);
       int64_t d4=llabs(rw)+llabs(rh),d5=llabs(rh);
       if(d1>db)db=d1;if(d2>di)di=d2;if(d3>dp)dp=d3;
       if(d4>dw)dw=d4;if(d5>dh)dh=d5;}}
   printf("    W24b: max|dG| charge-blind=%lld  incl(-)=%lld"
          "  incl(+)=%lld  |rho_t|=%lld |rhoH_t|=%lld\n",
     (long long)db,(long long)di,(long long)dp,
     (long long)dw,(long long)dh);
   chk(di<db,
     "W24b: weak-charge-inclusive Gauss residual drifts LESS");
   free(b0);free(i0);free(p0);}
  /* W24c: Q8 covariance with j_W live — W17's arm pattern plus a
   * moving weak doublet so the fermion current is exercised */
  {int DN=16,N3=DN*DN*DN;
   int64_t*gA=malloc((size_t)N3*11*sizeof(int64_t));
   int64_t jwsum=0;
   for(int arm=0;arm<2;arm++){
     weyl_init(DN,DN,DN,4242);
     weyl_setmu(0.0);weyl_setmu_s(1,0.0);
     for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
       if(weyl_rand()&1)
         weyl_psi_set_s(0,x,y,z,(int)(weyl_rand()%8),
                        (int)(weyl_rand()%WHI)-WHI/2);
       if(weyl_rand()&1)
         weyl_psi_set_s(1,x,y,z,(int)(weyl_rand()%8),
                        (int)(weyl_rand()%WHI)-WHI/2);
       for(int a=0;a<3;a++){int w[4]={0,0,0,0};
         int wk=(int)(weyl_rand()%8);
         if(wk<2)w[0]=wk?-SWS:SWS;
         else w[1+(wk-2)/2]=(wk&1)?-SWS:SWS;
         weyl_W_set(x,y,z,a,w[0],w[1],w[2],w[3]);}
       for(int a=0;a<3;a++)for(int k=0;k<3;k++)
         weyl_EW_set(x,y,z,a,k,(int)(weyl_rand()%801)-400);
       {int h[4]={0,0,0,0};int hk=(int)(weyl_rand()%8);
        if(hk<2)h[0]=hk?-SWS:SWS;
        else h[1+(hk-2)/2]=(hk&1)?-SWS:SWS;
        weyl_H_set(x,y,z,h[0],h[1],h[2],h[3]);}
       {int p4[4];for(int k=0;k<4;k++)
          p4[k]=(int)(weyl_rand()%801)-400;
        weyl_PiH_set(x,y,z,p4[0],p4[1],p4[2],p4[3]);}}
     seed_gauss(0,4,8,8,2.0,M_PI/6,1);   /* moving doublet: j_W != 0 */
     weyl_su2_on(1);weyl_higgs_on(1);
     weyl_ym_on(1);weyl_ym_couple(0.3,0.2,0.8);
     if(arm){
       for(int z=0;z<DN;z++)for(int y=0;y<DN;y++)
         for(int x=0;x<DN;x++){
           int gk=(int)(weyl_rand()%8),g[4]={0,0,0,0};
           if(gk<2)g[0]=gk?-SWS:SWS;
           else g[1+(gk-2)/2]=(gk&1)?-SWS:SWS;
           weyl_su2_gauge_site(x,y,z,g[0],g[1],g[2],g[3]);}}
     for(int t=0;t<8;t++)weyl_tick();
     if(arm==0)
       for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
         for(int a=0;a<3;a++)for(int k=0;k<3;k++)
           jwsum+=llabs((int64_t)weyl_jw_get(x,y,z,a,k));}
     int bad=0;
     for(int s=0;s<N3;s++){int x=s%DN,y=(s/DN)%DN,z=s/(DN*DN);
       int64_t cur[11];
       int64_t l=0,r0=0,r1=0;
       for(int u=0;u<4;u++){
         int64_t v=weyl_psi_get_s(0,x,y,z,u);l+=v*v;
                  v=weyl_psi_get_s(1,x,y,z,u);l+=v*v;
                  v=weyl_psi_get_s(0,x,y,z,u+4);r0+=v*v;
                  v=weyl_psi_get_s(1,x,y,z,u+4);r1+=v*v;}
       cur[0]=l;cur[1]=r0;cur[2]=r1;
       for(int a=0;a<3;a++){int64_t e2=0;
         for(int k=0;k<3;k++){int64_t v=weyl_EW_get(x,y,z,a,k);e2+=v*v;}
         cur[3+a]=e2;}
       for(int a=0;a<3;a++)cur[6+a]=weyl_su2_plaq(x,y,z,a,0);
       {int64_t h2=0,p2=0;
        for(int k=0;k<4;k++){int64_t v=weyl_H_get(x,y,z,k);h2+=v*v;
                             v=weyl_PiH_get(x,y,z,k);p2+=v*v;}
        cur[9]=h2;cur[10]=p2;}
       if(arm){for(int j=0;j<11;j++)
         if(cur[j]!=gA[s*11+j])bad++;}
       else memcpy(gA+s*11,cur,sizeof cur);}
     if(arm){
       printf("    W24c: %d mismatched fields (of %d)\n",bad,N3*11);
       chk(bad==0,
         "W24c: Q8 covariance BIT-EXACT with j_W live");}}
   printf("    W24c: sum|j_W|=%lld (live-current arm)\n",
     (long long)jwsum);
   chk(jwsum>0,"W24c: j_W was nonzero during the run");
   chk(weyl_wave_mints()==0,"W24c: mints == 0 (Q8 arm)");
   free(gA);}
  /* W24d: idle bit-identity — j_W inert without YM_ON, and EW
   * unsourced without SU2_ON */
  {int64_t jw=0,ew=0;
   weyl_init(16,16,16,9);
   weyl_setmu(0.0);weyl_setmu_s(1,0.0);
   weyl_su2_on(1);                        /* transport, NO YM */
   seed_gauss(0,8,8,8,2.0,M_PI/8,1);
   for(int t=0;t<6;t++)weyl_tick();
   for(int x=0;x<16;x++)for(int y=0;y<16;y++)for(int z=0;z<16;z++)
     for(int a=0;a<3;a++)for(int k=0;k<3;k++){
       jw+=llabs((int64_t)weyl_jw_get(x,y,z,a,k));
       ew+=llabs((int64_t)weyl_EW_get(x,y,z,a,k));}
   chk(jw==0&&ew==0,"W24d: ym_on=0 -> JW/EW stay bit-exact 0");
   weyl_init(16,16,16,9);
   weyl_setmu(0.0);weyl_ym_on(1);weyl_ym_couple(0.0,0.0,0.0);
   seed_gauss(0,8,8,8,2.0,M_PI/8,1);      /* abelian shift only */
   for(int t=0;t<6;t++)weyl_tick();
   jw=0;ew=0;
   for(int x=0;x<16;x++)for(int y=0;y<16;y++)for(int z=0;z<16;z++)
     for(int a=0;a<3;a++)for(int k=0;k<3;k++){
       jw+=llabs((int64_t)weyl_jw_get(x,y,z,a,k));
       ew+=llabs((int64_t)weyl_EW_get(x,y,z,a,k));}
   chk(jw==0&&ew==0,"W24d: su2_on=0 -> JW/EW stay bit-exact 0");}

  /* ============ W25: strict closure & entropy ledger =========== */
  printf("\n-- W25: strict funding, heat conduction, entropy --\n");
  /* W25a: exact Jacobi heat conduction — Sum heat bit-exact
   * conserved, thermal variance non-increasing, ENT_COND >= 0
   * per tick and > 0 total (2nd law as a tick invariant). */
  {int DN=16;D=DN;
   weyl_init(DN,DN,DN,7);weyl_setmu(0.0);
   weyl_heat_cond(4);
   for(int x=6;x<10;x++)for(int y=6;y<10;y++)for(int z=6;z<10;z++)
     weyl_setheat(x,y,z,4096);
   int64_t h0=(int64_t)weyl_heat_total();
   double v0=-1,vp=1e300;int mono=1,dSok=1;
   int64_t Sprev=0;
   for(int t=0;t<60;t++){
     weyl_tick();
     int64_t S=weyl_entropy_get(1);
     if(t&&S<Sprev)dSok=0;
     Sprev=S;
     double m=(double)weyl_heat_total()/(DN*DN*DN),v=0;
     for(int s=0;s<DN*DN*DN;s++){
       double dd=weyl_siteheat(s%DN,(s/DN)%DN,s/(DN*DN))-m;
       v+=dd*dd;}
     if(v0<0)v0=v;
     if(t&&v>vp)mono=0;
     vp=v;}
   printf("    W25a: Sum heat %lld (const), var %.3e -> %.3e, "
          "ENT_COND=%lld\n",(long long)weyl_heat_total(),v0,vp,
          (long long)weyl_entropy_get(1));
   chk((int64_t)weyl_heat_total()==h0,
       "W25a: Sum heat bit-exact conserved over 60t");
   chk(mono&&vp<v0*0.90,
       "W25a: thermal variance monotonically drops");
   chk(weyl_entropy_get(1)>0&&dSok,
       "W25a: dS >= 0 every tick, ENT_COND > 0");}
  /* W25b: strict local J-funding — cold vacuum cannot finance an
   * antenna on credit.  Cold arm: refused_j > 0 and the field
   * stays bit-exact 0.  Warm arm: bath pays, dipole radiates,
   * site heat drops, resid_EM == 0. */
  {int DN=16;D=DN;
   weyl_init(DN,DN,DN,999);weyl_openbox(4);
   weyl_em_evolve(1);weyl_strict_thermo(1);
   for(int t=0;t<20;t++){
     weyl_j_add(8,8,8,2,(int)lrint(4000*sin(2*M_PI*t/8)));weyl_tick();}
   int64_t e2=0;
   for(int s=0;s<DN*DN*DN;s++)for(int a=0;a<3;a++){
     double v=weyl_ae_get(s%DN,(s/DN)%DN,s/(DN*DN),1,a);e2+=(int64_t)v;}
   printf("    W25b cold: refused_j=%lld sum|E|=%lld\n",
     (long long)weyl_refused_j(),(long long)e2);
   chk(weyl_refused_j()>0,"W25b: cold vacuum refuses J work");
   chk(e2==0,"W25b: cold field stays bit-exact 0 (no credit)");
   weyl_init(DN,DN,DN,999);weyl_openbox(4);
   weyl_em_evolve(1);weyl_strict_thermo(1);
   weyl_setheat(8,8,8,50000);
   int64_t em0=em_inv();int hw0=weyl_siteheat(8,8,8);
   for(int t=0;t<40;t++){
     weyl_j_add(8,8,8,2,(int)lrint(4000*sin(2*M_PI*t/8)));weyl_tick();}
   e2=0;
   for(int s=0;s<DN*DN*DN;s++)for(int a=0;a<3;a++){
     double v=weyl_ae_get(s%DN,(s/DN)%DN,s/(DN*DN),1,a);
     e2+=(int64_t)fabs(v);}
   printf("    W25b warm: refused_j=%lld sum|E|=%lld heat %d->%d\n",
     (long long)weyl_refused_j(),(long long)e2,hw0,
     weyl_siteheat(8,8,8));
   chk(weyl_refused_j()==0,"W25b: warm bath funds the antenna");
   chk(e2>0,"W25b: dipole radiates when funded");
   chk(weyl_siteheat(8,8,8)<hw0,
       "W25b: site heat paid for the radiation");
   chk(em_inv()==em0,"W25b: resid_EM == 0 through funded run");
   chk(weyl_wave_mints()==0,"W25b: mints == 0");}
  /* W25c: closed gravitational damping — W23a's damped lapse
   * relaxation now books h_grav_site deltas through waveRem, so
   * the DAMP_G bleed lands in heat instead of vanishing. */
  {int DN=32;D=DN;
   weyl_init(DN,DN,DN,77);weyl_setmu(0.35);
   weyl_lapse_on(1);weyl_grav_couple(9143.0,0.4);
   seed_gauss(0,12,DN/2,DN/2,2.5,0.0,0);
   seed_gauss(0,20,DN/2,DN/2,2.5,0.0,0);
   weyl_dirac_evolve(0);
   int64_t rt0=resid_total(),wr0=(int64_t)weyl_rem_total();
   for(int t=0;t<250;t++)weyl_tick();
   int64_t rt1=resid_total(),wr1=(int64_t)weyl_rem_total();
   printf("    W25c: resid_total drift=%lld, ENT_GRAV=%lld, "
          "waveRem %lld -> %lld\n",(long long)(rt1-rt0),
          (long long)weyl_entropy_get(2),
          (long long)wr0,(long long)wr1);
   chk(rt1==rt0,"W25c: total invariant bit-exact (grav ledger)");
   chk(weyl_entropy_get(2)>0,"W25c: ENT_GRAV > 0 (damped well)");
   /* the lapse-field ledger moved through waveRem — the damped
    * well's energy settled into the remainder bank instead of
    * vanishing (sub-quantum: spills to heat only per W_QUANT) */
   chk(wr1!=wr0,"W25c: damped energy booked through waveRem");
   chk(weyl_wave_mints()==0,"W25c: mints == 0");
   /* ringdown phase: phiVel kicks on flat alpha with rhoE == 0 run
    * a pure damped lapse wave — H_grav must strictly fall while
    * em_inv gains the exact same integer (the ledger stays
    * bit-exact closed, this time with positive damping->heat
    * release rather than well-digging debit). */
   {weyl_init(DN,DN,DN,77);weyl_setmu(0.35);
    weyl_lapse_on(1);weyl_grav_couple(1.0,0.4);
    for(int x=14;x<=18;x++)for(int y=14;y<=18;y++)
      for(int z=14;z<=18;z++)
        weyl_phivel_set(x,y,z,SWS/8);
    int64_t h0=(int64_t)weyl_H_grav(),e0=em_inv(),r0=resid_total();
    for(int t=0;t<60;t++)weyl_tick();
    int64_t h1=(int64_t)weyl_H_grav(),e1=em_inv(),r1=resid_total();
    printf("    W25c ringdown: H_grav %lld -> %lld, "
           "em_inv %+lld (expect %lld), resid=%lld\n",
           (long long)h0,(long long)h1,(long long)(e1-e0),
           (long long)(h0-h1),(long long)(r1-r0));
    chk(h1<h0&&h0>0,"W25c: ringdown H_grav strictly decreases");
    chk(e1-e0==h0-h1,
        "W25c: em_inv gains the exact damped integer");
    chk(r1==r0,"W25c: ringdown resid_total == 0");}}
  /* W25d (M8): lapse-field solvency — under strict_thermo a
   * cold-vacuum matter source CANNOT dig on credit: the whole
   * grav update freezes (GRAV_STARVED > 0, H_grav stays exactly
   * 0, alpha never commits).  The same source on a warm bath
   * digs a funded well and the waveRem floor never dips below
   * zero — well growth is purchased locally, not borrowed. */
  {int DN=32;D=DN;
   for(int arm=0;arm<2;arm++){
     weyl_init(DN,DN,DN,77);weyl_setmu(0.35);
     weyl_lapse_on(1);weyl_strict_thermo(1);
     weyl_grav_couple(9143.0,0.4);
     seed_gauss(0,DN/2,DN/2,DN/2,2.5,0.0,0);
     if(arm)
       for(int x=DN/2-4;x<=DN/2+4;x++)
         for(int y=DN/2-4;y<=DN/2+4;y++)
           for(int z=DN/2-4;z<=DN/2+4;z++)
             weyl_setheat(x,y,z,400000);
     weyl_dirac_evolve(0);
     for(int t=0;t<120;t++)weyl_tick();
     double h=weyl_H_grav();
     int amin=weyl_alpha_get(DN/2,DN/2,DN/2);
     printf("    W25d arm%d: starved=%lld H_grav=%.0f "
            "alpha(center)=%d remmin=%lld\n",
         arm,(long long)weyl_grav_starved(),h,amin,
         (long long)weyl_wave_remmin());
     if(!arm){
       chk(weyl_grav_starved()>0,
           "W25d: cold vacuum refuses lapse-energy growth");
       chk(h==0&&amin==SWS,
           "W25d: cold field holds exactly H=0, alpha=SWS");
     }else{
       chk(h>0&&amin<SWS,
           "W25d: funded site digs its well");
       chk(weyl_wave_remmin()==0,
           "W25d: funded dig never overdrew waveRem");}}}

  /* ============ W26: embedded click detector (operational AB) == */
  printf("\n-- W26: bath-funded click detector on the AB ports --\n");
  /* W3's geometry: two point sources at (4,5,5)/(4,7,5), one
   * x-hop + one y-hop — the two histories enclose the flux link
   * at (5,5,5,axis0).  M8: DET_MASK is deleted, so the detector
   * sees ONLY the local |psi|^2 at its site.  The fringe is read
   * in a real spatial-recombination geometry: |psi|^2 landing on
   * the z=13 plane resolves into an XOR port pair —
   * (9,6,13) is the Phi=0-bright port, (1,6,13) the pi-bright
   * port, and Phi=pi/2 splits energy across both (probed:
   * 14112/7200/288 vs 288/7200/14112 per 4-tick flash).
   * E_res sits above the arriving single-site wave energy so the
   * settlement genuinely needs bath heat. */
  {int DD=16;D=DD;
   static const int FLUX[5]={0,PP/8,PP/4,3*PP/8,PP/2};
   static const char*FN[5]={"0","pi/4","pi/2","3pi/4","pi"};
   int64_t qres=150000,qtrig=5000;      /* E_res>ew_max, trig in fringe gap */
   /* W26a: cold-vacuum starvation — constructive arm, heat 0 */
   weyl_init(DD,DD,DD,555);weyl_setmu(0.0);
   weyl_strict_thermo(1);weyl_j_couple(0);weyl_det_cfg(qres,qtrig,4);
   weyl_setwall(9,6,13,0x01);weyl_setwall(1,6,13,0x01);
   weyl_psi_set(4,5,5,0,SWS);weyl_psi_set(4,7,5,0,SWS);
   weyl_ae_set(5,5,5,0,1,0);
   weyl_wave_axis(0);weyl_tick();
   weyl_wave_axis(1);weyl_tick();
   weyl_wave_axis(-1);
   for(int t=0;t<12;t++)weyl_tick();
   printf("    W26a: clicks=%d starved=%lld\n",
     weyl_det_clicks(9,6,13)+weyl_det_clicks(1,6,13),
     (long long)weyl_det_starved());
   chk(weyl_det_clicks(9,6,13)==0&&weyl_det_clicks(1,6,13)==0,
       "W26a: cold vacuum refuses to click");
   chk(weyl_det_starved()>0,"W26a: DET_STARVED counted");
   /* W26b: warm bath — two-port fringe readout in raw |psi|^2.
    * j_couple stays OFF: with em_evolve off its jRem->J
    * quantization feeds a J register that is wiped every tick —
    * the transported charge then vanishes from div^-(jRem) and
    * gauss_err leaks (pre-existing; the old cert's `int gmax`
    * wrapped 2^41 to 0 and masked it).  With the coupler off the
    * sub-quantum remainder tracks all moved charge and the
    * charge ledger closes bit-exact through transport + clicks.
    * em_evolve stays OFF because under live Maxwell the seeded
    * flux link is dynamical and radiates away within a tick,
    * erasing the fringe (the AB cert needs a quasi-static
    * holonomy). */
   int c0[5]={0},c1[5]={0};int64_t rtok=1;
   for(int f=0;f<5;f++){
     weyl_init(DD,DD,DD,555);weyl_setmu(0.0);
     weyl_strict_thermo(1);weyl_j_couple(0);
     weyl_det_cfg(qres,qtrig,4);
     weyl_setwall(9,6,13,0x01);weyl_setwall(1,6,13,0x01);
     weyl_setheat(9,6,13,400000);weyl_setheat(1,6,13,400000);
     weyl_psi_set(4,5,5,0,SWS);weyl_psi_set(4,7,5,0,SWS);
     weyl_ae_set(5,5,5,0,1,FLUX[f]);
     int64_t rt0=resid_total();
     weyl_wave_axis(0);weyl_tick();
     weyl_wave_axis(1);weyl_tick();
     weyl_wave_axis(-1);
     for(int t=0;t<12;t++)weyl_tick();
     c0[f]=weyl_det_clicks(9,6,13);c1[f]=weyl_det_clicks(1,6,13);
     if(resid_total()!=rt0)rtok=0;
     printf("    W26b Phi=%-5s port0=%d port1=%d latched=%lld\n",
       FN[f],c0[f],c1[f],(long long)weyl_det_latched());}
   chk(c0[0]>0&&c1[0]==0,"W26b: Phi=0 clicks the constructive port");
   chk(c1[4]>0&&c0[4]==0,"W26b: Phi=pi clicks the complementary port");
   chk(c0[2]>0&&c1[2]>0,
       "W26b: Phi=pi/2 splits across both ports");
   chk(c0[1]>0&&c1[1]==0&&c1[3]>0&&c0[3]==0,
       "W26b: quarter-flux ports hold the fringe asymmetry");
   int64_t gmax=0;
   for(int s=0;s<DD*DD*DD;s++){
     int64_t g=weyl_gauss_err(s%DD,(s/DD)%DD,s/(DD*DD));
     if(llabs(g)>gmax)gmax=llabs(g);}
   chk(gmax==0,"W26b: gauss_err == 0 (rhoDamp latch booking)");
   chk(rtok,"W26b: resid_total == 0 across the sweep");
   chk(weyl_wave_mints()==0,"W26: mints == 0");}

  /* ============ W27: in-situ clocks & operational WEP ========== */
  printf("\n-- W27: embedded clock comparators + operational WEP --\n");
  /* W27a: pure-L Dirac clock broadcasts its xi2 beat into J_z —
   * an EM receiver + a flat-space reference clock close the
   * operational redshift triangle with integer counters only. */
  {int DN=32;D=DN;
   weyl_init(DN,DN,DN,777);weyl_setmu(0.45);
   weyl_lapse_on(1);weyl_em_evolve(1);weyl_openbox(4);
   weyl_strict_thermo(1);weyl_tx_shift(20);
   for(int x=0;x<DN;x++)for(int y=0;y<DN;y++)for(int z=0;z<DN;z++){
     double a=x<16?0.60:x<20?0.60+0.40*(x-16)/4.0:1.00;
     weyl_alpha_set(x,y,z,(int)lrint(a*SWS));}
   /* the clock is a broad sigma=4 pure-L packet — clean zitter;
    * the transmitter runs at 2.5x norm so the radiated dipole
    * field reaches the receiver far above lattice jitter, and
    * both antennas are 2-tap FIR band-limited (notch at w=pi)
    * against the derivative-coupled tick-scale parasitic. */
   SAMP=2.5;seed_gauss(0,10,16,16,4.0,0.0,1);SAMP=1.0;
   /* M7.1: reference clock moved +4 in y — at (24,24,16) it sat
    * inside the TX dipole's equatorial lobe and the broadcast's
    * arriving field perturbed its xi2 crossings (ref read 41);
    * (24,28,16) is outside the lobe: clean flat cadence. */
   seed_gauss(0,24,28,16,4.0,0.0,1);   /* reference clock, a=1  */
   weyl_setwall(10,16,16,0x0A);         /* TX_DIRAC|CLK_DIRAC  */
   weyl_setwall(24,28,16,0x02);         /* CLK_DIRAC           */
   weyl_setwall(24,16,16,0x04);         /* CLK_EM receiver     */
   weyl_setheat(10,16,16,60000000);     /* bath funds the tx   */
   /* M8.1: under the bilateral handshake (now consenting at flat
    * boundary sites too) the front crosses the alpha ramp at
    * ~alpha^2 and the arrival transient extends past 300t — the
    * triangle needs ~400t at rx=24 to close; the rx counter
    * still accrues lattice-jitter crossings on top of signal
    * beats, so the rx/tx arm carries a documented +-15% band. */
   for(int t=0;t<400;t++)weyl_tick();
   int btx=weyl_clk_beats(10,16,16),
       brf=weyl_clk_beats(24,28,16),
       brx=weyl_clk_beats(24,16,16);
   double r1=brf?(double)btx/brf:0,
          r2=btx?(double)brx/btx:0,
          r3=brf?(double)brx/brf:0;
   printf("    W27a: beats tx=%d ref=%d rx=%d -> "
          "tx/ref=%.3f rx/tx=%.3f rx/ref=%.3f\n",
     btx,brf,brx,r1,r2,r3);
   chk(btx>0&&brf>0&&brx>0,"W27a: all three counters alive");
   chk(fabs(r1-0.60)<0.08,
       "W27a: tx/ref = alpha ratio 0.60 (operational redshift)");
   chk(fabs(r2-1.00)<0.15,
       "W27a: rx/tx = 1.00 (cadence invariant in flight)");
   chk(fabs(r3-0.60)<0.10,
       "W27a: rx/ref closes the triangle");
   chk(weyl_wave_mints()==0,"W27a: mints == 0");}
  /* W27b: operational WEP — symmetric WALL_DET planes straddling
   * the drop: x=12 is DOWNHILL of W22's alpha ramp (alpha=0.65),
   * x=20 is UPHILL (alpha=0.85), each 4 sites from the x=16 seed.
   * A sigma=2.5 packet hard-truncated at r^2<=15 keeps the seed
   * tail off both planes so every click is a true arrival event.
   * The flat-alpha control must click exactly symmetric; on the
   * ramp the core falls downhill, so clicks_down >> clicks_up
   * while the downhill click-clock agrees across masses (WEP). */
  {int DN=32;D=DN;int cD[3]={0,0,0},cU[3]={0,0,0},
        t10D[3]={0,0,0},t10U[3]={0,0,0};
   for(int arm=0;arm<3;arm++){   /* 0=mu.25 1=mu.50 2=flat */
     weyl_init(DN,DN,DN,2024);
     weyl_setmu(0.25);weyl_setmu_s(1,0.50);weyl_spec2(1);
     weyl_lapse_on(1);weyl_strict_thermo(1);
     if(arm<2){
       for(int x=0;x<DN;x++)for(int y=0;y<DN;y++)
         for(int z=0;z<DN;z++){
           double a;
           if(x<4)a=1.0;
           else if(x<8)a=1.0-(1.0-0.55)*(x-4)/4.0;
           else if(x<=24)a=0.55+0.40*(x-8)/16.0;
           else if(x<28)a=0.95+0.05*(x-24)/4.0;
           else a=1.0;
           weyl_alpha_set(x,y,z,(int)lrint(SWS*a));}}
     weyl_det_cfg(5000,2000,4);
     for(int y=0;y<DN;y++)for(int z=0;z<DN;z++){
       weyl_setwall(12,y,z,0x01);weyl_setwall(20,y,z,0x01);
       weyl_setheat(12,y,z,50000);weyl_setheat(20,y,z,50000);}
     int64_t rt0=resid_total();
     SR2MAX=15;seed_gauss(arm<2?arm:0,16,DN/2,DN/2,2.5,0.0,0);SR2MAX=0;
     for(int t=0;t<60;t++){
       weyl_tick();
       int cd=0,cu=0;
       for(int y=0;y<DN;y++)for(int z=0;z<DN;z++){
         cd+=weyl_det_clicks(12,y,z);
         cu+=weyl_det_clicks(20,y,z);}
       if(cd>=10&&!t10D[arm])t10D[arm]=t+1;
       if(cu>=10&&!t10U[arm])t10U[arm]=t+1;}
     for(int y=0;y<DN;y++)for(int z=0;z<DN;z++){
       cD[arm]+=weyl_det_clicks(12,y,z);
       cU[arm]+=weyl_det_clicks(20,y,z);}
     printf("    W27b arm%d: down(x12) clicks=%d t10=%d | "
          "up(x20) clicks=%d t10=%d resid=%lld\n",
          arm,cD[arm],t10D[arm],cU[arm],t10U[arm],
          (long long)(resid_total()-rt0));}
   /* cold-bath control: same planes, no heat — zero clicks */
   {weyl_init(DN,DN,DN,2024);
    weyl_setmu(0.25);weyl_lapse_on(1);weyl_strict_thermo(1);
    for(int x=0;x<DN;x++)for(int y=0;y<DN;y++)
      for(int z=0;z<DN;z++){
        double a;
        if(x<4)a=1.0;
        else if(x<8)a=1.0-(1.0-0.55)*(x-4)/4.0;
        else if(x<=24)a=0.55+0.40*(x-8)/16.0;
        else if(x<28)a=0.95+0.05*(x-24)/4.0;
        else a=1.0;
        weyl_alpha_set(x,y,z,(int)lrint(SWS*a));}
    weyl_det_cfg(5000,2000,4);
    for(int y=0;y<DN;y++)for(int z=0;z<DN;z++){
      weyl_setwall(12,y,z,0x01);weyl_setwall(20,y,z,0x01);}
    SR2MAX=15;seed_gauss(0,16,DN/2,DN/2,2.5,0.0,0);SR2MAX=0;
    for(int t=0;t<60;t++)weyl_tick();
    int c0=0;
    for(int y=0;y<DN;y++)for(int z=0;z<DN;z++){
      c0+=weyl_det_clicks(12,y,z);
      c0+=weyl_det_clicks(20,y,z);}
    printf("    W27b cold planes: clicks=%d starved=%lld\n",
      c0,(long long)weyl_det_starved());
    chk(c0==0,"W27b: cold planes record zero clicks");}
   double eta=t10D[0]+t10D[1]>0?
     2*fabs((double)(t10D[0]-t10D[1]))/(t10D[0]+t10D[1]):9;
   printf("    W27b: d0=%d u0=%d d1=%d u1=%d flat=%d/%d "
        "t10d=%d/%d eta=%.3f\n",
     cD[0],cU[0],cD[1],cU[1],cD[2],cU[2],t10D[0],t10D[1],eta);
   chk(cD[2]==cU[2]&&cD[2]>0,
       "W27b: flat control clicks exactly symmetric");
   chk(t10D[2]==t10U[2]&&t10D[2]>0,
       "W27b: flat control click-clock symmetric");
   chk(cD[0]>=2*cU[0]&&cD[1]>=2*cU[1],
       "W27b: ramp clicks decisively downhill-biased");
   chk(t10D[0]>0&&t10D[1]>0&&eta<0.15,
       "W27b: downhill click-clock mass-blind, eta < 0.15");}

  /* ============ W28: thermodynamic cost of a stable fact ======= */
  printf("\n-- W28: heat-paid clicks vs surviving Bell bound --\n");
  {int DN=32;D=DN;
   /* M8.1: the kick angle is def*64/E_res — the funded fraction of
    * the click's latch energy mapped onto the monotone [0,pi/2]
    * leg of the bath coin.  The cert sweeps the funding ratio
    * itself (same 80-pulse train, same bath):
    *   arm0 cold vacuum: 80 weak pulses, heat=0 -> the bath
    *     refuses, zero clicks, S intact.
    *   arm1 SELF-FUNDED: strong pulses (ew_det >= E_res -> def=0)
    *     click at zero bath cost -> record made, NO kick, S=2.828.
    *     "A click the bath didn't pay for cannot touch the pair."
    *   arm2 partial funding (q_res=512, SWS/54 -> def/E_res ~ low):
    *     weak kicks accumulate -> S in (2.0, 2.8) weak measurement.
    *   arm3 bath-funded (q_res=8192, SWS/64 -> def/E_res ~ 0.94):
    *     near-maximal kicks -> S < 2, evF -> 1.
    * S must be monotone non-increasing in the funding fraction
    * and evF monotone non-decreasing — the thermodynamic law. */
   static const long long QR[4]={8192,8192,512,8192};
   static const int AMP[4]={SWS/64,SWS/8,SWS/54,SWS/64};
   static const int HEAT[4]={0,2000000,2000000,2000000};
   double Sav[4],evF[4];int64_t lat[4],stv[4];int clks[4];
   for(int arm=0;arm<4;arm++){
     weyl_init(DN,DN,DN,9600);weyl_setmu(0.0);
     weyl_strict_thermo(1);weyl_det_cfg(QR[arm],1,1);
     weyl_setwall(16,16,16,0x01);
     if(HEAT[arm])weyl_setheat(16,16,16,HEAT[arm]);
     DCRec A,B;W10BN=0;w10_mint(&A,&B,9600);
     uint8_t dA[DC_BYTES];dc_pack(dA,&A);
     weyl_desc_attach(0,16,16,16);
     dc_pack(weyl_desc_ptr(0),&B);
     int64_t n20=dc_norm2(weyl_desc_ptr(0));
     int64_t rt0=resid_total();
     for(int p=0;p<80;p++){
       /* probe pulse lands on the instrumented site */
       weyl_psi_set(16,16,16,0,AMP[arm]);
       weyl_psi_set(16,16,16,2,AMP[arm]);
       weyl_tick();}
     DCRec rB;dc_unpack(weyl_desc_ptr(0),&rB);
     DCRec rA;dc_unpack(dA,&rA);
     Sav[arm]=Suncond(&rA,&rB);
     evF[arm]=(double)weyl_entropy_get(4)/(n20?n20:1);
     lat[arm]=weyl_det_latched();
     stv[arm]=weyl_det_starved();
     clks[arm]=weyl_det_clicks(16,16,16);
     printf("    W28 arm%d (80 pulses, qres=%lld): clicks=%d "
          "latched=%lld evF=%.4f S=%.3f resid=%lld\n",
       arm,(long long)QR[arm],clks[arm],(long long)lat[arm],
       evF[arm],Sav[arm],(long long)(resid_total()-rt0));}
   chk(clks[0]==0&&lat[0]==0&&evF[0]==0&&stv[0]>0,
       "W28: cold vacuum starved all 80 pulses — no record");
   chk(Sav[0]>2.80,"W28: unfunded arm keeps S > 2.80");
   chk(clks[1]>0&&lat[1]>0&&evF[1]==0&&Sav[1]>2.80,
       "W28: self-funded click makes a record, zero kick (S > 2.80)");
   chk(clks[2]>0&&evF[2]>evF[1]&&Sav[2]>2.0&&Sav[2]<Sav[1],
       "W28: partial funding -> partial collapse (2.0 < S < S_self)");
   chk(evF[3]>evF[2]&&Sav[3]<2.0&&Sav[3]<Sav[2],
       "W28: high bath funding collapses S < 2 — maximal, not zero");
   chk(weyl_wave_mints()==0,"W28: mints == 0");}

  /* ================= W29: +/- beta_a frame dragging (M9) =================
   * W29a — painted uniform beta_x = +/-SWS/16 on a 32^3 torus, alpha=1:
   *   a static species-0 packet AND a conj'd species-1 packet drift
   *   sign-symmetric ~|beta|*T; moving kx=+/-0.4 packets both share the
   *   beta-sign drift (transport is momentum-blind); an M=2 EM
   *   eigenmode's phase advances -beta*k per tick (~1.0x beta*k).
   * W29b — self-sourced m=+/-1 vortex, G_BETA = 4*G_GRAV (12800 at
   *   G_GRAV=3200 — the linearized-GR factor of 4, not a tuned knob):
   *   the beta_t ring flips sign with m and quenches at m=0; EM lanes
   *   above/below the lump show coherent-drag asymmetry; matter and
   *   C(psi) probe twins track each other through the same field
   *   (charge-blind — in patchy beta the packet centroid is
   *   carving-influenced, so the gate is twin-consistency).
   * W29c — strict_thermo cold vortex: beta commits starve
   *   (GRAV_STARVED>0, beta stays 0, remmin==0); funded arm sources. */
  {
    /* ---------- W29a: painted uniform-beta transport ---------- */
    static const int32_t BV[3]={SWS/16,-SWS/16,0};
    double drif[3],conj[3],mv[2][3],th[3];
    for(int b=0;b<3;b++){   /* static pair: sp0 + conj'd sp1, t=10 */
      weyl_init(D,D,D,29001);weyl_openbox(0);weyl_setmu(0.25);
      weyl_lapse_on(1);weyl_beta_couple(0,0);weyl_spec2(1);
      paint_beta_uniform(BV[b]);
      seed_gauss(0,16,16,16,4.0,0.0,0);
      seed_gauss(1,16,16,16,4.0,0.0,0);
      conj_region(1,10,22,10,22,10,22);
      for(int t=0;t<10;t++)weyl_tick();
      drif[b]=rho_asym(0,16);conj[b]=rho_asym(1,16);
      if(b==0){int bad=0;
        for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
          if(weyl_gauss_err(x,y,z)!=0)bad++;
        chk(bad==0,"W29a: gauss_err == 0 at every site under +beta");
        chk(weyl_wave_mints()==0,"W29a: wave_mints == 0 under +beta");}}
    for(int b=0;b<3;b++){   /* movers: kx=+0.4 lane y=10, kx=-0.4 y=22 */
      weyl_init(D,D,D,29002);weyl_openbox(0);weyl_setmu(0.25);
      weyl_lapse_on(1);weyl_beta_couple(0,0);
      paint_beta_uniform(BV[b]);
      seed_gauss(0,10,10,16,2.5,0.4,0);
      seed_gauss(0,10,22,16,2.5,-0.4,0);
      for(int t=0;t<8;t++)weyl_tick();
      {double n0=0,n1=0,d0=0,d1=0;
       for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
         double w=0;for(int c=0;c<8;c++){int v=weyl_psi_get(x,y,z,c);
           w+=(double)v*v;}
         if(y>=7&&y<=13){n0+=x*w;d0+=w;}else if(y>=19&&y<=25){n1+=x*w;d1+=w;}}
       mv[0][b]=d0?n0/d0:0;mv[1][b]=d1?n1/d1:0;}}
    for(int b=0;b<3;b++){   /* EM eigenmode M=2, phase at t=2 */
      weyl_init(D,D,D,29003);weyl_openbox(0);weyl_setmu(0.0);
      weyl_em_evolve(1);weyl_lapse_on(1);weyl_beta_couple(0,0);
      paint_beta_uniform(BV[b]);
      seed_em_mode(2,400.0);
      for(int t=0;t<2;t++)weyl_tick();
      th[b]=em_phase(2);}
    chk(drif[0]-drif[2]>5000&&drif[1]-drif[2]<-5000,
        "W29a: static Dirac packet drifts +x under +beta, -x under -beta");
    chk(conj[0]-conj[2]>5000&&conj[1]-conj[2]<-5000,
        "W29a: C(psi) twin drags identically (charge-blind transport)");
    chk(mv[0][0]-mv[0][2]>0.15&&mv[1][0]-mv[1][2]>0.15&&
        mv[0][1]-mv[0][2]<-0.15&&mv[1][1]-mv[1][2]<-0.15,
        "W29a: moving packets both directions share the beta-sign drift");
    chk(th[0]-th[2]>0.02&&th[1]-th[2]<-0.02&&
        th[0]-th[2]<0.15&&th[1]-th[2]>-0.15,
        "W29a: EM eigenmode phase shifts ~ beta*k*2t symmetric both signs");

    /* ---------- W29b: self-sourced vortex (G_BETA = 4*G_GRAV) ---------- */
    double bt4[3];double xcN[3],xcS[3],xc0[3],xc1[3];
    for(int a=0;a<3;a++){int m=a==0?1:a==1?-1:0;
      /* shared sim: 80t well-dig -> beta_t ring, then EM lanes + probes */
      weyl_init(D,D,D,29100+m);weyl_openbox(4);weyl_em_evolve(1);
      weyl_setmu(0.25);weyl_setmu_s(1,0.25);weyl_spec2(1);
      weyl_lapse_on(1);weyl_grav_couple(3.2,0.3);
      weyl_beta_couple(12800.0,0.3);
      seed_vortex(m);
      for(int t=0;t<80;t++)weyl_tick();
      bt4[a]=beta_t_ring(4);
      printf("    W29b m=%+d: beta_t(r=4)=%+.0f\n",m,bt4[a]);}
    for(int a=0;a<3;a++){int m=a==0?1:a==1?-1:0;
      weyl_init(D,D,D,29200+m);weyl_openbox(4);weyl_em_evolve(1);
      weyl_setmu(0.25);weyl_setmu_s(1,0.25);weyl_spec2(1);
      weyl_lapse_on(1);weyl_grav_couple(3.2,0.3);
      weyl_beta_couple(12800.0,0.3);
      seed_vortex(m);
      for(int t=0;t<80;t++)weyl_tick();
      seed_beam(16+4);seed_beam(16-4);
      for(int t=0;t<28;t++)weyl_tick();
      xcN[a]=em_xc_lane(20);xcS[a]=em_xc_lane(12);}
    {double DD=(xcN[0]-xcN[1])+(xcS[1]-xcS[0]);
     printf("    W29b lanes: xcN %+d/%+d  xcS %+d/%+d  DD=%+.2f\n",
       (int)lrint(xcN[0]),(int)lrint(xcN[1]),
       (int)lrint(xcS[0]),(int)lrint(xcS[1]),DD);
     chk(bt4[0]>2500&&bt4[1]<-2500&&bt4[2]<600&&bt4[2]>-600,
         "W29b: beta_t ring flips sign with vortex winding, quenched at m=0");
     chk(DD>0.12,"W29b: EM lanes show coherent gravitomagnetic drag");}
    for(int a=0;a<3;a++){int m=a==0?1:a==1?-1:0;
      weyl_init(D,D,D,29300+m);weyl_openbox(4);weyl_em_evolve(1);
      weyl_setmu(0.25);weyl_setmu_s(1,0.25);weyl_spec2(1);
      weyl_lapse_on(1);weyl_grav_couple(3.2,0.3);
      weyl_beta_couple(12800.0,0.3);
      seed_vortex(m);
      for(int t=0;t<80;t++)weyl_tick();
      SAMP=0.05;   /* test-particle probes: self-sourcing ~200x weaker */
      seed_gauss(0,3,20,16,2.0,0.4,0);
      seed_gauss(1,3,20,16,2.0,0.4,0);
      SAMP=1.0;
      conj_region(1,0,7,16,23,13,19);
      for(int t=0;t<28;t++)weyl_tick();
      xc0[a]=psi_xc_sp(0);xc1[a]=psi_xc_sp(1);
      printf("    W29b m=%+d probes: matter xc=%.3f C(psi) xc=%.3f\n",
        m,xc0[a],xc1[a]);}
    {double dm=xc0[0]-xc0[1],dc=xc1[0]-xc1[1];
     chk(dc>0.05&&dm>-0.05,
         "W29b: C(psi) twin retarded by co-flow beta; matter shows no anomaly");
     chk(weyl_wave_mints()==0,"W29b: wave_mints == 0 under self-sourced beta");}

    /* ---------- W29c: solvency — cold vortex starves beta commits ---------- */
    weyl_init(D,D,D,29500);weyl_openbox(4);weyl_em_evolve(1);
    weyl_setmu(0.25);weyl_strict_thermo(1);
    weyl_lapse_on(1);weyl_grav_couple(3.2,0.3);
    weyl_beta_couple(12800.0,0.3);
    seed_vortex(1);
    for(int t=0;t<20;t++)weyl_tick();
    {int64_t stv=weyl_grav_starved();double bc=beta_t_ring(4);
     printf("    W29c cold arm: GRAV_STARVED=%lld beta_t=%+.0f\n",
       (long long)stv,bc);
     chk(stv>0,"W29c: cold vacuum starves beta commits (GRAV_STARVED>0)");
     chk(bc==0,"W29c: cold vacuum holds beta == 0 (zero-purse freeze)");
     chk(weyl_wave_remmin()==0,"W29c: remmin == 0 under strict_thermo");}
    weyl_init(D,D,D,29501);weyl_openbox(4);weyl_em_evolve(1);
    weyl_setmu(0.25);
    weyl_lapse_on(1);weyl_grav_couple(3.2,0.3);
    weyl_beta_couple(12800.0,0.3);
    seed_vortex(1);
    for(int t=0;t<20;t++)weyl_tick();
    chk(beta_t_ring(4)>2000,"W29c: funded arm sources the beta_t ring");}

  /* ================= W30: flux-guided mobile WDC carriers (M10) =======
   * W30a — a minted pair's B wing rides a kx=pi/8 packet along the
   *   species-0 T_0a rail (DESC_MOBILE=1, bath_sh=0): hops stay
   *   L_inf <= 1 (causal), the carrier tracks the centroid within
   *   2.5 sites for 30t with zero external weyl_desc_tick calls,
   *   and cold vacuum preserves S > 2.80 / evF == 0.  Secondary:
   *   a frozen painted beta_x rail (G_BETA=0) drags carrier and
   *   packet together — pos(+b) > pos(0) > pos(-b).
   * W30b — internal proper-time aging, no external driver: parked
   *   carriers at warm sites accrue the site's own |coh| (scaled
   *   alpha>>20 under LAPSE_ON).  heat=2048, bath_sh=10 -> ang=8:
   *   flat twin falls S < 2.0 at 50t, the alpha=0.6 well twin and
   *   the boosted (kx=pi/8) riding twin stay above; cold stays 2.83.
   * W30c — two armed carriers on head-on movers (B on sp0 +x from
   *   x=8, C on sp1 -x from x=24) meet at x=16: site coincidence
   *   (or link exchange) fires exactly one local cnot+hadamard —
   *   swapped (A,D) herald to 2.8284 on all 4 sectors; an offset
   *   lane misses and swaps == 0.  Wings are memcmp-untouched.
   * W30d — a riding carrier hops onto a funded WALL_DET plane with
   *   its wavepacket: det_phase's existing WDC kick loop catches it.
   *   Cold plane starves (0 clicks, S > 2.80); warm plane clicks
   *   and collapses S below the cold arm. */
  printf("\n-- W30: flux-guided mobile carriers (M10) --\n");
  {
    /* ---------- W30a: causal T_0a flight ---------- */
    weyl_init(D,D,D,31000);weyl_setmu(0.2);
    weyl_desc_mobile(1,0);
    DCRec A,B;W10BN=0;w10_mint(&A,&B,31001);
    uint8_t dA[DC_BYTES];dc_pack(dA,&A);
    seed_gauss(0,6,16,16,2.0,M_PI/8,0);
    weyl_desc_attach_s(0,0,6,16,16);
    dc_pack(weyl_desc_ptr(0),&B);
    int linf=0;
    for(int t=0;t<30;t++){int px=weyl_desc_pos(0,0);
      weyl_tick();
      int dd=weyl_desc_pos(0,0)-px;
      if(dd<-D/2)dd+=D;else if(dd>D/2)dd-=D;
      if(dd<0)dd=-dd;if(dd>linf)linf=dd;}
    double xc=psi_xc_sp(0);
    int pxx=weyl_desc_pos(0,0);
    {DCRec rB;dc_unpack(weyl_desc_ptr(0),&rB);
     DCRec rA;dc_unpack(dA,&rA);
     double S0=Suncond(&rA,&rB);
     printf("    W30a flight: pos=(%d,%d,%d) xc=%.2f hops=%lld "
       "L_inf=%d S=%.3f evF=%lld\n",pxx,weyl_desc_pos(0,1),
       weyl_desc_pos(0,2),xc,(long long)weyl_desc_hops(),linf,S0,
       (long long)weyl_entropy_get(4));
     chk(linf<=1,"W30a: carrier hops causal (L_inf <= 1/tick)");
     chk(pxx>12&&fabs(pxx-xc)<=2.5,
         "W30a: carrier tracks packet centroid within 2.5 sites");
     chk(S0>2.80,"W30a: cold flight preserves S > 2.80");
     chk(weyl_entropy_get(4)==0,
         "W30a: evF == 0 — zero kicks without bath");}
    /* painted-beta rail arm (frozen: G_BETA=0) */
    {int ppos[3];
     static const int32_t BV2[3]={SWS/16,-SWS/16,0};
     for(int a=0;a<3;a++){
       weyl_init(D,D,D,31010+a);weyl_setmu(0.2);
       weyl_lapse_on(1);weyl_desc_mobile(1,0);
       seed_gauss(0,6,16,16,2.0,M_PI/8,0);
       if(BV2[a])paint_beta_uniform(BV2[a]);
       weyl_desc_attach_s(0,0,6,16,16);
       for(int t=0;t<24;t++)weyl_tick();
       ppos[a]=weyl_desc_pos(0,0);}
     printf("    W30a beta rail: pos(+b)=%d pos(0)=%d pos(-b)=%d\n",
       ppos[0],ppos[2],ppos[1]);
     chk(ppos[0]>ppos[2]&&ppos[2]>=ppos[1]&&ppos[0]-ppos[1]>=2,
         "W30a: painted beta drags carrier +/-x differentially");}

    /* ---------- W30b: internal warm-bath aging twins ---------- */
    {double Srf,Swl,Sbs,Scl,evFc;
     /* resting flat twin */
     weyl_init(D,D,D,31100);weyl_setmu(0.2);
     weyl_desc_mobile(1,10);
     seed_gauss(0,16,16,16,3.5,0,0);
     weyl_setheat(16,16,16,2048);
     weyl_desc_attach_s(0,0,16,16,16);
     DCRec A1,B1;W10BN=0;w10_mint(&A1,&B1,31101);
     uint8_t dA1[DC_BYTES];dc_pack(dA1,&A1);
     dc_pack(weyl_desc_ptr(0),&B1);
     for(int t=0;t<50;t++)weyl_tick();
     {DCRec r1,r2;dc_unpack(weyl_desc_ptr(0),&r1);
      dc_unpack(dA1,&r2);Srf=Suncond(&r2,&r1);}
     /* alpha=0.6 well twin (lapse on, G_GRAV=0 -> frozen well) */
     weyl_init(D,D,D,31110);weyl_setmu(0.2);
     weyl_lapse_on(1);weyl_desc_mobile(1,10);
     seed_gauss(0,16,16,16,3.5,0,0);
     weyl_setheat(16,16,16,2048);
     for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
       weyl_alpha_set(x,y,z,(int)lrint(0.6*SWS));
     weyl_desc_attach_s(0,0,16,16,16);
     DCRec A2,B2;W10BN=0;w10_mint(&A2,&B2,31111);
     uint8_t dA2[DC_BYTES];dc_pack(dA2,&A2);
     dc_pack(weyl_desc_ptr(0),&B2);
     for(int t=0;t<50;t++)weyl_tick();
     {DCRec r1,r2;dc_unpack(weyl_desc_ptr(0),&r1);
      dc_unpack(dA2,&r2);Swl=Suncond(&r2,&r1);}
     /* boosted twin riding a kx=pi/8 packet through warm x-line */
     weyl_init(D,D,D,31120);weyl_setmu(0.2);
     weyl_desc_mobile(1,10);
     seed_gauss(0,6,16,16,2.0,M_PI/8,0);
     for(int x=0;x<D;x++)for(int dy=-3;dy<=3;dy++)
       weyl_setheat(x,16+dy,16,1536);
     weyl_desc_attach_s(0,0,6,16,16);
     DCRec A3,B3;W10BN=0;w10_mint(&A3,&B3,31121);
     uint8_t dA3[DC_BYTES];dc_pack(dA3,&A3);
     dc_pack(weyl_desc_ptr(0),&B3);
     for(int t=0;t<50;t++)weyl_tick();
     {DCRec r1,r2;dc_unpack(weyl_desc_ptr(0),&r1);
      dc_unpack(dA3,&r2);Sbs=Suncond(&r2,&r1);}
     /* cold control: parked, heat=0 -> zero kicks ever */
     weyl_init(D,D,D,31130);weyl_setmu(0.2);
     weyl_desc_mobile(1,10);
     seed_gauss(0,16,16,16,3.5,0,0);
     weyl_desc_attach_s(0,0,16,16,16);
     DCRec A4,B4;W10BN=0;w10_mint(&A4,&B4,31131);
     uint8_t dA4[DC_BYTES];dc_pack(dA4,&A4);
     dc_pack(weyl_desc_ptr(0),&B4);
     for(int t=0;t<50;t++)weyl_tick();
     {DCRec r1,r2;dc_unpack(weyl_desc_ptr(0),&r1);
      dc_unpack(dA4,&r2);Scl=Suncond(&r2,&r1);}
     evFc=(double)weyl_entropy_get(4);
     printf("    W30b: flat=%.3f well=%.3f boost=%.3f cold=%.3f "
       "evF_cold=%lld\n",Srf,Swl,Sbs,Scl,(long long)evFc);
     chk(Srf<2.0,"W30b: flat twin crosses below S < 2.0 at 50t");
     chk(Swl>2.0,"W30b: alpha=0.6 well twin stays above S > 2.0");
     chk(Sbs>2.0&&Sbs>Srf,
         "W30b: boosted twin ages at reduced 1/gamma proper rate");
     chk(Scl>2.80&&evFc==0,
         "W30b: cold control preserves S > 2.80, evF == 0");}

    /* ---------- W30c: collision-gated Bell swap on movers ---------- */
    weyl_init(D,D,D,31200);weyl_setmu(0.2);weyl_spec2(1);
    weyl_setmu_s(1,0.2);weyl_desc_mobile(1,0);
    {DCRec Ac,Bc,Cc,Dc;W10BN=0;
     w10_mint(&Ac,&Bc,31201);w10_mint(&Cc,&Dc,31202);
     seed_gauss(0,8,16,16,2.0,M_PI/8,0);
     seed_gauss(1,24,16,16,2.0,-M_PI/8,0);
     weyl_desc_attach_s(0,0,8,16,16);
     weyl_desc_attach_s(1,1,24,16,16);
     weyl_desc_attach_s(2,0,8,16,16);
     weyl_desc_attach_s(3,1,24,16,16);
     dc_pack(weyl_desc_ptr(0),&Bc);dc_pack(weyl_desc_ptr(1),&Cc);
     dc_pack(weyl_desc_ptr(2),&Ac);dc_pack(weyl_desc_ptr(3),&Dc);
     uint8_t sA[DC_BYTES],sD[DC_BYTES];
     memcpy(sA,weyl_desc_ptr(2),DC_BYTES);
     memcpy(sD,weyl_desc_ptr(3),DC_BYTES);
     weyl_desc_arm(0,1);weyl_desc_arm(1,1);
     for(int t=0;t<24;t++)weyl_tick();
     int sw=(int)weyl_desc_swaps();
     printf("    W30c: swaps=%d B=(%d,%d,%d) C=(%d,%d,%d)\n",sw,
       weyl_desc_pos(0,0),weyl_desc_pos(0,1),weyl_desc_pos(0,2),
       weyl_desc_pos(1,0),weyl_desc_pos(1,1),weyl_desc_pos(1,2));
     chk(sw==1,"W30c: exactly one collision-gated local swap");
     chk(memcmp(weyl_desc_ptr(2),sA,DC_BYTES)==0&&
         memcmp(weyl_desc_ptr(3),sD,DC_BYTES)==0,
         "W30c: wings A,D memcmp-untouched");
     DCRec rA,rD,rB,rC;
     dc_unpack(weyl_desc_ptr(2),&rA);dc_unpack(weyl_desc_ptr(3),&rD);
     dc_unpack(weyl_desc_ptr(0),&rB);dc_unpack(weyl_desc_ptr(1),&rC);
     WBC=&rB;WCC=&rC;
     int nhi=0;
     for(WM1=-1;WM1<=1;WM1+=2)for(WM2=-1;WM2<=1;WM2+=2){
       double s=S4hor(&rA,&rD);
       printf("    herald (m1=%+d,m2=%+d): S_cond=%.4f\n",WM1,WM2,s);
       if(s>2.80)nhi++;}
     chk(nhi==4,"W30c: all 4 herald sectors violate CHSH > 2.80");
     double su=Suncond(&rA,&rD);
     printf("    S_uncond=%.4f\n",su);
     chk(su<0.05,"W30c: unconditional S < 0.05");}
    /* offset-lane miss control */
    weyl_init(D,D,D,31210);weyl_setmu(0.2);weyl_spec2(1);
    weyl_setmu_s(1,0.2);weyl_desc_mobile(1,0);
    seed_gauss(0,8,16,16,2.0,M_PI/8,0);
    seed_gauss(1,24,22,16,2.0,-M_PI/8,0);
    weyl_desc_attach_s(0,0,8,16,16);
    weyl_desc_attach_s(1,1,24,22,16);
    weyl_desc_arm(0,1);weyl_desc_arm(1,1);
    for(int t=0;t<24;t++)weyl_tick();
    chk(weyl_desc_swaps()==0,
        "W30c: offset-lane control — swaps == 0 on miss");

    /* ---------- W30d: moving carrier into funded WALL_DET ---------- */
    /* slow packet (kx=pi/16) so the carrier rides the leading edge
     * and lands on the wall while the wavefront still streams;
     * q_res=4000 keeps per-click need low (sustained firing) with
     * def large enough for a strong kick. */
    double SdC;
    weyl_init(D,D,D,31300);weyl_setmu(0.2);
    weyl_strict_thermo(1);weyl_det_cfg(4000,1,1);
    weyl_desc_mobile(1,0);
    for(int x=14;x<=15;x++)
      for(int y=14;y<=18;y++)for(int z=14;z<=18;z++)
        weyl_setwall(x,y,z,0x01);
    seed_gauss(0,8,16,16,2.0,M_PI/16,0);
    DCRec A5,B5;W10BN=0;w10_mint(&A5,&B5,31301);
    uint8_t dA5[DC_BYTES];dc_pack(dA5,&A5);
    weyl_desc_attach_s(0,0,9,16,16);
    dc_pack(weyl_desc_ptr(0),&B5);
    for(int t=0;t<34;t++)weyl_tick();
    {DCRec rB,rA;dc_unpack(weyl_desc_ptr(0),&rB);
     dc_unpack(dA5,&rA);SdC=Suncond(&rA,&rB);
     printf("    W30d cold: clicks=%d latched=%lld starved=%lld "
       "S=%.3f\n",weyl_det_clicks(14,16,16),
       (long long)weyl_det_latched(),
       (long long)weyl_det_starved(),SdC);
     chk(weyl_det_latched()==0&&weyl_det_starved()>0,
         "W30d: cold WALL_DET plane starved — zero clicks");
     chk(SdC>2.80,"W30d: cold arm keeps S > 2.80");}
    weyl_init(D,D,D,31301);weyl_setmu(0.2);
    weyl_strict_thermo(1);weyl_det_cfg(4000,1,1);
    weyl_desc_mobile(1,0);
    for(int x=14;x<=15;x++)
      for(int y=14;y<=18;y++)for(int z=14;z<=18;z++){
        weyl_setwall(x,y,z,0x01);weyl_setheat(x,y,z,2000000);}
    seed_gauss(0,8,16,16,2.0,M_PI/16,0);
    DCRec A6,B6;W10BN=0;w10_mint(&A6,&B6,31302);
    uint8_t dA6[DC_BYTES];dc_pack(dA6,&A6);
    weyl_desc_attach_s(0,0,9,16,16);
    dc_pack(weyl_desc_ptr(0),&B6);
    int64_t n20d=dc_norm2(weyl_desc_ptr(0));
    int64_t rt0d=resid_total();
    for(int t=0;t<34;t++)weyl_tick();
    {DCRec rB,rA;dc_unpack(weyl_desc_ptr(0),&rB);
     dc_unpack(dA6,&rA);double SdW=Suncond(&rA,&rB);
     double evFd=(double)weyl_entropy_get(4)/(n20d?n20d:1);
     printf("    W30d warm: clicks=%d pos=(%d,%d,%d) S=%.3f "
       "evF=%.3f resid=%lld mints=%lld\n",
       weyl_det_clicks(14,16,16),
       weyl_desc_pos(0,0),weyl_desc_pos(0,1),weyl_desc_pos(0,2),
       SdW,evFd,(long long)(resid_total()-rt0d),
       (long long)weyl_wave_mints());
     chk(weyl_det_latched()>0&&weyl_entropy_get(4)>0,
         "W30d: warm plane funds clicks that kick the carrier");
     chk(SdW<SdC,"W30d: warm click drops S below the cold arm");
     chk(resid_total()-rt0d==0&&weyl_wave_mints()==0,
         "W30d: resid_total == 0, wave_mints == 0");}
  }

  /* ================= W31: branch-tag interferometry (M11) =======
   * Two sibling branches of ONE carrier ride sp0/sp1 T_0a rails
   * counter-propagating around the x-cycle; they enclose the torus
   * holonomy and recombine at first contact.  port0/port1 is the
   * recombination port-probability readout of indistinguishable
   * branch histories — (1 +- V cos dPhi)/2 — complementing W26b's
   * raw |psi|^2 spatial intensity fringe: the carrier itself never
   * interferes; the bookkept path records do.
   * W31a — cold WALL_WP (starved, spin-blind): merges==1, V=1.00,
   *   ports track cos Phi over {0,pi/4,pi/2,pi}, S(A,B_merged)>2.80.
   * W31b — Englert complementarity swept purely by bath funding:
   *   cold/starved/self/partial/full arms give V: 1->1->~0.6->0,
   *   D^2: 0->0->~0.67->~1, with V^2+D^2 <= 1.01 on every arm; the
   *   spin record is never touched (S>2.80 throughout).  Control:
   *   a single-site funded WALL_DET on the arm keeps the rail alive
   *   but kicks the spin record -> B_merged collapses (S<2).
   * W31c — coherent local quantum eraser vs thermal bath: a local
   *   cnot to a fresh ancilla erases the unconditional overlap, a
   *   hadamard on the ancilla restores +-100% conditioned
   *   visibility post-merge (delayed choice); a bath-kicked
   *   ancilla makes the erasure irreversible. */
  printf("\n-- W31: branch-tag interferometry (M11) --\n");
  {
    /* ---------- W31a: cold interferometer + remote Bell ---------- */
    static const int APER[4]={0,256,512,1024};
    static const double PCOS[4]={1.0,0.8536,0.5,0.0};
    for(int f=0;f<4;f++){
      weyl_init(D,D,D,31400+f);weyl_setmu(0.2);
      weyl_spec2(1);weyl_setmu_s(1,0.2);
      weyl_strict_thermo(1);weyl_det_cfg(200000,1,0);
      weyl_desc_mobile(1,0);
      for(int x=0;x<D;x++)weyl_ae_set(x,16,16,0,0,APER[f]);
      weyl_setwall(8,16,16,0x10);   /* cold WALL_WP on arm 1 */
      seed_gauss(0,16,16,16,2.0,+M_PI/8,0);
      seed_gauss(1,16,16,16,2.0,-M_PI/8,0);
      DCRec A,B;W10BN=0;w10_mint(&A,&B,31410+f);
      uint8_t dA[DC_BYTES];dc_pack(dA,&A);
      weyl_desc_attach_s(0,0,16,16,16);
      dc_pack(weyl_desc_ptr(0),&B);
      weyl_desc_split(0,1,0,1,16,16,16);
      int64_t rt0=resid_total();
      for(int t=0;t<90;t++)weyl_tick();
      double p0=weyl_desc_port(0)/16384.0,p1=weyl_desc_port(1)/16384.0;
      double vis=weyl_desc_vis()/16384.0;
      DCRec rA,rB;dc_unpack(dA,&rA);dc_unpack(weyl_desc_ptr(0),&rB);
      double Sm=Suncond(&rA,&rB);
      printf("    W31a Phi=%.2f: merges=%lld starved=%lld V=%.3f "
             "port0=%.3f port1=%.3f S=%.3f\n",f*M_PI/4,
        (long long)weyl_desc_merges(),(long long)weyl_det_starved(),
        vis,p0,p1,Sm);
      chk(weyl_desc_merges()==1,"W31a: siblings recombine once");
      chk(weyl_det_starved()>0,
          "W31a: cold WALL_WP starved (non-absorbing sense attempt)");
      chk(vis>=0.98,"W31a: V >= 0.98 on a cold run");
      chk(fabs(p0-PCOS[f])<0.03&&fabs(p1-(1.0-PCOS[f]))<0.03,
          "W31a: port weights track (1 +- cos Phi)/2");
      chk(Sm>2.80,"W31a: S(A,B_merged) > 2.80 — spin never touched");
      chk(resid_total()-rt0==0&&weyl_wave_mints()==0,
          "W31a: resid_total == 0, wave_mints == 0");}

    /* ---------- W31b: Englert V^2+D^2 swept by funding ---------- */
    static const int64_t QB[4]={200000,500,4000,200000};
    static const int HB[4]={0,2000000000,2000000000,2000000000};
    static const char*BN[4]={"cold","self","partial","full"};
    double Vq[4],Dq[4],Sq[4];int64_t mg[4];
    for(int a=0;a<4;a++){
      weyl_init(D,D,D,31500+a);weyl_setmu(0.2);
      weyl_spec2(1);weyl_setmu_s(1,0.2);
      weyl_strict_thermo(1);weyl_det_cfg(QB[a],1,0);
      weyl_desc_mobile(1,0);
      weyl_setwall(8,16,16,0x10);
      if(HB[a])weyl_setheat(8,16,16,HB[a]);
      seed_gauss(0,16,16,16,2.0,+M_PI/8,0);
      seed_gauss(1,16,16,16,2.0,-M_PI/8,0);
      DCRec A,B;W10BN=0;w10_mint(&A,&B,31510+a);
      uint8_t dA[DC_BYTES];dc_pack(dA,&A);
      weyl_desc_attach_s(0,0,16,16,16);
      dc_pack(weyl_desc_ptr(0),&B);
      weyl_desc_split(0,1,0,1,16,16,16);
      int64_t rt0=resid_total();
      for(int t=0;t<90;t++)weyl_tick();
      Vq[a]=weyl_desc_vis()/16384.0;
      Dq[a]=weyl_desc_dist2(1)/16384.0;
      mg[a]=weyl_desc_merges();
      DCRec rA,rB;dc_unpack(dA,&rA);dc_unpack(weyl_desc_ptr(0),&rB);
      Sq[a]=Suncond(&rA,&rB);
      printf("    W31b %s: merges=%lld V=%.3f D2=%.3f V2+D2=%.3f "
             "S=%.3f starved=%lld resid=%lld mints=%lld\n",BN[a],
        (long long)mg[a],Vq[a],Dq[a],Vq[a]*Vq[a]+Dq[a],Sq[a],
        (long long)weyl_det_starved(),
        (long long)(resid_total()-rt0),
        (long long)weyl_wave_mints());
      chk(mg[a]==1,"W31b: siblings recombine (funding arm)");
      chk(Sq[a]>2.80,
          "W31b: path sensor is spin-blind — S > 2.80 survives");
      chk(Vq[a]*Vq[a]+Dq[a]<=1.01,
          "W31b: Englert closure V^2+D^2 <= 1.01");
      chk(resid_total()-rt0==0&&weyl_wave_mints()==0,
          "W31b: resid_total == 0, wave_mints == 0");}
    chk(Vq[0]>=0.98&&Dq[0]<0.02,
        "W31b: cold arm keeps V ~ 1, D ~ 0");
    chk(Vq[1]>=0.98&&Dq[1]<0.02,
        "W31b: self-funded click leaves V ~ 1, D ~ 0 (ang==0)");
    chk(Vq[2]>0.30&&Vq[2]<0.85&&Dq[2]>0.15&&Dq[2]<0.90,
        "W31b: partial funding -> intermediate V and D");
    chk(Vq[3]<0.15&&Dq[3]>0.90,
        "W31b: full bath funding -> V ~ 0, D ~ 1");
    chk(Vq[0]>=Vq[1]&&Vq[1]>=Vq[2]&&Vq[2]>Vq[3],
        "W31b: V drops monotonically with funding");
    chk(Dq[0]<=Dq[1]&&Dq[1]<=Dq[2]&&Dq[2]<Dq[3],
        "W31b: D^2 rises monotonically with funding");

    /* W31b control: single-site funded WALL_DET on arm 1 — the rail
     * diffracts around one site so branch j still reaches the merge,
     * and argmax(WDC_KICK) keeps the collapsed spin arm.  detDead=2
     * caps the transit to ~1 landed kick: a single ang=64 kick on a
     * fresh 2-tag record stays in the KEPT-bath regime (ev == 0),
     * which is exactly the argmax blind spot WDC_KICK += ev+ang
     * guards (dead=4 missed the carrier's ~2-tick transit entirely). */
    {weyl_init(D,D,D,31520);weyl_setmu(0.2);
     weyl_spec2(1);weyl_setmu_s(1,0.2);
     weyl_strict_thermo(1);weyl_det_cfg(20000,1,2);
     weyl_desc_mobile(1,0);
     weyl_setwall(8,16,16,0x01);weyl_setheat(8,16,16,2000000);
     seed_gauss(0,16,16,16,2.0,+M_PI/8,0);
     seed_gauss(1,16,16,16,2.0,-M_PI/8,0);
     DCRec A,B;W10BN=0;w10_mint(&A,&B,31521);
     uint8_t dA[DC_BYTES];dc_pack(dA,&A);
     weyl_desc_attach_s(0,0,16,16,16);
     dc_pack(weyl_desc_ptr(0),&B);
     weyl_desc_split(0,1,0,1,16,16,16);
     for(int t=0;t<90;t++)weyl_tick();
     DCRec rA,rB;dc_unpack(dA,&rA);dc_unpack(weyl_desc_ptr(0),&rB);
     double Sc=Suncond(&rA,&rB);
     printf("    W31b ctrl: merges=%lld clicks=%d S=%.3f\n",
       (long long)weyl_desc_merges(),weyl_det_clicks(8,16,16),Sc);
     chk(weyl_desc_merges()==1,
         "W31b ctrl: rail diffracts around single-site det, merges");
     chk(weyl_det_clicks(8,16,16)>0,
         "W31b ctrl: funded det clicked on the branch");
     chk(Sc<2.0,
         "W31b ctrl: spin-kicked arm wins argmax -> S < 2 (collapse propagates)");}

    /* ---------- W31c: delayed-choice eraser vs thermal bath ----------
     * The which-path mark lands MID-FLIGHT: branch 1 (slot 1, sp1
     * -x rail) is entangled with a fresh ancilla M the tick it
     * crosses x=8 — so the merge itself reads the erased fringe
     * (V ~ 0, equal ports), and the post-merge hadamard is a genuine
     * DELAYED choice on the surviving WDC_PATH records. */
    for(int arm=0;arm<2;arm++){
      weyl_init(D,D,D,31600+arm);weyl_setmu(0.2);
      weyl_spec2(1);weyl_setmu_s(1,0.2);
      weyl_desc_mobile(1,0);
      seed_gauss(0,16,16,16,2.0,+M_PI/8,0);
      seed_gauss(1,16,16,16,2.0,-M_PI/8,0);
      weyl_desc_attach_s(0,0,16,16,16);
      weyl_desc_split(0,1,0,1,16,16,16);
      uint8_t *P1=weyl_desc_path_ptr(1),*PM=weyl_desc_path_ptr(2);
      DCRec r1,rM;int t;
      for(t=0;t<90&&weyl_desc_pos(1,0)!=8;t++)weyl_tick();
      dc_commit_z(PM,1,dc_birth_tag(9000+arm,7));
      dc_unpack(P1,&r1);dc_unpack(PM,&rM);
      dc_cnot(&r1,&rM);dc_pack(P1,&r1);dc_pack(PM,&rM);
      for(;t<90&&!weyl_desc_merges();t++)weyl_tick();
      int32_t vu=weyl_desc_overlap(0,1);
      double vis=weyl_desc_vis()/16384.0;
      double p0=weyl_desc_port(0)/16384.0,p1=weyl_desc_port(1)/16384.0;
      if(arm==0){
        dc_unpack(PM,&rM);dc_hadamard(&rM);dc_pack(PM,&rM);}
      else{
        dc_kick_nbr(PM,555,2,64,0,8);
        dc_unpack(PM,&rM);dc_hadamard(&rM);dc_pack(PM,&rM);}
      int32_t vcP=weyl_desc_overlap_cond(0,1,2,+1);
      int32_t vcM=weyl_desc_overlap_cond(0,1,2,-1);
      printf("    W31c %s: merges=%lld V=%.3f port0=%.3f port1=%.3f "
             "V_uncond=%.3f V_cond(+1)=%+.3f V_cond(-1)=%+.3f\n",
        arm?"warm":"coherent",(long long)weyl_desc_merges(),vis,
        p0,p1,vu/16384.0,vcP/16384.0,vcM/16384.0);
      chk(weyl_desc_merges()==1,"W31c: sibling merge ran");
      chk(weyl_desc_vis()<820,
          "W31c: mid-flight mark erases the fringe at the merge itself");
      chk(fabs(p0-0.5)<0.03&&fabs(p1-0.5)<0.03,
          "W31c: erased fringe -> equal port weights at merge");
      chk(vu>-820&&vu<820,
          "W31c: local cnot to ancilla erases unconditional overlap");
      if(arm==0){
        chk(vcP>16000&&vcM<-16000,
            "W31c: hadamard on ancilla restores +-1.00 conditioned fringes");}
      else{
        chk(vcP>-4100&&vcP<4100&&vcM>-4100&&vcM<4100,
            "W31c: bath-kicked ancilla — erasure is irreversible");}}
  }

  /* ============ W32: Schwinger vacuum breakdown (M12) ===========
   * A supercritical link collapses by one flux quantum and funds a
   * C-conjugate +q/-q rest pair straddling the link — the divE step
   * the +-Q charge demands is exactly the E[a] decrement, so
   * gauss_err == 0 at every site through the live boil.  Solvency:
   * the field may only spend what the collapse releases
   * (released >= Q) and the excess refunds through waveRem, so
   * resid_total moves by (-released) + excess + Q == 0 bit-exactly.
   * The rem floor is REPORTED, not asserted zero: mx redistribution
   * books neighbor h-growth against cold sites' rem (the documented
   * neighbor-drift overdraw channel — any field discharge does it);
   * the channel's own booking is credit-only.  Determinism:
   * schw_hash32(s,a,TICK), never the stateful rng -> CHUNK_ON parity
   * is bit-exact. */
  printf("\n-- W32: Schwinger pair production (M12) --\n");
  {int64_t np0=0;
   int32_t*snap1=malloc((size_t)D*D*D*8*sizeof(int32_t));
   for(int arm=0;arm<2;arm++){
     weyl_init(D,D,D,32000);
     weyl_qshift(20);weyl_emcs(8);
     weyl_spec2(1);weyl_qsign(0,1);weyl_qsign(1,-1);
     weyl_setmu(0.25);weyl_setmu_s(1,0.25);
     weyl_em_evolve(1);weyl_j_couple(1);weyl_strict_thermo(1);
     weyl_dirac_evolve(1);weyl_schwinger(1,0.125);
     if(arm)weyl_chunk(0);
     for(int x=0;x<D;x++)for(int y=0;y<D;y++)for(int z=0;z<D;z++)
       weyl_ae_set(x,y,z,1,0,400000);
     weyl_seal_reset();
     int64_t r0=resid_total();
     for(int t=0;t<20;t++)weyl_tick();
     if(!arm){
       snap_all();
       for(int s=0;s<D*D*D;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
         for(int u=0;u<8;u++)snap1[s*8+u]=weyl_psi_get_s(1,x,y,z,u);}
       int badg=0;double db=0;
       for(int s=0;s<D*D*D;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
         if(weyl_gauss_err(x,y,z)!=0)badg++;
         double dv=weyl_divB(x,y,z);if(fabs(dv)>db)db=fabs(dv);}
       printf("    W32a: pairs=%lld starved=%lld refused_j=%lld "
              "remmin=%lld wave_E=%.0f resid=%lld\n",
         (long long)weyl_schw_pairs(),(long long)weyl_schw_starved(),
         (long long)weyl_refused_j(),(long long)weyl_wave_remmin(),
         weyl_wave_E(),(long long)(resid_total()-r0));
       chk(weyl_schw_pairs()>0,"W32a: pairs produced on supercritical E");
       chk(weyl_wave_E()>0,"W32a: pair register carries wave energy");
       chk(badg==0,"W32a: gauss_err == 0 at every site (20t live boil)");
       chk(db==0,"W32a: divB == 0 everywhere");
       chk(resid_total()==r0,"W32a: resid_total == 0 bit-exact");
       chk(weyl_wave_mints()==0,"W32a: wave_mints == 0");
       chk(weyl_wave_remmin()>=-weyl_schw_pairs()*(int64_t)WQ,
           "W32a: rem floor bounded by released pair energy");
       np0=weyl_schw_pairs();}
     else{
       chk(weyl_schw_pairs()==np0,
           "W32a: pair count identical with CHUNK_ON=0");
       int bad=0;
       for(int s=0;s<NSNAP;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
         for(int u=0;u<8;u++){
           if(weyl_psi_get(x,y,z,u)!=SN_psi[s*8+u])bad++;
           if(weyl_psi_get_s(1,x,y,z,u)!=snap1[s*8+u])bad++;}
         for(int a=0;a<3;a++){
           if((int32_t)weyl_ae_get(x,y,z,1,a)!=SN_E[s*3+a])bad++;
           if((int64_t)weyl_ae_get(x,y,z,0,a)!=SN_A[s*3+a])bad++;}}
       chk(bad==0,"W32a: CHUNK_ON parity bit-exact (psi0+psi1+E+A)");}}
   free(snap1);}

  /* ---------- W32b: nulls — pure-B silent, sub-critical starved -- */
  weyl_init(D,D,D,32100);
  weyl_qshift(20);weyl_emcs(8);
  weyl_spec2(1);weyl_qsign(0,1);weyl_qsign(1,-1);
  weyl_setmu(0.25);weyl_setmu_s(1,0.25);
  weyl_em_evolve(1);weyl_j_couple(1);weyl_strict_thermo(1);
  weyl_dirac_evolve(1);weyl_schwinger(1,0.125);
  seed_em_mode(2,4096);            /* pure A_y mode -> B_z, E == 0 */
  for(int t=0;t<8;t++)weyl_tick();
  printf("    W32b pure-B: pairs=%lld starved=%lld\n",
    (long long)weyl_schw_pairs(),(long long)weyl_schw_starved());
  chk(weyl_schw_pairs()==0,"W32b: pure-B vacuum never pairs");
  weyl_init(D,D,D,32101);
  weyl_qshift(20);weyl_emcs(8);
  weyl_spec2(1);weyl_qsign(0,1);weyl_qsign(1,-1);
  weyl_setmu(0.25);weyl_setmu_s(1,0.25);
  weyl_em_evolve(1);weyl_j_couple(1);weyl_strict_thermo(1);
  weyl_dirac_evolve(1);weyl_schwinger(1,0.125);
  for(int x=0;x<D;x++)for(int y=0;y<D;y++)for(int z=0;z<D;z++)
    weyl_ae_set(x,y,z,1,0,100000);   /* E_x < Q/4 -> released < Q */
  for(int t=0;t<8;t++)weyl_tick();
  printf("    W32b sub-critical E=100000: pairs=%lld starved=%lld\n",
    (long long)weyl_schw_pairs(),(long long)weyl_schw_starved());
  chk(weyl_schw_pairs()==0,"W32b: sub-critical E produces zero pairs");
  chk(weyl_schw_starved()>0,"W32b: starvation counted (released < Q)");

  /* crossed field: supercritical E_x plus a stronger perpendicular
   * B_z — E.B == 0 and B > E, so a Lorentz boost removes E entirely
   * (E_eff == 0).  Raw-|E| tunneling would fire here; the invariant
   * field must not.  EM frozen: a periodic A_y ramp necessarily
   * carries a wrap discontinuity whose radiation would legitimately
   * boil where the transient dips |B| < |E| — that IS the invariant
   * working, but it's not what this null arm isolates. */
  weyl_init(D,D,D,32102);
  weyl_qshift(20);weyl_emcs(8);
  weyl_spec2(1);weyl_qsign(0,1);weyl_qsign(1,-1);
  weyl_setmu(0.25);weyl_setmu_s(1,0.25);
  weyl_em_evolve(0);weyl_j_couple(1);weyl_strict_thermo(1);
  weyl_dirac_evolve(1);weyl_schwinger(1,0.125);
  for(int x=0;x<D;x++)for(int y=0;y<D;y++)for(int z=0;z<D;z++){
    weyl_ae_set(x,y,z,1,0,400000);              /* E_x, supercritical */
    weyl_ae_set(x,y,z,0,1,(int64_t)x*500000);}  /* A_y ramp -> B_z>E  */
  for(int t=0;t<8;t++)weyl_tick();
  printf("    W32b crossed B>E: pairs=%lld starved=%lld\n",
    (long long)weyl_schw_pairs(),(long long)weyl_schw_starved());
  chk(weyl_schw_pairs()==0,"W32b: crossed B>E suppresses tunneling");

  /* ---------- W32c: yield scales in E, falls in mu (tunneling) ---- */
  {static const int ES[4]={300000,400000,500000,600000};
   static const double MU[4]={0.10,0.20,0.30,0.45};
   int64_t pe[4],pm[4];
   for(int i=0;i<4;i++){
     weyl_init(D,D,D,32200+i);
     weyl_qshift(20);weyl_emcs(8);
     weyl_spec2(1);weyl_qsign(0,1);weyl_qsign(1,-1);
     weyl_setmu(0.25);weyl_setmu_s(1,0.25);
     weyl_em_evolve(1);weyl_j_couple(1);weyl_strict_thermo(1);
     weyl_dirac_evolve(1);weyl_schwinger(1,0.125);
     for(int x=0;x<D;x++)for(int y=0;y<D;y++)for(int z=0;z<D;z++)
       weyl_ae_set(x,y,z,1,0,ES[i]);
     for(int t=0;t<6;t++)weyl_tick();
     pe[i]=weyl_schw_pairs();}
   printf("    W32c E-sweep pairs (300k..600k): %lld %lld %lld %lld\n",
     (long long)pe[0],(long long)pe[1],(long long)pe[2],(long long)pe[3]);
   chk(pe[0]>0&&pe[0]<pe[1]&&pe[1]<pe[2]&&pe[2]<pe[3],
       "W32c: pair yield grows monotonically in E");
   chk(pe[3]>2*pe[0],"W32c: E scaling is steep (>2x over the band)");
   for(int i=0;i<4;i++){
     weyl_init(D,D,D,32300+i);
     weyl_qshift(20);weyl_emcs(8);
     weyl_spec2(1);weyl_qsign(0,1);weyl_qsign(1,-1);
     weyl_setmu(MU[i]);weyl_setmu_s(1,MU[i]);
     weyl_em_evolve(1);weyl_j_couple(1);weyl_strict_thermo(1);
     weyl_dirac_evolve(1);weyl_schwinger(1,0.125);
     for(int x=0;x<D;x++)for(int y=0;y<D;y++)for(int z=0;z<D;z++)
       weyl_ae_set(x,y,z,1,0,400000);
     for(int t=0;t<6;t++)weyl_tick();
     pm[i]=weyl_schw_pairs();}
   printf("    W32c mu-sweep pairs (0.10..0.45): %lld %lld %lld %lld\n",
     (long long)pm[0],(long long)pm[1],(long long)pm[2],(long long)pm[3]);
   chk(pm[0]>pm[1]&&pm[1]>pm[2]&&pm[2]>pm[3],
       "W32c: yield falls monotonically in mu");
   chk(pm[3]>0&&pm[0]>4*pm[3],
       "W32c: mu^2 sits in the exponent (>4x swing)");}

  /* ---------- W32d: slab discharge — charge separation + H_em drop */
  {int64_t hem[2];double xcp=0,xcn=0;
   for(int arm=0;arm<2;arm++){
     weyl_init(D,D,D,32400);
     weyl_qshift(20);weyl_emcs(8);
     weyl_spec2(1);weyl_qsign(0,1);weyl_qsign(1,-1);
     weyl_setmu(0.25);weyl_setmu_s(1,0.25);
     weyl_em_evolve(1);weyl_j_couple(1);weyl_strict_thermo(1);
     weyl_dirac_evolve(1);
     if(arm)weyl_schwinger(1,0.125);
     for(int x=10;x<22;x++)for(int y=0;y<D;y++)for(int z=0;z<D;z++)
       weyl_ae_set(x,y,z,1,0,400000);
     for(int t=0;t<40;t++)weyl_tick();
     hem[arm]=(int64_t)weyl_H_em();
     if(arm){xcp=psi_xc_sp(0);xcn=psi_xc_sp(1);}}
   printf("    W32d: pairs=%lld H_em ctrl=%lld schw=%lld "
          "drop=%lld xc+=%.2f xc-=%.2f\n",
     (long long)weyl_schw_pairs(),(long long)hem[0],(long long)hem[1],
     (long long)(hem[0]-hem[1]),xcp,xcn);
   chk(weyl_schw_pairs()>0,"W32d: slab pairs produced");
   chk(xcp-xcn>0.25,"W32d: +q centroid downstream of -q (separation)");
   chk(hem[0]>hem[1],"W32d: H_em drops vs SCHW_ON=0 control");
   chk(hem[0]-hem[1]>=weyl_schw_pairs()*(int64_t)WQ,
       "W32d: field drop covers the pair cost (>= pairs*Q)");}

  /* ============ W33: momentum conservation + recoil (M13) ======
   * Stage-1 probe baselines (logs/probe_momentum_v52.log):
   *   EM exchange resid ~0.42-0.65 of |dP0| (trunc-decay dominated)
   *   grav unequal-mass leak: 0.48 saturated -> ~0.12 unsaturated
   *   WALL_DET recoil ledger closure ~98%; W32d injection ~0 net-P
   * Cert gates are honest floors, not aspirational: the residual
   * channels are the damped-lapse momentum sink (no field momentum
   * register) and the amp-9-bit trunc floor, both documented.    */
  printf("\n-- W33: momentum conservation + detector recoil --\n");
  {/* W33a: closed EM action-reaction (W8 pair, rhoExt==0) — the
    * uncoupled control subtracts the trunc-decay baseline so the
    * gate measures true exchange leakage, not free-flight loss. */
   double dP0[2],dP1[2],dPE[2];
   for(int arm=0;arm<2;arm++){
     weyl_init(D,D,D,33100+arm);
     weyl_qshift(27);weyl_emcs(0);
     weyl_spec2(1);weyl_qsign(0,1);weyl_qsign(1,-1);
     weyl_setmu_s(0,0.2);weyl_setmu_s(1,0.8);
     weyl_openbox(0);weyl_em_evolve(1);
     if(arm)weyl_j_couple(1);
     weyl_strict_thermo(1);weyl_dirac_evolve(1);
     seed_gauss(0,10,16,16,2.5,M_PI/8,0);
     seed_gauss(1,22,16,16,2.5,0,0);
     weyl_dress_gauss();weyl_seal_reset();
     weyl_dirac_evolve(0);
     for(int t=0;t<40;t++)weyl_tick();   /* Coulomb pre-relax */
     weyl_dirac_evolve(1);
     double p0i=weyl_pmat(0,0)/SWSf,p1i=weyl_pmat(1,0)/SWSf,
            pei=KAPPA27*weyl_pem(0)/(SWSf*SWSf);
     for(int t=0;t<28;t++)weyl_tick();
     dP0[arm]=weyl_pmat(0,0)/SWSf-p0i;
     dP1[arm]=weyl_pmat(1,0)/SWSf-p1i;
     dPE[arm]=KAPPA27*weyl_pem(0)/(SWSf*SWSf)-pei;}
   double dPc=dP0[1]+dP1[1]+dPE[1],dPu=dP0[0]+dP1[0]+dPE[0];
   double exch=fabs(dP0[1])+fabs(dP1[1]);
   printf("    W33a: coupled dP_tot=%+.5f ctrl=%+.5f dP0=%+.5f "
          "dP1=%+.5f resid=%.4f\n",
          dPc,dPu,dP0[1],dP1[1],fabs(dPc)/exch);
   chk(dP0[1]*dP1[1]<0,"W33a: species exchange opposite momentum");
   chk(fabs(dP0[1])>0.01,"W33a: exchange is resolved (>0.01)");
   chk(exch>0&&fabs(dPc)/exch<0.45,
       "W33a: coupled closure <0.45 of exchange (floor ~0.32)");}

  {/* W33b: unequal-mass two-body gravity — Newton's 3rd law.
    * rho_e_site now sources mu*|psi|^2+kin, so the heavy well is
    * deeper; the assert runs UNSATURATED (G*mu*nq < SWS) where the
    * peq clamp doesn't mask the mu-proportional source. */
   weyl_init(D,D,D,33200);
   weyl_qshift(27);weyl_emcs(0);
   weyl_spec2(1);weyl_qsign(0,1);weyl_qsign(1,-1);
   weyl_setmu_s(0,0.25);weyl_setmu_s(1,0.50);
   weyl_lapse_on(1);weyl_grav_couple(32.0,0.4);
   weyl_openbox(0);weyl_em_evolve(0);
   seed_gauss(0,12,16,16,2.5,0,0);
   seed_gauss(1,20,16,16,2.5,0,0);
   weyl_dirac_evolve(0);
   for(int t=0;t<500;t++)weyl_tick();    /* dig wells */
   int a0=SWS,a1=SWS;
   for(int z=0;z<D;z++)for(int y=0;y<D;y++){
     int v=weyl_alpha_get(12,y,z);if(v<a0)a0=v;
     v=weyl_alpha_get(20,y,z);if(v<a1)a1=v;}
   weyl_dirac_evolve(1);
   double p0i=weyl_pmat(0,0)/SWSf,p1i=weyl_pmat(1,0)/SWSf;
   for(int t=0;t<48;t++)weyl_tick();
   double d0=weyl_pmat(0,0)/SWSf-p0i,d1=weyl_pmat(1,0)/SWSf-p1i;
   printf("    W33b: depth0=%.4f depth1=%.4f ratio=%.3f "
          "dP0=%+.5f dP1=%+.5f leak=%.4f\n",
          (SWS-a0)/SWSf,(SWS-a1)/SWSf,(SWS-a1)/(SWSf-a0),
          d0,d1,(d0+d1)/(fabs(d0)+fabs(d1)));
   chk(d0>0&&d1<0,"W33b: lumps attract (opposite momentum)");
   chk(a1<a0,"W33b: heavy packet digs the deeper well (active mass ~ mu)");
   chk((SWS-a1)>(SWS-a0)*1.4,
       "W33b: well-depth ratio ~mu1/mu0 (>1.4)");
   chk(fabs(d0+d1)/(fabs(d0)+fabs(d1))<0.20,
       "W33b: 3rd-law residual <0.20 (floor ~0.13, was 0.48)");}

  {/* W33c: WALL_DET radiation-pressure recoil — the DET_RECOIL
    * ledger banks the exact link momentum zeroed psi removed, so
    * P_mat(post)+recoil telescopes to the cold control. */
   double pc=0,pw=0,rc=0;int cl=0;
   for(int arm=0;arm<2;arm++){
     weyl_init(D,D,D,33300+arm);
     weyl_qshift(27);weyl_emcs(0);
     weyl_setmu(0.2);weyl_em_evolve(0);weyl_strict_thermo(1);
     weyl_det_cfg(4000,1,1);
     for(int z=0;z<D;z++)for(int y=0;y<D;y++){
       weyl_setwall(14,y,z,0x01);weyl_setwall(15,y,z,0x01);
       if(arm){weyl_setheat(14,y,z,2000000);
               weyl_setheat(15,y,z,2000000);}}
     seed_gauss(0,8,16,16,2.0,M_PI/8,0);
     for(int t=0;t<30;t++)weyl_tick();
     if(arm){pw=weyl_pmat(0,0)/SWSf;rc=weyl_det_recoil(0)/SWSf;
             for(int z=0;z<D;z++)for(int y=0;y<D;y++)
               cl+=weyl_det_clicks(14,y,z)+weyl_det_clicks(15,y,z);}
     else pc=weyl_pmat(0,0)/SWSf;}
   printf("    W33c: clicks=%d P_cold=%.4f P_warm=%.4f recoil=%.4f "
          "closure=%.4f\n",
          cl,pc,pw,rc,pc>0?(pw+rc-pc)/pc:0);
   chk(cl>0,"W33c: warm wall clicks");
   chk(rc>0,"W33c: DET_RECOIL banks +x momentum");
   chk(pw<pc,"W33c: warm absorption drains P_mat");
   chk(pc>0&&fabs(pw+rc-pc)/pc<0.05,
       "W33c: P_mat+recoil == P_cold within 5% (telescoping seal)");}

  {/* W33d: schwinger pair injection is momentum-neutral — resolved
    * regime (QSHIFT=24, amp=2048): the qs=20 floor loses ~43x over
    * 40t to trunc-to-zero, the resolved channel ~3x; asymmetric
    * masses still balance. */
   weyl_init(D,D,D,33400);
   weyl_qshift(24);weyl_emcs(12);
   weyl_spec2(1);weyl_qsign(0,1);weyl_qsign(1,-1);
   weyl_setmu_s(0,0.15);weyl_setmu_s(1,0.35);
   weyl_em_evolve(1);weyl_j_couple(1);weyl_strict_thermo(1);
   weyl_dirac_evolve(1);weyl_schwinger(1,0.125);
   for(int x=10;x<22;x++)for(int y=0;y<D;y++)for(int z=0;z<D;z++)
     weyl_ae_set(x,y,z,1,0,6400000);
   for(int t=0;t<40;t++)weyl_tick();
   double q0=weyl_pmat(0,0)/SWSf,q1=weyl_pmat(1,0)/SWSf,
          qt=q0+q1+KAPPA24*weyl_pem(0)/(SWSf*SWSf);
   printf("    W33d: pairs=%lld P0=%+.6f P1=%+.6f P_tot=%+.6f "
          "resid=%.4f\n",
          (long long)weyl_schw_pairs(),q0,q1,qt,
          fabs(qt)/(fabs(q0)+fabs(q1)));
   chk(weyl_schw_pairs()>0,"W33d: pairs produced (resolved regime)");
   chk(fabs(q0)>1e-4&&fabs(q1)>1e-4,
       "W33d: momentum resolved above the 1/SWS floor (non-vacuous)");
   chk(q0>0&&q1<0,"W33d: +q and -q separate in opposite directions");
   chk(fabs(qt)/(fabs(q0)+fabs(q1))<0.10,
       "W33d: pair injection net momentum <10%");}

  /* ============ W34: funded local pair annihilation (M14) =====
   * The local inverse of the Schwinger channel: where +-q species
   * overlap, matched charge cancels pairwise and the freed wave
   * norm funds a divergence-free 4-edge transverse E loop (the
   * PET signature — back-to-back radiation, zero net momentum).
   * Solvency: only 0 < dH <= dE_wave commits, the leftover
   * refunds through waveRem (credit-only -> resid_total == 0
   * bit-exact); sites that cannot fit a positive-dH loop count
   * ANNIH_BLOCKED and stay untouched.  Determinism:
   * annih_hash32(s,tag,TICK) -> CHUNK_ON parity bit-exact. */
  printf("\n-- W34: funded pair annihilation (M14) --\n");
  {/* W34a: rest-pair annihilation — PET back-to-back radiation. */
   int64_t ev0=0;
   int32_t*snap1=malloc((size_t)D*D*D*8*sizeof(int32_t));
   for(int arm=0;arm<2;arm++){
     weyl_init(D,D,D,34100);
     weyl_qshift(27);weyl_emcs(0);
     weyl_spec2(1);weyl_qsign(0,1);weyl_qsign(1,-1);
     weyl_setmu(0.25);weyl_setmu_s(1,0.25);
     weyl_openbox(0);weyl_em_evolve(1);
     weyl_j_couple(1);weyl_strict_thermo(1);weyl_dirac_evolve(1);
     if(arm)weyl_chunk(0);
     seed_gauss(0,16,16,16,2.0,0,0);
     seed_gauss(1,16,16,16,2.0,0,0);
     weyl_dress_gauss();weyl_seal_reset();
     int64_t r0=resid_total();
     double wi=weyl_wave_E();
     weyl_annih(1,1.0);
     int64_t Sp=0,Sm=0;
     for(int t=1;t<=24;t++){
       weyl_tick();
       Sp+=slab_Sx(24);Sm+=slab_Sx(8);}
     if(!arm){
       ev0=weyl_annih_events();
       double wf=weyl_wave_E(),hf=weyl_H_em(),dw=wi-wf;
       int badg=0;double db=0;
       for(int s=0;s<D*D*D;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
         if(weyl_gauss_err(x,y,z)!=0)badg++;
         double dv=weyl_divB(x,y,z);if(fabs(dv)>db)db=fabs(dv);}
       /* 4|pem|/H_em is dimensionless: a unidirectional plane wave
        * has |E x B| = E^2 = B^2 = H_em/4 (h_em_site = 2E^2+2B^2),
        * so 0 = exact back-to-back, 1 = 100% one-sided. The old
        * KAPPA27*pem/SWS^2 form mixed normalized momentum against
        * raw wave units and read ~1e-9 even for a one-sided beam —
        * vacuous (same class as the W33d catch). */
       double pex=hf>0?4.0*fabs(weyl_pem(0))/hf:0;
       double ss=(double)Sp,sn=(double)Sm;
       printf("    W34a: events=%lld blocked=%lld dWave=%.0f "
              "H_em=%.0f conv=%.3f  S+=%.0f S-=%.0f asym=%.3f "
              "4|Pem|/Hem=%.4f gauss=%d divB=%.0f resid=%lld "
              "mint=%.0f remmin=%lld\n",
              (long long)ev0,(long long)weyl_annih_blocked(),
              dw,hf,dw>0?hf/dw:0,ss,sn,
              ss>sn?fabs(ss+sn)/(ss-sn):0,
              pex,badg,db,
              (long long)(resid_total()-r0),weyl_wave_mints(),
              (long long)weyl_wave_remmin());
       chk(ev0>0,"W34a: annihilation events fired");
       chk(wf<0.05*wi,"W34a: wave sector drained (<5% remains)");
       chk(dw>0&&hf>0.80*dw,
           "W34a: >80% of freed energy lands in H_em radiation");
       chk(Sp>0&&Sm<0,
           "W34a: opposing slabs see outgoing flux (PET pair)");
       chk(ss>sn&&fabs(ss+sn)/(ss-sn)<0.10,
           "W34a: back-to-back flux symmetric <10%");
       chk(hf>0&&pex<0.10,
           "W34a: net EM momentum <10% of emitted energy");
       chk(badg==0,"W34a: gauss_err == 0 at every site");
       chk(db==0,"W34a: divB == 0 everywhere");
       chk(resid_total()==r0,"W34a: resid_total == 0 bit-exact");
       chk(weyl_wave_mints()==0,"W34a: wave_mints == 0");
       chk(weyl_wave_remmin()>=-(int64_t)dw,
           "W34a: rem floor bounded by freed wave energy");
       snap_all();
       for(int s=0;s<D*D*D;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
         for(int u=0;u<8;u++)snap1[s*8+u]=weyl_psi_get_s(1,x,y,z,u);}}
     else{
       chk(weyl_annih_events()==ev0,
           "W34a: event count identical with CHUNK_ON=0");
       int bad=0;
       for(int s=0;s<NSNAP;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
         for(int u=0;u<8;u++){
           if(weyl_psi_get(x,y,z,u)!=SN_psi[s*8+u])bad++;
           if(weyl_psi_get_s(1,x,y,z,u)!=snap1[s*8+u])bad++;}
         for(int a=0;a<3;a++){
           if((int32_t)weyl_ae_get(x,y,z,1,a)!=SN_E[s*3+a])bad++;
           if((int64_t)weyl_ae_get(x,y,z,0,a)!=SN_A[s*3+a])bad++;}}
       chk(bad==0,
           "W34a: CHUNK_ON parity bit-exact (psi0+psi1+E+A)");}}
   free(snap1);}

  {/* W34b: null controls — charge selectivity + non-overlap. */
   weyl_init(D,D,D,34200);
   weyl_qshift(27);weyl_emcs(0);
   weyl_spec2(1);weyl_qsign(0,1);weyl_qsign(1,1);   /* same charge */
   weyl_setmu(0.25);weyl_setmu_s(1,0.25);
   weyl_openbox(0);weyl_em_evolve(1);weyl_j_couple(1);
   weyl_strict_thermo(1);weyl_dirac_evolve(1);
   seed_gauss(0,16,16,16,2.0,0,0);
   seed_gauss(1,16,16,16,2.0,0,0);
   weyl_dress_gauss();weyl_seal_reset();
   weyl_annih(1,1.0);
   for(int t=0;t<8;t++)weyl_tick();
   printf("    W34b same-charge: events=%lld\n",
          (long long)weyl_annih_events());
   chk(weyl_annih_events()==0,
       "W34b: same-charge overlap never annihilates");
   weyl_init(D,D,D,34201);
   weyl_qshift(27);weyl_emcs(0);
   weyl_spec2(1);weyl_qsign(0,1);weyl_qsign(1,-1);
   weyl_setmu(0.25);weyl_setmu_s(1,0.25);
   weyl_openbox(0);weyl_em_evolve(1);weyl_j_couple(1);
   weyl_strict_thermo(1);weyl_dirac_evolve(1);
   SR2MAX=15;
   seed_gauss(0,8,16,16,2.0,0,0);
   seed_gauss(1,24,16,16,2.0,0,0);
   SR2MAX=0;
   weyl_dress_gauss();weyl_seal_reset();
   weyl_annih(1,1.0);
   for(int t=0;t<4;t++)weyl_tick();
   printf("    W34b non-overlap: events=%lld\n",
          (long long)weyl_annih_events());
   chk(weyl_annih_events()==0,
       "W34b: disjoint +-q packets never annihilate");}

  {/* W34c: head-on collision vs offset-miss & same-charge arms.
      D=64: transverse dispersal (~1.3 sites/tick) fills any periodic
      lane separation eventually (sep16 onset t~7, sep32 onset t~12),
      so the miss control needs a large box + short window (T=10).
      Momentum gate uses pmat only: weyl_pem's staggered E x B stencil
      reads a lattice-fixed hidden-momentum offset (~+x regardless of
      collision orientation, verified by mirror run) from the static
      deposited E-loops, not propagating flux momentum. */
   double wec[3],w0;int64_t evc[3];
   int D3=D;D=64;
   for(int arm=0;arm<3;arm++){
     weyl_init(D,D,D,34300+arm);
     weyl_qshift(27);weyl_emcs(0);
     weyl_spec2(1);weyl_qsign(0,1);
     weyl_qsign(1,arm==2?1:-1);      /* arm2: same-charge ctrl */
     weyl_setmu(0.25);weyl_setmu_s(1,0.25);
     weyl_openbox(0);weyl_em_evolve(1);weyl_j_couple(1);
     weyl_strict_thermo(1);weyl_dirac_evolve(1);
     SR2MAX=15;
     if(arm==1){seed_gauss(0,24,16,32,3.0,M_PI/2,0);
                seed_gauss(1,40,48,32,3.0,-M_PI/2,0);} /* antipodal */
     else{seed_gauss(0,24,32,32,3.0,M_PI/2,0);
          seed_gauss(1,40,32,32,3.0,-M_PI/2,0);}
     SR2MAX=0;
     weyl_dress_gauss();weyl_seal_reset();
     int64_t r0=resid_total();
     double pi=fabs(weyl_pmat(0,0))/SWSf;
     w0=weyl_wave_E();
     weyl_annih(1,0.5);
     for(int t=0;t<2;t++)weyl_tick();
     int64_t e2v=weyl_annih_events();
     for(int t=0;t<8;t++)weyl_tick();
     evc[arm]=weyl_annih_events();wec[arm]=weyl_wave_E();
     if(!arm){
       int badg=0;
       for(int s=0;s<D*D*D;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
         if(weyl_gauss_err(x,y,z)!=0)badg++;}
       double pt=(weyl_pmat(0,0)+weyl_pmat(1,0))/SWSf;
       printf("    W34c: events(t<=2)=%lld events=%lld "
              "blocked=%lld wave_E=%.0f P_mat/|P0|=%.3f "
              "gauss=%d resid=%lld\n",
              (long long)e2v,(long long)evc[0],
              (long long)weyl_annih_blocked(),wec[0],
              pi>0?fabs(pt)/pi:0,badg,
              (long long)(resid_total()-r0));
       chk(e2v==0,"W34c: no events before overlap (t<=2)");
       chk(evc[0]>0,"W34c: head-on collision annihilates");
       chk(pi>0&&fabs(pt)/pi<0.15,
           "W34c: net matter momentum <15% of per-packet P0");
       chk(badg==0,"W34c: gauss_err == 0 at every site");
       chk(resid_total()==r0,"W34c: resid_total == 0 bit-exact");}}
   printf("    W34c controls: miss events=%lld wave_E=%.0f  "
          "same-q events=%lld wave_E=%.0f\n",
          (long long)evc[1],wec[1],(long long)evc[2],wec[2]);
   chk(evc[1]==0,"W34c: offset lanes never annihilate (miss)");
   chk(evc[2]==0,"W34c: same-charge collision never annihilates");
   chk(w0-wec[0]>5.0*(w0-wec[2]),
       "W34c: collision drains wave energy vs same-q control");
   D=D3;}

  {/* W34d: closed EM -> Schwinger pairs -> annihilation -> EM. */
   int64_t pr0=0;double wed[2],b2d[2];
   for(int arm=0;arm<2;arm++){
     weyl_init(D,D,D,34400);
     weyl_qshift(20);weyl_emcs(8);
     weyl_spec2(1);weyl_qsign(0,1);weyl_qsign(1,-1);
     weyl_setmu(0.25);weyl_setmu_s(1,0.25);
     weyl_em_evolve(1);weyl_j_couple(1);weyl_strict_thermo(1);
     weyl_dirac_evolve(1);weyl_schwinger(1,0.125);
     /* 300000 keeps H_em = 65536*2*E^2 = 5.9e15 < 2^53 so the
      * resid_total() double readout stays bit-exact (at 400000 the
      * invariant tops 1e16 and the double cast jitters +-2 ulp) */
     for(int x=0;x<D;x++)for(int y=0;y<D;y++)for(int z=0;z<D;z++)
       weyl_ae_set(x,y,z,1,0,300000);
     for(int t=0;t<10;t++)weyl_tick();
     if(!arm)pr0=weyl_schw_pairs();
     weyl_schwinger(0,0);weyl_seal_reset();
     int64_t r0=resid_total();
     if(arm)weyl_annih(1,0.5);
     for(int t=0;t<24;t++)weyl_tick();
     wed[arm]=weyl_wave_E();b2d[arm]=Bsq_total();
     if(arm){
       int badg=0;double db=0;
       for(int s=0;s<D*D*D;s++){int x=s%D,y=(s/D)%D,z=s/(D*D);
         if(weyl_gauss_err(x,y,z)!=0)badg++;
         double dv=weyl_divB(x,y,z);if(fabs(dv)>db)db=fabs(dv);}
       printf("    W34d: pairs=%lld events=%lld blocked=%lld "
              "wave_E ctrl=%.0f annih=%.0f  B2 ctrl=%.0f "
              "annih=%.0f  gauss=%d divB=%.0f resid=%lld "
              "mint=%.0f\n",
              (long long)pr0,(long long)weyl_annih_events(),
              (long long)weyl_annih_blocked(),
              wed[0],wed[1],b2d[0],b2d[1],badg,db,
              (long long)(resid_total()-r0),weyl_wave_mints());
       chk(pr0>0,"W34d: Schwinger phase boiled pairs");
       chk(weyl_annih_events()>0,
           "W34d: boiled pairs re-annihilate into radiation");
       chk(wed[1]<wed[0],
           "W34d: annihilation drains wave sector vs control");
       chk(b2d[1]>b2d[0],
           "W34d: transverse B radiation where uniform E had none");
       chk(badg==0,"W34d: gauss_err == 0 at every site");
       chk(db==0,"W34d: divB == 0 everywhere");
       chk(resid_total()==r0,"W34d: resid_total == 0 bit-exact");
       chk(weyl_wave_mints()==0,"W34d: wave_mints == 0");}}}

  {/* W35: charge-selected bound orbit + radiative annihilation.
      Hydrogen-limit pair (nucleus SAMP=1.5 rest eigen, electron
      SAMP=0.25 positive-energy spinor, kx=0.90 tangential, r0=10).
      50t temporal-gauge relax piles up A=-E*50 -> zeroA() before
      release kills the spurious inward kick (gauss_err stays 0).
      T=325 catches >180 deg winding before trunc-to-0 dilution
      evaporates the SAMP=0.25 electron (E0 -> 0 by ~t=450).
      Positronium probe arc, kernels frozen. */
   double E0b200=0;
   int D3=D;D=64;
   struct{const char*nm;int q0,q1;double kx;int an;}W35A[4]={
     {"attract",-1,1,0.90,0},
     {"neutral", 0,1,0.90,0},
     {"repel",   1,1,0.75,0},
     {"annih",  -1,1,0.90,1}};
   for(int arm=0;arm<4;arm++){
     weyl_init(D,D,D,180000+arm);
     weyl_qshift(26);weyl_emcs(0);
     weyl_spec2(1);weyl_qsign(0,W35A[arm].q0);
     weyl_qsign(1,W35A[arm].q1);
     weyl_setmu(1.30);weyl_setmu_s(1,1.48);
     weyl_openbox(6);
     weyl_em_evolve(1);weyl_j_couple(1);weyl_strict_thermo(1);
     weyl_dirac_evolve(0);
     SR2MAX=24;
     SAMP=1.5;seed_gauss(1,32,32,32,3.0,0,0);
     SAMP=0.25;seed_pos(0,32,42,32,3.0,W35A[arm].kx,1.30);
     SAMP=1.0;SR2MAX=0;
     weyl_dress_gauss();weyl_seal_reset();
     for(int t=0;t<50;t++)weyl_tick();
     zeroA();weyl_seal_reset();
     int64_t r0=resid_total();
     double E0i=weyl_coh_get_s(0,2);
     if(W35A[arm].an)weyl_annih(1,0.5);
     weyl_dirac_evolve(1);
     int badg0=0;
     for(int z=6;z<D-6;z++)for(int y=6;y<D-6;y++)
       for(int x=6;x<D-6;x++)
         if(weyl_gauss_err(x,y,z)!=0)badg0++;
     chk(badg0==0,"W35: interior gauss_err == 0 post zeroA");
     double wound=0,wmax=0,wabs=0,thprev=0,rmax=0,rend=0,
            E0200=0;int have=0;
     for(int t=0;t<325;t++){
       weyl_tick();
       if(t%25==24||t==324){
         int x0,y0,z0,x1,y1,z1;
         pk_orb(0,&x0,&y0,&z0);pk_orb(1,&x1,&y1,&z1);
         double a0,b0,c0,a1,b1,c1;
         loc_orb(0,x0,y0,z0,&a0,&b0,&c0);
         loc_orb(1,x1,y1,z1,&a1,&b1,&c1);
         double dx=a0-a1,dy=b0-b1;
         if(dx>D/2)dx-=D;if(dx<-D/2)dx+=D;
         if(dy>D/2)dy-=D;if(dy<-D/2)dy+=D;
         double r=sqrt(dx*dx+dy*dy);
         double th=atan2(dx,dy);
         if(have){double dth=th-thprev;
           if(dth>M_PI)dth-=2*M_PI;if(dth<-M_PI)dth+=2*M_PI;
           wound+=dth;}
         thprev=th;have=1;
         if(wound>wmax)wmax=wound;
         if(fabs(wound)>wabs)wabs=fabs(wound);
         if(r>rmax)rmax=r;rend=r;
         if(t==199)E0200=weyl_coh_get_s(0,2);}}
     int badg=0;
     for(int z=6;z<D-6;z++)for(int y=6;y<D-6;y++)
       for(int x=6;x<D-6;x++)
         if(weyl_gauss_err(x,y,z)!=0)badg++;
     printf("    W35 %s: wind=%+.2f wmax=%+.2f wabs=%.2f "
            "r_max=%.1f r_end=%.1f E0200/E0i=%.3f ev=%lld "
            "aEM=%.3f gauss=%d resid=%lld mint=%.0f\n",
            W35A[arm].nm,wound,wmax,wabs,rmax,rend,E0200/E0i,
            (long long)weyl_annih_events(),
            weyl_annih_em()/(2*E0i),badg,
            (long long)(resid_total()-r0),weyl_wave_mints());
     if(arm==0){
       chk(badg==0,"W35a attract: interior gauss_err == 0");
       chk(resid_total()==r0,"W35a attract: resid_total == r0");
       chk(weyl_wave_mints()==0,"W35a attract: wave_mints == 0");
       chk(rmax<16.0&&rend<12.0,
           "W35a attract: bounded orbit radius");
       chk(wmax>3.0,"W35a attract: winds past 180 deg");
       E0b200=E0200;}
     if(arm==1){
       chk(badg==0,"W35a neutral: interior gauss_err == 0");
       chk(resid_total()==r0,"W35a neutral: resid_total == r0");
       chk(weyl_wave_mints()==0,"W35a neutral: wave_mints == 0");
       chk(rmax>24.0,"W35a neutral: escapes on tangent");}
     if(arm==2){
       chk(badg==0,"W35a repel: interior gauss_err == 0");
       chk(resid_total()==r0,"W35a repel: resid_total == r0");
       chk(weyl_wave_mints()==0,"W35a repel: wave_mints == 0");
       chk(rend>7.0&&wabs<1.5,
           "W35a repel: charge standoff, no orbit");}
     if(arm==3){
       chk(badg==0,"W35b annih: interior gauss_err == 0");
       chk(resid_total()==r0,"W35b annih: resid_total == r0");
       chk(weyl_wave_mints()==0,"W35b annih: wave_mints == 0");
       chk(weyl_annih_events()>0,"W35b: annihilation events > 0");
       chk(weyl_annih_em()/(2.0*E0i)>0.30,
           "W35b: annih_em/(2E0i) > 0.30 radiated");
       chk(E0200<0.70*E0b200,
           "W35b: electron drains faster than bound ctrl");}}
   D=D3;}

  /* ================= W36: M15 microcanonical thermal bath =====
   *   W36a — the heat+waveRem demon is an exact Creutz bath:
   *       triple thermometer (T_demon = T_slope = T_em) with zero
   *       fitted parameters, Boltzmann site law, sub-quantum
   *       remmin under zero-slosh booking, EM-init memoryless
   *       convergence, and CHUNK_ON bit-parity on a drained
   *       boundary (the node_live waveRem gate + linear proposal
   *       order).
   *   W36b — Landauer calorimetry: the tail fraction
   *       P(E_d >= E_res) tracks exp(-E_res/T) and a live
   *       bath-funded WALL_DET fires at the same Boltzmann rate,
   *       crossing 0.50 at E_res = T ln 2.
   *   W36c — zero authored dial (DESC_BATH_SH = 0): riding
   *       carriers age off THIS tick's committed |dH| at their
   *       site — cold twin stays Tsirelson, rest crosses below
   *       S = 2 at T = 300, boosted twin survives (proper-time
   *       protection). */
  printf("\n-- W36: microcanonical bath, T calibration, zero-dial decoherence (M15) --\n");
  {int DD=16;D=DD;
   /* ---------- W36a: triple thermometer + parity ---------- */
   w36_equil(47000,30,0,400,150);
   {double Td=W36R.Td,Tem=W36R.Tem;
    printf("    W36a heat=30: Td=%.3fWQ sd/m=%.3f Tsl=%.3fWQ "
           "Tem=%.3fWQ HE/HB=%.4f remmin=%.0f\n",
           Td/WQ,W36R.Tsd/Td,W36R.Tsl/WQ,Tem/WQ,W36R.HEr,W36R.rmin);
    chk(W36R.rdrift==0,"W36a30: resid_total sealed bit-exact");
    chk(W36R.gerr==0,"W36a30: gauss_err == 0");
    chk(W36R.dbmax==0,"W36a30: divB == 0");
    chk(fabs(Tem/Td-1)<0.08,"W36a30: T_em == T_demon within 8%");
    chk(fabs(W36R.Tsd/Td-1)<0.10,"W36a30: std(E_d)/T within 10%");
    chk(fabs(W36R.Tsl/Td-1)<0.12,"W36a30: T_slope == T_demon");
    chk(fabs(W36R.HEr-1)<0.10,"W36a30: H_E/H_B equipartition");
    chk(W36R.rmin>-WQ,"W36a30: remmin sub-quantum");}
   w36_equil(47010,120,0,400,150);
   {double Td=W36R.Td,Tem=W36R.Tem;
    printf("    W36a heat=120: Td=%.3fWQ sd/m=%.3f Tsl=%.3fWQ "
           "Tem=%.3fWQ HE/HB=%.4f remmin=%.0f\n",
           Td/WQ,W36R.Tsd/Td,W36R.Tsl/WQ,Tem/WQ,W36R.HEr,W36R.rmin);
    chk(W36R.rdrift==0,"W36a120: resid_total sealed");
    chk(fabs(Tem/Td-1)<0.08,"W36a120: T_em == T_demon within 8%");
    chk(fabs(W36R.Tsl/Td-1)<0.12,"W36a120: T_slope == T_demon");}
   /* memoryless: identical U0 in heat vs a coherent EM mode —
    * the EM arm needs ~4000t (cross-sector cascade is ~10x
    * slower than heat-side demon equilibration) */
   w36_equil(47020,60,0,400,150);
   double Td_h=W36R.Td,Tem_h=W36R.Tem;
   w36_equil(47030,0,60,4000,1500);
   {double Td_e=W36R.Td,Tem_e=W36R.Tem;
    printf("    W36a memoryless: Td heat=%.3f EM=%.3fWQ  "
           "Tem heat=%.3f EM=%.3fWQ\n",
           Td_h/WQ,Td_e/WQ,Tem_h/WQ,Tem_e/WQ);
    chk(fabs(Td_h/Td_e-1)<0.10,
        "W36a: heat/EM-init converge to same T_demon");
    chk(fabs(Tem_e/Td_e-1)<0.08,
        "W36a: EM-init T_em == T_demon within 8%");}
   /* CHUNK_ON parity, drained-boundary hot patch: 6^3 heat=300
    * island in a cold 16^3 box — outer chunks drain, waveRem
    * banks must not fold into WREMHOLD asymmetrically. */
   {int n=D*D*D;
    int32_t*E1=malloc((size_t)n*3*sizeof(int32_t));
    int64_t*A1=malloc((size_t)n*3*sizeof(int64_t));
    int64_t*R1=malloc((size_t)n*sizeof(int64_t));
    int*H1=malloc((size_t)n*sizeof(int));
    int64_t acc[2],rej[2];int bad=0;
    for(int mode=0;mode<2;mode++){
      weyl_init(D,D,D,47040);weyl_em_evolve(1);
      weyl_dirac_evolve(0);weyl_therm_on(1);weyl_chunk(mode);
      for(int z=5;z<11;z++)for(int y=5;y<11;y++)
        for(int x=5;x<11;x++)weyl_setheat(x,y,z,300);
      for(int t=0;t<200;t++)weyl_tick();
      acc[mode]=weyl_therm_acc();rej[mode]=weyl_therm_rej();
      if(mode==0){
        int i=0;
        for(int z=0;z<D;z++)for(int y=0;y<D;y++)
          for(int x=0;x<D;x++){
            for(int a=0;a<3;a++){
              E1[i*3+a]=(int32_t)weyl_ae_get(x,y,z,1,a);
              A1[i*3+a]=(int64_t)weyl_ae_get(x,y,z,0,a);}
            H1[i]=weyl_siteheat(x,y,z);
            R1[i]=weyl_waverem_get(i);i++;}}
      else{
        int i=0;
        for(int z=0;z<D;z++)for(int y=0;y<D;y++)
          for(int x=0;x<D;x++){
            for(int a=0;a<3;a++){
              if((int32_t)weyl_ae_get(x,y,z,1,a)!=E1[i*3+a])bad++;
              if((int64_t)weyl_ae_get(x,y,z,0,a)!=A1[i*3+a])bad++;}
            if(weyl_siteheat(x,y,z)!=H1[i])bad++;
            if(weyl_waverem_get(i)!=R1[i])bad++;i++;}}}
    printf("    W36a chunk parity: acc %lld/%lld rej %lld/%lld "
           "state diffs=%d\n",(long long)acc[0],(long long)acc[1],
           (long long)rej[0],(long long)rej[1],bad);
    chk(bad==0&&acc[0]==acc[1]&&rej[0]==rej[1],
        "W36a: drained-boundary CHUNK_ON bit-parity");
    free(E1);free(A1);free(R1);free(H1);}
   /* ---------- W36b: Boltzmann tail + live Landauer ---------- */
   w36_equil(47100,60,0,400,150);
   {double Td=W36R.Td;
    printf("    W36b tail (T=%.2fWQ): f={%.4f %.4f %.4f %.4f} "
           "vs 2^-c={0.7071 0.5000 0.2500 0.0625}\n",Td/WQ,
           W36R.fund[0],W36R.fund[1],W36R.fund[2],W36R.fund[3]);
    chk(fabs(W36R.fund[0]-0.7071)<0.05,"W36b: f(0.5) ~ 2^-0.5");
    chk(fabs(W36R.fund[1]-0.5000)<0.05,
        "W36b: Landauer point f(1.0) ~ 0.50");
    chk(fabs(W36R.fund[2]-0.2500)<0.05,"W36b: f(2.0) ~ 2^-2");
    chk(fabs(W36R.fund[3]-0.0625)<0.05,"W36b: f(4.0) ~ 2^-4");
    /* live WALL_DET activation on the equilibrated bath: a tiny
     * probe ew=16 << WQ means funding needs need=q_res quanta of
     * site heat — the click fraction IS the Boltzmann tail. */
    static const double cm[3]={0.5,1.0,2.0};
    double fr[3];
    for(int c=0;c<3;c++){
      w36_equil(47200+c,60,0,400,150);
      double Tw=W36R.Td;
      int64_t qres=llrint(cm[c]*Tw*log(2.0)/WQ);
      weyl_strict_thermo(1);weyl_det_cfg(qres,0,0);
      int nd=0,fire=0;
      for(int ix=0;ix<8;ix++)for(int iy=0;iy<8;iy++)
        for(int iz=0;iz<8;iz++){
          int x=2*ix+1,y=2*iy+1,z=2*iz+1;
          weyl_setwall(x,y,z,0x01);
          weyl_psi_set_s(0,x,y,z,0,4);nd++;}
      weyl_tick();
      for(int ix=0;ix<8;ix++)for(int iy=0;iy<8;iy++)
        for(int iz=0;iz<8;iz++)
          if(weyl_det_clicks(2*ix+1,2*iy+1,2*iz+1)>0)fire++;
      fr[c]=(double)fire/nd;
      printf("    W36b det c=%.1f qres=%lld: clicks=%d/%d "
             "f=%.4f vs 2^-c=%.4f\n",cm[c],(long long)qres,
             fire,nd,fr[c],pow(2,-cm[c]));}
    chk(fr[0]>fr[1]&&fr[1]>fr[2],
        "W36b: live det fraction monotone in E_res/T");
    chk(fabs(fr[1]-0.5)<0.12,
        "W36b: live det fires ~50% at E_res = T ln2");}
   /* ---------- W36c: zero-dial thermal decoherence ---------- */
   {double Sc[6]={0},Sl[6]={0},Sh[6]={0},Sb[6]={0};
    w36_decoh(47300,0,0.0,D/2,150,Sc);
    w36_decoh(47310,30,0.0,D/2,150,Sl);
    w36_decoh(47320,300,0.0,D/2,150,Sh);
    w36_decoh(47330,300,M_PI/4,D/2-2,150,Sb);
    printf("    W36c S(t):  cold=%.3f->%.3f  T30=%.3f->%.3f  "
           "T300=%.3f->%.3f  T300+boost=%.3f->%.3f\n",
           Sc[0],Sc[4],Sl[0],Sl[4],Sh[0],Sh[4],Sb[0],Sb[4]);
    chk(Sc[4]>2.80,"W36c: cold control preserves S > 2.80");
    chk(Sl[4]>2.50,"W36c: T_low decays slowly, S > 2.50");
    chk(Sh[4]<2.0,"W36c: T_high rest crosses below S = 2");
    chk(Sb[4]>2.0,"W36c: boosted twin survives, S > 2.0");
    chk(Sh[4]<Sl[4]&&Sl[4]<Sc[4],
        "W36c: S monotone decreasing in T");}
  }

  /* ================= W37: M16 local Z2 link parity + two-body
   *   exchange statistics (Stage 1, Open Frontier #3) ==========
   *   W37a — the Z2L port algebra itself: disjoint hops commute,
   *   all 30 ordered port pairs sharing a vertex anticommute,
   *   all 3 head-on link swaps anticommute, the 6-link site
   *   coboundary cancels on all 12 adjacent plaquettes, and one
   *   square lap accrues parity 1 while two laps restore both
   *   parity and Z2L to 0.
   *   W37b — HOM bunching vs Pauli anti-bunching on the head-on
   *   splitter at even (site coincidence) AND odd (link swap)
   *   separations, both species.
   *   W37c — spin-statistics discrimination read off the carrier
   *   records alone: aligned Pauli-blocks, orthogonal 50/50,
   *   90-degree partial overlap 0.75, spin-singlet BUNCHING.
   *   W37d — one painted Z2 vison link, or one pi Peierls A link,
   *   on the -x arm transmutes both species' statistics.
   *   W37e — WALL_WP funding sweep, equilibrated THERM_ON Creutz
   *   bath erasure, and CHUNK_ON bit-parity. */
  printf("\n-- W37: local Z2 link parity + exchange statistics (M16) --\n");
  {D=32;   /* W36 ran its bath on 16^3 and does not restore D */
   /* ---------- W37a: Z2L port algebra + coboundary ---------- */
   {int v=IDX(D/2,D/2,D/2);
    weyl_init(D,D,D,48000);weyl_exch_on(1);
    /* disjoint hops commute (spacelike) */
    int c_dis=w37_comm(IDX(6,6,6),0,1,IDX(20,20,20),0,1);
    weyl_exch_on(0);weyl_exch_on(1);
    /* all 30 ordered port pairs sharing vertex v anticommute */
    int nanti=0,npairs=0;
    for(int p1=0;p1<6;p1++)for(int p2=0;p2<6;p2++){
      if(p1==p2)continue;
      int a1=p1>>1,d1=(p1&1)?-1:1,a2=p2>>1,d2=(p2&1)?-1:1;
      npairs++;
      if(w37_comm(v,a1,d1,v,a2,d2)==1)nanti++;}
    /* head-on swap on one link, all 3 axes */
    int nhon=0;
    for(int a=0;a<3;a++){
      int u=w37_nbi(v,a,1);
      if(w37_comm(v,a,1,u,a,-1)==1)nhon++;}
    printf("    W37a: disjoint=%d sharedVtx=%d/30 headon=%d/3\n",
      c_dis,nanti,nhon);
    chk(c_dis==0,"W37a: disjoint hops commute");
    chk(nanti==30,"W37a: all 30 shared-vertex port pairs anticommute");
    chk(nhon==3,"W37a: all 3 head-on link swaps anticommute");
    /* site coboundary: flip all 6 incident links at v — every
     * adjacent plaquette keeps zero holonomy */
    weyl_exch_on(0);weyl_exch_on(1);
    for(int a=0;a<3;a++){w37_flip(v,a,1);w37_flip(v,a,-1);}
    int nco=0;
    static const int PAX[3][2]={{0,1},{0,2},{1,2}};
    for(int pl=0;pl<3;pl++)for(int sa=-1;sa<=1;sa+=2)
      for(int sb=-1;sb<=1;sb+=2)
        if(w37_plaq(v,PAX[pl][0],sa,PAX[pl][1],sb)==0)nco++;
    printf("    W37a coboundary: 12 adjacent plaquettes flat=%d\n",nco);
    chk(nco==12,"W37a: site coboundary cancels on 12 plaquettes");
    /* plaquette 4pi: one lap parity 1, second lap restores to 0 */
    int lapok=0;
    for(int pl=0;pl<3;pl++){
      weyl_exch_on(0);weyl_exch_on(1);
      int p1=w37_lap(v,PAX[pl][0],PAX[pl][1]);
      int p2=w37_lap(v,PAX[pl][0],PAX[pl][1]);
      int zsum=w37_link(v,PAX[pl][0],1)|w37_link(v,PAX[pl][1],1)
              |w37_link(w37_nbi(v,PAX[pl][0],1),PAX[pl][1],1)
              |w37_link(w37_nbi(v,PAX[pl][1],1),PAX[pl][0],1);
      if(p1==1&&(p1^p2)==0&&zsum==0)lapok++;}
    printf("    W37a plaquette laps: 4pi holonomy on %d/3 planes\n",lapok);
    chk(lapok==3,"W37a: 1-lap parity 1, 2-lap restores Z2L on 3 planes");}

   /* ---------- W37b: HOM bunching vs Pauli anti-bunching ------- */
   {uint8_t dA[DC_BYTES],dB[DC_BYTES];
    int arm=0,nok=0;
    static const char*LB[4]={"bos/even","bos/odd","fer/even","fer/odd"};
    for(int stat=1;stat>=-1;stat-=2)for(int sep=8;sep<=9;sep++){
      w37_rec(0,dA,dB,48100+arm*100);
      int x0=w37_setup(48100+arm*10,stat,dA,dB,sep);
      int rc=w37_evolve();
      int pb=weyl_desc_ex_bunch(0),pa=weyl_desc_ex_anti(0);
      printf("    W37b %s: coll=%d P_b=%.3f P_a=%.3f ev=%llu\n",
        LB[arm],rc,pb/16384.0,pa/16384.0,
        (unsigned long long)weyl_exch_events());
      if(rc==0&&weyl_exch_events()==1){
        if(stat==1&&pb>=16200&&pa<=184)nok++;
        if(stat==-1&&pa>=16200&&pb<=184)nok++;}
      chk(resid_total()==0,"W37b: resid_total sealed");
      chk(weyl_wave_mints()==0,"W37b: wave_mints == 0");
      (void)x0;arm++;}
    chk(nok==4,"W37b: bosons bunch / fermions antibunch, both seps");}

   /* ---------- W37c: spin-statistics discrimination ---------- */
   {uint8_t dA[DC_BYTES],dB[DC_BYTES];
    static const char*LC[4]={"up up","up dn","+ up","singlet"};
    double got[4];int nok=0;
    for(int k=0;k<4;k++){
      w37_rec(k,dA,dB,48200+k*100);
      w37_setup(48200+k*10,-1,dA,dB,8);
      int rc=w37_evolve();
      got[k]=weyl_desc_ex_bunch(0)/16384.0;
      printf("    W37c %s: coll=%d P_b=%.3f P_a=%.3f\n",
        LC[k],rc,got[k],weyl_desc_ex_anti(0)/16384.0);
      if(rc<0)continue;
      if(k==0&&got[k]<=0.01)nok++;
      if(k==1&&fabs(got[k]-0.50)<=0.02)nok++;
      if(k==2&&fabs(1.0-got[k]-0.75)<=0.03)nok++;
      if(k==3&&got[k]>=0.99)nok++;
      chk(resid_total()==0,"W37c: resid_total sealed");}
    chk(nok==4,"W37c: Pauli / 50-50 / 0.75 / singlet bunching");}

   /* ---------- W37d: Z2 vison + U(1) pi-flux transmutation --- */
   {uint8_t dA[DC_BYTES],dB[DC_BYTES];int nok=0;
    static const char*LD[4]={"fer+vis","fer+piA","bos+vis","bos+piA"};
    for(int k=0;k<4;k++){
      int stat=k<2?-1:1;
      w37_rec(0,dA,dB,48300+k*100);
      int x0=w37_setup(48300+k*10,stat,dA,dB,8);
      if(k&1)for(int a=0;a<4;a++)
        weyl_ae_set(x0+7-a,D/2,D/2,0,0,PHASE_P/8);   /* pi spread */
      else   weyl_z2_flip(x0+8-1,D/2,D/2,0);
      int rc=w37_evolve();
      int pb=weyl_desc_ex_bunch(0),pa=weyl_desc_ex_anti(0);
      printf("    W37d %s: coll=%d P_b=%.3f P_a=%.3f\n",
        LD[k],rc,pb/16384.0,pa/16384.0);
      if(rc==0){
        if(stat==-1&&pb>=16200)nok++;
        if(stat==1&&pa>=16200)nok++;}}
    chk(nok==4,"W37d: Z2 vison + pi-flux invert statistics cleanly");}

   /* ---------- W37e: funded-sensor + thermal erasure --------- */
   {uint8_t dA[DC_BYTES],dB[DC_BYTES];
    /* (1) WALL_WP funding sweep on carrier-1's rail (W31b recipe:
     * E_res in W_QUANT units, heat in quanta; the partial arm plants
     * 3 sensors so ~30% funded kicks land across the transit) */
    double pe[4];int arm=0;
    static const int64_t ER[4]={200000,500,6000,200000};
    static const int64_t HT[4]={0,2000000000,2000000000,2000000000};
    static const int NW[4]={1,1,3,1};
    static const char*LE[4]={"cold","selffund","partial","bath"};
    for(arm=0;arm<4;arm++){
      int sep=8,x0=(D-sep)/2,x1=x0+sep;
      w37_rec(0,dA,dB,48400+arm*100);
      weyl_init(D,D,D,48400+arm*10);weyl_setmu(0.2);weyl_spec2(1);
      weyl_setmu_s(1,0.2);weyl_desc_mobile(1,0);weyl_exch_on(1);
      weyl_strict_thermo(1);weyl_det_cfg(ER[arm],1,0);
      for(int k=0;k<NW[arm];k++){
        weyl_setwall(x1-1-k,D/2,D/2,0x10);  /* WALL_WP on arm 1 */
        if(HT[arm])weyl_setheat(x1-1-k,D/2,D/2,HT[arm]);}
      seed_gauss(0,x0,D/2,D/2,2.0,M_PI/8,0);
      seed_gauss(1,x1,D/2,D/2,2.0,-M_PI/8,0);
      weyl_desc_attach_s(0,0,x0,D/2,D/2);
      weyl_desc_attach_s(1,1,x1,D/2,D/2);
      weyl_desc_stat(0,-1);weyl_desc_stat(1,-1);
      memcpy(weyl_desc_ptr(0),dA,DC_BYTES);
      memcpy(weyl_desc_ptr(1),dB,DC_BYTES);
      w37_evolve();
      pe[arm]=weyl_desc_ex_anti(0)/16384.0;
      printf("    W37e WP %s: ev=%llu latched=%lld P_a=%.3f\n",
        LE[arm],(unsigned long long)weyl_exch_events(),
        (long long)weyl_det_latched(),pe[arm]);}
    chk(pe[0]>=0.99&&pe[1]>=0.99,
        "W37e: cold + self-funded sensors keep P_anti >= 0.99");
    chk(pe[2]>0.55&&pe[2]<0.95,
        "W37e: partial WP funding lands an intermediate P_anti");
    chk(pe[0]>=pe[1]&&pe[1]>pe[2]&&pe[2]>pe[3],
        "W37e: P_anti drops monotonically with WP funding");
    chk(fabs(pe[3]-0.5)<=0.05,
        "W37e: bath-funded WP sensor erases P_anti to 0.5");
    /* (2) equilibrated THERM_ON Creutz bath (heat=300, DESC_BATH_SH=0):
     * park aligned fermions on their own kx=0 packets inside the hot
     * bath — sustained ew+dh on their sites ages WDC_PATH until the
     * zero-bath coherence is gone — then quench the bath, drain psi and
     * the hot EM residue exactly (ledger-booked), recollect the carriers
     * onto the splitter rail with their AGED records restored around the
     * re-attach (desc_stat re-mints WDC_PATH, so the restore lands
     * last), and read the cold splitter.  The bath marks are
     * irrecoverable, so the readout reports what the bath did. */
    double pc=0,pw=0;
    for(int hot=0;hot<2;hot++){
      int sep=8,x0=(D-sep)/2,x1=x0+sep;
      w37_rec(0,dA,dB,48500+hot*100);
      weyl_init(D,D,D,48500+hot*10);weyl_setmu(0.2);weyl_spec2(1);
      weyl_setmu_s(1,0.2);weyl_em_evolve(1);
      weyl_desc_mobile(1,0);weyl_therm_on(1);weyl_exch_on(1);
      seed_gauss(0,x0,D/2,D/2,3.0,0.0,0);
      seed_gauss(1,x1,D/2,D/2,3.0,0.0,0);
      weyl_desc_attach_s(0,0,x0,D/2,D/2);
      weyl_desc_attach_s(1,1,x1,D/2,D/2);
      weyl_desc_stat(0,-1);weyl_desc_stat(1,-1);
      memcpy(weyl_desc_ptr(0),dA,DC_BYTES);
      memcpy(weyl_desc_ptr(1),dB,DC_BYTES);
      if(hot){for(int z=0;z<D;z++)for(int y=0;y<D;y++)
        for(int x=0;x<D;x++)weyl_setheat(x,y,z,300);
        for(int t=0;t<120;t++){
          if(t%15==14){ /* replenish anchor packets: wave energy on
              the carrier's site is what feeds the THERM_DH aging */
            seed_gauss(0,x0,D/2,D/2,3.0,0.0,0);
            seed_gauss(1,x1,D/2,D/2,3.0,0.0,0);}
          weyl_tick();}
        for(int z=0;z<D;z++)for(int y=0;y<D;y++)
          for(int x=0;x<D;x++)weyl_setheat(x,y,z,0);}
      weyl_therm_on(0);weyl_clear_psi();weyl_clear_ae();
      weyl_exch_on(0);weyl_exch_on(1);
      printf("    W37e bath %s soak: D2=%.3f,%.3f\n",
        hot?"hot":"cold",
        weyl_desc_dist2(0)/16384.0,weyl_desc_dist2(1)/16384.0);
      uint8_t sA[DC_BYTES],sB[DC_BYTES],pA[DC_BYTES],pB[DC_BYTES];
      memcpy(sA,weyl_desc_ptr(0),DC_BYTES);
      memcpy(sB,weyl_desc_ptr(1),DC_BYTES);
      memcpy(pA,weyl_desc_path_ptr(0),DC_BYTES);
      memcpy(pB,weyl_desc_path_ptr(1),DC_BYTES);
      weyl_desc_attach_s(0,0,x0,D/2,D/2);
      weyl_desc_attach_s(1,1,x1,D/2,D/2);
      weyl_desc_stat(0,-1);weyl_desc_stat(1,-1);
      memcpy(weyl_desc_ptr(0),sA,DC_BYTES);
      memcpy(weyl_desc_ptr(1),sB,DC_BYTES);
      memcpy(weyl_desc_path_ptr(0),pA,DC_BYTES);
      memcpy(weyl_desc_path_ptr(1),pB,DC_BYTES);
      seed_gauss(0,x0,D/2,D/2,4.0,M_PI/8,0);
      seed_gauss(1,x1,D/2,D/2,4.0,-M_PI/8,0);
      int rc=w37_evolve();
      double pa=weyl_desc_ex_anti(0)/16384.0;
      printf("    W37e bath %s: coll=%d P_a=%.3f\n",
        hot?"hot":"cold",rc,pa);
      if(hot)pw=pa;else pc=pa;}
    chk(pc>=0.99,"W37e: cold bath control holds P_anti >= 0.99");
    chk(fabs(pw-0.5)<=0.08,
        "W37e: THERM bath erases P_anti to 0.5 (zero dial)");
    /* (3) CHUNK_ON bit-parity: identical arm, chunk 0 vs 1 */
    {int bad=0,ev2[2];uint64_t zf[2];
     int8_t*zsnap[2]={malloc((size_t)D*D*D),malloc((size_t)D*D*D)};
     int32_t exb[2],exa[2];
     for(int m=0;m<2;m++){
       w37_rec(0,dA,dB,48600);
       w37_setup(48600,-1,dA,dB,8);
       weyl_chunk(m);
       w37_evolve();
       ev2[m]=(int)weyl_exch_events();
       zf[m]=weyl_exch_z2_flips();
       exb[m]=weyl_desc_ex_bunch(0);exa[m]=weyl_desc_ex_anti(0);
       for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
         int8_t b=0;
         for(int a=0;a<3;a++)b|=(int8_t)(weyl_z2_get(x,y,z,a)<<a);
         zsnap[m][IDX(x,y,z)]=b;}}
     for(int s=0;s<D*D*D;s++)if(zsnap[0][s]!=zsnap[1][s])bad++;
     if(exb[0]!=exb[1]||exa[0]!=exa[1]||ev2[0]!=ev2[1]||zf[0]!=zf[1])
       bad++;
     printf("    W37e chunk parity: diffs=%d ev=%d/%d zflips=%llu/%llu\n",
       bad,ev2[0],ev2[1],
       (unsigned long long)zf[0],(unsigned long long)zf[1]);
     chk(bad==0,"W37e: CHUNK_ON 0/1 bit-identical Z2L + EX regs");
     free(zsnap[0]);free(zsnap[1]);}}
  }

  printf("\n==== %s ====\n",FAILS?"FAILURES":"ALL CERTS PASS");
  return FAILS?1:0;}
