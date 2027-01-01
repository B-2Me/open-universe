// weyl.c — Engine v4 kernel (Milestones 1-16): relativistic chiral
// bispinor + continuous U(1) link holonomy on the simple-cubic
// lattice.  Named for Hermann Weyl (1929): chiral spinors + gauge
// invariance in one paper.
//
//   int32 Q1.20 chiral bispinor psi[8] = [L0 L1 R0 R1] x [re,im],
//   S = 1<<20, clamp WHI = (1<<21)-1.  Symmetric Strang split
//   coin(mu/2) -> shift(x) -> shift(y) -> shift(z) -> coin(mu/2)
//   (reversed on odd ticks) — c_Dirac = 1.0 site/tick on every
//   axis, retiring bravais3's AXC%3 1/3 light cone.
//
//   U(1) gauge sector: canonical link phases int64 A[3] on the
//   outbound +x,+y,+z edges (64-bit so temporal-gauge drift
//   A <- A - E can never overflow; NEVER wrapped in non-compact
//   mode).  Peierls factor U = (c+is)/S via deflate-guarded Q1.20
//   trig LUT (PHASE_P = 1<<16) — the scalar commutes through the
//   chiral projectors so contractivity (dE >= 0, wave_mints == 0)
//   holds on ANY (A,E) configuration; every dropped bit books to
//   WHEAT.  B = curlE(A) is derived, never stored: divB == 0 and
//   Faraday hold identically by construction.
//
//   Temporal-gauge Maxwell (em_evolve=1, 2 substeps/tick,
//   c_EM = 1.0) reproduces moore26's sealed pre-shifted Yee step
//   algebraically without a stored maxB:
//     A1 = A0 - sshift32(E0,1)   =>  B1 = B0 - curlE(sshift32(E0,1))
//     E1 = E0 + curlB(sshift(B1,1)) - J + sponge
//   conserved invariant H_EM = 2 Sum E^2 + 2 Sum B^2 - Sum B.curlE(E),
//   booked per-edge through waveRem -> heat at W_QUANT = 1<<20
//   (resid_EM == 0).
//
//   EM<->matter coupling: EM_COUPLING_SHIFT (runtime dial EMCS,
//   default 0) indexes the Peierls LUT as
//     (uint64_t)ss64(A[a], EMCS) & (PHASE_P-1)
//   — ss64 is the sign-symmetric shift (no clamp) so -A maps to the
//   conjugate index bit-exactly (W4's C(psi) parity).  At shift 0,
//   1 Maxwell unit = 1 LUT step = 2*pi/65536 rad (~9.59e-5 rad);
//   W4 cyclotron patches sit at B_z ~ 500, W5 boosts at E_x ~ 200.
//
//   Charge conjugation: psi^c = [R1r,-R1i,-R0r,R0i, -L1r,L1i,L0r,-L0i]
//   — a zero-multiply involution (i sigma_y real); C M C^-1 = M and
//   C S_a(A) C^-1 = S_a(-A) hold bit-exact through trunc-to-0.
//
//   No authored EM force laws: no q(E + v x B) pushes anywhere.
//   Chunked vacuum-skip (8x8x8 macro-chunks + 1-chunk halo +
//   phantom-resurrection seal, ported from moore26) keeps the
//   384 B/site AoS fast on 32^3..128^3.  localTime accumulates the
//   |<t>| proper-time density in uint64_t (1/gamma, exact discrete).
//
//   Compiled: gcc -O2 weyl.c test_weyl.c -lm
#include <stdint.h>
#include <stddef.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdio.h>
#include "desc_clean.h"

// ---------- lattice ----------
static int NX,NY,NZ,NSITES;
#define IDX(x,y,z) (((z)*NY+(y))*NX+(x))
static int NXM,NYM,NZM;                 // power-of-2 wrap masks
static const int8_t EDGES6[6][3]={
  {1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};

typedef struct {
  int32_t  psi[8];      // 32 B: chiral bispinor [L0r,L0i,L1r,L1i,R..]
  int64_t  A[3];        // 24 B: canonical U(1) link phases +x,+y,+z
  int32_t  E[3];        // 12 B: conjugate electric field, same edges
  int32_t  J[3];        // 12 B: link current accumulator (ext/coil)
  int64_t  waveRem;     //  8 B: sub-quantum EM remainder bank
  int32_t  mass;        //  4 B: parked rest mass (M2 reserve)
  int32_t  heat;        //  4 B: local heat sink (waveRem settles here)
  uint64_t localTime;   //  8 B: proper-time density accumulator (1/gamma)
  uint8_t  wall;        //  1 B: boundary flags (reserved)
  uint8_t  pad[7];      //  7 B: pad to 112 B
  int32_t  psi1[8];     // 32 B: Species-1 bispinor (spec2_on; inert at 0)
  int64_t  rhoDamp[2];  // 16 B: per-species doubled-norm loss ledger
  int64_t  jRem[3];     // 24 B: per-link sub-quantum J remainder bank
  int64_t  rhoRem0;     //  8 B: t=0 sub-quantum charge remainder
  int32_t  rhoExt;      //  4 B: rim image / external static charge
  int32_t  pad2;        //  4 B: pad to 200 B
  int32_t  W[3][4];     // 48 B: SU(2)_L link quaternions +x,+y,+z
                        //       (Q1.20 unit, deflate-guarded; identity
                        //       {S,0,0,0} = vacuum, NOT zero)
  int32_t  H[4];        // 16 B: site Higgs quaternion (Q1.20,
                        //       deflate-guarded; identity {S,0,0,0})
  int32_t  EW[3][3];    // 36 B: su(2) chromoelectric field on the
                        //       outbound links — pure-imaginary Lie
                        //       components in PHASE_P angle units
                        //       (adjoint rep at the SOURCE site)
  int32_t  PiH[4];      // 16 B: Higgs conjugate momentum quaternion
                        //       (site field, transforms like H)
  int32_t  pad3;        //  4 B: pad to 320 B (8-byte alignment)
  /* M6 clock/lapse gravity sector (W20-W23): */
  int32_t  alpha;       //  4 B: local lapse, Q1.20 (SWS = flat space;
                        //       0 = horizon freeze)
  int32_t  alphaC;      //  4 B: cos(theta/2)*SWS for the shift sandwich,
                        //       theta = acos(alpha/SWS)
  int32_t  alphaS;      //  4 B: sin(theta/2)*SWS — deflate-guarded pair
                        //       (alphaC^2 + alphaS^2 <= SWS^2)
  int32_t  phiVel;      //  4 B: conjugate velocity of phi = SWS-alpha
                        //       (W23 self-sourced relaxation)
  /* M9 gravitomagnetic sector (W29): signed link cadence bias
   * sourced by the charge-blind link energy-momentum flux T_0a.
   * beta[a] lives on the site's outbound +a edge (same stagger as
   * A[a]/E[a]): positive drags light AND matter in the +a
   * direction, negative in -a (c_+ = alpha^2 + |beta|).  Clamped
   * |beta[a]| <= SWS/8 for unconditional 3D CFL margin on the
   * real upwind advection weights. */
  int32_t  beta[3];     // 12 B: Q1.20 link drag velocity +x,+y,+z
  int32_t  betaVel[3];  // 12 B: conjugate velocity (damped screened-
                        //       Poisson relaxation, beta_substep)
  /* M7 embedded-instrument sector (W25-W28): site-local registers
   * an internal observer can actually read — clicks, beats, latch
   * records.  wall bitmask selects the instrument role:
   *   0x01 WALL_DET       bath-funded resonant click detector
   *   0x02 WALL_CLK_DIRAC beat counter on local xi2 = Im(2 L^dag R)
   *   0x04 WALL_CLK_EM    beat counter on local E_z
   *   0x08 WALL_TX_DIRAC  clock transmitter: J_z += xi2 >> TX_SHIFT
   *   0x10 WALL_WP        funded non-absorbing which-path sensor:
   *                       kicks WDC_PATH records, leaves psi intact */
  uint32_t detClicks;   //  4 B: irreversible click count at this site
  uint32_t detFirstTick;//  4 B: TICK+1 of first click (0 = never)
  uint16_t detDead;     //  2 B: refractory dead-time countdown
  uint16_t clkBeats;    //  2 B: embedded upward zero-cross count
  int32_t  clkPrev;     //  4 B: previous tick's local signal sample
  int32_t  txPrev;      //  4 B: last tick's xi2 (TX antenna FIR state)
} NodeState;
_Static_assert(sizeof(NodeState) == 384, "NodeState must stay 384 bytes");
static NodeState*grid=NULL;
static uint8_t *RG=NULL;             /* RGBA8 volume pack (rg_refresh) */
static int32_t*PSI2=NULL;               // shift scratch sp-0 (8/site)
static int32_t*PSI2B=NULL;              // shift scratch sp-1
static int32_t (*E0)[3]=NULL;           // per-substep E snapshot
static int32_t (*EW0)[3][3]=NULL;       // per-substep EW snapshot
static int32_t (*PH0)[4]=NULL;          // per-substep PiH snapshot
static int64_t *HY0=NULL;               // per-substep H_YM snapshot
static int32_t (*JW)[3][3]=NULL;        // M6 per-tick weak isospin
                                        // link current (Q1.20, adjoint
                                        // at source — scratch, not
                                        // NodeState)
static int64_t *HEM0=NULL;              // per-substep h_em snapshot
static int32_t *ALP0=NULL;              // per-substep alpha snapshot (grav)
static int64_t *DH1=NULL;               // per-site causal lapse-energy charge (M8)
                                        // (lapse ledger only)
static int32_t *H0=NULL;                // per-tick heat snapshot (M7 cond)
static int32_t (*T0A)[3]=NULL;          /* M9/M10 per-species
                                         * charge-blind link flux
                                         * [2*NSITES][3], indexed
                                         * T0A[sp*NSITES+s][a];
                                         * accumulated inside
                                         * wave_shift_f/_su2 */
static int32_t (*BETA0)[3]=NULL;        /* per-substep beta Jacobi
                                         * snapshot */
static int64_t (*B0S)[3]=NULL;          /* M9 per-substep plaquette
                                         * B snapshot for the
                                         * beta x B0 Faraday kick */

static void die(const char*m){fprintf(stderr,"weyl init assert: %s\n",m);abort();}

// ---------- RNG ----------
static uint64_t RNG=0x9e3779b97f4a7c15ull;
static uint64_t xr(void){uint64_t x=RNG;x^=x<<13;x^=x>>7;x^=x<<17;RNG=x;return x;}
static double rf(void){return (xr()>>11)*(1.0/9007199254740992.0);}

// ---------- sign-symmetric shifts ----------
/* moore26 lesson: >> on a negative floors toward -inf and silently
 * biases every signed register — sshift rounds toward ZERO. */
static inline int32_t sshift32(int32_t v,int sh){
  return v>=0?(v>>sh):-((-v)>>sh);}
static inline int64_t ss64(int64_t v,int sh){          /* NO clamp —
    * Peierls needs full int64 A range; the LUT mask handles wrap */
  return v>=0?(v>>sh):-((-v)>>sh);}
static inline int32_t sshift64(int64_t v,int sh){
  int64_t r=v>=0?(v>>sh):-((-v)>>sh);
  return r>INT32_MAX?INT32_MAX:r<INT32_MIN?INT32_MIN:(int32_t)r;}

// ---------- wave sector ----------
#define SWS (1<<20)                     // Q1.20 unit norm
#define WHI ((1<<21)-1)
#define WLO (-WHI)
#define PHASE_P (1<<16)                 // Peierls turn quantum
#define EM_COUPLING_SHIFT 0             // default EMCS dial value
#define W_QUANT (1LL<<20)
static int EMCS=EM_COUPLING_SHIFT;      // Peierls LUT index shift
static int32_t CF,SF;                   // guarded mass-coin coeffs (mu/2)
static int32_t CF1,SF1;                 // species-1 coin coeffs
static int32_t *LUT_C=NULL,*LUT_S=NULL; // deflate-guarded trig table
/* M2 dials */
static int J_COUPLE=0,DIRAC_EVOLVE=1,QSHIFT=27,SPEC2_ON=0;
static int QSIGN[2]={1,1};
/* v5.1 Schwinger pair-production channel (W32): a funded
 * H_EM -> +q/-q decay.  Each tick, every outbound link whose
 * single-flux-quantum collapse releases >= jquant() attempts to
 * mint an exact rest tau_x C-conjugate pair (2|psi|^2 == Q per
 * member -> +-1 flux unit of divE, Gauss stays sealed).  The
 * probability follows the non-perturbative Schwinger form
 *   p ~ (E/E_ref)^2 * exp(-pi*mu^2/(q_Peierls*E)),
 *   q_Peierls = 2*pi/(PHASE_P<<EMCS)
 * — pi cancels into (PHASE_P<<EMCS)/2 exactly, so the exponent is
 * pure fixed-point:  pi*mu^2/(q*E) = mu^2 * 2^(15+EMCS) / E.
 * EXP_LUT[idx] = round(2^32 * exp(-idx/256)) built at init (the
 * BSIN_LUT idiom); the tick loop is 100% integer.  Attempts test
 * schw_hash32(s,a,TICK) — a pure function of site, axis and tick,
 * NEVER the stateful xr() — so CHUNK_ON=1 vs 0 (which only varies
 * the visitation set) yields bit-identical events.  A candidate
 * register that already holds wave is refused (Pauli blocking —
 * two identical members cannot coherently share one site), so the
 * boil self-limits on saturated sites. */
static int SCHW_ON=0;
static int64_t SCHW_PAIRS=0,SCHW_STARVED=0;
static int64_t SCHW_RATE=SWS/8;            /* base rate, Q1.20 */
/* v5.3 (M14) funded local pair annihilation — the exact inverse
 * of the Schwinger channel: where opposite-charge species overlap,
 * the matched charge cancels pairwise and the freed wave energy
 * funds a divergence-free transverse E loop (radiation at c = 1),
 * never a heat dump.  ANNIH_RATE is a Q1.20 overlap probability
 * per site per tick keyed on annih_hash32 (pure site/tag/TICK —
 * CHUNK_ON-safe like schw_hash32). */
static int ANNIH_ON=0;
static int64_t ANNIH_RATE=SWS/2;
static int64_t ANNIH_EVENTS=0,ANNIH_BLOCKED=0,ANNIH_EM_TOTAL=0;
/* v5.4 (M15) Creutz microcanonical thermal bath — per-site demon
 * E_d = heat*W_QUANT + waveRem funds sign-symmetric transverse
 * E-loop proposals; THERM_DH[s] records this tick's committed
 * |dH| for dial-free carrier aging in desc_hop_phase. */
static int THERM_ON=0;
static int64_t THERM_ACC=0,THERM_REJ=0;
static int64_t *THERM_DH=NULL;
static int64_t MU_Q20[2]={0,0};            /* mass dials, Q1.20 rad */
#define SCHW_LUT_N 4096                    /* exponent reach x<16 */
static uint32_t *EXP_LUT=NULL;             /* exp(-x)*2^32 table  */
/* M4 dials: chiral SU(2)_L transport on the (psi_L, psi1_L) flavor
 * doublet + site-resident Higgs bidoublet mass coin */
static int SU2_ON=0,HIGGS_ON=0;
/* M5 dials: dynamical Yang-Mills + Higgs sector.  YM_ON gates the
 * ym_substep pair (2/tick, c_YM = 1.0); KAPPA_YM is the W<->H link
 * coupling (Q1.20), LAMBDA_H the Mexican-hat quartic, HVEV_SQ the
 * VEV squared in Q2.40 (v in Q1.20 units).  EW/PiH registers:
 * EW components are PHASE_P angle units like A/E; PiH shares H's
 * Q1.20 register. */
static int YM_ON=0;
static int64_t KAPPA_YM=0,LAMBDA_H=0,HVEV_SQ=0;
/* M6 dials: clock/lapse gravity.  LAPSE_ON enables the universal
 * lapse scaling (Dirac coin, shift sandwich, lt_accum, alpha-
 * Maxwell).  G_GRAV (Q1.20) + DAMP_G (Q1.20) drive the self-sourced
 * phi = SWS-alpha relaxation (W23); rho_E(s) is the local wave
 * energy density |psi|^2/SWS + |psi1|^2/SWS in Q1.20. */
static int LAPSE_ON=0;
/* M8: the PPN fork is deleted — there is no p dial.  Every link
 * transfer is a bilateral local handshake: the sender throttles
 * outbound flux by alpha_src and the receiver accepts at
 * alpha_dst, so the link cost is alpha_src*alpha_dst/SWS —
 * alpha^2/SWS at uniform lapse.  The site clock (coin LUT index
 * alpha>>10, lt_accum) still pays raw alpha once; the C_perp
 * shift rotation, the Dirac coin's c_hop, and the Maxwell
 * edge/plaquette factors all see the bilateral product, so the
 * light-bending factor of 2 is FORCED, not dialed. */
static int64_t G_GRAV=0,DAMP_G=0;
/* M9 dials: gravitomagnetic frame dragging.  G_BETA (Q1.20) couples
 * the charge-blind link flux T_0a to the stored cadence-bias field
 * beta[3] via the same screened-Poisson relaxer as phi; DAMP_B is
 * its velocity bleed.  BETA_LIVE is the nonzero-field flag that
 * keeps beta == 0 evolutions (and the whole M9 surface when
 * G_BETA == 0 and no weyl_beta_set touched a site) bit-identical
 * to the M8 kernel — zero overhead, zero seal drift. */
static int64_t G_BETA=0,DAMP_B=0;
static int BETA_LIVE=0;
#define BETA_MAX (SWS/8)   /* unconditional CFL margin on the real
                            * upwind advection weights (3D worst
                            * case: stay >= SWS - 3*2*BETA_MAX > 0) */
/* ---------- M7 measurement-engine dials & ledgers --------------
 * STRICT_THERMO: refuse local work that the site's heat+waveRem
 * cannot fund (no negative vacuum credit — the moore26 rule that
 * a register which cannot pay refuses the write).
 * HEAT_COND: shift for exact antisymmetric Jacobi heat conduction
 * (0 = off, clamped 3..8 — at >=3 the 6-neighbor sum can never
 * drive a site negative, so Sum heat is bit-exact conserved with
 * zero clamping).
 * Detector config: E_res/E_trig resonance & trigger in W_QUANT
 * units, DET_DEAD refractory ticks.  M8: the desc_clean bath-kick
 * angle is DERIVED, not dialed — the funded fraction of the record
 * (def/E_res, the share of the latch the bath actually paid) times
 * a half turn: a self-funded click leaves descriptors untouched,
 * a fully bath-funded record gets the maximal erasing kick.
 * TX_SHIFT scales the local Dirac beat xi2 into J_z on
 * WALL_TX_DIRAC sites. */
static int STRICT_THERMO=0,HEAT_COND=0,DET_ON=0,DET_DEAD=4,
           TX_SHIFT=27;
/* desc_clean carrier table (fwd-hoisted for det_phase's W28 kick
 * coupling — defined here instead of the M3 section below) */
#define WDC_MAX 16
static uint8_t WDC[WDC_MAX][DC_BYTES];
static int64_t WDC_ACC[WDC_MAX];
static int     WDC_SITE[WDC_MAX];
static int     WDC_SP[WDC_MAX];       /* flux rail: which species */
static int64_t WDC_REM[WDC_MAX][3];   /* sub-hop accumulator Q1.20 */
static uint8_t WDC_SWAPPED[WDC_MAX];  /* post-collision latch */
static uint8_t WDC_ARM[WDC_MAX];      /* armed for local swap */
static int     WDC_PREV[WDC_MAX];     /* pre-hop site (link X-ing) */
/* M11 branch-tag interferometry: a carrier split into sibling
 * branches rides two T_0a rails, accrues the Peierls link phase on
 * each arm, and recombines only on physical reunion.  WDC_PATH is
 * the per-branch path-coherence record (which-path marker); kicks
 * on it are funded via WALL_WP while spin kicks on WDC[] collapse
 * the merged Bell record. */
static int8_t  WDC_SIB[WDC_MAX];      /* sibling slot, -1 unbranched */
static int64_t WDC_PHASE[WDC_MAX];    /* Sigma q*A[a] along hops */
static uint8_t WDC_PATH[WDC_MAX][DC_BYTES];
static int64_t WDC_PATH_EV[WDC_MAX];  /* evicted norm^2 from path kicks */
static int64_t WDC_KICK[WDC_MAX];     /* spin-record kicks absorbed */
static uint32_t WDC_AGE[WDC_MAX];     /* ticks since split (merge guard) */
static uint8_t WDC_MERGED[WDC_MAX];   /* one-shot recombination latch */
/* ---- M16 (W37): local Z2 link parity + two-body exchange stats ---- */
static uint8_t *Z2L = NULL;           /* canonical link parity:
                                       * bits 0..2 = outbound +x,+y,+z */
static int8_t   WDC_STAT[WDC_MAX];    /* 0 legacy, +1 boson, -1 fermion */
static uint8_t  WDC_Z2[WDC_MAX];      /* accrued Z2 holonomy parity */
static int32_t  WDC_EX_BUNCH[WDC_MAX];/* published P_bunch (DC_Q14) */
static int32_t  WDC_EX_ANTI[WDC_MAX]; /* published P_anti  (DC_Q14) */
static uint8_t  WDC_EX_DONE[WDC_MAX]; /* one-shot collision latch */
static int8_t   WDC_HOP_A[WDC_MAX];   /* this tick's last hop axis (-1 none) */
static int8_t   WDC_HOP_D[WDC_MAX];   /* this tick's last hop dir */
static uint8_t  WDC_HOP_M[WDC_MAX];   /* bits 0..2 axes hopped this tick,
                                       * bits 3..5 = dir<0 per axis */
static int8_t   WDC_LA_A[WDC_MAX];    /* last committed arrival hop axis */
static int8_t   WDC_LA_D[WDC_MAX];    /* last committed arrival hop dir */
static int      WDC_LA_S[WDC_MAX];    /* last arrival hop origin site */
static int      EXCH_ON = 0;          /* runtime dial (default 0) */
static uint64_t EXCH_EVENTS = 0;      /* completed exchange collisions */
static uint64_t EXCH_Z2_FLIPS = 0;    /* canonical Z2L toggles */
static int     DECOH_CLOCK=0;
static int     DESC_MOBILE=0,DESC_BATH_SH=0;
static int64_t DESC_SWAPS=0,DESC_HOPS=0,DESC_MERGES=0;
static int32_t LAST_VIS_Q14=0,LAST_PORT0_Q14=0,LAST_PORT1_Q14=0;
static void desc_hop_phase(void);
static int64_t DET_QRES=0,DET_QTRIG=0;   /* in W_QUANT units */
static int64_t DET_LATCHED=0,DET_STARVED=0,REFUSED_J=0,
               GRAV_STARVED=0,WRMIN=0;
static int64_t DET_RECOIL[3]={0,0,0};   /* absorbed wave momentum */
static int64_t ENT_COND=0,ENT_GRAV=0,ENT_DET=0,ENT_DESC=0;
static int     INST_N=0;          /* sites with wall & 0x0E */
#define WALL_DET      0x01
#define WALL_CLK_DIRAC 0x02
#define WALL_CLK_EM   0x04
#define WALL_TX_DIRAC 0x08
#define WALL_WP       0x10   /* M11: funded non-absorbing which-path
                              * sensor — kicks WDC_PATH, leaves psi */
/* M8: no powered hop factor — link costs are bilateral products */
#define GRAV_LAP2 25   /* screening length^2 (links^2) of the phi
                        * field: (1 - 25 Lap)phi = G*rho — the well
                        * gets a ~ell=5 link range instead of the
                        * packet's Gaussian profile */
/* per-species lapse coin LUTs: index alpha>>10 (0..1024), entry i =
 * coin of effective angle (i/1024)*mu_sp/2 — exact (CF,SF) at i =
 * 1024 (alpha == SWS), exact (SWS,0) at i = 0 (alpha == 0). */
static int32_t *MCF[2]={NULL,NULL},*MSF[2]={NULL,NULL};
#define ANGRAD 10430  /* PHASE_P/(2*pi) = 10430.378 -> int conv:
                       * Q1.20 sin/Im -> PHASE_P angle units, same
                       * convention as BSIN_LUT (sin ~ angle small) */
/* M3 compact Wilson U(1): sin-B restoring force and 1-cos(B)
 * plaquette energy on the wrapped flux ring. B_sin is EXACTLY odd
 * and H_mag exactly even (H_mag ~ 2*B^2 in the weak-field Maxwell
 * limit); wrap_phase folds any flux to (-P/2,+P/2] so integer-P
 * Dirac strings are invisible to force, energy AND the Peierls LUT. */
static int COMPACT_U1=0;
static int32_t *BSIN_LUT=NULL;             /* B_sin(B) force LUT   */
static int64_t *HMAG_LUT=NULL;             /* 1-cos energy LUT     */
static void build_clut(void){
  free(BSIN_LUT);free(HMAG_LUT);
  BSIN_LUT=malloc(PHASE_P*sizeof(int32_t));
  HMAG_LUT=malloc(PHASE_P*sizeof(int64_t));
  if(!BSIN_LUT||!HMAG_LUT)die("alloc");
  for(int i=0;i<=PHASE_P/2;i++){
    double th=2.0*M_PI*i/PHASE_P;
    BSIN_LUT[i]=(int32_t)lrint((PHASE_P/(2.0*M_PI))*sin(th));
    HMAG_LUT[i]=(int64_t)llrint(4.0*(PHASE_P/(2.0*M_PI))
                              *(PHASE_P/(2.0*M_PI))*(1.0-cos(th)));}
  for(int i=1;i<PHASE_P/2;i++){
    BSIN_LUT[PHASE_P-i]=-BSIN_LUT[i];
    HMAG_LUT[PHASE_P-i]=HMAG_LUT[i];}
  BSIN_LUT[PHASE_P/2]=0;}
static inline int32_t Bsin(int64_t b){
  return BSIN_LUT[(int)(b&(PHASE_P-1))];}
/* v5.1: exp(-x) decay table for the Schwinger tunneling exponent,
 * Q0.32 entries at dx = 1/256 — init-time float (BSIN_LUT
 * precedent), so the tick loop never touches libm. */
static void build_elut(void){
  free(EXP_LUT);
  EXP_LUT=malloc(SCHW_LUT_N*sizeof(uint32_t));
  if(!EXP_LUT)die("alloc");
  for(int i=0;i<SCHW_LUT_N;i++){
    double v=exp(-i/256.0)*4294967296.0;
    EXP_LUT[i]=v>=4294967295.0?0xFFFFFFFFu:(uint32_t)llrint(v);}}
static inline int64_t Hmag(int64_t b){
  return HMAG_LUT[(int)(b&(PHASE_P-1))];}
static inline int64_t wrapph(int64_t b){
  int64_t r=b&(PHASE_P-1);if(r>PHASE_P/2)r-=PHASE_P;return r;}
static int64_t WWORK=0;                 // J.E work diagnostic
static int64_t jquant(void){return 1LL<<QSHIFT;}
static int64_t WHEAT;                   // wave heat partition (psi^2 units)
static int64_t MINDE,MINTS;
static int AXC_FORCED=-1;               // cert override: single-axis shift
static int TICKPAR=0;                   // odd-tick shift reversal
static uint64_t TICK=0;

static int32_t cl32(int64_t v){return v<WLO?WLO:v>WHI?WHI:(int32_t)v;}
static int32_t p2(int64_t v){return cl32(v/(2*SWS));}   // trunc /2S
static int32_t p1(int64_t v){return cl32(v/SWS);}       // trunc /S

static void coin_coeff(double mu,int32_t*cf,int32_t*sf){
  *cf=(int32_t)lrint(cos(mu*0.5)*SWS);*sf=(int32_t)lrint(sin(mu*0.5)*SWS);
  while((int64_t)*cf**cf+(int64_t)*sf**sf>(int64_t)SWS*SWS){
    if(labs(*cf)>=labs(*sf))*cf-=(*cf>0?1:-1);else *sf-=(*sf>0?1:-1);}}
static void build_coin_lut(int sp,double mu){
  if(!MCF[sp]){
    MCF[sp]=malloc(1025*sizeof(int32_t));
    MSF[sp]=malloc(1025*sizeof(int32_t));
    if(!MCF[sp]||!MSF[sp])die("alloc");}
  for(int i=0;i<=1024;i++)
    coin_coeff(mu*i/1024.0,&MCF[sp][i],&MSF[sp][i]);}
void weyl_setmu(double mu){coin_coeff(mu,&CF,&SF);build_coin_lut(0,mu);
  MU_Q20[0]=(int64_t)llrint(mu*SWS);}
void weyl_setmu_s(int sp,double mu){
  if(sp==0){weyl_setmu(mu);return;}
  coin_coeff(mu,&CF1,&SF1);build_coin_lut(1,mu);
  MU_Q20[1]=(int64_t)llrint(mu*SWS);}

/* M6: deflate-guarded half-angle pair for the lapse spin rotation.
 * theta = acos(c_hop/SWS); (alphaC,alphaS) = (cos,sin)(theta/2)*SWS
 * with alphaC^2+alphaS^2 <= SWS^2 guaranteed.  Exact {SWS,0} at
 * alpha == SWS; at c_hop == 0 the raw pair is
 * {lrint(SWS/sqrt(2)), lrint(SWS/sqrt(2))} then deflated.
 * M8: c_hop is the BILATERAL per-site hop cost — the mean of the
 * site's 6 link consents alpha*alpha_n/SWS = alpha*(mean nbr)/SWS,
 * which is alpha^2/SWS at uniform lapse (no p dial).  Because the
 * coin depends on neighbor lapses, alpha_commit refreshes the 6
 * neighbors' coefficients too. */
static void alpha_coeffs(int s,int32_t a,int32_t*cc,int32_t*ss){
  int x=s%NX,y=(s/NX)%NY,z=s/(NX*NY);
  int64_t na=grid[IDX((x+1)&NXM,y,z)].alpha
          +grid[IDX((x+NX-1)&NXM,y,z)].alpha
          +grid[IDX(x,(y+1)&NYM,z)].alpha
          +grid[IDX(x,(y+NY-1)&NYM,z)].alpha
          +grid[IDX(x,y,(z+1)&NZM)].alpha
          +grid[IDX(x,y,(z+NZ-1)&NZM)].alpha;
  /* M8.1: the flat shortcut may only skip the coin when BOTH
   * ends are flat — an alpha==SWS site bordering a well must
   * still throttle by the neighbor's consent (two-ended
   * locality at the boundary), or the handshake is one-sided. */
  if(a>=SWS&&na>=6LL*SWS){*cc=SWS;*ss=0;return;}
  double ch=(double)a*((double)na/6.0)/SWS;
  double th=acos(ch/(double)SWS)*0.5;
  int32_t c=(int32_t)lrint(cos(th)*SWS),
          sn=(int32_t)lrint(sin(th)*SWS);
  while((int64_t)c*c+(int64_t)sn*sn>(int64_t)SWS*SWS){
    if(labs(c)>=labs(sn))c-=(c>0?1:-1);else sn-=(sn>0?1:-1);}
  *cc=c;*ss=sn;}
static void alpha_refresh(int s){
  alpha_coeffs(s,grid[s].alpha,&grid[s].alphaC,&grid[s].alphaS);}
static void alpha_commit(int s,int a){
  grid[s].alpha=a;
  int x=s%NX,y=(s/NX)%NY,z=s/(NX*NY);
  alpha_refresh(s);
  alpha_refresh(IDX((x+1)&NXM,y,z));
  alpha_refresh(IDX((x+NX-1)&NXM,y,z));
  alpha_refresh(IDX(x,(y+1)&NYM,z));
  alpha_refresh(IDX(x,(y+NY-1)&NYM,z));
  alpha_refresh(IDX(x,y,(z+1)&NZM));
  alpha_refresh(IDX(x,y,(z+NZ-1)&NZM));}
static void mark_chunk(int x,int y,int z);   /* fwd: defined below */
void weyl_alpha_set(int x,int y,int z,int a_q20){
  if(a_q20<0)a_q20=0;
  if(a_q20>SWS)a_q20=SWS;
  int X=x&NXM,Y=y&NYM,Z=z&NZM;
  alpha_commit(IDX(X,Y,Z),a_q20);
  mark_chunk(X,Y,Z);}
int weyl_alpha_get(int x,int y,int z){
  return grid[IDX(x&NXM,y&NYM,z&NZM)].alpha;}
void weyl_lapse_on(int on){LAPSE_ON=on?1:0;}
void weyl_grav_couple(double G_grav,double damp){
  G_GRAV=(int64_t)llrint(G_grav*SWS);
  DAMP_G=(int64_t)llrint(damp*SWS);}
void weyl_phivel_set(int x,int y,int z,int v){
  int X=x&NXM,Y=y&NYM,Z=z&NZM;
  grid[IDX(X,Y,Z)].phiVel=v;mark_chunk(X,Y,Z);}
/* M9 API: gravitomagnetic link bias (Q1.20, |b| <= SWS/8).
 * weyl_beta_set is RAW like weyl_ae_set — certs take the invariant
 * baseline post-seed.  Writing any nonzero beta raises BETA_LIVE
 * so the EM/Dirac drag passes engage; a zero write stays silent. */
void weyl_beta_couple(double G_beta,double damp_b){
  G_BETA=(int64_t)llrint(G_beta*SWS);
  DAMP_B=(int64_t)llrint(damp_b*SWS);}
void weyl_beta_set(int x,int y,int z,int a,int b_q20){
  if(a<0||a>2)return;
  if(b_q20>BETA_MAX)b_q20=BETA_MAX;
  if(b_q20<-BETA_MAX)b_q20=-BETA_MAX;
  int X=x&NXM,Y=y&NYM,Z=z&NZM;
  grid[IDX(X,Y,Z)].beta[a]=b_q20;
  if(b_q20)BETA_LIVE=1;
  mark_chunk(X,Y,Z);}
int weyl_beta_get(int x,int y,int z,int a){
  if(a<0||a>2)return 0;
  return grid[IDX(x&NXM,y&NYM,z&NZM)].beta[a];}
/* ---------- M7 dials & instrument readouts ------------------- */
void weyl_strict_thermo(int on){STRICT_THERMO=on?1:0;}
void weyl_heat_cond(int sh){
  HEAT_COND=sh<=0?0:sh<3?3:sh>8?8:sh;}
void weyl_det_cfg(int64_t q_res,int64_t q_trig,int dead){
  DET_QRES=q_res<0?0:q_res;DET_QTRIG=q_trig<0?0:q_trig;
  DET_DEAD=dead<0?0:dead>65535?65535:dead;
  DET_ON=1;}
/* resonant-channel mask: the click latch absorbs only the
 * masked spinor components of each species' 8-comp field — a
 * real detector couples to a specific polarization channel
 * (a projector, not a band), and comp-selective absorption is
 * what lets an embedded cell read an interference pattern
 * whose fringe lives in the re/im comp split (W26).
 * m<0 restores the full 0xFF channel. */
/* M8: det_mask deleted — an embedded detector only ever sees the
 * local |psi|^2 energy at its own site.  Interference readout
 * uses a real spatial-recombination port geometry (W26b). */
void weyl_tx_shift(int sh){TX_SHIFT=sh<20?20:sh>36?36:sh;}
int weyl_det_clicks(int x,int y,int z){
  return (int)grid[IDX(x&NXM,y&NYM,z&NZM)].detClicks;}
int weyl_det_first_tick(int x,int y,int z){
  return (int)grid[IDX(x&NXM,y&NYM,z&NZM)].detFirstTick;}
int weyl_clk_beats(int x,int y,int z){
  return (int)grid[IDX(x&NXM,y&NYM,z&NZM)].clkBeats;}
int64_t weyl_det_latched(void){return DET_LATCHED;}
int64_t weyl_det_starved(void){return DET_STARVED;}
int64_t weyl_det_recoil(int a){return a>=0&&a<3?DET_RECOIL[a]:0;}
/* total gauge-invariant link momentum of species sp along axis a
 * (Q1.20): sum_s Im(psi^dag e^{-iqA} psi+) — same observable the
 * probe measures, exposed for certs and the parity seal. */
static inline int64_t curlA(int x,int y,int z,int a); /* fwd: M9 B */
static int64_t peierls_link_mom(int sp,int s,int a);  /* fwd: M13  */
static int64_t peierls_link_mom_raw(int sp,int s,int a);
int64_t weyl_pmat(int sp,int a){
  if(sp<0||sp>1||a<0||a>2)return 0;
  /* exact sum: quotient/remainder accumulation so the per-link
   * ss64(p,20) trunc can't zero a sub-quantum signal before the
   * lattice sum (v5.2.1 — W33d's 1433 spread pairs read +1/-1). */
  int64_t sum=0,rem=0;
  for(int s=0;s<NSITES;s++){
    int64_t raw=peierls_link_mom_raw(sp,s,a);
    int64_t q=ss64(raw,20);
    sum+=q;rem+=raw-q*(int64_t)SWS;}
  return sum+ss64(rem,20);}
/* cell-centered Yee Poynting sum along axis a (raw E*B units) —
 * mean of 4 parallel E edges / 2 opposite B faces per cube. */
double weyl_pem(int a){
  if(a<0||a>2)return 0;
  int b=(a+1)%3,c=(a+2)%3;
  double p=0;
  for(int z=0;z<NZ;z++)for(int y=0;y<NY;y++)for(int x=0;x<NX;x++){
    int xp=(x+1)&NXM,yp=(y+1)&NYM,zp=(z+1)&NZM;
    double ec_[3];
    ec_[0]=(grid[IDX(x ,y ,z )].E[0]+grid[IDX(x ,yp,z )].E[0]
           +grid[IDX(x ,y ,zp)].E[0]+grid[IDX(x ,yp,zp)].E[0])/4.0;
    ec_[1]=(grid[IDX(x ,y ,z )].E[1]+grid[IDX(xp,y ,z )].E[1]
           +grid[IDX(x ,y ,zp)].E[1]+grid[IDX(xp,y ,zp)].E[1])/4.0;
    ec_[2]=(grid[IDX(x ,y ,z )].E[2]+grid[IDX(xp,y ,z )].E[2]
           +grid[IDX(x ,yp,z )].E[2]+grid[IDX(xp,yp,z )].E[2])/4.0;
    double bc_[3];
    bc_[0]=(curlA(x,y,z,0)+curlA(xp,y,z,0))/2.0;
    bc_[1]=(curlA(x,y,z,1)+curlA(x,yp,z,1))/2.0;
    bc_[2]=(curlA(x,y,z,2)+curlA(x,y,zp,2))/2.0;
    p+=ec_[b]*bc_[c]-ec_[c]*bc_[b];}
  return p;}
int64_t weyl_refused_j(void){return REFUSED_J;}
int64_t weyl_grav_starved(void){return GRAV_STARVED;}
/* v5.1 Schwinger channel: on/off + base rate (Q1.20 fraction of
 * the threshold rate), then the funded/blocked event counters. */
void weyl_schwinger(int on,double rate){
  SCHW_ON=on?1:0;
  if(rate>0)SCHW_RATE=(int64_t)llrint(rate*SWS);}
int64_t weyl_schw_pairs(void){return SCHW_PAIRS;}
int64_t weyl_schw_starved(void){return SCHW_STARVED;}
void weyl_therm_on(int on){THERM_ON=on?1:0;}
int64_t weyl_therm_acc(void){return THERM_ACC;}
int64_t weyl_therm_rej(void){return THERM_REJ;}
double weyl_demon_mean(void){
  int64_t u=0;
  for(int s=0;s<NSITES;s++)
    u+=(int64_t)grid[s].heat*W_QUANT+grid[s].waveRem;
  return (double)u/(double)NSITES;}
int64_t weyl_waverem_get(int s){
  return s<0||s>=NSITES?0:grid[s].waveRem;}
void weyl_annih(int on,double rate){
  ANNIH_ON=on?1:0;
  if(rate>0){if(rate>1.0)rate=1.0;
             ANNIH_RATE=(int64_t)llrint(rate*SWS);}}
int64_t weyl_annih_events(void){return ANNIH_EVENTS;}
int64_t weyl_annih_blocked(void){return ANNIH_BLOCKED;}
int64_t weyl_annih_em(void){return ANNIH_EM_TOTAL;}
/* lowest waveRem reached anywhere (solvency floor — under strict
 * solvency the grav gate should keep this at 0; a negative floor
 * is residual neighbor-drift overdraw, measured not hidden) */
int64_t weyl_wave_remmin(void){return WRMIN;}
/* entropy channels: 0 WHEAT (wave loss), 1 conduction, 2 grav
 * damping, 3 detector latch, 4 descriptor kicks, 5 total — every
 * channel >= 0 by construction (second law as a tick invariant). */
int64_t weyl_entropy_get(int which){
  switch(which){
    case 0:return WHEAT;
    case 1:return ENT_COND;
    case 2:return ENT_GRAV;
    case 3:return ENT_DET;
    case 4:return ENT_DESC;
    case 5:return WHEAT+ENT_COND+ENT_GRAV+ENT_DET+ENT_DESC;
    default:return -1;}}

static void build_lut(void){
  LUT_C=malloc(PHASE_P*sizeof(int32_t));
  LUT_S=malloc(PHASE_P*sizeof(int32_t));
  for(int i=0;i<PHASE_P;i++){
    double th=2.0*M_PI*i/PHASE_P;
    int32_t c=(int32_t)lrint(cos(th)*SWS),s=(int32_t)lrint(sin(th)*SWS);
    while((int64_t)c*c+(int64_t)s*s>(int64_t)SWS*SWS){
      if(labs(c)>=labs(s))c-=(c>0?1:-1);else s-=(s>0?1:-1);}
    LUT_C[i]=c;LUT_S[i]=s;}}

static int64_t wave_E(void){
  int64_t e=0;
  for(int i=0;i<NSITES;i++)for(int u=0;u<8;u++){
    int64_t v=grid[i].psi[u];e+=v*v;
    v=grid[i].psi1[u];e+=v*v;}
  return e;}

// ---------- chunk vacuum-skip (moore26 port) ----------
#define CHUNK 8
static int CW,CH,CD,nChunks;
static uint8_t *chunkLive,*chunkProc;
static int *procList,nProc;
static int CHUNK_ON=1;

static void build_proc(void){
  memset(chunkProc,0,nChunks);
  nProc=0;
  if(!CHUNK_ON){
    for(int ci=0;ci<nChunks;ci++){chunkProc[ci]=1;procList[nProc++]=ci;}
    return;}
  for(int cz=0;cz<CD;cz++)for(int cy=0;cy<CH;cy++)for(int cx=0;cx<CW;cx++){
    int ci=cz*CW*CH+cy*CW+cx;
    if(!chunkLive[ci])continue;
    for(int dz=-1;dz<=1;dz++)for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++){
      int nj=((cz+dz+CD)%CD)*CW*CH+((cy+dy+CH)%CH)*CW+((cx+dx+CW)%CW);
      if(!chunkProc[nj]){chunkProc[nj]=1;procList[nProc++]=nj;}}}}

static int node_live(int s){
  const NodeState*n=&grid[s];
  /* M16: a painted Z2 vison link / live fermion parity wake is never
   * wiped by rescan_live (phantom-resurrection seal). */
  if(EXCH_ON&&Z2L[s])return 1;
  if(n->alpha!=SWS||n->alphaS||n->phiVel)
    return 1;   /* M6/M8.1: non-flat lapse (or a flat site whose
     * coin was bent by a neighboring well — alphaS marks it) */
  for(int a=0;a<3;a++)if(n->beta[a]||n->betaVel[a])return 1; /* M9 */
  /* M7: recorded measurements + live clock transmitters are never
   * phantom-erased (detClicks/detDead/clkBeats are latched data) */
  if(n->detClicks||n->detDead||n->clkBeats)return 1;
  if(n->wall&0x08)return 1;
  if(n->mass||n->heat||n->rhoDamp[0]||n->rhoDamp[1]||n->rhoRem0||n->rhoExt)
    return 1;
  /* M15: with the thermal bath on, a sub-quantum waveRem bank is
   * real demon liquidity — folding it into WREMHOLD on chunk death
   * would desync the purse across CHUNK_ON modes on wake-up. */
  if(THERM_ON&&n->waveRem)return 1;
  for(int u=0;u<8;u++)if(n->psi[u]||n->psi1[u])return 1;
  for(int a=0;a<3;a++)if(n->A[a]||n->E[a]||n->J[a]||n->jRem[a])return 1;
  for(int a=0;a<3;a++)
    if(n->W[a][0]!=SWS||n->W[a][1]||n->W[a][2]||n->W[a][3])return 1;
  if(n->H[0]!=SWS||n->H[1]||n->H[2]||n->H[3])return 1;
  for(int a=0;a<3;a++)
    if(n->EW[a][0]||n->EW[a][1]||n->EW[a][2])return 1;
  if(n->PiH[0]||n->PiH[1]||n->PiH[2]||n->PiH[3])return 1;
  return 0;}

/* phantom-resurrection seal: zero dynamics in dead chunks before
 * they can ghost-materialize; waveRem folds into WREMHOLD so the
 * sub-quantum bank survives; wall is static config — preserved. */
static int64_t WREMHOLD=0;
static void rescan_live(void){
  if(!CHUNK_ON)return;
  memset(chunkLive,0,nChunks);
  for(int pi_=0;pi_<nProc;pi_++){
    int ci=procList[pi_];
    int cz=ci/(CW*CH),cy=(ci%(CW*CH))/CW,cx=ci%CW;
    int live_=0;
    for(int z=cz*CHUNK;z<cz*CHUNK+CHUNK&&z<NZ&&!live_;z++)
    for(int y=cy*CHUNK;y<cy*CHUNK+CHUNK&&y<NY&&!live_;y++)
    for(int x=cx*CHUNK;x<cx*CHUNK+CHUNK&&x<NX;x++){
      if(node_live(IDX(x,y,z))){live_=1;break;}}
    if(live_){chunkLive[ci]=1;continue;}
    for(int z=cz*CHUNK;z<cz*CHUNK+CHUNK&&z<NZ;z++)
    for(int y=cy*CHUNK;y<cy*CHUNK+CHUNK&&y<NY;y++)
    for(int x=cx*CHUNK;x<cx*CHUNK+CHUNK&&x<NX;x++){
      NodeState*n=&grid[IDX(x,y,z)];
      WREMHOLD+=n->waveRem;
      memset(n->psi,0,sizeof n->psi);
      memset(n->psi1,0,sizeof n->psi1);
      memset(n->A,0,sizeof n->A);
      memset(n->E,0,sizeof n->E);
      memset(n->J,0,sizeof n->J);
      memset(n->jRem,0,sizeof n->jRem);
      n->rhoDamp[0]=n->rhoDamp[1]=0;n->rhoRem0=0;n->rhoExt=0;
      for(int a=0;a<3;a++){n->W[a][0]=SWS;n->W[a][1]=n->W[a][2]=
        n->W[a][3]=0;}
      n->H[0]=SWS;n->H[1]=n->H[2]=n->H[3]=0;
      memset(n->EW,0,sizeof n->EW);memset(n->PiH,0,sizeof n->PiH);
      n->alpha=SWS;n->alphaC=SWS;n->alphaS=0;n->phiVel=0;
      memset(n->beta,0,sizeof n->beta);
      memset(n->betaVel,0,sizeof n->betaVel);
      n->detClicks=0;n->detFirstTick=0;n->detDead=0;
      n->clkBeats=0;n->clkPrev=0;n->txPrev=0;
      n->waveRem=0;n->mass=0;n->heat=0;n->localTime=0;}}}

static void mark_chunk(int x,int y,int z){
  int ci=(z/CHUNK)*CW*CH+(y/CHUNK)*CW+(x/CHUNK);
  if(ci>=0&&ci<nChunks)chunkLive[ci]=1;}

/* site loop over the process list (live chunks + 1-chunk halo);
 * full grid when CHUNK_ON=0 — that is the W0 A/B arm. */
#define PROC_SITES \
  for(int _pi=0;_pi<nProc;_pi++){int _ci=procList[_pi];\
    int _cz=_ci/(CW*CH),_cy=(_ci%(CW*CH))/CW,_cx=_ci%CW;\
    int _z0=_cz*CHUNK,_z1=_z0+CHUNK<NZ?_z0+CHUNK:NZ;\
    int _y0=_cy*CHUNK,_y1=_y0+CHUNK<NY?_y0+CHUNK:NY;\
    int _x0=_cx*CHUNK,_x1=_x0+CHUNK<NX?_x0+CHUNK:NX;\
    for(int z=_z0;z<_z1;z++)for(int y=_y0;y<_y1;y++)\
    for(int x=_x0;x<_x1;x++){int s=IDX(x,y,z);
#define PROC_END }}

static int64_t wave_E_proc(void){
  int64_t e=0;
  PROC_SITES
    for(int u=0;u<8;u++){int64_t v=grid[s].psi[u];e+=v*v;
                          v=grid[s].psi1[u];e+=v*v;}
  PROC_END
  return e;}

#define PSIP(sp_,si) ((sp_)?grid[si].psi1:grid[si].psi)
// mass coin: 2x2 in (L,R) per spin component, trunc-to-0, clamped.
// Books the doubled-norm loss into rhoDamp[sp] per site (M2 charge
// bookkeeping: >= 0 locally, sum == 2*WHEAT_sp identically).
static void wave_coin_f(int sp){
  const int32_t cf_=sp?CF1:CF,sf_=sp?SF1:SF;
  PROC_SITES
    /* M6 coin_lapse: local effective mass angle alpha*mu_sp/2 from
     * the 1025-entry LUT (exact (CF,SF) at alpha == SWS — bit-
     * identical to the flat coin wherever the field is flat). */
    int32_t c2=cf_,s2=sf_;
    if(LAPSE_ON){int i=grid[s].alpha>>10;
                 c2=MCF[sp][i];s2=MSF[sp][i];}
    int32_t*p=PSIP(sp,s);
    int64_t eb=0,ea=0;
    for(int u=0;u<8;u++){int64_t v=p[u];eb+=v*v;}
    for(int t=0;t<4;t+=2){
      int64_t lr=p[t],li=p[t+1],rr=p[4+t],ri=p[4+t+1];
      p[t]  =p1(c2*lr+s2*ri);
      p[t+1]=p1(c2*li-s2*rr);
      p[4+t]=p1(c2*rr+s2*li);
      p[4+t+1]=p1(c2*ri-s2*lr);}
    for(int u=0;u<8;u++){int64_t v=p[u];ea+=v*v;}
    grid[s].rhoDamp[sp]+=2*(eb-ea);
  PROC_END}

// face-hop shift along axis a with Peierls U(1) link factors.
// Canonical link store: amplitude arriving from s-e_a crossed
// {s-e_a,s} -> A[a] at mi (forward, U); from s+e_a crossed {s,s+e_a}
// -> A[a] at s (backward, U*).  U commutes through P_{+-a}:
// contractivity holds on any (A,E) field.
//   M2 exact continuity (doubled-norm units 2|psi|^2):
//     per destination s: rhoDamp[sp] += |p|^2+|q|^2 - 2*|psi'(s)|^2
//     per outbound link:  jRem[s][a] += qsign*(|p_{s+e}|^2-|q_s|^2)
//   — zero cross-terms (parallelogram identity on up/uq), integer-
//   exact through U-deflate + trunc-to-0, per-shift-per-axis.
static void wave_shift_f(int a,int sp){
  int32_t*scratch=sp?PSI2B:PSI2;
  const int64_t q=QSIGN[sp];
  const int8_t*e=EDGES6[2*a];
  PROC_SITES
    int mx=(x-e[0]+NX)&NXM,my=(y-e[1]+NY)&NYM,mz=(z-e[2]+NZ)&NZM;
    int px=(x+e[0]+NX)&NXM,py=(y+e[1]+NY)&NYM,pz=(z+e[2]+NZ)&NZM;
    int mi=IDX(mx,my,mz),ni=IDX(px,py,pz);
    int64_t am=q>=0?grid[mi].A[a]:-grid[mi].A[a];
    int64_t ap=q>=0?grid[s ].A[a]:-grid[s ].A[a];
    int64_t cm=SWS,sm=0,cp=SWS,sp_=0;
    if(q){
      cm=LUT_C[(int)((uint64_t)ss64(am,EMCS)&(PHASE_P-1))];
      sm=LUT_S[(int)((uint64_t)ss64(am,EMCS)&(PHASE_P-1))];
      cp=LUT_C[(int)((uint64_t)ss64(ap,EMCS)&(PHASE_P-1))];
      sp_=LUT_S[(int)((uint64_t)ss64(ap,EMCS)&(PHASE_P-1))];}
    const int32_t*um=PSIP(sp,mi),*wp=PSIP(sp,ni);
    int32_t*o=scratch+8*s;
    int64_t fp=0,fq=0;
    for(int blk=0;blk<2;blk++){
      int b4=blk*4;
      int64_t u0r=um[b4],u0i=um[b4+1],u1r=um[b4+2],u1i=um[b4+3];
      int64_t w0r=wp[b4],w0i=wp[b4+1],w1r=wp[b4+2],w1i=wp[b4+3];
      if(a==2){
        // sigma_z: pure select — /S only, no /2 halving.
        // L fwd = u0, R fwd = u1; L bwd = w1, R bwd = w0.
        fp+=blk?2*(u1r*u1r+u1i*u1i):2*(u0r*u0r+u0i*u0i);
        fq+=blk?2*(w0r*w0r+w0i*w0i):2*(w1r*w1r+w1i*w1i);
        if(blk==0){           // o0 = U.u0 (mi), o1 = U*.w1 (pi)
          o[b4]  =p1(cm*u0r-sm*u0i);o[b4+1]=p1(cm*u0i+sm*u0r);
          o[b4+2]=p1(cp*w1r+sp_*w1i);o[b4+3]=p1(cp*w1i-sp_*w1r);}
        else{                 // o0 = U*.w0 (pi), o1 = U.u1 (mi)
          o[b4]  =p1(cp*w0r+sp_*w0i);o[b4+1]=p1(cp*w0i-sp_*w0r);
          o[b4+2]=p1(cm*u1r-sm*u1i);o[b4+3]=p1(cm*u1i+sm*u1r);}
        continue;}
      int64_t pr,pj,qr,qj;    // p = forward (mi) combo, q = back (pi)
      int rot=0;
      if(a==0){
        if(blk==0){pr=u0r+u1r;pj=u0i+u1i; qr=w0r-w1r;qj=w0i-w1i;}
        else{pr=u0r-u1r;pj=u0i-u1i; qr=w0r+w1r;qj=w0i+w1i;}
      }else{
        if(blk==0){pr=u0r+u1i;pj=u0i-u1r; qr=w0r-w1i;qj=w0i+w1r;rot=1;}
        else{pr=u0r-u1i;pj=u0i+u1r; qr=w0r+w1i;qj=w0i-w1r;rot=1;}}
      fp+=pr*pr+pj*pj;fq+=qr*qr+qj*qj;
      /* o0 = U.p + U*.q ;  o1 = sUp*U.p + sUq*U*.q (i*() if rot),
       * sUp = blk?-1:1, sUq = blk?1:-1 — numerator trunc /2S */
      int64_t upr=cm*pr-sm*pj,upi=cm*pj+sm*pr;
      int64_t uqr=cp*qr+sp_*qj,uqi=cp*qj-sp_*qr;
      int64_t sUp=blk?-1:1,sUq=blk?1:-1;
      o[b4]  =p2(upr+uqr);o[b4+1]=p2(upi+uqi);
      int64_t n1r=sUp*upr+sUq*uqr,n1i=sUp*upi+sUq*uqi;
      if(rot){int64_t t=n1r;n1r=-n1i;n1i=t;}
      o[b4+2]=p2(n1r);o[b4+3]=p2(n1i);}
    /* exact continuity bookkeeping at destination s:
     * arrivals = |p|^2+|q|^2 (undamped, doubled-psi^2 units) */
    int64_t st=0;for(int u=0;u<8;u++){int64_t v=o[u];st+=v*v;}
    grid[s].rhoDamp[sp]+=fp+fq-2*st;
    /* M9: charge-blind energy-momentum flux for beta's source.
     * fp is the doubled-norm flux that crossed link (mi,s) in the
     * +a direction, fq the flux crossing (s,ni) in -a — deposit
     * on the OUTBOUND +a link of each site (beta's residence).
     * sshift64(f,21) puts doubled-norm 2|psi|^2 into the same
     * Q1.20 units as rho_e_site, so |T_0a| <= rho_E.  NO QSIGN:
     * antimatter momentum drags identically (gravitomagnetism is
     * C-even). */
    if(G_BETA||DESC_MOBILE){
      int64_t ta=(int64_t)T0A[sp*NSITES+mi][a]+sshift64(fp,21);
      T0A[sp*NSITES+mi][a]=(int32_t)
        (ta>INT32_MAX?INT32_MAX:ta<INT32_MIN?INT32_MIN:ta);
      ta=(int64_t)T0A[sp*NSITES+s][a]-sshift64(fq,21);
      T0A[sp*NSITES+s][a]=(int32_t)
        (ta>INT32_MAX?INT32_MAX:ta<INT32_MIN?INT32_MIN:ta);}
    if(q){
      /* link flux J_raw(s->s+e_a) = 2F+(s) - 2F-(s+e_a):
       * the -2F-(s+e_a) half is |q|^2 measured here at s (built
       * from psi at ni); the +2F+(s) half is deposited when
       * site s+e_a processes its own p-input (its mi = s).
       * Per-site accumulation: jRem[mi] += q*|p|^2,
       * jRem[s] -= q*|q|^2. */
      grid[mi].jRem[a]+=q*fp;
      grid[s ].jRem[a]-=q*fq;}
  PROC_END
  PROC_SITES memcpy(PSIP(sp,s),scratch+8*s,32); PROC_END
}

// ---------- M4: chiral SU(2)_L flavor doublet ----------
/* Link variables W[3][4] are unit quaternions q = (q0,q1,q2,q3) in
 * Q1.20 standing for the 2x2 SU(2) matrix
 *   W(q) = [[q0 + i q3, q2 + i q1], [-q2 + i q1, q0 - i q3]] / S
 * — (S,0,0,0)=I, (0,S,0,0)=i*tau_1, (0,0,S,0)=i*tau_2,
 * (0,0,0,S)=i*tau_3; Hermitian conjugate q* = (q0,-q1,-q2,-q3).
 * W acts strictly on the (psi_L, psi1_L) flavor doublet, identically
 * across both spatial spin indices, so it commutes through the
 * chiral projectors P_{+-a} bit-for-bit: contractivity (mints == 0)
 * is unconditional on ANY (W,A) configuration.  The Q8 subgroup
 * {+-1,+-i,+-j,+-k} (entries {+-S,0,0,0}) multiplies with zero
 * truncation error — the non-Abelian twin of W1's quarter-turn
 * bit-exact gauge invariance. */
static void q_deflate(int32_t q[4]){
  /* bulk-step the largest-magnitude component(s) toward zero — same
   * bound and direction as the original 1-LSB loop, but O(1)
   * iterations even when |q| overshoots by ~WHI (M5 free-amplitude
   * Higgs feeds non-unit inputs).  Tied maxima all decrement
   * together — REQUIRED for Q8 covariance: a component permutation
   * (gauge transform) would otherwise resolve the tie-break to a
   * different physical component and break bit-exact invariance. */
  for(;;){
    int64_t s2=(int64_t)q[0]*q[0]+(int64_t)q[1]*q[1]
              +(int64_t)q[2]*q[2]+(int64_t)q[3]*q[3];
    if(s2<=(int64_t)SWS*SWS)return;
    int64_t qa=0;
    for(int j=0;j<4;j++){int64_t a=labs(q[j]);if(a>qa)qa=a;}
    int m=0;for(int j=0;j<4;j++)if(labs(q[j])==qa)m++;
    int64_t step=(s2-(int64_t)SWS*SWS)/(2*qa*m);
    if(step<1)step=1;
    if(step>qa)step=qa;
    for(int j=0;j<4;j++)if(labs(q[j])==qa)
      q[j]-=(q[j]>0?(int32_t)step:-(int32_t)step);}}
/* Hamilton product o = a*b with single trunc-to-0 /S, deflate-
 * guarded.  Exact on Q8 x anything (every component is a signed
 * permutation of a single term). */
static void qmul(const int32_t a[4],const int32_t b[4],int32_t o[4]){
  o[0]=p1((int64_t)a[0]*b[0]-(int64_t)a[1]*b[1]
         -(int64_t)a[2]*b[2]-(int64_t)a[3]*b[3]);
  o[1]=p1((int64_t)a[0]*b[1]+(int64_t)a[1]*b[0]
         +(int64_t)a[2]*b[3]-(int64_t)a[3]*b[2]);
  o[2]=p1((int64_t)a[0]*b[2]-(int64_t)a[1]*b[3]
         +(int64_t)a[2]*b[0]+(int64_t)a[3]*b[1]);
  o[3]=p1((int64_t)a[0]*b[3]+(int64_t)a[1]*b[2]
         -(int64_t)a[2]*b[1]+(int64_t)a[3]*b[0]);
  q_deflate(o);}
/* RAW Hamilton product — identical arithmetic to qmul but WITHOUT
 * q_deflate (M5.1): for products involving non-unit operands (H,
 * PiH, EW) whose norm is physical state rather than a gauge phase.
 * Deflating a non-unit quaternion injects a spurious normalization
 * force into the YM+Higgs sector; unit link products (W.W, the
 * exp(EW).W Faraday step, G transforms on links) keep qmul so
 * stored links stay deflate-guarded. */
static void qmul_raw(const int32_t a[4],const int32_t b[4],int32_t o[4]){
  o[0]=p1((int64_t)a[0]*b[0]-(int64_t)a[1]*b[1]
         -(int64_t)a[2]*b[2]-(int64_t)a[3]*b[3]);
  o[1]=p1((int64_t)a[0]*b[1]+(int64_t)a[1]*b[0]
         +(int64_t)a[2]*b[3]-(int64_t)a[3]*b[2]);
  o[2]=p1((int64_t)a[0]*b[2]-(int64_t)a[1]*b[3]
         +(int64_t)a[2]*b[0]+(int64_t)a[3]*b[1]);
  o[3]=p1((int64_t)a[0]*b[3]+(int64_t)a[1]*b[2]
         -(int64_t)a[2]*b[1]+(int64_t)a[3]*b[0]);}
/* W(q) . v on a complex flavor 2-vector v = (v0, v1):
 *   out0 = alpha*v0 + beta*v1,  out1 = -beta* . v0 + alpha* . v1
 * with alpha = q0 + i q3, beta = q2 + i q1.  int64 products, single
 * p1 trunc per component (exact on Q8/identity links). */
static inline void su2_mv(const int32_t w[4],
    int64_t v0r,int64_t v0i,int64_t v1r,int64_t v1i,
    int32_t*o0r,int32_t*o0i,int32_t*o1r,int32_t*o1i){
  int64_t ar=w[0],ai=w[3],br=w[2],bi=w[1];
  *o0r=p1(ar*v0r-ai*v0i+br*v1r-bi*v1i);
  *o0i=p1(ar*v0i+ai*v0r+br*v1i+bi*v1r);
  *o1r=p1(-br*v0r-bi*v0i+ar*v1r+ai*v1i);
  *o1i=p1(-br*v0i+bi*v0r+ar*v1i-ai*v1r);}
/* UNSCALED variant (Q2.40 numerator out, no /S) for wave_shift_su2:
 * the shift's p2 combine performs the single division — matching
 * wave_shift_f's upr/uqr -> p2 structure exactly.  Division INSIDE
 * the W multiply would double-truncate the sum to zero. */
static inline void su2_mv64(const int32_t w[4],
    int64_t v0r,int64_t v0i,int64_t v1r,int64_t v1i,
    int64_t*o0r,int64_t*o0i,int64_t*o1r,int64_t*o1i){
  int64_t ar=w[0],ai=w[3],br=w[2],bi=w[1];
  *o0r=ar*v0r-ai*v0i+br*v1r-bi*v1i;
  *o0i=ar*v0i+ai*v0r+br*v1i+bi*v1r;
  *o1r=-br*v0r-bi*v0i+ar*v1r+ai*v1i;
  *o1i=-br*v0i+bi*v0r+ar*v1i-ai*v1r;}

static uint32_t isqrt64(uint64_t v);   /* defined with the M2 bank */
/* ---------- M5 helpers: plaquettes, staples, Lie exponential ---- */
/* Forward plaquette holonomy in plane (d1,d2) cornered at s:
 *   P = W_{s,d1} . W_{s+d1,d2} . W_{s+d2,d1}^dag . W_{s,d2}^dag
 * (Hamilton order — the M4 anti-homomorphic convention; the matrix
 * is the standard counterclockwise loop and Re P = P[0] is
 * bit-exact gauge invariant). */
static void su2_plaq12(int x,int y,int z,int d1,int d2,int32_t P[4]){
  int Xb=x,Yb=y,Zb=z,Xc=x,Yc=y,Zc=z;
  if(d1==0)Xb=(x+1)&NXM;else if(d1==1)Yb=(y+1)&NYM;else Zb=(z+1)&NZM;
  if(d2==0)Xc=(x+1)&NXM;else if(d2==1)Yc=(y+1)&NYM;else Zc=(z+1)&NZM;
  const int32_t*w;int32_t q1[4],q2[4],t1[4],t2[4];
  w=grid[IDX(Xc,Yc,Zc)].W[d1];q1[0]=w[0];q1[1]=-w[1];q1[2]=-w[2];q1[3]=-w[3];
  w=grid[IDX(x,y,z)].W[d2];   q2[0]=w[0];q2[1]=-w[1];q2[2]=-w[2];q2[3]=-w[3];
  qmul(grid[IDX(x,y,z)].W[d1],grid[IDX(Xb,Yb,Zb)].W[d2],t1);
  qmul(t1,q1,t2);qmul(t2,q2,P);}
/* Backward staple on link (x,a) across transverse dir b — the
 * plaquette on the -b side, traversed starting with W_a(x) so it
 * transforms identically to the forward plaquette at site x:
 *   P_{a,-b} = W_a(x) . W_b(x+a-b)^dag . W_a(x-b)^dag . W_b(x-b) */
static void su2_staple_bk(int x,int y,int z,int a,int b,int32_t P[4]){
  int xa=x,ya=y,za=z;
  if(a==0)xa=(x+1)&NXM;else if(a==1)ya=(y+1)&NYM;else za=(z+1)&NZM;
  int xb=x,yb=y,zb=z;
  if(b==0)xb=(x+NX-1)&NXM;else if(b==1)yb=(y+NY-1)&NYM;
  else zb=(z+NZ-1)&NZM;
  int xab=xa,yab=ya,zab=za;
  if(b==0)xab=(xab+NX-1)&NXM;else if(b==1)yab=(yab+NY-1)&NYM;
  else zab=(zab+NZ-1)&NZM;
  const int32_t*w;int32_t wb[4],wa[4],t1[4],t2[4];
  w=grid[IDX(xab,yab,zab)].W[b];wb[0]=w[0];wb[1]=-w[1];wb[2]=-w[2];wb[3]=-w[3];
  w=grid[IDX(xb,yb,zb)].W[a];  wa[0]=w[0];wa[1]=-w[1];wa[2]=-w[2];wa[3]=-w[3];
  qmul(grid[IDX(x,y,z)].W[a],wb,t1);
  qmul(t1,wa,t2);
  qmul(t2,grid[IDX(xb,yb,zb)].W[b],P);}
/* qexp of a pure-imaginary Lie element e = (e1,e2,e3) in PHASE_P
 * angle units -> unit quaternion (LUT).  Exact quarter-turns on
 * multiples of P/4 like weyl_W_set_angle. */
static void qexp_pi(const int32_t e[3],int32_t q[4]){
  int64_t r2=0;
  for(int k=0;k<3;k++)r2+=(int64_t)e[k]*e[k];
  if(!r2){q[0]=SWS;q[1]=q[2]=q[3]=0;return;}
  int64_t r=(int64_t)isqrt64((uint64_t)r2);
  int idx=(int)(r&(PHASE_P-1));
  int32_t sn=LUT_S[idx];
  q[0]=LUT_C[idx];
  for(int k=0;k<3;k++)
    q[k+1]=(int32_t)(((int64_t)sn*e[k])/r);
  q_deflate(q);}

/* Chiral doublet shift along axis a (SU2_ON path):
 *   L doublet (psi[0..3], psi1[0..3]): projected flavor combos
 *     (p0,p1) from mi ride W(mi,a); (q0,q1) from ni ride
 *     W^dag(s,a).  U(1) Peierls applies per flavor via p1 BEFORE
 *     the W multiply (skipped when A == 0 or qsign == 0 so
 *     U(1)-free shifts keep the single-truncation structure).
 *   R singlets (blk == 1): verbatim wave_shift_f per species —
 *     SU(2)_L never touches them (100% parity violation).
 *   Loss: L-doublet lump fp0+fp1+fq0+fq1-2*st_L -> rhoDamp[0];
 *   R loss per species -> rhoDamp[f].  jRem uses qsign-weighted
 *   pre-link norms per flavor, so QSIGN[0]==QSIGN[1] (hypercharge
 *   doublet) keeps gauss_err == 0 bit-exact through live flavor
 *   rotation. */
static void wave_shift_su2(int a){
  const int8_t*e=EDGES6[2*a];
  PROC_SITES
    int mx=(x-e[0]+NX)&NXM,my=(y-e[1]+NY)&NYM,mz=(z-e[2]+NZ)&NZM;
    int px=(x+e[0]+NX)&NXM,py=(y+e[1]+NY)&NYM,pz=(z+e[2]+NZ)&NZM;
    int mi=IDX(mx,my,mz),ni=IDX(px,py,pz);
    /* ---- L doublet ---- */
    int64_t pr_[2],pj_[2],qr_[2],qj_[2];
    int64_t fp_[2]={0,0},fq_[2]={0,0};
    for(int f=0;f<2;f++){
      const int32_t*um=PSIP(f,mi),*wp=PSIP(f,ni);
      int64_t u0r=um[0],u0i=um[1],u1r=um[2],u1i=um[3];
      int64_t w0r=wp[0],w0i=wp[1],w1r=wp[2],w1i=wp[3];
      if(a==2){pr_[f]=u0r;pj_[f]=u0i;qr_[f]=w1r;qj_[f]=w1i;
               fp_[f]=2*(u0r*u0r+u0i*u0i);fq_[f]=2*(w1r*w1r+w1i*w1i);}
      else if(a==0){pr_[f]=u0r+u1r;pj_[f]=u0i+u1i;
                    qr_[f]=w0r-w1r;qj_[f]=w0i-w1i;
                    fp_[f]=pr_[f]*pr_[f]+pj_[f]*pj_[f];
                    fq_[f]=qr_[f]*qr_[f]+qj_[f]*qj_[f];}
      else{pr_[f]=u0r+u1i;pj_[f]=u0i-u1r;
           qr_[f]=w0r-w1i;qj_[f]=w0i+w1r;
           fp_[f]=pr_[f]*pr_[f]+pj_[f]*pj_[f];
           fq_[f]=qr_[f]*qr_[f]+qj_[f]*qj_[f];}
      /* per-flavor U(1) Peierls (pre-W, p1 trunc) */
      int64_t q=QSIGN[f];
      int64_t am=grid[mi].A[a],ap=grid[s].A[a];
      if(q&&am){
        int idx=(int)((uint64_t)
          ss64(q>=0?am:-am,EMCS)&(PHASE_P-1));
        int64_t c=LUT_C[idx],sn=LUT_S[idx];
        int64_t tr=pr_[f],ti=pj_[f];
        pr_[f]=p1(c*tr-sn*ti);pj_[f]=p1(c*ti+sn*tr);}
      if(q&&ap){
        /* backward leg crosses {s,s+e_a} BACKWARD -> U* (conjugate
         * phase), matching wave_shift_f's cp/sp_ usage */
        int idx=(int)((uint64_t)
          ss64(q>=0?ap:-ap,EMCS)&(PHASE_P-1));
        int64_t c=LUT_C[idx],sn=LUT_S[idx];
        int64_t tr=qr_[f],ti=qj_[f];
        qr_[f]=p1(c*tr+sn*ti);qj_[f]=p1(c*ti-sn*tr);}}
    /* W(mi,a) on forward doublet, W^dag(s,a) on backward — Q2.40
     * numerators; the p2/p1 combine below carries the ONE /S */
    int64_t wpr[2],wpi[2],wqr[2],wqi[2];
    int32_t wcc[4]={grid[s].W[a][0],-grid[s].W[a][1],
                    -grid[s].W[a][2],-grid[s].W[a][3]};
    {const int32_t*wm=grid[mi].W[a];
     su2_mv64(wm ,pr_[0],pj_[0],pr_[1],pj_[1],
              &wpr[0],&wpi[0],&wpr[1],&wpi[1]);
     su2_mv64(wcc,qr_[0],qj_[0],qr_[1],qj_[1],
              &wqr[0],&wqi[0],&wqr[1],&wqi[1]);}
    int64_t stL=0;
    for(int f=0;f<2;f++){
      int32_t*o=(f?PSI2B:PSI2)+8*s;
      if(a==2){o[0]=p1(wpr[f]);o[1]=p1(wpi[f]);
               o[2]=p1(wqr[f]);o[3]=p1(wqi[f]);}
      else{
        o[0]=p2((int64_t)wpr[f]+wqr[f]);
        o[1]=p2((int64_t)wpi[f]+wqi[f]);
        int64_t n1r=(int64_t)wpr[f]-wqr[f],
                n1i=(int64_t)wpi[f]-wqi[f];
        if(a==1){int64_t t=n1r;n1r=-n1i;n1i=t;}
        o[2]=p2(n1r);o[3]=p2(n1i);}
      for(int u=0;u<4;u++){int64_t v=o[u];stL+=v*v;}}
    grid[s].rhoDamp[0]+=fp_[0]+fp_[1]+fq_[0]+fq_[1]-2*stL;
    /* M9: charge-blind link flux, per flavor species (NO QSIGN —
     * see wave_shift_f); fp_[f] rides the T0A[f*NSITES+s] rail so
     * each doublet component sources beta and carries carriers on
     * its own species channel. */
    if(G_BETA||DESC_MOBILE){
      for(int f=0;f<2;f++){
        int64_t ta=(int64_t)T0A[f*NSITES+mi][a]+sshift64(fp_[f],21);
        T0A[f*NSITES+mi][a]=(int32_t)
          (ta>INT32_MAX?INT32_MAX:ta<INT32_MIN?INT32_MIN:ta);
        ta=(int64_t)T0A[f*NSITES+s][a]-sshift64(fq_[f],21);
        T0A[f*NSITES+s][a]=(int32_t)
          (ta>INT32_MAX?INT32_MAX:ta<INT32_MIN?INT32_MIN:ta);}}
    grid[mi].jRem[a]+=QSIGN[0]*fp_[0]+QSIGN[1]*fp_[1];
    grid[s ].jRem[a]-=QSIGN[0]*fq_[0]+QSIGN[1]*fq_[1];
    /* ---- M6: link-resident weak isospin current j_W ----
     * The isospin flux carried across outbound link (s,a) by this
     * tick's transport — the non-Abelian analog of jRem's
     * q*(fp-fq) channel-density difference.  Per shift channel the
     * transported doublet carries isospin
     *   iso_k(b) = Im[b^dag (i sigma_{k+1}) b]  (alpha == beta):
     *     k=0: 2 Re(b0* b1)   k=1: 2 Im(b0* b1)
     *     k=2: |b0|^2 - |b1|^2
     * measured in the RECEIVING site's gauge frame (the canonical
     * Im[(W_a.psi)^dag tau_k . transported] pairing — the hop's own
     * deposited amplitude).  The +a flux through (s,a) is the
     * forward channel's departure isospin iso_k(p(s)) — identical
     * to the pull-back of the transported amplitude's isospin
     * W^dag . iso_k(W.p(s)) . W — while the -a flux is the
     * transported backward hop's arrival isospin iso_k(W^dag.U*.q(ni))
     * (= wqr/wqi, already in registers, adjoint at s):
     *   j_k(s,a) = iso_k(p(s)) - iso_k(W^dag.U*.q(ni))
     * — source-adjoint throughout, matching the staples and EW.
     * Every term is an int32xint32 product — under Q8 each is a
     * signed permutation of the same products, and both the p1
     * transport reduction and the /SWS store truncate toward 0
     * sign-symmetrically -> the accumulator adjoint-rotates
     * BIT-EXACTLY like EW.  (Continuous-gauge seam: bilinear
     * components transform under Ad_{G^dag} while EW/staples use
     * Ad_G — indistinguishable on Q8 where every adjoint action is
     * an order-2 signed permutation; |j_W| is rep-independent.)
     * Stored /SWS into the staple's Q1.20 register so the standard
     * ss64(f*ANGRAD/SWS,1) Ampere line applies HALF the
     * tick-integrated kick per substep — the EW0 half-drift
     * convention.  Scratch only: zeroed at tick top when YM_ON,
     * accumulated only in wave_shift_su2 while YM_ON && SU2_ON
     * (which is the only caller), consumed by the ym_substep pair,
     * probed via weyl_jw_get.  Pure register reuse — no extra
     * su2_mv64 — gated on YM_ON so the wave path is bit-identical
     * when off. */
    if(YM_ON){
      int64_t pl[2][2];
      for(int f=0;f<2;f++){
        const int32_t*lp=PSIP(f,s);
        int64_t l0r=lp[0],l0i=lp[1],l1r=lp[2],l1i=lp[3];
        if(a==2){pl[f][0]=l0r;pl[f][1]=l0i;}
        else if(a==0){pl[f][0]=l0r+l1r;pl[f][1]=l0i+l1i;}
        else{pl[f][0]=l0r+l1i;pl[f][1]=l0i-l1r;}}
      /* forward (+a) flux: departure isospin of the p channel */
      int64_t j0=2*(pl[0][0]*pl[1][0]+pl[0][1]*pl[1][1]);
      int64_t j1=2*(pl[0][0]*pl[1][1]-pl[0][1]*pl[1][0]);
      int64_t j2=pl[0][0]*pl[0][0]+pl[0][1]*pl[0][1]
                -pl[1][0]*pl[1][0]-pl[1][1]*pl[1][1];
      /* backward (-a) flux: arrival isospin of the transported
       * q channel (wqr/wqi Q2.40 -> Q1.20 first) */
      {int64_t c0r=p1(wqr[0]),c0i=p1(wqi[0]),
               c1r=p1(wqr[1]),c1i=p1(wqi[1]);
       j0-=2*(c0r*c1r+c0i*c1i);
       j1-=2*(c0r*c1i-c0i*c1r);
       j2-=(c0r*c0r+c0i*c0i)-(c1r*c1r+c1i*c1i);}
      JW[s][a][0]+=sshift64(j0,20);
      JW[s][a][1]+=sshift64(j1,20);
      JW[s][a][2]+=sshift64(j2,20);}
    /* ---- R singlets: verbatim wave_shift_f blk==1 per species */
    for(int f=0;f<2;f++){
      const int64_t q=QSIGN[f];
      int64_t am=q>=0?grid[mi].A[a]:-grid[mi].A[a];
      int64_t ap=q>=0?grid[s ].A[a]:-grid[s ].A[a];
      int64_t cm=SWS,sm=0,cp=SWS,sp_=0;
      if(q){
        cm=LUT_C[(int)((uint64_t)ss64(am,EMCS)&(PHASE_P-1))];
        sm=LUT_S[(int)((uint64_t)ss64(am,EMCS)&(PHASE_P-1))];
        cp=LUT_C[(int)((uint64_t)ss64(ap,EMCS)&(PHASE_P-1))];
        sp_=LUT_S[(int)((uint64_t)ss64(ap,EMCS)&(PHASE_P-1))];}
      const int32_t*um=PSIP(f,mi),*wp=PSIP(f,ni);
      int32_t*o=(f?PSI2B:PSI2)+8*s;
      int64_t fp=0,fq=0;
      int64_t u0r=um[4],u0i=um[5],u1r=um[6],u1i=um[7];
      int64_t w0r=wp[4],w0i=wp[5],w1r=wp[6],w1i=wp[7];
      if(a==2){
        fp+=2*(u1r*u1r+u1i*u1i);fq+=2*(w0r*w0r+w0i*w0i);
        o[4]=p1(cp*w0r+sp_*w0i);o[5]=p1(cp*w0i-sp_*w0r);
        o[6]=p1(cm*u1r-sm*u1i);o[7]=p1(cm*u1i+sm*u1r);}
      else{
        int64_t pr,pj,qr,qj;int rot=0;
        if(a==0){pr=u0r-u1r;pj=u0i-u1i;qr=w0r+w1r;qj=w0i+w1i;}
        else{pr=u0r-u1i;pj=u0i+u1r;qr=w0r+w1i;qj=w0i-w1r;rot=1;}
        fp+=pr*pr+pj*pj;fq+=qr*qr+qj*qj;
        int64_t upr=cm*pr-sm*pj,upi=cm*pj+sm*pr;
        int64_t uqr=cp*qr+sp_*qj,uqi=cp*qj-sp_*qr;
        o[4]=p2(upr+uqr);o[5]=p2(upi+uqi);
        int64_t n1r=-upr+uqr,n1i=-upi+uqi;
        if(rot){int64_t t=n1r;n1r=-n1i;n1i=t;}
        o[6]=p2(n1r);o[7]=p2(n1i);}
      int64_t st=0;for(int u=4;u<8;u++){int64_t v=o[u];st+=v*v;}
      grid[s].rhoDamp[f]+=fp+fq-2*st;
      /* M9/M10: R-singlet link flux deposits into the same
       * per-species T0A rail the L doublet uses — an R packet
       * sources beta and rides carriers identically. */
      if(G_BETA||DESC_MOBILE){
        int64_t ta=(int64_t)T0A[f*NSITES+mi][a]+sshift64(fp,21);
        T0A[f*NSITES+mi][a]=(int32_t)
          (ta>INT32_MAX?INT32_MAX:ta<INT32_MIN?INT32_MIN:ta);
        ta=(int64_t)T0A[f*NSITES+s][a]-sshift64(fq,21);
        T0A[f*NSITES+s][a]=(int32_t)
          (ta>INT32_MAX?INT32_MAX:ta<INT32_MIN?INT32_MIN:ta);}
      if(q){grid[mi].jRem[a]+=q*fp;grid[s].jRem[a]-=q*fq;}}
  PROC_END
  PROC_SITES
    memcpy(grid[s].psi ,PSI2 +8*s,32);
    memcpy(grid[s].psi1,PSI2B+8*s,32);
  PROC_END}

/* ---------- M6: contractive alpha-shift (the C_perp sandwich) ----
 * The local lapse alpha(s) scales propagation through a site-local
 * spin rotation wrapped around each shift, with the half-angle pair
 * (alphaC,alphaS) precomputed from theta = acos(alpha/SWS).  The
 * generator is the transverse Pauli block for the hop axis:
 *   a == 0 -> sigma_y: real 2x2 rotation
 *             (u0,u1) -> (c*u0 + s*u1, -s*u0 + c*u1)
 *   a == 1 -> sigma_z: diagonal phase
 *             (u0,u1) -> ((c+is)*u0, (c-is)*u1)
 *   a == 2 -> sigma_y (same real rotation)
 * applied to BOTH the L and R spin doublets, with sgn = TICKPAR
 * alternating each tick: pre-rotation C(a, -sgn*theta/2), the
 * ordinary shift, post-rotation C(a, +sgn*theta/2).  The forward
 * cone weight becomes (c+s) ~ (1+cos(theta/2)+sin(theta/2)) and the
 * backward (c-s); parity alternation swaps them so the 2-tick
 * group velocity is alpha(x) — at alpha == 0 the hop ping-pongs
 * in place (horizon freeze).  Truncation loss >= 0 per block is
 * booked into rhoDamp (2*(eb-ea), doubled-norm units) so mints == 0
 * and the Gauss identity stay unconditional. */
static int64_t cperp_blk(int a,int64_t cc,int64_t ss,int32_t*p){
  int64_t u0r=p[0],u0i=p[1],u1r=p[2],u1i=p[3];
  int64_t eb=u0r*u0r+u0i*u0i+u1r*u1r+u1i*u1i;
  if(a==1){                        /* sigma_z diagonal phase */
    p[0]=p1(cc*u0r-ss*u0i);p[1]=p1(cc*u0i+ss*u0r);
    p[2]=p1(cc*u1r+ss*u1i);p[3]=p1(cc*u1i-ss*u1r);
  }else{                           /* sigma_y real rotation */
    p[0]=p1(cc*u0r+ss*u1r);p[1]=p1(cc*u0i+ss*u1i);
    p[2]=p1(cc*u1r-ss*u0r);p[3]=p1(cc*u1i-ss*u0i);}
  int64_t ea=0;
  for(int u=0;u<4;u++){int64_t v=p[u];ea+=v*v;}
  return 2*(eb-ea);}
static void cperp_site(int a,int sgn_,int sp,int s){
  if(!grid[s].alphaS)return;           /* alpha == SWS: identity */
  int64_t ss=(int64_t)grid[s].alphaS*sgn_;
  int32_t*p=PSIP(sp,s);
  grid[s].rhoDamp[sp]+=cperp_blk(a,grid[s].alphaC,ss,p)
                      +cperp_blk(a,grid[s].alphaC,ss,p+4);}
static void cperp_site2(int a,int sgn_,int s){
  /* su2 path: L doublet loss lumps to rhoDamp[0] (the wave_shift_su2
   * convention), R singlets book per species. */
  if(!grid[s].alphaS)return;
  int64_t ss=(int64_t)grid[s].alphaS*sgn_;
  int64_t cc=grid[s].alphaC;
  grid[s].rhoDamp[0]+=cperp_blk(a,cc,ss,grid[s].psi)
                    +cperp_blk(a,cc,ss,grid[s].psi1)
                    +cperp_blk(a,cc,ss,grid[s].psi+4);
  grid[s].rhoDamp[1]+=cperp_blk(a,cc,ss,grid[s].psi1+4);}
/* M9: gravitomagnetic matter drag — REAL (no factor of i)
 * link-upwind advection driven by beta[a] on each link.  The link
 * register lives at the minus endpoint of each directed link: link
 * (s-e_a, s) carries grid[s-e_a].beta[a] == bm, link (s, s+e_a)
 * carries bs.  Material moves +a across a link when its beta > 0,
 * -a when < 0 — donor-cell (first-order upwind) so the transfer
 * weights are the beta magnitudes themselves:
 *   s loses  w_out_p = max(bs,0)  forward  (beta on own link > 0)
 *   s loses  w_out_m = max(-bm,0) backward (beta on link mi < 0)
 *   s gains  w_in_p  = max(bm,0)  from mi, w_in_m = max(-bs,0)
 *   from ni.
 * Because the weights are REAL and identical across all 8 spinor
 * components, matter, C(psi) antimatter, neutrals and massless
 * waves all drag in the SAME direction — the exact C-even
 * signature separating gravitomagnetism from a U(1) Peierls
 * phase (C-odd) or a mass coin (mass-blind only via this path).
 * Solenoidal beta (div = 0) makes S_in == SWS: doubly stochastic,
 * exactly norm-preserving up to trunc-to-0.  Non-solenoidal
 * transients get the 1/sqrt(S_in) Jacobi-deflate:
 *   inv_s = SWS^2 / isqrt(S_in*SWS)  =>  inv_s^2 * S_in <= SWS^3
 * so by Cauchy-Schwarz 2|o|^2 <= arrivals unconditionally —
 * wave_mints == 0 ALWAYS (the trunc-to-0 in p1 only shrinks).
 * Bit-exact Gauss closure mirrors wave_shift_f: the doubled-norm
 * arrivals fstay_s + fp_mi + fm_ni book arr - 2|o|^2 into
 * rhoDamp[sp], and the charge rides the same links:
 * jRem[mi][a] += q*fp_mi, jRem[s][a] -= q*fm_ni — fstay + fp + fm
 * == 2|psi|^2 exactly per source, so gauss_err == 0. */
static void wave_advect_beta(int a,int sp){
  int32_t*scratch=sp?PSI2B:PSI2;
  const int64_t q=QSIGN[sp];
  const int8_t*e=EDGES6[2*a];
  PROC_SITES
    int mx=(x-e[0]+NX)&NXM,my=(y-e[1]+NY)&NYM,mz=(z-e[2]+NZ)&NZM;
    int px=(x+e[0]+NX)&NXM,py=(y+e[1]+NY)&NYM,pz=(z+e[2]+NZ)&NZM;
    int mi=IDX(mx,my,mz),ni=IDX(px,py,pz);
    int64_t bm=grid[mi].beta[a],bs=grid[s].beta[a];
    int64_t w_out_p=bs>0?bs:0,w_out_m=bm<0?-bm:0;
    int64_t w_stay=SWS-w_out_p-w_out_m;
    int64_t w_in_p=bm>0?bm:0,w_in_m=bs<0?-bs:0;
    int64_t S_in=w_stay+w_in_p+w_in_m;   /* == SWS-(bs-bm) */
    int64_t inv_s=SWS;
    if(S_in>SWS)
      inv_s=(int64_t)SWS*SWS/isqrt64((uint64_t)S_in*SWS);
    const int32_t*um=PSIP(sp,mi),*us=PSIP(sp,s),*wp=PSIP(sp,ni);
    int32_t*o=scratch+8*s;
    for(int u=0;u<8;u++)
      o[u]=p1(((int64_t)w_stay*us[u]+w_in_p*um[u]
              +w_in_m*wp[u])*inv_s/SWS);
    /* doubled-norm arrivals per source (weights x 2|psi|^2 /SWS,
     * stay = exact complement so fstay+fp+fm == 2|psi|^2) */
    int64_t n2s=0,n2m=0,n2n=0;
    for(int u=0;u<8;u++){int64_t v=us[u];n2s+=v*v;
      v=um[u];n2m+=v*v;v=wp[u];n2n+=v*v;}
    int64_t fp_s=(w_out_p*2*n2s)/SWS,fm_s=(w_out_m*2*n2s)/SWS;
    int64_t fstay=2*n2s-fp_s-fm_s;
    int64_t fp_mi=(w_in_p*2*n2m)/SWS,fm_ni=(w_in_m*2*n2n)/SWS;
    int64_t arr=fstay+fp_mi+fm_ni;
    int64_t st=0;for(int u=0;u<8;u++){int64_t v=o[u];st+=v*v;}
    grid[s].rhoDamp[sp]+=arr-2*st;
    if(q){
      grid[mi].jRem[a]+=q*fp_mi;
      grid[s ].jRem[a]-=q*fm_ni;}
  PROC_END
  PROC_SITES memcpy(PSIP(sp,s),scratch+8*s,32); PROC_END
}

static void shift_dispatch(int a,int sp){
  if(!LAPSE_ON){wave_shift_f(a,sp);return;}
  int sgn=TICKPAR?1:-1;
  PROC_SITES cperp_site(a,-sgn,sp,s); PROC_END
  wave_shift_f(a,sp);
  PROC_SITES cperp_site(a,+sgn,sp,s); PROC_END}
static void shift_dispatch_su2(int a){
  if(!LAPSE_ON){wave_shift_su2(a);return;}
  int sgn=TICKPAR?1:-1;
  PROC_SITES cperp_site2(a,-sgn,s); PROC_END
  wave_shift_su2(a);
  PROC_SITES cperp_site2(a,+sgn,s); PROC_END}

/* Higgs-mediated mass coin (HIGGS_ON path):
 *   tilde_L = H^dag(s) . Psi_L   (strictly gauge-invariant basis)
 *   per-species coins (CF,SF) on (tilde_L0, psi_R0),
 *                            (CF1,SF1) on (tilde_L1, psi1_R1)
 *   Psi_L' = H(s) . tilde_L'
 * Because tilde is gauge-invariant, UNEQUAL doublet masses
 * (mu0 = 0 neutrino + mu1 > 0 electron) stay exact SU(2)_L-
 * invariant — the bare-mass obstruction of W15a is lifted by the
 * site Higgs, all steps unitary/trunc-to-0 -> mints == 0.
 * Total doublet norm loss books to rhoDamp[0] (doubled units). */
static void wave_coin_higgs(void){
  PROC_SITES
    /* M5.1: normalize H to a deflate-guarded UNIT quaternion h_hat
     * before the su2_mv wraps.  The raw H is a free radial field —
     * |H| > SWS would make the "coin" expansive and break
     * wave_mints == 0 during legitimate radial oscillations;
     * |H| = 0 falls back to identity. */
    const int32_t*h=grid[s].H;
    int32_t hh[4]={SWS,0,0,0},hc[4]={SWS,0,0,0};
    {int64_t h2=0;
     for(int k=0;k<4;k++)h2+=(int64_t)h[k]*h[k];
     if(h2){
       int64_t n=(int64_t)isqrt64((uint64_t)h2);
       for(int k=0;k<4;k++)
         hh[k]=(int32_t)(((int64_t)h[k]*SWS)/n);
       q_deflate(hh);
       hc[0]=hh[0];hc[1]=-hh[1];hc[2]=-hh[2];hc[3]=-hh[3];}}
    int32_t cf0=CF,sf0=SF,cf1=CF1,sf1=SF1;   /* M6 coin_lapse */
    if(LAPSE_ON){int i=grid[s].alpha>>10;
      cf0=MCF[0][i];sf0=MSF[0][i];cf1=MCF[1][i];sf1=MSF[1][i];}
    int64_t eb=0,ea=0;
    for(int u=0;u<8;u++){int64_t v=grid[s].psi[u];eb+=v*v;
                           v=grid[s].psi1[u];eb+=v*v;}
    for(int t=0;t<4;t+=2){
      int32_t t0r,t0i,t1r,t1i;
      su2_mv(hc,grid[s].psi[t],grid[s].psi[t+1],
                grid[s].psi1[t],grid[s].psi1[t+1],
                &t0r,&t0i,&t1r,&t1i);
      int64_t lr=t0r,li=t0i,rr=grid[s].psi[4+t],ri=grid[s].psi[4+t+1];
      int32_t n0r=p1(cf0*lr+sf0*ri),n0i=p1(cf0*li-sf0*rr);
      grid[s].psi[4+t]  =p1(cf0*rr+sf0*li);
      grid[s].psi[4+t+1]=p1(cf0*ri-sf0*lr);
      lr=t1r;li=t1i;rr=grid[s].psi1[4+t];ri=grid[s].psi1[4+t+1];
      int32_t n1r=p1(cf1*lr+sf1*ri),n1i=p1(cf1*li-sf1*rr);
      grid[s].psi1[4+t]  =p1(cf1*rr+sf1*li);
      grid[s].psi1[4+t+1]=p1(cf1*ri-sf1*lr);
      su2_mv(hh,n0r,n0i,n1r,n1i,
             &grid[s].psi[t],&grid[s].psi[t+1],
             &grid[s].psi1[t],&grid[s].psi1[t+1]);}
    for(int u=0;u<8;u++){int64_t v=grid[s].psi[u];ea+=v*v;
                           v=grid[s].psi1[u];ea+=v*v;}
    grid[s].rhoDamp[0]+=2*(eb-ea);
  PROC_END}

// integer isqrt (localTime accumulator)
static uint32_t isqrt64(uint64_t v){
  uint64_t r=0,b=1ull<<62;
  while(b>v)b>>=2;
  while(b){if(v>=r+b){v-=r+b;r=(r>>1)+b;}else r>>=1;b>>=2;}
  return (uint32_t)r;}

// |<t_x>+i<t_y>| per site -> uint64 proper-time density:
//   xr = 2 Re <L^dag R>, xi = 2 Im <L^dag R>  (int64 exact)
static void lt_accum(void){
  PROC_SITES
    const int32_t*p=grid[s].psi;
    int64_t xr2=2*((int64_t)p[0]*p[4]+(int64_t)p[1]*p[5]
                  +(int64_t)p[2]*p[6]+(int64_t)p[3]*p[7]);
    int64_t xi2=2*((int64_t)p[0]*p[5]-(int64_t)p[1]*p[4]
                  +(int64_t)p[2]*p[7]-(int64_t)p[3]*p[6]);
    int64_t ar=ss64(xr2,20),ai=ss64(xi2,20);
    uint64_t inc=(uint64_t)isqrt64((uint64_t)(ar*ar)
                                   +(uint64_t)(ai*ai));
    /* M6: proper-time increment d_tau = alpha(s)*|coh|*dt —
     * localTime directly tracks the redshifted clock rate. */
    if(LAPSE_ON)inc=(inc*(uint64_t)grid[s].alpha)>>20;
    grid[s].localTime+=inc;
  PROC_END}

// ---------- gauge sector ----------
// B derived, never stored: B_a at the primal face (x,y,z) = forward
// curl of A on the 4 canonical plaquette edges — int64 throughout,
// bound counter at |B| >= 1<<30 (2*B*B would crowd int64 in H_EM).
static int64_t BBOUND=0;
static inline int64_t curlA(int x,int y,int z,int a){
  int64_t b;
  if(a==0)b= grid[IDX(x,(y+1)&NYM,z)].A[2]-grid[IDX(x,y,z)].A[2]
           -(grid[IDX(x,y,(z+1)&NZM)].A[1]-grid[IDX(x,y,z)].A[1]);
  else if(a==1)b= grid[IDX(x,y,(z+1)&NZM)].A[0]-grid[IDX(x,y,z)].A[0]
                -(grid[IDX((x+1)&NXM,y,z)].A[2]-grid[IDX(x,y,z)].A[2]);
  else b= grid[IDX((x+1)&NXM,y,z)].A[1]-grid[IDX(x,y,z)].A[1]
        -(grid[IDX(x,(y+1)&NYM,z)].A[0]-grid[IDX(x,y,z)].A[0]);
  if(b>=(1LL<<30)||b<=-(1LL<<30))BBOUND++;
  return b;}

static int EM_EVOLVE=0,EM_COIL=0,OPENBOX=0;

static inline int on_shell(int x,int y,int z){
  return OPENBOX>0&&(x<OPENBOX||y<OPENBOX||z<OPENBOX||
         x>=NX-OPENBOX||y>=NY-OPENBOX||z>=NZ-OPENBOX);}

/* forward curl of sshift32(F,1) on an E-type field — moore26
 * mx_curlEt (pre-shifted: keep rounding out of the divergence
 * algebra, book the dropped bits through waveRem instead) */
static inline int64_t curlEt_(int x,int y,int z,int a,
                              const int32_t (*F)[3]){
  if(a==0)return sshift32(F[IDX(x,(y+1)&NYM,z)][2],1)
               -sshift32(F[IDX(x,y,z)][2],1)
               -(sshift32(F[IDX(x,y,(z+1)&NZM)][1],1)
                -sshift32(F[IDX(x,y,z)][1],1));
  if(a==1)return sshift32(F[IDX(x,y,(z+1)&NZM)][0],1)
               -sshift32(F[IDX(x,y,z)][0],1)
               -(sshift32(F[IDX((x+1)&NXM,y,z)][2],1)
                -sshift32(F[IDX(x,y,z)][2],1));
  return sshift32(F[IDX((x+1)&NXM,y,z)][1],1)
        -sshift32(F[IDX(x,y,z)][1],1)
        -(sshift32(F[IDX(x,(y+1)&NYM,z)][0],1)
         -sshift32(F[IDX(x,y,z)][0],1));}

/* M6 plaquette lapse → M8 bilateral ring handshake: the plaquette
 * factor is the mean of its 4 edge handshakes alpha_i*alpha_j/SWS,
 * which factors exactly as (a0+a_bc)(a_b+a_c)/(4*SWS) — the two
 * diagonal corner groups consenting to the ring transfer.
 * alpha^2/SWS at uniform lapse — c_EM = c_hop with no p dial. */
static inline int64_t plaq_hs(int x,int y,int z,int a){
  int b=(a+1)%3,c=(a+2)%3;
  int xb=x,yb=y,zb=z,xc=x,yc=y,zc=z,xbc,ybc,zbc;
  if(b==0)xb=(x+1)&NXM;else if(b==1)yb=(y+1)&NYM;else zb=(z+1)&NZM;
  if(c==0)xc=(x+1)&NXM;else if(c==1)yc=(y+1)&NYM;else zc=(z+1)&NZM;
  xbc=xb;ybc=yb;zbc=zb;
  if(c==0)xbc=(xbc+1)&NXM;else if(c==1)ybc=(ybc+1)&NYM;
  else zbc=(zbc+1)&NZM;
  return ((int64_t)(grid[IDX(x,y,z)].alpha
         +grid[IDX(xbc,ybc,zbc)].alpha)
        *(int64_t)(grid[IDX(xb,yb,zb)].alpha
         +grid[IDX(xc,yc,zc)].alpha))/(4*SWS);}
/* Ampere needs the backward curl of the PRE-SHIFTED plaquette
 * field sshift64(B1,1) — B1 evaluated from A on the fly.
 * compact_u1: sin-B restoring force (B_sin(b) == b to <1 for small
 * |b|, saturates at ~10430 at |b| = P/4, vanishes at P/2 — Wilson).
 * lapse: sshift64(B*ap,21) with the bilateral plaquette factor —
 * impedance-matched so c_EM(plaquette) = c_hop = alpha^2/SWS;
 * identical to sshift64(B,1) at alpha == SWS. */
static inline int64_t Bt(int x,int y,int z,int a){
  int64_t b=curlA(x&NXM,y&NYM,z&NZM,a);
  if(COMPACT_U1)b=Bsin(b);
  if(LAPSE_ON){
    int64_t t=b*plaq_hs(x,y,z,a);
    /* M9 ADM shift: fold (beta x E0)_a into the PRE-SHIFTED
     * plaquette field so Ampere advances
     *   d_t E = curl(alpha^2 B + beta x E) - J
     * — a pure backward-curl contribution, so divE = rho is
     * untouched bit-exact.  At plaquette center (x,y,z,a) normal
     * a with cyclic tangents b,c: each field is the centered
     * average of the two links/edges bounding the plaquette. */
    if(BETA_LIVE){
      int bb=(a+1)%3,cc=(a+2)%3;
      int xb=x,yb=y,zb=z,xc=x,yc=y,zc=z;
      if(bb==0)xb=(xb+1)&NXM;else if(bb==1)yb=(yb+1)&NYM;
      else zb=(zb+1)&NZM;
      if(cc==0)xc=(xc+1)&NXM;else if(cc==1)yc=(yc+1)&NYM;
      else zc=(zc+1)&NZM;
      int si=IDX(x,y,z),sb=IDX(xb,yb,zb),sc=IDX(xc,yc,zc);
      int64_t pb=((int64_t)grid[si].beta[bb]+grid[sc].beta[bb])/2;
      int64_t pc=((int64_t)grid[si].beta[cc]+grid[sb].beta[cc])/2;
      /* UPWIND donor edges: each beta_d * E_f fold enters E_f's
       * update through a fixed BACKWARD curl difference along d.
       * Backward difference is upwind for beta_d > 0 (donor at s)
       * but downwind-anti-dissipative for beta_d < 0 — that side
       * needs the forward edge E_f(s+e_d) so the same stencil
       * yields the forward difference (probe_beta: centered reads
       * pump H_em exponentially; beta sign flips pick the arm). */
      int64_t eb=E0[pc>0?si:sc][bb];
      int64_t ec=E0[pb>0?si:sb][cc];
      t+=pb*ec-pc*eb;}
    return sshift64(t,21);}
  return sshift64(b,1);}
static inline int64_t curlBt(int x,int y,int z,int a){
  if(a==0)return Bt(x,y,z,2)-Bt(x,(y-1)&NYM,z,2)
               -(Bt(x,y,z,1)-Bt(x,y,(z-1)&NZM,1));
  if(a==1)return Bt(x,y,z,0)-Bt(x,y,(z-1)&NZM,0)
               -(Bt(x,y,z,2)-Bt((x-1)&NXM,y,z,2));
  return Bt(x,y,z,1)-Bt((x-1)&NXM,y,z,1)
        -(Bt(x,y,z,0)-Bt(x,(y-1)&NYM,z,0));}

/* ledger backward curl of the RAW plaquette field:
 * fsel 1 = post-Faraday B1 = curlE(A1);  fsel 0 = B0 = B1 + curlEt */
static inline int64_t Bplaq(int x,int y,int z,int a,int fsel){
  int64_t b=curlA(x,y,z,a);
  if(!fsel)b+=curlEt_(x,y,z,a,(const int32_t(*)[3])E0);
  return b;}
static inline int64_t curlB_raw(int x,int y,int z,int a,int fsel){
  if(a==0)return Bplaq(x,y,z,2,fsel)-Bplaq(x,(y-1)&NYM,z,2,fsel)
               -(Bplaq(x,y,z,1,fsel)-Bplaq(x,y,(z-1)&NZM,1,fsel));
  if(a==1)return Bplaq(x,y,z,0,fsel)-Bplaq(x,y,(z-1)&NZM,0,fsel)
               -(Bplaq(x,y,z,2,fsel)-Bplaq((x-1)&NXM,y,z,2,fsel));
  return Bplaq(x,y,z,1,fsel)-Bplaq((x-1)&NXM,y,z,1,fsel)
        -(Bplaq(x,y,z,0,fsel)-Bplaq(x,(y-1)&NYM,z,0,fsel));}
static inline int64_t curlE_raw(int x,int y,int z,int a){
  if(a==0)return (int64_t)grid[IDX(x,(y+1)&NYM,z)].E[2]
                -grid[IDX(x,y,z)].E[2]
               -((int64_t)grid[IDX(x,y,(z+1)&NZM)].E[1]
                -grid[IDX(x,y,z)].E[1]);
  if(a==1)return (int64_t)grid[IDX(x,y,(z+1)&NZM)].E[0]
                -grid[IDX(x,y,z)].E[0]
               -((int64_t)grid[IDX((x+1)&NXM,y,z)].E[2]
                -grid[IDX(x,y,z)].E[2]);
  return (int64_t)grid[IDX((x+1)&NXM,y,z)].E[1]
        -grid[IDX(x,y,z)].E[1]
        -((int64_t)grid[IDX(x,(y+1)&NYM,z)].E[0]
         -grid[IDX(x,y,z)].E[0]);}
/* per-site owned EM energy terms — the same formula the H_em getter
 * sums, so a before/after difference books the exact global dH
 * (hym_site idiom).  Under lapse_on the linear arm books the clean
 * Sum(2E^2 + 2*B^2) — the alpha-scaled leapfrog no longer carries
 * the -B.curlE cross term's conservation role; compact keeps
 * Hmag(B) either way. */
static int64_t h_em_site(int x,int y,int z){
  int s=IDX(x,y,z);int64_t h=0;
  for(int a=0;a<3;a++){
    int64_t e=grid[s].E[a];
    int64_t b=curlA(x,y,z,a);
    if(COMPACT_U1){h+=2*e*e+Hmag(b);}
    else if(LAPSE_ON){h+=2*e*e+2*b*b;}
    else{int64_t ce=curlE_raw(x,y,z,a);
         h+=2*e*e+2*b*b-b*ce;}}
  return h;}

/* settle the sub-quantum wave ledger at one site: rem -= dH, whole
 * W_QUANT units flow rem<->heat; unpayable debit stays negative
 * (counted in the invariant), never minted. */
static inline void book_wave_dh(int si,int64_t dH){
  NodeState*n=&grid[si];
  n->waveRem-=dH;
  int64_t r=n->waveRem;
  if(r>=W_QUANT){
    int64_t u=r/W_QUANT,room=(int64_t)INT32_MAX-(int64_t)n->heat;
    int64_t cr=u<room?u:room;
    if(cr>0){n->heat+=(int32_t)cr;n->waveRem-=cr*W_QUANT;}
  }else if(r<0){
    int64_t need=(-r+W_QUANT-1)/W_QUANT;
    int64_t h=(int64_t)n->heat;
    int64_t dr=need<h?need:h;
    if(dr>0){n->heat-=(int32_t)dr;n->waveRem+=dr*W_QUANT;}
  }
  if(n->waveRem<WRMIN)WRMIN=n->waveRem;
}

/* order-independent event hash for the Schwinger channel: a pure
 * function of (site, axis, TICK) — never xr() — so the CHUNK_ON
 * vacuum-skip visitation set cannot shift the decisions. */
static inline uint32_t schw_hash32(int s,int a,uint64_t t){
  uint32_t h=(uint32_t)s*2654435761u
            ^(uint32_t)(a+1)*0x9E3779B9u
            ^(uint32_t)t*2246822519u
            ^(uint32_t)(t>>32)*3266489917u;
  h^=h>>16;h*=0x45d9f3bu;h^=h>>16;h*=0x45d9f3bu;h^=h>>16;
  return h;}

/* the sites whose h_em_site terms can read E[(x,y,z)][a]: the site
 * itself (2e^2) plus the two backward neighbors that see the edge
 * inside their curlE_raw tangent components (linear-branch -b.ce
 * cross term).  Diffing the trio books the exact global dH of a
 * single-link E step under all three H_EM conventions. */
static int64_t h_em3(int x,int y,int z,int a){
  int b=(a+1)%3,c=(a+2)%3;
  int xm=x,ym=y,zm=z,xq=x,yq=y,zq=z;
  if(b==0)xm=(x+NX-1)&NXM;else if(b==1)ym=(y+NY-1)&NYM;else zm=(z+NZ-1)&NZM;
  if(c==0)xq=(x+NX-1)&NXM;else if(c==1)yq=(y+NY-1)&NYM;else zq=(z+NZ-1)&NZM;
  return h_em_site(x,y,z)+h_em_site(xm,ym,zm)+h_em_site(xq,yq,zq);}

/* v5.1 vacuum breakdown: a supercritical link collapses by one
 * flux quantum and funds a C-conjugate +q/-q pair.  Solvency is
 * exact — the field may only spend what collapsing the link
 * actually releases (released >= Q), and the leftover is credited
 * back through waveRem (book_wave_dh), so resid_total moves by
 * (-released) + excess + Q == 0 bit-exactly.  Orientation seals
 * divE: for E_a > 0 the -q member sits at s and +q at s+e_a
 * (E[a] -= 1 drops divE(s) by 1, raises divE(s+e_a) by 1); the
 * mirror holds for E_a < 0.  Pure-B regions and sub-threshold
 * fields are structurally silent (B never enters the candidate
 * scan; released < Q counts SCHW_STARVED). */
static void schwinger_phase(void){
  /* pair production needs the +-q two-species register pair —
   * single-species runs would bank an invisible -Q (nsp=1), and
   * equal QSIGNs would book +2Q instead of a conjugate pair. */
  if(!SPEC2_ON||QSIGN[0]*QSIGN[1]!=-1)return;
  const int64_t Q=jquant();
  const int64_t E_ref=Q>>2;              /* threshold field scale */
  const int spP=QSIGN[0]>=QSIGN[1]?0:1;  /* +q register species */
  const int spN=1-spP;                   /* -q register species */
  const int32_t amp=(int32_t)(1<<(QSHIFT/2-1));
  const int64_t mu2=(MU_Q20[0]*MU_Q20[0]
                    +MU_Q20[1]*MU_Q20[1])/2;   /* pair mean, Q2.40 */
  PROC_SITES
    if(on_shell(x,y,z))continue;         /* never pair on sponge */
    for(int a=0;a<3;a++){
      int64_t e=grid[s].E[a];
      if(!e)continue;
      /* Lorentz-invariant effective field: a boost can't remove
       * tunneling, so the rate keys on E_eff^2 = sqrt(F^2+G^2)-F
       * with F=(B^2-E^2)/2, G=E.B (cell-centered B off the curlA
       * faces, lattice units).  Crossed B>E with E.B==0 boosts E
       * away entirely -> E_eff=0 -> silent, not just starved.
       * 128-bit-free: F,G pre-shifted 31 so the squares fit u64. */
      int64_t ex=grid[s].E[0],ey=grid[s].E[1],ez=grid[s].E[2];
      int64_t bx=(curlA(x,y,z,0)+curlA((x+1)&NXM,y,z,0))>>1;
      int64_t by=(curlA(x,y,z,1)+curlA(x,(y+1)&NYM,z,1))>>1;
      int64_t bz=(curlA(x,y,z,2)+curlA(x,y,(z+1)&NZM,2))>>1;
      int64_t f=((bx*bx+by*by+bz*bz)-(ex*ex+ey*ey+ez*ez))>>1;
      int64_t g=ex*bx+ey*by+ez*bz;
      int64_t fs=f>>31,gs=g>>31;
      int64_t ee2=((int64_t)isqrt64((uint64_t)(fs*fs)
                     +(uint64_t)(gs*gs))<<31)-f;
      int64_t E_eff=ee2>0?(int64_t)isqrt64((uint64_t)ee2):0;
      if(E_eff<=0){SCHW_STARVED++;continue;}
      int64_t dE=e>0?-1:1;
      int64_t h0=h_em3(x,y,z,a);
      grid[s].E[a]+=dE;
      int64_t released=h0-h_em3(x,y,z,a);
      if(released<Q){grid[s].E[a]-=dE;SCHW_STARVED++;continue;}
      /* non-perturbative rate:  x = pi*mu^2/(q*E)
       *   = mu^2 * 2^(15+EMCS) / E_eff  (pi cancels exactly);
       * idx = 256*x = (mu2 * 2^(EMCS-17)) / E_eff             */
      int64_t t=mu2/E_eff;
      int s1=EMCS-17;
      int64_t idx=s1>=0
        ?(t>((INT64_MAX)>>s1)?INT64_MAX:t<<s1)
        :t>>(-s1);
      if(idx>=SCHW_LUT_N){grid[s].E[a]-=dE;SCHW_STARVED++;continue;}
      uint64_t p64=((uint64_t)EXP_LUT[idx]*(uint64_t)SCHW_RATE)>>20;
      int64_t r16=(E_eff<<16)/E_ref;         /* E/E_ref, Q16.16  */
      /* smooth (E/E_ref)^2 prefactor — the naive >>32 version
       * stair-stepped to integers; this keeps Q16.16 all the way
       * through with the same overflow headroom. */
      p64=(p64>>16)*((uint64_t)r16*(uint64_t)r16>>16);
      uint32_t p32=p64>UINT32_MAX?UINT32_MAX:(uint32_t)p64;
      if(schw_hash32(s,a,TICK)>=p32){grid[s].E[a]-=dE;continue;}
      /* ---- commit: Gauss-sealed pair injection ----
       * -q upstream (s) / +q downstream (s+e_a) for E_a > 0 —
       * dropping E[a] by one flux quantum is exactly the divE
       * step the injected +-Q charge demands.  Both target
       * registers must be EMPTY (Pauli blocking): a site that
       * already holds wave cannot take a second coherent member
       * without corrupting the 2|psi|^2 == Q charge quantum. */
      int xn=x,yn=y,zn=z;
      if(a==0)xn=(x+1)&NXM;else if(a==1)yn=(y+1)&NYM;else zn=(z+1)&NZM;
      int ni=IDX(xn,yn,zn);
      if(on_shell(xn,yn,zn)){grid[s].E[a]-=dE;SCHW_STARVED++;continue;}
      int sP,sN;
      if(e>0){sN=s;sP=ni;}else{sP=s;sN=ni;}
      int32_t*pp=PSIP(spP,sP),*pn=PSIP(spN,sN);
      int occ=0;
      for(int u=0;u<8;u++)occ|=pp[u]|pn[u];
      if(occ){grid[s].E[a]-=dE;SCHW_STARVED++;continue;}
      if(!(QSHIFT&1)){          /* even 2k: 2-comp tau_x pattern */
        pp[0]=amp;pp[4]=amp;
        pn[2]=(int32_t)-amp;pn[6]=amp;}
      else{                     /* odd 2k+1: 4-comp pattern      */
        pp[0]=amp;pp[2]=amp;pp[4]=amp;pp[6]=amp;
        pn[0]=amp;pn[2]=(int32_t)-amp;pn[4]=(int32_t)-amp;pn[6]=amp;}
      /* the field paid 'released'; the pair costs Q — refund the
       * excess through the wave ledger (never negative -> remmin
       * stays sealed).  psi writes are RAW (not weyl_psi_set_s):
       * WHEAT must not book an injection the field already paid. */
      book_wave_dh(s,-(released-Q));
      SCHW_PAIRS++;
      mark_chunk(x,y,z);mark_chunk(xn,yn,zn);}
  PROC_END}

/* v5.3 (M14): funded local pair annihilation — the exact inverse
 * of schwinger_phase.  Where opposite-charge species overlap, the
 * matched charge cancels pairwise (+-2*dmin of rho algebraically),
 * the larger species is contractively rescaled by
 * sqrt((qHi-qLo)/qHi), and the freed wave energy funds a closed
 * 4-edge transverse E loop around a hash-picked plaquette — the
 * zero-divergence footprint back-to-back radiation needs (the
 * PET signature: two opposing transverse shells, zero net flux
 * quantum anywhere, divE == 0).  The leftover refunds through
 * waveRem (credit-only book_wave_dh), so resid_total moves by
 * dE_wave - dH - (dE_wave - dH) == 0 bit-exactly, and the small
 * sqrt-truncation mismatch on the larger species books into
 * rhoDamp so gauss_err stays 0 at every site.  Determinism:
 * annih_hash32 is a pure function of (site, tag, TICK) — never
 * xr() — so CHUNK_ON=1 vs 0 yields bit-identical events.  Sites
 * whose freed energy cannot fit a positive-dH plaquette loop are
 * left untouched (ANNIH_BLOCKED — the channel is credit-only,
 * never degenerates into a fake heat dump). */
static inline uint32_t annih_hash32(int s,int tag,uint64_t t){
  return schw_hash32(s,tag,t);}      /* tags 4/5/6 (schw uses 0-2) */

/* apply a closed 4-edge transverse E loop around plaquette
 * (x,y,z) normal to axis a (tangents b=(a+1)%3, c=(a+2)%3):
 *   E_b(s) += dE; E_c(s+e_b) += dE; E_b(s+e_c) -= dE; E_c(s) -= dE
 * — divE == 0 at all four plaquette corners identically, divB
 * untouched, and the curl sources B on the next Faraday pass so
 * the loop radiates at c = 1.  Each edge write is diffed through
 * h_em3 (exact global dH telescoping under all three H_EM
 * conventions — live-read, so adjacent annihilations on the same
 * sweep still book exactly).  Returns the exact dH_em on success,
 * ANNIH_SAT if any edge would saturate int32 (nothing written
 * then — a negative dH is NOT saturation: the loop wrote and
 * must be committed or explicitly reverted). */
#define ANNIH_SAT INT64_MIN
static int64_t apply_eloop(int x,int y,int z,int a,int32_t dE){
  int b=(a+1)%3,c=(a+2)%3;
  int xb=x,yb=y,zb=z,xc=x,yc=y,zc=z;
  if(b==0)xb=(x+1)&NXM;else if(b==1)yb=(y+1)&NYM;else zb=(z+1)&NZM;
  if(c==0)xc=(x+1)&NXM;else if(c==1)yc=(y+1)&NYM;else zc=(z+1)&NZM;
  NodeState*n0=&grid[IDX(x,y,z)],*nb=&grid[IDX(xb,yb,zb)],
          *nc=&grid[IDX(xc,yc,zc)];
  int64_t e1=(int64_t)n0->E[b]+dE,e2=(int64_t)nb->E[c]+dE,
          e3=(int64_t)nc->E[b]-dE,e4=(int64_t)n0->E[c]-dE;
  if(e1>INT32_MAX||e1<INT32_MIN||e2>INT32_MAX||e2<INT32_MIN||
     e3>INT32_MAX||e3<INT32_MIN||e4>INT32_MAX||e4<INT32_MIN)
    return ANNIH_SAT;
  int64_t dH=0,h;
  h=h_em3(x,y,z,b);n0->E[b]+=dE;dH+=h_em3(x,y,z,b)-h;
  h=h_em3(xb,yb,zb,c);nb->E[c]+=dE;dH+=h_em3(xb,yb,zb,c)-h;
  h=h_em3(xc,yc,zc,b);nc->E[b]-=dE;dH+=h_em3(xc,yc,zc,b)-h;
  h=h_em3(x,y,z,c);n0->E[c]-=dE;dH+=h_em3(x,y,z,c)-h;
  return dH;}

static void annih_phase(void){
  /* same +-q two-species precondition as schwinger_phase */
  if(!SPEC2_ON||QSIGN[0]*QSIGN[1]!=-1)return;
  const uint32_t p32=(uint32_t)((uint64_t)ANNIH_RATE<<12);
  PROC_SITES
    if(on_shell(x,y,z))continue;     /* never annihilate on sponge */
    if(ANNIH_RATE<SWS&&annih_hash32(s,4,TICK)>=p32)continue;
    int64_t q0=0,q1=0;
    {const int32_t*p0=grid[s].psi,*p1_=grid[s].psi1;
     for(int u=0;u<8;u++){int64_t v=p0[u];q0+=v*v;
                          v=p1_[u];q1+=v*v;}}
    int64_t qmin=q0<q1?q0:q1;
    if(qmin<8)continue;              /* min norm for a dE>=1 loop */
    /* matched removal: larger species rescales contractively by
     * sqrt((qHi-qLo)/qHi) — overflow-safe Q1.40 ratio via isqrt64 */
    int spMin=q0<=q1?0:1,spMax=1-spMin;
    int64_t qLo=spMin?q1:q0,qHi=spMin?q0:q1;
    int32_t*pMin=PSIP(spMin,s),*pMax=PSIP(spMax,s),newMax[8];
    if(qHi==qLo){for(int u=0;u<8;u++)newMax[u]=0;}
    else{
      int64_t rem=qHi-qLo;int sh=0;
      while((qHi>>sh)>=(1LL<<22))sh++;
      uint64_t r40=((uint64_t)(rem>>sh)<<40)/(uint64_t)(qHi>>sh);
      int64_t sc=(int64_t)isqrt64(r40);   /* Q1.20, <= SWS */
      for(int u=0;u<8;u++)newMax[u]=p1((int64_t)pMax[u]*sc);}
    int64_t qHiNew=0;
    for(int u=0;u<8;u++){int64_t v=newMax[u];qHiNew+=v*v;}
    int64_t dELo=qLo,dEHi=qHi-qHiNew,dE_wave=dELo+dEHi;
    /* solvency loop: fund the freed norm into transverse E loops.
     * A single isqrt-floored amplitude lands at most ~50-100% of
     * dE_wave, so the event iterates — each extra loop on the now-
     * growing edges deposits quadratically more (2*(E+dE)^2-2*E^2),
     * converging the remainder to <8 quanta.  The plaquette normal
     * and winding sign rehash per iteration so the emitted pattern
     * stays momentum-neutral and PET-isotropic; the solvency probe
     * itself is unchanged — first amplitude (halving, both signs)
     * whose exact h_em3-telescoped dH fits 0 < h <= R commits. */
    int64_t dH=0,R=dE_wave;
    int plc[24][3];int npl=0;
    for(int iter=0;iter<8&&R>8;iter++){
      int a=(int)((annih_hash32(s,5,
              TICK^0x517cc1b7ULL^(uint64_t)(iter*0x9e37))>>8)%3);
      int b=(a+1)%3,c=(a+2)%3;
      int xb=x,yb=y,zb=z,xc=x,yc=y,zc=z,xbc,ybc,zbc;
      if(b==0)xb=(x+1)&NXM;else if(b==1)yb=(y+1)&NYM;
      else zb=(z+1)&NZM;
      if(c==0)xc=(x+1)&NXM;else if(c==1)yc=(y+1)&NYM;
      else zc=(z+1)&NZM;
      xbc=xb;ybc=yb;zbc=zb;
      if(c==0)xbc=(xbc+1)&NXM;else if(c==1)ybc=(ybc+1)&NYM;
      else zbc=(zbc+1)&NZM;
      if(on_shell(xb,yb,zb)||on_shell(xc,yc,zc)||
         on_shell(xbc,ybc,zbc))break;
      int64_t mag=(int64_t)isqrt64((uint64_t)(R/8));
      if(mag>(1LL<<26))mag=1LL<<26;
      int sgn=(annih_hash32(s,6,TICK^0x9e3779b9ULL
               ^(uint64_t)(iter*0x85ebca6b))&1)?1:-1;
      int64_t dh=-1;
      for(int64_t m=mag;m>0&&dh<0;m>>=1)
        for(int tr=0;tr<2&&dh<0;tr++){
          int64_t cand=tr?-sgn*m:sgn*m;
          int64_t h=apply_eloop(x,y,z,a,(int32_t)cand);
          if(h==ANNIH_SAT)continue;    /* saturated: not written */
          if(h>0&&h<=R)dh=h;
          else apply_eloop(x,y,z,a,(int32_t)-cand); /* exact undo */
        }
      if(dh<0)break;                   /* no loop fits: stop */
      dH+=dh;R-=dh;
      plc[npl][0]=xb;plc[npl][1]=yb;plc[npl][2]=zb;npl++;
      plc[npl][0]=xc;plc[npl][1]=yc;plc[npl][2]=zc;npl++;
      plc[npl][0]=xbc;plc[npl][1]=ybc;plc[npl][2]=zbc;npl++;}
    if(dH<=0){ANNIH_BLOCKED++;continue;}
    /* commit: psi writes RAW (not weyl_psi_set_s — the freed
     * energy is claimed by H_em + waveRem, never WHEAT).  The
     * unspent remainder banks on the plaquette-corner sites that
     * carry the loop edges — not just s — so the Maxwell pass's
     * per-site rem debits meet a funded bank. */
    for(int u=0;u<8;u++){pMin[u]=0;pMax[u]=newMax[u];}
    int64_t dmin=dELo<dEHi?dELo:dEHi;
    if(dELo>dmin)grid[s].rhoDamp[spMin]+=2*(dELo-dmin);
    if(dEHi>dmin)grid[s].rhoDamp[spMax]+=2*(dEHi-dmin);
    if(R>0){int64_t q=R/(int64_t)(npl+1);
            book_wave_dh(s,-(R-q*(int64_t)npl));
            if(q)for(int k=0;k<npl;k++)
              book_wave_dh(IDX(plc[k][0],plc[k][1],plc[k][2]),-q);}
    ANNIH_EVENTS++;ANNIH_EM_TOTAL+=dH;
    mark_chunk(x,y,z);
    for(int k=0;k<npl;k++)mark_chunk(plc[k][0],plc[k][1],plc[k][2]);
  PROC_END}

/* v5.4 (M15) Creutz microcanonical demon: every live site proposes
 * one sign-symmetric transverse E loop per tick drawn from a pure
 * (site, tag, TICK) hash — never xr(), never the local state — so
 * g(+dE) == g(-dE) gives exact detailed balance, and CHUNK_ON=1 vs
 * 0 proposes identically on every site both modes visit.  The
 * accept rule is the solvent-purse check: commit iff the exact
 * h_em3-telescoped dH fits the site's demon energy
 *   purse = heat*W_QUANT + waveRem
 * (SIGNED waveRem — deliberately stricter than strict_thermo's
 * max(waveRem,0) J-funding floor: a site carrying O(E) truncation
 * debt must receive before it may spend).  node_live() keeps any
 * waveRem != 0 site alive under THERM_ON, so a drained-then-
 * rewoken chunk holds the same purse in both chunk modes and
 * rescan_live never ghosts the bank into WREMHOLD. */
static void therm_phase(void){
  memset(THERM_DH,0,(size_t)NSITES*sizeof(int64_t));
  /* LINEAR site order, never PROC_SITES: build_proc's live+halo
   * append order differs from CHUNK_ON=0's flat 0..nChunks-1 even
   * when every chunk is live, and committed loops mutate shared
   * edges — so the proposal STREAM is order-sensitive.  A fixed
   * linear scan gives both chunk modes the identical sequence of
   * (site,TICK) decisions; sites with purse==0 (all dead-chunk
   * sites: waveRem is node_live-gated, heat already was) can only
   * ever reject (dH=8*dE^2+>0 on vacuum), so acc/rej counters and
   * full state stay bit-identical across chunk modes. */
  for(int s=0;s<NSITES;s++){
    int x=s%NX,y=(s/NX)%NY,z=s/(NX*NY);
    if(on_shell(x,y,z))continue;
    uint32_t r0=schw_hash32(s,7,TICK);
    uint32_t r1=schw_hash32(s,8,TICK);
    int a=(int)((r0>>8)%3);
    int32_t dE_=(int32_t)((r0&1)?1:-1)
              *((1<<((r0>>10)%12))
               +(int32_t)(r1&((1u<<((r0>>10)%12))-1u)));
    int b=(a+1)%3,c=(a+2)%3;
    int xb=x,yb=y,zb=z,xc=x,yc=y,zc=z,xbc,ybc,zbc;
    if(b==0)xb=(x+1)&NXM;else if(b==1)yb=(y+1)&NYM;
    else zb=(z+1)&NZM;
    if(c==0)xc=(x+1)&NXM;else if(c==1)yc=(y+1)&NYM;
    else zc=(z+1)&NZM;
    xbc=xb;ybc=yb;zbc=zb;
    if(c==0)xbc=(xbc+1)&NXM;else if(c==1)ybc=(ybc+1)&NYM;
    else zbc=(zbc+1)&NZM;
    if(on_shell(xb,yb,zb)||on_shell(xc,yc,zc)||
       on_shell(xbc,ybc,zbc))continue;
    int64_t purse=(int64_t)grid[s].heat*W_QUANT+grid[s].waveRem;
    int64_t dH=apply_eloop(x,y,z,a,dE_);
    if(dH==ANNIH_SAT){THERM_REJ++;continue;}  /* nothing written */
    if(dH<=purse){
      book_wave_dh(s,dH);
      /* spread |dH| over the 4 plaquette corners (annih idiom) so
       * same-tick carrier aging is translation-invariant */
      int64_t adh=dH<0?-dH:dH,q=adh>>2;
      THERM_DH[s]+=adh-3*q;
      THERM_DH[IDX(xb,yb,zb)]+=q;
      THERM_DH[IDX(xc,yc,zc)]+=q;
      THERM_DH[IDX(xbc,ybc,zbc)]+=q;
      THERM_ACC++;
      mark_chunk(x,y,z);
      mark_chunk(xb,yb,zb);mark_chunk(xc,yc,zc);
      mark_chunk(xbc,ybc,zbc);
    }else{
      apply_eloop(x,y,z,a,-dE_);   /* exact undo */
      THERM_REJ++;}
  }}

// one temporal-gauge Yee substep (c_EM = 1/2 per substep, x2 = 1;
// under lapse_on the edge/plaquette lapse rescales it to alpha/2,
// i.e. c_EM(x) = alpha(x) — reduces identically at alpha == SWS)
static void mx_substep(int sub){
  for(int s=0;s<NSITES;s++){E0[s][0]=grid[s].E[0];
    E0[s][1]=grid[s].E[1];E0[s][2]=grid[s].E[2];
    if(LAPSE_ON)HEM0[s]=h_em_site(s%NX,(s/NX)%NY,s/(NX*NY));}
  /* M9: plaquette-B snapshot for the beta x B0 Faraday kick —
   * the A update below mutates A in sweep order, so B must be
   * read off the pre-substep field (Jacobi). */
  if(BETA_LIVE)
    for(int s=0;s<NSITES;s++){
      int x=s%NX,y=(s/NX)%NY,z=s/(NX*NY);
      B0S[s][0]=curlA(x,y,z,0);B0S[s][1]=curlA(x,y,z,1);
      B0S[s][2]=curlA(x,y,z,2);}
  /* Faraday: A1 = A0 - sshift32(E0,1)  =>  B1 = B0 - curlE(Et)
   * lapse: A1 = A0 - E0*ae(s,a)/2^21 with the BILATERAL edge lapse
   * ae = alpha(s)*alpha(s+e_a)/SWS — sender throttles, receiver
   * accepts; identical at alpha == SWS, alpha^2/SWS at uniform. */
  PROC_SITES
    for(int a=0;a<3;a++){
      if(LAPSE_ON){
        int xn=x,yn=y,zn=z;
        if(a==0)xn=(x+1)&NXM;else if(a==1)yn=(y+1)&NYM;
        else zn=(z+1)&NZM;
        int ni=IDX(xn,yn,zn);
        int64_t ae=(int64_t)grid[s].alpha
                   *grid[ni].alpha/SWS;
        int64_t kick=-(int64_t)E0[s][a]*ae;
        /* M9 ADM shift — Faraday gets + (beta x B0):
         *   d_t A = -alpha^2 E + beta x B
         * For edge (s,a) with cyclic tangents b,c the beta and B
         * are edge-centered: beta_d on this edge averages the two
         * parallel links s and s+e_a; the B plaquette adjacent to
         * the edge averages the plaquettes rooted at s and
         * s - e_{other tangent}.  Sign check on a +x wave
         * (A_y, B_z = d_x A_y): (beta x B)_y = -beta_x B_z ->
         * (d_t + beta_x d_x) A_y = -alpha^2 E_y, i.e.
         * c_+ = alpha^2 + beta_x. */
        if(BETA_LIVE){
          int bb=(a+1)%3,cc=(a+2)%3;
          int64_t pb=((int64_t)grid[s].beta[bb]
                     +grid[ni].beta[bb])/2;
          int64_t pc=((int64_t)grid[s].beta[cc]
                     +grid[ni].beta[cc])/2;
          /* UPWIND plaquette selection: the beta_b * B_c term
           * advects edge a along b, so the derivative must read
           * the donor side — plaquette at s-e_b when beta_b > 0
           * (backward diff), at s when beta_b < 0 (forward diff).
           * A centered read is anti-dissipative under forward
           * Euler and exponentially pumps H_em (probe_beta). */
          int64_t Bc,Bb;
          if(pb>0){
            int xm=x,ym=y,zm=z;
            if(bb==0)xm=(x+NX-1)&NXM;else if(bb==1)ym=(y+NY-1)&NYM;
            else zm=(z+NZ-1)&NZM;
            Bc=B0S[IDX(xm,ym,zm)][cc];}
          else Bc=B0S[s][cc];
          if(pc>0){
            int xm=x,ym=y,zm=z;
            if(cc==0)xm=(x+NX-1)&NXM;else if(cc==1)ym=(y+NY-1)&NYM;
            else zm=(z+NZ-1)&NZM;
            Bb=B0S[IDX(xm,ym,zm)][bb];}
          else Bb=B0S[s][bb];
          kick+=pb*Bc-pc*Bb;}
        grid[s].A[a]+=sshift64(kick,21);
      }else grid[s].A[a]-=sshift32(E0[s][a],1);}
  PROC_END
  /* Ampere-Maxwell: E1 = E0 + curlB(sshift(B1,1)) - js + sponge */
  PROC_SITES
    int shell_=on_shell(x,y,z);
    for(int a=0;a<3;a++){
      int64_t ef=(int64_t)E0[s][a]+curlBt(x,y,z,a);
      int32_t js=sub?(grid[s].J[a]-sshift32(grid[s].J[a],1))
                   :sshift32(grid[s].J[a],1);
      if(js&&STRICT_THERMO){
        /* strict local funding: when the J write would deposit
         * energy into the field (dH_J > 0), the site must be able
         * to pay from heat + waveRem — cold vacuum refuses the
         * write outright (moore26 back-pressure rule).  Refusal
         * re-banks the committed quanta into jRem — the flux was
         * already quantized out of the bank at the Dirac gate, so
         * dropping it would silently lose real charge (W32: every
         * dropped quantum reads as a +-Q Gauss fault).  A pending
         * quantum simply retries next tick; the charge is never
         * destroyed. */
        int64_t dH_J=2*(int64_t)(-js)*(2*ef-js);
        int64_t avail=(int64_t)grid[s].heat*W_QUANT
                     +(grid[s].waveRem>0?grid[s].waveRem:0);
        if(dH_J>0&&avail<dH_J){
          /* only re-bank when the quantum came out of the Dirac
           * bank (J_COUPLE); a refused external antenna write has
           * no jRem provenance — depositing it would read as
           * phantom Dirac charge in the Gauss ledger. */
          if(J_COUPLE)grid[s].jRem[a]+=(int64_t)js*jquant();
          js=0;REFUSED_J++;}}
      if(js)ef-=js;
      if(shell_&&on_shell(x+(a==0),y+(a==1),z+(a==2))){
        int64_t c=ef>INT32_MAX?INT32_MAX:ef<INT32_MIN?INT32_MIN:ef;
        ef-=sshift32((int32_t)c,2);}
      grid[s].E[a]=(int32_t)
        (ef>INT32_MAX?INT32_MAX:ef<INT32_MIN?INT32_MIN:ef);
      WWORK+=-(int64_t)js*((int64_t)E0[s][a]+grid[s].E[a]);}
  PROC_END
  /* ledger pass — exact for ANY dE (free + J + sponge folded):
   *   linear : dH = 2*dE*(E1+E0) - 2*Et*(curlB B1 + curlB B0)
   *               + curlEt*curlE(E1) - curlB(B0)*dE
   *           vs H_EM = 2 Sum E^2 + 2 Sum B^2 - Sum B.curlE(E)
   *   compact: H = Sum 2E^2 + Hmag_plaq(curlA); each site owns its
   *   3 outbound plaquettes so the per-site Hmag difference sums to
   *   the exact global dH — resid_compact == 0 bit-exact.
   *   lapse  : per-site h_em_site before/after difference — exact
   *     by construction for the alpha-scaled update (the analytic
   *     leapfrog identity only holds at uniform alpha). */
  PROC_SITES
    int64_t dH=0;
    if(LAPSE_ON)dH=h_em_site(x,y,z)-HEM0[s];
    else for(int a=0;a<3;a++){
      int64_t e0=E0[s][a],e1=grid[s].E[a],dE=e1-e0;
      if(COMPACT_U1){
        dH+=2*dE*(e1+e0)
           +Hmag(Bplaq(x,y,z,a,1))-Hmag(Bplaq(x,y,z,a,0));
      }else if(THERM_ON){
        /* M15 zero-slosh decomposition (NOT a per-site identity):
         * a different per-site assignment of the same global
         * ledger — the default formula's +-O(E^2) reversible
         * Poynting transport is replaced by terms that are O(E)
         * truncation noise (rE, rcb1 are {0,+-1} shift remainders)
         * plus the genuinely local external-work term.  Verified
         * numerically: sum_s dH == H_em(1)-H_em(0) bit-exact. */
        int64_t Et=sshift32(E0[s][a],1);
        int64_t rE=e0-2*Et;
        int64_t cb1=curlB_raw(x,y,z,a,1);
        int64_t cb0=curlB_raw(x,y,z,a,0);
        int64_t dEf=curlBt(x,y,z,a);
        int64_t e1f=e0+dEf;
        int64_t rcb1=cb1-2*dEf;
        int64_t dEx=e1-e1f;
        dH+=rE*(cb1+cb0)-(e1f+e0)*rcb1
           +dEx*(2*(e1+e1f)-cb1);
      }else{
        int64_t Et=sshift32(E0[s][a],1);
        int64_t cb1=curlB_raw(x,y,z,a,1);
        int64_t cb0=curlB_raw(x,y,z,a,0);
        dH+=2*dE*(e1+e0)
           -2*Et*(cb1+cb0)
           +curlEt_(x,y,z,a,(const int32_t(*)[3])E0)*curlE_raw(x,y,z,a)
           -cb0*dE;}}
    book_wave_dh(s,dH);
  PROC_END}

// ---------- H_EM getter (on demand, O(N)) ----------
static int64_t H_em(void){
  int64_t h=0;
  for(int s=0;s<NSITES;s++)
    h+=h_em_site(s%NX,(s/NX)%NY,s/(NX*NY));
  return h;}

// ---------- M5: dynamical SU(2)_L Yang-Mills + Higgs ----------
/* Per-site owned YM+Higgs energy terms (mirror of the per-site
 * compact-u1 ownership: 3 outbound links' kinetic + 3 outbound
 * plaquettes + Higgs site terms + outbound link coupling):
 *   hym(s) = Sum_a,k 2*EW^2                          [angle^2]
 *          + Sum_a 4*ANGRAD^2*(SWS - Re P_a)/SWS     [angle^2]
 *          + Sum_k 2*PiH^2 + LAMBDA*(|H|^2/S - v^2)^2/S^2
 *          - KAPPA*Sum_a Re(H(x+a)^dag . H(x) . W_a)/SWS
 * Mixed registers are fine — the ledger only needs a FIXED formula;
 * per-site before/after differences sum to the exact global dH. */
static int64_t hym_site(int x,int y,int z){
  int s=IDX(x,y,z);const NodeState*n=&grid[s];
  int64_t h=0;
  for(int a=0;a<3;a++)for(int k=0;k<3;k++)
    h+=2*(int64_t)n->EW[a][k]*n->EW[a][k];
  for(int a=0;a<3;a++){
    int32_t P[4];
    su2_plaq12(x,y,z,(a+1)%3,(a+2)%3,P);
    h+=(int64_t)4*ANGRAD*ANGRAD*(SWS-P[0])/SWS;}
  for(int k=0;k<4;k++)
    h+=2*(int64_t)n->PiH[k]*n->PiH[k];
  if(LAMBDA_H){
    int64_t r2=0;
    for(int k=0;k<4;k++)r2+=(int64_t)n->H[k]*n->H[k];
    int64_t dr=(r2-HVEV_SQ)/SWS;
    h+=(LAMBDA_H*dr/SWS)*dr/SWS;}
  if(KAPPA_YM){
    /* hopping completion: -k*Re(H+^dag.H.W)/S + k|H|^2/S^2 per link =
     * (k/2S)|D_a H|^2 — positive-definite, zero at coherent transport.
     * Without the +k|H|^2 the bare linear-in-H term drives |H| up
     * unbounded at lambda=0 (verified: E_ym ran to 3e17). */
    int64_t hh=0;
    for(int k=0;k<4;k++)hh+=(int64_t)grid[s].H[k]*grid[s].H[k];
    for(int a=0;a<3;a++){
      int xn=x,yn=y,zn=z;
      if(a==0)xn=(x+1)&NXM;else if(a==1)yn=(y+1)&NYM;
      else zn=(z+1)&NZM;
      const int32_t*hn=grid[IDX(xn,yn,zn)].H;
      int32_t hd[4]={hn[0],-hn[1],-hn[2],-hn[3]};
      int32_t t1[4],t2[4];
      qmul_raw(hd,grid[s].H,t1);
      qmul_raw(t1,grid[s].W[a],t2);
      h+=KAPPA_YM*(hh/SWS-t2[0])/SWS;}}
  return h;}

/* One temporal-gauge YM substep (2/tick => c_YM = 1.0), mirroring
 * mx_substep's leapfrog:
 *   Faraday : W_a(x) <- exp(EW0/2) . W_a(x)   [Hamilton left-mult]
 *             H(x)   <- H(x) + PiH0/2         (|H| <= WHI clamp)
 *   Ampere  : EW_a(x) -= sshift64(F_a,1)
 *       F_a(x) = Sum_{b!=a} Im(P_{a,+b} + P_{a,-b})  [Q1.20 -> ang]
 *              + KAPPA * Im(W_a(x) . H(x+a)^dag . H(x))
 *              + JW[s][a]   (M6 fermion weak current, same Q1.20
 *                register — accumulated by wave_shift_su2 this
 *                tick; the half-kick line applies j_W/2 per
 *                substep)
 *     — every staple begins with W_a(x) on the LEFT, so all four
 *     transform G(x)^dag . P . G(x): Im lands adjoint at x, the
 *     same rep as EW.  At uniform H = v*I the link term reduces to
 *     kappa*v^2*Im(W) ~ kappa*v^2*theta — the emergent Proca
 *     restoring force (m_W^2 = kappa*v^2, no authored mass).
 *   Higgs kick: PiH(x) += sshift64(KAPPA*DH(x) - dV/dH, 1)
 *       DH(x) = Sum_a [ H(x+a).W_a(x)^dag + H(x-a).W_a(x-a) ]
 *     — each transport transforms (…) . G(x), same as H.
 *   Ledger: hym_site before/after per site -> book_wave_dh. */
static void ym_substep(int sub){
  (void)sub;
  for(int s=0;s<NSITES;s++){
    memcpy(EW0[s],grid[s].EW,sizeof grid[s].EW);
    memcpy(PH0[s],grid[s].PiH,sizeof grid[s].PiH);
    int x=s%NX,y=(s/NX)%NY,z=s/(NX*NY);
    HY0[s]=hym_site(x,y,z);}
  /* Faraday drift */
  PROC_SITES
    for(int a=0;a<3;a++){
      int32_t eh[3]={sshift32(EW0[s][a][0],1),
                     sshift32(EW0[s][a][1],1),
                     sshift32(EW0[s][a][2],1)};
      if(eh[0]||eh[1]||eh[2]){
        int32_t e[4],t[4];
        qexp_pi(eh,e);
        qmul(e,grid[s].W[a],t);
        memcpy(grid[s].W[a],t,sizeof t);}}
    for(int k=0;k<4;k++){
      int64_t h=(int64_t)grid[s].H[k]+sshift32(PH0[s][k],1);
      grid[s].H[k]=(int32_t)(h>WHI?WHI:h<WLO?WLO:h);}
  PROC_END
  /* Ampere kick + Higgs force */
  PROC_SITES
    for(int a=0;a<3;a++){
      int64_t f[3]={0,0,0};
      for(int b=0;b<3;b++)if(b!=a){
        int32_t P[4];
        su2_plaq12(x,y,z,a,b,P);
        f[0]+=P[1];f[1]+=P[2];f[2]+=P[3];
        su2_staple_bk(x,y,z,a,b,P);
        f[0]+=P[1];f[1]+=P[2];f[2]+=P[3];}
      if(KAPPA_YM){
        int xn=x,yn=y,zn=z;
        if(a==0)xn=(x+1)&NXM;else if(a==1)yn=(y+1)&NYM;
        else zn=(z+1)&NZM;
        const int32_t*hn=grid[IDX(xn,yn,zn)].H;
        int32_t hd[4]={hn[0],-hn[1],-hn[2],-hn[3]};
        int32_t t1[4],t2[4];
        qmul_raw(grid[s].W[a],hd,t1);
        qmul_raw(t1,grid[s].H,t2);
        for(int k=0;k<3;k++)
          f[k]+=KAPPA_YM*t2[k+1]/SWS;}
      /* M6 fermion weak current: JW[s][a][k] is already in the
       * staple's Q1.20 register, so the common scale+halve line
       * applies half the tick-integrated kick per substep.  NOT
       * kappa-gated (gauge-sector coupling) — applies whenever
       * YM_ON; JW is identically 0 unless the shift ran under
       * SU2_ON this tick. */
      for(int k=0;k<3;k++)f[k]+=JW[s][a][k];
      for(int k=0;k<3;k++){
        int64_t e=(int64_t)EW0[s][a][k]
                 -ss64(f[k]*ANGRAD/SWS,1);
        grid[s].EW[a][k]=(int32_t)
          (e>INT32_MAX?INT32_MAX:e<INT32_MIN?INT32_MIN:e);}}
    /* Higgs: covariant link transport (off-diagonal part of the
     * covariant Laplacian — the eaten-Goldstone coupling) + V' */
    int64_t fh[4]={0,0,0,0};
    if(KAPPA_YM){
      for(int a=0;a<3;a++){
        int xn=x,yn=y,zn=z,xm=x,ym=y,zm=z;
        if(a==0){xn=(x+1)&NXM;xm=(x+NX-1)&NXM;}
        else if(a==1){yn=(y+1)&NYM;ym=(y+NY-1)&NYM;}
        else{zn=(z+1)&NZM;zm=(z+NZ-1)&NZM;}
        /* outbound: d/dH(x) -k Re(H+^dag . H . W) gives component
         * gradient (W.H+^dag)^dag = H+.W^dag — under right-action
         * H'=H.G it transforms H+.G+ . G+^dag.W^dag.G = (H+.W^dag).G
         * i.e. right-transforms at site x, matching PiH' = PiH.G. */
        int32_t wd[4]={grid[s].W[a][0],-grid[s].W[a][1],
                       -grid[s].W[a][2],-grid[s].W[a][3]};
        int32_t t[4];
        qmul_raw(grid[IDX(xn,yn,zn)].H,wd,t);
        for(int k=0;k<4;k++)fh[k]+=t[k];
        qmul_raw(grid[IDX(xm,ym,zm)].H,grid[IDX(xm,ym,zm)].W[a],t);
        for(int k=0;k<4;k++)fh[k]+=t[k];
        /* -2H per axis completes the covariant Laplacian so the
         * uniform-VEV vacuum sees zero net force */
        for(int k=0;k<4;k++)fh[k]-=2*grid[s].H[k];}
      for(int k=0;k<4;k++)fh[k]=KAPPA_YM*fh[k]/SWS;}
    if(LAMBDA_H){
      int64_t r2=0;
      for(int k=0;k<4;k++)r2+=(int64_t)grid[s].H[k]*grid[s].H[k];
      int64_t dr=(r2-HVEV_SQ)/SWS;
      for(int k=0;k<4;k++)
        fh[k]-=(4*LAMBDA_H*dr/SWS)*grid[s].H[k]/SWS;}
    for(int k=0;k<4;k++){
      int64_t p=(int64_t)PH0[s][k]+ss64(fh[k],1);
      grid[s].PiH[k]=(int32_t)
        (p>INT32_MAX?INT32_MAX:p<INT32_MIN?INT32_MIN:p);}
  PROC_END
  /* ledger — measured per-site dH, exact by construction */
  PROC_SITES
    book_wave_dh(s,hym_site(x,y,z)-HY0[s]);
  PROC_END}

/* ---------- M6: grav substep — self-sourced dynamical lapse ------
 * phi = SWS - alpha (>= 0 is the potential well depth, Q1.20);
 * phiVel is its conjugate velocity.  The local wave energy density
 *   rhoE = (|psi|^2 + |psi1|^2)/SWS   [Q1.20]
 * sources a relaxation toward the mass-equilibrium well
 *   phi_eq = G_GRAV*rhoE/SWS   (clamped < SWS)
 * through a damped inertial update (fixed spring rate 1/16, the
 * dial DAMP_G bleeds velocity).  Fixed-point, int64 throughout;
 * alpha_commit rebuilds the deflate-guarded (alphaC,alphaS) pair
 * wherever alpha moves.  Local: only the site's own phi/phiVel are
 * read-written, so the whole pass is order-free. */
/* periodic neighbor site index (d=+-1 along axis a) */
static int nbi(int s,int a,int d){
  int x=s%NX,y=(s/NX)%NY,z=s/(NX*NY);
  if(a==0)x=(x+NX+d)%NX;else if(a==1)y=(y+NY+d)%NY;else z=(z+NZ+d)%NZ;
  return IDX(x,y,z);}

/* gauge-invariant link kinetic momentum (Q1.20):
 *   Im( psi_sp^dag(s) . e^{-i q A_a(s)} . psi_sp(s+e_a) )
 * — the same observable probe_momentum.c sums for P_mat; for a
 * +k_a plane wave it returns +sin(k_a)*|psi|^2 (sign sealed by
 * the W33 arms).  Uses LUT_C/LUT_S + ss64; pure int64. */
static int64_t peierls_link_mom_raw(int sp,int s,int a){
  const int32_t*p0=PSIP(sp,s),*pn=PSIP(sp,nbi(s,a,1));
  int64_t qs=QSIGN[sp];
  int64_t C=SWS,SN=0;
  if(qs){
    int idx=(int)((uint64_t)ss64(grid[s].A[a],EMCS)&(PHASE_P-1));
    C=LUT_C[idx];SN=LUT_S[idx];}
  int64_t p=0;
  for(int u=0;u<8;u+=2){
    int64_t re=p0[u],im=p0[u+1],rn=pn[u],in=pn[u+1];
    int64_t rr=ss64(rn*C+qs*in*SN,20);   /* e^{-iqA} psi_n, Q1.20 */
    int64_t ir=ss64(in*C-qs*rn*SN,20);
    p+=re*ir-im*rr;}
  return p;}                            /* Q2.40 — callers shift */
static int64_t peierls_link_mom(int sp,int s,int a){
  return ss64(peierls_link_mom_raw(sp,s,a),20);}

static int64_t rho_e_site(int s){
  /* M13: relativistic energy density, not raw norm —
   *   rho_E = sum_sp sqrt( (mu_sp*|psi_sp|^2)^2 + |p_sp|^2 )
   * (Q1.20).  The old |psi|^2 source gave every species identical
   * ACTIVE mass while wave_coin_f already scales PASSIVE mass by
   * mu — active != passive broke Newton's 3rd for unequal masses
   * (Stage-1 probe: 48% leak at mu .25/.50).  Now rest p=0 gives
   * rho_E = mu*|psi|^2 (heavy digs deeper, light accelerates
   * harder -> action-reaction closes), and kinetic/massless
   * energy gravitates too. */
  int nsp=(SU2_ON||HIGGS_ON||SPEC2_ON)?2:1;
  int64_t rho=0;
  for(int sp=0;sp<nsp;sp++){
    const int32_t*p=PSIP(sp,s);
    int64_t n2=0;
    for(int u=0;u<8;u++){int64_t v=p[u];n2+=v*v;}
    int64_t nq=ss64(n2,20);                /* |psi|^2, Q1.20   */
    int64_t t[4];
    t[0]=ss64(MU_Q20[sp]*nq,20);           /* rest energy      */
    int64_t mx=0;
    for(int a=0;a<3;a++){
      t[a+1]=(peierls_link_mom(sp,s,a)
             +peierls_link_mom(sp,nbi(s,a,-1),a))/2;
      int64_t v=t[a+1]<0?-t[a+1]:t[a+1];if(v>mx)mx=v;}
    {int64_t v=t[0]<0?-t[0]:t[0];if(v>mx)mx=v;}
    int sh=mx>=((int64_t)1<<29)?4:0;      /* u64-safe squares */
    uint64_t e2=0;
    for(int i=0;i<4;i++){int64_t v=ss64(t[i],sh);e2+=(uint64_t)(v*v);}
    rho+=(int64_t)isqrt64(e2)<<sh;}
  return rho;}
static int64_t h_grav_site(int x,int y,int z);/* fwd — M7 ledger */
static void grav_substep(void){
  /* screened-Poisson relaxation: phi diffuses spatially so a
   * localized source grows a smooth long-range well (1/r-ish tail
   * with screening length ell^2 = GRAV_LAP2 in link units), not
   * just a Gaussian image of the packet.  Jacobi update: alpha is
   * snapshotted into ALP0 first so neighbor reads see the old
   * field (reflection-symmetric, order-independent).  M7: the
   * lapse-energy delta is booked through waveRem, so the DAMP_G
   * bleed pays its energy into heat instead of vanishing.  M8:
   * the booking is ordering-CAUSAL (each site pays the link delta
   * measured against live neighbor alpha at its own update — the
   * telescoping stays exact in any order), and under
   * STRICT_THERMO an update that its purse can't cover freezes. */
  for(int s=0;s<NSITES;s++)ALP0[s]=grid[s].alpha;
  PROC_SITES
    int64_t rhoE=rho_e_site(s);
    int64_t peq=sshift64(G_GRAV*rhoE,20);
    if(peq>SWS-1)peq=SWS-1;
    if(peq<0)peq=0;
    int64_t phi=(int64_t)SWS-ALP0[s];
    /* discrete Laplacian of phi = -(Laplacian of alpha) */
    int64_t lap=0;
    for(int a=0;a<3;a++){
      int xp=x,yp=y,zp=z,xm=x,ym=y,zm=z;
      if(a==0){xp=(x+1)&NXM;xm=(x+NX-1)&NXM;}
      else if(a==1){yp=(y+1)&NYM;ym=(y+NY-1)&NYM;}
      else{zp=(z+1)&NZM;zm=(z+NZ-1)&NZM;}
      lap+=(int64_t)ALP0[IDX(xm,ym,zm)]
          +ALP0[IDX(xp,yp,zp)]-2*ALP0[s];}
    lap=-lap;
    /* damped inertial drive toward (1 - ell^2 Lap)phi = G*rhoE:
     *   pv += (ell^2*lap + peq - phi)/128 - damp*pv.
     * The >>7 keeps the discrete wave dynamics stable: the
     * stiffest mode sees -(1+12*GRAV_LAP2)*phi/128 -> w^2 ~ 2.35,
     * w ~ 1.53 < 2 (leapfrog CFL). */
    int64_t pv0=grid[s].phiVel;
    int64_t pv=pv0+sshift64(GRAV_LAP2*lap+peq-phi,7);
    int64_t pvi=pv;                      /* post-injection */
    pv-=sshift64(DAMP_G*pv,20);
    if(pv>INT32_MAX)pv=INT32_MAX;
    if(pv<INT32_MIN)pv=INT32_MIN;
    phi+=pv;
    if(phi<0)phi=0;
    if(phi>SWS-1)phi=SWS-1;
    int32_t na=(int32_t)(SWS-phi);
    /* M8 ordering-causal charge: the site pays for the lapse-
     * energy delta its OWN commit causes — own p10/v10 delta plus
     * the change of all 6 incident link gradients measured
     * against each neighbor's CURRENT p10 (post-move where the
     * sweep already committed it, pre-move where it hasn't).
     * The charges telescope to the exact H_grav delta in any
     * sweep order, and what the gate predicts IS what gets
     * booked — under STRICT_THERMO an update the purse
     * (heat*W_QUANT + positive waveRem, the J-funding convention)
     * can't cover freezes whole: pv too, since kinetic ringing
     * is still field energy. */
    int64_t p10o=((int64_t)SWS-grid[s].alpha)>>10;
    int64_t p10n=((int64_t)SWS-na)>>10;
    int64_t dp=p10n-p10o;
    int64_t v10o=sshift64(pv0,10),v10n=sshift64(pv,10);
    int64_t chg=(64*v10n*v10n+p10n*p10n)
               -(64*v10o*v10o+p10o*p10o);
    for(int a=0;a<3;a++){
      int xp=x,yp=y,zp=z,xm=x,ym=y,zm=z;
      if(a==0){xp=(x+1)&NXM;xm=(x+NX-1)&NXM;}
      else if(a==1){yp=(y+1)&NYM;ym=(y+NY-1)&NYM;}
      else{zp=(z+1)&NZM;zm=(z+NZ-1)&NZM;}
      chg+=GRAV_LAP2*dp*(2*(p10o
        -(((int64_t)SWS-grid[IDX(xp,yp,zp)].alpha)>>10))+dp)
         +GRAV_LAP2*dp*(2*(p10o
        -(((int64_t)SWS-grid[IDX(xm,ym,zm)].alpha)>>10))+dp);}
    if(STRICT_THERMO){
      int64_t purse=(int64_t)grid[s].heat*W_QUANT
                    +(grid[s].waveRem>0?grid[s].waveRem:0);
      if(chg>purse){GRAV_STARVED++;DH1[s]=0;continue;}}
    DH1[s]=chg;
    ENT_GRAV+=pvi*pvi-pv*pv;
    if(na!=grid[s].alpha)alpha_commit(s,na);
    grid[s].phiVel=(int32_t)pv;
  PROC_END
  /* booking: replay the charges settled at update time — a site
   * that never moved (dp=0, pv unchanged) was computed 0, so cold
   * vacuum can never be charged for a neighbor's well. */
  PROC_SITES
    if(DH1[s])book_wave_dh(s,DH1[s]);
  PROC_END}

/* ---------- M7: measurement engine — closure & instruments ------
 * h_grav_site: per-site lapse-field energy in overflow-safe Q1.10
 * units (p10 = phi>>10, v10 = phiVel>>10): kinetic + potential +
 * link-gradient terms — booked through waveRem by grav_substep so
 * damping a well pays its energy into the heat ledger. */
static int64_t h_grav_site(int x,int y,int z){
  int s=IDX(x,y,z);
  int64_t p10=((int64_t)SWS-grid[s].alpha)>>10;
  int64_t v10=sshift64(grid[s].phiVel,10);
  int64_t h=64*v10*v10+p10*p10;
  for(int a=0;a<3;a++){
    int xp=x,yp=y,zp=z;
    if(a==0)xp=(x+1)&NXM;else if(a==1)yp=(y+1)&NYM;else zp=(z+1)&NZM;
    int64_t q10=((int64_t)SWS-grid[IDX(xp,yp,zp)].alpha)>>10;
    int64_t d=p10-q10;h+=GRAV_LAP2*d*d;}
  return h;}
/* M9: per-site gravitomagnetic-field energy — same Q1.10 units
 * and (64 v^2 + b^2 + ell^2 * link-gradient^2) shape as the lapse
 * sector, so folding it into weyl_H_grav keeps resid_total a
 * single gravity partition.  The gradient couples PARALLEL links:
 * component beta[a] on link (s, s+e_a) against the beta[a] of the
 * links rooted at s+e_d — 9 outbound terms per site, each
 * unordered pair counted once. */
static int64_t h_beta_site(int x,int y,int z){
  int s=IDX(x,y,z);
  int64_t h=0;
  for(int a=0;a<3;a++){
    int64_t b10=sshift64(grid[s].beta[a],10);
    int64_t v10=sshift64(grid[s].betaVel[a],10);
    h+=64*v10*v10+b10*b10;
    for(int d=0;d<3;d++){
      int xp=x,yp=y,zp=z;
      if(d==0)xp=(x+1)&NXM;else if(d==1)yp=(y+1)&NYM;else zp=(z+1)&NZM;
      int64_t q10=sshift64(grid[IDX(xp,yp,zp)].beta[a],10);
      int64_t dd=b10-q10;h+=GRAV_LAP2*dd*dd;}}
  return h;}
double weyl_H_grav(void){
  int64_t h=0;
  for(int s=0;s<NSITES;s++){
    int x=s%NX,y=(s/NX)%NY,z=s/(NX*NY);
    h+=h_grav_site(x,y,z)+h_beta_site(x,y,z);}
  return (double)h;}
/* M9 screened-Poisson relaxer for the link cadence bias: Jacobi
 * (BETA0 snapshot, reflection-symmetric like ALP0), per component
 *   (1 - ell^2 Lap) beta_a = G_BETA * T0a ,
 * damped inertial drive identical in form to the phi update —
 * same /128 leapfrog, same CFL margin.  beta has no flat-vacuum
 * offset: 0 means symmetric links, so the clamp is the symmetric
 * BETA_MAX band (unlike alpha's [0, SWS]).
 * Ordering-causal solvency (exact W25d mirror, per SITE across
 * all 3 components): the charge is the sum of each component's
 * own (64 vb10^2 + b10^2) delta plus the change of all 6 incident
 * parallel-link gradients measured against LIVE neighbor beta —
 * telescopes to the exact h_beta delta in any sweep order.  H_beta
 * is positive-definite, so spinning up +-beta in EITHER direction
 * always costs positive purse energy — the with-spin hop is never
 * "cheaper".  Under STRICT_THERMO a site that can't pay freezes
 * its whole beta/betaVel update (remmin == 0 stays exact). */
static void beta_substep(void){
  for(int s=0;s<NSITES;s++){
    BETA0[s][0]=grid[s].beta[0];BETA0[s][1]=grid[s].beta[1];
    BETA0[s][2]=grid[s].beta[2];}
  PROC_SITES
    int64_t chg=0,ent=0;
    int64_t nbv[3],nvv[3];
    for(int a=0;a<3;a++){
      int64_t beq=sshift64(G_BETA
          *(T0A[s][a]+T0A[NSITES+s][a]),20);
      if(beq>BETA_MAX)beq=BETA_MAX;
      if(beq<-BETA_MAX)beq=-BETA_MAX;
      int64_t b0=BETA0[s][a];
      int64_t lap=0;
      for(int d=0;d<3;d++){
        int xp=x,yp=y,zp=z,xm=x,ym=y,zm=z;
        if(d==0){xp=(x+1)&NXM;xm=(x+NX-1)&NXM;}
        else if(d==1){yp=(y+1)&NYM;ym=(y+NY-1)&NYM;}
        else{zp=(z+1)&NZM;zm=(z+NZ-1)&NZM;}
        lap+=(int64_t)BETA0[IDX(xm,ym,zm)][a]
            +BETA0[IDX(xp,yp,zp)][a]-2*b0;}
      int64_t bv0=grid[s].betaVel[a];
      int64_t bv=bv0+sshift64(GRAV_LAP2*lap+beq-b0,7);
      int64_t bvi=bv;                        /* post-injection */
      bv-=sshift64(DAMP_B*bv,20);
      if(bv>INT32_MAX)bv=INT32_MAX;
      if(bv<INT32_MIN)bv=INT32_MIN;
      int64_t nb=b0+bv;
      if(nb>BETA_MAX)nb=BETA_MAX;
      if(nb<-BETA_MAX)nb=-BETA_MAX;
      nbv[a]=nb;nvv[a]=bv;
      ent+=bvi*bvi-bv*bv;
      int64_t b10o=sshift64(grid[s].beta[a],10);
      int64_t b10n=sshift64(nb,10);
      int64_t db=b10n-b10o;
      int64_t v10o=sshift64(bv0,10),v10n=sshift64(bv,10);
      chg+=(64*v10n*v10n+b10n*b10n)
          -(64*v10o*v10o+b10o*b10o);
      for(int d=0;d<3;d++){
        int xp=x,yp=y,zp=z,xm=x,ym=y,zm=z;
        if(d==0){xp=(x+1)&NXM;xm=(x+NX-1)&NXM;}
        else if(d==1){yp=(y+1)&NYM;ym=(y+NY-1)&NYM;}
        else{zp=(z+1)&NZM;zm=(z+NZ-1)&NZM;}
        chg+=GRAV_LAP2*db*(2*(b10o
          -sshift64(grid[IDX(xp,yp,zp)].beta[a],10))+db)
           +GRAV_LAP2*db*(2*(b10o
          -sshift64(grid[IDX(xm,ym,zm)].beta[a],10))+db);}}
    if(STRICT_THERMO){
      int64_t purse=(int64_t)grid[s].heat*W_QUANT
                    +(grid[s].waveRem>0?grid[s].waveRem:0);
      int changed=0;
      for(int a=0;a<3;a++)
        if(nbv[a]!=BETA0[s][a]||nvv[a]!=grid[s].betaVel[a])
          changed=1;
      if((purse==0&&changed)||chg>purse)
        {GRAV_STARVED++;DH1[s]=0;continue;}}
    DH1[s]=chg;
    ENT_GRAV+=ent;
    for(int a=0;a<3;a++){
      if(nbv[a])BETA_LIVE=1;
      grid[s].beta[a]=(int32_t)nbv[a];
      grid[s].betaVel[a]=(int32_t)nvv[a];}
  PROC_END
  PROC_SITES
    if(DH1[s])book_wave_dh(s,DH1[s]);
  PROC_END}
/* conserving Jacobi heat conduction: antisymmetric per-link
 * exchange off the H0 snapshot.  HEAT_COND >= 3 caps each link's
 * outflow at h/8 so a site's total outflow < h — heat >= 0 with
 * zero clamping, Sum heat bit-exact conserved.  ENT_COND accrues
 * the exact non-negative equilibration increment. */
static void heat_cond_phase(void){
  for(int s=0;s<NSITES;s++)H0[s]=grid[s].heat;
  PROC_SITES
    for(int a=0;a<3;a++){
      int xp=x,yp=y,zp=z;
      if(a==0)xp=(x+1)&NXM;else if(a==1)yp=(y+1)&NYM;else zp=(z+1)&NZM;
      int ni=IDX(xp,yp,zp);
      int64_t dh=sshift64((int64_t)H0[s]-H0[ni],HEAT_COND);
      if(!dh)continue;
      grid[s].heat-=(int32_t)dh;
      grid[ni].heat+=(int32_t)dh;
      ENT_COND+=2*dh*((int64_t)H0[s]-H0[ni]-dh);}
  PROC_END}
/* embedded bath-funded click detector: a wall-flagged site absorbs
 * a discrete quantum of local wave energy only when the ambient
 * heat bath can pay the settlement deficit — cold vacuum refuses
 * (DET_STARVED), exactly the moore26 register rule.  Closure:
 * ew leaves wave_E, need*W_QUANT leaves heat, rem_credit enters
 * waveRem (-> heat), E_res enters DET_LATCHED — the identity
 * ew + need*W_QUANT == rem_credit + E_res holds in int64. */
static void det_phase(void){
  int64_t E_res=DET_QRES*W_QUANT,E_trig=DET_QTRIG*W_QUANT;
  PROC_SITES
    if(!(grid[s].wall&(WALL_DET|WALL_WP)))continue;
    if(grid[s].detDead){grid[s].detDead--;continue;}
    int64_t e0=0,e1=0;
    for(int u=0;u<8;u++){
      int64_t v=grid[s].psi[u];e0+=v*v;
               v=grid[s].psi1[u];e1+=v*v;}
    int64_t ew=e0+e1;
    if(ew<E_trig)continue;
    int64_t def=ew<E_res?E_res-ew:0;
    int64_t need=(def+W_QUANT-1)/W_QUANT;
    if(STRICT_THERMO&&need>0&&grid[s].heat<need){
      DET_STARVED++;continue;}
    int ang=E_res>0?(int)(def*64/E_res):0;
    if(grid[s].wall&WALL_DET){
      /* fire: book the absorbed norm into the Gauss loss ledger,
       * then pay the settlement and latch the record.
       * M13 recoil: bank the exact link momentum zeroing psi(s)
       * removes — both incident links per axis per species.  An
       * adjacent same-sweep firing already sees this site zeroed,
       * so the ledger telescopes exactly in any order:
       *   P_mat(post) + DET_RECOIL == P_mat(pre)  (bit-exact). */
      for(int a=0;a<3;a++){
        int sm=nbi(s,a,-1);
        DET_RECOIL[a]+=peierls_link_mom(0,s,a)+peierls_link_mom(0,sm,a)
                      +peierls_link_mom(1,s,a)+peierls_link_mom(1,sm,a);}
      grid[s].rhoDamp[0]+=2*e0;grid[s].rhoDamp[1]+=2*e1;
      for(int u=0;u<8;u++){
        grid[s].psi[u]=0;grid[s].psi1[u]=0;}
      grid[s].heat-=(int32_t)need;
      int64_t remc=need*W_QUANT-def+(ew>E_res?ew-E_res:0);
      book_wave_dh(s,-remc);
      DET_LATCHED+=E_res;ENT_DET+=E_res;
      /* M8.1: kick angle derived from the settled ledger — the
       * funded fraction def/E_res times a QUARTER turn.  dc_coin
       * counts 1/256 turns, so ang=64 is the sin peak (maximal
       * bath emission) and the [0,64] leg is strictly monotone in
       * funding: a click the bath didn't pay for (def=0) cannot
       * touch the record, a fully bath-funded click (def=E_res)
       * erases maximally.  (def*128/E_res was inverted — ang=128
       * is pi where sin=0, so 100% funding produced zero
       * collapse.) */
      if(ang>0)
        for(int slot=0;slot<WDC_MAX;slot++)
          if(WDC_SITE[slot]==s){
            int64_t ev=(int64_t)dc_kick_nbr(WDC[slot],
              (uint32_t)(s^((uint32_t)(TICK+1)*2654435761u)),
              2,ang,0,8);
            ENT_DESC+=ev;WDC_KICK[slot]+=ev+ang;}}
    else{ /* WALL_WP — M11 which-path sensor: identical funding
       * settlement but NON-absorbing: psi stays, the wave rides
       * on, and only the branch's path-coherence record is kicked.
       * Ledger: no wave energy leaves, so the drawn heat is what
       * latches (need*W_QUANT, not E_res) — resid stays exact. */
      grid[s].heat-=(int32_t)need;
      DET_LATCHED+=need*W_QUANT;ENT_DET+=need*W_QUANT;
      if(ang>0)
        for(int slot=0;slot<WDC_MAX;slot++)
          if(WDC_SITE[slot]==s){
            int64_t ev=(int64_t)dc_kick_nbr(WDC_PATH[slot],
              (uint32_t)(s^((uint32_t)(TICK+1)*2654435761u)),
              2,ang,0,8);
            ENT_DESC+=ev;WDC_PATH_EV[slot]+=ev;}}
    if(!grid[s].detClicks)
      grid[s].detFirstTick=(uint32_t)(TICK+1);
    grid[s].detClicks++;grid[s].detDead=(uint16_t)DET_DEAD;
  PROC_END}
/* embedded beat counters + Dirac clock transmitter (post-Maxwell).
 * xi2 = Im(2 L^dag R) is the packet's internal beat: at rest on a
 * pure-L seed it swings +-sin(2 mu alpha t) with zero DC — the
 * local clock signal a WALL_TX_DIRAC site broadcasts into J_z. */
static void clk_phase(void){
  PROC_SITES
    int w=grid[s].wall;
    if(!(w&0x0E))continue;
    if(w&(WALL_TX_DIRAC|WALL_CLK_DIRAC)){
      const int32_t*p=grid[s].psi;
      int has=0;for(int u=0;u<8;u++)has|=p[u];
      if(!has){p=grid[s].psi1;
        for(int u=0;u<8;u++)has|=p[u];}
      int64_t xi2=0;
      if(has)
        xi2=2*((int64_t)p[0]*p[5]-(int64_t)p[1]*p[4]
              +(int64_t)p[2]*p[7]-(int64_t)p[3]*p[6]);
      if(w&WALL_TX_DIRAC){
        /* SET (not +=): the site rewrites its drive current from
         * the tick's xi2 sample; the J-clear skips TX sites so the
         * deposit survives until the next Maxwell pass consumes
         * it exactly once.  The 2-tap FIR (xi2 + xi2_prev)/2 is a
         * band-limited antenna — its notch at w=pi kills the
         * tick-scale integer-jitter mode that derivative-coupled
         * radiation would otherwise amplify over the slow beat. */
        /* M7.1: txPrev is int32 — store the POST-shift tap, not
         * raw Q2.40 xi2 (~1e12 silently wrapped every tick). */
        int32_t jcur=(int32_t)sshift64(xi2,TX_SHIFT);
        int64_t j=sshift64((int64_t)jcur+grid[s].txPrev,1);
        grid[s].txPrev=jcur;
        grid[s].J[2]=(int32_t)
          (j>INT32_MAX?INT32_MAX:j<INT32_MIN?INT32_MIN:j);}
      if(w&WALL_CLK_DIRAC){
        int32_t sig=(int32_t)sshift64(xi2,20);
        if(TICK>0&&grid[s].clkPrev<=0&&sig>0)grid[s].clkBeats++;
        grid[s].clkPrev=sig;}}
    if(w&WALL_CLK_EM){
      /* receiving antenna, same 2-tap FIR as the transmitter —
       * finite-bandwidth readout; otherwise the lattice's
       * w=pi parasitic propagation mode dominates the count.
       * txPrev doubles as the raw-E FIR state on rx sites. */
      /* M7.1: int64 sum + sshift64 — the raw int32 >>1 biased
       * negative sums toward -inf and could overflow on |E| big */
      int32_t sig=(int32_t)
        sshift64((int64_t)grid[s].E[2]+grid[s].txPrev,1);
      grid[s].txPrev=grid[s].E[2];
      if(TICK>0&&grid[s].clkPrev<=0&&sig>0)grid[s].clkBeats++;
      grid[s].clkPrev=sig;}
  PROC_END}

// ---------- tick ----------
void weyl_tick(void){
  build_proc();
  /* M6: per-tick j_W scratch — zeroed before the shifts refill it
   * (this tick's residue stays probed until the next YM_ON tick) */
  if(YM_ON)memset(JW,0,(size_t)NSITES*9*sizeof(int32_t));
  /* M9: per-tick charge-blind link-flux scratch — refilled by the
   * shifts, consumed by beta_substep */
  if(G_BETA||DESC_MOBILE)
    memset(T0A,0,(size_t)2*NSITES*3*sizeof(int32_t));
  /* Dirac sector — measure E around the whole phase (all drops
   * book to WHEAT at once, the bravais3 convention) */
  int64_t Ea=wave_E_proc();
  if(DIRAC_EVOLVE){
    if(SU2_ON){
      /* chiral doublet: both species always */
      if(AXC_FORCED<0){
        if(HIGGS_ON)wave_coin_higgs();
        else{wave_coin_f(0);wave_coin_f(1);}
        if(TICKPAR){shift_dispatch_su2(2);shift_dispatch_su2(1);
                    shift_dispatch_su2(0);}
        else       {shift_dispatch_su2(0);shift_dispatch_su2(1);
                    shift_dispatch_su2(2);}
        if(HIGGS_ON)wave_coin_higgs();
        else{wave_coin_f(0);wave_coin_f(1);}}
      else shift_dispatch_su2(AXC_FORCED);}
    else if(HIGGS_ON){
      /* higgs coin wraps the (psi,psi1) doublet; shifts stay
       * abelian per species */
      if(AXC_FORCED<0){
        wave_coin_higgs();
        for(int sp=0;sp<2;sp++){
          if(TICKPAR){shift_dispatch(2,sp);shift_dispatch(1,sp);
                      shift_dispatch(0,sp);}
          else       {shift_dispatch(0,sp);shift_dispatch(1,sp);
                      shift_dispatch(2,sp);}}
        wave_coin_higgs();}
      else for(int sp=0;sp<2;sp++)shift_dispatch(AXC_FORCED,sp);}
    else{
      int nsp=SPEC2_ON?2:1;
      for(int sp=0;sp<nsp;sp++){
        if(AXC_FORCED<0){
          wave_coin_f(sp);
          if(TICKPAR){shift_dispatch(2,sp);shift_dispatch(1,sp);
                      shift_dispatch(0,sp);}
          else       {shift_dispatch(0,sp);shift_dispatch(1,sp);
                      shift_dispatch(2,sp);}
          wave_coin_f(sp);}
        else shift_dispatch(AXC_FORCED,sp);}}
    /* M9: real link-upwind gravitomagnetic drag AFTER the Strang
     * shifts (axis order reversed on odd ticks like the shifts).
     * AXC_FORCED restricts to the same axis the cert exercises. */
    if(LAPSE_ON&&BETA_LIVE){
      int nsp=(SU2_ON||HIGGS_ON||SPEC2_ON)?2:1;
      for(int sp=0;sp<nsp;sp++){
        if(AXC_FORCED>=0)wave_advect_beta(AXC_FORCED,sp);
        else if(TICKPAR){wave_advect_beta(2,sp);
                         wave_advect_beta(1,sp);
                         wave_advect_beta(0,sp);}
        else{wave_advect_beta(0,sp);wave_advect_beta(1,sp);
             wave_advect_beta(2,sp);}}}
    lt_accum();
    /* quantize link-current remainders -> integer J_Dirac
     * (j_couple: deposit into grid J consumed by mx_substep;
     *  bank stays sub-quantum so divE = rho holds bit-exact) */
    if(J_COUPLE){
      int64_t Q=jquant();
      PROC_SITES
        for(int a=0;a<3;a++){
          int64_t jr=grid[s].jRem[a];
          int64_t dj=jr/Q;            /* C trunc-to-0, sign-sym */
          if(dj){
            grid[s].jRem[a]=jr-dj*Q;
            int64_t j=(int64_t)grid[s].J[a]+dj;
            grid[s].J[a]=(int32_t)
              (j>INT32_MAX?INT32_MAX:j<INT32_MIN?INT32_MIN:j);}}
      PROC_END}}
  int64_t dE=Ea-wave_E_proc();
  WHEAT+=dE;if(dE<0)MINTS++;if(dE<MINDE)MINDE=dE;
  /* M7: bath-funded click detectors settle after the wave booking
   * so each click's absorbed energy is claimed by DET_LATCHED +
   * the rem/heat settlement, not by WHEAT. */
  /* v5.4: microcanonical thermal bath — after WHEAT closes (the
   * demon ledger only trades heat/waveRem <-> H_em, never the wave
   * partition) and before desc_hop_phase so THERM_DH is fresh for
   * same-tick carrier aging; loops radiate in this tick's mx pass. */
  if(THERM_ON)therm_phase();
  /* M10: flux-guided carriers hop after the Dirac shifts + beta
   * advection filled T0A, and before det_phase so a carrier that
   * lands on a WALL_DET site this tick is present when the click
   * fires its funded bath kick. */
  if(DESC_MOBILE)desc_hop_phase();
  if(DET_ON)det_phase();
  /* v5.3: funded annihilation — after the wave booking is closed
   * (annihilated norm is claimed by H_em + waveRem, not WHEAT) and
   * before the Maxwell pass so the E loop radiates this tick. */
  if(ANNIH_ON)annih_phase();
  /* Maxwell sector */
  if(EM_EVOLVE){mx_substep(0);mx_substep(1);}
  /* v5.1: funded vacuum breakdown — after the Ampere ledger is
   * fully booked so the pair channel reads the tick's final E. */
  if(SCHW_ON)schwinger_phase();
  /* Yang-Mills + Higgs sector (M5) */
  if(YM_ON){ym_substep(0);ym_substep(1);}
  /* M6 dynamical lapse (W23): matter density relaxes alpha */
  if(LAPSE_ON&&G_GRAV)grav_substep();
  /* M9: momentum flux relaxes the link cadence bias (same causal
   * solvency discipline — runs after the lapse so the grav ledger
   * is fully booked before beta writes into waveRem) */
  if(LAPSE_ON&&G_BETA)beta_substep();
  /* M7: exact heat conduction + instrument passes (post-Maxwell:
   * CLK_EM reads the tick's E_z, TX's J_z lands next tick). */
  if(HEAT_COND)heat_cond_phase();
  if(INST_N)clk_phase();
  if(!EM_COIL)
    for(int s=0;s<NSITES;s++){
      if(grid[s].wall&WALL_TX_DIRAC)continue; /* M7: clock
        transmitters hold a persistent driven current — clearing
        it would mute the broadcast before Maxwell sees it */
      grid[s].J[0]=grid[s].J[1]=grid[s].J[2]=0;}
  rescan_live();
  TICK++;TICKPAR^=1;}

// ---------- M3: desc_clean bridge (W11) ----------
/* Wavepacket-attached descriptor carriers: a small side-table of
 * packed desc_clean records bound to lattice sites. decoh_clock=0
 * fires one bath kick per call (lab-encounter rate); decoh_clock=1
 * accrues the site's local |coh| proper-time density and fires one
 * kick per full 1<<20 accrued — a boosted carrier decoheres at the
 * 1/gamma proper-time rate, not the lab rate.  The WDC_* tables
 * are declared near the statics (the M7 detector pass reads
 * WDC_SITE for bath-kick coupling). */
int64_t weyl_coh_site(int x,int y,int z){
  /* local proper-time density |coh| = |2<L†R>| / |psi|^2 at one
   * site, normalized to Q1.20 (rest coherent wave -> 1<<20,
   * boosted wave -> ~(1/gamma)<<20; the 1/gamma track of W5g). */
  int s=IDX(x&NXM,y&NYM,z&NZM);
  const int32_t*p=grid[s].psi;
  int64_t xr2=2*((int64_t)p[0]*p[4]+(int64_t)p[1]*p[5]
                +(int64_t)p[2]*p[6]+(int64_t)p[3]*p[7]);
  int64_t xi2=2*((int64_t)p[0]*p[5]-(int64_t)p[1]*p[4]
                +(int64_t)p[2]*p[7]-(int64_t)p[3]*p[6]);
  int64_t n2=0;for(int u=0;u<8;u++)n2+=(int64_t)p[u]*p[u];
  if(!n2)return 0;
  int64_t ar=ss64(xr2,20),ai=ss64(xi2,20);
  int64_t mag=(int64_t)isqrt64((uint64_t)(ar*ar)+(uint64_t)(ai*ai));
  int64_t nq=ss64(n2,20);
  if(!nq)return 0;
  return (mag*(1<<20))/nq;}
/* species-aware |coh| at a raw site index (same formula as
 * weyl_coh_site, scaled by alpha>>20 at the caller under LAPSE_ON). */
static int64_t coh_site_sp(int sp,int s){
  const int32_t*p=PSIP(sp,s);
  int64_t xr2=2*((int64_t)p[0]*p[4]+(int64_t)p[1]*p[5]
                +(int64_t)p[2]*p[6]+(int64_t)p[3]*p[7]);
  int64_t xi2=2*((int64_t)p[0]*p[5]-(int64_t)p[1]*p[4]
                +(int64_t)p[2]*p[7]-(int64_t)p[3]*p[6]);
  int64_t n2=0;for(int u=0;u<8;u++)n2+=(int64_t)p[u]*p[u];
  if(!n2)return 0;
  int64_t ar=ss64(xr2,20),ai=ss64(xi2,20);
  int64_t mag=(int64_t)isqrt64((uint64_t)(ar*ar)+(uint64_t)(ai*ai));
  int64_t nq=ss64(n2,20);
  if(!nq)return 0;
  return (mag*(1<<20))/nq;}

/* M10: flux-guided carrier transport — carriers hop at most one
 * site per tick along the local T_0a streamline of their species
 * (plus stored beta when LAPSE_ON), collide locally for armed
 * Bell swaps, and age from the warm sites they actually cross. */
static int32_t desc_overlap_int(int s0,int s1);  /* fwd: M11 */

/* M16: canonical Z2 link-parity algebra (Ball / Verstraete-Cirac).
 * Port order p in 0..5 at each vertex: +x,-x,+y,-y,+z,-z — even p is
 * the outbound +a link of v, odd p the inbound +a link of nbi(v,a,-1).
 * One bit per undirected link (Z2L[base]>>a) so endpoints can never
 * desync.  All hop-parity reads are O(1) and strictly local. */
static inline uint8_t z2_port_get(int s,int port){
  int a=port>>1;
  int base=(port&1)?nbi(s,a,-1):s;
  return (Z2L[base]>>a)&1u;}
static inline void z2_link_flip(int s_from,int a,int dir){
  int base=(dir>0)?s_from:nbi(s_from,a,-1);
  Z2L[base]^=(uint8_t)(1u<<a);}
static inline uint8_t z2_lower_xor(int v,int port){
  uint8_t acc=0;
  for(int q=0;q<port;q++)acc^=z2_port_get(v,q);
  return acc;}
/* oriented hop parity for s_from -> s_to along axis a, dir +-1.
 * dir<0 also XORs the crossed link itself (Z_e X_e vs X_e) so
 * head-on fermion swaps on one link anticommute. */
static inline uint8_t z2_hop_parity(int s_from,int s_to,int a,int dir){
  int pu=(a<<1)|(dir<0?1:0);
  int pv=pu^1;
  uint8_t p=z2_lower_xor(s_from,pu)^z2_lower_xor(s_to,pv);
  if(dir<0)p^=z2_port_get(s_from,pu);
  return p&1u;}
/* |amp| (0..DC_Q14) of the zero-bath-tag Z-block component of a
 * packed WDC_PATH record — path indistinguishability for v_path. */
static int32_t dc_clean_amp_z(const uint8_t *packed){
  DCRec r;dc_unpack(packed,&r);
  int64_t acc=0;
  for(int i=0;i<r.n;i++){
    if(r.t[i].blk!=2)continue;
    int ok=1;
    for(int k=0;k<r.nt;k++){
      if(!r.dict[k])continue;
      if(((r.t[i].w>>(2*k))&3)!=0&&r.dict[k]>=DC_BATH){ok=0;break;}}
    if(ok)acc+=(int64_t)(r.t[i].amp<0?-(int64_t)r.t[i].amp:r.t[i].amp);}
  if(acc>DC_Q14)acc=DC_Q14;
  return (int32_t)acc;}
/* trial i-then-j exchange parity on the live Z2L snapshot: reads
 * carrier i's last committed arrival hop, commits i's Z2L toggles
 * iff fermionic, then reads j's arrival hop.  Caller restores Z2L
 * with ex_unflip(i).  Last-arrival hops (WDC_LA_*) keep stationary-
 * target scattering identical to moving-pair exchange. */
static uint8_t ex_pair_parity(int i,int j){
  uint8_t p=0;
  if(WDC_LA_A[i]>=0)
    p^=z2_hop_parity(WDC_LA_S[i],WDC_SITE[i],WDC_LA_A[i],WDC_LA_D[i]);
  if(WDC_STAT[i]==-1&&WDC_LA_A[i]>=0)
    z2_link_flip(WDC_LA_S[i],WDC_LA_A[i],WDC_LA_D[i]);
  if(WDC_LA_A[j]>=0)
    p^=z2_hop_parity(WDC_LA_S[j],WDC_SITE[j],WDC_LA_A[j],WDC_LA_D[j]);
  return p;}
static void ex_unflip(int i){
  if(WDC_STAT[i]==-1&&WDC_LA_A[i]>=0)
    z2_link_flip(WDC_LA_S[i],WDC_LA_A[i],WDC_LA_D[i]);}

static void desc_hop_phase(void){
  for(int i=0;i<WDC_MAX;i++)WDC_PREV[i]=WDC_SITE[i];
  if(EXCH_ON)for(int i=0;i<WDC_MAX;i++){
    WDC_HOP_A[i]=-1;WDC_HOP_D[i]=0;WDC_HOP_M[i]=0;}
  for(int i=0;i<WDC_MAX;i++){
    int s=WDC_SITE[i];if(s<0)continue;
    int sp=WDC_SP[i];
    if(WDC_SIB[i]>=0||(EXCH_ON&&WDC_STAT[i]!=0))
      WDC_AGE[i]++;                   /* M11 arm clock / M16 exchange */
    const int32_t*p=PSIP(sp,s);
    int64_t n2=0;for(int u=0;u<8;u++)n2+=(int64_t)p[u]*p[u];
    int64_t rho=ss64(n2,20);
    if(!rho)continue;                 /* stalls in empty vacuum */
    int x=s%NX,y=(s/NX)%NY,z=s/(NX*NY);
    int c3[3]={x,y,z};
    for(int a=0;a<3;a++){
      int sm=a==0?IDX((x+NX-1)&NXM,y,z)
          :a==1?IDX(x,(y+NY-1)&NYM,z):IDX(x,y,(z+NZ-1)&NZM);
      int64_t fa=((int64_t)T0A[sp*NSITES+s][a]
                 +T0A[sp*NSITES+sm][a])/2;
      int64_t va=(fa*(1<<20))/rho;
      if(LAPSE_ON&&BETA_LIVE)va+=grid[s].beta[a];
      if(va>(1<<20))va=1<<20;
      if(va<-(1<<20))va=-(1<<20);
      WDC_REM[i][a]+=va;
      if(WDC_REM[i][a]>=(1<<20)){WDC_REM[i][a]-=1<<20;
        /* M11: +a hop crosses the CURRENT position's outbound +a
         * link (U forward) — read IDX(c3) before stepping so a
         * diagonal multi-axis hop traces exact sequential edges */
        int so=IDX(c3[0],c3[1],c3[2]);
        if(WDC_SIB[i]>=0||(EXCH_ON&&WDC_STAT[i]!=0))
          WDC_PHASE[i]+=QSIGN[sp]*grid[so].A[a];
        c3[a]=(c3[a]+1)&(a==0?NXM:a==1?NYM:NZM);DESC_HOPS++;
        if(EXCH_ON){
          WDC_HOP_A[i]=a;WDC_HOP_D[i]=1;
          WDC_HOP_M[i]|=(uint8_t)(1u<<a);
          WDC_LA_A[i]=a;WDC_LA_D[i]=1;WDC_LA_S[i]=so;
          /* M16 sub-pass A: accrue the crossed link's holonomy bit
           * on the pre-commit Z2L snapshot (toggles deferred to
           * sub-pass C); the JW-string ports are the commutator
           * gadget, not path holonomy. */
          if(!WDC_EX_DONE[i])
            WDC_Z2[i]^=z2_port_get(so,a<<1);}}
      else if(WDC_REM[i][a]<=-(1<<20)){WDC_REM[i][a]+=1<<20;
        int so=IDX(c3[0],c3[1],c3[2]);
        c3[a]=(c3[a]-1)&(a==0?NXM:a==1?NYM:NZM);DESC_HOPS++;
        int sn=IDX(c3[0],c3[1],c3[2]);
        /* M11: -a hop crosses the DESTINATION's +a link with U*
         * (backward) — read IDX(c3) after stepping */
        if(WDC_SIB[i]>=0||(EXCH_ON&&WDC_STAT[i]!=0))
          WDC_PHASE[i]-=QSIGN[sp]*grid[sn].A[a];
        if(EXCH_ON){WDC_HOP_A[i]=a;WDC_HOP_D[i]=-1;
          WDC_HOP_M[i]|=(uint8_t)((1u<<a)|(1u<<(a+3)));
          WDC_LA_A[i]=a;WDC_LA_D[i]=-1;WDC_LA_S[i]=so;
          if(!WDC_EX_DONE[i])
            WDC_Z2[i]^=z2_port_get(so,(a<<1)|1);}}}
    WDC_SITE[i]=IDX(c3[0],c3[1],c3[2]);}
  /* collision-gated local Bell swap: site coincidence OR head-on
   * link exchange in the same tick (the -x and +x movers cross) */
  for(int i=0;i<WDC_MAX;i++)for(int j=i+1;j<WDC_MAX;j++){
    if(WDC_SITE[i]<0||WDC_SITE[j]<0)continue;
    if(!WDC_ARM[i]||!WDC_ARM[j])continue;
    if(WDC_SWAPPED[i]||WDC_SWAPPED[j])continue;
    if(WDC_SITE[i]!=WDC_SITE[j]&&
       !(WDC_PREV[i]==WDC_SITE[j]&&WDC_PREV[j]==WDC_SITE[i]))
      continue;
    DCRec rI,rJ;dc_unpack(WDC[i],&rI);dc_unpack(WDC[j],&rJ);
    dc_cnot(&rI,&rJ);dc_hadamard(&rI);
    dc_pack(WDC[i],&rI);dc_pack(WDC[j],&rJ);
    WDC_SWAPPED[i]=WDC_SWAPPED[j]=1;DESC_SWAPS++;}
  /* M16 sub-pass B: first-contact two-body exchange — the sign is
   * measured by the LOCAL Z2L hop commutator (i-then-j vs j-then-i),
   * never branched off the species label; spin overlap comes from
   * the carrier records' SU(2) SWAP expectation and path
   * indistinguishability from the WDC_PATH clean-tag amplitude. */
  if(EXCH_ON)for(int i=0;i<WDC_MAX;i++){
    if(WDC_SITE[i]<0||WDC_STAT[i]==0)continue;
    for(int j=i+1;j<WDC_MAX;j++){
      if(WDC_SITE[j]<0||WDC_STAT[j]!=WDC_STAT[i])continue;
      if(WDC_EX_DONE[i]||WDC_EX_DONE[j])continue;
      if(WDC_AGE[i]<1||WDC_AGE[j]<1)continue;
      if(WDC_PREV[i]==WDC_PREV[j])continue;
      if(WDC_SITE[i]!=WDC_SITE[j]&&
         !(WDC_PREV[i]==WDC_SITE[j]&&WDC_PREV[j]==WDC_SITE[i]))
        continue;
      /* eta_z2 from the live link commutator (Z2L restored both
       * orderings) — slot-order independent */
      uint8_t p_ij=ex_pair_parity(i,j);ex_unflip(i);
      uint8_t p_ji=ex_pair_parity(j,i);ex_unflip(j);
      int32_t eta_z2=((p_ij^p_ji)&1u)?-1:1;
      if(getenv("W37DBG"))
        fprintf(stderr,"EXC t=%lld i=%d j=%d si=%d sj=%d prev=%d,%d "
          "LAi=(%d->%d,a%d,d%d) LAj=(%d->%d,a%d,d%d) "
          "pij=%d pji=%d eta=%d Z2=%d,%d PH=%lld,%lld\n",
          (long long)TICK,i,j,WDC_SITE[i],WDC_SITE[j],
          WDC_PREV[i],WDC_PREV[j],
          WDC_LA_S[i],WDC_SITE[i],WDC_LA_A[i],WDC_LA_D[i],
          WDC_LA_S[j],WDC_SITE[j],WDC_LA_A[j],WDC_LA_D[j],
          p_ij,p_ji,(int)eta_z2,WDC_Z2[i],WDC_Z2[j],
          (long long)WDC_PHASE[i],(long long)WDC_PHASE[j]);
      DCRec ri,rj;dc_unpack(WDC[i],&ri);dc_unpack(WDC[j],&rj);
      int32_t cab=dc_corr_blk(&ri,0,&rj,0)+dc_corr_blk(&ri,1,&rj,1)
                +dc_corr_blk(&ri,2,&rj,2);
      int32_t e_swap=(DC_Q14+cab)/2;
      if(e_swap>DC_Q14)e_swap=DC_Q14;
      if(e_swap<-DC_Q14)e_swap=-DC_Q14;
      int32_t v_path=(int32_t)(((int64_t)dc_clean_amp_z(WDC_PATH[i])
        *(int64_t)dc_clean_amp_z(WDC_PATH[j]))/DC_Q14);
      if(getenv("W37DBG"))
        fprintf(stderr,"    cab=%d e=%d v=%d\n",
          (int)cab,(int)e_swap,(int)v_path);
      int dphi=(int)(ss64(WDC_PHASE[i]-WDC_PHASE[j],EMCS));
      dphi+=((WDC_Z2[i]^WDC_Z2[j])&1u)?PHASE_P/2:0;
      int32_t c_phi=LUT_C[dphi&(PHASE_P-1)];
      int64_t term=(int64_t)eta_z2*v_path*e_swap;
      term=(term/DC_Q14)*c_phi/SWS;
      int32_t p_bunch=(int32_t)((DC_Q14+(int32_t)term)/2);
      WDC_EX_BUNCH[i]=WDC_EX_BUNCH[j]=p_bunch;
      WDC_EX_ANTI[i]=WDC_EX_ANTI[j]=DC_Q14-p_bunch;
      WDC_EX_DONE[i]=WDC_EX_DONE[j]=1;EXCH_EVENTS++;}}
  /* M11 sibling recombination: branches reunite on the same site
   * or by head-on link crossing — read the indistinguishability
   * overlap and the accrued Peierls phase difference, fold into
   * the (1 +- V cos dphi)/2 port weights, keep the more-kicked
   * spin record, detach the sibling's ride (path record kept). */
  for(int i=0;i<WDC_MAX;i++){
    int j=WDC_SIB[i];
    if(j<0||j<=i)continue;
    if(WDC_MERGED[i]||WDC_MERGED[j])continue;
    if(WDC_AGE[i]<1||WDC_AGE[j]<1)continue;
    if(WDC_SITE[i]<0||WDC_SITE[j]<0)continue;
    if(WDC_PREV[i]==WDC_PREV[j])continue;
    /* ^ first-contact guard: siblings co-sitting at the split site
     * since birth share PREV every tick — no merge until the arms
     * have actually separated and re-collided. */
    if(WDC_SITE[i]!=WDC_SITE[j]&&
       !(WDC_PREV[i]==WDC_SITE[j]&&WDC_PREV[j]==WDC_SITE[i]))
      continue;
    int32_t v=desc_overlap_int(i,j);
    int idx=(int)((uint64_t)
      ss64(WDC_PHASE[j]-WDC_PHASE[i],EMCS)&(PHASE_P-1));
    int64_t c=LUT_C[idx];
    LAST_VIS_Q14=v<0?-v:v;
    LAST_PORT0_Q14=(DC_Q14+(int32_t)((int64_t)v*c/SWS))/2;
    LAST_PORT1_Q14=DC_Q14-LAST_PORT0_Q14;
    if(WDC_KICK[j]>WDC_KICK[i])memcpy(WDC[i],WDC[j],DC_BYTES);
    WDC_SITE[j]=-1;               /* path record survives */
    WDC_MERGED[i]=WDC_MERGED[j]=1;DESC_MERGES++;}
  /* internal warm-bath proper-time aging: the carrier picks up
   * kicks only from actual warm sites it sits on — no external
   * weyl_desc_tick driver needed; cold vacuum fires zero kicks */
  if(DESC_BATH_SH>0){
    for(int i=0;i<WDC_MAX;i++){
      int s=WDC_SITE[i];if(s<0)continue;
      int h=grid[s].heat;if(!h)continue;
      int64_t coh=coh_site_sp(WDC_SP[i],s);
      if(LAPSE_ON)coh=ss64(coh*grid[s].alpha,20);
      WDC_ACC[i]+=coh;
      while(WDC_ACC[i]>=(1<<20)){
        WDC_ACC[i]-=1<<20;
        int ang=h>>(DESC_BATH_SH-1);if(ang>64)ang=64;
        if(ang>0){
          int64_t ev=(int64_t)dc_kick_nbr(WDC[i],
            (uint32_t)(s^((uint32_t)(TICK+1)*2654435761u)),
            2,ang,0,8);
          ENT_DESC+=ev;WDC_KICK[i]+=ev+ang;}}}}
  /* v5.4 dial-free thermal aging: when the microcanonical bath is
   * on and the authored DESC_BATH_SH dial is off, a carrier picks
   * up kick angle proportional to THIS tick's committed thermal
   * exchange |dH| at its site, scaled by the carrier's proper-time
   * rate (coh) against its own local wave energy — Q1.20 accrual,
   * 64 = quarter-turn cap (the W28/W31b angle convention). */
  if(THERM_ON&&DESC_BATH_SH==0){
    for(int i=0;i<WDC_MAX;i++){
      int s=WDC_SITE[i];if(s<0)continue;
      int64_t dh=THERM_DH[s];if(!dh)continue;
      int sp=WDC_SP[i];
      const int32_t*p=PSIP(sp,s);
      int64_t ew=0;for(int u=0;u<8;u++)ew+=(int64_t)p[u]*p[u];
      if(!ew)continue;
      int64_t coh=coh_site_sp(sp,s);
      if(LAPSE_ON)coh=ss64(coh*grid[s].alpha,20);
      int64_t den=ew+dh;
      int sh=0;while((den>>sh)>=(1LL<<36))sh++;
      int64_t d_q20=(coh*64*(dh>>sh))/(den>>sh);
      WDC_ACC[i]+=d_q20;
      if(WDC_ACC[i]>=SWS){
        int ang=(int)(WDC_ACC[i]>>20);
        if(ang>64)ang=64;
        WDC_ACC[i]-=(int64_t)ang<<20;
        int64_t ev=(int64_t)dc_kick_nbr(WDC[i],
          (uint32_t)(s^((uint32_t)(TICK+1)*2654435761u)),
          2,ang,0,8);
        ENT_DESC+=ev;WDC_KICK[i]+=ev+ang;
        /* M16: exchange carriers age their WDC_PATH coherence tag
         * on the same committed |dH| — zero authored aging dial */
        if(EXCH_ON&&WDC_STAT[i]!=0){
          uint64_t evp=dc_kick_nbr(WDC_PATH[i],
            (uint32_t)(s^((uint32_t)(TICK+1)*40503u)),
            2,ang,0,8);
          WDC_PATH_EV[i]+=(int64_t)evp;ENT_DESC+=evp;}}}}
  /* M16 sub-pass C: commit fermion Z2L link toggles for every axis
   * hopped this tick (bosons toggle nothing — their hops commute) */
  if(EXCH_ON)for(int i=0;i<WDC_MAX;i++)
    if(WDC_STAT[i]==-1){
      int pp=WDC_PREV[i],c3[3]={pp%NX,(pp/NX)%NY,pp/(NX*NY)};
      for(int a=0;a<3;a++)if(WDC_HOP_M[i]&(1u<<a)){
        int dd=(WDC_HOP_M[i]>>(a+3))&1?-1:1;
        z2_link_flip(IDX(c3[0],c3[1],c3[2]),a,dd);EXCH_Z2_FLIPS++;
        c3[a]=(c3[a]+dd)&(a==0?NXM:a==1?NYM:NZM);}}
}

int weyl_desc_attach(int slot,int x,int y,int z){
  if(slot<0||slot>=WDC_MAX)return -1;
  WDC_SITE[slot]=IDX(x&NXM,y&NYM,z&NZM);WDC_ACC[slot]=0;
  WDC_SP[slot]=0;WDC_SWAPPED[slot]=0;WDC_ARM[slot]=0;
  WDC_REM[slot][0]=WDC_REM[slot][1]=WDC_REM[slot][2]=0;
  WDC_SIB[slot]=-1;WDC_PHASE[slot]=0;WDC_PATH_EV[slot]=0;
  WDC_KICK[slot]=0;WDC_AGE[slot]=0;WDC_MERGED[slot]=0;
  WDC_STAT[slot]=0;WDC_Z2[slot]=0;WDC_EX_DONE[slot]=0;
  WDC_EX_BUNCH[slot]=0;WDC_EX_ANTI[slot]=0;
  WDC_HOP_A[slot]=-1;WDC_HOP_D[slot]=0;WDC_HOP_M[slot]=0;
  WDC_LA_A[slot]=-1;WDC_LA_D[slot]=0;WDC_LA_S[slot]=-1;
  memset(WDC[slot],0,DC_BYTES);
  memset(WDC_PATH[slot],0,DC_BYTES);return 0;}
int weyl_desc_attach_s(int slot,int sp,int x,int y,int z){
  int r=weyl_desc_attach(slot,x,y,z);
  if(r)return r;
  WDC_SP[slot]=sp?1:0;return 0;}
void weyl_desc_arm(int slot,int on){
  if(slot<0||slot>=WDC_MAX)return;
  WDC_ARM[slot]=on?1:0;}
int weyl_desc_pos(int slot,int axis){
  if(slot<0||slot>=WDC_MAX||WDC_SITE[slot]<0)return -1;
  int s=WDC_SITE[slot];
  return axis==0?s%NX:axis==1?(s/NX)%NY:s/(NX*NY);}
void weyl_desc_mobile(int on,int bath_sh){
  DESC_MOBILE=on?1:0;DESC_BATH_SH=bath_sh;
  memset(WDC_REM,0,sizeof WDC_REM);}
int64_t weyl_desc_swaps(void){return DESC_SWAPS;}
int64_t weyl_desc_hops(void){return DESC_HOPS;}
uint8_t *weyl_desc_ptr(int slot){
  return slot<0||slot>=WDC_MAX?NULL:WDC[slot];}

/* ---------- M11 branch-tag interferometry (W31) ---------- */
/* indistinguishability overlap of two path records: dc_corr_blk on
 * the coherence block (blk 0) — fixed DC_Q14 denominator, so
 * contractive bath decay is never divided out. */
static int32_t desc_overlap_int(int s0,int s1){
  DCRec r0,r1;
  dc_unpack(WDC_PATH[s0],&r0);dc_unpack(WDC_PATH[s1],&r1);
  return dc_corr_blk(&r0,0,&r1,0);}
int32_t weyl_desc_overlap(int s0,int s1){
  if(s0<0||s0>=WDC_MAX||s1<0||s1>=WDC_MAX)return 0;
  return desc_overlap_int(s0,s1);}
/* conditioned overlap for the quantum eraser: V(m) = <P0.P1> +
 * m*<P0 . (P1 Z_M)> — the ancilla's post-hadamard blk2 word is the
 * conditioned observable. */
int32_t weyl_desc_overlap_cond(int s0,int s1,int s_anc,int m_sgn){
  if(s0<0||s0>=WDC_MAX||s1<0||s1>=WDC_MAX
     ||s_anc<0||s_anc>=WDC_MAX)return 0;
  DCRec r0,r1,rM,rT;
  dc_unpack(WDC_PATH[s0],&r0);dc_unpack(WDC_PATH[s1],&r1);
  dc_unpack(WDC_PATH[s_anc],&rM);
  dc_poly_mul(&r1,0,&rM,2,&rT,0);
  return dc_corr_blk(&r0,0,&r1,0)
       + m_sgn*dc_corr_blk(&r0,0,&rT,0);}
/* split a carrier into sibling branches on two species rails —
 * NOT cloning: both slots hold the same spin record (the carrier
 * is one object in spatial superposition) and share one path
 * birth tag on their own path-coherence records. */
int weyl_desc_split(int src,int sib,int sp0,int sp1,
                    int x,int y,int z){
  if(src<0||src>=WDC_MAX||sib<0||sib>=WDC_MAX||src==sib)return -1;
  int s=IDX(x&NXM,y&NYM,z&NZM);
  memcpy(WDC[sib],WDC[src],DC_BYTES);
  uint16_t lp=dc_birth_tag((uint32_t)s,(uint32_t)(TICK+1));
  dc_commit_z(WDC_PATH[src],1,lp);
  dc_commit_z(WDC_PATH[sib],1,lp);
  WDC_SITE[src]=s;WDC_SP[src]=sp0?1:0;WDC_ACC[src]=0;
  WDC_SITE[sib]=s;WDC_SP[sib]=sp1?1:0;WDC_ACC[sib]=0;
  for(int k=0;k<2;k++){ /* zero M11 per-branch registers on both */
    int sl=k?sib:src;
    WDC_PHASE[sl]=0;WDC_PATH_EV[sl]=0;WDC_KICK[sl]=0;
    WDC_AGE[sl]=0;WDC_MERGED[sl]=0;
    WDC_REM[sl][0]=WDC_REM[sl][1]=WDC_REM[sl][2]=0;
    WDC_SWAPPED[sl]=0;WDC_ARM[sl]=0;}
  WDC_SIB[src]=(int8_t)sib;WDC_SIB[sib]=(int8_t)src;
  return 0;}
uint8_t *weyl_desc_path_ptr(int slot){
  return slot<0||slot>=WDC_MAX?NULL:WDC_PATH[slot];}
/* slot-indexed local ops on path records — the thin export surface
 * for W31c's delayed-choice eraser (dc_* internals stay unexported
 * from the wasm).  op0 mints a fresh ancilla (dc_commit_z, unique
 * birth tag); op1 local cnot ctrl=s0 tgt=s1; op2 local hadamard on
 * s0; op3 funded warm-bath kick on s0 (same ang=64 mode-2 bath kick
 * the W31c thermal arm uses — evictions accrue to PATH_EV+ENT_DESC
 * like a WALL_WP kick).  Inert unless called — parity legs 1-8 and
 * W0-W31 untouched. */
int weyl_desc_path_gate(int op,int s0,int s1){
  if(s0<0||s0>=WDC_MAX||s1<0||s1>=WDC_MAX)return -1;
  if(op==0){dc_commit_z(WDC_PATH[s0],1,
      dc_birth_tag((uint32_t)(9000+s0),(uint32_t)(TICK+1)));
    return 0;}
  if(op==1){DCRec ra,rb;
    dc_unpack(WDC_PATH[s0],&ra);dc_unpack(WDC_PATH[s1],&rb);
    dc_cnot(&ra,&rb);
    dc_pack(WDC_PATH[s0],&ra);dc_pack(WDC_PATH[s1],&rb);
    return 0;}
  if(op==2){DCRec r;dc_unpack(WDC_PATH[s0],&r);
    dc_hadamard(&r);dc_pack(WDC_PATH[s0],&r);return 0;}
  if(op==3){uint64_t ev=dc_kick_nbr(WDC_PATH[s0],
      (uint32_t)(555u^((uint32_t)(TICK+1)*2654435761u)),2,64,0,8);
    WDC_PATH_EV[s0]+=(int64_t)ev;ENT_DESC+=(int64_t)ev;return 0;}
  return -1;}
/* D^2 in Q1.14: bath-tagged term norm (all 3 blocks) + cumulative
 * evictions, over the fresh-record norm 3*Q14^2. */
int32_t weyl_desc_dist2(int slot){
  if(slot<0||slot>=WDC_MAX)return 0;
  DCRec r;dc_unpack(WDC_PATH[slot],&r);
  int64_t bn=0;
  for(int i=0;i<r.n;i++){
    int bath=0;
    for(int k=0;k<r.nt;k++)
      if(r.dict[k]>=DC_BATH&&((r.t[i].w>>(2*k))&3)){bath=1;break;}
    if(bath)bn+=(int64_t)r.t[i].amp*r.t[i].amp;}
  int64_t num=(bn+WDC_PATH_EV[slot])*DC_Q14;
  return (int32_t)(num/(3LL*DC_Q14*DC_Q14));}
int64_t weyl_desc_merges(void){return DESC_MERGES;}
/* ---- M16 (W37) public surface: Z2 link parity + exchange stats ---- */
void weyl_exch_on(int on){
  EXCH_ON=on?1:0;
  if(EXCH_ON){  /* deterministic fresh start on enable */
    if(Z2L)memset(Z2L,0,(size_t)NSITES);
    memset(WDC_Z2,0,sizeof WDC_Z2);
    memset(WDC_EX_BUNCH,0,sizeof WDC_EX_BUNCH);
    memset(WDC_EX_ANTI,0,sizeof WDC_EX_ANTI);
    memset(WDC_EX_DONE,0,sizeof WDC_EX_DONE);
    EXCH_EVENTS=0;EXCH_Z2_FLIPS=0;}}
void weyl_desc_stat(int slot,int stat){
  if(slot<0||slot>=WDC_MAX)return;
  WDC_STAT[slot]=(int8_t)(stat>0?1:stat<0?-1:0);
  WDC_Z2[slot]=0;WDC_EX_DONE[slot]=0;
  WDC_EX_BUNCH[slot]=0;WDC_EX_ANTI[slot]=0;
  memset(WDC_PATH[slot],0,DC_BYTES);
  if(WDC_SITE[slot]>=0)
    dc_commit_z(WDC_PATH[slot],1,
      dc_birth_tag((uint32_t)WDC_SITE[slot],(uint32_t)(TICK+1)));}
void weyl_z2_flip(int x,int y,int z,int a){
  if(!Z2L||a<0||a>2)return;
  Z2L[IDX(x&NXM,y&NYM,z&NZM)]^=(uint8_t)(1u<<a);
  mark_chunk(x&NXM,y&NYM,z&NZM);
  EXCH_Z2_FLIPS++;}
int weyl_z2_get(int x,int y,int z,int a){
  if(!Z2L||a<0||a>2)return 0;
  return (Z2L[IDX(x&NXM,y&NYM,z&NZM)]>>a)&1;}
/* cert/parity probe: read the oriented hop-parity bit on the live
 * Z2L snapshot (no mutation) */
int weyl_z2_hop_parity(int sf,int st,int a,int dir){
  if(!Z2L||sf<0||st<0||sf>=NSITES||st>=NSITES)return 0;
  return z2_hop_parity(sf,st,a,dir>0?1:-1);}
int weyl_desc_ex_bunch(int slot){
  return slot<0||slot>=WDC_MAX?0:WDC_EX_BUNCH[slot];}
int weyl_desc_ex_anti(int slot){
  return slot<0||slot>=WDC_MAX?0:WDC_EX_ANTI[slot];}
int weyl_desc_z2(int slot){
  return slot<0||slot>=WDC_MAX?0:WDC_Z2[slot];}
uint64_t weyl_exch_events(void){return EXCH_EVENTS;}
uint64_t weyl_exch_z2_flips(void){return EXCH_Z2_FLIPS;}
int32_t weyl_desc_vis(void){return LAST_VIS_Q14;}
int32_t weyl_desc_port(int which){
  return which?LAST_PORT1_Q14:LAST_PORT0_Q14;}
int64_t weyl_desc_tick(int slot,uint32_t ni,int mode,int ang,
                       int frame,int wmax){
  if(slot<0||slot>=WDC_MAX||WDC_SITE[slot]<0)return 0;
  if(!DECOH_CLOCK)
    return (int64_t)dc_kick_nbr(WDC[slot],ni,mode,ang,frame,wmax);
  int s=WDC_SITE[slot];
  WDC_ACC[slot]+=weyl_coh_site(s%NX,(s/NX)%NY,s/(NX*NY));
  int64_t ev=0;
  while(WDC_ACC[slot]>=(1<<20)){
    WDC_ACC[slot]-=1<<20;
    ev+=(int64_t)dc_kick_nbr(WDC[slot],ni,mode,ang,frame,wmax);}
  return ev;}
int64_t weyl_desc_norm2(int slot){
  return slot<0||slot>=WDC_MAX?0:dc_norm2(WDC[slot]);}
int weyl_desc_contract(int sA,int fA,int sB,int fB){
  if(sA<0||sA>=WDC_MAX||sB<0||sB>=WDC_MAX)return 0;
  return dc_contract(WDC[sA],fA,WDC[sB],fB);}

// ---------- init ----------
void weyl_init(int nx,int ny,int nz,uint32_t seed){
  if(nx<8||ny<8||nz<8||(nx&(nx-1))||(ny&(ny-1))||(nz&(nz-1)))
    die("dims must be powers of 2 >= 8");
  NX=nx;NY=ny;NZ=nz;NXM=NX-1;NYM=NY-1;NZM=NZ-1;NSITES=NX*NY*NZ;
  CW=NX/CHUNK;CH=NY/CHUNK;CD=NZ/CHUNK;nChunks=CW*CH*CD;
  free(grid);free(PSI2);free(PSI2B);free(E0);
  free(EW0);free(PH0);free(HY0);free(JW);free(HEM0);HEM0=NULL;
  free(THERM_DH);THERM_DH=NULL;
  free(ALP0);ALP0=NULL;
  free(H0);H0=NULL;
  free(DH1);DH1=NULL;
  free(T0A);T0A=NULL;free(BETA0);BETA0=NULL;free(B0S);B0S=NULL;
  free(chunkLive);free(chunkProc);free(procList);
  free(RG);RG=NULL;
  free(Z2L);Z2L=NULL;
  grid=calloc(NSITES,sizeof(NodeState));
  PSI2=calloc((size_t)NSITES*8,sizeof(int32_t));
  PSI2B=calloc((size_t)NSITES*8,sizeof(int32_t));
  E0=calloc((size_t)NSITES*3,sizeof(int32_t));
  EW0=calloc((size_t)NSITES*9,sizeof(int32_t));
  PH0=calloc((size_t)NSITES*4,sizeof(int32_t));
  HY0=calloc((size_t)NSITES,sizeof(int64_t));
  JW=calloc((size_t)NSITES*9,sizeof(int32_t));
  HEM0=calloc((size_t)NSITES,sizeof(int64_t));
  THERM_DH=calloc((size_t)NSITES,sizeof(int64_t));
  ALP0=calloc((size_t)NSITES,sizeof(int32_t));
  DH1=calloc((size_t)NSITES,sizeof(int64_t));
  H0=calloc((size_t)NSITES,sizeof(int32_t));
  T0A=calloc((size_t)2*NSITES*3,sizeof(int32_t));
  Z2L=calloc((size_t)NSITES,1);
  BETA0=calloc((size_t)NSITES*3,sizeof(int32_t));
  B0S=calloc((size_t)NSITES*3,sizeof(int64_t));
  chunkLive=calloc(nChunks,1);chunkProc=calloc(nChunks,1);
  procList=malloc(nChunks*sizeof(int));
  if(!grid||!PSI2||!PSI2B||!E0||!EW0||!PH0||!HY0||!JW||!HEM0||
     !THERM_DH||!Z2L||
     !ALP0||!DH1||!H0||!T0A||!BETA0||!B0S||!chunkLive||!chunkProc||!procList)
    die("alloc");
  free(LUT_C);free(LUT_S);
  build_lut();
  RNG=seed?seed:1;
  RNG^=RNG>>33;RNG*=0xff51afd7ed558ccdull;
  RNG^=RNG>>33;RNG*=0xc4ceb9fe1a85ec53ull;
  RNG|=1;for(int i=0;i<10;i++)xr();
  WHEAT=0;MINDE=0;MINTS=0;AXC_FORCED=-1;TICKPAR=0;TICK=0;
  EM_EVOLVE=0;EM_COIL=0;OPENBOX=0;EMCS=EM_COUPLING_SHIFT;
  WREMHOLD=0;BBOUND=0;CHUNK_ON=1;
  J_COUPLE=0;DIRAC_EVOLVE=1;QSHIFT=27;SPEC2_ON=0;WWORK=0;
  QSIGN[0]=1;QSIGN[1]=1;
  COMPACT_U1=0;DECOH_CLOCK=0;SU2_ON=0;HIGGS_ON=0;
  YM_ON=0;KAPPA_YM=0;LAMBDA_H=0;HVEV_SQ=0;
  LAPSE_ON=0;G_GRAV=0;DAMP_G=0;
  G_BETA=0;DAMP_B=0;BETA_LIVE=0;
  STRICT_THERMO=0;HEAT_COND=0;DET_ON=0;DET_DEAD=4;
  TX_SHIFT=27;DET_QRES=0;DET_QTRIG=0;
  SCHW_ON=0;SCHW_PAIRS=0;SCHW_STARVED=0;SCHW_RATE=SWS/8;
  ANNIH_ON=0;ANNIH_EVENTS=0;ANNIH_BLOCKED=0;ANNIH_EM_TOTAL=0;
  ANNIH_RATE=SWS/2;
  THERM_ON=0;THERM_ACC=0;THERM_REJ=0;

  DET_LATCHED=0;DET_STARVED=0;REFUSED_J=0;INST_N=0;
  DET_RECOIL[0]=DET_RECOIL[1]=DET_RECOIL[2]=0;
  GRAV_STARVED=0;WRMIN=0;
  ENT_COND=0;ENT_GRAV=0;ENT_DET=0;ENT_DESC=0;
  for(int s=0;s<NSITES;s++){
    for(int a=0;a<3;a++){grid[s].W[a][0]=SWS;}
    grid[s].H[0]=SWS;
    /* M6: flat-space defaults — alpha == SWS identity, (alphaC,
     * alphaS) = (SWS,0) is the identity spin rotation. */
    grid[s].alpha=SWS;grid[s].alphaC=SWS;
    grid[s].alphaS=0;grid[s].phiVel=0;
    grid[s].detClicks=0;grid[s].detFirstTick=0;grid[s].detDead=0;
    grid[s].clkBeats=0;grid[s].clkPrev=0;grid[s].txPrev=0;}
  build_clut();build_elut();
  memset(WDC,0,sizeof WDC);memset(WDC_ACC,0,sizeof WDC_ACC);
  memset(WDC_SP,0,sizeof WDC_SP);memset(WDC_REM,0,sizeof WDC_REM);
  memset(WDC_SWAPPED,0,sizeof WDC_SWAPPED);
  memset(WDC_ARM,0,sizeof WDC_ARM);
  memset(WDC_PHASE,0,sizeof WDC_PHASE);
  memset(WDC_PATH,0,sizeof WDC_PATH);
  memset(WDC_PATH_EV,0,sizeof WDC_PATH_EV);
  memset(WDC_KICK,0,sizeof WDC_KICK);
  memset(WDC_AGE,0,sizeof WDC_AGE);
  memset(WDC_MERGED,0,sizeof WDC_MERGED);
  memset(WDC_STAT,0,sizeof WDC_STAT);memset(WDC_Z2,0,sizeof WDC_Z2);
  memset(WDC_EX_BUNCH,0,sizeof WDC_EX_BUNCH);
  memset(WDC_EX_ANTI,0,sizeof WDC_EX_ANTI);
  memset(WDC_EX_DONE,0,sizeof WDC_EX_DONE);
  memset(WDC_HOP_A,0,sizeof WDC_HOP_A);
  memset(WDC_HOP_D,0,sizeof WDC_HOP_D);
  memset(WDC_HOP_M,0,sizeof WDC_HOP_M);
  memset(WDC_LA_A,0,sizeof WDC_LA_A);
  memset(WDC_LA_D,0,sizeof WDC_LA_D);
  memset(WDC_LA_S,0,sizeof WDC_LA_S);
  EXCH_ON=0;EXCH_EVENTS=0;EXCH_Z2_FLIPS=0;
  DESC_MOBILE=0;DESC_BATH_SH=0;DESC_SWAPS=0;DESC_HOPS=0;
  DESC_MERGES=0;LAST_VIS_Q14=0;LAST_PORT0_Q14=0;LAST_PORT1_Q14=0;
  for(int i=0;i<WDC_MAX;i++){WDC_SITE[i]=-1;WDC_SIB[i]=-1;}
  weyl_setmu(0.3);weyl_setmu_s(1,0.3);}

// ---------- scalar / dial API ----------
void weyl_em_evolve(int v){EM_EVOLVE=v?1:0;}
void weyl_em_coil(int v){EM_COIL=v?1:0;}
void weyl_openbox(int v){OPENBOX=v;}
void weyl_emcs(int v){EMCS=v;}
void weyl_chunk(int v){CHUNK_ON=v?1:0;}
void weyl_wave_axis(int a){AXC_FORCED=a;}
void weyl_j_couple(int v){J_COUPLE=v?1:0;}
void weyl_dirac_evolve(int v){DIRAC_EVOLVE=v?1:0;}
void weyl_qshift(int sh){QSHIFT=sh<20?20:sh>36?36:sh;}
void weyl_spec2(int on){SPEC2_ON=on?1:0;}
void weyl_qsign(int sp,int sgn){
  if(sp>=0&&sp<2)QSIGN[sp]=sgn<0?-1:sgn>0?1:0;}
void weyl_compact_u1(int on){COMPACT_U1=on?1:0;}
void weyl_decoh_clock(int v){DECOH_CLOCK=v?1:0;}
void weyl_su2_on(int on){SU2_ON=on?1:0;}
void weyl_higgs_on(int on){HIGGS_ON=on?1:0;}
/* M5: ym_evolve gates the ym_substep pair (bit-identical M1-M4 at
 * 0).  weyl_ym_couple sets the gauge-Higgs link coupling kappa, the
 * Mexican-hat quartic lambda, and the VEV |H|=v (all doubles,
 * stored Q1.20 / Q2.40). */
void weyl_ym_on(int on){YM_ON=on?1:0;
  if(JW)memset(JW,0,(size_t)NSITES*9*sizeof(int32_t));}
void weyl_ym_couple(double kappa,double lambda,double vev){
  KAPPA_YM=(int64_t)llrint(kappa*SWS);
  LAMBDA_H=(int64_t)llrint(lambda*SWS);
  int64_t vv=(int64_t)llrint(vev*SWS);HVEV_SQ=vv*vv;}
int  weyl_em_get(int what){
  return what==0?EM_EVOLVE:what==1?EM_COIL:what==2?OPENBOX:
         what==3?EMCS:what==4?CHUNK_ON:what==5?J_COUPLE:
         what==6?DIRAC_EVOLVE:what==7?QSHIFT:what==8?SPEC2_ON:
         what==9?QSIGN[0]:what==10?QSIGN[1]:
         what==11?COMPACT_U1:what==12?DECOH_CLOCK:
         what==13?SU2_ON:what==14?HIGGS_ON:what==15?YM_ON:
         what==16?LAPSE_ON:
         what==18?STRICT_THERMO:what==19?HEAT_COND:
         what==20?DET_ON:what==21?TX_SHIFT:
         what==22?(G_BETA!=0?1:0):what==23?DESC_MOBILE:
         what==24?SCHW_ON:what==25?ANNIH_ON:what==26?THERM_ON:
         what==27?EXCH_ON:-1;}
int  weyl_proc_count(void){return nProc;}
int  weyl_nchunks(void){return nChunks;}
void weyl_seal_reset(void){WHEAT=0;MINDE=0;MINTS=0;WREMHOLD=0;
  ENT_COND=0;ENT_GRAV=0;ENT_DET=0;ENT_DESC=0;}

// ---------- field access ----------
/* BOOKING SPLIT (documented asymmetry): psi writes book o^2-n^2 into
 * WHEAT so E_wave + WHEAT stays sealed THROUGH seeds — wave_heat() can
 * read negative right after seeding (injection, not dissipation);
 * call weyl_seal_reset() for a nonnegative-heat baseline.  ae_set /
 * j_add are deliberately RAW (no waveRem/H_EM bookkeeping) so certs
 * take the EM invariant baseline post-seed. */
void weyl_psi_set_s(int sp,int x,int y,int z,int i,int v){
  if(i<0||i>7||(sp!=0&&sp!=1))return;
  int s=IDX(x&NXM,y&NYM,z&NZM);
  int32_t*f=PSIP(sp,s);
  int64_t o=f[i];
  f[i]=cl32(v);
  int64_t n=f[i];
  WHEAT+=o*o-n*n;                 // booked: E+WHEAT stays constant
  grid[s].rhoDamp[sp]+=2*(o*o-n*n);   // same move in doubled units
  mark_chunk(x,y,z);}
void weyl_psi_set(int x,int y,int z,int i,int v){
  weyl_psi_set_s(0,x,y,z,i,v);}
int weyl_psi_get_s(int sp,int x,int y,int z,int i){
  if(i<0||i>7||(sp!=0&&sp!=1))return 0;
  return PSIP(sp,IDX(x&NXM,y&NYM,z&NZM))[i];}
int weyl_psi_get(int x,int y,int z,int i){
  return weyl_psi_get_s(0,x,y,z,i);}
void weyl_clear_psi(void){
  for(int s=0;s<NSITES;s++){
    int64_t d0=0,d1=0;
    for(int u=0;u<8;u++){int64_t v=grid[s].psi[u];d0+=v*v;
      grid[s].psi[u]=0;
      v=grid[s].psi1[u];d1+=v*v;grid[s].psi1[u]=0;}
    WHEAT+=d0+d1;
    grid[s].rhoDamp[0]+=2*d0;grid[s].rhoDamp[1]+=2*d1;}}
/* exact zero-multiply involution — psi^c =
 * [R1r,-R1i,-R0r,R0i, -L1r,L1i,L0r,-L0i]; norm-preserving */
void weyl_charge_conj_s(int sp,int x,int y,int z){
  int32_t*p=PSIP(sp,IDX(x&NXM,y&NYM,z&NZM)),t[8];
  t[0]=p[6];t[1]=-p[7];t[2]=-p[4];t[3]=p[5];
  t[4]=-p[2];t[5]=p[3];t[6]=p[0];t[7]=-p[1];
  memcpy(p,t,sizeof t);}
void weyl_charge_conj(int x,int y,int z){
  weyl_charge_conj_s(0,x,y,z);}
void weyl_ae_set(int x,int y,int z,int which,int a,int64_t v){
  if(a<0||a>2)return;
  int s=IDX(x&NXM,y&NYM,z&NZM);
  if(which==0)grid[s].A[a]=v;                 /* raw, unbooked — cert
      * baselines H_EM post-seed */
  else grid[s].E[a]=(int32_t)
    (v>INT32_MAX?INT32_MAX:v<INT32_MIN?INT32_MIN:v);
  mark_chunk(x,y,z);}
double weyl_ae_get(int x,int y,int z,int which,int a){
  if(a<0||a>2)return 0.0;
  int s=IDX(x&NXM,y&NYM,z&NZM);
  return which==0?(double)grid[s].A[a]:(double)grid[s].E[a];}
void weyl_j_add(int x,int y,int z,int a,int v){
  if(a<0||a>2)return;
  grid[IDX(x&NXM,y&NYM,z&NZM)].J[a]+=v;
  mark_chunk(x,y,z);}
void weyl_clear_ae(void){
  for(int s=0;s<NSITES;s++){
    memset(grid[s].A,0,sizeof grid[s].A);
    memset(grid[s].E,0,sizeof grid[s].E);
    memset(grid[s].J,0,sizeof grid[s].J);}}
double weyl_B_get(int x,int y,int z,int a){
  if(a<0||a>2)return 0.0;
  return (double)curlA(x&NXM,y&NYM,z&NZM,a);}
/* forward divergence of wrap_phase(curlA) in PHASE_P units:
 * 0 on any smooth field AND on a pure +-PHASE_P Dirac string
 * (invisible — its +/-P plaquettes pair-balance on every cube);
 * +-1 quantized monopole charge where oriented wrap-counts are
 * imbalanced (e.g. a plaquette carrying >P/2 of raw flux). */
double weyl_divB_compact(int x,int y,int z){
  int X=x&NXM,Y=y&NYM,Z=z&NZM;int64_t d=0;
  for(int a=0;a<3;a++){
    int Xp=X,Yp=Y,Zp=Z;
    if(a==0)Xp=(X+1)&NXM;else if(a==1)Yp=(Y+1)&NYM;else Zp=(Z+1)&NZM;
    d+=wrapph(curlA(Xp,Yp,Zp,a))-wrapph(curlA(X,Y,Z,a));}
  return (double)d/(double)PHASE_P;}

double weyl_divB(int x,int y,int z){
  /* FORWARD divergence — the 3-cell boundary at (x..x+1) is the only
   * stencil under which div.curlE(A) telescopes to 0 identically
   * (same convention as moore26's maxwell_div_err checker). */
  int64_t d=0;
  for(int a=0;a<3;a++){
    const int8_t*e=EDGES6[2*a];
    d+=curlA((x+e[0])&NXM,(y+e[1])&NYM,(z+e[2])&NZM,a)
      -curlA(x&NXM,y&NYM,z&NZM,a);}
  return (double)d;}
double weyl_curlE(int x,int y,int z,int a){
  if(a<0||a>2)return 0.0;
  return (double)curlE_raw(x&NXM,y&NYM,z&NZM,a);}
void weyl_gauge_cob(int x,int y,int z,
                    int64_t ch0,int64_t ch1,int64_t ch2,int64_t ch3){
  /* coboundary at site s: A_a(s) += chi(s+e_a) - chi(s) — args are
   * chi(s), chi(s+e_0), chi(s+e_1), chi(s+e_2) */
  int s=IDX(x&NXM,y&NYM,z&NZM);
  grid[s].A[0]+=ch1-ch0;grid[s].A[1]+=ch2-ch0;grid[s].A[2]+=ch3-ch0;
  mark_chunk(x,y,z);}
void weyl_gauge_psi_s(int sp,int x,int y,int z,int64_t chi){
  /* psi_sp(s) *= exp(+i qsign[sp]*chi) — the sign matching
   * A'_a = A_a + chi(s+e_a) - chi(s) against shift's forward factor
   * e^{+i qsign*A_a(s-e_a)}:
   * e^{i q(A+chi(s)-chi(s-e))} . e^{i q chi(s-e)} psi
   *   = e^{i q chi(s)} U psi.
   * LUT multiply, trunc-to-0 drop -> WHEAT + rhoDamp[sp] (the Gauss
   * bookkeeping stays closed under j_couple). */
  int s=IDX(x&NXM,y&NYM,z&NZM);
  int idx=(int)((uint64_t)ss64(QSIGN[sp]*chi,EMCS)&(PHASE_P-1));
  int64_t c=LUT_C[idx],si=LUT_S[idx];
  int64_t dE=0;
  int32_t*p=PSIP(sp,s);
  for(int u=0;u<8;u+=2){
    int64_t pr=p[u],pi_=p[u+1];
    int64_t nr=p1(c*pr-si*pi_),ni=p1(c*pi_+si*pr);
    dE+=pr*pr+pi_*pi_-nr*nr-ni*ni;
    p[u]=(int32_t)nr;p[u+1]=(int32_t)ni;}
  WHEAT+=dE;
  grid[s].rhoDamp[sp]+=2*dE;
  mark_chunk(x,y,z);}
void weyl_gauge_psi(int x,int y,int z,int64_t chi){
  weyl_gauge_psi_s(0,x,y,z,chi);}

// ---------- M4: SU(2)_L link / Higgs accessors + gauge transform ---
void weyl_W_set(int x,int y,int z,int a,
                int q0,int q1,int q2,int q3){
  if(a<0||a>2)return;
  int s=IDX(x&NXM,y&NYM,z&NZM);
  int32_t q[4]={q0,q1,q2,q3};q_deflate(q);
  memcpy(grid[s].W[a],q,sizeof q);
  mark_chunk(x,y,z);}
int weyl_W_get(int x,int y,int z,int a,int k){
  if(a<0||a>2||k<0||k>3)return 0;
  return grid[IDX(x&NXM,y&NYM,z&NZM)].W[a][k];}
/* exp(i * ang * tau_axis): q = (LUT_C[ang], axis . LUT_S[ang]) —
 * exact quarter-turns (Q8) at ang = k*P/4 */
void weyl_W_set_angle(int x,int y,int z,int a,int axis,int64_t ang){
  if(a<0||a>2||axis<1||axis>3)return;
  int idx=(int)((uint64_t)ang&(PHASE_P-1));
  int32_t q[4]={LUT_C[idx],0,0,0};q[axis]=LUT_S[idx];
  int s=IDX(x&NXM,y&NYM,z&NZM);
  memcpy(grid[s].W[a],q,sizeof q);
  mark_chunk(x,y,z);}
void weyl_H_set(int x,int y,int z,int h0,int h1,int h2,int h3){
  int s=IDX(x&NXM,y&NYM,z&NZM);
  int32_t h[4]={h0,h1,h2,h3};q_deflate(h);
  memcpy(grid[s].H,h,sizeof h);
  mark_chunk(x,y,z);}
int weyl_H_get(int x,int y,int z,int k){
  if(k<0||k>3)return 0;
  return grid[IDX(x&NXM,y&NYM,z&NZM)].H[k];}
/* M5 field access: chromoelectric EW (int32, PHASE_P angle units),
 * Higgs momentum PiH (Q1.20), covariant Gauss readout D^- . EW. */
void weyl_EW_set(int x,int y,int z,int a,int k,int v){
  if(a<0||a>2||k<0||k>2)return;
  grid[IDX(x&NXM,y&NYM,z&NZM)].EW[a][k]=v;
  mark_chunk(x,y,z);}
int weyl_EW_get(int x,int y,int z,int a,int k){
  if(a<0||a>2||k<0||k>2)return 0;
  return grid[IDX(x&NXM,y&NYM,z&NZM)].EW[a][k];}
/* M6 probe: last completed tick's accumulated weak isospin link
 * current JW(x,a,k) in the staple's Q1.20 register (adjoint at
 * source x — see wave_shift_su2's M6 block).  Scratch semantics:
 * refreshed by wave_shift_su2 each tick while YM_ON && SU2_ON,
 * identically 0 while YM_ON==0. */
int weyl_jw_get(int x,int y,int z,int a,int k){
  if(a<0||a>2||k<0||k>2)return 0;
  return JW[IDX(x&NXM,y&NYM,z&NZM)][a][k];}
void weyl_PiH_set(int x,int y,int z,int h0,int h1,int h2,int h3){
  int s=IDX(x&NXM,y&NYM,z&NZM);
  grid[s].PiH[0]=h0;grid[s].PiH[1]=h1;
  grid[s].PiH[2]=h2;grid[s].PiH[3]=h3;
  mark_chunk(x,y,z);}
int weyl_PiH_get(int x,int y,int z,int k){
  if(k<0||k>3)return 0;
  return grid[IDX(x&NXM,y&NYM,z&NZM)].PiH[k];}
/* Covariant Gauss readout component k in 0..2:
 *   (D^- . EW)_k(x) = Sum_a [ EW_k(x,a)
 *     - ( W_a(x-a)^dag . EW(x-a,a) . W_a(x-a) )_k ]
 * — the inbound term is the adjoint parallel transport of the
 * upstream Lie field along its own link (stored Hamilton order
 * W^dag . E . W gives matrix U E U^dag). */
int weyl_ym_gauss(int x,int y,int z,int k){
  if(k<0||k>2)return 0;
  int X=x&NXM,Y=y&NYM,Z=z&NZM;
  int64_t g=0;
  for(int a=0;a<3;a++){
    g+=grid[IDX(X,Y,Z)].EW[a][k];
    int xm=X,ym=Y,zm=Z;
    if(a==0)xm=(X+NX-1)&NXM;else if(a==1)ym=(Y+NY-1)&NYM;
    else zm=(Z+NZ-1)&NZM;
    int mi=IDX(xm,ym,zm);
    const int32_t*w=grid[mi].W[a];
    int32_t wc[4]={w[0],-w[1],-w[2],-w[3]};
    int32_t e[4]={0,grid[mi].EW[a][0],grid[mi].EW[a][1],
                  grid[mi].EW[a][2]};
    int32_t t1[4],t2[4];
    qmul_raw(wc,e,t1);qmul_raw(t1,grid[mi].W[a],t2);
    g-=t2[k+1];}
  return (int)(g>INT32_MAX?INT32_MAX:g<INT32_MIN?INT32_MIN:g);}
/* Higgs Noether charge diagnostic at site x (S^2 raw pairing):
 *   rho_k(x) = Im_k(H^dag . PiH)
 * — the matter charge of the right-action H' = H.G.  NOTE: on the
 * discrete leapfrog the full coupled Gauss generator needs the
 * transported link-current form, not just this site charge — the
 * pairing closes the constraint only partially (documented seam;
 * W19 certifies the pure-YM D^- . EW operator at kappa = 0). */
int64_t weyl_ym_charge(int x,int y,int z,int k){
  if(k<0||k>2)return 0;
  int X=x&NXM,Y=y&NYM,Z=z&NZM,s=IDX(X,Y,Z);
  const int32_t*h=grid[s].H,*p=grid[s].PiH;
  /* Im_k(H^dag . PiH) = h0*p_k - h_k*p_0 - (h x p)_k */
  int64_t r;
  if(k==0)r=(int64_t)h[0]*p[1]-(int64_t)h[1]*p[0]
            -(int64_t)h[2]*p[3]+(int64_t)h[3]*p[2];
  else if(k==1)r=(int64_t)h[0]*p[2]-(int64_t)h[2]*p[0]
                 -(int64_t)h[3]*p[1]+(int64_t)h[1]*p[3];
  else r=(int64_t)h[0]*p[3]-(int64_t)h[3]*p[0]
            -(int64_t)h[1]*p[2]+(int64_t)h[2]*p[1];
  return r;}
double weyl_ym_energy(void){
  int64_t h=0;
  for(int s=0;s<NSITES;s++)
    h+=hym_site(s%NX,(s/NX)%NY,s/(NX*NY));
  return (double)h;}
/* Plaquette holonomy P_a(s), cyclic (a,b,c) = (0,1,2),(1,2,0),
 * (2,0,1).  IMPORTANT: the stored-quaternion map
 *   M(q)=[[q0+iq3, q2+iq1],[-q2+iq1, q0-iq3]]
 * is ANTI-homomorphic under Hamilton product (M(x.y)=M(y).M(x)),
 * so the covariant forward loop is written as the Hamilton
 * product  P = W_b(s) . W_c(s+b) . W_b(s+c)^dag . W_c(s)^dag.
 * Under gauge (stored W' = G(src)^dag . W . G(dst)) the G's
 * telescope: P' = G(s)^dag . P . G(s) — Re P = P[0] = Tr M(P)/2
 * is bit-exact gauge-invariant on Q8. */
int weyl_su2_plaq(int x,int y,int z,int a,int k){
  if(a<0||a>2||k<0||k>3)return 0;
  int b=(a+1)%3,c=(a+2)%3;
  int32_t P[4];
  su2_plaq12(x&NXM,y&NYM,z&NZM,b,c,P);
  return P[k];}
/* Local SU(2) gauge transform G at one site:
 *   Psi_L' = G Psi_L (both spin comps; R singlets untouched),
 *   H' = G H (when HIGGS_ON), and the 6 incident links.
 * CONVENTION (anti-homomorphic M): the stored quaternion chain
 *   W'_{x,a} = G(x)^dag . W_{x,a} . G(x+e_a)
 * has matrix  M(W') = G(x+e_a) . W . G(x)^dag  — the standard
 * link rule at matrix level.  Outbound therefore LEFT-multiplies
 * by G^dag, inbound RIGHT-multiplies by G. */
void weyl_su2_gauge_site(int x,int y,int z,
                         int g0,int g1,int g2,int g3){
  int X=x&NXM,Y=y&NYM,Z=z&NZM;int s=IDX(X,Y,Z);
  int32_t g[4]={g0,g1,g2,g3};q_deflate(g);
  int32_t gc[4]={g[0],-g[1],-g[2],-g[3]};
  int64_t dE=0;
  for(int t=0;t<4;t+=2){
    int64_t o0r=grid[s].psi[t],o0i=grid[s].psi[t+1];
    int64_t o1r=grid[s].psi1[t],o1i=grid[s].psi1[t+1];
    int32_t n0r,n0i,n1r,n1i;
    su2_mv(g,o0r,o0i,o1r,o1i,&n0r,&n0i,&n1r,&n1i);
    dE+=o0r*o0r+o0i*o0i+o1r*o1r+o1i*o1i
       -(int64_t)n0r*n0r-(int64_t)n0i*n0i
       -(int64_t)n1r*n1r-(int64_t)n1i*n1i;
    grid[s].psi[t]=n0r;grid[s].psi[t+1]=n0i;
    grid[s].psi1[t]=n1r;grid[s].psi1[t+1]=n1i;}
  WHEAT+=dE;grid[s].rhoDamp[0]+=2*dE;
  if(HIGGS_ON){
    int32_t h2[4];qmul_raw(grid[s].H,g,h2);
    memcpy(grid[s].H,h2,sizeof h2);
    qmul_raw(grid[s].PiH,g,h2);
    memcpy(grid[s].PiH,h2,sizeof h2);}
  if(YM_ON){
    /* EW adjoint at the source site: EW' = G^dag . EW . G
     * (pure-imaginary quaternion conjugation; q0 stays ~0 and is
     * dropped — components 1..3 are the Lie-vector transform) */
    for(int a=0;a<3;a++){
      int32_t e[4]={0,grid[s].EW[a][0],grid[s].EW[a][1],
                    grid[s].EW[a][2]};
      int32_t t1[4],t2[4];
      qmul_raw(gc,e,t1);qmul_raw(t1,g,t2);
      for(int k=0;k<3;k++)grid[s].EW[a][k]=t2[k+1];}}
  for(int a=0;a<3;a++){
    int32_t t[4];
    qmul(gc,grid[s].W[a],t);
    memcpy(grid[s].W[a],t,sizeof t);
    int xm=(X-(a==0)+NX)&NXM,ym=(Y-(a==1)+NY)&NYM,
        zm=(Z-(a==2)+NZ)&NZM;
    int mi=IDX(xm,ym,zm);
    qmul(grid[mi].W[a],g,t);
    memcpy(grid[mi].W[a],t,sizeof t);
    mark_chunk(xm,ym,zm);}
  mark_chunk(X,Y,Z);}

// ---------- readouts ----------
double weyl_wave_E(void){return (double)wave_E();}
double weyl_wave_heat(void){return (double)WHEAT;}
double weyl_wave_mints(void){return (double)MINTS;}
double weyl_wave_minde(void){return (double)MINDE;}
double weyl_H_em(void){return (double)H_em();}
double weyl_rem_total(void){
  int64_t r=WREMHOLD;
  for(int s=0;s<NSITES;s++)r+=grid[s].waveRem;
  return (double)r;}
double weyl_heat_total(void){
  int64_t h=0;for(int s=0;s<NSITES;s++)h+=grid[s].heat;return (double)h;}
double weyl_bound_count(void){return (double)BBOUND;}
double weyl_cf(void){return CF;}
double weyl_sf(void){return SF;}

double weyl_coh_get_s(int sp,int what){
  int64_t xr=0,xi=0,n=0,lr=0;
  for(int s=0;s<NSITES;s++){const int32_t*p=PSIP(sp,s);
    xr+=2*((int64_t)p[0]*p[4]+(int64_t)p[1]*p[5]
          +(int64_t)p[2]*p[6]+(int64_t)p[3]*p[7]);
    xi+=2*((int64_t)p[0]*p[5]-(int64_t)p[1]*p[4]
          +(int64_t)p[2]*p[7]-(int64_t)p[3]*p[6]);
    for(int u=0;u<8;u++){int64_t v=p[u];n+=v*v;}
    lr+=(int64_t)p[0]*p[0]+(int64_t)p[1]*p[1]
        +(int64_t)p[2]*p[2]+(int64_t)p[3]*p[3]
        -(int64_t)p[4]*p[4]-(int64_t)p[5]*p[5]
        -(int64_t)p[6]*p[6]-(int64_t)p[7]*p[7];}
  if(what==0)return (double)xr;
  if(what==1)return (double)xi;
  if(what==3)return (double)lr;
  return (double)n;}
double weyl_coh_get(int what){return weyl_coh_get_s(0,what);}

// ---------- M2: Gauss law readouts + dressing ----------
/* backward divergence of E — the source-free stencil is the only
 * one consistent with div^- . curlB == 0 (backward div of the
 * backward curl telescopes identically). */
int64_t weyl_divE(int x,int y,int z){
  int64_t d=0;int X=x&NXM,Y=y&NYM,Z=z&NZM;
  for(int a=0;a<3;a++){
    const int8_t*e=EDGES6[2*a];
    d+=grid[IDX(X,Y,Z)].E[a]
      -grid[IDX((X-e[0]+NX)&NXM,(Y-e[1]+NY)&NYM,(Z-e[2]+NZ)&NZM)].E[a];}
  return d;}

/* exact integer Gauss residual at site s (0 = law holds):
 *   J_QUANT*(divE - rhoExt)
 *   - (Sum_sp qsign*(2|psi_sp|^2 + rhoDamp_sp) + div^-(jRem)
 *      - rhoRem0)                                            */
int64_t weyl_gauss_err(int x,int y,int z){
  int X=x&NXM,Y=y&NYM,Z=z&NZM;int s=IDX(X,Y,Z);
  int64_t lhs=jquant()*(weyl_divE(X,Y,Z)-(int64_t)grid[s].rhoExt);
  int64_t dj=0;
  for(int a=0;a<3;a++){
    const int8_t*e=EDGES6[2*a];
    dj+=grid[s].jRem[a]
       -grid[IDX((X-e[0]+NX)&NXM,(Y-e[1]+NY)&NYM,(Z-e[2]+NZ)&NZM)]
              .jRem[a];}
  /* species-resolved charge: qsign[0]*psi^2 + qsign[1]*psi1^2 */
  int64_t q0=0,q1=0;
  for(int u=0;u<8;u++){
    q0+=(int64_t)grid[s].psi[u]*grid[s].psi[u];
    q1+=(int64_t)grid[s].psi1[u]*grid[s].psi1[u];}
  int64_t rhs=QSIGN[0]*(2*q0+grid[s].rhoDamp[0])
             +QSIGN[1]*(2*q1+grid[s].rhoDamp[1])
             +dj-grid[s].rhoRem0;
  return lhs-rhs;}

/* initial Dirac-string Gauss dressing:
 * clears E, J, rhoDamp, jRem, rhoRem0, rhoExt (A preserved);
 * lays a symmetric +-x two-ray string from each site charge
 * q0 = N0/J_QUANT (trunc-to-0), banking rhoRem0 = N0 - q0*J_QUANT;
 * rim images park in rhoExt at x=0 / NX-1. */
void weyl_dress_gauss(void){
  int64_t Q=jquant();
  for(int s=0;s<NSITES;s++){          /* clear pass FIRST — deposits
      * from earlier sites must survive later sites' clear */
    NodeState*n=&grid[s];
    memset(n->E,0,sizeof n->E);memset(n->J,0,sizeof n->J);
    memset(n->jRem,0,sizeof n->jRem);
    n->rhoDamp[0]=n->rhoDamp[1]=0;n->rhoRem0=0;n->rhoExt=0;}
  for(int z=0;z<NZ;z++)for(int y=0;y<NY;y++)for(int x=0;x<NX;x++){
    int s=IDX(x,y,z);NodeState*n=&grid[s];
    int64_t n0=0;
    for(int u=0;u<8;u++){
      n0+=QSIGN[0]*(int64_t)n->psi[u]*n->psi[u]
        +QSIGN[1]*(int64_t)n->psi1[u]*n->psi1[u];}
    n0*=2;
    int64_t q0=n0/Q;                /* trunc-to-0: |rem| < Q */
    n->rhoRem0=n0-q0*Q;
    if(!q0)continue;
    int64_t dm=sshift64(q0,1),dp=q0-dm;
    if(x==0){                       /* single +x ray */
      for(int xp=0;xp<NX-1;xp++)
        grid[IDX(xp,y,z)].E[0]+=(int32_t)q0;
      grid[IDX(NX-1,y,z)].rhoExt-=(int32_t)q0;}
    else if(x==NX-1){               /* single -x ray */
      for(int xp=0;xp<NX-1;xp++)
        grid[IDX(xp,y,z)].E[0]-=(int32_t)q0;
      grid[IDX(0,y,z)].rhoExt-=(int32_t)q0;}
    else{                           /* symmetric two-ray */
      for(int xp=x;xp<NX-1;xp++)
        grid[IDX(xp,y,z)].E[0]+=(int32_t)dp;
      for(int xp=0;xp<x;xp++)
        grid[IDX(xp,y,z)].E[0]-=(int32_t)dm;
      grid[IDX(NX-1,y,z)].rhoExt-=(int32_t)dp;
      grid[IDX(0,y,z)].rhoExt-=dm;}}
  WWORK=0;
  for(int x=0;x<NX;x++)for(int y=0;y<NY;y++)for(int z=0;z<NZ;z++)
    mark_chunk(x,y,z);}

double weyl_work_total(void){return (double)WWORK;}
int64_t weyl_rhodamp_get(int sp,int x,int y,int z){
  if(sp!=0&&sp!=1)return 0;
  return grid[IDX(x&NXM,y&NYM,z&NZM)].rhoDamp[sp];}

double weyl_localtime_get(int x,int y,int z){
  return (double)grid[IDX(x&NXM,y&NYM,z&NZM)].localTime;}
double weyl_localtime_total(void){
  double s=0;for(int i=0;i<NSITES;i++)s+=(double)grid[i].localTime;
  return s;}
double weyl_E_sum(int x,int y,int z){
  int64_t e=0;int s=IDX(x&NXM,y&NYM,z&NZM);
  for(int a=0;a<3;a++){int64_t v=grid[s].E[a];e+=v*v;}
  return (double)e;}

void weyl_setmass(int x,int y,int z,int m){
  grid[IDX(x&NXM,y&NYM,z&NZM)].mass=m;mark_chunk(x,y,z);}
int32_t weyl_sitemass(int x,int y,int z){
  return grid[IDX(x&NXM,y&NYM,z&NZM)].mass;}
void weyl_setheat(int x,int y,int z,int T){
  grid[IDX(x&NXM,y&NYM,z&NZM)].heat=T;mark_chunk(x,y,z);}
int weyl_siteheat(int x,int y,int z){
  return grid[IDX(x&NXM,y&NYM,z&NZM)].heat;}
void weyl_setwall(int x,int y,int z,int t){
  int s=IDX(x&NXM,y&NYM,z&NZM);
  /* track instrument-flagged sites so clk_phase can skip the
   * whole grid when no beat counters / transmitters exist */
  if(grid[s].wall&0x0E)INST_N--;
  grid[s].wall=(uint8_t)t;
  if(grid[s].wall&0x0E)INST_N++;
  /* M7.1: an instrument site must wake its chunk on its own — a
   * TX/DET placed ahead of arriving fields would otherwise stay
   * phantom-skipped until a neighbor write happened to mark it */
  if(t&0x1F)mark_chunk(x,y,z);}

/* offsetof resolver — harnesses must NEVER hardcode struct offsets
 * (moore26 lesson: the struct grows; stale tables read garbage) */
int weyl_node_off(int fid){
  switch(fid){
    case 0:return (int)offsetof(NodeState,psi);
    case 1:return (int)offsetof(NodeState,A);
    case 2:return (int)offsetof(NodeState,E);
    case 3:return (int)offsetof(NodeState,J);
    case 4:return (int)offsetof(NodeState,waveRem);
    case 5:return (int)offsetof(NodeState,mass);
    case 6:return (int)offsetof(NodeState,heat);
    case 7:return (int)offsetof(NodeState,localTime);
    case 8:return (int)offsetof(NodeState,wall);
    case 9:return (int)offsetof(NodeState,psi1);
    case 10:return (int)offsetof(NodeState,rhoDamp);
    case 11:return (int)offsetof(NodeState,jRem);
    case 12:return (int)offsetof(NodeState,rhoRem0);
    case 13:return (int)offsetof(NodeState,rhoExt);
    case 14:return (int)offsetof(NodeState,W);
    case 15:return (int)offsetof(NodeState,H);
    case 16:return (int)offsetof(NodeState,EW);
    case 17:return (int)offsetof(NodeState,PiH);
    case 18:return (int)offsetof(NodeState,alpha);
    case 19:return (int)offsetof(NodeState,alphaC);
    case 20:return (int)offsetof(NodeState,alphaS);
    case 21:return (int)offsetof(NodeState,phiVel);
    case 22:return (int)offsetof(NodeState,detClicks);
    case 23:return (int)offsetof(NodeState,detFirstTick);
    case 24:return (int)offsetof(NodeState,detDead);
    case 25:return (int)offsetof(NodeState,clkBeats);
    case 26:return (int)offsetof(NodeState,clkPrev);
    case 27:return (int)offsetof(NodeState,txPrev);
    case 28:return (int)offsetof(NodeState,beta);
    case 29:return (int)offsetof(NodeState,betaVel);}
  return -1;}
int weyl_node_size(void){return (int)sizeof(NodeState);}
uint64_t weyl_rand(void){return xr();}
double weyl_rf(void){return rf();}

// ---------- rg volume packer (flux-demo) ----------
/* Zero-copy RGBA8 packer for the Wilson's Flux volume renderer: the
 * JS side texSubImage3D's this buffer straight into a 3D texture.
 * Channels are log2-scaled x8 (clip 255) so dense packet cores
 * (|psi|^2 ~ 2^33) and faint radiation shells (|E|^2 ~ 2^6) stay
 * legible on one texture.
 *   R = species-0 matter density |psi|^2
 *   G = species-1 |psi1|^2 (mode 0) or |coh| proper-time (mode 1)
 *   B = electric energy |E|^2
 *   A = magnetic plaquette energy |curlA|^2 (+ SU(2) plaquette
 *       curvature (SWS - Re P)^2 summed in when SU2_ON) */
/* Adaptive log pack: byte = clamp(85*(lg-(m-3))) — a ~3-octave
 * window (factor ~8 in density) below the channel max. A dispersing
 * wave's haze sits only ~2 octaves under the peak; absolute log
 * scale flattens it into a white wall in the additive renderer, so
 * the tight window restores contrast between the core and the floor. */
/* Q4 sub-octave log2: 16 linear steps per octave so the packed
 * window has 48 smooth gray levels instead of 4 hard stairsteps
 * (still 100% integer — render-only, never hashed). */
static inline int log2_q4(uint64_t v){
  if(!v)return -1;
  int lg=63-__builtin_clzll(v);
  int frac=lg>=4?(int)((v>>(lg-4))&15):(int)((v<<(4-lg))&15);
  return (lg<<4)|frac;}
static inline uint8_t packrel(uint64_t v,int m){
  if(!v||m<0)return 0;
  int d=log2_q4(v)-(m-48);      /* same 3-octave window (3*16=48) */
  if(d<=0)return 0;
  int r=(d*255)/48;
  return r>255?255:(uint8_t)r;}
uint32_t weyl_rg_pointer(void){return (uint32_t)(uintptr_t)RG;}
void weyl_rg_refresh(int mode){
  if(!grid){if(RG)memset(RG,0,(size_t)NSITES*4);return;}
  if(!RG)RG=(uint8_t*)malloc((size_t)NSITES*4);
  if(!RG)return;
  /* pass 1: per-channel log max for the adaptive window (Q4
   * sub-octave — -1 marks empty so v == 1 maps to 0 cleanly) */
  int m0=-1,m1=-1,mE=-1,mB=-1;
  for(int s=0;s<NSITES;s++){
    const NodeState*n=&grid[s];
    uint64_t d0=0,d1=0,e2=0;
    for(int u=0;u<8;u++){
      int64_t v=n->psi[u];d0+=(uint64_t)(v*v);
      v=n->psi1[u];d1+=(uint64_t)(v*v);}
    for(int a=0;a<3;a++){
      int64_t v=n->E[a];if(v>(1<<30))v=1<<30;if(v<-(1<<30))v=-(1<<30);
      e2+=(uint64_t)(v*v);}
    int x=s%NX,y=(s/NX)%NY,z=s/(NX*NY);
    uint64_t b2=0;
    for(int a=0;a<3;a++){
      int64_t b=curlA(x,y,z,a);
      uint64_t ab=(uint64_t)(b<0?-b:b);
      if(ab>(1u<<30))ab=1u<<30;
      b2+=ab*ab;}
    if(SU2_ON){/* non-Abelian plaquette curvature (SWS - Re P >= 0) */
      for(int a=0;a<3;a++){
        int64_t pc=(int64_t)SWS-weyl_su2_plaq(x,y,z,a,0);
        if(pc<0)pc=0;
        b2+=(uint64_t)(pc*pc);}}
    else if(LAPSE_ON){/* lapse depth: the alpha(r) well glows violet */
      int64_t pc=(int64_t)SWS-n->alpha;
      if(pc<0)pc=0;
      b2+=(uint64_t)(pc*pc);}
    if(d0){int l=log2_q4(d0);if(l>m0)m0=l;}
    if(d1){int l=log2_q4(d1);if(l>m1)m1=l;}
    if(e2){int l=log2_q4(e2);if(l>mE)mE=l;}
    if(b2){int l=log2_q4(b2);if(l>mB)mB=l;}
  }
  for(int s=0;s<NSITES;s++){
    const NodeState*n=&grid[s];
    uint64_t d0=0,d1=0;
    for(int u=0;u<8;u++){
      int64_t v=n->psi[u];d0+=(uint64_t)(v*v);
      v=n->psi1[u];d1+=(uint64_t)(v*v);}
    uint64_t e2=0;
    for(int a=0;a<3;a++){
      int64_t v=n->E[a];if(v>(1<<30))v=1<<30;if(v<-(1<<30))v=-(1<<30);
      e2+=(uint64_t)(v*v);}
    int x=s%NX,y=(s/NX)%NY,z=s/(NX*NY);
    uint64_t b2=0;
    for(int a=0;a<3;a++){
      int64_t b=curlA(x,y,z,a);
      uint64_t ab=(uint64_t)(b<0?-b:b);
      if(ab>(1u<<30))ab=1u<<30;
      b2+=ab*ab;}
    if(SU2_ON){
      for(int a=0;a<3;a++){
        int64_t pc=(int64_t)SWS-weyl_su2_plaq(x,y,z,a,0);
        if(pc<0)pc=0;
        b2+=(uint64_t)(pc*pc);}}
    else if(LAPSE_ON){
      int64_t pc=(int64_t)SWS-n->alpha;
      if(pc<0)pc=0;
      b2+=(uint64_t)(pc*pc);}
    RG[4*s+0]=packrel(d0,m0);
    if(mode==1){
      /* proper-time channel: |coh|=|2<L†R>|/|psi|^2 ∈ [0,1] inline
       * (coh_site's fixed >>20 underflows thin tails; WDC_ACC
       * aggregation stays on coh_site — DON'T share this code) */
      const int32_t*p=n->psi;
      int64_t xr2=2*((int64_t)p[0]*p[4]+(int64_t)p[1]*p[5]
                    +(int64_t)p[2]*p[6]+(int64_t)p[3]*p[7]);
      int64_t xi2=2*((int64_t)p[0]*p[5]-(int64_t)p[1]*p[4]
                    +(int64_t)p[2]*p[7]-(int64_t)p[3]*p[6]);
      uint8_t cb=0;
      if(d0){
        int sh=63-__builtin_clzll(d0);sh=sh>21?sh-21:0;
        int64_t ar=ss64(xr2,sh),ai=ss64(xi2,sh),nq=(int64_t)(d0>>sh);
        if(nq){int64_t mag=(int64_t)isqrt64((uint64_t)(ar*ar)+(uint64_t)(ai*ai));
               int64_t r=mag*255/nq;cb=(uint8_t)(r>255?255:r);}}
      RG[4*s+1]=cb;
    }else RG[4*s+1]=packrel(d1,m1);
    RG[4*s+2]=packrel(e2,mE);
    RG[4*s+3]=packrel(b2,mB);
  }
}

#ifndef GIT_REV
#define GIT_REV "nogit"
#endif
const char*weyl_gitrev(void){return GIT_REV;}
