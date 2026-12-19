/* moore26 — 0.1fm/node Planck-substrate engine (Moore-26 stencil).
 *
 * The Planck Field Engine (Langevin's Wake)
 * Copyright (c) 2026 Nathan / btwo.me
 *
 * The 0.8fm→0.1fm migration of qi3: a nucleon is ~500 volumetric
 * nodes at this scale (a macroscopic topological knot, not a
 * sub-grid anomaly). The geometry upgrades from 18 channels to the
 * 26-neighbor Moore stencil (the 3x3x3 cube) for isotropic fields,
 * and the memory layout packs per-node state into an AoS NodeState
 * (one cache line per node) instead of separate flat SoA arrays.
 *
 * The physics is qi3's local-causal model: packets (the field's
 * energy-carriers) + quanta (charged conserved states, bound or
 * unbound) carrying direction/orbit/helicity/charge, moved by
 * offer/answer transactions between nodes. Conservation keeps it
 * faithful — the transactions preserve the labels' global totals.
 *
 * At 0.1fm the physics relaxes into macroscopic fluid dynamics:
 * over-pressure routing (a saturated core shunts excess outward),
 * decoupled phase-sync (a fast-pass relaxation beats c=1 transit),
 * and macroscopic string-breaking (integrated tube tension, not a
 * single saturated link).
 *
 * Vacuum-skip: ~99% of a 0.1fm grid is empty. An 8x8x8 macro-chunk
 * ledger marks chunks holding any mass/winding/packets; each tick
 * processes live chunks plus a 1-chunk halo (catching inbound flux)
 * and re-scans the write buffer to compute next-tick liveness.
 * Invariant: content only ever exists inside processed chunks, so
 * unprocessed nodes' grid_next slots stay equal to grid_current and
 * the swap is an identity there — no phantom resurrection.
 */
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <stddef.h>
#include <math.h>
#ifdef _OPENMP
#ifndef __EMSCRIPTEN__
#include <omp.h>      /* native OpenMP — emscripten's sysroot ships no
                        * omp.h but still honors -fopenmp pragmas */
#endif
#endif

static int QWidth, QHeight, QDepth, QSites;

/* the 26-neighbor Moore stencil: the 3x3x3 cube minus the center.
 * vec[v][0..2] = dx,dy,dz — face(6), edge(12), corner(8) neighbors.
 * len2 = squared distance (1 face, 2 edge, 3 corner) for the 1/r2
 * field-weighting — the bound state's wake being a sphere, not a
 * faceted diamond. Channels come in +/- pairs: channel 2e is the
 * opposite direction of 2e+1 (edge e spans both). */
static int QChannels = 26;
static int8_t QChannelVec[26][3] = {
/* FCC transport gate — only the 12 edge channels ({±1,±1,0} family,
 * indices 6..17) carry flight. Every edge hop is equidistant at
 * sqrt(2), so c is one local hop per tick with TRUE isotropy — the
 * starburst anisotropy of the full Moore-26 stencil is structural
 * grid bias, not physics. Face (0-5) + corner (18-25) channels stay
 * live as structural registers (winding/charge/over-pressure) — they
 * just don't transport. */
/* parity = the PAIR's handedness, not the channel's dominance —
 * even-member-dominant = +, odd = −, matching the (c&1) convention
 * used by the chain-share merge and the Phase 6 spin-flip debit.
 * The old channel-relative check always returned +1 on the dominant
 * channel, so -dd knots emitted +Par and debited their MINORITY
 * member — the artificial 1.7:1 self-polarizing runaway. */
#define PAR_SIGN(n_,c_) ((n_)->winding[(c_)&~1]>(n_)->winding[(c_)|1]?1:(n_)->winding[(c_)&~1]<(n_)->winding[(c_)|1]?-1:0)
#define PAR_MERGE(n_,c_,p_) do{int32_t acc_=(int32_t)(n_)->packetPar[c_]+(p_);(n_)->packetPar[c_]=(int8_t)(acc_>127?127:acc_<-127?-127:acc_);}while(0)
/* descriptor record size — {X,Y,Z} Pauli-word blocks:
 * 8B header (nx,ny,nz,nt counts + v1/flags byte + pad) + 16B tag
 * dictionary + NSLOTS*6B terms (int16 Q8.8 amp LE + uint32 word
 * LE = 16 tag slots x 2-bit Pauli). Default 256B (38 slots) — the
 * 3-block eraser algebra reaches ~23 first-order terms by nb=10;
 * native 256^3 builds may pass -DM26_DESC_BYTES=128 (17 slots). */
#ifndef M26_DESC_BYTES
#define M26_DESC_BYTES 256
#endif
#define M26_NSLOTS ((M26_DESC_BYTES-24)/6)
/* descriptor + frame lifecycle — a cell whose mass reached zero is
 * no longer a record: the boundary-carried payload and the 2O
 * frame wipe with it, on every mass-zeroing path (annihilation,
 * decay, handoff vacancy). Dead bytes on an empty cell are fossil
 * debris — desc-age's stale-herald corruption, in miniature. */
#define DESC_WIPE(n_) do{if(!(n_)->mass){ \
    memset((n_)->desc,0,M26_DESC_BYTES);(n_)->oddFrame=0;}}while(0)
/* count a transaction-work item on a node (saturates — the meter
 * only needs ~32 of dynamic range, 255 is headroom, not overflow) */
#define TXN_WORK(n_) do{if((n_)->txnWork<255)(n_)->txnWork++;}while(0)
#define IS_EDGE(c) ((c)>=6&&(c)<=17)
/* even sublattice of the ABC hex grid — only parity-even cells carry
 * the transport graph. Edge hops preserve x+y+z parity, so the gate
 * closes under transport; odd cells are pure structure (winding,
 * mass, charge, heat — never packet or flight registers). */
#define IS_EVEN(x,y,z) ((((x)+(y)+(z))&1)==0)

    {1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1},        /* faces */
    {1,1,0},{-1,-1,0},{1,-1,0},{-1,1,0},                      /* xy edges */
    {1,0,1},{-1,0,-1},{1,0,-1},{-1,0,1},                      /* xz edges */
    {0,1,1},{0,-1,-1},{0,1,-1},{0,-1,1},                      /* yz edges */
    {1,1,1},{-1,-1,-1},{1,1,-1},{-1,-1,1},                    /* corners */
    {1,-1,1},{-1,1,-1},{1,-1,-1},{-1,1,1}
};
/* face-axis -> the 4 edge-channel PAIRS whose members carry that
 * axis component (a push along a face must spread across valid FCC
 * transport — no collimated-axis cheat). x:{6..13} y:{6..9,14..17}
 * z:{10..17} */
static const int8_t AXP[3][4]={
    {3,4,5,6},   /* x: pairs 3-6 = ch6..13 */
    {3,4,7,8},   /* y: pairs 3,4 = ch6..9; pairs 7,8 = ch14..17 */
    {5,6,7,8}};  /* z: pairs 5-8 = ch10..17 */
static inline int edgeLen2(int c){
    const int8_t *v=QChannelVec[c];
    return v[0]*v[0]+v[1]*v[1]+v[2]*v[2];
}

/* ==== 2O frame channel (qFrameGate, default off) ====
 *
 * A uint8 path-sheet register per edge channel — the non-abelian
 * compression of "how you got here". Elements 0..47 index the
 * binary octahedral group 2O (the 48-element double cover of the
 * octahedral rotation group O — a discrete grid on S^3): +e=0,
 * -e=1, pi-rotations along the 12 FCC edge axes live at 36..47.
 * On every edge hop the register right-multiplies by the hop
 * edge's pi-rotation: out-and-back along one edge gives
 * g_c * g_{c^-1} = +e, but swapping the ORDER of two edges gives
 * the other sheet (g_6*g_8 = -k vs g_8*g_6 = +k; dF=-e between
 * them — the Rauch-Werner interferometer). The merge gate declines
 * any offer whose frame is the conjugate sheet of EVERY standing
 * incipient — path memory arbitrates the join.
 *
 * Layout mirrors build_groups() in bravais.c; the gauge vector
 * M26_GAUGE is built PROCEDURALLY from moore26's own QChannelVec
 * (Pattern 11 guard — never copy another engine's index order). */
static double   M26EL[48][4];   /* quaternion (w,x,y,z) per element */
static uint8_t  M26CAY[48][48]; /* M26CAY[a][b] = a*b (2O product) */
static uint8_t  M26INV[48];     /* group inverse                  */
static uint8_t  M26GAUGE[12];   /* edge channel c-6 -> pi-rotation */
static int8_t   M26DOT[48];     /* alignment score = round(4*Re(q)):
                                 * +4 parallel (+e), 0 orthogonal
                                 * pi-rotation, -4 antiparallel (-e).
                                 * Class function: invariant under
                                 * conjugation -> rigid-translation
                                 * invariant along any FCC path. */
static int8_t   M26ROT[48][3];  /* conjugation action: M26ROT[g][ax]
                                 = signed image of Pauli axis ax
                                 (x=0,y=1,z=2) under g(.)g^-1 — the
                                 element's Clifford map as ±(ax+1) */
static void build_frames(void){
    const double S2=0.70710678118654752,H=0.5;
    M26EL[0][0]=1;M26EL[1][0]=-1;
    for(int ax=1;ax<=3;ax++)for(int s=0;s<2;s++){
        double q[4]={0,0,0,0};q[ax]=s?-1:1;
        memcpy(M26EL[2+(ax-1)*2+s],q,sizeof q);}
    for(int ax=1;ax<=3;ax++)for(int s=0;s<2;s++)for(int t=0;t<2;t++){
        double q[4]={0,0,0,0};q[0]=s?-S2:S2;q[ax]=t?-S2:S2;
        memcpy(M26EL[8+(ax-1)*4+s*2+t],q,sizeof q);}
    for(int m=0;m<16;m++)
        for(int c=0;c<4;c++)M26EL[20+m][c]=(m&(1<<c))?H:-H;
    const int PRS[3][2]={{1,2},{1,3},{2,3}};
    for(int pi=0;pi<3;pi++)for(int s=0;s<2;s++)for(int t=0;t<2;t++){
        double q[4]={0,0,0,0};q[PRS[pi][0]]=s?-S2:S2;q[PRS[pi][1]]=t?-S2:S2;
        memcpy(M26EL[36+pi*4+s*2+t],q,sizeof q);}
    for(int a=0;a<48;a++)for(int b=0;b<48;b++){
        const double*p=M26EL[a],*q=M26EL[b];
        double r[4]={p[0]*q[0]-p[1]*q[1]-p[2]*q[2]-p[3]*q[3],
                     p[0]*q[1]+p[1]*q[0]+p[2]*q[3]-p[3]*q[2],
                     p[0]*q[2]-p[1]*q[3]+p[2]*q[0]+p[3]*q[1],
                     p[0]*q[3]+p[1]*q[2]-p[2]*q[1]+p[3]*q[0]};
        int bi=-1;double bd=1e9;
        for(int i=0;i<48;i++){double d=0;
            for(int c=0;c<4;c++){double dd=fabs(r[c]-M26EL[i][c]);if(dd>d)d=dd;}
            if(d<bd){bd=d;bi=i;}}
        M26CAY[a][b]=(uint8_t)bi;}
    for(int a=0;a<48;a++){
        const double*p=M26EL[a];
        double r[4]={p[0],-p[1],-p[2],-p[3]};
        int bi=-1;double bd=1e9;
        for(int i=0;i<48;i++){double d=0;
            for(int c=0;c<4;c++){double dd=fabs(r[c]-M26EL[i][c]);if(dd>d)d=dd;}
            if(d<bd){bd=d;bi=i;}}
        M26INV[a]=(uint8_t)bi;}
    /* integer alignment table — the ONLY spin-coupling read in the
     * tick loop is M26DOT[dF], zero floats at runtime */
    for(int a=0;a<48;a++)
        M26DOT[a]=(int8_t)lrint(4.0*M26EL[a][0]);
    for(int c=0;c<12;c++){
        const int8_t*v=QChannelVec[6+c];
        const double want[4]={0,v[0]*S2,v[1]*S2,v[2]*S2};
        int bi=-1;double bd=1e9;
        for(int i=36;i<48;i++){double d=0;
            for(int t=0;t<4;t++){double dd=fabs(want[t]-M26EL[i][t]);if(dd>d)d=dd;}
            if(d<bd){bd=d;bi=i;}}
        M26GAUGE[c]=(uint8_t)bi;}
    /* pattern-11 asserts: opposite-edge rotations compose to +e,
     * each edge pi-rotation squares to -e (the double cover). */
    for(int e=0;e<6;e++){
        if(M26CAY[M26GAUGE[2*e]][M26GAUGE[2*e+1]]!=0)abort();
        if(M26CAY[M26GAUGE[2*e]][M26GAUGE[2*e]]!=1)abort();}
    /* conjugation table: P' = q P q^-1 for P in {x,y,z} — every 2O
     * element is a Clifford (signed axis permutation) */
    for(int a=0;a<48;a++){
        const double *qv=M26EL[a];
        const double qi[4]={qv[0],-qv[1],-qv[2],-qv[3]};
        for(int ax=0;ax<3;ax++){
            double p[4]={0,0,0,0};p[ax+1]=1;
            double r1[4]={qv[0]*p[0]-qv[1]*p[1]-qv[2]*p[2]-qv[3]*p[3],
                          qv[0]*p[1]+qv[1]*p[0]+qv[2]*p[3]-qv[3]*p[2],
                          qv[0]*p[2]-qv[1]*p[3]+qv[2]*p[0]+qv[3]*p[1],
                          qv[0]*p[3]+qv[1]*p[2]-qv[2]*p[1]+qv[3]*p[0]};
            double r[4]={r1[0]*qi[0]-r1[1]*qi[1]-r1[2]*qi[2]-r1[3]*qi[3],
                         r1[0]*qi[1]+r1[1]*qi[0]+r1[2]*qi[3]-r1[3]*qi[2],
                         r1[0]*qi[2]-r1[1]*qi[3]+r1[2]*qi[0]+r1[3]*qi[1],
                         r1[0]*qi[3]+r1[1]*qi[2]-r1[2]*qi[1]+r1[3]*qi[0]};
            int best=-1,sgn=1;double bd=1e9;
            for(int i=0;i<3;i++){
                double dp=fabs(r[i+1]-1),dn=fabs(r[i+1]+1);
                if(dp<bd){bd=dp;best=i;sgn=1;}
                if(dn<bd){bd=dn;best=i;sgn=-1;}}
            M26ROT[a][ax]=(int8_t)(sgn*(best+1));
        }
    }
}

/* AoS NodeState — one cache line per node. The SoA flat arrays of
 * qi3 (qMass, qWinding, ...) packed into a single struct so a node's
 * whole local state is one memory fetch, not 12 disconnected reads.
 * grid_next mirrors it for the double-buffered transactional write. */
typedef struct {
    uint16_t winding[26];      /* channel populations — the directedness */
    uint16_t massFlight[26];   /* in-flight mass per channel */
    uint8_t  packet[26];       /* packet counts (the offers) */
    uint8_t  packetNu[26];     /* packet nu tags (the energy) */
    uint8_t  incip[26];        /* armed incipients per channel (negotiations) */
    uint8_t  incipNu[26];      /* each incipient's nu (bit7 = stim flag
                                * under legacy; a full 8-bit MODE
                                * frequency under qModeLedger — the
                                * stim condition re-evaluates at
                                * confirm instead) */
    uint8_t  incipBorn[26];    /* each incipient's offer birth tick (tau) */
    uint8_t  incipOp[26];      /* arrival-phase signature: op=nu*age at
                                * arming, frozen — the standing offer's
                                * phase as presented to the absorber */
    uint8_t  packetBorn[26];   /* packet birth tick — propagates with nu */
    int8_t   packetPar[26];    /* packet NET parity: #+ minus #- quanta
                                  * on the channel (was: collective sign —
                                  * merged adds used sign*count anyway,
                                  * the register now keeps what merges
                                  * computed). Readers that only need
                                  * handedness take sign(packetPar) —
                                  * the mixture's majority — ±1 per
                                  * quantum, the conserved angular-
                                  * momentum currency */
    int8_t   incipPar[26];     /* incipient's carried parity */
    uint8_t  ack[26];          /* returning confirms (the ACK counts) */
    uint8_t  ackTtl[26];       /* hops remaining back to the emitter */
    uint8_t  ackRtt[26];       /* the round-trip the ACK delivers */
    uint8_t  bondDist[13];     /* measured edge reach (hops) — feeds L2 */
    uint16_t strainBank;       /* banked elastic energy on this conduit —
     * stretch deposits, kicks withdraw, contraction drains. The
     * stored tension that funds the force. */
    int8_t   chargeFlight[26]; /* charge quanta riding the mass flight */
    uint32_t phase;            /* bound-state phase 0-511 (double-cover) */
    uint16_t mass;             /* parked mass (the structure) */
    int16_t  charge;           /* SIGNED bound charge (+q/-q pair-able) */
    int16_t  flux[3];          /* signed recent charge throughput per
     * axis — the cell's current element (q*v analog). Written by
     * conduit transfers, pumps, and charge-relay hops; decays
     * ~1/32/tick so it senses RECENT current, not history. */
    int16_t  fluxP[3];         /* last tick's flux — the dI/dt register.
     * A steady DC current has fluxP==flux (Δ=0, no induction);
     * a ramping current shows the change Faraday's law reads. */
    int16_t  fluxV[3];         /* polarization momentum — the wave's
     * second variable on EVEN cells. flux[] on an even cell is not
     * a carrier record but the vacuum's field-orientation state:
     * poled by touching cells' Δflux, carried by the committed
     * lattice (discrete Laplacian -> fluxV -> flux). */
    uint8_t  scarPar;          /* annihilation parity record — bit d
     * (faces 0-5) = handedness of the +d-side cell at cancellation;
     * bit 6 = validity tag. A RECORD, not a conductor: kept out of
     * charge so the scar's memory can't itself conduct a burn. */
    uint16_t heat;             /* vacuum heat reservoir (the local temp) */
    uint16_t localDensity;     /* neighbor-sampled density (the gradient) */
    uint16_t well;             /* potential well — mass-sourced scalar,
     * diffused 1 cell/tick with a slow leak: ∇²φ ≈ γφ − βm, a Yukawa
     * profile around mass. RETARDED (the field propagates at lattice
     * speed, so a new mass's reach grows outward — local causality
     * preserved). qAttract declines steer down-gradient toward it —
     * the range a bare neighbor-sample can't carry. Fills vacuum —
     * the sweep is unconditional, not PROC_NODES. */
    int32_t  elec;             /* electrostatic potential — SIGNED twin
     * of well: charge-sourced scalar diffused with the same retarded
     * Jacobi relaxation (grounded shell under qOpenBox; lagged
     * zero-mean subtraction only on the closed torus). ∇²φ ≈ γφ −
     * β·charge, a screened Coulomb profile ~q/r out to the Yukawa
     * range (unscreened at qElecLeak=0). int32 fixed-point: the
     * source term carries <<8 so qp=1 resolves without stochastic
     * rounding — deterministic, exactly C-symmetric, no self-noise
     * hops. qElecPush reads its gradient as F = -q·∇elec
     * — free-space attraction/repulsion with no wire. */
    uint8_t  txnWork;          /* transaction events THIS tick — hops,
     * arms, confirms, transfers, emissions. In a memoryless substrate
     * load leaves no backlog, only throughput: this is the counter.
     * Phase 5 reads it for the phase-advance headroom, then resets. */
    uint32_t bondTick;         /* qTick of FIRST successful confirm —
     * the node's binding birthday, set once and never rewritten.
     * bondAge = qTick - bondTick is the volumetric "nestedness":
     * core nodes are ancient, the accreting shell is young, and a
     * moving knot's age field skews along its velocity axis. */
    uint32_t workAge;          /* lifetime transaction work — the
     * conserved effort integral (bondTick is WHEN it formed, this is
     * HOW MUCH it has done). Monotone, never reset: a busy shell
     * accumulates age faster than a shielded core — callus vs relic. */
    uint32_t localTime;        /* proper time tau = integral of the
     * node's own clock rate (accumulates free_*qPhaseAdv per tick,
     * unbounded — unlike phase's mod-512 wrap). Two nodes with the
     * same bondTick but different load histories DIVERGE here:
     * the twins-paradox ledger, conserved and auditable. */
    int8_t   bondPar;          /* net parity of CONFIRMED bonds —
     * the node's chirality record (saturating ±127). A label, never
     * spent: emission can't erode it. bondPar=0 until first confirm
     * — the node's handedness is SET by its first successful bond. */
    int32_t  momentum[13];     /* structure momentum per pair — the
     * Noether charge of translation symmetry: a STATE, not a fuel.
     * Written only by force (emission recoil, confirmed-offer
     * direction); read by the drift step but NEVER decremented by
     * it — moving costs no momentum, only forces change it.
     * Unbounded p: drift chance saturates at 1 hop/tick = c, so
     * v asymptotes while p diverges — gamma for free. */
    int16_t  creep;          /* per-cell pressure history — ticks this
     * cell pushed a lane and was REFUSED. The carrier-side strain
     * register (vs winding[]'s lane-side wear): honest history,
     * rides the body on hop like momentum; at qCreepYield it
     * becomes force — the cell ruptures through the fatigued lane
     * once and spends the record (creep = plastic flow). */
    uint8_t  packetGen[26];    /* causal depth — how many transaction-
     * caused emissions stand in this quantum's ancestry. Mints=0;
     * stimulated clones, cascade sheds and chained re-offers are
     * parent+1; merges keep the deepest (max). The recursion
     * counter: generation-resolved spectra profile avalanche depth,
     * and the count caps causal chains TTL can't reach. */
    uint8_t  incipGen[26];     /* the standing offer's carried depth —
     * inherited from the armed packet, spent by the clone. */
    uint8_t  sat;              /* saturation semaphore — the overflow
     * flag made neighbor-visible: every register clamp (packet cap,
     * flight cap, deflect/confirm thermal overflow) increments it;
     * it decays 1/16/tick. The steer/lens paths READ it on candidate
     * targets and skip recently-saturated sinks — flow control:
     * "not clear to send", published not propagated. */
    uint8_t  spent;            /* proper-time budget (qPropTime): set on
     * both sides of a mass hop — "this cell spent its tick
     * translating." The next tick's internal processes (evap first)
     * read it and skip: proper time = internal-event count, so a
     * body investing its event budget in motion ticks slower.
     * Decay rate scales (1 - hop fraction): linear dilation, not
     * authored gamma — measured, not assumed. */
    uint8_t  pairOf[26];       /* which lane this lane pairs through the
     * vertex — the through-routing record. Default c^1 (straight axis
     * pairing); a qSwap reconnection re-pairs two committed pairs
     * cross-axis — a bend. The edge multiset never changes (lanes are
     * direction-fixed); only the pairing permutes — a topology move
     * that is free in the ledger but changes which lanes die together
     * when settlement comes. Mutual by construction: pairOf[pairOf[c]]
     * == c. Sub-resolution metadata: at 0.1fm a real substrate would
     * encode pairing geometrically — we keep it explicit (the
     * acceptable-abstraction caveat). */
    uint8_t  packetFrame[12];  /* 2O path-sheet register per EDGE channel
     * (c-6, 0..47): right-multiplied by M26GAUGE on each edge hop —
     * the non-abelian "how you got here" compression. +e=0, -e=1. */
    uint8_t  incipFrame[12];   /* the standing offer's frozen 2O frame —
     * packetFrame copied at arming; the sheet the merge gate
     * compares arriving packets against. */
    uint8_t  desc[M26_DESC_BYTES]; /* descriptor payload — the boundary-
     * carried record. Readers: the complete-handoff copy, the
     * qDescForce contraction, qDescDecoh bath kicks, and the
     * qRestDecay payload gate — inert under EVERY
     * toggle suite (unlike the nominally-dead registers, whose
     * liveness is suite-dependent). Deliberately absent from
     * node_live: a quiescent chunk holding only a descriptor still
     * freezes — desc needs the same >=1-chunk quiet margin as any
     * dead register. Relocates whole on k==mass handoffs, same rule
     * as bondPar; torn hops keep it at the majority site. Layout:
     * b[0..2]=nx,ny,nz b[3]=nt b[4]=v1|flags b[5..7]=pad
     * b[8..23]=dict[16] u8 tags, b[24..]=NSLOTS 6B slots
     * (int16 Q8.8 amp | uint32 word, 16x2b Pauli, pos=dict slot),
     * blocks ordered X,Y,Z. */
    uint8_t  oddFrame;         /* 2O path-sheet register for ODD
     * carriers (0..47): right-multiplied by M26GAUGE on each
     * complete edge handoff — the same non-abelian "how you got
     * here" compression packetFrame gives even-channel traffic.
     * Inert by construction: nothing reads it but the harness
     * (dead-register liveness, same suite as desc). Clears with
     * the vacated site on mass==0. */
} NodeState;
/* eff_dd: effective directional imbalance — committed winding plus
 * parity-weighted HELD offers. The standing-offer cloud steers every
 * pick the node makes (influence without answer — the virtual layer);
 * confirmed energy still settles through winding only. */
static int qModeLedger=0; /* heat underpinned by modes, not a scalar
 * dump. When set: incipNu is a full 8-bit mode frequency (the stim
 * bit7 flag is dropped — geo_gap is re-evaluated at confirm, the
 * current line decides instead of an arming-time snapshot); a
 * channel holds ONE mode — same-nu arrivals stack (boson-like mode
 * sharing), off-resonant arrivals REFLECT back to radiation with
 * their full nu (conservative redistribution replaces the weighted-
 * average merge, which collapsed every spectrum onto its source
 * mean); TTL expiry RADIATES the standing population as packets at
 * incipNu on the standing channel (mode->radiation decay — the
 * second leg of detailed balance after arming), overflow falls back
 * to heat; reflected offers keep their full nu (the legacy reflect
 * path clipped nu>127 silently — an unbooked leak). */
static int INU(const NodeState *o,int c){return qModeLedger
    ?o->incipNu[c]:(o->incipNu[c]&0x7f);}
static int qNuSplit=0;    /* 0=off: conservative collision term —
 * an off-resonant arrival on an occupied channel EXCHANGES nu
 * with the standing mode (uniform random repartition of the
 * pool, exact conservation, zero heat) then scatters onto the
 * mirror channel. Iterated random repartition is the classic
 * route to a Gibbs/Boltzmann occupation law: P(nu)~exp(-nu/mu)
 * with mu the conserved mean. /255 stochastic gate like REFLECT.
 * ev77 = split events. */
static int qRungShift=2;  /* rung-cascade rate: an off-shell standing
 * mode sheds one rung with probability 1/2^qRungShift per tick
 * (mode-ledger only). The frequency-converting channel — matter
 * mediates photon transitions through its own level ladder. */
static int qAttract=0;   /* attractive deflection, 0-255: on a declined
 * offer the packet steers toward the DENSEST edge-neighbor (mass +
 * standing + in-flight occupation) instead of reflecting or scattering
 * to the freest channel — a restoring bias: refused transactions fall
 * toward mass. The substrate's only redirection rule is repulsive
 * (deflect-to-freest); this is the first attractive one — gravity as
 * a statistical bias of scattering toward occupied space. */
static int qLens=0;      /* ballistic deflection, 0-255: per hop, an
 * in-flight packet may swap onto the forward-cone edge channel whose
 * target cell has the deepest `well` — the free particle curves down
 * the potential gradient. The missing half of the force law: qAttract
 * acts only on declines (contact); qLens bends trajectories in vacuum
 * — gravitational lensing, and the precondition for bound orbits. */
static int qCore=0;      /* repulsive core, 0=off / 1..65535 = well
 * threshold: flight targets at/above it are excluded volume — the
 * nucleon-nucleon hard core. Without it every infalling trajectory
 * reaches the absorbing catch zone and deposits; with it the deep
 * well becomes a hill the packet cannot climb, so near-misses skim
 * the boundary tangentially instead of sinking — the precondition
 * for scattering (and possibly orbits). ev69=core deflections,
 * ev70=trapped-core escapes. */
static int qWellDiff=104; /* Jacobi step divisor (s-26w)/qWellDiff —
 * diffusion coefficient D=1/qWellDiff per tick. Stability needs
 * 26/qWellDiff <~ 1 (self-coefficient bounded). */
static int qWellLeak=10; /* leak shift — the field loses w>>qWellLeak
 * per tick (gamma=2^-qWellLeak). Range lambda~sqrt(D/gamma):
 * default (104,10) -> ~3 cells; (26,14) -> ~25. */
static int qWellMode=0;  /* 0=Jacobi relaxation (legacy: harmonic
 * equilibrium — screened ~5x/cell near source, no far tail).
 * 1=EIKONAL cone: w <- max(w, max_n(w_n)-qWellHop), a level-set
 * front propagating 1 cell/tick leaving V = m - qWellHop*r — the
 * LINEAR potential of confinement. Mean-relaxation can't express
 * a long-range field on a 26-stencil (harmonic fixed point dies
 * geometrically); the max-rule carries amplitude outward as a
 * wavefront, which is what a potential IS. */
static int qWellHop=512; /* hop cost for the eikonal cone — sets the
 * slope (force magnitude) and range m/qWellHop cells. */
static int qSpinCouple=0;/* 0=off. Else massive odd pairs sharing a
 * COMMITTED conduit feel a hyperfine exchange force + mass-defect
 * channel from their relative 2O frames: dF=fA^-1*fB, dot=M26DOT[dF]
 * (+4 parallel, 0 orthogonal, -4 antiparallel). Force deposit
 * k=(min(mA,mB)*dot)>>qSpinCouple along the bond axis via AXP —
 * dot>0 repels (parallel swells the composite), dot<0 attracts
 * (antiparallel tightens binding). Mass-defect: an antiparallel
 * pair sheds capped winding from the shared conduit into heat,
 * down to a dot-lowered floor — under qEnergyMass the bound state
 * loses real E_rest = the emitted quantum (Delta->N+gamma). */
static int qDescDecoh=0; /* 0=off. v&255 = kick angle in 1/256
 * turns (th = a*2pi/256, Q8.8 via fsin8); (v>>8)&3 = bath mode:
 * 1 = Z-dephasing (only the Z block survives), 2 = isotropic
 * 3-axis depolarizing (X,Y,Z all kicked). Each tick, every odd
 * desc-carrying cell scans its 26 neighbors for material
 * occupancy (mass>0 || heat>0 || winding[c]>=qCommitMin — w=1
 * transit trails don't count); occ==0 is a strict no-op, so
 * vacuum propagation preserves the record untouched. Each
 * material neighbor contributes one kick with deterministic
 * site tag e=128+hash(ni) — decay rate is density-driven and
 * repeated exposure to the same neighbor entangles the SAME
 * bath mode (unitary until the tag/slot budget overflows).
 * Evicted norm^2 (amp^2>>8) books to qEvents[87] — the pure
 * irreversibility counter; descriptor norm is not lattice
 * energy and is never minted into heat/Etot. */
static int qDescForce=0; /* 0=off. Else the qSpinCouple pair loop
 * takes dot from the local Heisenberg contraction
 * C_AB=<X_A X_B + Y_A Y_B + Z_A Z_B> when BOTH cells carry desc
 * terms (nx+ny+nz>0), instead of M26DOT[dF]. Virtual frame
 * alignment: world axis ax reads internal block
 * |M26ROT[f][ax]|-1 per cell — R(F_A)R(F_B)^T is invariant under
 * common right-multiplication, so the contraction is rigid-
 * translation invariant and oddFrame is never consumed. dot is
 * rounded to the M26DOT scale (4x correlation): product |up up>
 * gives +4, |up dn> -4, the |Psi-> singlet -12 (3x attraction +
 * the deepest gamma shed); cells without a record still read
 * M26DOT. Requires qSpinCouple on. */
static int qWellPush=0;  /* 0=off. Else committed mass reads the well
 * gradient it sits in: momentum[e] += (mass*slope_e)>>qWellPush per
 * tick. The field permeates structure (shielding expt), so this is a
 * VOLUMETRIC force — the only mass<-field<-mass arrow. F=m*grad
 * scaling makes acceleration roughly body-independent. */
static int qElecSrc=0;   /* electrostatic source gain: elec +=
 * qElecSrc*charge per tick. 0 = field OFF (sweep skipped). The SIGNED
 * twin of the mass well — same retarded Jacobi relaxation, but the
 * source is the signed charge ledger. */
static int qElecDiff=104;/* Jacobi divisor for the elec relaxation —
 * default mirrors qWellDiff */
static int qElecLeak=10; /* elec leak shift — Yukawa screening length,
 * default mirrors qWellLeak (range ~16 links) */
static int qElecPush=0;  /* 0=off. Else charged ODD cells feel
 * F = -q*grad(elec): momentum[e] += (charge*(en-ep))>>qElecPush per
 * pair axis — a +q falls AWAY from a +hill (like-charge repulsion),
 * a -q falls toward it. Retarded free-space Coulomb with no wire. */
static int64_t g_elecMean=0; /* lagged zero-mean offset: previous
 * sweep's mean potential, subtracted from each new sample so the
 * signed field stays centered even with net charge in the box. */
/* symmetric right-shift: >> on a negative value floors toward -inf
 * (-1>>14 == -1 while +1>>14 == 0), which silently C-breaks every
 * signed quantity — negative elec tails drain 1/tick faster than
 * positive and negative momentum deposits mint a -1/tick bias.
 * sshift rounds toward ZERO on both signs. */
static inline int32_t sshift32(int32_t v,int sh){
    return v>=0?(v>>sh):-((-v)>>sh);
}
static inline int32_t sshift64(int64_t v,int sh){
    int64_t r=v>=0?(v>>sh):-((-v)>>sh);
    return r>INT32_MAX?INT32_MAX:r<INT32_MIN?INT32_MIN:(int32_t)r;
}
/* Heisenberg contraction of two descriptors in a common world
 * frame: C_AB = <X_A X_B + Y_A Y_B + Z_A Z_B> evaluated as the
 * Pauli-word expectation on |0..0> per shared birth tag:
 *   unique tag on one side must carry I(00)/Z(11) else e=0;
 *   shared (pa,pb): {I,Z}x{I,Z} or X.X/Y.Y -> phase+=0,
 *   X.Y -> +i (phase+=1), Y.X -> -i (phase+=3),
 *   {I,Z}x{X,Y} -> e=0. e=(ph&1)?0:(ph&2?-1:+1).
 * sum16 accumulates sgnA*sgnB*e*ampA*ampB in Q16.16; the return
 * rounds 4*C_AB to the nearest integer (half-LSB before sshift64
 * keeps Q8.8 181^2=32761 -> +4, not +3). Product states land on
 * +-4 (the M26DOT scale); the singlet reaches -12. oddFrame is
 * READ, never consumed — virtual alignment only. */
static int desc_contract(const uint8_t *dA,int fA,
                         const uint8_t *dB,int fB){
    if(fA<0||fA>47)fA=0;
    if(fB<0||fB>47)fB=0;
    int cntA[3]={dA[0],dA[1],dA[2]},cntB[3]={dB[0],dB[1],dB[2]};
    /* corrupt-count guard: block ends may not pass M26_NSLOTS */
    int baseA[3]={0,cntA[0],cntA[0]+cntA[1]};
    int baseB[3]={0,cntB[0],cntB[0]+cntB[1]};
    for(int ax=0;ax<3;ax++){
        if(cntA[ax]>M26_NSLOTS-baseA[ax])cntA[ax]=M26_NSLOTS-baseA[ax];
        if(cntB[ax]>M26_NSLOTS-baseB[ax])cntB[ax]=M26_NSLOTS-baseB[ax];
        if(cntA[ax]<0)cntA[ax]=0; if(cntB[ax]<0)cntB[ax]=0;
        if(ax<2){baseA[ax+1]=baseA[ax]+cntA[ax];
                 baseB[ax+1]=baseB[ax]+cntB[ax];}
    }
    int ntA=dA[3]>16?16:dA[3],ntB=dB[3]>16?16:dB[3];
    /* tag value -> dict slot LUTs (t==0 = empty entry, skip) */
    int posA[256],posB[256];
    for(int t=0;t<256;t++)posA[t]=posB[t]=-1;
    for(int k=0;k<ntA;k++)if(dA[8+k])posA[dA[8+k]]=k;
    for(int k=0;k<ntB;k++)if(dB[8+k])posB[dB[8+k]]=k;
    int64_t sum16=0;
    for(int ax=0;ax<3;ax++){
        int rA=M26ROT[fA][ax],rB=M26ROT[fB][ax];
        int srcA=(rA<0?-rA:rA)-1,sgnA=rA<0?-1:1;
        int srcB=(rB<0?-rB:rB)-1,sgnB=rB<0?-1:1;
        for(int i=0;i<cntA[srcA];i++){
            const uint8_t *sA=dA+24+(baseA[srcA]+i)*6;
            int32_t aA=(int16_t)(sA[0]|(sA[1]<<8));
            uint32_t wA=sA[2]|((uint32_t)sA[3]<<8)
                        |((uint32_t)sA[4]<<16)|((uint32_t)sA[5]<<24);
            for(int j=0;j<cntB[srcB];j++){
                const uint8_t *sB=dB+24+(baseB[srcB]+j)*6;
                int32_t aB=(int16_t)(sB[0]|(sB[1]<<8));
                uint32_t wB=sB[2]|((uint32_t)sB[3]<<8)
                            |((uint32_t)sB[4]<<16)|((uint32_t)sB[5]<<24);
                int ph=0,bad=0;
                /* A's dict positions — B's Pauli via posB LUT
                 * (0=I when the tag isn't B's at all). {I,Z} are
                 * the Z-type codes (0,3); {X,Y} the XY-type (1,2). */
                for(int k=0;k<ntA;k++){
                    int t=dA[8+k];if(!t)continue;
                    int pa=(wA>>(2*k))&3;
                    int pb=posB[t]>=0?(wB>>(2*posB[t]))&3:0;
                    int za=(pa==0||pa==3),zb=(pb==0||pb==3);
                    if(za&&zb){/* compat — phase+=0 */}
                    else if(za!=zb){bad=1;break;}
                    else if(pa==pb){/* XX or YY -> +0 */}
                    else ph+=pa==1?1:3;   /* X.Y=+i, Y.X=-i */
                }
                /* B-only tags must be I/Z on B */
                if(!bad)for(int k=0;k<ntB;k++){
                    int t=dB[8+k];if(!t)continue;
                    if(posA[t]>=0)continue;
                    int pb=(wB>>(2*k))&3;
                    if(pb==1||pb==2){bad=1;break;}
                }
                if(bad)continue;
                int e=(ph&1)?0:((ph&2)?-1:1);
                if(!e)continue;
                sum16+=(int64_t)sgnA*sgnB*e*aA*aB;
            }
        }
    }
    int64_t s4=sum16*4;
    return (int)sshift64(s4+(s4>=0?32768:-32768),16);
}
/* ---- qDescDecoh: local-density Heisenberg bath on desc records --
 * Fixed-point sin/cos (Q8.8, period 2pi = 1608) for the integer
 * kick angle: v&255 counts 1/256-turns -> th8 = a*1608/256. */
static const int16_t FSIN_Q8[33]={
    0,13,25,38,50,62,74,86,98,109,121,132,142,152,162,172,181,
    190,198,206,213,220,226,231,237,241,245,248,251,253,255,256,256};
static int fsin8(int th){
    int m=th%1608; if(m<0)m+=1608;
    int neg=0;
    if(m>=804){neg=1;m-=804;}             /* fold to [0,pi) */
    if(m>402)m=804-m;                     /* fold to [0,pi/2] */
    int idx=m*16/201,frac=m*16-idx*201;   /* idx 0..32, frac 0..200 */
    if(idx>31){idx=31;frac=201;}
    int s=FSIN_Q8[idx]+(int)(((int)FSIN_Q8[idx+1]-FSIN_Q8[idx])*frac/201);
    return neg?-s:s;
}
#define fcos8(th) fsin8((th)+402)
static int rnds8(int64_t v){return (int)sshift64(v+(v>=0?128:-128),8);}
/* One Pauli-bath kick on a packed desc record about local axis ax
 * (0=X,1=Y,2=Z): U = exp(-i th/2 * P_ax X_e). The ax block is
 * untouched; the two mixed blocks lo=(ax+1)%3 / hi=(ax+2)%3 keep
 * amp*cos and emit into each other: lo -> hi at +sin*(word | X_e),
 * hi -> lo at -sin*(word | X_e). The bath tag e multiplies its
 * existing Pauli honestly (I->X, X->I); Y/Z would give an
 * imaginary amplitude — unrepresentable — so the term banks as
 * evicted norm^2 (amp^2>>8). Capacity overflow keeps the top |amp|
 * terms: norm decays SMOOTHLY across the byte boundary — only
 * reversibility (and the banked fraction) is lost. nt<16 lazily
 * inserts e into the dict; a full dict banks the emitted term.
 * Returns the evicted norm^2 sum (booked to qEvents[87] only —
 * descriptor norm is not lattice energy). */
typedef struct{int8_t blk;int16_t amp;uint32_t w;} DescTerm;
static void add_dst(DescTerm *D,int *n,int blk,uint32_t w,
                    int amp,int64_t *ev){
    if(!amp)return;
    for(int j=0;j<*n;j++)
        if(D[j].blk==blk&&D[j].w==w){
            int32_t a=D[j].amp+amp;
            if(a>32767)a=32767;if(a<-32768)a=-32768;
            D[j].amp=(int16_t)a;return;}
    if(*n<2*M26_NSLOTS){
        D[*n].blk=(int8_t)blk;D[*n].amp=(int16_t)amp;
        D[*n].w=w;(*n)++;}
    else *ev+=((int64_t)amp*amp)>>8;
}
static int64_t desc_kick_axis(uint8_t *d,int ax,int c8,int s8,
                              int etag){
    int cnt[3]={d[0],d[1],d[2]},base[3]={0,cnt[0],cnt[0]+cnt[1]};
    for(int a=0;a<3;a++){
        if(cnt[a]>M26_NSLOTS-base[a])cnt[a]=M26_NSLOTS-base[a];
        if(cnt[a]<0)cnt[a]=0;
        if(a<2)base[a+1]=base[a]+cnt[a];}
    int nt=d[3]>16?16:d[3];
    /* read-only unpack — the kick must see ONLY pre-kick amps
     * (in-place merging once polluted later reads: non-unitary
     * drift, the vacdc FA=408 anomaly) */
    DescTerm Src[M26_NSLOTS];
    int nS=0;
    for(int b=0;b<3;b++)for(int i=0;i<cnt[b];i++){
        const uint8_t *s=d+24+(base[b]+i)*6;
        Src[nS].blk=(int8_t)b;
        Src[nS].amp=(int16_t)(s[0]|(s[1]<<8));
        Src[nS].w=s[2]|((uint32_t)s[3]<<8)|((uint32_t)s[4]<<16)
                 |((uint32_t)s[5]<<24);
        nS++;}
    int lo=(ax+1)%3,hi=(ax+2)%3;
    int epos=-1;
    for(int k=0;k<nt;k++)if(d[8+k]==etag){epos=k;break;}
    int64_t ev=0;
    DescTerm Dst[2*M26_NSLOTS];
    int nD=0;
    for(int i=0;i<nS;i++){
        int b=Src[i].blk;
        int16_t a0=Src[i].amp;
        if(b==lo||b==hi){
            int16_t a1=(int16_t)rnds8((int64_t)a0*c8);
            add_dst(Dst,&nD,b,Src[i].w,a1,&ev);
            if(s8==0||a0==0)continue;
            int dst=b==lo?hi:lo;
            int16_t ga=(int16_t)rnds8((int64_t)a0*s8);
            if(dst==lo)ga=(int16_t)-ga;
            if(ga==0)continue;
            if(epos<0){
                if(nt<16){d[8+nt]=(uint8_t)etag;epos=nt++;}
                else{ev+=((int64_t)ga*ga)>>8;continue;}
            }
            uint32_t w2=Src[i].w;
            int pe=(w2>>(2*epos))&3;
            if(pe==0)w2|=(uint32_t)1<<(2*epos);          /* I -> X_e */
            else if(pe==1)w2&=~((uint32_t)3<<(2*epos)); /* X -> I */
            else{ev+=((int64_t)ga*ga)>>8;continue;}     /* iZ/iY -> ev */
            add_dst(Dst,&nD,dst,w2,ga,&ev);
        }else add_dst(Dst,&nD,b,Src[i].w,a0,&ev);
    }
    /* drop decayed/cancelled zero-amp terms, then capacity-prune
     * top |amp| into M26_NSLOTS */
    {int w_=0;
     for(int i=0;i<nD;i++)if(Dst[i].amp!=0)Dst[w_++]=Dst[i];
     nD=w_;}
    if(nD>M26_NSLOTS){              /* keep top |amp| slots */
        for(int k=0;k<M26_NSLOTS;k++){
            int mi=k;
            for(int j=k+1;j<nD;j++)
                if((Dst[j].amp<0?-Dst[j].amp:Dst[j].amp)
                  >(Dst[mi].amp<0?-Dst[mi].amp:Dst[mi].amp))mi=j;
            DescTerm tp=Dst[k];
            Dst[k]=Dst[mi];Dst[mi]=tp;}
        for(int j=M26_NSLOTS;j<nD;j++)
            ev+=((int64_t)Dst[j].amp*Dst[j].amp)>>8;
        nD=M26_NSLOTS;}
    int nb2[3]={0,0,0};
    for(int i=0;i<nD;i++)nb2[Dst[i].blk]++;
    d[0]=(uint8_t)nb2[0];d[1]=(uint8_t)nb2[1];d[2]=(uint8_t)nb2[2];
    d[3]=(uint8_t)nt;
    int bs[3]={0,nb2[0],nb2[0]+nb2[1]},wp[3]={0,0,0};
    for(int i=0;i<nD;i++){
        int b=Dst[i].blk,o=24+(bs[b]+wp[b]++)*6;
        uint16_t ua=(uint16_t)Dst[i].amp;
        d[o]=ua&0xFF;d[o+1]=(ua>>8)&0xFF;
        d[o+2]=Dst[i].w&0xFF;d[o+3]=(Dst[i].w>>8)&0xFF;
        d[o+4]=(Dst[i].w>>16)&0xFF;d[o+5]=(Dst[i].w>>24)&0xFF;}
    /* stale tail between the new end and the old record: clear */
    int used=nb2[0]+nb2[1]+nb2[2],old=cnt[0]+cnt[1]+cnt[2];
    for(int i=used;i<old;i++){
        int o=24+i*6;
        d[o]=d[o+1]=d[o+2]=d[o+3]=d[o+4]=d[o+5]=0;}
    return ev;
}
static inline int32_t eff_dd(const NodeState *n,int e){
    /* held offers weight by ENERGY (incipNu) × parity — a strong
     * field's standing cloud steers proportionally, not per-count */
    return (int)n->winding[2*e]-(int)n->winding[2*e+1]
          +(int)n->incip[2*e]*INU(n,2*e)*n->incipPar[2*e]
          -(int)n->incip[2*e+1]*INU(n,2*e+1)*n->incipPar[2*e+1];
}
static NodeState *grid_current, *grid_next;
/* Jacobi scratch planes — deterministic phase-sync (read-old/
 * write-new each pass; the in-place version raced under OpenMP) */
static uint32_t *phaseA, *phaseB;
/* qWaveGuide scratch — OUTSIDE NodeState (sub-quantum remainders
 * must survive rescan_live's phantom-seal memset; the AoS size is
 * also untouched). waveF = the intermediate field between the two
 * sub-steps; waveRem = per-site sub-quantum H remainder bank.
 * W_QUANT H-units per 1 ledger (heat/nu) unit. */
static int16_t (*waveF)[3]=0;
static int64_t *waveRem=0;
static int32_t *waveEmit=0;   /* staged radiate() wake-split energy
 * in ledger units — consumed by the next Phase-1d sub-step 1 (axis 0).
 * Counted in moore26_wave_rem_get as W_QUANT*Sum so the ledger has no
 * gap between the packet's nu debit and the wave injection. */
#define W_QUANT (1LL<<20)
static int qWaveGuide=0;   /* 0=off (legacy leapfrog, bit-identical).
 * Else the two-layer mutually-conserving wave-particle dial
 * (Campaign 5). bits0-7 = p_steer/255; bit8 = Poynting-weight hybrid
 * (0=pure S, 1=S*isqrt(U)); bit9 = Phase-3 on-shell bath top-up;
 * bit10 = radiate() wake-split staging; bit11 = wave-only sentinel.
 * ANY nonzero value runs the two symplectic sub-steps + quadratic
 * bath ledger — Phase 1d executes TWO sub-steps per tick
 * (exact 2*(1/sqrt2)=sqrt2 cells/tick = the FCC packet hop speed)
 * under an exact quadratic ledger
 *   H = sum eps v^2 + sum_edges (fP_j-fP_i)(f_j-f_i)
 * booked at W_QUANT resolution through the per-site waveRem[]
 * remainder bank — dissipation/kicks/top-ups can only ever pay
 * INTO heat, never mint. Bit packing:
 *   bits 0..7  p_steer — per-hop Poynting-steering probability /255
 *              (0 = speed-matched wave + exact ledger only)
 *   bit 8      steering weight — 0 pure Poynting S, 1 S*isqrt(U_nbr)
 *   bit 9      Phase-3 on-shell bath top-up (draw the on-shell
 *              deficit from local heat — vacuum as counterparty)
 *   bit 10     native radiate() wake-split (dw = nu>>3 -> waveEmit)
 *   bit 11     wave-only sentinel (2-substep wave, p_steer=0,
 *              top-up off, wake off — the clean quadratic ledger)
 * ev88=steers  ev89=top-up drawn  ev90=starved confirms. */
/* qMaxwell scratch — staggered curl-coupled E/B gauge field
 * (Campaign 6, Wall 2). OUTSIDE NodeState like the wave arrays:
 * sub-quantum remainders and field state must survive rescan_live's
 * phantom seal, and the AoS is untouched (qMaxwell==0 keeps the
 * engine bit-identical).
 *   maxE[si][a] — electric field on the 3 primal edges leaving
 *                 (x,y,z) along +a (a=0,1,2)
 *   maxB[si][a] — magnetic field on the 3 primal faces at (x,y,z):
 *                 Bx on the yz face, By on zx, Bz on xy
 *   maxE0/maxB0 — read-only snapshots for race-free sub-steps and
 *                 the exact energy ledger
 *   maxJ[si][a] — charge-conserving edge current deposited by
 *                 Phase-1c hops/conduction, consumed in Phase 1d
 *   maxRho[si]  — EXTERNAL-J injected charge bookkeeping ONLY:
 *                 moore26_maxwell_J_add bumps it (src -= dj on the
 *                 edge tail, += dj at the head) so the Gauss metric
 *                 divE - MQ*charge - maxRho == 0 stays meaningful
 *                 under antenna drives. Internal hop/conduction
 *                 deposits never touch it — they exactly compensate
 *                 the lattice charge register's own move.
 * int32 with MQ_SCALE=256 per unit charge resolves q=1 to r=14. */
#define MQ_SCALE 256
static int32_t (*maxE)[3]=0,(*maxB)[3]=0;
static int32_t (*maxE0)[3]=0,(*maxB0)[3]=0;
static int32_t (*maxJ)[3]=0;
static int32_t *maxRho=0;
static int qMaxwell=0;   /* 0=off (legacy engine untouched).
 *   bits 0..3  push_sh — Lorentz F=q(E+vxB) right-shift
 *            (0 = field evolution + current deposition only)
 *   bit 4 0x10 wave evolution — the 2-substep pre-shifted Yee curl
 *   bit 5 0x20 mirror (maxE>>4,maxB>>4) into flux/fluxV for the
 *            visualizer + qWaveGuide inspection
 *   bit 6 0x40 vector-Poynting hook — steering reads S=Ebar x Bbar
 *   bit 7 0x80 push diagnostic — drop the v x B term (E-only push)
 *   bit 8 0x100 push diagnostic — local 1-site mx_cell_eb stencil
 *            (skip the 19-point self-wake dilution; r0-sweep control)
 *   bit 9 0x200 Yee substeps = 3 (c_EM = 1.5 > sqrt2 FCC hop — keeps
 *            even saturated |p|>=m diagonal hops inside the light
 *            cone). 0 = 2 substeps (c_EM = 1)
 * ev91 = |electric impulse| deposited, ev92 = |v x B impulse|,
 * ev93 = |total impulse| deposited (ka: Fe+Fb can clear 2^push_sh
 * while each component alone cannot — ev91=ev92=0 with ev93>0). */
static int qDielectric=0;/* 0=off. Else edges touching a charged cell
 * update Ampere with permittivity eps = 1 + (|q0|+|q1|)>>qDielectric:
 * E1 = E0 + (curlB - J)/eps — the implicit-division dielectric, the
 * lagged J_p=chi*dE deposit measured unstable (feedback gain >1).
 * Bound charge polarizes in place — no carrier hop, no plasma
 * runaway; the wave SLOWS in the medium (c_eff = c/sqrt(eps)) and
 * impedance mismatches at faces reflect. divE reads the induced
 * bound divergence as residual — physically it IS the surface
 * charge a real dielectric shows; the Gauss ledger can't tell
 * bound from free. */
/* forward decls — radiate() (below) uses these before their
 * definitions can sit beside the dials they read. */
static inline int64_t isqrt64(int64_t v);
static inline int wave_vsl(uint32_t mn);
static inline uint32_t site_maxwind(const NodeState *o);
/* visualizer + snapshot buffers (see the Cascade export section) */
static uint8_t *rgBuf=0;
static NodeState *saveBuf=0;

/* vacuum-skip ledgers — 8x8x8 macro-chunks */
#define CHUNK 8
static int CW,CH,CD,nChunks;
static uint8_t *chunkLive, *chunkProc;
static int *procList, nProc;

static uint64_t qEvents[96];   /* 48 used; 60/61 = drift diagnostics; ev64 = creep yield; ev80 = bathEq investments */
static uint64_t qKickSink=0;   /* funded qRecoilLaw confirm-kick
 * debits (nu>>N leaving ledgered registers into momentum — a
 * one-way kinematic sink). Inside moore26_ledger_get() but kept
 * OUT of qEvents[44]: ev44 is strictly the sub-grid heat drain
 * that wave-guide/heat-conduct close their books on — counting
 * kicks there double-books them next to signed momentum[]. */
static uint64_t qTick;
static uint64_t qSeedSalt;  /* per-trial decorrelation: folds into
 * every rand_site draw, replacing the old k*37 idle-tick shift (the
 * idles cost ~2s/tick each — a full shot's worth of dead compute by
 * late k). moore26_init resets it; harnesses set it per trial. */
/* pkn_merge: `emit` quanta at `nu` join channel c's shared packetNu
 * register — count-weighted average, truncation remainder to heat
 * (ev52, booked). A bare `packetNu=nu` overwrite reprices every
 * standing packet on the channel by (nu-nu_old)*count with no
 * ledger entry — the closed-box mint the planckbath arm measured
 * (audit: +1k..+591k quanta at vac_spec=47). Caller still does the
 * packet[] increment (this merges the nu pool only). */
static void pkn_merge(NodeState *n,int c,uint32_t nu,uint32_t emit){
    uint32_t k=n->packet[c];
    if(nu>255)nu=255;
    if(!k){if(emit)n->packetNu[c]=(uint8_t)nu;return;}
    if(!emit)return;
    uint64_t tot=(uint64_t)n->packetNu[c]*k+(uint64_t)nu*emit;
    uint32_t nn=(uint32_t)(tot/(k+emit));
    if(nn>255)nn=255;
    uint64_t rem=tot-(uint64_t)nn*(k+emit);
    n->packetNu[c]=(uint8_t)nn;
    if(rem){uint32_t h=n->heat+(uint32_t)rem;
            n->heat=(uint16_t)(h>65535?65535:h);
            qEvents[52]+=rem;}
}
/* radiate: emit `emit` packets at `nu` on channel c, born/par given.
 * Packet-register overflow thermalizes to heat (ev52 — booked,
 * never dropped). Shared by TTL radiative decay and rung cascades. */
static void radiate(NodeState *n,int c,uint32_t nu,
                    uint32_t emit,uint32_t born,int8_t par,uint8_t gen){
    uint32_t room=255-n->packet[c];
    if(emit>room){uint32_t over=(emit-room)*nu;
        uint32_t h2=(uint32_t)n->heat+over;
        n->heat=(uint16_t)(h2>65535?65535:h2);
        qEvents[52]+=over;emit=room;
        if(n->sat<255)n->sat++;}
    /* qWaveGuide bit10 — WAKE SPLIT: each emitted quantum sheds a
     * dw = nu>>3 share into the co-propagating wave. The dw is STAGED
     * in waveEmit[si] (ledger units, counted by wave_rem_get) and
     * injected by the next Phase-1d sub-step 1 as an exact quadratic
     * velocity kick — the packet's nu pays the wave on a deferred
     * receipt, no unbooked mid-tick register writes. */
    if((qWaveGuide&1024)&&emit){
        uint32_t dw=nu>>3;
        if(dw){
            int si=(int)(n-grid_next);
            int64_t e=(int64_t)waveEmit[si]+(int64_t)emit*dw;
            waveEmit[si]=(int32_t)(e>0x7fffffff?0x7fffffff:e);
            nu-=dw;
        }
    }
    if(emit){uint8_t g=(n->packet[c]&&n->packetGen[c]>gen)
                       ?n->packetGen[c]:gen;
             pkn_merge(n,c,nu,emit);
             n->packet[c]+=(uint8_t)emit;
             n->packetBorn[c]=(uint8_t)born;PAR_MERGE(n,c,par*emit);
             n->packetGen[c]=g;}
}
/* TRANSACTION JOURNAL — God's-eye audit ring: every audited event
 * writes {tick,src,dst,kind,amount}. Conservation becomes replay —
 * a ledger imbalance is a discovery, not an error. */
#define QJRN 4096
static uint32_t qJTick[QJRN];
static uint8_t  qJKind[QJRN];
static int32_t  qJSrc[QJRN],qJDst[QJRN],qJAmt[QJRN];
static int qJPos=0;
static void jrn(int src,int dst,int kind,int32_t amt){
    qJTick[qJPos]=(uint32_t)qTick;qJKind[qJPos]=(uint8_t)kind;
    qJSrc[qJPos]=src;qJDst[qJPos]=dst;qJAmt[qJPos]=amt;
    qJPos=(qJPos+1)&(QJRN-1);
}
static int qFusionWall=256;   /* pair-production energy threshold —
     * nua+nub must clear it (each packet above ~mc2, not a crowd
     * of weak ones) */
static int qCommitMin=32;
static int qEnergyMass=0;   /* 0 = hop gate + well source read o->mass
    * only (the m_inert != E_rest gap mass-audit measured at 0.000).
    * 1 = both read total confined REST energy E_rest = mass +
    * SUM(winding) + heat + strainBank — the same currency the
    * conservation ledger already books 1:1. In-flight registers
    * (massFlight, packet) and virtual offers (incip) stay out:
    * they're kinetic or unconfirmed, not rest. */
static inline uint32_t EREST(const NodeState *o){
    uint64_t e=o->mass;
    for(int c=0;c<QChannels;c++)e+=o->winding[c];
    e+=o->heat; e+=o->strainBank;
    return e>65535?65535:(uint32_t)e;
}
static int qGroundFloor=512;
static int qLaunchMode=0;   /* 0=massFlight 1=packet+fwd 2=packet-bck 3=direct */
static int qConfirmCap=160;
static int qRecoilLaw=4;   /* 0 = legacy flat minted ±1 confirm kick.
    * N>0: funded species-aware impulse — confirm kick = nu>>N debited
    * from the structure deposit (p=E/c quantized), and hop-transit
    * bookkeeping records (incipNu 0x40) clear the ledger without
    * force, acks or thermalized expiry — paperwork, not offers. */
static int qCatchRecoil=0;  /* 0 = baseline: absorption kicks (confirm,
    * reflect, massFlight catch) book onto the transacting cell — but
    * packets never arm on odd cells, so radiation pressure always
    * lands on the even CONDUIT and dies there unless a share/press
    * toggle moves it. Nonzero: the signed impulse routes to the odd
    * mass-bearing face-neighbor — the knot takes the push its
    * surface conduit confirmed. Orthogonal to qRecoilLaw: it only
    * retargets the same write, never adds a second booking. */
static int qCatchGate=16;
static int qCapGate=1;   /* capacitor gate: 0=open pump, 1=held-exempt, 2=parity */
static int qFuseGamma=0; /* 0=off. Else a HELD cell stuck over-massed
 * (bl<bm*4 disequilibrium that the held-exemption freezes — every
 * route already committed) discharges (mass-lw/4)>>qFuseGamma per
 * tick as a transporting packet: suppressed evaporation rerouted to
 * radiation. Merger pools both parents' mass onto shared cells —
 * the unbound share IS the binding-energy defect (n+p -> d+gamma). */
static int qRecon=0;     /* reconnection settlement quantum/tick on
     * competing held pairs — the crowding-licensed decay channel
     * (Vinen analog): per-cell rate ~ (nHeld-1)*qRecon */
static int qSwap=0;      /* partner-exchange rate 0-255: two held
     * through-routes at one vertex swap tails (the reconnection the
     * crossing experiment measured absent). Pure pairOf permutation —
     * topology-preserving, zero ledger cost; settlement then acts on
     * the new pairing. ev78. */
static int qMutFric=0;   /* mutual friction 0-255: bath dissipates
     * circulation — per-lane hit rate ~ (heat*qMutFric)>>8/255,
     * winding->heat 1:1. Vanishes at T->0 (vortex immortality);
     * the quench's missing lane-death channel. ev79. */
static int qBathEq=0;    /* thermal occupation 0-15: two-way bath
     * exchange — the invest half mutfric lacks. Lane content should
     * be set by the bath it couples to (mode occupation), not by
     * formation depth. Target w̄ = heat>>qBathEq; above w̄ the lane
     * sheds to heat, below it the bath invests heat->winding at a
     * gap-proportional rate — a detailed-balance pair with a fixed
     * point at w̄(T), formation-independent. ev79 erode, ev80 invest. */
static int qRestDecay=0; /* rest decay shift 0-15: 0=off. A cell with
     * ZERO momentum on every pair AND no committed lane sheds
     * mass>>n per tick into heat (floor 1 — the mass<2^n fixed-point
     * fossil never forms; drains to 0). Flying carriers carry p!=0
     * and are immune by construction — rest-frame decay, free time
     * dilation. The corridor-lifecycle dial: a parked record dies in
     * ~2^n ticks. Conserving: mass->heat 1:1, phonon product. ev85. */
static int qUnbound=0;   /* metastability gate 0-255: mass at a node
 * with NO held pair radiates packets — free lumps are unpaired
 * positions, bound states are the attractors. Emission inverts pair
 * production's dep>>5 book: -k mass, +k*32 nu in flight. */
static int qPolRad=0;    /* polarized-mass radiation gate 0-255: net
 * bound charge sheds parity-matched quanta until neutral. */
static int qOpenBox=0;   /* open-box shell thickness in cells: cells
 * within N of any face absorb mobile flux instead of relaying —
 * packets (nu), massFlight, chargeFlight, and local heat exit the
 * window and book to qExport[]. 0 = torus (the sealed box). The
 * substrate is unbounded — edgeless, not "infinitely large": every
 * node's registers are strictly finite, but no boundary condition
 * exists for a wall to be. The closed box was always a finite-window
 * artifact — this is the honest analog of radiation leaving the
 * observed region. Structure (winding/mass/incip) is untouched. */
static int qWrap=0;      /* periodic STRUCTURE boundary bitmask
 * (1=x, 2=y, 4=z). Mobile flux already lives on the torus — nbr()
 * wraps every packet/field hop. What stays clipped are the bound-state
 * transport paths (mass relay, winding commit, conduit bond-share,
 * conduction): a walker parks at x=W-1 with its momentum intact. On a
 * wrapped axis those lookups fold mod the pow2 dim and structures cross
 * the seam like flux does. Unwrapped axes keep the open-box wall, and
 * qOpenBox/qAbsorbWall still drain their shells either way. 0 = the
 * sealed baseline. */
static uint64_t qExport[4];  /* 0=packet nu, 1=mass flight,
    2=heat, 3=charge magnitude — the boundary ledger */
static int qReconRad=0;  /* settlement product: 0=mass (re-parked),
     * 1=radiation — annihilation emits a quantum down the dying
     * pair's own route; energy leaves the region like sound */
static int qAxialCatch=0;
static int qIncipTtl=6;   /* arbitration window — how many ticks an
     * unconfirmed offer stands before the vacuum reclaims it to
     * heat. The substrate's effective reach: a longer window lets
     * transaction influence walk further before timing out, at the
     * price of a denser standing-offer cloud (armed>=cap declines
     * rise — congestion is the constraint class that pushes back). */
static int qDirBias=0;
static int qDeflectAlign=0;
static int qString=0;       /* confinement-style tension: while a
 * bond's measured reach exceeds qSlack, its bend cells take a
 * CONSTANT mutual pull (sigma per completed transaction) — force
 * independent of stretch magnitude, silent when slack. 0 = off. */
static int qSlack=2;
static int qTension=0;     /* bond stretch -> mutual pull: when a
 * bond's measured ACK reach grows by dd hops, the conduit's two
 * bend cells take min(dd,qTension) kicks toward each other.
 * 0 = off. The speed limit IS the distance meter. */
static int qReflect=0;      /* declined offers REFLECT down the mirror
 * member c^1 (recoil = 2 kick units on the refuser) instead of
 * deflecting/thermalizing — P = qReflect/256 per decline. 0 = off. */
static int qArmBurst=1;     /* max offer negotiations per channel per
 * tick. The packet count is a swarm amplitude: serializing at 1 makes
 * a trickle and a firehose transact identically — density invisible
 * to the ledger. >1 lets each quantum roll its own catch; the table
 * fills to cap and the excess converts to declines/recoil, so
 * transaction pressure becomes proportional to incident flux. */
static int qStallLoad=32;   /* conduit incipient count that hard-stalls
 * a mass hop — the medium's traffic sets the knot's speed. 0 = off. */
static int qCarveLoad=16;   /* conduit load that slows the carve
 * (shift--): partial backpressure below the stall. 0 = off. */
static int qCapSame=4;      /* arming cap vs SAME-sign parity arrivals */
static int qCapBase=13;     /* arming cap at zero charge */
static int qCapShift=3;     /* non-same-sign cap = base - |charge|>>shift */
static int qWornGate=16;    /* committed-winding wear that halves transit
 * decay (the conductance-memory threshold: a carried lane is fast) */
static int qSat=128;          /* the pair-saturation pressure gauge — shared
 * by emission routing, Meissner relaxation, over-pressure shunt,
 * occupancy pick and the string-break tube detector. One constant,
 * five mechanics: if knot stability tracks this independently, the
 * coupling is structural not coincidental. */
static int qChargeShed=4;     /* charge mobility: routed winding and mass
 * launches displace charge>>qChargeShed (1/16 per event) — how fast a
 * bound charge record drifts with its energy. */

static int qDdShift=0;
static int qBendShift=0;
static int qRadShift=0;
static int qPhaseGate=0;
static int qPhaseSync=1;
static int qMergeGate=0;   /* merge-on-phase arbitration: offers
     * joining a standing cloud must be in-phase (circular distance
     * of born-ops) with something armed — else thermalize (0=off) */
static int qVacFloor=128;   /* heat threshold for thermal re-emission —
     * lower = warmer ambient floor; the bath is heat-funded (sealed),
     * so cold vacuum stays honestly dark */
static int qVacRate=64;     /* re-emission odds: 1/qVacRate per hot node
     * per tick (0=off) */
static int qVacSpec=0;      /* 0=legacy point map nu=h>>3. spec&15:
     * 1-12 = authored K (continue-odds h*254/(h+K)); 15 = DERIVED
     * floor-coupling (odds (h-vacFloor)/h, mean h/floor, zero new
     * constants). bit4 (+16) = BUNCHING: emit weighted by (1+n)
     * per channel-mode and JOIN at the mode's nu — the Bose
     * final-state factor; empty modes take the spontaneous walk.
     * bit5 (+32) = MODE DENSITY: sum 3 independent walks — the ν²
     * factor IS the 3 spatial dimensions (Planck photon-count
     * shape, dilute limit). */
static int qWearDecay=0;    /* medium-forgetting shift: conduit winding
     * loses w>>N per tick (0=off, permanent memory). Applies ONLY to
     * the transport graph — odd-cell winding is structure, not medium.
     * Exponential above 2^N, stochastic full-fade below (rails truly
     * vanish). A forgetting medium makes wear-mediated routing
     * diffusive rather than crystalline — the warm-routing dial. */
static int qMergeMin=0;    /* arbitration is an absorber property: only
     * nodes with mass >= qMergeMin host a refusing field (0=any node) */
static int qFrameGate=0;   /* sheet-aware merge arbitration (0=off):
     * an arriving offer is declined to heat when its 2O frame is the
     * conjugate sheet (-e) of EVERY standing incipient — non-abelian
     * path memory joins the op-phase gate as an arbitrance axis */
static int qOfferTorque=0; /* offer field drags node phase (0=off,
     * else right-shift divisor on the incipient pull sum) */
static int qPhaseAdv=0;   /* local phase advance rate per headroom unit
     * (0=off): phase ticks by (qWorkCap - load) * qPhaseAdv each cycle
     * before the Jacobi pull. Time is the capacity a node did NOT
     * spend on external routing (the C_i = C_max - C_s budget). */
static int qWorkCap=32;   /* per-node transaction bandwidth — the C_max.
     * load = armed incipients + txnWork (this tick's hops/arms/
     * confirms/transfers/emissions). 32 exceeds every measured load
     * (~2/tick on a working knot) -> absolute time by default;
     * lowering it authors a bandwidth where congestion bites. */
static int qParGate=0;    /* helicity gate at CONFIRM (0=off): offers
     * whose incipPar disagrees with the node's bondPar are declined —
     * a left-handed knot refuses right-handed flux. bondPar is set
     * by the FIRST confirmed bond: self-polarizing chirality. */
static int qAlignGate=0;  /* coherence gate at CONFIRM (0=off, 1..255):
     * an offer on pair e confirms only if that pair's |dd| >=
     * max|dd| * qAlignGate/256 — the knot preferentially accepts
     * flux that agrees with its committed axis. Emission is already
     * direction-biased (eff_dd); this makes ABSORPTION handed:
     * helicity-selective accretion — the spin-filter. */
static int qMomentum=0;   /* inertial drift (0=off, 1..255): per-tick
     * chance |p|*qMomentum/256 that a node pushes one committed
     * winding unit of a pair forward along its momentum direction.
     * The drift reads momentum but does NOT spend it — p persists
     * until a force changes it: Newton's first law as mechanics. */
static int qMassCap=0;    /* Compton ansatz (0=off): per-node clock
     * bandwidth = mass*qMassCap/16 instead of flat qWorkCap — a
     * heavier node has more headroom -> faster proper time.
     * tau_rate = k*mass - C_s : rest frequency proportional to
     * bound mass, still taxed by interaction load. */
static int qBondAge=0;    /* bond seniority -> erosion temper (0=off):
     * P(emission refused) rises with (qTick - bondTick)*qBondAge/65536
     * — an aged node sheds harder than a fresh one. The knot anneals:
     * its oldest core hardens from its own formation history. */
static int qVolShare=0;
static int qChainShare=0;
static int qSpecMem=0;   /* spectral memory: absorbed offers stand
 * as modes at the heard nu instead of winding-depositing — the
 * node echoes foreign frequencies on a delay (0=off, 1-255 roll) */
static int qBoundCond=0; /* boundary conditioning: a standing mode
                            * is an open door for its own nu —
                            * primed arrivals bypass the cap */
static int qSkeletonShift=0; /* 0=baseline: skeleton bleeds >>3 at
 * edges / >>6 interior during the relay handoff — flesh outruns
 * bone, the exoskeleton effect. Nonzero = subtract from the bleed
 * shift (clamped >=0): skeleton migrates faster, up to full
 * handoff at +3 on edges — the documented underflow landmine,
 * exposed on purpose so mid-rate bleed survivors can be mapped. */
static int qBondShare=0;   /* 0=off: momentum strictly per-cell.
 * Nonzero = right-shift: an odd cell deposits momentum[e]>>qBondShare
 * into each committed face conduit (donor-debited) — bound structure
 * equilibrates impulse through the medium, composites move as one. */
static int qVolRoute=0;    /* 0=argmax-axis hop (baseline). Nonzero:
 * hop axis drawn ~|p| per tick — composite momentum walks its
 * vector (zigzag path, vector centroid). The multi-axis dead state
 * becomes the path distribution. */
static int qChargeKick=0;  /* 0=off: charge is a record, not a force.
 * Nonzero = right-shift: two charged odd cells sharing a committed
 * conduit push each other along the bond axis, signed by the charge
 * product — like repels, unlike attracts. k=min(|qa|,|qb|)>>shift
 * spread across the face axis's 4 transport pairs (AXP) — force is
 * CONDUCTED through shared structure, never cast across a gap.
 * AUTHORED coupling (like qTension): ev58 counts delivered impulse;
 * what funds it is an open question. */
static int qChargeRange=0; /* 0=direct conduit only. Nonzero = BFS
 * depth: the kick walks the committed even-cell graph (edge-adjacent
 * cells with a committed winding pair) to the first charged+massive
 * odd terminus — force at range ALONG the wire, push still landing
 * on the entry face's axis. The wire is the medium; the endpoint
 * is where it pushes. */
static int qChargeFlow=0;  /* 0=off: charge records are carried only
 * by the mass relay. Nonzero = right-shift CONDUCTION: across a
 * committed conduit the higher-potential side sends
 * k=(qa-qb)>>shift of its signed charge record to the partner —
 * charge diffuses odd->odd down its own gradient while the lattice
 * (mass) stays home. This is the wire's amperage: ev60 counts
 * charge in transit. Only the higher side sends, so each link
 * resolves in one writer-pair; reads grid_current so the wave
 * travels 1 link/tick (no in-tick cascade). Clamped to dq/2 —
 * a link can never ring. */
static int qChargeHeat=0;  /* 0=off. Nonzero = right-shift Joule
 * heating: k>>shift of every conducted charge transfer lands as
 * heat at the receiving site — the resistor warms with current.
 * AUTHORED mint (funding: the dropped potential, unbookkept). */
static int qHeatPump=0;    /* 0=off. Nonzero = a FUNDED EMF: an odd
 * cell carrying heat + a bondPar polarity is a battery. Along the
 * first axis whose both face conduits are committed (the wire runs
 * through the pump), it moves k=qHeatPump charge units from the
 * upstream odd partner to the downstream one — direction by
 * bondPar sign — paying 1 heat per unit. Not a mint: charge is
 * relocated, heat is debited. ev61 = charge pumped. */
static int qPumpCarnot=0;  /* 0=legacy pump (unbounded converter —
 * measured as an isothermal demon). Nonzero = the CARNOT pump:
 * work must be paid with entropy. For every w units of charge
 * work the pump REJECTS r=w*hc/(hp-hc) heat onto the downstream
 * (cold-side) cell, so eta = w/(w+r) = 1-hc/hp EXACTLY — the
 * Carnot bound computed from locally-read temperatures. The
 * isothermal demon dies: hc>=hp means no gradient, no work. */
static int qHeatFlow=0;    /* 0=off. Nonzero = conduction shift: each
 * tick every unordered Moore pair transfers (ha-hb)>>qHeatFlow from
 * hot to cold — a discrete Laplacian on the whole stencil,
 * antisymmetric so the exchange is EXACTLY conserved. Until this,
 * heat was strictly per-node (minted, drained, re-emitted, pumped —
 * never flowing): no gradients, no equilibration, no Fourier's law.
 * Diffusivity ~ stencil geometry / 2^qHeatFlow. */
static int qMagKick=0;     /* 0=off: current is invisible to force.
 * Nonzero = right-shift AMPERE LAW: on a committed conduit the two
 * endpoint cells' flux registers (recent directed charge
 * throughput) dot together — k=|f_i.f_j|>>shift pushed along the
 * link axis, ATTRACT when parallel (dot>0), REPEL when
 * antiparallel. A relay hop writes flux too — a moving charged
 * body is a current element, the substrate's Lorentz. ev21 =
 * delivered impulse. */
static int qDiode=0;       /* 0=off: conduit bondPar is inert for
 * conduction. Nonzero = POLARIZED CONDUCTION: a committed conduit
 * whose bondPar!=0 passes charge flow only along its signed axis
 * (+bondPar = +axis direction). A one-way junction — the
 * battery's internal-short fix and the seed of nonlinear parts. */
static int qTransPar=0;    /* 0=off (default): relay leaves the conduit
 * chirality-blind. Nonzero = TRANSIT SOIL: the face conduit a knot
 * clears through keeps the transiting bondPar — winding records HOW
 * MUCH crossed, bondPar records WHAT crossed. The even-cell launch
 * reads its own bondPar, so a knot's wake then carries matter
 * chirality as charge (the missing chirality->bath link). */
static int qTransGate=0;   /* 0=off (default): conduit bondPar is a
 * soil record only. Nonzero = TRANSIT GATE: the soil becomes a
 * routing law — a face conduit this hop presses on, holding bondPar
 * whose sign disagrees with the lump's, refuses the transit. The
 * record cannot gate on charge (the fluid drains the first time it
 * resists — a wall must not be built of what it restrains): it
 * gates on the committed chirality record, which a refused lump can
 * never overwrite because the soil writes only on a completed
 * transit. Matching chirality passes and re-soils (no-op); first
 * crossing owns a virgin lane — nucleation. ev81 = refusals. */
static int qMagRange=0;    /* 0=direct conduit only. Nonzero = BFS
 * depth over committed even cells to the first odd terminus
 * bearing FLUX (a current element — charge may be 0: a ghost
 * wire carries pure current). The Ampère force walks the wire
 * like qChargeRange walks it for charge. ev22 = impulse. */
static int qMagInd=0;      /* 0=off. Nonzero = right-shift INDUCTION:
 * a conduit's CHANGING partner flux (Δflux = flux-fluxP — DC
 * reads Δ=0, matching Faraday) drives an EMF: k=|Δ|>>shift of
 * this cell's charge pushed to its odd neighbor on the
 * Lenz-signed side — the induced current opposes the change.
 * Conserving (self debited, neighbor credited); EMF work is
 * authored like qTension. ev24 = induced charge moved. */
static int qIndLoad=0;     /* 0=free EMF (authored work). Nonzero =
 * FUNDED induction: the partner's flux is debited by the same
 * dir*k the receivers gain — the reflected-impedance term, so
 * the primary pays for the secondary's induced current. The
 * limit cycle and the wave then draw on a real current, not
 * an authored one — measurable as primary flux sag. */
static int qVacPol=0;      /* 0=off. Nonzero = right-shift VACUUM
 * POLARIZATION: flux[] on an even cell is the field-orientation
 * state of the conduit lattice, not a carrier record. A touching
 * odd cell's Δflux poles the conduit (en.flux += Δ); committed
 * even cells couple to committed even neighbors through a
 * discrete Laplacian carried by fluxV[] (fluxV += Lap>>shift,
 * flux += fluxV) — a wave living on bare committed structure,
 * no carriers required. The conduit then reads as an induction
 * SOURCE (qMagInd law, Δ from en itself) so a polarized chain
 * drives EMF on the endpoint detector: light = a propagating
 * local state-change, observed only through what mass does. */
static int qPolProp=0;     /* 0=off. Nonzero = PROPORTIONAL POLING:
 * the conduit relaxes toward its touching carriers' PRESENT flux
 * (en.flux += (±carrier_flux - en.flux)>>|shift|), not toward the
 * integrated Δ-history the qVacPol write stores. Field ∝ live
 * current: ramp-up and death-spike writes can't dominate, and a
 * wire that stops carrying releases its field. + = paramagnetic
 * (aligned: pulls carriers to the conduit), - = diamagnetic
 * (anti: pushes carriers inward — the bottle sign). Uses the
 * same committed-conduit gate and wave propagation as qVacPol. */
static int qVacWave=0;     /* 0=off. N>0 = SEAM A INVERSION + the
 * Dirichlet mass threshold: the empty lattice IS the wave medium —
 * Phase 1d runs the flux/fluxV leapfrog across every in-bounds edge
 * neighbor (deg<=12) instead of only committed-committed links.
 * Occupancy re-enters as the BOUNDARY:
 *   mass>=qVacWave     -> Dirichlet mirror (flux=fluxV=0, insulated
 *                        from qEmBath kicks and heat conduction)
 *   0<mass<qVacWave    -> optically transparent dust (real matter,
 *                        no wave effect)
 *   mn>=commitMin, no mass -> refractive defect (local vs+1,
 *                        n=sqrt(2) slowdown, lossless)
 *   bare vacuum       -> open lossless medium
 * Ladder: pair-production dust ~15 < mirror plates ~24 < even
 * launch 32 — qVacWave=16 seats a watertight plate above dust.
 * flux/fluxV count in node_live under the dial (the well lesson:
 * a propagating field must survive the phantom-seal) but stay
 * invisible to node_opaque (light crosses, it isn't absorbed). */
static int qVacFlight=0;   /* 0=off. 1 = packet-sector density-DOF
 * inversion (qVacWave's sibling): bare vacuum is lossless —
 * 0 nu/link toll, no drip, no bare-cell catch — and opacity lives
 * in medium occupancy. Under the dial:
 *   - the localDensity tax base drops packet/massFlight (self-
 *     ghost: a packet's departure cell read itself opaque); the
 *     flight scan uses node_opaque_flight, keeping mass/heat/
 *     winding/charge/bondPar/momentum/incip/strainBank
 *   - attenuation = (v*live)>>sh with sh=8+worn/64/256 tiers +
 *     UNBIASED stochastic rounding on the low bits — v=1 and
 *     v=64 pay identical per-quantum rates (the dm=7 drip floor
 *     is OFF: keeping it would ~3x v=1's rate vs v=64)
 *   - the -1 pool paving toll and the drip gate on live>0 —
 *     Bethe-Bloch right-side-up: free in vacuum, stopping in
 *     dense slabs
 *   - Phase 2 arming skipped on truly bare even cells (no own
 *     mass/heat/incip/committed winding AND no odd mass on the
 *     6 face neighbors — faces carry the odd sublattice); face-
 *     adjacent odd mass preserves xsec/qCatchRecoil capture */
static int qEmBath=0;      /* 0=off. Else volumetric EM thermostat:
 * every committed even cell carrying heat radiates a white kick
 * into fluxV[a] (amplitude ~qEmBath, |k|>>7 funded from heat) —
 * the local bath the rim-driven Casimir runs lacked: interior and
 * exterior equilibrate to the same T so a hard wall casts no
 * shadow and only mode counting remains. The flux resistive loss
 * f>>6 pays back INTO heat under this flag, so a seeded reservoir
 * sustains itself — heat <-> EM field, a real thermostat loop. */
static int qCreepYield=0;   /* 0=off. Nonzero = creep rupture
 * threshold: a cell denied this many times yields through the
 * fatigued lane (plastic flow) and spends its creep record. */
static int qWallStall=0;   /* 0=off. Nonzero = strain-stall
 * threshold: a mass hop crossing a conduit whose |fluxV| sums to
 * >= this stalls like a saturated lane — strain IS occupancy.
 * Pairs with qWallPress's transit tax: escaping cells charge the
 * wall they cross, and a wall charged enough resists the next
 * crossing. The self-hardening-vessel loop. */
static int qWallPress=0;   /* 0=off. Nonzero = right-shift WALL
 * PRESSURE deposit: a carrier's momentum component INTO a touching
 * committed conduit debits mf>>shift of that incident impulse off
 * the carrier and stores the equal outward strain on the conduit's
 * fluxV[axis] — pressure ON the wall, the deposit the force-pair
 * model lacks: erosion funding is where the impulse LANDS, not
 * which pair generated it. The REACTION PRESS then transmits the
 * stored vector to visitors — momentum passes through the wall
 * like a real boundary. Conserving: cell -4s toward, wall +4s
 * outward. ev27 counts the wall deposits too. */
static int qFieldReact=0;  /* 0=off. Nonzero = right-shift REACTION
 * PRESS: Newton's third law onto the medium — a momentum kick
 * crossing a committed conduit deposits the counter-impulse into
 * the conduit's fluxV[] (elastic strain, axis-decomposed). The
 * stored strain PRESSES BACK: each touching odd cell receives
 * fluxV[a]>>qFieldReact of momentum per tick along a (4-pair
 * spread), debited 4x from the conduit — the field is an elastic
 * reservoir, not a sink; it spends exactly what it stores.
 * Authored kicks become internal force pairs (cell +p, field -p);
 * erosion attempts HARDEN the walls. ev27 = press delivered. */
static int qWavePress=0;   /* 0=off. Nonzero = right-shift WAVE
 * PRESSURE: radiation press on a boundary — the committed
 * conduit's strain energy |fluxV|^2 pushes each touching odd
 * cell along the face normal AWAY from the medium (the kick
 * laws' 4-pair spread). Strictly EVEN in field sign: a standing
 * wave's oscillating strain delivers a NET push where the
 * linear qFieldReact press time-averages to zero — the missing
 * Casimir channel, interior vs exterior mode energy finally
 * reading as a signed force on the wall. Conserving: each axis
 * debits 4*t_a of its own fluxV (capped 4t<=|v| like the react
 * drain guard) — the field spends strain to do work. The shift
 * doubles as the drain-strength knob: large shift = weak
 * drain = reflecting wall, small = absorbing. ev83 = press
 * delivered (4t units, matching the ev27 scale). */
static int qPackPress=0;   /* 0=off. Nonzero = ELASTIC DEGENERACY
 * at the mass relay: the momentum handoff follows the MOVED mass
 * fraction (p2*k/m — the same proportionality charge/localTime
 * use) instead of the legacy full-p transfer that lets a
 * saturated wall inherit the whole kick and walk on it. The
 * refused share splits: dep=(back*pp)>>4 banks on the shared
 * conduit's fluxV as COUNTER-strain (react press pushes visitors
 * back — elastic recoil), the rest stays with the source as
 * retained back-pressure. pp=15 ~fully elastic, pp low = the
 * refused carrier keeps ramming. Conserving: every unit of p is
 * destination + conduit + source. ev27 counts the banked dep. */
static int qResEmit=0;
static int qRailGate=0;   /* rail-bypass threshold (0=off): packets on
     * channels with committed winding >= this ride THROUGH — the
     * stream doesn't negotiate on an established rail, it flows */
static int qParFlip=0;   /* parity-flip probability per hop (0-255)
                           * — handedness randomization tax on
                           * ballistic transport — the neutrino-mass
                           * analog: a quantum can invert helicity
                           * in flight, enabling reabsorption it
                           * couldn't otherwise do */
static int qParAsym=128; /* helicity-evolution asymmetry (0-255,
                           * default symmetric): forward (+->-) flip
                           * threshold = qParFlip*asym/128, reverse
                           * = qParFlip*(256-asym)/128. The channel
                           * parity is a two-state Markov process ->
                           * steady-state -parity fraction = asym/256.
                           * CP violation lives in the mixing channel —
                           * this is the delta_CP dial. */
static int qRailSigma=0; /* rail crossing-section per hop (0-255):
                           * rail-riding flux negotiates at a crossed
                           * cell with this probability instead of
                           * riding sterile — the weak vertex. 0 =
                           * wire is transparent (legacy), 255 =
                           * rail grants no exemption */
static int qAbsorbWall=0;   /* absorbing boundary: zero the outer
 * shell each tick — torus wrap can't recirculate pumped streams
 * back into the scene (open-box physics for emitter demos) */
static int qEvapShift=0; /* mass tax shift (0=off): per-tick evap
                           * probability approx mass>>shift /1024 —
                           * the universal friction cost of holding
                           * a heavy deadlock. Heavier cells exhaust
                           * more — size-dependent dissipation gives
                           * a true plateau, not a ratio gate. */
static int qConfine=0;   /* 0=off. Else mass tax exempts SHELTERED
 * cells: winding>=qConfine on both directions of some pair = a
 * through-route protects its content. Bare mass evaporates, mass
 * on a closed route persists — "content exists only committed." */
static int qVisc=0;      /* viscosity as crossing-tax: a fraction
 * (>>qVisc) of the mover's directed momentum deposits into the
 * crossed conduit's fluxV battery each hop. Conserved globally —
 * momentum moves to the medium, never destroyed. Drag emerges:
 * terminal velocity = drive/viscosity. ev73 = |p| taxed. */
static int qParCore=0;   /* 0=off: chirality exclusion — a hop
 * landing on massed, like-handed occupancy is refused (Pauli at
 * the composite level: same bondPar sign can't co-occupy).
 * Opposite bondPar annihilates at range-2 (existing scar burn);
 * bondPar=0 merges freely (no chirality = no identity). ev76 =
 * refused like-handed mergers. 2=vacancy-aware: a like-handed
 * destination whose OWN relay fires this tick is not occupancy —
 * under the lockstep draw every member of a packed composite
 * vacates in the same phase, so the whole body translates instead
 * of dissolving at its leading edge (mode 1 jammed flight). */
static uint8_t *qVacMap=0; /* per-site "relays this tick" prediction —
 * filled by the phase-1c pre-sweep when qParCore==2; NULL otherwise */
static int qBreakKick=0; /* 0=off: string-break recoil on the odd
 * lattice — minted endpoints get outward momentum endMass>>shift.
 * ev75 = total recoil impulse issued. */
static int qPropTime=0;  /* 0=off: proper time = event budget.
 * Cells that hopped skip the next tick's internal decay — causal
 * bandwidth at the node. evap dilation = (1 - hop fraction). */
static int qChargeCore=0; /* 0=off: charge exclusion. A hop landing
 * on like-charged occupancy is refused — contact hard core, the
 * Pauli-flavored face of the nuclear repulsive core (exclusion,
 * not force). The denied impulse backs up as creep — momentum
 * stays with the carrier. Threshold = minimum |charge| on each
 * side. ev74 = refused mergers. */
static int qTubeToll=0;  /* per-tick momentum bias at lane ends
 * (ev72): the confining pull as conduit asymmetry, not authored
 * force. A committed cell reads the two adjacent conduits on the
 * axis; interior (both worn) cancels, endpoint (one unworn) gets
 * pushed toward the lane — constant bias = constant force, so
 * the potential is linear in separation for free. */
static int qConfineVol=0; /* 0=meson rule: one bidirectional pair
 * shelters (minimal neutral state). Nonzero=baryon rule: shelter
 * requires committed pairs in ALL THREE plane families — pairs
 * {3,4}=xy, {5,6}=xz, {7,8}=yz. The lattice's 12 transport
 * channels split into exactly three orientation families, and
 * volumetric structure is the three-color neutral object: a
 * proton only exists as a truly 3D knot. */
static int qWearSplit=0; /* 0=legacy: a caught quantum deposits its
 * nu on BOTH dirs of a pair — the record holds 2x the ledger it
 * absorbed, and winding->mass conversion (fracture) closes a >1
 * gain loop under sustained radiation (cavity runaway, 58x mass
 * minting/600t). Nonzero: deposit nu/2 per dir (odd unit -> heat)
 * so a record costs at most what it absorbed. */
static int qGravRad=0;   /* 0=off: evaporation is a per-cell tax.
 * Nonzero = SURFACE GRAVITY (shift): the evap drive is multiplied
 * by the local mass gradient (o->mass - min nbr mass)>>shift —
 * interior cells sit in flat field and don't radiate; a body's
 * skin emits proportionally to its well depth. Hawking analog:
 * radiation is a horizon phenomenon, rate ~ surface gravity. */
static int QMaskX, QMaskY, QMaskZ, QMaskCX, QMaskCY, QMaskCZ;
/* fold the wrapped axes of a neighbor coordinate before the caller's
 * existing bounds check — unwrapped axes still fail the clip as usual */
#define QWRAP3(a_,b_,c_) do{ \
    if(qWrap&1)(a_)&=QMaskX; \
    if(qWrap&2)(b_)&=QMaskY; \
    if(qWrap&4)(c_)&=QMaskZ; }while(0)

/* thread-safe stochasticity: a hash of (site, tick) — no shared RNG
 * state to race on under OpenMP. Same site+tick -> same stream. */
static inline uint8_t rand_site(int si,int salt){
    uint64_t s=(uint64_t)si*0x9E3779B97F4A7C15ULL
             +(uint64_t)salt*0x2545F4914F6CDD1DULL
             +qTick*0xD1B54A32D192ED03ULL
             +qSeedSalt*0xC2B2AE3D27D4EB4FULL;
    s^=s>>30;s*=0xBF58476D1CE4E5B9ULL;s^=s>>27;s*=0x94D049BB133111EBULL;s^=s>>31;
    return (uint8_t)(s>>56);
}

/* integer isqrt for the qEmBath kick amplitude (kick VARIANCE ~heat
 * -> amplitude ~isqrt) — bit-by-bit, exact, no float. */
static inline int isqrt16(int v){
    int r=0,b=1<<14;
    while(b>v)b>>=2;
    while(b){
        if(v>=r+b){v-=r+b;r=(r>>1)+b;}else r>>=1;
        b>>=2;}
    return r;
}
static inline int64_t isqrt64(int64_t v){
    int64_t r=0,b=1LL<<62;
    while(b>v)b>>=2;
    while(b){
        if(v>=r+b){v-=r+b;r=(r>>1)+b;}else r>>=1;
        b>>=2;}
    return r;
}

/* ==== qWaveGuide shared pieces ==== */
/* resolved wave shift (the legacy vs chain + the qVacWave CFL floor)
 * — Phase 1d, the H ledger, and the funded kick must agree on eps. */
static inline int wave_vs(void){
    int vs=qVacPol<0?-qVacPol:qVacPol;
    if(!vs){vs=qPolProp<0?-qPolProp:qPolProp;}
    if(!vs)vs=6;
    if(qVacWave&&vs<3)vs=3;
    return vs;
}
/* refractive band: committed-but-massless winding stiffens locally
 * (vsl=vs+1 -> n=sqrt(2)) — eps_si = 1<<vsl. */
static inline int wave_vsl(uint32_t mn){
    int vs=wave_vs();
    return qVacWave&&mn>=(uint32_t)qCommitMin?vs+1:vs;
}
/* max committed-pair winding on a node (the Phase-1d medium test) */
static inline uint32_t site_maxwind(const NodeState *o){
    uint32_t mn=0;
    for(int e=0;e<QChannels/2;e++){
        uint32_t mm=o->winding[2*e]<o->winding[2*e+1]
                  ?o->winding[2*e]:o->winding[2*e+1];
        if(mm>mn)mn=mm;}
    return mn;
}
/* odd-mass Dirichlet bridge: >=2 face-adjacent odd neighbors with
 * mass>=qVacWave clamps an even cell as a wave wall. */
static inline int wave_odd_walls(int x,int y,int z){
    int nOdd=0;
    for(int fc=0;fc<6;fc++){
        const int8_t *fv=QChannelVec[fc];
        int fx=x+fv[0],fy=y+fv[1],fz=z+fv[2];
        QWRAP3(fx,fy,fz);
        if(fx<0||fx>=QWidth||fy<0||fy>=QHeight||fz<0||fz>=QDepth)
            continue;
        if(grid_current[(fz*QHeight+fy)*QWidth+fx].mass
           >=(uint32_t)qVacWave)nOdd++;
    }
    return nOdd;
}
/* dissipative leapfrog velocity: q nearest lap/eps chosen so that
 * dH=(eps(v2-v1)-lap)(v2+v1) <= 0 for EVERY (v1,lap) — floor
 * division, then bump when the zero-remainder parity is wrong.
 * Strictly C-symmetric; truncation can only dissipate. */
static inline int32_t wave_step(int32_t v1,int32_t lap,int32_t eps){
    int32_t q=lap/eps,r=lap-q*eps;
    if(r<0){q--;r+=eps;}
    if(r>0&&2*v1+q<0)q++;
    int64_t v2=(int64_t)v1+q;
    if(v2>32767)v2=32767;if(v2<-32768)v2=-32768;
    return (int32_t)v2;
}
/* settle the sub-quantum wave ledger at one site: rem -= dH, whole
 * W_QUANT units flow rem<->heat. Credit capped at heat room, debit
 * capped at heat — an unpayable debit stays as negative rem (still
 * counted in the invariant), never minted. grid_next[si] only —
 * called under PROC_NODES where si is thread-owned. */
static inline void book_wave_dh(int si,int64_t dH){
    waveRem[si]-=dH;
    int64_t r=waveRem[si];
    if(r>=W_QUANT){
        int64_t u=r/W_QUANT,room=65535-(int64_t)grid_next[si].heat;
        int64_t cr=u<room?u:room;
        if(cr>0){grid_next[si].heat=(uint16_t)(grid_next[si].heat+cr);
                 waveRem[si]-=cr*W_QUANT;}
    }else if(r<0){
        int64_t need=(-r+W_QUANT-1)/W_QUANT;
        int64_t h=(int64_t)grid_next[si].heat;
        int64_t dr=need<h?need:h;
        if(dr>0){grid_next[si].heat=(uint16_t)(grid_next[si].heat-dr);
                 waveRem[si]+=dr*W_QUANT;}
    }
}

static inline int REFLECT(int si,int c){
    return qReflect&&((int)(rand_site(si,60+c)&255)<qReflect);
}
/* qCatchRecoil route: the impulse lands on the odd mass-bearing
 * face-neighbor — the knot takes the push its surface conduit
 * transacted. Deepest mass wins at a junction (the core side of
 * the contact); no odd mass in contact -> caller keeps the
 * baseline even-cell booking. imp is SIGNED on momentum pair pe.
 * Writes grid_next[ni] — same benign cross-node pattern as the
 * donation/hop writes. */
static inline int route_catch_recoil(int x,int y,int z,int pe,int32_t imp){
    if(!qCatchRecoil||!imp)return 0;
    int bi=-1;uint32_t bm=0;
    for(int d=0;d<6;d++){
        int nx=x+(d==0)-(d==1),ny=y+(d==2)-(d==3),nz=z+(d==4)-(d==5);
        QWRAP3(nx,ny,nz);
        if(nx<0||nx>=QWidth||ny<0||ny>=QHeight||nz<0||nz>=QDepth)continue;
        int ni=(nz*QHeight+ny)*QWidth+nx;
        uint32_t m=grid_current[ni].mass;
        if(m>bm){bm=m;bi=ni;}
    }
    if(bi<0)return 0;
    int32_t *mp=&grid_next[bi].momentum[pe];
    if(imp>0){if(*mp<(1<<30)-imp)(*mp)+=imp;}
    else     {if(*mp>-(1<<30)-imp)(*mp)+=imp;}
    return 1;
}
/* confinement shelter: meson rule = any pair bidirectional;
 * baryon rule (qConfineVol) = at least one committed bidir pair
 * in EACH plane family {3,4}=xy {5,6}=xz {7,8}=yz */
static inline int confined_shelter(const NodeState *o){
    if(!qConfineVol){
        for(int e=0;e<13;e++)
            if(o->winding[2*e]>=qConfine&&o->winding[2*e+1]>=qConfine)
                return 1;
        return 0;
    }
    int fam[3]={0,0,0};
    for(int e=3;e<=8;e++)
        if(o->winding[2*e]>=qConfine&&o->winding[2*e+1]>=qConfine)
            fam[(e-3)>>1]=1;
    return fam[0]&&fam[1]&&fam[2];
}

/* open-box boundary: cells within qOpenBox of a face are the window
 * edge — mobile flux arriving there exits to the outside substrate
 * instead of wrapping. */
static inline int on_shell(int x,int y,int z){
    return qOpenBox>0&&(x<qOpenBox||y<qOpenBox||z<qOpenBox||
           x>=QWidth-qOpenBox||y>=QHeight-qOpenBox||z>=QDepth-qOpenBox);
}

/* bitwise-wrap neighbor: the power-of-2 dims make wrapping a mask,
 * not a modulo — v&m instead of v%m + the v<0 branch. */
static inline int nbr(int x,int y,int z,int dx,int dy,int dz){
    return ((z+dz)&QMaskZ)*QWidth*QHeight+((y+dy)&QMaskY)*QWidth+((x+dx)&QMaskX);
}

/* ==== qMaxwell stencils — ALWAYS periodized (& QMask*) even under
 * qOpenBox: summation by parts <E,curlB G> = <curlE E,G> is exact
 * with zero boundary leaks only on the periodic stencil, and the
 * absorbing rim is handled by the ohmic sponge on E, never by the
 * stencil. Forward curl: edge field -> face at (x,y,z). Backward
 * curl: face field -> edge at (x,y,z). Formal adjoints. */
static inline int32_t mxAt(const int32_t (*F)[3],
                           int x,int y,int z,int a){
    return F[((z&QMaskZ)*QHeight+(y&QMaskY))*QWidth+(x&QMaskX)][a];
}
static inline int32_t mx_curlE(const int32_t (*F)[3],
                               int x,int y,int z,int a){
    if(a==0)return mxAt(F,x,y+1,z,2)-mxAt(F,x,y,z,2)
                -(mxAt(F,x,y,z+1,1)-mxAt(F,x,y,z,1));
    if(a==1)return mxAt(F,x,y,z+1,0)-mxAt(F,x,y,z,0)
                -(mxAt(F,x+1,y,z,2)-mxAt(F,x,y,z,2));
    return mxAt(F,x+1,y,z,1)-mxAt(F,x,y,z,1)
          -(mxAt(F,x,y+1,z,0)-mxAt(F,x,y,z,0));
}
static inline int32_t mx_curlB(const int32_t (*G)[3],
                               int x,int y,int z,int a){
    if(a==0)return mxAt(G,x,y,z,2)-mxAt(G,x,y-1,z,2)
                -(mxAt(G,x,y,z,1)-mxAt(G,x,y,z-1,1));
    if(a==1)return mxAt(G,x,y,z,0)-mxAt(G,x,y,z-1,0)
                -(mxAt(G,x,y,z,2)-mxAt(G,x-1,y,z,2));
    return mxAt(G,x,y,z,1)-mxAt(G,x-1,y,z,1)
          -(mxAt(G,x,y,z,0)-mxAt(G,x,y-1,z,0));
}
/* pre-shifted variants — the fields the sub-steps actually curl
 * (sshift BEFORE the curl keeps the rounding remainders out of the
 * divergence algebra entirely). */
static inline int32_t mx_curlEt(int x,int y,int z,int a){
    /* forward curl of sshift32(maxE0,1) */
    if(a==0)return sshift32(mxAt(maxE0,x,y+1,z,2),1)
                 -sshift32(mxAt(maxE0,x,y,z,2),1)
                -(sshift32(mxAt(maxE0,x,y,z+1,1),1)
                 -sshift32(mxAt(maxE0,x,y,z,1),1));
    if(a==1)return sshift32(mxAt(maxE0,x,y,z+1,0),1)
                 -sshift32(mxAt(maxE0,x,y,z,0),1)
                -(sshift32(mxAt(maxE0,x+1,y,z,2),1)
                 -sshift32(mxAt(maxE0,x,y,z,2),1));
    return sshift32(mxAt(maxE0,x+1,y,z,1),1)
          -sshift32(mxAt(maxE0,x,y,z,1),1)
         -(sshift32(mxAt(maxE0,x,y+1,z,0),1)
          -sshift32(mxAt(maxE0,x,y,z,0),1));
}
static inline int32_t mx_curlBt(int x,int y,int z,int a){
    /* backward curl of sshift32(maxB,1) — post-Faraday B1 */
    if(a==0)return sshift32(mxAt(maxB,x,y,z,2),1)
                 -sshift32(mxAt(maxB,x,y-1,z,2),1)
                -(sshift32(mxAt(maxB,x,y,z,1),1)
                 -sshift32(mxAt(maxB,x,y,z-1,1),1));
    if(a==1)return sshift32(mxAt(maxB,x,y,z,0),1)
                 -sshift32(mxAt(maxB,x,y,z-1,0),1)
                -(sshift32(mxAt(maxB,x,y,z,2),1)
                 -sshift32(mxAt(maxB,x-1,y,z,2),1));
    return sshift32(mxAt(maxB,x,y,z,1),1)
          -sshift32(mxAt(maxB,x-1,y,z,1),1)
         -(sshift32(mxAt(maxB,x,y,z,0),1)
          -sshift32(mxAt(maxB,x,y-1,z,0),1));
}
/* edge permittivity under qDielectric — exactly 1 on dielectric-free
 * edges, so every booking degenerates to the vacuum invariant. ONE
 * static expression shared by Ampere, the dH ledger, H_get, and the
 * J/mint string bookings — the field-side bookkeeping seals even
 * when a charge HOPS through a medium. One live-eps caveat: mx_eps
 * reads grid_current, so a carrier hopping while maxE!=0 changes
 * eps on the vacated/newly occupied edges at the buffer swap
 * WITHOUT booking the Delta(2*eps*E^2) term — the live-epsilon(x,t)
 * transition work is an unsealed channel (bound charge never hops,
 * so every dielectric test is unaffected). */
static inline int64_t mx_eps(int x,int y,int z,int a){
    if(!qDielectric)return 1;
    int si=((z&QMaskZ)*QHeight+(y&QMaskY))*QWidth+(x&QMaskX);
    int cq0=grid_current[si].charge,
        cq1=grid_current[nbr(x,y,z,a==0,a==1,a==2)].charge;
    return 1+(((cq0<0?-cq0:cq0)+(cq1<0?-cq1:cq1))>>qDielectric);
}
/* vertex-centered field averages — symmetric, so a static lone
 * charge reads zero self-field. */
static inline void mx_cell_eb(int x,int y,int z,
                              int32_t Ec[3],int32_t Bc[3]){
    for(int a=0;a<3;a++)
        Ec[a]=sshift32(mxAt(maxE,x,y,z,a)
             +mxAt(maxE,x-(a==0),y-(a==1),z-(a==2),a),1);
    for(int a=0;a<3;a++){
        int b1=(a+1)%3,b2=(a+2)%3;
        Bc[a]=sshift32(mxAt(maxB,x,y,z,a)
             +mxAt(maxB,x-(b1==0),y-(b1==1),z-(b1==2),a)
             +mxAt(maxB,x-(b2==0),y-(b2==1),z-(b2==2),a)
             +mxAt(maxB,x-(b1==0)-(b2==0),y-(b1==1)-(b2==1),
                   z-(b1==2)-(b2==2),a),2);
    }
}
/* charge-conserving edge current: sgn>0 runs +ax on the edge leaving
 * (x,y,z); sgn<0 runs -ax on the edge ending at (x,y,z). The source
 * vertex's divE loses dj, the destination's gains it — Gauss stays
 * an exact invariant with no relaxation pass.
 * Applied to maxE IMMEDIATELY rather than buffered into maxJ: a
 * buffered transport J leaves the moved charge's old outgoing field
 * standing on the shared edge for a full tick — the Lorentz push at
 * the carrier's new site then reads ~dq*MQ/2 of its own flux as a
 * forward q^2 kick per hop (the selfwake runaway). Instant apply
 * keeps divE coincident with the moved charge; booking mirrors the
 * Ampere J term dE*(2(E1+E0)-curlB) on the (static mid-tick) B. */
static void add_edge_J(int x,int y,int z,int ax,int sgn,int32_t dj){
    if(sgn<0){x-=(ax==0);y-=(ax==1);z-=(ax==2);dj=-dj;}
    int si=((z&QMaskZ)*QHeight+(y&QMaskY))*QWidth+(x&QMaskX);
    int64_t e0=maxE[si][ax],e1=e0-dj;
    book_wave_dh(si,(e1-e0)*(mx_eps(x,y,z,ax)*2*(e1+e0)
                   -(int64_t)mx_curlB(maxB,x,y,z,ax)));
    #pragma omp atomic
    maxE[si][ax]-=dj;
}
/* deposit dq (Q_SCALE units) along EVERY shortest Manhattan path
 * between (x,y,z) and (x+v): symmetric about v, and every
 * intermediate vertex nets zero — divE-q invariant holds at all
 * path corners. Hop v has 1 (face), 2 (edge) or 3 (corner) nonzero
 * components. */
static void dep_hop_J(int x,int y,int z,const int8_t *v,int32_t dq){
    int ax[3],sg[3],n=0;
    for(int a=0;a<3;a++)if(v[a]){ax[n]=a;sg[n]=v[a]>0?1:-1;n++;}
    if(!n)return;
    if(n==1){add_edge_J(x,y,z,ax[0],sg[0],dq);return;}
    if(n==2){
        int32_t h=dq>>1,h2=dq-h;   /* h+h2==dq exactly */
        add_edge_J(x,y,z,ax[0],sg[0],h);
        add_edge_J(x+sg[0]*(ax[0]==0),y+sg[0]*(ax[0]==1),
                   z+sg[0]*(ax[0]==2),ax[1],sg[1],h);
        add_edge_J(x,y,z,ax[1],sg[1],h2);
        add_edge_J(x+sg[1]*(ax[1]==0),y+sg[1]*(ax[1]==1),
                   z+sg[1]*(ax[1]==2),ax[0],sg[0],h2);
        return;
    }
    static const int8_t PERM[6][3]={{0,1,2},{0,2,1},{1,0,2},
                                    {1,2,0},{2,0,1},{2,1,0}};
    int32_t base=dq/6,rem=dq-base*5;   /* sums to dq exactly */
    for(int p=0;p<6;p++){
        int32_t dj=p<5?base:rem;
        if(!dj)continue;
        int px=x,py=y,pz=z;
        for(int s=0;s<3;s++){
            int i=PERM[p][s];
            add_edge_J(px,py,pz,ax[i],sg[i],dj);
            px+=sg[i]*(ax[i]==0);py+=sg[i]*(ax[i]==1);
            pz+=sg[i]*(ax[i]==2);
        }
    }
}

/* mint hook: lay a SYMMETRIC Dirac flux string — +dq/2 on the +x
 * edges x..W-2 and -dq/2 on the -x edges 0..x-1 (full dq on the one
 * non-empty ray when the vertex sits on a rim). The minted charge
 * arrives WITH its field: divE(x) = E_x(x)-E_x(x-1) = dq*MQ bit-
 * exact, and the two -dq/2 images park on the x=0/x=W-1 rim vertices
 * (credited to maxRho), so the Gauss residual divE - Q*(charge+
 * flight) - rho stays 0 at ALL ends forever — divE is divergence-
 * conserved by the curl update, so the pair persists through
 * relaxation AND later hooked transport.
 * The symmetric split is load-bearing: mx_cell_eb averages the ±x
 * edges at a vertex, so a single-ray string would deposit dq*MQ/2
 * of self-field INTO the Lorentz push at the carrier — a q^2 self-
 * acceleration runaway. The half-strings cancel exactly at x. */
static void mark_chunk(int x,int y,int z);
static void mx_mint(int x,int y,int z,int32_t dq);
static inline void mx_mint_do(int x,int y,int z,int32_t dq){
    if(!dq)return;
    int si0=((z&QMaskZ)*QHeight+(y&QMaskY))*QWidth;
    /* each string edge's H_EM change is booked against waveRem
     * (dE*(2(E1+E0)-curlB) — the Ampere J-booking, B static) so the
     * combined ledger stays sealed: minted field is bath-funded */
    int32_t dm0=dq>>1,dp0=dq-dm0;            /* exact split, any sign */
    if(x==0){dp0=dq;dm0=0;}else if(x==QWidth-1){dp0=0;dm0=dq;}
    int32_t dp=dp0*MQ_SCALE,dm=dm0*MQ_SCALE;
    for(int xi=x;xi<QWidth-1;xi++){
        int esi=si0+xi;
        int64_t e0=maxE[esi][0],e1=e0+dp;
        int64_t cb=mx_curlB(maxB,xi,y,z,0);
        book_wave_dh(esi,(e1-e0)*(mx_eps(xi,y,z,0)*2*(e1+e0)-cb));
        #pragma omp atomic
        maxE[esi][0]+=dp;
        mark_chunk(xi,y,z);
    }
    for(int xi=0;xi<x;xi++){
        int esi=si0+xi;
        int64_t e0=maxE[esi][0],e1=e0-dm;
        int64_t cb=mx_curlB(maxB,xi,y,z,0);
        book_wave_dh(esi,(e1-e0)*(mx_eps(xi,y,z,0)*2*(e1+e0)-cb));
        #pragma omp atomic
        maxE[esi][0]-=dm;
        mark_chunk(xi,y,z);
    }
    if(x<QWidth-1)maxRho[si0+QWidth-1]-=dp;
    if(x>0)maxRho[si0+0]-=dm;
}
static void mx_mint(int x,int y,int z,int32_t dq){
    if(!maxE||!maxRho)return;
    QWRAP3(x,y,z);
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return;
    mx_mint_do(x,y,z,dq);mark_chunk(x,y,z);
}

/* loop over every node in every processed chunk (live ∪ halo).
 * pi iterates the proc list; x,y,z,si bound inside. */
#define PROC_NODES                                                     \
    _Pragma("omp parallel for schedule(static)")                       \
    for(int pi=0;pi<nProc;pi++){                                       \
        int ci_=procList[pi];                                          \
        int cz_=ci_/(CW*CH),cy_=(ci_%(CW*CH))/CW,cx_=ci_%CW;           \
        for(int z=cz_*CHUNK;z<cz_*CHUNK+CHUNK&&z<QDepth;z++)           \
        for(int y=cy_*CHUNK;y<cy_*CHUNK+CHUNK&&y<QHeight;y++)          \
        for(int x=cx_*CHUNK;x<cx_*CHUNK+CHUNK&&x<QWidth;x++){          \
            int si=z*QWidth*QHeight+y*QWidth+x;

#define PROC_NODES_END }}

/* FIELD_REACT — third-law deposit: a kick writing axis impulse
 * 4*SGN*KM on a cell parks the counter-impulse in the crossing
 * conduit's fluxV[AX] (the medium's strain register). */
#define FIELD_REACT(KM,SGN,AX) if(qFieldReact){ \
    int32_t rv_=grid_next[ei].fluxV[AX]-4*(SGN)*(KM); \
    grid_next[ei].fluxV[AX]=(int16_t) \
        (rv_>32767?32767:rv_<-32768?-32768:rv_);}

/* content test — a chunk is live if any node carries structure or
 * packets; the scan early-outs on the first live node found. */
static int node_live(const NodeState *n){
    if(n->mass||n->heat)return 1;   /* heat is stored energy — a hot
        * node is not vacuum (it can thermally re-emit), so it must
        * stay on the process list or the bath goes dark */
    /* records other cells read must persist: charge is a conserved
     * signed ledger (dipole minting sums to zero — sealing it away
     * silently breaks the global sum), bondPar is the chirality record
     * the burn and parGate read, momentum is the force ledger */
    if(n->charge||n->bondPar)return 1;
    for(int e=0;e<13;e++)if(n->momentum[e])return 1;
    for(int c=0;c<QChannels;c++)
        if(n->winding[c]||n->packet[c]||n->massFlight[c]||n->incip[c])return 1;
    if(n->strainBank)return 1;
    if(n->well)return 1;   /* the field is persisting ledger state —
        * a cell carrying potential is not vacuum. Without this the
        * phantom-resurrection seal erased every chunk whose only
        * content was the well: the cone died at the mass chunk's
        * boundary (r=8) no matter the kernel parameters. */
    if(n->elec)return 1;   /* the signed field is persisting state
        * too — same seal-erosion trap as well */
    if(n->sat)return 1;    /* the flag is neighbor-readable state —
        * a cell with a pending "not clear to send" must stay on the
        * process list until the semaphore times out, or vacuum-skip
        * freezes a stale refuse that detours traffic forever */
    /* under qVacWave a live vacuum field IS content — without this
     * the phantom-resurrection seal would memset an advancing
     * wavefront the tick its chunk falls out of the halo (the well
     * cone dying at r=8). fluxP is a snapshot, not content. */
    if(qVacWave)
        for(int a=0;a<3;a++)
            if(n->flux[a]||n->fluxV[a])return 1;
    return 0;
}

/* opacity test — the localDensity tax: neighbors whose content can
 * THERMALIZE flight. A bare potential is not opaque — light crosses
 * a field without being absorbed (the well bends, it doesn't eat).
 * If well counted here, a lattice-spanning cone would tax every
 * hop inside it ~10% and no trajectory could ever be bound. */
static int node_opaque(const NodeState *n){
    if(n->mass||n->heat)return 1;
    if(n->charge||n->bondPar)return 1;
    for(int e=0;e<13;e++)if(n->momentum[e])return 1;
    for(int c=0;c<QChannels;c++)
        if(n->winding[c]||n->packet[c]||n->massFlight[c]||n->incip[c])return 1;
    if(n->strainBank)return 1;
    return 0;
}

/* qVacFlight opacity: node_opaque minus the flight registers —
 * a beam crossing empty vacuum (or another beam) is not its own
 * opacity. Light taxes light only through matter: mass, heat,
 * winding, charge/bondPar, momentum, incip, strainBank. */
static int node_opaque_flight(const NodeState *n){
    /* under qWaveGuide the warm qEmBath sea (heat>0 on every even
     * vacuum cell) is the conserving counterparty, NOT absorber —
     * else a warm arm's packet is caught one hop out and confirmed
     * at line=1 on an ambient heat cell instead of reaching DET. */
    if(n->mass||(!qWaveGuide&&n->heat))return 1;
    if(n->charge||n->bondPar)return 1;
    for(int e=0;e<13;e++)if(n->momentum[e])return 1;
    /* winding opacity must match site_level/vacBare semantics:
     * COMMITTED circulation (>=qCommitMin) is bound volume; a
     * 1-unit transit trail (paved by the funded toll below) is
     * traffic, not structure — reading it as opaque made every
     * photon drag a self-sustaining -1nu/hop wake to the wall
     * (each hop wrote w=1, which the next hop read as live). */
    for(int c=0;c<QChannels;c++)
        /* under qWaveGuide a massless committed-winding cell is a
         * transparent dielectric (n=sqrt(2) glass), not bound volume
         * — packets refract through the knot halo / prism wedge.
         * massive committed structure still absorbs on sight. */
        if(n->incip[c]
           ||(n->winding[c]>=(uint32_t)qCommitMin
              &&(!qWaveGuide||n->mass)))return 1;
    if(n->strainBank)return 1;
    return 0;
}

/* build the process list = live chunks ∪ 1-chunk halo (halo catches
 * inbound flight/conduction writes, which can only land adjacent). */
static void build_proc(void){
    memset(chunkProc,0,nChunks);
    nProc=0;
    for(int cz=0;cz<CD;cz++)for(int cy=0;cy<CH;cy++)for(int cx=0;cx<CW;cx++){
        int ci=cz*CW*CH+cy*CW+cx;
        if(!chunkLive[ci])continue;
        for(int dz=-1;dz<=1;dz++)for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++){
            int nj=((cz+dz)&QMaskCZ)*CW*CH+((cy+dy)&QMaskCY)*CW+((cx+dx)&QMaskCX);
            if(!chunkProc[nj]){chunkProc[nj]=1;procList[nProc++]=nj;}
        }
    }
}

/* after the phases: scan grid_next in every processed chunk — any
 * content (incl. freshly arrived packets) keeps the chunk live. */
static void rescan_live(void){
    memset(chunkLive,0,nChunks);
    for(int pi=0;pi<nProc;pi++){
        int ci=procList[pi];
        int cz=ci/(CW*CH),cy=(ci%(CW*CH))/CW,cx=ci%CW;
        int live_=0;
        for(int z=cz*CHUNK;z<cz*CHUNK+CHUNK&&z<QDepth&&!live_;z++)
        for(int y=cy*CHUNK;y<cy*CHUNK+CHUNK&&y<QHeight&&!live_;y++)
        for(int x=cx*CHUNK;x<cx*CHUNK+CHUNK&&x<QWidth;x++){
            int si=(z*QHeight+y)*QWidth+x;
            if(node_live(&grid_next[si])){live_=1;break;}
            /* a live EM field IS content — the phantom seal would
             * otherwise memset an advancing wavefront the tick its
             * chunk falls out of the halo (the well-cone lesson) */
            if(qMaxwell&&maxE
               &&(maxE[si][0]|maxE[si][1]|maxE[si][2]
                  |maxB[si][0]|maxB[si][1]|maxB[si][2]
                  |maxJ[si][0]|maxJ[si][1]|maxJ[si][2])){
                live_=1;break;}}
        if(live_){chunkLive[ci]=1;continue;}
        /* phantom-resurrection seal: a dead chunk's grid_next still
         * holds stale registers from when it was grid_current two
         * ticks ago. Zero it before the swap — ghosts can't
         * re-materialize into the ledger. */
        for(int z=cz*CHUNK;z<cz*CHUNK+CHUNK&&z<QDepth;z++)
        for(int y=cy*CHUNK;y<cy*CHUNK+CHUNK&&y<QHeight;y++){
            memset(&grid_next[z*QWidth*QHeight+y*QWidth+cx*CHUNK],0,
                   ((QWidth-cx*CHUNK)<CHUNK?QWidth-cx*CHUNK:CHUNK)
                   *sizeof(NodeState));
            if(waveF)for(int x=cx*CHUNK;
                         x<cx*CHUNK+CHUNK&&x<QWidth;x++){
                int si=(z*QHeight+y)*QWidth+x;
                waveF[si][0]=waveF[si][1]=waveF[si][2]=0;}
            if(maxE)for(int x=cx*CHUNK;
                        x<cx*CHUNK+CHUNK&&x<QWidth;x++){
                int si=(z*QHeight+y)*QWidth+x;
                maxE[si][0]=maxE[si][1]=maxE[si][2]=0;
                maxB[si][0]=maxB[si][1]=maxB[si][2]=0;
                maxJ[si][0]=maxJ[si][1]=maxJ[si][2]=0;
                maxE0[si][0]=maxE0[si][1]=maxE0[si][2]=0;
                maxB0[si][0]=maxB0[si][1]=maxB0[si][2]=0;
                maxRho[si]=0;}
        }
    }
}

static void mark_chunk(int x,int y,int z){
    int ci=(z/CHUNK)*CW*CH+(y/CHUNK)*CW+(x/CHUNK);
    if(ci>=0&&ci<nChunks)chunkLive[ci]=1;
}

/* occupancy-volume level: the bound state is a DISTRIBUTION of
 * circulation over the node's edge-space — committed exchange
 * (m>=32) counts, traffic doesn't. n ~ quanta of bound volume. */
static int site_level(const NodeState *o){
    int n=1;uint32_t vol=0;
    for(int e=0;e<QChannels/2;e++){
        uint32_t a=o->winding[2*e],b=o->winding[2*e+1];
        uint32_t m=a<b?a:b;
        if(m>=qCommitMin)vol+=m;
    }
    n+=vol>>7;if(n>8)n=8;return n;
}
static uint64_t loop_winding(const NodeState *o){
    uint64_t w=0;
    for(int e=0;e<QChannels/2;e++)
        w+=2*(o->winding[2*e]<o->winding[2*e+1]?o->winding[2*e]:o->winding[2*e+1]);
    return w;
}
/* geometric gap: the emitted nu is the weakest committed edge's
 * rung energy — the spectrum IS the structure (1/r2 weighted). */
static int geo_gap(const NodeState *o,int si){
    int be=-1;uint32_t bm=0;
    int rot=rand_site(si,72)%13;   /* tie-break rotates per
     * site+tick — a first-tie-wins scan on symmetric winding
     * always picks axis 0, an emission/erosion lattice wind */
    for(int k_=0;k_<QChannels/2;k_++){
        int e=(k_+rot)%(QChannels/2);
        uint32_t a=o->winding[2*e],b=o->winding[2*e+1];
        uint32_t m=a<b?a:b;
        if(m>=qCommitMin&&(be<0||m<bm)){bm=m;be=e;}
    }
    if(be<0)return 0;
    /* the loop's measured reach: an ACK-delivered bond distance wins
     * over the lattice edge length — the spectrum encodes the real
     * macroscopic extent, not the grid spacing. */
    uint64_t L2=o->bondDist[be]?(uint64_t)o->bondDist[be]*o->bondDist[be]
                              :(uint64_t)edgeLen2(2*be);
    int nu=(int)((uint64_t)(bm>>2)*2/L2);
    if(nu<1)nu=1;
    if(nu>255)nu=255;
    return nu;
}
/* rung-quantized unwind — shed one rung from the weakest committed
 * edge in grid_next. Two protections ported from qi3:
 *   - circulation protection: a directed edge inside a CLOSED
 *     vortex (reciprocal neighbor carries the return flux) is
 *     topologically protected — macroscopic tube bounds, not
 *     single-node conditions.
 *   - ground-state floor: total committed volume <=512 can't
 *     unwind — nothing lighter to carry the quantum. */
static uint32_t site_unwind(int x,int y,int z,int si){
    NodeState *n=&grid_next[si];
    int be=-1;uint32_t bm=0;
    int rot=rand_site(si,73)%13;   /* same tie-break rotation —
     * symmetric knots must not always unwind axis 0 first */
    for(int k_=0;k_<QChannels/2;k_++){
        int e=(k_+rot)%(QChannels/2);
        uint32_t a=n->winding[2*e],b=n->winding[2*e+1];
        uint32_t m=a<b?a:b;
        if(m<qCommitMin)continue;
        int32_t dd=(int32_t)a-(int32_t)b;if(dd<0)dd=-dd;
        if(dd>=qCommitMin){
            int big=a>b?2*e:2*e+1;
            int ni=nbr(x,y,z,QChannelVec[big][0],QChannelVec[big][1],QChannelVec[big][2]);
            int rc=(big&1)?big-1:big+1;
            uint32_t ra=grid_current[ni].winding[rc],rb=grid_current[ni].winding[big];
            if(ra>rb&&ra-rb>=qCommitMin){qEvents[41]++;continue;}      /* reciprocal: closed */
            else qEvents[40]++;
        }
        if(be<0||m<bm){bm=m;be=e;}
    }
    if(be<0)return 0;
    uint32_t tv=0;
    for(int e=0;e<QChannels/2;e++){
        uint32_t m2=n->winding[2*e]<n->winding[2*e+1]?n->winding[2*e]:n->winding[2*e+1];
        if(m2>=qCommitMin)tv+=m2;
    }
    if(tv<=qGroundFloor)return 0;                       /* ground-state floor */
    uint32_t a=n->winding[2*be],b=n->winding[2*be+1];
    uint32_t m=a<b?a:b;
    uint32_t rung=(m-1)>>2;
    uint32_t next=rung<<2;
    if(next>=m)next=(rung-1)<<2;
    uint32_t shed=m-next;if(shed<1)shed=1;
    uint32_t da=a>shed?shed:a, db=b>shed?shed:b;
    n->winding[2*be]-=da;n->winding[2*be+1]-=db;
    return da+db;   /* the TOTAL shed — the conserved token (packet
                     * nu and mass condensation both account it) */
}

void moore26_init(int w,int h,int d){
    /* power-of-2 dims required for the bitwise-mask wrap; each dim
     * must be >= 8 so the chunk grid is also power-of-2. */
    build_frames();   /* 2O tables + M26_GAUGE — cheap, idempotent */
    /* free any prior grid — re-init leaks ~2GB/call at 128^3 and the
     * eventual calloc failure reads garbage state (a wasm
     * "divide by zero" trap surfaced as a field reading 0). */
    if(grid_current){free(grid_current);grid_current=0;}
    if(grid_next){free(grid_next);grid_next=0;}
    if(phaseA){free(phaseA);phaseA=0;}
    if(phaseB){free(phaseB);phaseB=0;}
    if(waveF){free(waveF);waveF=0;}
    if(waveRem){free(waveRem);waveRem=0;}
    if(waveEmit){free(waveEmit);waveEmit=0;}
    if(maxE){free(maxE);maxE=0;}
    if(maxB){free(maxB);maxB=0;}
    if(maxE0){free(maxE0);maxE0=0;}
    if(maxB0){free(maxB0);maxB0=0;}
    if(maxJ){free(maxJ);maxJ=0;}
    if(maxRho){free(maxRho);maxRho=0;}
    if(chunkLive){free(chunkLive);chunkLive=0;}
    if(chunkProc){free(chunkProc);chunkProc=0;}
    if(procList){free(procList);procList=0;}
    if(rgBuf){free(rgBuf);rgBuf=0;}
    if(saveBuf){free(saveBuf);saveBuf=0;}
    if(qVacMap){free(qVacMap);qVacMap=0;}
    /* enforce it: floor each dim to the nearest pow2 >= 8 — a masked
     * wrap on a non-pow2 grid silently corrupts neighbor indices
     * (N=40 -> CW=5 -> dead chunks, packets pinned at their seeds). */
    int pw=8,ph=8,pd=8;
    while(pw*2<=w)pw*=2;
    while(ph*2<=h)ph*=2;
    while(pd*2<=d)pd*=2;
    w=pw;h=ph;d=pd;
    QWidth=w;QHeight=h;QDepth=d;QSites=w*h*d;
    QMaskX=w-1;QMaskY=h-1;QMaskZ=d-1;
    CW=w/CHUNK;CH=h/CHUNK;CD=d/CHUNK;
    if(CW<1)CW=1;
    if(CH<1)CH=1;
    if(CD<1)CD=1;
    QMaskCX=CW-1;QMaskCY=CH-1;QMaskCZ=CD-1;
    nChunks=CW*CH*CD;
    grid_current=calloc(QSites,sizeof(NodeState));
    grid_next   =calloc(QSites,sizeof(NodeState));
    phaseA      =malloc(QSites*sizeof(uint32_t));
    phaseB      =malloc(QSites*sizeof(uint32_t));
    waveF       =malloc((size_t)QSites*3*sizeof(int16_t));
    waveRem     =calloc(QSites,sizeof(int64_t));
    waveEmit    =calloc(QSites,sizeof(int32_t));
    maxE        =calloc(QSites,3*sizeof(int32_t));
    maxB        =calloc(QSites,3*sizeof(int32_t));
    maxE0       =malloc((size_t)QSites*3*sizeof(int32_t));
    maxB0       =malloc((size_t)QSites*3*sizeof(int32_t));
    maxJ        =calloc(QSites,3*sizeof(int32_t));
    maxRho      =calloc(QSites,sizeof(int32_t));
    chunkLive   =calloc(nChunks,1);
    chunkProc   =calloc(nChunks,1);
    procList    =malloc(nChunks*sizeof(int));
    /* allocation failure leaves a dead-but-safe engine: every tick
     * path short-circuits on nProc=0 instead of dereferencing NULL. */
    if(!grid_current||!grid_next||!phaseA||!phaseB||!procList
       ||!waveF||!waveRem||!waveEmit
       ||!maxE||!maxB||!maxE0||!maxB0||!maxJ||!maxRho){
        nChunks=0;nProc=0;
        if(grid_current){free(grid_current);grid_current=0;}
        if(grid_next){free(grid_next);grid_next=0;}
        return;
    }
    memset(qEvents,0,sizeof(qEvents));
    memset(qExport,0,sizeof(qExport));
    qKickSink=0;
    /* init = a fresh universe: the absolute drumbeat must restart —
     * rand_site salts every gate roll with qTick, so a carried-over
     * counter silently phase-shifts every stochastic gate between
     * sequential inits in one process (sweeps became unreproducible:
     * same seeds, different roll phase -> phantom "charge
     * selectivity" in the collision-repulsion arms). */
    qTick=0;
    qSeedSalt=0;
    g_elecMean=0;   /* the lagged zero-mean must restart with the
     * universe — a carried-over offset sources a phantom uniform
     * potential step on tick 1 */
    /* fresh universe pairs straight: every lane routes through its
     * axis partner until a swap says otherwise */
    for(int i=0;i<QSites;i++)for(int c=0;c<QChannels;c++){
        grid_current[i].pairOf[c]=(uint8_t)(c^1);
        grid_next[i].pairOf[c]=(uint8_t)(c^1);
    }
}

/* the tick — the offer/answer transaction cycle. One carry-forward
 * per processed node, then the phases read grid_current and write
 * grid_next (intra-tick visibility where a phase reads next-state
 * fields it just staged). */
#ifdef M26_AUDIT
/* per-phase ledger attribution — audit_L sweeps the staged
 * grid_next at each phase boundary; qAuditD[p] accumulates that
 * phase's delta. The phase that drops L is the bleeder. */
static int64_t qAuditD[32];
static uint64_t qAuditLast=0;
static uint64_t audit_L(void){
    /* same convention as moore26_ledger_get (nu||1 packets, no
     * charge registers, kickSink + strainBank included) so the
     * per-phase deltas equal true ledger deltas. */
    const int ns=QWidth*QHeight*QDepth;
    uint64_t t=0;
    for(int i=0;i<ns;i++){
        NodeState *n=&grid_next[i];
        t+=n->mass;t+=n->heat;t+=n->strainBank;
        for(int c=0;c<QChannels;c++){
            t+=n->winding[c];
            t+=(uint64_t)n->packet[c]*(n->packetNu[c]?n->packetNu[c]:1);
            t+=(uint64_t)n->incip[c]*INU(n,c);
            t+=n->massFlight[c];
        }
    }
    t+=qEvents[44]+qKickSink;
    return t;
}
#define AUDIT_PH(p){uint64_t l_=audit_L();qAuditD[p]+=(int64_t)(l_-qAuditLast);qAuditLast=l_;}
static uint64_t LE_(const NodeState*n){
    uint64_t t=n->mass+n->heat+n->strainBank;
    for(int c=0;c<QChannels;c++){
        t+=n->winding[c];
        t+=(uint64_t)n->packet[c]*(n->packetNu[c]?n->packetNu[c]:1);
        t+=(uint64_t)n->incip[c]*INU(n,c);
        t+=n->massFlight[c];
    }
    return t+qKickSink;
}
int64_t moore26_audit(int i){return (i>=0&&i<32)?qAuditD[i]:0;}
void moore26_audit_reset(void){for(int i=0;i<32;i++)qAuditD[i]=0;}
#else
#define AUDIT_PH(p)
#endif

void moore26_tick(void){
    if(!grid_current)return;   /* dead engine — failed init */
    qTick++;
    build_proc();
#ifdef M26_AUDIT
    qAuditLast=audit_L();
#endif

    /* Phase 0: carry — every processed node copies current→next so
     * unwritten fields survive the swap (and vacuum writes zeros,
     * killing stale-state resurrection). */
    PROC_NODES
        grid_next[si]=grid_current[si];
        if(on_shell(x,y,z)&&grid_next[si].heat){
            /* the window edge is a cold bath: anonymous residue on
             * the boundary radiates out — booked to the export ledger
             * so the books still close. */
            #pragma omp atomic
            qExport[2]+=grid_next[si].heat;
            grid_next[si].heat=0;
        }
    PROC_NODES_END

    /* Phase 0d: qDescDecoh — density-driven decoherence kicks on
     * odd desc records. Runs on grid_current (then mirrored into
     * grid_next) so the Phase 1b handoff propagates the decohered
     * record; cells that don't hop keep the kicked copy. */
    if((qDescDecoh&0x300)&&(qDescDecoh&255)){
        int mode=(qDescDecoh>>8)&3,ang=qDescDecoh&255;
        int th8=(ang*1608+128)>>8,c8=fcos8(th8),s8=fsin8(th8);
        PROC_NODES
            if(IS_EVEN(x,y,z))continue;
            NodeState *o=&grid_current[si];
            if(!(o->desc[0]|o->desc[1]|o->desc[2]))continue;
            int64_t ev=0;int kick=0;
            for(int n=0;n<26;n++){
                int ni=nbr(x,y,z,QChannelVec[n][0],
                             QChannelVec[n][1],QChannelVec[n][2]);
                const NodeState *nb=&grid_current[ni];
                int occ=nb->mass>0||nb->heat>0;
                if(!occ)for(int c=0;c<26;c++)
                    if(nb->winding[c]>=(uint16_t)qCommitMin){occ=1;break;}
                if(!occ)continue;
                kick=1;
                /* bath tag: hash the FULL 3D site index into
                 * 128..255 — (ni&0xFE)|1 aliased z/upper-y on 32^3
                 * (three distinct B-neighbors collided onto 15)
                 * and could collide with odd birth tags */
                uint32_t h=(uint32_t)ni*2654435761u;
                int etag=128+(int)((h>>24)&127);
                if(mode==1){
                    /* dephase about WORLD Z: map through the
                     * carrier's accumulated frame — on moving
                     * records oddFrame!=0 and hardcoded ax=2 would
                     * kick a rotated axis instead */
                    int r=M26ROT[o->oddFrame][2];
                    int axw=r<0?-r:r;
                    int s8w=r<0?-s8:s8;
                    ev+=desc_kick_axis(o->desc,axw-1,c8,s8w,etag);}
                else{ev+=desc_kick_axis(o->desc,0,c8,s8,etag);
                     ev+=desc_kick_axis(o->desc,1,c8,s8,etag);
                     ev+=desc_kick_axis(o->desc,2,c8,s8,etag);}
            }
            if(!kick)continue;
            memcpy(grid_next[si].desc,o->desc,M26_DESC_BYTES);
            if(ev){
                /* evicted descriptor norm is NOT lattice energy —
                 * booking it to heat minted unbacked Etot
                 * (+ev87/tick). ev87 stays the pure
                 * irreversibility/entropy counter. */
                #pragma omp atomic
                qEvents[87]+=(uint64_t)ev;}
        PROC_NODES_END
    }

    AUDIT_PH(0)
    /* Phase 1: packet flight — packets hop 1 node/tick along their
     * channel direction (c at transit scale). PULL-MODEL: each node
     * reads its upstream neighbor's channel (unique writer per slot —
     * no send/receive race). Arriving flux DECAYS into heat at the
     * destination's density: opaque media thermalize packets, sparse
     * vacuum passes them — the field's thermalization sink (qi3's
     * vacuum-absorption opacity). */
    PROC_NODES
        if(!IS_EVEN(x,y,z))continue;   /* transport lives on the even sublattice */
        NodeState *o=&grid_current[si];
        /* the work meter's ledger: zeroed at tick start, filled by
         * phases 1-4 (read by Phase 5's clock) and 6-7 (visible to
         * telemetry after the swap) — survives the tick for JS */
        grid_next[si].txnWork=0;
        if(grid_next[si].sat){   /* semaphore decay — ~1/16/tick with a
         * stochastic floor so single strikes time out instead of
         * boycotting the cell forever (flags steer, not sentence) */
            uint8_t sd=(uint8_t)(grid_next[si].sat>>4);
            if(!sd&&(rand_site(si,41)&15)==0)sd=1;
            grid_next[si].sat-=sd;
        }
        /* gather upstream arrivals first — only nodes receiving flux
         * pay the 26-neighbor opacity scan (halo vacuum skips it). */
        uint32_t v[26],nu[26];uint8_t born[26],gen[26],frm[26];int8_t par[26];int anyp=0;
        for(int c=0;c<QChannels;c++){
            int up=nbr(x,y,z,-QChannelVec[c][0],-QChannelVec[c][1],-QChannelVec[c][2]);
            v[c]=grid_current[up].packet[c];
            nu[c]=grid_current[up].packetNu[c];
            born[c]=grid_current[up].packetBorn[c];
            par[c]=grid_current[up].packetPar[c];
            gen[c]=grid_current[up].packetGen[c];
            frm[c]=IS_EDGE(c)?grid_current[up].packetFrame[c-6]:0;
            if(v[c])anyp=1;
        }
        int live=0;
        if(anyp||o->mass){
            for(int cc=0;cc<QChannels;cc++){
                int ni=nbr(x,y,z,QChannelVec[cc][0],QChannelVec[cc][1],QChannelVec[cc][2]);
                if(qVacFlight?node_opaque_flight(&grid_current[ni])
                             :node_opaque(&grid_current[ni]))live++;
            }
            grid_next[si].localDensity=(uint16_t)(live*255/QChannels);
        }
        /* clear empty slots FIRST — a bent packet may be written onto
         * a channel whose own iteration hasn't run yet; if its clear
         * landed after the bend write it silently deleted the packet
         * (bent arrivals died ~50% of the time — the phantom
         * absorption that masqueraded as capture in early lensing). */
        for(int c=6;c<18;c++)
            if(!v[c]){grid_next[si].packet[c]=0;
                      grid_next[si].packetFrame[c-6]=0;}
        for(int c=0;c<QChannels;c++){
            /* non-edge channels don't transport — the register keeps
             * whatever was parked there (structural reservoir). */
            if(!IS_EDGE(c))continue;
            if(!v[c])continue;
            if(on_shell(x,y,z)){
                /* OPEN BOX — the arrival exits the window: booked to
                 * the export ledger, never stored. The window edge
                 * absorbs radiation the way an unbounded substrate
                 * receives it; a sealed torus wrapped it home. */
                #pragma omp atomic
                qExport[0]+=v[c]*(uint32_t)(nu[c]?nu[c]:1);
                continue;
            }
            TXN_WORK(&grid_next[si]);   /* a hop through = routing work */
            /* PER-HOP WEAR — FUNDED: the arriving swarm's nu-pool
             * pays for the trail it paves (-1 pool, +1 winding).
             * The beam paves its own way forward but spends itself
             * doing it — radiation loses energy carving the path
             * (the degradation/redshift is the paving cost). The
             * previous unfunded +1/hop was a measured conservation
             * hole: a 50k packet sea minted ~50k winding/tick which
             * condensation converted to mass (tangle audit: total
             * ledger 315k -> 15.9M in 1000t). Spent packets
             * (pool<=1) ride free but no longer pave. */
            {uint32_t pool=v[c]*(uint32_t)(nu[c]?nu[c]:1);
             /* WORN-LANE EXEMPTION: the toll funds trail-carving —
              * a lane already committed (winding>=qWornGate, same
              * tier as the decay-tax halvings below) is paved and
              * rides toll-free. Exact-nu physics REQUIRES this:
              * boundary conditioning and mode purity match arrivals
              * on incipNu — a 1-unit/hop detune made every mode
              * deaf to its own frequency (boundcond silently broke
              * when the funded toll landed). */
             if(pool>1&&o->winding[c]<qWornGate&&(!qVacFlight||live>0)){
                 pool--;
                 uint32_t n2=pool/v[c];
                 if(n2>=1){
                     uint32_t rem=pool-n2*v[c];
                     nu[c]=(uint8_t)(n2>255?255:n2);
                     if(rem){uint32_t h=grid_next[si].heat+rem;
                         grid_next[si].heat=(uint16_t)(h>65535?65535:h);
                         qEvents[52]+=rem;}
                 }else{
                     /* quantum floor: a nu=1 swarm can't redshift, so
                      * the toll THINS it — pool packets ride on at
                      * nu=1, the spent quantum paved the lane. (The
                      * old nu->0 write left the whole swarm alive
                      * under the nu||1 ledger convention, re-minting
                      * pool+v tolls every hop — the L=13 +128 mint.) */
                     v[c]=pool;
                     nu[c]=1;
                 }
                 uint32_t w0=o->winding[c]+1;
                 grid_next[si].winding[c]=(uint16_t)(w0>65535?65535:w0);}
            }
            uint32_t nuv=nu[c]?nu[c]:1;
            /* decay -> heat: the arriving packet's energy becomes the
             * node's local temperature (not lost — the thermal sink
             * the emit/reabsorb loop needs for equilibrium). */
            uint32_t decay;
            if(qVacFlight){
                /* lossless vacuum: the tax is medium occupancy only,
                 * and the wear tiers fold into the shift BEFORE the
                 * unbiased stochastic round — halving the rounded
                 * value would truncate v=1 back to 0 on worn lanes.
                 * r16 draws the full sh-bit fraction so v=1 and
                 * v=255 share one per-quantum rate at every tier. */
                int sh=8;
                if(o->winding[c]>=qWornGate)sh++;
                if(o->winding[c]>=64)sh++;
                if(o->winding[c]>=256)sh++;
                uint32_t prod=v[c]*(uint32_t)live;
                decay=prod>>sh;
                uint32_t mask=(1u<<sh)-1u;
                uint32_t r16=((uint32_t)rand_site(si,120+c)<<8)
                            |rand_site(si,132+c);
                if((r16&mask)<(prod&mask))decay++;
            }else{
                decay=(v[c]*(uint32_t)live)>>8;
                /* WAVEGUIDE — a well-worn channel is paved: the
                 * conduit's own incipient record on this lane
                 * suppresses the density tax. History clears the path
                 * it keeps — the ledger guides the flow, not just
                 * stalls it (the fourth inversion: records route, not
                 * congest). */
                if(o->winding[c]>=qWornGate)decay>>=1;
                if(o->winding[c]>=64)decay>>=1;
                if(o->winding[c]>=256)decay>>=1;  /* deep wear = low-loss
                 * lane — the carved trail lives in winding[] */
            }
            int rail=0;
            if(qRailGate){
                /* waveguide exemption: a saturated rail rides
                 * loss-free — the medium doesn't charge for passage
                 * on an established wire (persistent current, not
                 * thermalization). */
                for(int e2=0;e2<QChannels/2;e2++){
                    uint32_t mm=o->winding[2*e2]>o->winding[2*e2+1]
                             ?o->winding[2*e2]:o->winding[2*e2+1];
                    if(mm>=(uint32_t)qRailGate){rail=1;break;}
                }
                if(rail)decay=0;
            }
            /* the floor must respect the rail too — a random 1-unit
             * drip re-arms decay right after the exemption zeroes it.
             * WARM PATH: the drip's odds scale with lane wear — the
             * same tiers as the proportional tax. A lone quantum's
             * survival is history-dependent: virgin vacuum kills
             * ~1/8/hop, a well-worn channel ~1/64. The transaction
             * layer's reach is a property of accumulated records,
             * not a fixed constant of the substrate. */
            uint32_t dm=7;
            if(o->winding[c]>=qWornGate)dm=(dm<<1)|1;
            if(o->winding[c]>=64)dm=(dm<<1)|1;
            if(o->winding[c]>=256)dm=(dm<<1)|1;
            if(!qVacFlight&&!rail&&decay<1&&(rand_site(si,40+c)&dm)==0)decay=1;
            if(decay>v[c])decay=v[c];
            if(decay){
                uint32_t h=grid_next[si].heat+decay*nuv;
                if(h>65535){h=65535;
                    if(grid_next[si].sat<255)grid_next[si].sat++;}
                grid_next[si].heat=(uint16_t)h;
                qEvents[7]+=(uint64_t)decay*nuv;
            }
            uint32_t r=v[c]-decay;
            if(r>255){   /* flight cap — the truncated swarm
                          * thermalizes at its own nu, not deleted */
                uint32_t h2=grid_next[si].heat+(r-255)*nuv;
                if(h2>65535){h2=65535;
                    if(grid_next[si].sat<255)grid_next[si].sat++;}
                grid_next[si].heat=(uint16_t)h2;
                qEvents[52]+=(uint64_t)(r-255)*nuv;
                if(grid_next[si].sat<255)grid_next[si].sat++;
                r=255;
            }
            int cb=c;
            if(qLens&&(rand_site(si,94+c)&255)<qLens){
                /* LENSING — free-flight deflection down -grad(well):
                 * among the forward cone of c (dot>0 — never a
                 * reversal), hop onto the edge whose target cell has
                 * the deepest well, but only if it beats going
                 * straight. The packet curves toward mass WITHOUT a
                 * scattering event — geodesic deviation. Momentum
                 * is exchanged with the field (the well's source is
                 * the momentum sink — not yet booked). ev68
                 *
                 * HARD CORE (qCore>0): targets with well>=qCore are
                 * excluded volume — the nucleon-nucleon repulsive
                 * core. The packet then picks the deepest ALLOWED
                 * forward target: it skims the core boundary
                 * tangentially instead of diving into the sink. Only
                 * when EVERY forward target is in the core does it
                 * take the shallowest — the fastest escape. A
                 * skimming hop counts ev69 (the core-deflection —
                 * the orbit/scattering signature); a trapped-core
                 * escape counts ev70. */
                int w0=grid_current[nbr(x,y,z,QChannelVec[c][0],
                    QChannelVec[c][1],QChannelVec[c][2])].well;
                int core=qCore&&w0>=qCore;
                int bDeep=core?-1:w0;
                int cDeep=core?-1:c;
                int bLow=-1,cLow=-1;
                for(int k_=0;k_<12;k_++){
                    int c2=6+k_;
                    const int8_t *v2=QChannelVec[c2];
                    if(QChannelVec[c][0]*v2[0]+QChannelVec[c][1]*v2[1]
                       +QChannelVec[c][2]*v2[2]<=0)continue;
                    const NodeState *tn=&grid_current[
                        nbr(x,y,z,v2[0],v2[1],v2[2])];
                    int w=tn->well;
                    if(bLow<0||w<bLow){bLow=w;cLow=c2;}
                    if(tn->sat)continue;   /* overflow flag — the sink
                     * is not clear to send; the low side stays open
                     * as escape (flags steer, they don't forbid) */
                    if(qCore&&w>=qCore)continue;   /* the hard core */
                    if(w>bDeep){bDeep=w;cDeep=c2;}
                }
                if(cDeep>=0)cb=cDeep;
                else{cb=cLow;qEvents[70]++;}   /* trapped — the only
                             * escape is back up the hill (the
                             * forward cone always has a low side) */
                if(cb!=c){
                    if(core)qEvents[69]++;   /* deflected off the
                             * core surface — tangential skim */
                    else qEvents[68]++;
                }
            }
            {int p_steer=qWaveGuide&255;
             int wgHyb=(qWaveGuide>>8)&1;
             if(p_steer
                &&(rand_site(si,140+c)&255)<p_steer){
                /* POYNTING STEERING — the co-propagating wake steers
                 * the core: scan the forward hemisphere of c (7 FCC
                 * edges, dot>=0 — dot==0 keeps in-plane 90-degree
                 * deflections legal; dot>0 would forbid them),
                 * weight each edge by the outward wave energy flux
                 *   S = -sum_a (v_i+v_j)(f_j-f_i)
                 * drawn proportionally. W_tot==0 (quiet vacuum /
                 * zero crossing) keeps ballistic cb=c. ev88=steers. */
                int cand[7];int64_t cw[7];int nc=0;int64_t wsum=0;
                const int8_t *vc=QChannelVec[c];
                for(int c2=6;c2<18;c2++){
                    const int8_t *v2=QChannelVec[c2];
                    if(vc[0]*v2[0]+vc[1]*v2[1]+vc[2]*v2[2]<0)continue;
                    int nx=(x+v2[0])&QMaskX,ny=(y+v2[1])&QMaskY,
                        nz=(z+v2[2])&QMaskZ;
                    int ni=(nz*QHeight+ny)*QWidth+nx;
                    const NodeState *tn=&grid_current[ni];
                    if(qVacWave&&tn->mass>=(uint32_t)qVacWave)continue;
                    if(qVacWave&&wave_odd_walls(nx,ny,nz)>=2)continue;
                    int64_t S=0;
                    if((qMaxwell&0x40)&&maxE){
                        /* VECTOR POYNTING — true E x B at the link
                         * midpoint (vertex-averaged fields at both
                         * ends), projected onto the candidate edge.
                         * No scalar -v.df sign-flip across neighbors */
                        int32_t Ei[3],Bi[3],Ej[3],Bj[3];
                        mx_cell_eb(x,y,z,Ei,Bi);
                        mx_cell_eb(nx,ny,nz,Ej,Bj);
                        int64_t em[3],bm[3],Sc[3];
                        for(int a=0;a<3;a++){
                            em[a]=((int64_t)Ei[a]+Ej[a])/2;
                            bm[a]=((int64_t)Bi[a]+Bj[a])/2;}
                        Sc[0]=em[1]*bm[2]-em[2]*bm[1];
                        Sc[1]=em[2]*bm[0]-em[0]*bm[2];
                        Sc[2]=em[0]*bm[1]-em[1]*bm[0];
                        S=Sc[0]*v2[0]+Sc[1]*v2[1]+Sc[2]*v2[2];
                    }else
                    for(int a=0;a<3;a++)
                        S-=(int64_t)(o->fluxV[a]+tn->fluxV[a])
                           *(tn->flux[a]-o->flux[a]);
                    int64_t w=S>0?S:0;
                    if(wgHyb){
                        uint32_t mnn=site_maxwind(tn);
                        int64_t eni=1<<wave_vsl(mnn);
                        int64_t U=1;
                        for(int a=0;a<3;a++)
                            U+=eni*(int64_t)tn->fluxV[a]*tn->fluxV[a]
                              +(int64_t)tn->flux[a]*tn->flux[a];
                        w=(w*(isqrt64(U)+1))>>8;
                    }
                    cand[nc]=c2;cw[nc]=w;nc++;wsum+=w;
                }
                if(wsum>0){
                    uint32_t rr=((uint32_t)rand_site(si,150+c)<<8)
                               |rand_site(si,160+c);
                    int64_t pick=((int64_t)rr*wsum)>>16;
                    int64_t acc=0;
                    for(int k2=0;k2<nc;k2++){
                        acc+=cw[k2];
                        if(pick<acc){cb=cand[k2];break;}
                    }
                    if(cb!=c){
                        #pragma omp atomic
                        qEvents[88]++;}
                }
            }}
            if(cb==c){
                grid_next[si].packet[c]=(uint8_t)r;
                grid_next[si].packetNu[c]=(uint8_t)nuv;
                grid_next[si].packetBorn[c]=born[c];
                grid_next[si].packetPar[c]=par[c];
                grid_next[si].packetGen[c]=gen[c];
                /* the hop IS a rotation: right-multiply the carried
                 * 2O frame by this edge's pi-rotation (the path-
                 * sheet update — zero cost when qFrameGate is off
                 * since the register is inert state). */
                grid_next[si].packetFrame[c-6]=
                    M26CAY[frm[c]][M26GAUGE[c-6]];
            }else{
                /* bent onto a channel that may hold another arrival —
                 * merge count-weighted, truncation remainder to heat */
                uint32_t pc=grid_next[si].packet[cb];
                uint32_t tot=pc*(uint32_t)grid_next[si].packetNu[cb]+r*nuv;
                uint32_t nr=r+pc;
                if(nr>255){nr=255;if(grid_next[si].sat<255)grid_next[si].sat++;}
                uint32_t nn=nr?tot/nr:0;
                if(nn>255)nn=255;
                uint32_t h3=grid_next[si].heat+(tot-nn*nr);
                grid_next[si].heat=(uint16_t)(h3>65535?65535:h3);
                grid_next[si].packet[cb]=(uint8_t)nr;
                grid_next[si].packetNu[cb]=(uint8_t)nn;
                grid_next[si].packetBorn[cb]=born[c];
                /* merging onto an occupied channel must PAR_MERGE the
                 * parity records, not overwrite — a steered/bent
                 * arrival was clobbering the standing parity.
                 * (gated: legacy overwrite preserved off-dial) */
                if(pc&&qWaveGuide)
                    PAR_MERGE(&grid_next[si],cb,par[c]);
                else grid_next[si].packetPar[cb]=par[c];
                grid_next[si].packetGen[cb]=pc
                    ?(gen[c]>grid_next[si].packetGen[cb]
                      ?gen[c]:grid_next[si].packetGen[cb])
                    :gen[c];
                /* frame records the edge WALKED (c — the arrival
                 * direction), not the parking channel cb the bend
                 * redirects onto for next tick's hop. */
                grid_next[si].packetFrame[cb-6]=
                    M26CAY[frm[c]][M26GAUGE[c-6]];
            }
        }
        /* local heat drain — the reservoir cools into the sub-grid
         * depth (per-node state, NOT a global bath): each node's
         * stored energy bleeds ~1/128 per tick into the coarse-
         * grained internals below the node scale. */
        uint16_t h=grid_next[si].heat;
        if(h){uint32_t dr=h>>7;grid_next[si].heat=h-dr;
             #pragma omp atomic
             qEvents[44]+=dr;   /* the bath is accounted — the
             * sub-grid drain was a silent black hole; now the
             * ledger can see exactly what the vacuum swallowed */}
        /* wear relaxation — the medium forgets. Conduit winding
         * (committed transit memory) loses ~1/2^N per tick:
         * exponential above the shift floor, stochastic full-fade
         * below so rails truly vanish. Even cells only (this phase
         * skips the odd sublattice) — structure keeps its memory,
         * only the medium forgets. Chunks stay ledger-active while
         * winding>0, so decaying lanes are visited until gone. */
        if(qWearDecay>0){
            for(int c=0;c<QChannels;c++){
                uint16_t w=grid_next[si].winding[c];
                if(!w)continue;
                uint16_t d=(uint16_t)(w>>qWearDecay);
                if(!d&&(rand_site(si,60+c)&((1u<<qWearDecay)-1))==0)d=1;
                if(d)grid_next[si].winding[c]=w-d;
            }
        }
        /* thermal re-emission — the hot sub-grid fluctuates and
         * boils a fraction of its stored energy back into a packet
         * (the CMB-like floor: opaque structure grinds packets to
         * heat, hot vacuum stochastically re-radiates). CONSERVED:
         * heat is debited exactly the minted nu. */
        if(h>qVacFloor&&qVacRate>0&&(rand_site(si,50)%qVacRate)==0){
            /* re-emit only onto transporting edge channels — a packet
             * minted on a face/corner register would freeze there. */
            int c;
            if(qVacSpec&16){
                /* BUNCHING — Bose final-state selection: the modes on
                 * this cell are its 12 edge channels; a mode's
                 * occupation n = in-flight packets + armed incipients
                 * (the standing cloud — incipients persist ~TTL, the
                 * persistent register, not the transient packet leg).
                 * The emitted quantum picks its final STATE weighted
                 * by (1+n): occupied modes attract occupation. If the
                 * mode is occupied the quantum JOINS at the mode's own
                 * nu (true stimulated emission); the unit-step walk
                 * below only fills EMPTY modes (spontaneous). */
                uint32_t w[12],ws=0;
                for(int i=0;i<12;i++){int cc=6+i;
                    w[i]=(uint32_t)o->packet[cc]+(uint32_t)o->incip[cc]+1u;ws+=w[i];}
                uint32_t rr=(uint32_t)rand_site(si,51)%ws;
                int i=0;while(i<11&&rr>=w[i]){rr-=w[i];i++;}
                c=6+i;
            }else c=6+rand_site(si,51)%12;
            if(grid_next[si].packet[c]<255){
                uint32_t nu;
                if((qVacSpec&16)&&(o->packet[c]||o->incip[c])){
                    /* joining an occupied mode — take its frequency:
                     * in-flight nu first, else the standing cloud's.
                     * nu=0 skips the emit (the if(nu) below); nu>h is
                     * unfunded — also skip, can't afford the quantum. */
                    nu=o->packet[c]?(uint32_t)o->packetNu[c]
                                   :(uint32_t)(o->incipNu[c]&0x7f);
                    if(nu>=(uint32_t)grid_next[si].heat)nu=0;
                }else if(qVacSpec&15){
                    /* SPECTRAL emission: nu built ONE LEDGER UNIT at a
                     * time — the unit is the action quantum (step
                     * size). Base continue-odds p:
                     *   spec&15 == 15: DERIVED — the floor is the
                     *     coupling: p=(h-vacFloor)/h, mean nu=h/floor,
                     *     zero new constants. h<=floor -> p=0 -> the
                     *     threshold IS the coupling, not a gate.
                     *   else 1-12: authored K — p=h*254/(h+K),
                     *     K=1<<qVacSpec.
                     * bit5 (+32) MODE DENSITY: sum THREE independent
                     * walks — one per spatial axis. C(n+2,2)*p^n
                     * ~ nu^2*exp(-nu/n̄): the ν² mode-counting factor
                     * IS the 3 space dimensions — the photon-count
                     * Planck shape in the dilute limit, peaked away
                     * from nu=0 (Wien-analog peak at ~2·ν̄). */
                    int spec=qVacSpec&15;
                    uint32_t p=(spec==15)
                        ?(h>(uint32_t)qVacFloor
                          ?((uint32_t)h-(uint32_t)qVacFloor)*255u/(uint32_t)h:0)
                        :((uint32_t)h*254u)/((uint32_t)h+(1u<<spec));
                    uint32_t rs=rand_site(si,52)|1u;
                    int axes=(qVacSpec&32)?3:1;
                    nu=0;
                    for(int a=0;a<axes;a++){
                        uint32_t hlive=grid_next[si].heat;
                        if(nu>=255||nu>=hlive)break;   /* h is the
                         * pre-drain snapshot — the live register
                         * funds the mint, so it is the real cap */
                        nu++;
                        while(nu<255&&nu<hlive){
                            rs=rs*1664525u+1013904223u;
                            if((int)(rs>>24)>=(int)p)break;
                            nu++;
                        }
                    }
                }else{
                    nu=(uint32_t)(h>>3)>255?255:(uint32_t)(h>>3);
                }
                if(nu){
                    grid_next[si].heat-=(uint16_t)nu;
                    if(grid_next[si].packet[c]<255){
                        /* merge nu into occupied channel — count*nu
                         * preserved, truncation remainder to heat */
                        if(grid_next[si].packet[c]){
                            uint32_t tot=(uint32_t)grid_next[si].packetNu[c]*grid_next[si].packet[c]+nu;
                            grid_next[si].packetNu[c]=(uint8_t)(tot/(grid_next[si].packet[c]+1));
                            uint32_t rem=tot-(uint32_t)grid_next[si].packetNu[c]*(grid_next[si].packet[c]+1);
                            grid_next[si].heat=(uint16_t)((grid_next[si].heat+rem)>65535?65535:(grid_next[si].heat+rem));
                            qEvents[52]+=rem;
                        } else {grid_next[si].packetNu[c]=(uint8_t)nu;
                                grid_next[si].packetGen[c]=0;}
                        PAR_MERGE(&grid_next[si],c,PAR_SIGN(o,c));
                        grid_next[si].packet[c]++;
                        grid_next[si].packetBorn[c]=(uint8_t)qTick;
                    }else{uint32_t h2=grid_next[si].heat+nu;
                          grid_next[si].heat=(uint16_t)(h2>65535?65535:h2);
                          qEvents[52]+=nu;   /* channel full — the
                           * quantum can't ride; the debit refunds
                           * to heat instead of booking 1/nu */
                          if(grid_next[si].sat<255)grid_next[si].sat++;}
                    qEvents[10]++;
                    qEvents[51]+=nu;   /* minted nu — the bath's
                     * energy flux, ledger-visible */
                }
            }
        }
    PROC_NODES_END

    AUDIT_PH(1)
    /* Phase 1b: mass stream + junction collide — in-flight mass
     * pulls along its channel (unique writer per slot). Opposing
     * arrivals annihilate AT the meeting node (matter/antimatter ->
     * back-to-back packets + charge residue); survivors PARK into
     * the node's mass — the knot's anchor shifting forward. */
    PROC_NODES
        uint32_t in[26];int8_t cin[26];
        for(int c=0;c<QChannels;c++){
            if(!IS_EDGE(c)){in[c]=0;cin[c]=0;
                /* non-edge channels don't transport: stored flight
                 * charge there is silently wiped — destroy it WITH
                 * its field so the Gauss metric stays exact */
                if((qMaxwell&0x10)&&grid_current[si].chargeFlight[c])
                    mx_mint(x,y,z,-(int32_t)grid_current[si].chargeFlight[c]);
                grid_next[si].massFlight[c]=0;grid_next[si].chargeFlight[c]=0;continue;}
            int up=nbr(x,y,z,-QChannelVec[c][0],-QChannelVec[c][1],-QChannelVec[c][2]);
            in[c]=grid_current[up].massFlight[c];
            cin[c]=grid_current[up].chargeFlight[c];
            grid_next[si].massFlight[c]=0;
            grid_next[si].chargeFlight[c]=0;
            /* qMaxwell: a charge quantum crossing this link IS the
             * current element — deposit it on the channel's shortest
             * Manhattan path so divE tracks the moving charge */
            if(cin[c]&&(qMaxwell&0x10))
                dep_hop_J((x-QChannelVec[c][0])&QMaskX,
                          (y-QChannelVec[c][1])&QMaskY,
                          (z-QChannelVec[c][2])&QMaskZ,
                          QChannelVec[c],(int32_t)cin[c]*MQ_SCALE);
        }
        /* catch rule: in-flight mass only parks at STRUCTURE (a mass
         * node or a committed-winding edge) — bare vacuum lets the
         * quantum keep flying (fragments separate until caught). */
        int catch_=grid_current[si].mass>0;
        if(!catch_&&!IS_EVEN(x,y,z))catch_=1;   /* odd sites are the
         * matter lattice — they catch arriving flight even when bare:
         * that's how matter relays odd->even->odd */
        if(!catch_){
            /* GUIDED LANDING — an even cell adjacent to odd mass
             * catches flight even when bare: the odd site ATTRACTS
             * the exchange — matter is sticky close-range (virtual
             * exchange, not free radiation) */
            for(int d=0;d<6&&!catch_;d++){
                int nx=x+(d==0)-(d==1),ny=y+(d==2)-(d==3),nz=z+(d==4)-(d==5);
                QWRAP3(nx,ny,nz);
                if(nx<0||nx>=QWidth||ny<0||ny>=QHeight||nz<0||nz>=QDepth)continue;
                if(grid_current[(nz*QHeight+ny)*QWidth+nx].mass>0)catch_=1;
            }
        }
        if(!catch_){
            for(int e=0;e<QChannels/2;e++){
                uint32_t m2=grid_current[si].winding[2*e]<grid_current[si].winding[2*e+1]
                           ?grid_current[si].winding[2*e]:grid_current[si].winding[2*e+1];
                if(m2>=qCommitMin){catch_=1;break;}
            }
        }
        int shell_=on_shell(x,y,z);
        for(int e=0;e<QChannels/2;e++){
            if(shell_){
                /* OPEN BOX — in-flight matter/charge reaching the
                 * window edge exits to the export ledger instead of
                 * parking or relaying. */
                if(in[2*e]||in[2*e+1]){
                    #pragma omp atomic
                    qExport[1]+=in[2*e]+in[2*e+1];
                    int cq=(cin[2*e]>0?cin[2*e]:-cin[2*e])
                          +(cin[2*e+1]>0?cin[2*e+1]:-cin[2*e+1]);
                    #pragma omp atomic
                    qExport[3]+=cq;
                }
                continue;
            }
            uint32_t a=in[2*e],b=in[2*e+1];
            if(a||b){
                /* the arriving flight's charge lands ONCE — residue
                 * of an annihilation or the parked ride are the same
                 * ledger deposit (was booked in BOTH the hit and the
                 * catch branch — a double-count of cin) */
                int32_t ch=(int32_t)grid_next[si].charge
                          +(int)cin[2*e]+(int)cin[2*e+1];
                grid_next[si].charge=(int16_t)
                    (ch>32767?32767:ch<-32767?-32767:ch);
            }
            uint32_t hit=a<b?a:b;
            if(hit){
                in[2*e]-=hit;in[2*e+1]-=hit;
                uint32_t nu=1;   /* EXACT conservation: 2*hit flight
                 * units annihilate into 2*hit quanta — one unit of
                 * energy each. nu=hit minted hit^2 (quadratic free
                 * energy — the +1.9% ledger drift). */
                uint32_t r0=255-grid_next[si].packet[2*e],r1=255-grid_next[si].packet[2*e+1];
                uint32_t in0=hit<r0?hit:r0, in1=hit<r1?hit:r1;
                /* merge at nu: the channel may already hold packets —
                 * repricing the whole pool to nu=1 silently destroys
                 * count*(nu_old-1) quanta */
                pkn_merge(&grid_next[si],2*e,nu,in0);
                pkn_merge(&grid_next[si],2*e+1,nu,in1);
                grid_next[si].packet[2*e]  +=in0;
                grid_next[si].packet[2*e+1]+=in1;
                /* thermal overflow — congestion becomes friction:
                 * truncated quanta thermalize, not delete (the
                 * last packet-cap leak in the ledger) */
                uint32_t ov=(hit-in0)+(hit-in1);
                if(ov){uint32_t h2=grid_next[si].heat+ov;
                       grid_next[si].heat=(uint16_t)(h2>65535?65535:h2);
                       qEvents[52]+=ov;}
                grid_next[si].packetBorn[2*e]=(uint8_t)qTick;
                grid_next[si].packetBorn[2*e+1]=(uint8_t)qTick;
                grid_next[si].packetGen[2*e]=0;
                grid_next[si].packetGen[2*e+1]=0;
                qEvents[0]+=hit*2;qEvents[9]+=hit;
            }
            if(catch_){
                uint32_t pk=in[2*e]+in[2*e+1];
                if(pk){
                    /* qCatchRecoil: the arriving flight carries signed
                     * momentum (1 mass unit at 1 cell/tick = 1 p
                     * quantum). Book it where the mass lands instead
                     * of sinking it at the catch — donation carries
                     * its proportional share, truncation stays with
                     * the catcher. */
                    int32_t netP=qCatchRecoil
                        ?(int32_t)in[2*e]-(int32_t)in[2*e+1]:0;
                    uint32_t pk0=pk;
                    /* even->odd donation: caught mass on an even cell
                     * donates a share to its odd face-neighbors — the
                     * matter lattice draws it down. Flight lands even;
                     * odd sites catch through their even conduit. */
                    if(IS_EVEN(x,y,z)){
                        /* directed donation — prefer odd neighbors in the
                         * +x+y (ch6) direction so the relay MARCHES instead
                         * of spreading: the destination side draws the
                         * matter, the pattern walks */
                        for(int d=0;d<6;d++){
                            int fw=(d==0||d==2);   /* +x,+y face neighbors */
                            if(!fw&&d<4)continue;  /* only forward faces */
                            int nx=x+(d==0)-(d==1),ny=y+(d==2)-(d==3),nz=z+(d==4)-(d==5);
                            QWRAP3(nx,ny,nz);
                            if(nx<0||nx>=QWidth||ny<0||ny>=QHeight||nz<0||nz>=QDepth)continue;
                            int ni=(nz*QHeight+ny)*QWidth+nx;
                            uint32_t give=pk>>2;if(!give)continue;
                            uint32_t m2=grid_next[ni].mass+give;
                            if(m2>65535){uint32_t h2=grid_next[ni].heat
                                            +(m2-65535);
                                grid_next[ni].heat=(uint16_t)
                                    (h2>65535?65535:h2);
                                m2=65535;}
                            grid_next[ni].mass=(uint16_t)m2;
                            pk-=give;   /* conservation: donated share leaves the catch */
                            if(netP){
                                int32_t dp=(int32_t)((int64_t)netP*(int32_t)give
                                                     /(int32_t)pk0),
                                        v2=grid_next[ni].momentum[e]+dp;
                                grid_next[ni].momentum[e]=
                                    v2>(1<<30)?(1<<30):v2<-(1<<30)?-(1<<30):v2;
                                netP-=dp;
                            }
                        }
                    }
                    uint32_t m=grid_next[si].mass+pk;
                    if(netP){
                        int32_t v2=grid_next[si].momentum[e]+netP;
                        grid_next[si].momentum[e]=
                            v2>(1<<30)?(1<<30):v2<-(1<<30)?-(1<<30):v2;
                    }
                    if(m>65535){uint32_t h2=grid_next[si].heat+(m-65535);
                        grid_next[si].heat=(uint16_t)(h2>65535?65535:h2);
                        m=65535;}
                    grid_next[si].mass=(uint16_t)m;
                }
            } else {
                /* not caught — stays in-flight for next tick's pull */
                grid_next[si].massFlight[2*e]=in[2*e];
                grid_next[si].massFlight[2*e+1]=in[2*e+1];
                grid_next[si].chargeFlight[2*e]=cin[2*e];
                grid_next[si].chargeFlight[2*e+1]=cin[2*e+1];
            }
        }
    PROC_NODES_END

    AUDIT_PH(2)
    /* Phase 1c: mass launch — a knot with a dominant directed edge
     * bleeds a fraction of its mass onto the flight channel along
     * INVERTED — no authored drumbeat: the relay may fire any tick,
     * but only while its conduit lane has capacity. The conduit's
     * own incipient record IS the congestion — a loaded lane stalls
     * the hop, a clear lane lets it through. Speed is set by the
     * medium's traffic, not a schedule. */
    {
        /* VACANCY PRE-SWEEP (qParCore==2) — occupancy lives in
         * grid_next, so a destination that is itself relaying out
         * this tick is empty when the hop lands. The map predicts
         * each odd cell's relay fire by re-running the same
         * deterministic draws the gate below re-makes (pick, bounds,
         * |p|/m draw — all read pre-tick grid_current), so the
         * prediction is bit-exact for the relay path. Later refusals
         * a predicted hop hits (congestion, walls, transGate,
         * parCore on a staying site) still fire — a predicted-but-
         * blocked destination merely softens the core one tick. */
        if(qParCore==2){
            if(!qVacMap)qVacMap=calloc(QSites,1);
            if(qVacMap){
                memset(qVacMap,0,(size_t)QSites);
                PROC_NODES
                    NodeState *o=&grid_current[si];
                    if(IS_EVEN(x,y,z)||!o->mass)continue;
                    int be=-1,dir=1;
                    uint64_t coh=0;
                    if(qVolRoute){
                        int64_t tot=0;
                        for(int e=0;e<QChannels/2;e++){
                            int32_t a=o->momentum[e];
                            if(a<0)a=-a;tot+=a;}
                        if(tot>0){
                            if(qParCore==2){
                                int32_t best=0;
                                for(int e=0;e<QChannels/2;e++){
                                    int32_t p=o->momentum[e];
                                    int32_t a=p<0?-p:p;
                                    if(a>best){best=a;be=e;
                                               dir=p<0?-1:1;}}
                                uint64_t h=(uint64_t)(2*be+(dir<0))
                                          *0x9E3779B97F4A7C15ULL
                                         ^qTick*0xD1B54A32D192ED03ULL;
                                h^=h>>30;h*=0xBF58476D1CE4E5B9ULL;
                                h^=h>>27;h*=0x94D049BB133111EBULL;
                                h^=h>>31;
                                coh=h;
                            }else{
                            uint64_t h=1469598103934665603ULL;
                            for(int e=0;e<QChannels/2;e++){
                                h^=(uint64_t)(uint32_t)o->momentum[e];
                                h*=1099511628211ULL;
                                h^=h>>13;}
                            h^=qTick*0x9E3779B97F4A7C15ULL;
                            h^=h>>13;h*=0xBF58476D1CE4E5B9ULL;h^=h>>27;
                            coh=h;
                            int64_t pick=(int64_t)(h%(uint64_t)tot);
                            for(int e=0;e<QChannels/2;e++){
                                int32_t a=o->momentum[e];
                                if(a<0)a=-a;
                                if(pick<a){be=e;
                                    dir=o->momentum[e]<0?-1:1;break;}
                                pick-=a;}
                            }
                        }
                    }else{
                        int32_t best=0;
                        for(int e=0;e<QChannels/2;e++){
                            int32_t p=o->momentum[e];
                            int32_t a=p<0?-p:p;
                            if(a>best){best=a;be=e;dir=p<0?-1:1;}}
                    }
                    if(be<0)continue;
                    {int ch=2*be+(dir<0);
                     const int8_t *v=QChannelVec[ch];
                     int nx=x+v[0],ny=y+v[1],nz=z+v[2];
                     QWRAP3(nx,ny,nz);
                     if(nx<0||nx>=QWidth||ny<0||ny>=QHeight
                        ||nz<0||nz>=QDepth)continue;
                     int32_t pm=o->momentum[be];if(pm<0)pm=-pm;
                     uint32_t m0=qEnergyMass?EREST(o)
                                          :(o->mass?o->mass:1);
                     if(!m0)m0=1;
                     int pr=(int)((int64_t)pm*255/(int64_t)m0);
                     if(pr>255)pr=255;
                     if(qVolRoute){
                         uint64_t hr=coh*0x9E3779B97F4A7C15ULL;
                         hr^=hr>>29;
                         if((hr&255)<(uint64_t)pr)qVacMap[si]=1;
                     }else if((rand_site(si,88)&255)<pr)qVacMap[si]=1;}
                PROC_NODES_END
            }
        }
        PROC_NODES
            NodeState *o=&grid_current[si];
            if(!IS_EVEN(x,y,z)){
                /* CONTACT ANNIHILATION — parity-mismatched odd cells
                 * sharing a conduit cancel on contact: the ledger
                 * interaction is the trigger, not a relay choice.
                 * Matter+antimatter burns at the shared boundary —
                 * surface-driven, not path-driven. */
                if(o->bondPar&&o->mass)
                for(int d=0;d<6;d++){
                    /* CHARGED CONDUIT — the knee extended: charge
                     * residue travels with in-flight mass, so opposite
                     * parity arrives as SIGNAL before the matter does.
                     * A conduit holding charge that disagrees with this
                     * cell's handedness conducts the mismatch: the cell
                     * edge burns into scar, the charge spends down */
                    {int cx3=x+((d==0)-(d==1)),cy3=y+((d==2)-(d==3)),cz3=z+((d==4)-(d==5));
                     QWRAP3(cx3,cy3,cz3);
                     if(cx3>=0&&cx3<QWidth&&cy3>=0&&cy3<QHeight&&cz3>=0&&cz3<QDepth){
                         int cj=(cz3*QHeight+cy3)*QWidth+cx3;
                         int16_t cq=grid_current[cj].charge;
                         if(cq&&((cq>0)!=(o->bondPar>0))){
                             int32_t burn=o->mass,acc=cq<0?-cq:cq;
                             if(burn>acc*4)burn=acc*4;   /* charge limits the burn
                              * rate — the signal spends as it conducts */
                             if(burn>0){
                                 uint32_t cur=grid_current[cj].winding[d];
                                 uint32_t nv=cur+burn;
                                 if(nv>65535){uint32_t h2=grid_next[cj].heat
                                        +(nv-65535);
                                     grid_next[cj].heat=(uint16_t)
                                        (h2>65535?65535:h2);
                                     nv=65535;}
                                 grid_current[cj].winding[d]=(uint16_t)nv;
                                 grid_next[cj].winding[d]=(uint16_t)nv;
                                 int32_t nq=grid_current[cj].charge-(cq>0?burn/4:-burn/4);
                                 grid_current[cj].charge=(int16_t)nq;
                                 grid_next[cj].charge=(int16_t)nq;
                                 /* qMaxwell: charge destruction carries
                                  * its (negative) string + image */
                                 if(qMaxwell&0x10)
                                     mx_mint(cx3,cy3,cz3,nq-cq);
                                 o->mass-=(uint16_t)burn;
                                 grid_next[si].mass=o->mass;
                                 jrn(si,cj,65,(int32_t)burn);
                             }
                         }}}
                    int nx2=x+2*((d==0)-(d==1)),
                        ny2=y+2*((d==2)-(d==3)),
                        nz2=z+2*((d==4)-(d==5));
                    QWRAP3(nx2,ny2,nz2);
                    if(nx2<0||nx2>=QWidth||ny2<0||ny2>=QHeight||nz2<0||nz2>=QDepth)continue;
                    int ni2=(nz2*QHeight+ny2)*QWidth+nx2;
                    if(ni2<=si)continue;   /* one pass per pair —
                     * else both cells cancel each other and the u16
                     * underflows (grid_current stale vs grid_next) */
                    const NodeState *nb=&grid_current[ni2];
                    if(nb->bondPar&&nb->mass&&((nb->bondPar>0)!=(o->bondPar>0))
                       &&o->bondTick!=(uint32_t)qTick&&nb->bondTick!=(uint32_t)qTick){
                        uint32_t a=o->mass,b=nb->mass;
                        /* energy lands as WINDING on the shared
                         * conduit — the persistent ledger register
                         * (carved trails proved it holds); the
                         * annihilation scar IS a transaction record.
                         * The conduit is the 1-step face cell — NOT
                         * (x+nx2)/2, which lands at W/2 for a pair
                         * straddling the wrapped seam */
                        int cx2=x+((d==0)-(d==1)),
                            cy2=y+((d==2)-(d==3)),
                            cz2=z+((d==4)-(d==5));
                        QWRAP3(cx2,cy2,cz2);
                        int ci=(cz2*QHeight+cy2)*QWidth+cx2;
                        uint32_t e=a+b;
                        if(e>4096){uint32_t h2=grid_next[ci].heat
                                      +(e-4096);
                            grid_next[ci].heat=(uint16_t)
                                (h2>65535?65535:h2);
                            e=4096;}
                        uint32_t cur=grid_current[ci].winding[d];
                        uint32_t nv=cur+e;
                        if(nv>65535){uint32_t h2=grid_next[ci].heat
                                        +(nv-65535);
                            grid_next[ci].heat=(uint16_t)
                                (h2>65535?65535:h2);
                            nv=65535;}
                        grid_current[ci].winding[d]=(uint16_t)nv;
                        grid_next[ci].winding[d]=(uint16_t)nv;
                        /* the scar REMEMBERS handedness: bit d of
                         * scarPar = parity sign of the +d-side cell
                         * (the −d side is implied opposite — the law
                         * only fires on mismatch). Dedicated register:
                         * recording it in charge made the memory
                         * itself a live conductor — the record burned
                         * its own products. Records don't conduct. */
                        uint8_t sp=grid_current[ci].scarPar;
                        if(nb->bondPar>0)sp|=(1<<d);else sp&=~(1<<d);
                        sp|=0x40;   /* validity tag — nonzero bits
                         * alone can't mean "recorded a negative" */
                        grid_current[ci].scarPar=sp;
                        grid_next[ci].scarPar=sp;
                        /* clear BOTH buffers — ni2's own iteration
                         * later copies grid_current over grid_next,
                         * so clearing next alone just oscillates */
                        o->mass=0;
                        grid_next[si].mass=0;
                        ((NodeState*)nb)->mass=0;
                        grid_next[ni2].mass=0;
                        /* the record dies with the body: desc+frame
                         * wipe in BOTH buffers too (same oscillation
                         * hazard as mass) */
                        memset(o->desc,0,M26_DESC_BYTES);o->oddFrame=0;
                        memset(((NodeState*)nb)->desc,0,M26_DESC_BYTES);
                        ((NodeState*)nb)->oddFrame=0;
                        memset(grid_next[si].desc,0,M26_DESC_BYTES);
                        grid_next[si].oddFrame=0;
                        memset(grid_next[ni2].desc,0,M26_DESC_BYTES);
                        grid_next[ni2].oddFrame=0;
                        jrn(si,ni2,63,(int32_t)a);
                        jrn(ni2,si,63,(int32_t)b);
                    }
                }
                /* SPIN COUPLING (qSpinCouple) — massive odd pairs
                 * sharing a COMMITTED conduit exchange a hyperfine
                 * force + mass defect from their relative 2O frame.
                 * dF=fA^-1*fB is exact under rigid translation
                 * (w is a class function); only its 2pi-holonomy
                 * flips matter. Same pair geometry as contact
                 * annihilation, orthogonal sector: bondPar=0 cells
                 * merge freely and still carry oddFrame. */
                if(qSpinCouple&&o->mass)
                for(int d=0;d<6;d++){
                    int nx2=x+2*((d==0)-(d==1)),
                        ny2=y+2*((d==2)-(d==3)),
                        nz2=z+2*((d==4)-(d==5));
                    QWRAP3(nx2,ny2,nz2);
                    if(nx2<0||nx2>=QWidth||ny2<0||ny2>=QHeight
                       ||nz2<0||nz2>=QDepth)continue;
                    int ni2=(nz2*QHeight+ny2)*QWidth+nx2;
                    if(ni2<=si)continue;   /* one pass per pair */
                    const NodeState *nb=&grid_current[ni2];
                    if(!nb->mass)continue;
                    /* shared conduit = 1-step face cell — see the
                     * contact-annihilation note: (x+nx2)/2 wraps wrong */
                    int cx2=x+((d==0)-(d==1)),
                        cy2=y+((d==2)-(d==3)),
                        cz2=z+((d==4)-(d==5));
                    QWRAP3(cx2,cy2,cz2);
                    int ci=(cz2*QHeight+cy2)*QWidth+cx2;
                    const NodeState *cn=&grid_current[ci];
                    uint32_t mn=0;        /* conduit commitment */
                    for(int e2=0;e2<QChannels/2;e2++){
                        uint32_t mm=cn->winding[2*e2]<cn->winding[2*e2+1]
                                  ?cn->winding[2*e2]:cn->winding[2*e2+1];
                        if(mm>mn)mn=mm;}
                    if(mn<(uint32_t)qCommitMin){
                        /* qParCore==2 — CONTACT bond: a like-handed
                         * pair needs no laid conduit. bondPar is the
                         * membership record both members carry; the
                         * midpoint's transit history can't follow a
                         * translating body, so the vacancy-aware mode
                         * lets the bond ride the members — the AFM
                         * composite stays coherent in flight instead
                         * of shearing off its static scaffold. */
                        if(!(qParCore==2&&o->bondPar&&nb->bondPar
                             &&(o->bondPar>0)==(nb->bondPar>0)))
                            continue;
                    }
                    /* CONTACT BOND-SHARE (qParCore==2) — the bond that
                     * rides the members also equilibrates them: the
                     * body's momentum reservoir re-uniformizes across
                     * the co-moving contact graph (one conduit's worth
                     * of history per tick, same currency as the conduit
                     * share), so the lockstep draw re-coheres instead of
                     * members spraying on decorrelated picks.
                     * Difference transfer — the pair loop visits each
                     * (si,ni2) once (ni2<=si skips the reverse), so a
                     * one-way o->momentum>>bs deposit was a directional
                     * conveyor draining the trailing half into the
                     * lead. mn<qCommitMin: pairs through a committed
                     * conduit already share both ways via the JUNCTION
                     * block — no double currency. Pre-tick reads like
                     * the conduit share (1 bond/tick, no cascade). */
                    if(qBondShare&&qParCore==2&&mn<(uint32_t)qCommitMin
                       &&o->bondPar&&nb->bondPar
                       &&(o->bondPar>0)==(nb->bondPar>0))
                    for(int m=0;m<QChannels/2;m++){
                        int32_t share=(int32_t)sshift64(
                            (int64_t)o->momentum[m]-nb->momentum[m],
                            qBondShare);
                        if(share){
                            grid_next[ni2].momentum[m]+=share;
                            grid_next[si].momentum[m]-=share;}
                    }
                    int dot;
                    if(qDescForce
                       &&(o->desc[0]|o->desc[1]|o->desc[2])
                       &&(nb->desc[0]|nb->desc[1]|nb->desc[2]))
                        dot=desc_contract(o->desc,o->oddFrame,
                                          nb->desc,nb->oddFrame);
                    else
                        dot=M26DOT[M26CAY[M26INV[o->oddFrame]]
                                         [nb->oddFrame]];
                    if(!dot)continue;    /* orthogonal — no force */
                    uint32_t mnm=o->mass<nb->mass?o->mass:nb->mass;
                    /* sshift64 (truncate-toward-zero) keeps
                     * updn/upup bit-symmetric for non-pow2 mnm —
                     * signed >> would round -mnm one deeper. */
                    int32_t k=(int32_t)sshift64(
                               (int64_t)mnm*dot,qSpinCouple);
                    /* hyperfine force along the bond axis, spread
                     * over the axis's 4 transport pairs: dot>0
                     * repels (parallel swells), dot<0 attracts.
                     * (d&1) flips the deposit for B at -axis; the
                     * depB=-depA pair keeps Newton-III exact. */
                    int ax=d>>1;
                    for(int i2=0;i2<4;i2++){
                        int e=AXP[ax][i2];
                        int32_t dep=k*QChannelVec[2*e][ax]
                                   *((d&1)?-1:1);
                        grid_next[si].momentum[e]-=dep;
                        grid_next[ni2].momentum[e]+=dep;
                    }
                    /* mass-defect channel: an antiparallel pair sheds
                     * capped winding from the shared conduit as a
                     * TRANSPORTING edge packet (a real gamma), down
                     * to a dot-lowered floor — under qVacFlight +
                     * qOpenBox the quantum flies losslessly to the
                     * boundary and exits through qExport[0], so the
                     * bound state loses real E_rest = emitted nu
                     * (Delta->N+gamma). Parallel pairs refuse (floor
                     * stays full). The bond ledger is the CHANNEL
                     * PAIR (d,d^1) — shed symmetric halves so the
                     * link stays balanced. Packet-register overflow
                     * inside radiate() still lands in heat (ev52) —
                     * conserved either way. */
                    if(dot<0){
                        uint32_t flr=qGroundFloor>(uint32_t)(16*(-dot))
                                  ?(uint32_t)qGroundFloor-16*(-dot):0;
                        int32_t shed=k<0?-k:k;
                        if(shed>64)shed=64;
                        for(int lane=0;lane<2;lane++){
                            int ch=d+(lane?(d&1?-1:1):0); /* d,then d^1 */
                            int32_t avail=(int32_t)grid_current[ci]
                                         .winding[ch]-(int32_t)flr;
                            int32_t s=shed>avail?avail:shed;
                            if(s>0){
                                uint32_t w=grid_current[ci].winding[ch]
                                          -(uint32_t)s;
                                grid_current[ci].winding[ch]=(uint16_t)w;
                                grid_next[ci].winding[ch]=(uint16_t)w;
                                /* rotating edge channel — isotropic,
                                 * never saturates one mode */
                                int ec=6+(int)((ci+qTick+lane*6)%12);
                                radiate(&grid_next[ci],ec,(uint32_t)s,
                                        1,(uint32_t)qTick,0,0);
                                jrn(si,ni2,86,(int32_t)s);
                            }
                        }
                    }
                }
            }else{
                /* PAIR PRODUCTION — the annihilation scar is stored
                 * energy in the ledger; a conduit whose face-channel
                 * scar exceeds threshold splits it back into an
                 * opposite-parity pair on the two odd cells it
                 * separates. The inversion of contact cancellation:
                 * energy record -> +mass/-mass, parity books balance. */
                for(int d=0;d<6;d++){
                    uint32_t scar=o->winding[d];
                    if(scar<64)continue;
                    /* a face-channel record is only a scar if
                     * contact annihilation WROTE one (scarPar's 0x40
                     * validity tag). Untagged deep winding is ordinary
                     * committed conduit — treating it as stored
                     * annihilation energy let any dense seed fountain
                     * pairs at its boundary. */
                    if(!(o->scarPar&0x40))continue;
                    int dx=(d==0)-(d==1),dy=(d==2)-(d==3),dz=(d==4)-(d==5);
                    int xa=x+dx,ya=y+dy,za=z+dz,
                        xb=x-dx,yb=y-dy,zb=z-dz;
                    QWRAP3(xa,ya,za);
                    QWRAP3(xb,yb,zb);
                    if(xa<0||xa>=QWidth||ya<0||ya>=QHeight||za<0||za>=QDepth)continue;
                    if(xb<0||xb>=QWidth||yb<0||yb>=QHeight||zb<0||zb>=QDepth)continue;
                    int ia=(za*QHeight+ya)*QWidth+xa,
                        ib=(zb*QHeight+yb)*QWidth+xb;
                    NodeState *na=&grid_current[ia],
                              *nbb=&grid_current[ib];
                    if(na->mass||nbb->mass)continue;   /* occupied —
                     * production needs empty sites on both sides */
                    if(na->mass||nbb->mass)continue;   /* occupied —
                     * production needs empty sites on both sides */
                    uint32_t half=scar>>1;
                    uint32_t sa=half,sb=scar-half;
                    /* AXIAL SPIN — the scar's direction is the pair's
                     * shared quantization axis. FCC edges are face
                     * diagonals: each axis is CONTAINED in four of the
                     * six edge pairs (|cos|=1/sqrt2), the other two
                     * are transverse. Mint the skeleton mirrored on
                     * all four containing pairs — the product's own
                     * record then IS an acceptance cone: probes on a
                     * 45-degree edge read the spin, 90-degree probes
                     * read nothing. Angle-dependence from geometry
                     * and the cell's circulation, not an authored
                     * cos^2. bondDist = provenance reach: the bond
                     * that bore the pair spans two sites. Skeleton
                     * is deducted from the mass share — the scar's
                     * budget seals. */
                    uint32_t qa=sa>>4,qb=sb>>4,ska=0,skb=0;
                    for(int i2=0;i2<4;i2++){
                        int e=AXP[d>>1][i2];
                        /* accumulate, not overwrite: a massless odd
                         * cell can still hold winding (skeleton
                         * survives mass drain) — clobbering it was an
                         * unbooked loss of the pre-existing record */
                        uint32_t w0=na->winding[2*e]+qa,
                                 w1=na->winding[2*e+1]+(qa>>1);
                        if(w0>65535){uint32_t h2=grid_next[ia].heat
                                        +(w0-65535);
                            grid_next[ia].heat=(uint16_t)
                                (h2>65535?65535:h2);w0=65535;}
                        if(w1>65535){uint32_t h2=grid_next[ia].heat
                                        +(w1-65535);
                            grid_next[ia].heat=(uint16_t)
                                (h2>65535?65535:h2);w1=65535;}
                        na->winding[2*e]=(uint16_t)w0;
                        na->winding[2*e+1]=(uint16_t)w1;
                        w0=nbb->winding[2*e]+(qb>>1);
                        w1=nbb->winding[2*e+1]+qb;
                        if(w0>65535){uint32_t h2=grid_next[ib].heat
                                        +(w0-65535);
                            grid_next[ib].heat=(uint16_t)
                                (h2>65535?65535:h2);w0=65535;}
                        if(w1>65535){uint32_t h2=grid_next[ib].heat
                                        +(w1-65535);
                            grid_next[ib].heat=(uint16_t)
                                (h2>65535?65535:h2);w1=65535;}
                        nbb->winding[2*e]=(uint16_t)w0;
                        nbb->winding[2*e+1]=(uint16_t)w1;
                        ska+=qa+(qa>>1); skb+=qb+(qb>>1);
                        na->bondDist[e]=2;nbb->bondDist[e]=2;
                    }
                    for(int e=3;e<9;e++){
                        grid_next[ia].winding[2*e]=na->winding[2*e];
                        grid_next[ia].winding[2*e+1]=na->winding[2*e+1];
                        grid_next[ib].winding[2*e]=nbb->winding[2*e];
                        grid_next[ib].winding[2*e+1]=nbb->winding[2*e+1];
                        grid_next[ia].bondDist[e]=na->bondDist[e];
                        grid_next[ib].bondDist[e]=nbb->bondDist[e];
                    }
                    na->mass=(uint16_t)(sa>ska?sa-ska:1);
                    nbb->mass=(uint16_t)(sb>skb?sb-skb:1);
                    grid_next[ia].mass=na->mass;
                    grid_next[ib].mass=nbb->mass;
                    /* replay the scar's parity record — charge bit d
                     * holds the +d-side cell's sign; the −d side gets
                     * the mirror. Chirality is conserved information:
                     * annihilation recorded it, production replays it */
                    int8_t pa=(o->scarPar&(1<<d))?127:-127;
                    na->bondPar=pa;  grid_next[ia].bondPar=pa;
                    nbb->bondPar=-pa;grid_next[ib].bondPar=-pa;
                    /* spend the parity record with the energy: bit d
                     * is replayed exactly once. When no direction
                     * record remains the validity tag drops too, so a
                     * conduit that later regrows ordinary winding is
                     * not mistaken for a live scar site. */
                    uint8_t sp2=o->scarPar&~(1<<d);
                    if(!(sp2&0x3f))sp2&=~0x40;
                    o->scarPar=sp2;
                    grid_next[si].scarPar=sp2;
                    /* newborn tag — the contact law yields one tick so
                     * the escape kick lands before re-annihilation can
                     * fire; without it the pair loops scar<->pair
                     * forever, indistinguishable from frozen mass */
                    na->bondTick=(uint32_t)qTick;grid_next[ia].bondTick=(uint32_t)qTick;
                    nbb->bondTick=(uint32_t)qTick;grid_next[ib].bondTick=(uint32_t)qTick;
                    /* escape kick — born touching the scar, the pair
                     * would instantly re-annihilate; momentum away
                     * from each other lets them clear the conduit
                     * before contact law fires again */
                    int pr=d>>1, sgn=(d&1)?-1:1;
                    int32_t kick=(int32_t)(half>32767?32767:half);
                    na->momentum[pr]+=sgn*kick;
                    nbb->momentum[pr]-=sgn*kick;
                    grid_next[ia].momentum[pr]=na->momentum[pr];
                    grid_next[ib].momentum[pr]=nbb->momentum[pr];
                    o->winding[d]=0;
                    grid_next[si].winding[d]=0;
                    jrn(si,ia,64,(int32_t)half);
                    jrn(si,ib,64,-(int32_t)(scar-half));
                }
            }
            if(!IS_EVEN(x,y,z)){
                int hasW=0;
                {for(int c=6;c<18;c++)if(o->winding[c]){hasW=1;break;}}
                if(o->mass<4&&!hasW)continue;   /* relay fires on mass OR
                 * winding — drained cells still forward their skeleton */
                /* LEDGER CLEARING — mass never rides free flight. The
                 * odd cell clears a transaction THROUGH the shared even
                 * conduit onto the next odd site. Direction = dominant
                 * momentum pair: the hop follows p, so a "thrown" pattern
                 * walks where its momentum says. */

                /* FLUX-DRAG (read side) — the stream itself drags
                 * matter by ABSORPTION: the body eats `share` packets
                 * off the dominant member of each pair (1dp/packet,
                 * same accounting as confirm kicks), and the packets'
                 * nu returns to body heat via ev52 — a standing packet
                 * can no longer mint momentum every tick it sits. */
                for(int d=0;d<6;d++){
                    int ex=x+(d==0)-(d==1),ey=y+(d==2)-(d==3),ez=z+(d==4)-(d==5);
                    QWRAP3(ex,ey,ez);
                    if(ex<0||ex>=QWidth||ey<0||ey>=QHeight||ez<0||ez>=QDepth)continue;
                    int ei=(ez*QHeight+ey)*QWidth+ex;
                    /* conduit = the shared EVEN face cell between two
                     * odd sites — the exchange record they clear
                     * through */
                    if(!IS_EVEN(ex,ey,ez))continue;
                    const NodeState *en=&grid_current[ei];
                    for(int e=0;e<QChannels/2;e++){
                        int32_t imb=(int32_t)en->packet[2*e]-(int32_t)en->packet[2*e+1];
                        int32_t share=imb>>1;
                        int32_t cur=grid_next[si].momentum[e],
                                ac=cur<0?-cur:cur;
                        if(!share||ac>=(1<<16))continue;
                        int dom=imb>0?2*e:2*e+1;
                        int n=share<0?-share:share,
                            avail=grid_next[ei].packet[dom];
                        if(n>avail)n=avail;
                        if(!n)continue;
                        grid_next[ei].packet[dom]=(uint8_t)(avail-n);
                        /* live-nu booking: the staged pool may have been
                         * repriced by this tick's arrivals/merges — each
                         * removed quantum is worth packetNu as it stands
                         * NOW (grid_next), not the pre-tick snapshot.
                         * Booking the stale nu under-credits the heat
                         * return and bleeds n·(nu_next-nu_cur) per event. */
                        uint32_t lnu=grid_next[ei].packetNu[dom];
                        qEvents[52]+=(uint64_t)n*lnu;
                        uint32_t h=(uint32_t)grid_next[si].heat+
                                   (uint32_t)n*lnu;
                        grid_next[si].heat=(uint16_t)(h>65535?65535:h);
                        grid_next[si].momentum[e]+=share<0?-n:n;
#ifdef M26_AUDIT
                        qAuditD[20]+=(int64_t)n*(int64_t)grid_next[ei].packetNu[dom]
                                    -(int64_t)n*(int64_t)grid_current[ei].packetNu[dom];
                        if(h>65535)qAuditD[21]+=(int64_t)h-65535;
                        qAuditD[22]+=n;
#endif
                    }
                    /* BOND-SHARE (qBondShare) — the momentum a body
                     * holds should act on the WHOLE bound structure,
                     * not the surface cell the field touched. The bond
                     * conduit itself carries the impulse: through a
                     * committed face conduit the partner odd cell sits
                     * 2 lattice steps along the face vector — the share
                     * p>>qBondShare of every momentum component moves
                     * cell->cell (conduit-mediated p>>8 can't carry
                     * single quanta; the bond is the rigid link).
                     * Conserved: donor debited, partner credited.
                     * 0 = off (strictly per-cell momentum, baseline). */
                    if(qBondShare||qChargeKick||qChargeFlow||qMagKick
                       ||qMagRange||qMagInd||qVacPol||qPolProp
                       ||qWallPress||qFieldReact||qPackPress
                       ||qWavePress){
                        uint32_t mn=0;
                        for(int e2=0;e2<QChannels/2;e2++){
                            uint32_t mm=en->winding[2*e2]<en->winding[2*e2+1]
                                      ?en->winding[2*e2]:en->winding[2*e2+1];
                            if(mm>mn)mn=mm;}
                        if(mn>=qCommitMin||qVacWave){
                            /* qVacWave: the conduit block opens to
                             * uncommitted vacuum — the carrier poles
                             * the bare medium (qVacPol write side),
                             * qWavePress reads vacuum flux on free-
                             * space plates, qMagInd EMF fires on
                             * vacuum waves. All inner blocks stay
                             * dial-gated; only the conduit-membership
                             * test is bypassed. ex/ey/ez/ei are the
                             * OUTER QWRAP3'd conduit coords — don't
                             * re-declare them here (an inner clip
                             * shadow would silently un-wrap the seam) */
                            int fired=0,mfired=0;
                            /* VACUUM POLARIZATION, write side (qVacPol)
                             * — the carrier poles the medium: this cell's
                             * CHANGING flux (Δ = flux-fluxP; DC reads Δ=0,
                             * so a steady current holds a steady poling
                             * without re-driving it) writes its delta
                             * into the committed conduit's own flux[].
                             * The field register lives on bare structure
                             * — no charge or mass required on the even
                             * cell itself. ev25 = |Δ| delivered. */
                            if(qVacPol)
                                for(int a3=0;a3<3;a3++){
                                    int32_t dpo=o->flux[a3]-o->fluxP[a3];
                                    /* qVacPol<0 = DIAMAGNETIC write (the
                                     * Lenz sign): the medium's polarization
                                     * opposes the change that wrote it —
                                     * a live wire poles its sheath ANTI,
                                     * which pushes carriers inward instead
                                     * of pulling them to the walls. */
                                    if(qVacPol<0)dpo=-dpo;
                                    if(dpo){
                                        int32_t f=grid_next[ei].flux[a3]+dpo;
                                        grid_next[ei].flux[a3]=(int16_t)
                                            (f>32767?32767:f<-32768?-32768:f);
                                        qEvents[25]+=(uint64_t)
                                            (dpo<0?-dpo:dpo);
                                    }
                                }
                            /* PROPORTIONAL POLING (qPolProp) — relax
                             * toward ± the carrier's PRESENT flux:
                             * field follows live current, not Δ-
                             * history. ev25 counts the relaxation
                             * writes too (same channel, same units). */
                            if(qPolProp)
                                for(int a3=0;a3<3;a3++){
                                    int32_t tg=o->flux[a3];
                                    if(qPolProp<0)tg=-tg;
                                    int32_t ps=qPolProp<0?-qPolProp:qPolProp;
                                    int32_t dp2=(tg-grid_next[ei].flux[a3])>>ps;
                                    if(dp2){
                                        int32_t f=grid_next[ei].flux[a3]+dp2;
                                        grid_next[ei].flux[a3]=(int16_t)
                                            (f>32767?32767:f<-32768?-32768:f);
                                        qEvents[25]+=(uint64_t)
                                            (dp2<0?-dp2:dp2);
                                    }
                                }
                            /* JUNCTION — a committed conduit couples
                             * EVERY massive odd cell touching it, not
                             * only the partner 2-along-face. Straight
                             * wires see the same single partner (the
                             * other odd neighbors are empty); a cell
                             * that hops diagonal-adjacent to committed
                             * structure STAYS LINKED — the circuit
                             * heals instead of dying at the first
                             * dislocation. Pushes still land on the
                             * entry face d's axis (the wire pushes at
                             * its endpoint). */
                            for(int pf=0;pf<6;pf++){
                                int px=ex+((pf==0)-(pf==1)),
                                    py=ey+((pf==2)-(pf==3)),
                                    pz=ez+((pf==4)-(pf==5));
                                QWRAP3(px,py,pz);
                                if(px<0||px>=QWidth||py<0||py>=QHeight||pz<0||pz>=QDepth)continue;
                                int pi=(pz*QHeight+py)*QWidth+px;
                                if(pi==si)continue;
                                if(grid_current[pi].mass){
                                    if(qBondShare)
                                    for(int m=0;m<QChannels/2;m++){
                                        /* read the PRE-TICK reservoir:
                                         * sourcing from grid_next lets a
                                         * deposit cascade A->B->C inside
                                         * one pass when scan order aligns
                                         * with share direction — instant
                                         * transmission, no internal sound
                                         * speed. grid_current makes the
                                         * wave travel 1 bond/tick. */
                                        int32_t share=o->momentum[m]>>qBondShare;
                                        if(share){
                                            grid_next[pi].momentum[m]+=share;
                                            grid_next[si].momentum[m]-=share;}
                                    }
                                    /* CHARGE-KICK (qChargeKick) — the
                                     * conducted Coulomb law: two charged
                                     * bodies sharing a committed conduit
                                     * push along the bond axis, signed by
                                     * the charge product (like repels,
                                     * unlike attracts). Each cell applies
                                     * its OWN push — the partner fires the
                                     * same law on its own scan, so the
                                     * Newton pair needs no remote write.
                                     * k=min|q|>>shift spread across the
                                     * axis's 4 transport pairs — the push
                                     * arrives only through FCC-valid
                                     * channels. AUTHORED work like
                                     * qTension: ev58 counts the impulse. */
                                    if(qChargeKick){
                                        int32_t qa=o->charge,
                                                qb=grid_current[pi].charge;
                                        if(qa&&qb){
                                            int32_t am=qa<0?-qa:qa,
                                                    bm=qb<0?-qb:qb,
                                                    m2=am<bm?am:bm,
                                                    k=m2>>qChargeKick;
                                            if(k){
                                                int sgn=((qa>0)==(qb>0))
                                                        ?((d&1)?1:-1)
                                                        :((d&1)?-1:1);
                                                /* per-pair sign: the
                                                 * pair's +channel must
                                                 * carry the face-axis
                                                 * component (y/z axes
                                                 * have a flipped member
                                                 * — uniform sgn writes
                                                 * a scrambled impulse) */
                                                for(int i2=0;i2<4;i2++){
                                                    int e=AXP[d>>1][i2];
                                                    grid_next[si].momentum[e]+=
                                                        sgn*k*QChannelVec[2*e][d>>1];
                                                }
                                                FIELD_REACT(k,sgn,d>>1)
                                                qEvents[58]+=4*(uint64_t)k;
                                                fired=1;
                                            }
                                        }
                                    }
                                    /* CHARGE FLOW (qChargeFlow) —
                                     * conduction through the same
                                     * conduit: the higher-potential
                                     * side pushes k=(qa-qb)>>shift of
                                     * its signed charge record to the
                                     * partner. The partner's own scan
                                     * computes dq<0 and stays silent —
                                     * one writer-pair per link per
                                     * tick, reads grid_current so the
                                     * wave moves 1 link/tick. Clamped
                                     * to dq/2: no overshoot, no ring.
                                     * ev59 = charge in transit — the
                                     * ammeter. Conserved exactly:
                                     * donor debited, partner credited. */
                                    if(qChargeFlow){
                                        int32_t dq=o->charge
                                                 -grid_current[pi].charge;
                                        if(dq>0){
                                            int32_t k=dq>>qChargeFlow;
                                            if(k>(dq>>1))k=dq>>1;
                                            /* DIODE (qDiode): a
                                             * polarized conduit
                                             * (bondPar!=0) passes only
                                             * its signed direction.
                                             * si->pi is +axis iff the
                                             * scan face d is even. */
                                            if(qDiode&&en->bondPar){
                                                int pass=en->bondPar>0?0:1;
                                                if((d&1)!=pass)k=0;
                                            }
                                            if(k){
                                                /* accumulate — a cell
                                                 * sending on several
                                                 * faces must stack its
                                                 * debits on grid_next */
                                                int32_t a=grid_next[si].charge-k,
                                                        b=grid_next[pi].charge+k;
                                                grid_next[si].charge=(int16_t)
                                                    (a<-32768?-32768:a>32767?32767:a);
                                                grid_next[pi].charge=(int16_t)
                                                    (b<-32768?-32768:b>32767?32767:b);
                                                qEvents[60]+=(uint64_t)k;
                                                /* CURRENT RECORD —
                                                 * the transfer is a
                                                 * current element on
                                                 * both endpoints:
                                                 * flux[axis] gets the
                                                 * signed throughput
                                                 * the mag kick reads */
                                                {int ax2=d>>1,
                                                      s2=(d&1)?-1:1;
                                                 int32_t f=grid_next[si].flux[ax2]+s2*k;
                                                 grid_next[si].flux[ax2]=(int16_t)
                                                     (f>32767?32767:f<-32768?-32768:f);
                                                 f=grid_next[pi].flux[ax2]+s2*k;
                                                 grid_next[pi].flux[ax2]=(int16_t)
                                                     (f>32767?32767:f<-32768?-32768:f);}
                                                /* qMaxwell current:
                                                 * charge flowed si->ei
                                                 * (face d) then ei->pi
                                                 * (face pf) — deposit
                                                 * Q_SCALE*k on each
                                                 * traversed edge so
                                                 * divE-q stays exact */
                                                if(qMaxwell&0x10){
                                                    add_edge_J(x,y,z,d>>1,
                                                        (d&1)?-1:1,
                                                        k*MQ_SCALE);
                                                    add_edge_J(ex,ey,ez,
                                                        pf>>1,(pf&1)?-1:1,
                                                        k*MQ_SCALE);}
                                                if(qChargeHeat){
                                                    uint32_t h=(uint32_t)grid_next[pi].heat
                                                              +(uint32_t)(k>>qChargeHeat);
                                                    grid_next[pi].heat=
                                                        (uint16_t)(h>65535?65535:h);
                                                }
                                            }
                                        }
                                    }
                                    /* MAGNETIC KICK (qMagKick) — the
                                     * Ampère force: the two cells'
                                     * flux vectors dot — parallel
                                     * currents attract, antiparallel
                                     * repel. Push along the link
                                     * axis, own-cell write only,
                                     * partner fires the same law.
                                     * ev21 = delivered impulse. */
                                    if(qMagKick){
                                        int64_t dot=0;
                                        for(int a2=0;a2<3;a2++)
                                            dot+=(int64_t)o->flux[a2]
                                                *grid_current[pi].flux[a2];
                                        if(dot){
                                            int64_t km=dot>0?dot:-dot;
                                            km>>=qMagKick;
                                            if(km>0){
                                                int sgn=(dot>0)
                                                        ?((d&1)?-1:1)
                                                        :((d&1)?1:-1);
                                                for(int i2=0;i2<4;i2++){
                                                    int e=AXP[d>>1][i2];
                                                    grid_next[si].momentum[e]+=
                                                        sgn*(int32_t)km*QChannelVec[2*e][d>>1];
                                                }
                                                FIELD_REACT(km,sgn,d>>1)
                                                qEvents[21]+=4*(uint64_t)km;
                                                mfired=1;
                                            }
                                        }
                                    }
                                    /* INDUCTION (qMagInd) — Faraday in
                                     * conducted form: only the partner's
                                     * CHANGING flux couples. For each axis
                                     * a3, Δp = flux[a3]-fluxP[a3]; DC
                                     * current gives Δ=0 (no EMF — the
                                     * steady-state discriminator). The EMF
                                     * acts along the PARTNER'S current axis
                                     * (parallel wires share the current
                                     * direction): Lenz-signed, a growing
                                     * +flux pushes k of this cell's charge
                                     * to its odd neighbor on the −axis
                                     * side (committed conduit required —
                                     * the EMF still needs a wire).
                                     * Conserving: self debited, neighbor
                                     * credited. ev24 = induced charge. */
                                    if(qMagInd){
                                        for(int a3=0;a3<3;a3++){
                                            int32_t dpf=grid_current[pi].flux[a3]
                                                       -grid_current[pi].fluxP[a3];
                                            if(!dpf)continue;
                                            int dir=dpf>0?-1:1;
                                            int df=2*a3+(dir>0?0:1);
                                            int gx=x+((df==0)-(df==1)),
                                                gy=y+((df==2)-(df==3)),
                                                gz=z+((df==4)-(df==5));
                                            int nx2=x+2*((df==0)-(df==1)),
                                                ny2=y+2*((df==2)-(df==3)),
                                                nz2=z+2*((df==4)-(df==5));
                                            QWRAP3(gx,gy,gz);
                                            QWRAP3(nx2,ny2,nz2);
                                            if(gx<0||gx>=QWidth||gy<0||gy>=QHeight
                                               ||gz<0||gz>=QDepth
                                               ||nx2<0||nx2>=QWidth||ny2<0||ny2>=QHeight
                                               ||nz2<0||nz2>=QDepth)continue;
                                            const NodeState *en3=
                                                &grid_current[(gz*QHeight+gy)*QWidth+gx];
                                            uint32_t mn3=0;
                                            for(int e2=0;e2<QChannels/2;e2++){
                                                uint32_t mm=en3->winding[2*e2]<en3->winding[2*e2+1]
                                                          ?en3->winding[2*e2]:en3->winding[2*e2+1];
                                                if(mm>mn3)mn3=mm;}
                                            int qi=(nz2*QHeight+ny2)*QWidth+nx2;
                                            int32_t k=(dpf<0?-dpf:dpf)>>qMagInd;
                                            if(mn3>=qCommitMin
                                               &&grid_current[qi].mass
                                               &&k>0&&o->charge){
                                                int32_t a=grid_next[si].charge-k,
                                                        b=grid_next[qi].charge+k;
                                                grid_next[si].charge=(int16_t)
                                                    (a<-32768?-32768:a>32767?32767:a);
                                                grid_next[qi].charge=(int16_t)
                                                    (b<-32768?-32768:b>32767?32767:b);
                                                /* qMaxwell: k crosses
                                                 * the 2-edge path
                                                 * si->conduit->qi */
                                                if(qMaxwell&0x10){
                                                    add_edge_J(x,y,z,a3,
                                                        dir,k*MQ_SCALE);
                                                    add_edge_J(x+dir*(a3==0),
                                                        y+dir*(a3==1),
                                                        z+dir*(a3==2),
                                                        a3,dir,k*MQ_SCALE);}
                                                /* the induced transfer is
                                                 * itself a current element */
                                                {int32_t f=grid_next[si].flux[a3]+dir*k;
                                                 grid_next[si].flux[a3]=(int16_t)
                                                     (f>32767?32767:f<-32768?-32768:f);
                                                 f=grid_next[qi].flux[a3]+dir*k;
                                                 grid_next[qi].flux[a3]=(int16_t)
                                                     (f>32767?32767:f<-32768?-32768:f);
                                                 /* FUNDING (qIndLoad): the
                                                  * primary pays — its flux
                                                  * is debited by the same
                                                  * signed amount, the
                                                  * reflected-impedance term
                                                  * a real transformer shows */
                                                 if(qIndLoad){
                                                     f=grid_next[pi].flux[a3]+dir*k;
                                                     grid_next[pi].flux[a3]=(int16_t)
                                                         (f>32767?32767:f<-32768?-32768:f);}
                                                 }
                                                qEvents[24]+=(uint64_t)k;
                                            }
                                        }
                                    }
                                }
                            }
                            /* FIELD FORCE (conduit as terminus) —
                             * same qMagKick Ampère law, but one of
                             * the two current elements is the MEDIUM:
                             * the conduit's own poling dots this
                             * cell's flux — aligned -> pulled toward
                             * the polarized structure, anti-aligned
                             * -> pushed off it. Works on an EMPTY
                             * conduit: the field is lattice-resident,
                             * so a persistent poling keeps pushing
                             * after the matter that wrote it is gone.
                             * ev26 = delivered impulse. (Newton's 3rd
                             * onto the medium — counter-impulse into
                             * en.fluxV — deferred to the radiation-
                             * reaction layer.) */
                            if(qMagKick&&(en->flux[0]||en->flux[1]||en->flux[2])){
                                int64_t dot=0;
                                for(int a2=0;a2<3;a2++)
                                    dot+=(int64_t)o->flux[a2]*en->flux[a2];
                                if(dot){
                                    int64_t km=dot>0?dot:-dot;
                                    km>>=qMagKick;
                                    if(km>0){
                                        int sgn=(dot>0)
                                                ?((d&1)?-1:1)
                                                :((d&1)?1:-1);
                                        for(int i2=0;i2<4;i2++){
                                            int e=AXP[d>>1][i2];
                                            grid_next[si].momentum[e]+=
                                                sgn*(int32_t)km*QChannelVec[2*e][d>>1];
                                        }
                                        FIELD_REACT(km,sgn,d>>1)
                                        qEvents[26]+=4*(uint64_t)km;
                                    }
                                }
                            }
                            /* REACTION PRESS (qFieldReact read side) —
                             * the strained medium presses on matter:
                             * the conduit's stored fluxV transfers
                             * fluxV[a]>>shift per visitor-tick into
                             * this cell's axis momentum (debited 4x —
                             * the field spends exactly what it stored;
                             * ordering across a shared conduit is
                             * arbitrary but conserving). ev27. */
                            if(qFieldReact)
                                for(int a3=0;a3<3;a3++){
                                    int32_t v=grid_next[ei].fluxV[a3];
                                    int32_t vv=v>0?v:-v;
                                    int32_t t=vv>>qFieldReact;
                                    int32_t mt=vv>>2;   /* debit cap: 4t<=|v|
                                     * — an uncapped shift<2 would drain
                                     * MORE than the reservoir holds each
                                     * tick (4t>|v|), flipping the sign and
                                     * minting momentum in a limit cycle */
                                    if(t>mt)t=mt;
                                    if(t){ if(v<0)t=-t;
                                        for(int i2=0;i2<4;i2++){
                                            int e=AXP[a3][i2];
                                            grid_next[si].momentum[e]+=
                                                t*QChannelVec[2*e][a3];
                                        }
                                        grid_next[ei].fluxV[a3]=(int16_t)(v-4*t);
                                        qEvents[27]+=4*(t<0?-t:t);
                                    }
                                }
                            /* WAVE PRESSURE (qWavePress) — radiation
                             * press on the boundary: the conduit's
                             * strain energy |fluxV|^2 pushes this odd
                             * cell along -v_d (AWAY from the medium),
                             * even in field sign so oscillating strain
                             * rectifies to a net push. Per-axis
                             * t_a = v_a^2>>shift with the same 4t<=|v|
                             * debit guard — the conduit pays 4t of
                             * signed strain per axis, so the press
                             * weakens as the reservoir drains. ev83. */
                            /* under qVacWave every odd cell touches
                             * live conduits — without a mass gate the
                             * press rains deposits on massless vacuum
                             * cells AND lets them drain the conduit
                             * reservoir 4t/contact in iteration
                             * order, biasing plate readouts. Legacy
                             * path unchanged (committed-only medium). */
                            if(qWavePress&&(!qVacWave||o->mass)){
                                /* strain stiffness c^2 = 2^-vs — the
                                 * SAME vs Phase 1d evolves the wave
                                 * with (qVacPol -> qPolProp -> 6).
                                 * Without it the strain term is
                                 * over-weighted 2^vs (8x at vs=3)
                                 * and the 4x debit nearly empties
                                 * the conduit touching the probe. */
                                int vsp=qVacPol<0?-qVacPol:qVacPol;
                                if(!vsp){vsp=qPolProp<0?-qPolProp:qPolProp;}
                                if(!vsp)vsp=6;
                                if(qVacWave&&vsp<3)vsp=3; /* same 3D
                                 * CFL floor as Phase 1d — strain and
                                 * wave must quote the same c^2 */
                                int64_t tt=0;int32_t dbt[3],dbf[3];
                                for(int a3=0;a3<3;a3++){
                                    int32_t v=grid_next[ei].fluxV[a3];
                                    int32_t vv=v>0?v:-v;
                                    int64_t ta=((int64_t)v*v)
                                              >>qWavePress;
                                    int64_t mt=vv>>2;
                                    if(ta>mt)ta=mt;
                                    dbt[a3]=(int32_t)ta;tt+=ta;
                                    /* SPATIAL-STRAIN half — the field
                                     * gradient across the contact,
                                     * c^2*(flux_ei - flux_si)^2. At a
                                     * Dirichlet wall (probe flux ~0)
                                     * this is c^2*conduit flux^2 —
                                     * the half of the Maxwell stress
                                     * where mode counting lives
                                     * (fluxV^2 is L-blind by
                                     * equipartition). Debited from
                                     * flux itself; cap on |fv|>>2 so
                                     * a loaded probe (flux_si!=0)
                                     * can't sign-flip the conduit's
                                     * reservoir. */
                                    int32_t fv=grid_next[ei].flux[a3];
                                    int32_t g=fv
                                             -grid_next[si].flux[a3];
                                    int64_t ta2=((int64_t)g*g)
                                               >>(qWavePress+vsp);
                                    int64_t mt2=(fv<0?-fv:fv)>>2;
                                    if(ta2>mt2)ta2=mt2;
                                    dbf[a3]=(int32_t)ta2;tt+=ta2;}
                                if(tt>0){
                                    int sgn=(d&1)?1:-1;
                                    for(int i2=0;i2<4;i2++){
                                        int e=AXP[d>>1][i2];
                                        grid_next[si].momentum[e]+=
                                            sgn*(int32_t)tt
                                               *QChannelVec[2*e][d>>1];
                                    }
                                    for(int a3=0;a3<3;a3++){
                                        int32_t v=
                                            grid_next[ei].fluxV[a3];
                                        grid_next[ei].fluxV[a3]=
                                            (int16_t)
                                            (v-(v>0?1:-1)*4*dbt[a3]);
                                        int32_t fv=
                                            grid_next[ei].flux[a3];
                                        grid_next[ei].flux[a3]=
                                            (int16_t)
                                            (fv-(fv>0?1:-1)*4*dbf[a3]);}
                                    qEvents[83]+=4*(uint64_t)tt;
                                }
                            }
                            /* WALL-PRESSURE NOTE: incident face momentum
                             * is NOT written to fluxV here — a free
                             * strain record would be spendable by the
                             * react press = minting. fluxV is a paid-
                             * only register; the real pressure channel
                             * is denial-absorption at the stall gate
                             * (momentum with no kinematic outlet moves
                             * carrier->conduit 1:1). */
                            /* FIELD->CARRIER (the conduit as source) —
                             * same qMagInd law, but the CHANGING flux
                             * being read is the conduit's own: the
                             * polarized structure (qVacPol writes, or a
                             * ghost field) drives the Lenz EMF on every
                             * massive odd cell touching it. Works on an
                             * EMPTY conduit — the wave arriving down a
                             * bare polarized line induces current in the
                             * detector. Under qIndLoad the conduit field
                             * pays (its flux debited) — detector loading
                             * attenuates the wave. */
                            if(qMagInd)
                                for(int a3=0;a3<3;a3++){
                                    int32_t dfe=en->flux[a3]-en->fluxP[a3];
                                    if(!dfe)continue;
                                    int dir=dfe>0?-1:1;
                                    int df=2*a3+(dir>0?0:1);
                                    int gx=x+((df==0)-(df==1)),
                                        gy=y+((df==2)-(df==3)),
                                        gz=z+((df==4)-(df==5));
                                    int nx2=x+2*((df==0)-(df==1)),
                                        ny2=y+2*((df==2)-(df==3)),
                                        nz2=z+2*((df==4)-(df==5));
                                    QWRAP3(gx,gy,gz);
                                    QWRAP3(nx2,ny2,nz2);
                                    if(gx<0||gx>=QWidth||gy<0||gy>=QHeight
                                       ||gz<0||gz>=QDepth
                                       ||nx2<0||nx2>=QWidth||ny2<0||ny2>=QHeight
                                       ||nz2<0||nz2>=QDepth)continue;
                                    const NodeState *en3=
                                        &grid_current[(gz*QHeight+gy)*QWidth+gx];
                                    uint32_t mn3=0;
                                    for(int e2=0;e2<QChannels/2;e2++){
                                        uint32_t mm=en3->winding[2*e2]<en3->winding[2*e2+1]
                                                  ?en3->winding[2*e2]:en3->winding[2*e2+1];
                                        if(mm>mn3)mn3=mm;}
                                    int qi=(nz2*QHeight+ny2)*QWidth+nx2;
                                    int32_t k=(dfe<0?-dfe:dfe)>>qMagInd;
                                    if(mn3>=qCommitMin
                                       &&grid_current[qi].mass
                                       &&k>0&&o->charge){
                                        int32_t a=grid_next[si].charge-k,
                                                b=grid_next[qi].charge+k;
                                        grid_next[si].charge=(int16_t)
                                            (a<-32768?-32768:a>32767?32767:a);
                                        grid_next[qi].charge=(int16_t)
                                            (b<-32768?-32768:b>32767?32767:b);
                                        if(qMaxwell&0x10){
                                            add_edge_J(x,y,z,a3,
                                                dir,k*MQ_SCALE);
                                            add_edge_J(x+dir*(a3==0),
                                                y+dir*(a3==1),
                                                z+dir*(a3==2),
                                                a3,dir,k*MQ_SCALE);}
                                        {int32_t f=grid_next[si].flux[a3]+dir*k;
                                         grid_next[si].flux[a3]=(int16_t)
                                             (f>32767?32767:f<-32768?-32768:f);
                                         f=grid_next[qi].flux[a3]+dir*k;
                                         grid_next[qi].flux[a3]=(int16_t)
                                             (f>32767?32767:f<-32768?-32768:f);
                                         if(qIndLoad){
                                             f=grid_next[ei].flux[a3]+dir*k;
                                             grid_next[ei].flux[a3]=(int16_t)
                                                 (f>32767?32767:f<-32768?-32768:f);}
                                        }
                                        qEvents[24]+=(uint64_t)k;
                                    }
                                }
                            /* CHAIN MODE (qChargeRange) — the force
                             * walks the wire: BFS over committed even
                             * cells (edge-adjacent, committed pair) from
                             * this conduit to the first odd terminus
                             * holding charge AND mass. Push still lands
                             * on the entry face's axis — the wire pushes
                             * at its endpoint, not through space. */
                            if(qChargeKick&&qChargeRange&&!fired){
                                int32_t qa=o->charge;
                                if(qa){
                                    int qv[512];uint8_t dep[512];int nv=0;
                                    int32_t qb=0;int found=0;
                                    qv[nv]=ei;dep[nv]=0;nv++;
                                    for(int head=0;head<nv&&!found;head++){
                                        int ci=qv[head],dd=dep[head];
                                        if(dd>=qChargeRange)continue;
                                        int cx2=ci%QWidth,
                                            cy2=(ci/QWidth)%QHeight,
                                            cz2=ci/(QWidth*QHeight);
                                        for(int f=0;f<6&&!found;f++){
                                            int fx=cx2+((f==0)-(f==1)),
                                                fy=cy2+((f==2)-(f==3)),
                                                fz=cz2+((f==4)-(f==5));
                                            QWRAP3(fx,fy,fz);
                                            if(fx<0||fx>=QWidth||fy<0||fy>=QHeight||fz<0||fz>=QDepth)continue;
                                            int fi=(fz*QHeight+fy)*QWidth+fx;
                                            if(fi==si)continue;
                                            const NodeState *fo=&grid_current[fi];
                                            if(fo->mass&&fo->charge){qb=fo->charge;found=1;}
                                        }
                                        if(found)break;
                                        for(int c=6;c<18;c++){
                                            const int8_t *v=QChannelVec[c];
                                            int hx=cx2+v[0],hy=cy2+v[1],hz=cz2+v[2];
                                            QWRAP3(hx,hy,hz);
                                            if(hx<0||hx>=QWidth||hy<0||hy>=QHeight||hz<0||hz>=QDepth)continue;
                                            int hi=(hz*QHeight+hy)*QWidth+hx;
                                            const NodeState *hn=&grid_current[hi];
                                            uint32_t mnn=0;
                                            for(int e3=0;e3<QChannels/2;e3++){
                                                uint32_t mm2=hn->winding[2*e3]<hn->winding[2*e3+1]
                                                            ?hn->winding[2*e3]:hn->winding[2*e3+1];
                                                if(mm2>mnn)mnn=mm2;}
                                            if(mnn<qCommitMin)continue;
                                            int dup=0;
                                            for(int u=0;u<nv;u++)if(qv[u]==hi){dup=1;break;}
                                            if(dup||nv>=512)continue;
                                            qv[nv]=hi;dep[nv]=dd+1;nv++;
                                        }
                                    }
                                    if(found){
                                        int32_t am=qa<0?-qa:qa,
                                                bm=qb<0?-qb:qb,
                                                m2=am<bm?am:bm,
                                                k=m2>>qChargeKick;
                                        if(k){
                                            int sgn=((qa>0)==(qb>0))
                                                    ?((d&1)?1:-1)
                                                    :((d&1)?-1:1);
                                            for(int i2=0;i2<4;i2++){
                                                int e=AXP[d>>1][i2];
                                                grid_next[si].momentum[e]+=
                                                    sgn*k*QChannelVec[2*e][d>>1];
                                            }
                                            qEvents[58]+=4*(uint64_t)k;
                                        }
                                    }
                                }
                            }
                            /* RANGED MAGNETISM (qMagRange) — the Ampère
                             * force walks the wire: same committed-even BFS
                             * as the charge chain, but the terminus is a
                             * current element — mass AND nonzero flux,
                             * charge not required (ghost termini count).
                             * Push lands on the entry face axis; the far
                             * end's flux direction is read at the terminus. */
                            if(qMagKick&&qMagRange&&!mfired){
                                int hasf=o->flux[0]||o->flux[1]||o->flux[2];
                                if(hasf){
                                    int qv[512];uint8_t dep[512];int nv=0;
                                    int ti=-1;
                                    qv[nv]=ei;dep[nv]=0;nv++;
                                    for(int head=0;head<nv&&ti<0;head++){
                                        int ci=qv[head],dd=dep[head];
                                        if(dd>=qMagRange)continue;
                                        int cx2=ci%QWidth,
                                            cy2=(ci/QWidth)%QHeight,
                                            cz2=ci/(QWidth*QHeight);
                                        for(int f=0;f<6&&ti<0;f++){
                                            int fx=cx2+((f==0)-(f==1)),
                                                fy=cy2+((f==2)-(f==3)),
                                                fz=cz2+((f==4)-(f==5));
                                            QWRAP3(fx,fy,fz);
                                            if(fx<0||fx>=QWidth||fy<0||fy>=QHeight||fz<0||fz>=QDepth)continue;
                                            int fi=(fz*QHeight+fy)*QWidth+fx;
                                            if(fi==si)continue;
                                            const NodeState *fo=&grid_current[fi];
                                            if(fo->mass&&(fo->flux[0]||fo->flux[1]
                                                         ||fo->flux[2]))ti=fi;
                                        }
                                        if(ti>=0)break;
                                        for(int c=6;c<18;c++){
                                            const int8_t *v=QChannelVec[c];
                                            int hx=cx2+v[0],hy=cy2+v[1],hz=cz2+v[2];
                                            QWRAP3(hx,hy,hz);
                                            if(hx<0||hx>=QWidth||hy<0||hy>=QHeight||hz<0||hz>=QDepth)continue;
                                            int hi=(hz*QHeight+hy)*QWidth+hx;
                                            const NodeState *hn=&grid_current[hi];
                                            uint32_t mnn=0;
                                            for(int e3=0;e3<QChannels/2;e3++){
                                                uint32_t mm2=hn->winding[2*e3]<hn->winding[2*e3+1]
                                                            ?hn->winding[2*e3]:hn->winding[2*e3+1];
                                                if(mm2>mnn)mnn=mm2;}
                                            if(mnn<qCommitMin)continue;
                                            int dup=0;
                                            for(int u=0;u<nv;u++)if(qv[u]==hi){dup=1;break;}
                                            if(dup||nv>=512)continue;
                                            qv[nv]=hi;dep[nv]=dd+1;nv++;
                                        }
                                    }
                                    if(ti>=0){
                                        int64_t dot=0;
                                        for(int a2=0;a2<3;a2++)
                                            dot+=(int64_t)o->flux[a2]
                                                *grid_current[ti].flux[a2];
                                        if(dot){
                                            int64_t km=dot>0?dot:-dot;
                                            km>>=qMagKick;
                                            if(km>0){
                                                int sgn=(dot>0)
                                                        ?((d&1)?-1:1)
                                                        :((d&1)?1:-1);
                                                for(int i2=0;i2<4;i2++){
                                                    int e=AXP[d>>1][i2];
                                                    grid_next[si].momentum[e]+=
                                                        sgn*(int32_t)km*QChannelVec[2*e][d>>1];
                                                }
                                                qEvents[22]+=4*(uint64_t)km;
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                /* HEAT PUMP (qHeatPump) — funded EMF: this cell is a
                 * battery while its heat lasts. Along the first axis
                 * whose BOTH face conduits are committed (the wire
                 * passes through), move k charge from the upstream
                 * odd partner to the downstream one — direction =
                 * bondPar sign — paying 1 heat per unit moved.
                 * Conserving: donor debited, receiver credited, heat
                 * spent. ev61 = charge pumped = delivered work. */
                if(qHeatPump&&o->bondPar&&grid_next[si].heat){
                    int sgn=o->bondPar>0?1:-1;
                    for(int ax=0;ax<3;ax++){
                        int du=2*ax+(sgn>0?1:0),
                            dv=2*ax+(sgn>0?0:1);
                        int ux=x+2*((du==0)-(du==1)),
                            uy=y+2*((du==2)-(du==3)),
                            uz=z+2*((du==4)-(du==5));
                        int vx=x+2*((dv==0)-(dv==1)),
                            vy=y+2*((dv==2)-(dv==3)),
                            vz=z+2*((dv==4)-(dv==5));
                        QWRAP3(ux,uy,uz);
                        QWRAP3(vx,vy,vz);
                        if(ux<0||ux>=QWidth||uy<0||uy>=QHeight||uz<0||uz>=QDepth)continue;
                        if(vx<0||vx>=QWidth||vy<0||vy>=QHeight||vz<0||vz>=QDepth)continue;
                        int eux=x+(du==0)-(du==1),
                            euy=y+(du==2)-(du==3),
                            euz=z+(du==4)-(du==5);
                        int evx=x+(dv==0)-(dv==1),
                            evy=y+(dv==2)-(dv==3),
                            evz=z+(dv==4)-(dv==5);
                        QWRAP3(eux,euy,euz);QWRAP3(evx,evy,evz);
                        uint32_t mn2=0;
                        const NodeState *en2=
                            &grid_current[(euz*QHeight+euy)*QWidth+eux];
                        for(int e2=0;e2<QChannels/2;e2++){
                            uint32_t mm=en2->winding[2*e2]<en2->winding[2*e2+1]
                                      ?en2->winding[2*e2]:en2->winding[2*e2+1];
                            if(mm>mn2)mn2=mm;}
                        if(mn2<qCommitMin)continue;
                        mn2=0;
                        en2=&grid_current[(evz*QHeight+evy)*QWidth+evx];
                        for(int e2=0;e2<QChannels/2;e2++){
                            uint32_t mm=en2->winding[2*e2]<en2->winding[2*e2+1]
                                      ?en2->winding[2*e2]:en2->winding[2*e2+1];
                            if(mm>mn2)mn2=mm;}
                        if(mn2<qCommitMin)continue;
                        int ui=(uz*QHeight+uy)*QWidth+ux;
                        int vi=(vz*QHeight+vy)*QWidth+vx;
                        if(!grid_current[ui].mass||!grid_current[vi].mass)continue;
                        int32_t k=qHeatPump;
                        if(k>grid_next[si].heat)k=grid_next[si].heat;
                        /* throttle the pump to BOTH charge ledgers'
                         * room — clamping either side would mint
                         * or destroy net charge */
                        if(k>32767-grid_next[vi].charge)
                            k=32767-grid_next[vi].charge;
                        if(k>(int32_t)grid_next[ui].charge+32768)
                            k=(int32_t)grid_next[ui].charge+32768;
                        if(k<=0)break;
                        int32_t spend=k;   /* heat the pump debits */
                        if(qPumpCarnot){
                            /* k is the candidate WORK. The pump must
                             * reject r=k*hc/(hp-hc) heat onto the
                             * cold-side partner so w/(w+r)=1-hc/hp
                             * exactly — the Carnot bound read off the
                             * substrate's own registers. hc>=hp: no
                             * gradient, refuse. Cold-side room
                             * throttles: a warm sink is back-pressure.
                             */
                            int64_t hp=grid_next[si].heat,
                                    hc=grid_next[vi].heat;
                            if(hc>=hp)break;
                            int64_t r=hc?((int64_t)k*hc)/(hp-hc):0;
                            int64_t hroom=65535-hc;
                            if(r>hroom){k=(int32_t)(hroom*(hp-hc)/hc);
                                        r=hroom;}
                            if(k<=0)break;
                            spend=(int32_t)(k+r);
                            if(spend>hp){spend=(int32_t)hp;
                                k=(int32_t)(hp*(hp-hc)/hp);r=spend-k;}
                            if(k<=0||r>(int64_t)(65535-hc))break;
                            grid_next[vi].heat+=(uint16_t)r;
                            qEvents[65]+=(uint64_t)r;   /* rejected
                                heat — the entropy tithe; ev65/(ev61+
                                ev65) = Tc/Th, so eta = ev61/(ev61+
                                ev65) measures Carnot directly */
                        }
                        int32_t qa=grid_next[ui].charge-k,
                                qb=grid_next[vi].charge+k;
                        grid_next[ui].charge=(int16_t)qa;
                        grid_next[vi].charge=(int16_t)qb;
                        /* qMaxwell: the pumped charge crosses the
                         * whole ui->si->vi conduit span — deposit
                         * all 4 edge currents so divE-q stays exact */
                        if(qMaxwell&0x10)
                            for(int s2=0;s2<4;s2++)
                                add_edge_J(ux+s2*sgn*(ax==0),
                                           uy+s2*sgn*(ax==1),
                                           uz+s2*sgn*(ax==2),
                                           ax,sgn,k*MQ_SCALE);
                        /* the pumped charge is a current element
                         * too — flux on both endpoints, axis = the
                         * pump's committed axis, sign = direction */
                        {int32_t f=grid_next[ui].flux[ax]+sgn*k;
                         grid_next[ui].flux[ax]=(int16_t)
                             (f>32767?32767:f<-32768?-32768:f);
                         f=grid_next[vi].flux[ax]+sgn*k;
                         grid_next[vi].flux[ax]=(int16_t)
                             (f>32767?32767:f<-32768?-32768:f);}
                        grid_next[si].heat-=(uint16_t)spend;
                        qEvents[61]+=(uint64_t)k;
                        break;
                    }
                }
                /* flux forgets: the current element is a RECENT
                 * throughput record — ~1/32 decay per tick so a
                 * stopped current stops exerting force (remanence
                 * would need a separate committed register, like
                 * winding's wear — v1 keeps it simple) */
                if(qMagKick||qChargeFlow||qHeatPump||qMagInd||qMagRange
                   ||qVacPol)
                    for(int a2=0;a2<3;a2++){
                        /* snapshot BEFORE decay — fluxP holds the
                         * pre-tick value so next tick's Δflux is the
                         * true delivered change (ramp reads nonzero,
                         * steady DC reads ~0: the dI/dt register) */
                        grid_next[si].fluxP[a2]=o->flux[a2];
                        int32_t f=grid_next[si].flux[a2];
                        if(f)grid_next[si].flux[a2]=(int16_t)(f-(f>>5));
                    }
                int be=-1,dir=1;
                uint64_t coh=0;
                if(qVolRoute){
                    /* VOLUMETRIC ROUTING — draw the hop axis weighted
                     * by |p| each tick: the walk samples the momentum
                     * VECTOR, so a composite impulse produces composite
                     * drift (zigzag path, vector centroid — the lattice
                     * path-integral over momentum components). Baseline
                     * argmax discards every component but the dominant
                     * one; p3=+x+p4=-y hops diagonally forever instead
                     * of netting +x. Single-axis p is unchanged: the
                     * only weight is always drawn. |p| now means
                     * something — it sets the path distribution. */
                    int64_t tot=0;
                    for(int e=0;e<QChannels/2;e++){
                        int32_t a=o->momentum[e];if(a<0)a=-a;tot+=a;}
                    if(tot>0){
                        if(qParCore==2){
                            /* chirality-domain drumbeat: the contact-
                             * bonded body's dominant heading IS the
                             * shared reservoir. Hash (be,dir,tick) —
                             * not the full vector, which internal
                             * force deposits decorrelate — and ride
                             * the dominant channel outright, so a
                             * marching body fires in lockstep. A cell
                             * whose deposits flip its dominant channel
                             * leaves the beat: it IS locally
                             * disrupted. */
                            int32_t best=0;
                            for(int e=0;e<QChannels/2;e++){
                                int32_t p=o->momentum[e];
                                int32_t a=p<0?-p:p;
                                if(a>best){best=a;be=e;
                                           dir=p<0?-1:1;}}
                            uint64_t h=(uint64_t)(2*be+(dir<0))
                                      *0x9E3779B97F4A7C15ULL
                                     ^qTick*0xD1B54A32D192ED03ULL;
                            h^=h>>30;h*=0xBF58476D1CE4E5B9ULL;
                            h^=h>>27;h*=0x94D049BB133111EBULL;h^=h>>31;
                            coh=h;
                        }else{
                        /* the momentum field + drumbeat draw the
                         * channel — not a site coin. Cells sharing a
                         * reservoir at the same tick draw IDENTICALLY:
                         * bond-share equilibrated composites zigzag in
                         * lockstep. Site-salted draws decohered bound
                         * pairs into random-walk doublets (~sqrt(t)
                         * diffusion measured). A pure p-hash is wrong:
                         * the reservoir survives the hop, so the draw
                         * would repeat every tick — qTick supplies the
                         * temporal leg of the path integral. */
                        uint64_t h=1469598103934665603ULL;
                        for(int e=0;e<QChannels/2;e++){
                            h^=(uint64_t)(uint32_t)o->momentum[e];
                            h*=1099511628211ULL;
                            h^=h>>13;}
                        h^=qTick*0x9E3779B97F4A7C15ULL;
                        h^=h>>13;h*=0xBF58476D1CE4E5B9ULL;h^=h>>27;
                        coh=h;
                        int64_t pick=(int64_t)(h%(uint64_t)tot);
                        for(int e=0;e<QChannels/2;e++){
                            int32_t a=o->momentum[e];if(a<0)a=-a;
                            if(pick<a){be=e;dir=o->momentum[e]<0?-1:1;break;}
                            pick-=a;}
                        }
                    }
                }else{
                    int32_t best=0;
                    for(int e=0;e<QChannels/2;e++){
                        int32_t p=o->momentum[e];int32_t a=p<0?-p:p;
                        if(a>best){best=a;be=e;dir=p<0?-1:1;}}
                }
                if(be<0)continue;   /* no momentum, no relay — the
                 * matter lattice only walks where p says */
                int ch=2*be+(dir<0);   /* +ch for p>0, opp for p<0 */
                const int8_t *v=QChannelVec[ch];
                int nx=x+v[0],ny=y+v[1],nz=z+v[2];
                /* three-zone relay — tail sheds fast, interior transits
                 * slow, frontier receives: mass flows THROUGH the
                 * composite toward the leading edge instead of every
                 * cell bleeding uniformly (approximates a transit ledger
                 * with no extra state) */
                QWRAP3(nx,ny,nz);
                int tail=0,front=0;
                {int bx=x-v[0],by=y-v[1],bz=z-v[2];
                 QWRAP3(bx,by,bz);
                 if(bx>=0&&bx<QWidth&&by>=0&&by<QHeight&&bz>=0&&bz<QDepth){
                     if(grid_current[(bz*QHeight+by)*QWidth+bx].mass==0)tail=1;}
                 if(nx>=0&&nx<QWidth&&ny>=0&&ny<QHeight&&nz>=0&&nz<QDepth){
                     if(grid_current[(nz*QHeight+ny)*QWidth+nx].mass==0)front=1;}}
                int shift=(tail||front)?3:6;  /* both edges shed fast
                 * (tail releases, frontier extends), interior transits
                 * slow — mass flows through the composite */
                if(nx<0||nx>=QWidth||ny<0||ny>=QHeight||nz<0||nz>=QDepth)
                    continue;   /* edge cells can't relay off-grid —
                 * p is now ubiquitous (field-drag) so this gate is
                 * load-bearing, not just a front flag */
                int ni=(nz*QHeight+ny)*QWidth+nx;

                /* HANDEDNESS LAW — matching parity merges; opposite
                 * parity CANCELS: the handoff goes through but both
                 * sides thermalize — matter+antimatter doesn't refuse
                 * contact, it annihilates (mass -> heat, conserved). */
                {int8_t bp0=o->bondPar,bp1=grid_current[ni].bondPar;
                 if(bp0&&bp1&&((bp0>0)!=(bp1>0))){
                     /* availability-clamped burn: o->mass is the stale
                      * pre-tick read — when both cells kick at each
                      * other the second firing would subtract 4000
                      * from an already-zeroed next.mass and u16-wrap
                      * to ~61k. Clamp to what's staged so repeat
                      * fires are idempotent (conservation hole) */
                     uint32_t a=o->mass<grid_next[si].mass
                               ?o->mass:grid_next[si].mass,
                              b=grid_next[ni].mass;
                     if(a&&b){
                         grid_next[si].heat+=a;
                         grid_next[ni].heat+=b;
                         qEvents[52]+=(uint64_t)a+b;
                         grid_next[si].mass-=a;
                         grid_next[ni].mass-=b;
                         DESC_WIPE(&grid_next[si]);
                         DESC_WIPE(&grid_next[ni]);
                         jrn(si,ni,63,(int32_t)a);
                         jrn(ni,si,63,(int32_t)b);
                     }
                     continue;
                 }}
                /* INERTIAL TRANSPORT — hop probability = |p|/m:
                 * v=p/m in lattice units. Massive bodies need p~m
                 * to move at all (inertia); p diverging asymptotes
                 * the rate to 1/tick = c (gamma-for-free preserved —
                 * only massless transport lives at c). Drive raises
                 * p raises v; viscosity drains p lowers v — the
                 * Stokes law lives in this gate. */
                {int32_t pm=o->momentum[be];if(pm<0)pm=-pm;
                 uint32_t m0=qEnergyMass?EREST(o):(o->mass?o->mass:1);
                 if(!m0)m0=1;
                 int pr=(int)((int64_t)pm*255/(int64_t)m0);
                 if(pr>255)pr=255;
                 /* qVolRoute extends its lockstep draw to the RATE gate:
                  * cells on one momentum reservoir pass/fail together,
                  * so the whole composite hops as a unit — site-salted
                  * draws let mid-band (0.15-0.4c) members fire
                  * independently and shear the skeleton into a
                  * filament (measured wO->0.1-0.3). Mean rate is
                  * unchanged (each cell still fires pr/255 of ticks);
                  * the variance is now correlated, not independent. */
                 if(qVolRoute){
                     uint64_t hr=coh*0x9E3779B97F4A7C15ULL;
                     hr^=hr>>29;
                     if((hr&255)>=(uint64_t)pr)continue;
                 }else if((rand_site(si,88)&255)>=pr)continue;}
                /* BACKPRESSURE — the conduit's own incipient record
                 * throttles the hop: a loaded lane stalls, a clear
                 * lane lets the relay through. The medium's traffic
                 * sets the knot's speed — congestion, not schedule.
                 * (This is the gate, returned as physics.) */
                {int cx0=x+v[0];
                 if(qWrap&1)cx0&=QMaskX;
                 if(cx0>=0&&cx0<QWidth){
                     int ci0=(z*QHeight+y)*QWidth+cx0;
                     uint8_t load=grid_current[ci0].incip[2*be];
                     if(qStallLoad&&load>=qStallLoad){
                         /* congestion denial — the cell waits (momentum
                          * stays with the carrier; a busy lane is not a
                          * wall, nothing is absorbed) but pushed-and-
                          * failed is still pressure history: creep.
                          * At yield the cell squeezes through the jam —
                          * plastic flow past congestion. */
                         if(qCreepYield){
                             if(o->creep>=qCreepYield){
                                 grid_next[si].creep=0;
                                 qEvents[64]++;
                             }else{
                                 if(grid_next[si].creep<32767)
                                     grid_next[si].creep++;
                                 continue;
                             }
                         }else continue;
                     }
                     if(qCarveLoad&&load>=qCarveLoad&&shift>2)shift--;   /* worn path carves
                      * faster — ledger feedback (history = inertia) */
                     /* STRAIN STALL (qWallStall) — lane FATIGUE on the
                      * worn-lane register: winding[] is the conduit's
                      * transit history (free bookkeeping — crossings
                      * really happened; it is never spent as momentum).
                      * Fuse semantics: THIS attempt counts one more
                      * wear unit toward its own test (the Nth crossing
                      * is refused, not the N+1th), and a denied attempt
                      * still wears the lane (attack = history too) so
                      * resistance ratchets. The denied impulse pd is
                      * ABSORBED into fluxV 1:1 — momentum with no
                      * kinematic outlet transfers carrier→conduit
                      * (inelastic catch, paid currency). */
                     if(qWallStall){
                         int ws=grid_current[ci0].winding[2*be]
                               +grid_current[ci0].winding[2*be+1];
                         if(ws+1>=qWallStall){
                             /* CREEP YIELD (qCreepYield) — the cell
                              * has pushed and failed enough: plastic
                              * rupture, it squeezes through the worn
                              * lane once and SPENDS the accumulated
                              * pressure record. Falls through to the
                              * relay; the crossing wears normally. */
                             if(qCreepYield&&o->creep>=qCreepYield){
                                 grid_next[si].creep=0;
                                 qEvents[64]++;
                             }else{
                                 uint32_t wv=grid_next[ci0].winding[ch]+1;
                                 grid_next[ci0].winding[ch]=
                                     (uint16_t)(wv>65535?65535:wv);
                                 int32_t pd=o->momentum[be];
                                 if(qWallPress&&pd){
                                     int ax=0;
                                     for(int a=1;a<3;a++)
                                         if(v[a]*v[a]>v[ax]*v[ax])ax=a;
                                     /* capacity-limited catch: the
                                      * battery pays only what fits.
                                      * Excess pd STAYS with the
                                      * carrier (back-pressure, not
                                      * data loss — a full battery
                                      * refuses the deposit) */
                                     int32_t dep=(v[ax]>0?pd:-pd),
                                             rv=grid_next[ci0].fluxV[ax],
                                             room=(dep>0?32767-rv
                                                       :-32768-rv),
                                             pay=(dep>0?(dep<room?dep:room)
                                                       :(dep>room?dep:room));
                                     if(pay){
                                         /* pay rides fluxV's sign
                                          * convention; momentum keeps
                                          * pd's — flip back for v<0 */
                                         grid_next[si].momentum[be]-=
                                             (v[ax]>0?pay:-pay);
                                         grid_next[ci0].fluxV[ax]=
                                             (int16_t)(rv+pay);
                                         qEvents[27]+=(uint64_t)
                                             (pay<0?-pay:pay);
                                     }
                                 }
                                 /* pushed and failed — the carrier-
                                  * side strain record grows */
                                 if(grid_next[si].creep<32767)
                                     grid_next[si].creep++;
                                 continue;
                             }
                         }
                     }
                 }}
                /* PAR CORE (qParCore) — chirality exclusion: the
                 * mass hop lands on an already-occupied cell of the
                 * SAME handedness — refused. Pauli at the composite
                 * level: identical states can't co-occupy. Opposite
                 * bondPar is a different ledger (the range-2 scar
                 * annihilation handles it); unhanded cells merge. */
                if(qParCore){
                    int8_t pa=o->bondPar,
                           pb=grid_current[ni].bondPar;
                    /* mode 2: a like-handed cell that is itself
                     * relaying out this tick (qVacMap pre-sweep)
                     * is a vacancy-in-flight, not occupancy — the
                     * exclusion binds only what stays. */
                    if(pa&&pb&&(pa>0)==(pb>0)
                       &&grid_current[ni].mass
                       &&!(qParCore==2&&qVacMap&&qVacMap[ni])){
                        if(grid_next[si].creep<32767)
                            grid_next[si].creep++;
                        qEvents[76]++;
                        continue;
                    }
                }
                /* CHARGE CORE (qChargeCore) — exclusion, not force:
                 * a hop that would land on like-charged occupancy is
                 * refused outright (contact hard core). The denied
                 * impulse backs up as creep — no conduit needed, no
                 * authored push; two same-sign lumps can touch but
                 * never coalesce. Unlike or uncharged destinations
                 * merge freely. */
                if(qChargeCore){
                    int32_t qb=grid_current[ni].charge;
                    if(o->charge&&qb&&(o->charge>0)==(qb>0)
                       &&(o->charge>0?o->charge:-o->charge)>=qChargeCore
                       &&(qb>0?qb:-qb)>=qChargeCore){
                        if(grid_next[si].creep<32767)
                            grid_next[si].creep++;
                        qEvents[74]++;
                        continue;
                    }
                }
                /* TRANSIT GATE (qTransGate) — the soil as routing law:
                 * each face conduit this hop presses on (every
                 * nonzero component of v — the corner's real walls)
                 * holding bondPar that disagrees with the lump's
                 * refuses the crossing. A mismatched lump is HELD at
                 * the boundary — adjacent to any bath charge, where
                 * the contact burn then works each tick — and can
                 * never complete the transit that would overwrite the
                 * soil. The record protects itself: selective
                 * permeability is a domain wall. bondPar=0 matter
                 * stays chirality-blind and passes; a virgin conduit
                 * gates nothing until its first crossing soils it. */
                if(qTransGate&&o->bondPar){
                    int refused=0;
                    for(int a=0;a<3;a++){
                        if(!v[a])continue;
                        int fx=a==0?x+v[a]:x,
                            fy=a==1?y+v[a]:y,
                            fz=a==2?z+v[a]:z;
                        QWRAP3(fx,fy,fz);
                        if(fx<0||fx>=QWidth||fy<0||fy>=QHeight
                           ||fz<0||fz>=QDepth)continue;
                        int fi=(fz*QHeight+fy)*QWidth+fx;
                        int8_t fb=grid_current[fi].bondPar;
                        if(fb&&((fb>0)!=(o->bondPar>0))){
                            refused=1;break;
                        }
                    }
                    if(refused){
                        /* CREEP YIELD — same convention as the wall
                         * stall: pushed-and-failed enough ruptures
                         * through once and spends the record. The
                         * wall has finite pressure resistance —
                         * a minority under enough pressure breaches,
                         * soils the lane its own sign on the way
                         * through (the transit completes, so the
                         * stamp fires: the wall records the breach). */
                        if(qCreepYield&&o->creep>=qCreepYield){
                            grid_next[si].creep=0;
                            qEvents[64]++;
                        }else{
                            if(grid_next[si].creep<32767)
                                grid_next[si].creep++;
                            qEvents[81]++;
                            continue;
                        }
                    }
                }

                /* INVERTED — relocation is a complete handoff: the
                 * decode zone fully passes through a site, clearing
                 * its whole residue at once. The wake is reserved
                 * for fracture: if the destination can't absorb the
                 * full residue, the site can't land cleanly — it
                 * tears, shedding a fraction instead (a wake means
                 * the knot broke, not that it moved). */
                uint32_t k=o->mass;
                uint32_t room=65535-grid_next[ni].mass;
                if(k>room)k=room>0?(o->mass>>shift?o->mass>>shift:1):0;
                if(k>o->mass)k=o->mass;
                if(k>room)k=room;   /* tear sheds only what fits —
                 * the destination clamp ate the difference silently
                 * (compress-collide: ~18k mass lost at a saturated
                 * interface). Refused mass stays with the source —
                 * a full page is back-pressure, not a shredder. */
                if(k>grid_next[si].mass)k=grid_next[si].mass;
                /* stale-state clamp: o->mass is the pre-tick read —
                 * an earlier phase may already have debited the live
                 * register (mass launch on a dominant edge). A stale
                 * debit u16-wraps to 65535 — third instance of the
                 * hazard. Debit only what is staged. */
                grid_next[si].mass-=k;
                DESC_WIPE(&grid_next[si]);   /* full handoff vacates —
                 * the record can't fossil on an empty cell */
                /* AUDITED — the offer lands as INCIPIENT state on the
                 * destination odd cell (a transaction in flight through
                 * the shared even conduit), then confirms into mass next
                 * tick: odd->even-recorded->odd, a real transaction */
                if(on_shell(nx,ny,nz)){
                    /* ODD-MASS OPENBOX EXPORT — the handoff lands on
                     * the window edge: the mass exits the lattice
                     * ledger-conserved (booked to qExport[1], the
                     * relocating |charge| share to qExport[3]) rather
                     * than absorbed-wall deleted. The destination
                     * stays empty — record relocation below lands on
                     * a massless shell cell (dead storage only). ev84. */
                    #pragma omp atomic
                    qExport[1]+=k;
                    int64_t cq=o->charge
                        ?(int64_t)o->charge*(int64_t)k
                         /(int64_t)(o->mass?o->mass:1):0;
                    if(cq<0)cq=-cq;
                    #pragma omp atomic
                    qExport[3]+=(uint64_t)cq;
                    qEvents[84]++;
                }else{
                    uint32_t m2=grid_next[ni].mass+k;
                    grid_next[ni].mass=(uint16_t)(m2>65535?65535:m2);
                }
                jrn(si,ni,59,(int32_t)k);   /* journal the hop —
                 * God's-eye audit: replayable conservation */
                if(qPropTime){grid_next[si].spent=1;
                              grid_next[ni].spent=1;}
                /* the EVEN CONDUIT records the clearing — the shared
                 * exchange cell between source and destination books
                 * the transaction: the ledger sees every hop */
                int cx=x+v[0],cy=y,cz=z;   /* even conduit at +v[0] */
                if(qWrap&1)cx&=QMaskX;
                if(cx>=0&&cx<QWidth){
                    int ci=(cz*QHeight+cy)*QWidth+cx;
                    if(qVisc){
                        /* the medium taxes the crossing: |p|>>qVisc
                         * of the mover's momentum on this axis moves
                         * to the conduit's fluxV — momentum transfer,
                         * not destruction. Reads o->momentum (pre-hop
                         * p): the p-follows-mass transfer already
                         * drained the staged register. Deposit sign =
                         * world-axis direction of motion (dir*v[ax]).
                         * Capacity clamped like qWallPress: a full
                         * battery refuses and the mover keeps p. */
                        int32_t *mp=&grid_next[si].momentum[be];
                        int32_t pm=o->momentum[be]<0?-o->momentum[be]
                                                    :o->momentum[be];
                        int32_t tax=pm>>qVisc;
                        if(tax){
                            int ax=0;
                            for(int a=1;a<3;a++)
                                if(v[a]*v[a]>v[ax]*v[ax])ax=a;
                            int32_t dep=(dir>0?v[ax]:-v[ax])>0?tax:-tax,
                                    rv=grid_next[ci].fluxV[ax],
                                    rm=(dep>0?32767-rv:-32768-rv),
                                    pay=(dep>0?(dep<rm?dep:rm)
                                              :(dep>rm?dep:rm));
                            if(pay){
                                int32_t dp=pay<0?-pay:pay;
                                /* staged clamp: the p-transfer may
                                 * have drained the reservoir below
                                 * the tax — tax only what remains,
                                 * same stale-register rule. */
                                int32_t cur=*mp<0?-*mp:*mp;
                                if(dp>cur)dp=cur;
                                *mp-=(*mp>0?dp:-dp);
                                grid_next[ci].fluxV[ax]=(int16_t)
                                    (rv+(dep>0?dp:-dp));
                                qEvents[73]+=(uint64_t)dp;
                            }
                        }
                    }
                    if(grid_next[ci].incip[2*be]<255){
                        /* bookkeeping species (qRecoilLaw): a fresh
                         * record on an empty channel is PURE ledger —
                         * no nu, no parity, no phase. Zero the stale
                         * nu so the record reads incipNu==0, the
                         * bookkeeping signature the confirm path
                         * tests. A record may ONLY join an unpriced
                         * channel: on a priced one it would inherit
                         * incipNu and mint +nu (the planckbath leak:
                         * records crossing live modes minted ~3k/t). */
                        if(grid_next[ci].incip[2*be]==0)
                            {grid_next[ci].incipNu[2*be]=0;
                             grid_next[ci].incipGen[2*be]=0;}
                        if(!grid_next[ci].incipNu[2*be])
                            grid_next[ci].incip[2*be]++;
                    }
                    /* qRecoilLaw: the transit also WEARS the lane —
                     * the crossed conduit deepens on the transit-
                     * direction member, the same currency packet
                     * traffic spends. A topographic wake, not a
                     * force record: the knot's own motion carves its
                     * rail — first crossing paves, followers ride
                     * the worn lane. */
                    if((qRecoilLaw||qWallStall)&&k){
                        /* funded wear — same doctrine as packet transit:
                         * the traveler pays for its own trail. The hop
                         * arrives 1 mass lighter; the rail gains 1
                         * winding (mass<->winding 1:1, capacitor book).
                         * Unfunded it minted +1 ledger unit per hop —
                         * ~180k over 1000t in the tangle audit. Gated
                         * on k: a stale-drained zero hop paves nothing. */
                        if(grid_next[ni].mass)grid_next[ni].mass--;
                        else if(on_shell(nx,ny,nz)){
                            /* openbox export: the destination stayed
                             * empty — the crossing still wore the lane,
                             * so the exported quantum pays the toll. */
                            #pragma omp atomic
                            qExport[1]--;
                        }
                        uint32_t wv=grid_next[ci].winding[ch]+1;
                        grid_next[ci].winding[ch]=(uint16_t)(wv>65535?65535:wv);
                    }
                    /* TRANSIT-WAKE NOTE: a successful crossing deposits
                     * NO fluxV strain — its momentum traveled with it,
                     * nothing pressed on the wall. The lane's history
                     * record is winding[] wear (qRecoilLaw, above);
                     * fluxV holds only PAID momentum (counter-impulse,
                     * absorbed denial), never wake bookkeeping. */
                }
                /* winding clears too — the committed record re-writes
                 * at the destination odd site: the SKELETON migrates
                 * with the flesh, history relocates site to site */
                for(int c=0;c<QChannels;c++){
                    /* skeleton bleeds fractionally — the record
                     * trails the mass. Full skeleton handoff mints
                     * runaway winding (u16 underflow cascade —
                     * the accretion explosion). qSkeletonShift opens
                     * the knob: shift-1..shift-3 interpolates the
                     * bleed rate, 0 clamps to full handoff. */
                    int sh=shift-qSkeletonShift; if(sh<0)sh=0;
                    uint32_t w2=o->winding[c]>>sh;
                    /* defensive: o is the snapshot — the staged
                     * register may already hold less (earlier
                     * same-tick debit). Clamp to what's actually
                     * there before subtracting. */
                    if(w2>grid_next[si].winding[c])w2=grid_next[si].winding[c];
                    if(w2){
                        grid_next[si].winding[c]-=w2;
                        uint32_t d=grid_next[ni].winding[c]+w2;
                        grid_next[ni].winding[c]=(uint16_t)(d>65535?65535:d);
                    }
                }
                /* p clears too — FULL handoff matching the mass: if
                 * the whole residue relocates, the whole momentum
                 * goes with it (fractional p bleed deadlocked the
                 * walk after ~60 hops — inertia died mid-march).
                 * qPackPress changes the refused-share semantics:
                 * the impulse follows the mass FRACTION that moved
                 * (p2*k/m — the same proportionality charge and
                 * localTime already use), and the refused share is
                 * split — dep=(back*pp)>>4 banks on the shared
                 * conduit as counter-strain (the react press pushes
                 * visitors back: elastic degeneracy), the remainder
                 * stays with the source as retained back-pressure.
                 * Default off: legacy full-p handoff untouched. */
                int pcx=x+v[0];
                if(qWrap&1)pcx&=QMaskX;
                int pci=(pcx>=0&&pcx<QWidth)
                        ?(z*QHeight+y)*QWidth+pcx:-1;
                for(int e=0;e<QChannels/2;e++){
                    int32_t p2=o->momentum[e];
                    if(!p2)continue;
                    /* p follows the moved mass fraction k/m — now
                     * ALWAYS proportional (was full-handoff unless
                     * qPackPress). The refused share stays with the
                     * source by never leaving — no ghost momentum
                     * parked on an emptied cell, and merging lumps
                     * cancel opposite p: inelastic merger. */
                    int32_t mv=o->mass
                            ?(int32_t)((int64_t)p2*k/o->mass):0;
                    /* pay only what's staged — the visc tax or an
                     * earlier phase may have drained the register;
                     * crossing zero mints opposite momentum (the
                     * −p doubling trail that ran away here). */
                    int32_t cur=grid_next[si].momentum[e],
                            pay=(mv>0)?(cur>0?(mv<cur?mv:cur):0)
                                      :(cur<0?(mv>cur?mv:cur):0);
                    if(pay){
                        grid_next[si].momentum[e]-=pay;
                        int64_t np=(int64_t)grid_next[ni].momentum[e]
                                   +pay;
                        grid_next[ni].momentum[e]=(int32_t)
                            (np>2147483647?2147483647
                            :np<-2147483647?-2147483647:np);
                    }
                    int32_t back=p2-mv;
                    if(back){
                        int32_t bmag=back>0?back:-back,
                                dep=(int32_t)(((int64_t)bmag
                                              *qPackPress)>>4);
                        if(dep&&pci>=0){
                            const int8_t *ve=QChannelVec
                                [p2>0?2*e:2*e+1];
                            /* throttle dep to the tightest axis
                             * room — a saturated strain register
                             * refuses the excess, and the refused
                             * impulse stays with the source */
                            for(int a=0;a<3;a++){
                                if(!ve[a])continue;
                                int32_t rv=grid_next[pci].fluxV[a],
                                        rm=ve[a]>0?rv+32768:32767-rv;
                                if(dep>rm)dep=rm;
                            }
                            if(dep>0){
                                for(int a=0;a<3;a++){
                                    if(!ve[a])continue;
                                    grid_next[pci].fluxV[a]=(int16_t)
                                        (grid_next[pci].fluxV[a]
                                         -ve[a]*dep);
                                }
                                qEvents[27]+=(uint64_t)dep;
                            }
                        }else dep=0;
                        /* the refused share stays by never leaving —
                         * only the conduit deposit leaves the source
                         * ledger (was: full p2 debit + stay refund,
                         * which double-counted once the handoff went
                         * proportional). */
                        if(dep)
                            grid_next[si].momentum[e]-=
                                p2>0?dep:-dep;
                    }
                }
                /* creep rides too — pressure history belongs to the
                 * body that earned it */
                if(o->creep){
                    int32_t cv=grid_next[ni].creep+o->creep;
                    grid_next[ni].creep=(int16_t)(cv>32767?32767:cv);
                    grid_next[si].creep=0;
                }
                /* charge rides the body it labels — the record belongs
                 * to the matter: the same FRACTION relocates as the
                 * share of mass that moved (full handoff on clean
                 * hops, proportional on tears — the signed total is
                 * conserved exactly). Before this, the charge record
                 * stayed home while its body walked — a moving
                 * charged body went electrically dark ~2 hops out. */
                if(o->charge&&o->mass){
                    int32_t move=(int32_t)((int64_t)o->charge*k/o->mass);
                    if(move){
                        /* capacity-limited handoff: the destination
                         * accepts only what it can hold — the residual
                         * charge stays with the source (the signed
                         * sum is exact at every saturation) */
                        int32_t dn=grid_next[ni].charge,
                                room=move>0?32767-dn:-32767-dn,
                                paid=move>0?(move<room?move:room)
                                          :(move>room?move:room);
                        if(paid){
                        int32_t ns=grid_next[si].charge-paid,
                                nd=grid_next[ni].charge+paid;
                        grid_next[si].charge=(int16_t)(ns>32767?32767:ns<-32767?-32767:ns);
                        grid_next[ni].charge=(int16_t)(nd>32767?32767:nd<-32767?-32767:nd);
                        /* a relocating charge IS a current — the
                         * hop's displacement vector v projects onto
                         * its face axes; both cells book the flux
                         * so a moving charged body couples qMagKick */
                        for(int a2=0;a2<3;a2++)if(v[a2]){
                            int32_t f=grid_next[si].flux[a2]+v[a2]*paid;
                            grid_next[si].flux[a2]=(int16_t)
                                (f>32767?32767:f<-32768?-32768:f);
                            f=grid_next[ni].flux[a2]+v[a2]*paid;
                            grid_next[ni].flux[a2]=(int16_t)
                                (f>32767?32767:f<-32768?-32768:f);
                        }
                        /* qMaxwell displacement current: the same paid
                         * charge spread over every shortest Manhattan
                         * path to ni — reflection-symmetric about v,
                         * divE-Q_SCALE*charge exact at all corners. */
                        if(qMaxwell&0x10)
                            dep_hop_J(x,y,z,v,paid*MQ_SCALE);
                        }
                    }
                }
                /* tau rides too — proper time is the structure's own
                 * ledger, not the site's: a relocated clock carries
                 * its reading (proportional share, conserved). A
                 * walking knot used to shed its proper age at every
                 * hop and leave it on the empty site. */
                if(o->localTime&&o->mass){
                    uint32_t mv=(uint32_t)((uint64_t)o->localTime*k/o->mass);
                    if(mv){grid_next[si].localTime-=mv;
                           grid_next[ni].localTime+=mv;}
                }
                /* the oscillator rides whole on a clean handoff —
                 * phase IS the bound cycle's clock state; a torn hop
                 * keeps it at the majority site, same rule as
                 * bondPar/bondDist. bondDist is the body's measured
                 * reach map — it relocates with the body. */
                if(k==o->mass){
                    if(o->phase)grid_next[ni].phase=o->phase;
                    for(int e=0;e<QChannels/2;e++)
                        if(o->bondDist[e])grid_next[ni].bondDist[e]=o->bondDist[e];
                    /* descriptor payload relocates with the body —
                     * the boundary-carried record moves entire on a
                     * clean handoff (dead-by-construction: nothing
                     * reads it but this copy). Nonzero-guarded like
                     * phase/bondDist — a bare cell handing off must
                     * NOT erase a descriptor already parked on the
                     * destination; only a genuinely vacated origin
                     * drops its copy. */
                    int dz=0;
                    for(int i2=0;i2<M26_DESC_BYTES;i2++)if(o->desc[i2]){dz=1;break;}
                    if(dz){
                        memcpy(grid_next[ni].desc,o->desc,sizeof(o->desc));
                        if(!grid_next[si].mass)
                            memset(grid_next[si].desc,0,sizeof(o->desc));
                    }
                    /* 2O frame rides the complete handoff — right-
                     * multiplied by the walked edge's pi-rotation,
                     * the same path-sheet update packetFrame gets on
                     * even-channel hops. Non-edge channels carry no
                     * gauge: the frame copies straight. */
                    grid_next[ni].oddFrame=(uint8_t)
                        (ch>=6&&ch<=17
                         ?M26CAY[o->oddFrame][M26GAUGE[ch-6]]
                         :o->oddFrame);
                    if(!grid_next[si].mass)grid_next[si].oddFrame=0;
                }
                /* chirality rides a COMPLETE handoff — bondPar is the
                 * pattern's handedness record: whole-residue
                 * relocation takes the label, but a torn hop (k<mass)
                 * keeps it at the majority-mass site */
                if(o->bondPar&&k==o->mass){
                    grid_next[ni].bondPar=o->bondPar;
                    /* guard the clear: when two cells trade sites in
                     * one pass (lockstep vol-draw pairs), an arrival
                     * may already have written its handedness here —
                     * clear only a genuinely vacated cell, else the
                     * departing cell's clear clobbers the arriver's
                     * record (measured: vol pair leader lost bp) */
                    if(!grid_next[si].mass)grid_next[si].bondPar=0;
                }
                /* provenance relocates whole too — bondDist is the
                 * pattern's measured-bond record (the axial skeleton's
                 * reach), not circulating energy: a complete handoff
                 * carries the object ENTIRE, else the align gate at
                 * the new site sees a stranger wearing the mass */
                if(k==o->mass){
                    for(int e=0;e<QChannels/2;e++){
                        if(o->bondDist[e]>grid_next[ni].bondDist[e])
                            grid_next[ni].bondDist[e]=o->bondDist[e];
                        if(!grid_next[si].mass)grid_next[si].bondDist[e]=0;
                    }
                }
                /* TRANSIT SOIL (qTransPar) — the lane keeps the
                 * handedness of what cleared it: the x-face conduit
                 * this hop negotiated through takes the source's
                 * bondPar (contested lanes: last crossing wins, same
                 * rule as wear). */
                if(qTransPar&&o->bondPar&&pci>=0)
                    grid_next[pci].bondPar=o->bondPar;
                qEvents[59]++;
                continue;
            }

            /* CURVATURE WRITE — mass curves the medium: an even cell
             * writes field-p toward its heaviest odd neighbor. The
             * conduit routes flow AT the mass — other matter reading
             * that flow feels attraction. */
            int hm=0,hd=-1;   /* heaviest odd neighbor + its face —
             * hd drives both the write AND the drag's provenance */
            {
             for(int d=0;d<6;d++){
                int nx=x+(d==0)-(d==1),ny=y+(d==2)-(d==3),nz=z+(d==4)-(d==5);
                QWRAP3(nx,ny,nz);
                if(nx<0||nx>=QWidth||ny<0||ny>=QHeight||nz<0||nz>=QDepth)continue;
                int ni=(nz*QHeight+ny)*QWidth+nx;
                if(IS_EVEN(nx,ny,nz))continue;
                if(grid_current[ni].mass>hm){hm=grid_current[ni].mass;hd=d;}
             }
             if(hd>=0&&hm>0){
                /* axis->pair map: each axis is the sum of two
                 * diagonals — +x=pair3(+x+y)+pair4(+x-y);
                 * +y=pair3(+)+pair4(-); +z=pair5(+)+pair6(-).
                 * Wrong-map field wrote everything onto x -> -x wind */
                int plus=!(hd&1), ax=hd>>1;
                int e0=ax==2?5:3, e1=e0+1;
                int s0=plus?1:-1, s1=ax==0?s0:-s0;
                /* field saturation — |p| capped: the medium's momentum
                 * is bounded (bandwidth limit), else the write runs
                 * away exponentially and overflows */
                /* CURVATURE — the conduit routes flow AT the mass:
                 * field-p strength written on the axis pairs, sign
                 * toward the source. Provenance is geometric: only
                 * receivers NOT adjacent to the source get pulled —
                 * the source's own cluster is already at the mass */
                /* DISABLED v3 — p donation makes bound cells relay,
                 * which shreds them regardless of direction/provenance.
                 * A static field must deflect ROUTING, not grant
                 * momentum — different mechanism needed. */
                (void)e0;(void)e1;(void)s0;(void)s1;
            }}
            /* FIELD-DRAG — even cells with p push odd neighbors: amplify
             * the receiver's own dominant pair where it has one; where
             * the receiver has no intent, the medium SETS it — field-p
             * gives directionless matter a direction */
            for(int d=0;d<6;d++){
                /* provenance: the face the source mass sits on is its
                 * own cluster — only pull OTHER receivers toward it */
                if(d==hd)continue;
                int nx=x+(d==0)-(d==1),ny=y+(d==2)-(d==3),nz=z+(d==4)-(d==5);
                QWRAP3(nx,ny,nz);
                if(nx<0||nx>=QWidth||ny<0||ny>=QHeight||nz<0||nz>=QDepth)continue;
                int ni=(nz*QHeight+ny)*QWidth+nx;
                if(IS_EVEN(nx,ny,nz))continue;
                /* dead-end seal: a broadcast paid to a bare cell is
                 * vacuumed by rescan_live the same tick — the donor is
                 * debited for nothing. Refuse the write and the kick
                 * backs up on the live frontier instead: the dead end
                 * becomes a WALL, pressure accumulates where the
                 * field can't propagate (no field without matter —
                 * but no paying vacuum either). */
                if(!node_live(&grid_next[ni]))continue;
                int be=-1;int32_t bp=0;
                for(int e=0;e<QChannels/2;e++){
                    int32_t rp=grid_current[ni].momentum[e];
                    int32_t ra=rp<0?-rp:rp;
                    if(ra>bp){bp=ra;be=e;}
                }
                if(be>=0){
                    int32_t share=o->momentum[be]>>8,
                            cur=grid_next[ni].momentum[be],
                            ac=cur<0?-cur:cur;
                    if(share&&ac<(1<<20)){
                        grid_next[ni].momentum[be]+=share;
                        grid_next[si].momentum[be]-=share;   /* conserved:
                         * a coherent field REDISTRIBUTES the kick —
                         * broadcast without debit mints 2^-8/tick */
                    }
                }else{
                    /* directionless matter inherits the donor's whole
                     * field — coherent fields need broadcast; clamped
                     * like the write (bandwidth-bounded momentum) */
                    for(int e=0;e<QChannels/2;e++){
                        int32_t share=o->momentum[e]>>8,
                                cur=grid_next[ni].momentum[e],
                                ac=cur<0?-cur:cur;
                        if(share&&ac<(1<<20)){
                            grid_next[ni].momentum[e]+=share;
                            grid_next[si].momentum[e]-=share;
                        }
                    }
                }
            }

            if(o->mass<32)continue;   /* even launch threshold */
            int de=-1;int32_t dd=0,dir=1;
            if(qMomentum){
                /* launch on the momentum axis when available: p is the
                 * trajectory, dd is only the structure's compass */
                int32_t bp=0;
                for(int e=0;e<QChannels/2;e++){
                    int32_t p=o->momentum[e];int32_t ap=p<0?-p:p;
                    if(ap>bp){bp=ap;de=e;dir=p<0?-1:1;}
                }
                if(de>=0){
                    dd=bp;
                    /* recoil boundary: only a cell whose -p side is
                     * BARE emits — interior mass would redistribute
                     * and cancel. The knot bleeds its own trailing
                     * edge forward: emission asymmetry = propulsion */
                    const int8_t *v=QChannelVec[o->momentum[de]>0?2*de:2*de+1];
                    int bx=x-v[0],by=y-v[1],bz=z-v[2];
                    QWRAP3(bx,by,bz);
                    if(bx>=0&&bx<QWidth&&by>=0&&by<QHeight&&bz>=0&&bz<QDepth){
                        const NodeState *bn=&grid_current[(bz*QHeight+by)*QWidth+bx];
                        uint32_t ba=bn->winding[2*de],bb=bn->winding[2*de+1];
                        if((ba<bb?ba:bb)>=(uint32_t)qCommitMin)continue;   /* interior — no bleed */
                    }
                }
            }
            /* ROUTING DEFLECTION — mass bends the stream, not the
             * receiver: a conduit with a heavy odd neighbor aims its
             * emissions along that axis. Biased flux reaches foreign
             * matter through feeding, not through p donation — bound
             * cells stay bound, they just eat bent flux */
            if(hd>=0&&hm>0){
                int ax=hd>>1,plus=!(hd&1);
                de=ax==2?5:3;   /* axis pair — the mass overrides
                 * the cell's own compass: the stream bends toward
                 * the source regardless of local momentum */
                dir=plus?1:-1;
            }
            if(de<0)for(int e=0;e<QChannels/2;e++){
                int32_t d=(int)o->winding[2*e]-(int)o->winding[2*e+1];
                int32_t ad=d<0?-d:d;
                if(ad>dd){dd=ad;de=e;dir=d<0?-1:1;}
            }
            if(de<0||dd<32)continue;
            /* launch rides the dominant MEMBER — either handedness
             * can crawl (was: positive-dd only — -dd knots were
             * structurally motion-locked). */
            int fc=dir>0?2*de:2*de+1;
            if(!IS_EDGE(fc)){
                int bs=-1;for(int c=6;c<18;c++){
                    int s=QChannelVec[c][0]*QChannelVec[fc][0]+QChannelVec[c][1]*QChannelVec[fc][1]+QChannelVec[c][2]*QChannelVec[fc][2];
                    if(s>bs){bs=s;fc=c;}
                }
            }
            uint32_t k=o->mass>>4;
            uint32_t k2=(uint32_t)dd>>2;
            if(k>k2)k=k2;
            if(!k)continue;
            if(k>grid_next[si].mass)k=grid_next[si].mass;
            /* stale-state clamp: an earlier phase may have moved
             * the staged mass — debit only what is staged. */
            grid_next[si].mass-=k;
            /* funded launch (qRecoilLaw): the exhaust flies at full
             * transport speed — k mass at 1 cell/tick carries k
             * quanta of implicit momentum. Debit the emitter's own
             * drive on the launch axis: propulsion spends stored
             * momentum, sustained thrust drains the reservoir.
             * Shortfall (|p|<k) is an unpaid remainder — the knot
             * can't spend drive it doesn't hold. */
            if(qRecoilLaw){
                int32_t *lp=&grid_next[si].momentum[de];
                int32_t bal=dir>0?*lp:-*lp;
                int32_t pay=(int32_t)k<bal?(int32_t)k:(bal>0?bal:0);
                *lp-=dir>0?pay:-pay;
            }
            if(qMomentum&&qLaunchMode>=1&&qLaunchMode<=3){
                /* permutation sweep — direction/landing variants:
                 * 1=packet fwd (+p offer->confirm ahead)
                 * 2=packet BACK (-p true recoil — bleed behind)
                 * 3=direct fwd winding transfer (rate-limited) */
                int lc=qLaunchMode==2?(fc^1):fc;
                if(qLaunchMode==3){
                    int nx=x+QChannelVec[fc][0],ny=y+QChannelVec[fc][1],nz=z+QChannelVec[fc][2];
                    QWRAP3(nx,ny,nz);
                    if(nx>=0&&nx<QWidth&&ny>=0&&ny<QHeight&&nz>=0&&nz<QDepth){
                        NodeState *fn=&grid_next[(nz*QHeight+ny)*QWidth+nx];
                        int32_t wadd=(int32_t)k>65534-fn->winding[fc]
                                   ?65534-fn->winding[fc]:(int32_t)k;
                        fn->winding[fc]+=(uint16_t)wadd;
                        if((int32_t)k>wadd){
                            uint32_t h2=grid_next[si].heat
                                       +(uint32_t)k-(uint32_t)wadd;
                            grid_next[si].heat=(uint16_t)
                                (h2>65535?65535:h2);}
                    }
                } else {
                    uint32_t pk=grid_next[si].packet[lc]+(k>8?8:k);
                    if(pk>255)pk=255;
                    uint32_t add=pk-grid_next[si].packet[lc];
                    pkn_merge(&grid_next[si],lc,1,add);
                    grid_next[si].packet[lc]=(uint16_t)pk;
                    grid_next[si].packetBorn[lc]=(uint8_t)qTick;
                    PAR_MERGE(&grid_next[si],lc,add*((lc&1)?-1:1));
                    grid_next[si].packetGen[lc]=0;
                    grid_next[si].massFlight[lc]+=(uint16_t)(k-add);
                }
            } else {
            uint32_t f=grid_next[si].massFlight[fc]+k;
            if(f>65535){uint32_t h2=grid_next[si].heat+(f-65535);
                grid_next[si].heat=(uint16_t)(h2>65535?65535:h2);
                f=65535;if(grid_next[si].sat<255)grid_next[si].sat++;}
            grid_next[si].massFlight[fc]=(uint16_t)f;
            }
            /* the launched mass carries a proportional charge share —
             * plus the emitter's HANDEDNESS: bondPar signs the exhaust
             * so the stream carries chirality as charge, landing as
             * +q/-q on distant conduits (the parity signal at range) */
            int32_t qc=(int32_t)o->charge>>qChargeShed;
            if(o->bondPar)qc+=(o->bondPar>0?1:-1);   /* the
             * handedness tag rides the shed share — a charge->flight
             * transfer, not a mint (no mx_mint: the quantum is real
             * already, a string deposit would double-fund divE) */
            int32_t cf0=(int32_t)grid_next[si].chargeFlight[fc];
            /* back-pressure: only what fits in +-127 flight leaves
             * charge — the remainder stays on the emitter instead
             * of evaporating as a clamped record */
            int32_t room=qc>0?127-cf0:(qc<0?-127-cf0:0);
            int32_t qcA=qc>0?(qc>room?room:qc):(qc<room?room:qc);
            grid_next[si].chargeFlight[fc]=(int8_t)(cf0+qcA);
            grid_next[si].charge-=(int16_t)qcA;
        PROC_NODES_END
    AUDIT_PH(10)
    }

    /* Phase 1d: VACUUM WAVE (qVacPol) — the conduit lattice carries
     * the field. On every committed even cell, flux[] is the
     * polarization (field-orientation state — NOT a carrier record:
     * no charge or mass needed) and fluxV[] its conjugate momentum.
     * The committed-even neighborhood defines the medium:
     *   fluxV += (Σ_committed_nbrs flux - deg*flux) >> qVacPol
     *   flux  += fluxV
     * a discrete wave living on bare structure — the polarization
     * change hops one committed link per tick. Uncommitted vacuum
     * carries nothing (deg=0 -> fluxV freezes; a cell that loses
     * commitment stops propagating). fluxP snapshots let touching
     * matter read Δfield (the FIELD->CARRIER EMF reads en's delta
     * exactly like a partner cell's — induction doesn't care
     * whose flux changed). Polarization is persistent, not EWMA:
     * a static field needs no upkeep — only its CHANGE induces. */
    if(qVacPol||qPolProp||qVacWave)
    if(qWaveGuide){
        /* qWaveGuide — TWO symplectic sub-steps per tick: the exact
         * integer speed match c_wave = 2*(1/sqrt2) = sqrt2 = the FCC
         * packet hop rate. Each sub-step: dissipative velocity update
         * v1->v2 (wave_step — dH<=0 unconditionally), field f2=f+v2.
         * The booked dH per (site,axis) is the TRUE strain change of
         * the (fluxP,flux) pair — NOT the flux-fluxP==fluxV-identity
         * partition: pass A moves only f, so
         *   dH_A = eps*(v2-v1)*(v2+v1) - v2*lapP      (lapP = lap of fP)
         * and pass B moves f AND writes fluxP=f1, so
         *   dH_B = eps*(v2-v1)*(v2+v1) - lap_f1*(v2+f1-fP0)
         * Both are exact for ANY u=f-fP — external fluxV writers
         * (wave_kick_funded, radiate's wake-split, the momentum-tax
         * deposits) break u==v, and the identity-assuming share
         * minted Sum_edges[df0 . d(v-u)] per tick (the alternating-
         * kick leak the harness caught). The JS-side invariant
         *   W_QUANT*(Ebox+nuFly+exp0+exp2+ev44) + H + Sum waveRem
         * is bit-exact conserved (residual 0). */
        /* pass A: v0 -> v_half on grid_current f; writes waveF
         * (the intermediate field f1) for EVERY site so pass B's
         * Laplacians see it — unprocessed-chunk neighbors fall back
         * to grid_current flux (frozen, correct). */
        PROC_NODES
            for(int a=0;a<3;a++)waveF[si][a]=grid_current[si].flux[a];
            if(IS_EVEN(x,y,z)){
                const NodeState *o=&grid_current[si];
                uint32_t mn=site_maxwind(o);
                if(mn>=(uint32_t)qCommitMin||qVacWave){
                    int nOdd=qVacWave?wave_odd_walls(x,y,z):0;
                    if(qVacWave&&(o->mass>=(uint32_t)qVacWave
                                  ||nOdd>=2)){
                        for(int a=0;a<3;a++){waveF[si][a]=0;
                            grid_next[si].fluxV[a]=0;}
                        continue;}
                    int32_t lap[3]={0,0,0},lapP[3]={0,0,0};
                    for(int c=6;c<18;c++){
                        const int8_t *v=QChannelVec[c];
                        int hx=x+v[0],hy=y+v[1],hz=z+v[2];
                        QWRAP3(hx,hy,hz);
                        if(hx<0||hx>=QWidth||hy<0||hy>=QHeight
                           ||hz<0||hz>=QDepth)continue;
                        int hi=(hz*QHeight+hy)*QWidth+hx;
                        const NodeState *hn=&grid_current[hi];
                        if(!qVacWave){
                            uint32_t mnn=site_maxwind(hn);
                            if(mnn<(uint32_t)qCommitMin)continue;}
                        for(int a=0;a<3;a++){
                            lap[a]+=hn->flux[a]-o->flux[a];
                            lapP[a]+=hn->fluxP[a]-o->fluxP[a];}
                    }
                    int32_t eps=1<<wave_vsl(mn);
                    for(int a=0;a<3;a++){
                        int32_t f0=o->flux[a],v1=o->fluxV[a];
                        int64_t v2=wave_step(v1,lap[a],eps);
                        if(qEmBath){
                            /* Langevin drag — MONOTONE acceptance:
                             * unconditional v-=v>>6 can mint when the
                             * strain term dominates; only accept the
                             * damped candidate if its booked dH<=0. */
                            int64_t vt=(int64_t)v2
                                       -sshift32((int32_t)v2,6);
                            if((int64_t)eps*(vt-v1)*(vt+v1)
                               -(int64_t)vt*lapP[a]<=0)v2=vt;
                            /* affordable bath kick: apply only if
                             * rem+heat can cover the kick's exact
                             * quadratic cost — else refuse. */
                            if(grid_next[si].heat){
                                int32_t amp=isqrt16(
                                    grid_next[si].heat);
                                int32_t k=(((int32_t)(
                                    rand_site(si,110+a)&255)
                                    *2-255)*qEmBath*amp)/65536;
                                if(k){
                                    int64_t vt=v2+k;
                                    int64_t vlo=-32768-f0;
                                    if(vlo<-32768)vlo=-32768;
                                    int64_t vhi=32767-f0;
                                    if(vhi>32767)vhi=32767;
                                    if(vt<vlo)vt=vlo;
                                    if(vt>vhi)vt=vhi;
                                    /* true pass-A dH of accepting
                                     * vt — a steep -lapP strain can
                                     * make the full step cost more
                                     * than the kinetic delta, so
                                     * budget against the exact
                                     * formula or rem goes to debt. */
                                    int64_t dhk=(int64_t)eps
                                        *(vt-v1)*(vt+v1)
                                        -(int64_t)vt*lapP[a];
                                    if(waveRem[si]+(int64_t)
                                       grid_next[si].heat*W_QUANT
                                       >=dhk)v2=vt;
                                }
                            }
                        }
                        /* staged wake-split: waveEmit[si] ledger
                         * units fund the largest quadratic kick the
                         * budget covers on axis 0 (sgn +, then -);
                         * unspent share stays staged for next tick. */
                        if(a==0&&waveEmit[si]){
                            int64_t bud=(int64_t)waveEmit[si]*W_QUANT;
                            int64_t b2=2*(int64_t)eps*v2-lapP[a];
                            int64_t rt=isqrt64(b2*b2
                                               +4*(int64_t)eps*bud);
                            int64_t dv=(rt-b2)/(2*eps);
                            if(dv<=0)dv=-(rt+b2)/(2*eps);
                            int64_t vlo0=-32768-f0,vhi0=32767-f0;
                            if(vlo0<-32768)vlo0=-32768;
                            if(vhi0>32767)vhi0=32767;
                            if(v2+dv>vhi0)dv=vhi0-v2;
                            if(v2+dv<vlo0)dv=vlo0-v2;
                            if(dv){
                                int64_t ex=(int64_t)eps*dv*dv+dv*b2;
                                int64_t sp=(ex+W_QUANT-1)/W_QUANT;
                                if(sp<0)sp=0;
                                if(sp>waveEmit[si])sp=waveEmit[si];
                                waveEmit[si]-=(int32_t)sp;
                                /* the staged units MOVE into the rem
                                 * bank — the kick's dH then settles
                                 * against them like any other pass-A
                                 * change (transfer, not deletion). */
                                waveRem[si]+=sp*W_QUANT;
                                v2+=dv;
                            }
                        }
                        /* field-feasible clamp: f0+v2 in int16 */
                        {int64_t vlo=-32768-f0;if(vlo<-32768)vlo=-32768;
                         int64_t vhi=32767-f0;if(vhi>32767)vhi=32767;
                         if(v2<vlo)v2=vlo;if(v2>vhi)v2=vhi;}
                        int64_t dH=(int64_t)eps*(v2-v1)*(v2+v1)
                                   -(int64_t)v2*lapP[a];
                        waveF[si][a]=(int16_t)(f0+v2);
                        grid_next[si].fluxV[a]=(int16_t)v2;
                        book_wave_dh(si,dH);
                    }
                }
            }
        PROC_NODES_END
    AUDIT_PH(11)
        /* pass B: v_half -> v1 on the intermediate field f1 (waveF);
         * writes fluxP=f1 (so flux-fluxP = v identically), fluxV=v1,
         * flux=f2. Shell cells pin v1=0 — rim energy drains through
         * dH<0 -> waveRem -> heat -> Phase-0 qExport[2]. */
        PROC_NODES
            if(IS_EVEN(x,y,z)){
                const NodeState *o=&grid_current[si];
                uint32_t mn=site_maxwind(o);
                if(mn>=(uint32_t)qCommitMin||qVacWave){
                    int nOdd=qVacWave?wave_odd_walls(x,y,z):0;
                    if(qVacWave&&(o->mass>=(uint32_t)qVacWave
                                  ||nOdd>=2)){
                        /* WALL CLAMP BOOKING — a Dirichlet wall
                         * (mass mirror or odd-bridge) zeroes the
                         * field; if the cell was carrying energy the
                         * telescoped drain share -eps*v0^2 + f0*L0
                         * is booked to rem — a static wall on dead
                         * field costs nothing, a wall appearing on
                         * live field pays its field into the bath.
                         * (Spec scope is STATIC mirrors: a transient
                         * clamp on live field leaves a second-order
                         * fP-term slack — visible as residual only
                         * on dynamic-mirror arms, which none are.) */
                        if(o->flux[0]||o->flux[1]||o->flux[2]
                           ||o->fluxV[0]||o->fluxV[1]||o->fluxV[2]){
                            int64_t eps=(int64_t)1<<wave_vsl(mn);
                            int32_t L0[3]={0,0,0};
                            for(int c=6;c<18;c++){
                                const int8_t *v=QChannelVec[c];
                                int hx=x+v[0],hy=y+v[1],hz=z+v[2];
                                QWRAP3(hx,hy,hz);
                                if(hx<0||hx>=QWidth||hy<0||hy>=QHeight
                                   ||hz<0||hz>=QDepth)continue;
                                const NodeState *hn=&grid_current[
                                    (hz*QHeight+hy)*QWidth+hx];
                                for(int a=0;a<3;a++)
                                    L0[a]+=hn->flux[a]-o->flux[a];
                            }
                            int64_t dHw=0;
                            for(int a=0;a<3;a++)
                                dHw+=-eps*(int64_t)o->fluxV[a]
                                        *o->fluxV[a]
                                    +(int64_t)o->flux[a]*L0[a];
                            book_wave_dh(si,dHw);
                        }
                        for(int a=0;a<3;a++){
                            grid_next[si].fluxP[a]=0;
                            grid_next[si].fluxV[a]=0;
                            grid_next[si].flux[a]=0;}
                        continue;}
                    int deg=0;int32_t lap[3]={0,0,0};int32_t hlap=0;
                    for(int c=6;c<18;c++){
                        const int8_t *v=QChannelVec[c];
                        int hx=x+v[0],hy=y+v[1],hz=z+v[2];
                        QWRAP3(hx,hy,hz);
                        if(hx<0||hx>=QWidth||hy<0||hy>=QHeight
                           ||hz<0||hz>=QDepth)continue;
                        int hi=(hz*QHeight+hy)*QWidth+hx;
                        const NodeState *hn=&grid_current[hi];
                        if(!qVacWave){
                            uint32_t mnn=site_maxwind(hn);
                            if(mnn<(uint32_t)qCommitMin)continue;}
                        deg++;
                        /* odd-bridged neighbors are frozen walls too
                         * — draining toward their heat is one-way
                         * (they never update back), which lets
                         * heat-hh go negative and wrap u64 ev44. */
                        if(!qVacWave||(hn->mass<(uint32_t)qVacWave
                            &&wave_odd_walls(hx,hy,hz)<2))
                            hlap+=(int32_t)hn->heat-(int32_t)o->heat;
                        /* waveF is only fresh on processed chunks —
                         * an unprocessed neighbor's field is frozen,
                         * so its current flux IS its f1. */
                        int pci=(hz/CHUNK)*CW*CH+(hy/CHUNK)*CW
                                +(hx/CHUNK);
                        int pf=pci>=0&&pci<nChunks?chunkProc[pci]:0;
                        for(int a=0;a<3;a++){
                            int32_t fj=pf?waveF[hi][a]
                                         :hn->flux[a];
                            lap[a]+=fj-waveF[si][a];}
                    }
                    int32_t eps=1<<wave_vsl(mn);
                    int shell=on_shell(x,y,z);
                    for(int a=0;a<3;a++){
                        int32_t f1=waveF[si][a];
                        int32_t v1=grid_next[si].fluxV[a];
                        int64_t v2=wave_step(v1,lap[a],eps);
                        if(shell){
                            /* ABSORBING RIM — monotone damping at the
                             * dH vertex: v_mid = lap/(2*eps) ~= q/2
                             * minimizes the booked energy change, so
                             * v2=0 blind could MINT when lap*v1
                             * < -eps*v1^2. Accept the vertex iff it
                             * still dissipates; else keep v_free. */
                            int64_t vt=sshift32(
                                (int32_t)(v2-v1),1);
                            if((int64_t)eps*(vt-v1)*(vt+v1)
                               -(int64_t)lap[a]*(vt+f1-o->fluxP[a])
                               <=0)v2=vt;
                        }
                        {int64_t vlo=-32768-f1;
                         if(vlo<-32768)vlo=-32768;
                         int64_t vhi=32767-f1;
                         if(vhi>32767)vhi=32767;
                         if(v2<vlo)v2=vlo;if(v2>vhi)v2=vhi;}
                        int64_t dH=(int64_t)eps*(v2-v1)*(v2+v1)
                                   -(int64_t)lap[a]
                                    *(v2+f1-o->fluxP[a]);
                        grid_next[si].fluxP[a]=(int16_t)f1;
                        grid_next[si].fluxV[a]=(int16_t)v2;
                        grid_next[si].flux[a]=(int16_t)(f1+v2);
                        book_wave_dh(si,dH);
                    }
                    /* heat conduction between reservoirs — same
                     * 1/16 relaxation as the legacy branch, PLUS the
                     * ledger fold: hlap>>4 floors asymmetrically per
                     * site (floor of a zero-sum field != 0), so the
                     * gather silently destroys ~half a unit per hot
                     * site per tick. Book each site's signed delta
                     * into ev44 — the global sum is exactly the
                     * unpaired heat loss (a paired transfer nets 0). */
                    if(qEmBath&&deg){
                        int32_t hh=(int32_t)grid_next[si].heat
                                   +(hlap>>4);
                        if(hh<0)hh=0;else if(hh>65535)hh=65535;
                        #pragma omp atomic
                        qEvents[44]+=(int64_t)grid_next[si].heat-hh;
                        grid_next[si].heat=(uint16_t)hh;}
                }
            }
        PROC_NODES_END
    AUDIT_PH(12)
    } else
    PROC_NODES
        if(IS_EVEN(x,y,z)){
            const NodeState *o=&grid_current[si];
            uint32_t mn=0;
            for(int e2=0;e2<QChannels/2;e2++){
                uint32_t mm=o->winding[2*e2]<o->winding[2*e2+1]
                          ?o->winding[2*e2]:o->winding[2*e2+1];
                if(mm>mn)mn=mm;}
            for(int a=0;a<3;a++)
                grid_next[si].fluxP[a]=o->flux[a];
            if(mn>=qCommitMin||qVacWave){
                /* SEAM A: under qVacWave occupancy is the BOUNDARY,
                 * not the conductor. A massive cell clamps flat —
                 * its zero flux still enters neighbors' lap as the
                 * Dirichlet restoring term, and wall cells are
                 * insulated: no update, no bath kicks, no hlap
                 * (kicks read |dv|=0 so they pay nothing while ev44
                 * still drains h>>7 — an uninsulated wall would be
                 * an artificial cold sink under its own plates).
                 * ODD-SUBLATTICE COUPLING: an even cell BRIDGED by
                 * odd matter — >=2 face-adjacent odd neighbors each
                 * carrying mass>=qVacWave — clamps as a Dirichlet
                 * wall, so a pure odd-core knot (interior evens see
                 * nOdd=4..6) mirrors the wave as a real body instead
                 * of being wave-invisible (A.15's bare==odd-core
                 * null). nOdd>=2 — NOT a sum, NOT >=1 — because a
                 * single odd face must stay transparent: wireless.mjs
                 * antennas/detectors (lone odd mass cells) radiate
                 * through their 6 face conduits, and freecavity's
                 * flat odd-mass plates face the cavity with nOdd=1.
                 * Summing or >=1 also dilates every knot +1 cell
                 * (changed the core shadow 0.45->1.10 forward). */
                int nOdd=0;
                if(qVacWave)for(int fc=0;fc<6;fc++){
                    const int8_t *fv=QChannelVec[fc];
                    int fx=x+fv[0],fy=y+fv[1],fz=z+fv[2];
                    QWRAP3(fx,fy,fz);
                    if(fx<0||fx>=QWidth||fy<0||fy>=QHeight
                       ||fz<0||fz>=QDepth)continue;
                    if(grid_current[(fz*QHeight+fy)*QWidth+fx].mass
                       >=(uint32_t)qVacWave)nOdd++;
                }
                if(qVacWave&&(o->mass>=(uint32_t)qVacWave||nOdd>=2)){
                    for(int a=0;a<3;a++){
                        grid_next[si].fluxV[a]=0;
                        grid_next[si].flux[a]=0;}
                    continue;}
                int deg=0;int32_t lap[3]={0,0,0};int32_t hlap=0;
                for(int c=6;c<18;c++){
                    const int8_t *v=QChannelVec[c];
                    int hx=x+v[0],hy=y+v[1],hz=z+v[2];
                    QWRAP3(hx,hy,hz);
                    if(hx<0||hx>=QWidth||hy<0||hy>=QHeight
                       ||hz<0||hz>=QDepth)continue;
                    int hi=(hz*QHeight+hy)*QWidth+hx;
                    const NodeState *hn=&grid_current[hi];
                    if(!qVacWave){
                        uint32_t mnn=0;
                        for(int e3=0;e3<QChannels/2;e3++){
                            uint32_t mm2=hn->winding[2*e3]<hn->winding[2*e3+1]
                                        ?hn->winding[2*e3]:hn->winding[2*e3+1];
                            if(mm2>mnn)mnn=mm2;}
                        if(mnn<qCommitMin)continue;}
                    deg++;
                    /* wall-leak: a Dirichlet wall is heat-frozen —
                     * draining INTO it via hlap makes every plate an
                     * artificial cold sink for its own cavity. Skip
                     * wall-mass neighbors under qVacWave (legacy
                     * has no mass walls in the wave medium). */
                    if(!qVacWave||hn->mass<(uint32_t)qVacWave)
                        hlap+=(int32_t)hn->heat-(int32_t)o->heat;
                    for(int a=0;a<3;a++)lap[a]+=hn->flux[a]-o->flux[a];
                }
                int vs=qVacPol<0?-qVacPol:qVacPol;
                if(!vs){vs=qPolProp<0?-qPolProp:qPolProp;}
                if(!vs)vs=6;
                /* 3D FCC CFL under qVacWave: deg<=12 gives the exact
                 * Laplacian ceiling lambda_max=16 (k=(pi,pi,0)), so
                 * leapfrog lambda*2^-vs<=4 needs vs>=2 boundary,
                 * vs>=3 interior — c=2^(1-vs/2)=1/sqrt(2) at vs=3.
                 * Legacy wiring (deg<=4, lambda_max=8) never needed
                 * this floor. */
                if(qVacWave&&vs<3)vs=3;
                /* refractive band: committed-but-massless winding
                 * stiffens locally (vsl=vs+1 -> n=sqrt(2)) instead
                 * of mirroring — a vac_rate stub slows the wave,
                 * doesn't eat it. */
                int vsl=qVacWave&&mn>=qCommitMin?vs+1:vs;
                for(int a=0;a<3;a++){
                    int32_t dv=grid_next[si].fluxV[a]+(lap[a]>>vsl);
                    grid_next[si].fluxV[a]=(int16_t)
                        (dv>32767?32767:dv<-32768?-32768:dv);
                    int32_t f;
                    if(qEmBath){
                        /* LANGEVIN DRAG ON THE VELOCITY (replaces the
                         * flux bleed under qEmBath): v -= v>>6, the
                         * debit paid to heat. Damping the velocity —
                         * not the field — leaves the massless k->0
                         * modes alive, so <v^2>=T is uniform at EVERY
                         * site regardless of cavity geometry (no
                         * G(x,x) boundary-layer cooling) and detailed
                         * balance with the kicks below is exact. */
                        int32_t v=grid_next[si].fluxV[a];
                        if(v){int32_t dl=v>>6;
                            grid_next[si].fluxV[a]=(int16_t)(v-dl);
                            int32_t adl=dl<0?-dl:dl;
                            int32_t h=grid_next[si].heat+adl;
                            grid_next[si].heat=(uint16_t)
                                (h>65535?65535:h);}
                        f=grid_next[si].flux[a]
                            +grid_next[si].fluxV[a];
                    }else{
                        f=grid_next[si].flux[a]+grid_next[si].fluxV[a];
                        /* resistive loss — an unsustained field bleeds
                         * off (~1/64/tick). Bounds the poling feedback:
                         * steady state = injection/decay, so the field a
                         * live wire writes stays finite. Polarization is
                         * still persistent vs the odd-cell flux EWMA. */
                        if(f){int32_t dl=f>>6;f-=dl;}
                    }
                    grid_next[si].flux[a]=(int16_t)
                        (f>32767?32767:f<-32768?-32768:f);
                }
                /* VOLUMETRIC EM BATH (qEmBath) — the local heat
                 * reservoir radiates into the field: a white kick
                 * per axis with EXACT zero mean ((2u-255)/256 — the
                 * -128 offset + floor-shift variant carried a ~-1.3
                 * DC bias per tick), amplitude scaled by isqrt(heat)
                 * so kick variance tracks the reservoir — heat is
                 * the local temperature, hot cells radiate harder
                 * (k reaches +-qEmBath at heat=65536). Funded
                 * |k|>>7 from heat; the resistive bleed above
                 * returns field dissipation to the reservoir. Salt
                 * 110+ — 60+ collides with qReflect/qWearDecay. */
                if(qEmBath&&grid_next[si].heat){
                    int32_t amp=isqrt16(grid_next[si].heat);
                    for(int a3=0;a3<3;a3++){
                        int32_t k=(((int32_t)(rand_site(si,110+a3)&255)
                                   *2-255)*qEmBath*amp)/65536;
                        if(!k)continue;
                        int32_t dv=grid_next[si].fluxV[a3]+k;
                        grid_next[si].fluxV[a3]=(int16_t)
                            (dv>32767?32767:dv<-32768?-32768:dv);
                        int32_t h=grid_next[si].heat
                                  -((k<0?-k:k)>>7);
                        grid_next[si].heat=(uint16_t)(h<0?0:h);}}
                /* HEAT CONDUCTION between committed reservoirs:
                 * without it each cell is its own thermostat and
                 * the bath stratifies into self-heating/cooling
                 * islands (the two-phase atmosphere _heatprobe
                 * showed). Relax heat toward committed neighbors'
                 * at ~1/16 of the imbalance per tick — slow
                 * enough to keep T local, fast enough to kill
                 * frozen gradients. Ungated on heat>0 so a
                 * zero-heat cell can still RECEIVE from
                 * neighbors (heat=0 walls stay cold: no
                 * committed neighbors contribute... they do —
                 * they conduct INTO the wall; the wall stays a
                 * sink only while its own h stays low). Gate:
                 * qEmBath only. */
                if(qEmBath&&deg){
                    int32_t hh=(int32_t)grid_next[si].heat
                               +(hlap>>4);
                    grid_next[si].heat=(uint16_t)
                        (hh<0?0:hh>65535?65535:hh);}
            }
        }
    PROC_NODES_END
    AUDIT_PH(13)

    /* Phase 1d-MAXWELL (qMaxwell) — staggered curl-coupled E/B
     * lattice. PRE-SHIFTED Yee: sshift before the curl, never after —
     * a post-curl >> would drop remainders that don't cancel around
     * a plaquette and break div.B==0 / div.E==Q*q on tick 1. The
     * dropped parity bits are booked exactly into waveRem instead.
     * M=2 (c=1/2 cell/sub-step < 1/sqrt3 CFL) at 2 sub-steps/tick
     * gives c_EM = 1 cell/tick — sub-luminal FCC matter (v<0.7)
     * stays strictly below it.
     *   Faraday:        B1 = B0 - curlE(sshift32(E0,1))
     *   Ampere-Maxwell: E1 = E0 + curlB(sshift32(B1,1)) - j + sponge
     *   Ledger (exact for ANY dE — free + J + sponge folded):
     *     dH = 2*dE*(E1+E0) - 2*Et*curlB(B1+B0)
     *          + curlE(Et)*curlE(E1) - curlB(B0)*dE
     *   against H_EM = 2*Sum E^2 + 2*Sum B^2 - Sum B.curlE(E)
     *   (positive definite: ||curl||/2 = sqrt3 < 2). */
    if(qMaxwell){
        int push_sh=qMaxwell&15;
        if(qMaxwell&0x10){
            int nsub=(qMaxwell&0x200)?3:2;
            for(int sub=0;sub<nsub;sub++){
                memcpy(maxE0,maxE,(size_t)QSites*3*sizeof(int32_t));
                memcpy(maxB0,maxB,(size_t)QSites*3*sizeof(int32_t));
                /* Faraday pass — divB identically unchanged (curl of
                 * a pre-shifted field still has zero divergence) */
                PROC_NODES
                    for(int a=0;a<3;a++){
                        int64_t b1=(int64_t)maxB0[si][a]
                                  -(int64_t)mx_curlEt(x,y,z,a);
                        maxB[si][a]=(int32_t)
                            (b1>INT32_MAX?INT32_MAX:
                             b1<INT32_MIN?INT32_MIN:b1);
                    }
                PROC_NODES_END
                /* Ampere-Maxwell pass — divE changes ONLY through the
                 * injected current (Gauss source term) plus, under
                 * qDielectric, the bound-charge scaling on charged
                 * edges. The ohmic
                 * sponge damps E on the absorbing rim — never B, so
                 * divB==0 holds bit-exact everywhere incl. the shell;
                 * static lines ground on the rim like elec's shell. */
                PROC_NODES
                    int shell_=on_shell(x,y,z);
                    for(int a=0;a<3;a++){
                        int64_t ef=(int64_t)maxE0[si][a]
                                  +(int64_t)mx_curlBt(x,y,z,a);
                        int32_t js=nsub==2
                            ?(sub?(maxJ[si][a]-(maxJ[si][a]>>1))
                                 :(maxJ[si][a]>>1))
                            :(sub+1<nsub?maxJ[si][a]/nsub
                                        :maxJ[si][a]
                                         -(nsub-1)*(maxJ[si][a]/nsub));
                        if(js)ef-=js;
                        /* sponge ONLY edges whose BOTH endpoints sit
                         * on the shell — damping an edge based at the
                         * rim but headed interior would leak divE
                         * into the interior Gauss metric */
                        if(shell_&&on_shell(x+(a==0),y+(a==1),z+(a==2)))
                            ef-=sshift32(
                            (int32_t)(ef>INT32_MAX?INT32_MAX:
                                      ef<INT32_MIN?INT32_MIN:ef),2);
                        if(qDielectric){
                            int64_t eps=mx_eps(x,y,z,a);
                            ef=maxE0[si][a]
                              +(ef-maxE0[si][a])/eps;
                        }
                        maxE[si][a]=(int32_t)
                            (ef>INT32_MAX?INT32_MAX:
                             ef<INT32_MIN?INT32_MIN:ef);
                    }
                PROC_NODES_END
    AUDIT_PH(14)
                /* ledger pass — every read is a post-update static
                 * field (E1/E0/B1/B0) or a recomputed pre-shift; no
                 * same-pass neighbor races. book_wave_dh settles the
                 * dH against rem<->heat at W_QUANT resolution. */
                PROC_NODES
                    int64_t dH=0;
                    for(int a=0;a<3;a++){
                        int64_t E0=maxE0[si][a],E1=maxE[si][a],
                                B0=maxB0[si][a],B1=maxB[si][a],
                                dE=E1-E0;
                        int64_t Et=sshift32(maxE0[si][a],1);
                        /* dielectric edge: the conserved invariant is
                         * H_diel = Sum(2*eps*E^2 + 2*B^2 - B.curlE)
                         * — eps on the E^2 term cancels the 1/eps
                         * Ampere factor identically against the
                         * Faraday cross-terms. Truncation in /eps is
                         * purely dissipative -> waveRem -> heat. */
                        int64_t eps_=mx_eps(x,y,z,a);
                        dH+=eps_*2*dE*(E1+E0)
                           -2*Et*((int64_t)mx_curlB(maxB,x,y,z,a)
                                 +(int64_t)mx_curlB(maxB0,x,y,z,a))
                           +(int64_t)mx_curlEt(x,y,z,a)
                            *(int64_t)mx_curlE(maxE,x,y,z,a)
                           -(int64_t)mx_curlB(maxB0,x,y,z,a)*dE;
                    }
                    book_wave_dh(si,dH);
                PROC_NODES_END
    AUDIT_PH(15)
            }
            memset(maxJ,0,(size_t)QSites*3*sizeof(int32_t));
            if(qMaxwell&0x20){
                /* visualizer + qWaveGuide inspection mirror — display
                 * state only, not a coupled register */
                PROC_NODES
                    for(int a=0;a<3;a++){
                        int32_t fe=sshift32(maxE[si][a],4),
                                fv=sshift32(maxB[si][a],4);
                        grid_next[si].flux[a]=(int16_t)
                            (fe>32767?32767:fe<-32768?-32768:fe);
                        grid_next[si].fluxV[a]=(int16_t)
                            (fv>32767?32767:fv<-32768?-32768:fv);
                    }
                PROC_NODES_END
            }
        }
        if(push_sh){
            /* LORENTZ PUSH — F = q(E + v x B) on charged odd cells.
             * Runs AFTER the Yee substeps and reads grid_next: the
             * Phase-1c hop already moved mass/charge/momentum to the
             * new site and add_edge_J applied its divergence there,
             * so the force sees the post-hop charge against the
             * post-Ampere field. (Reading grid_current[si] here was
             * the stale-site bug: a hopped carrier's kick landed on
             * the vacated cell while ni felt nothing.) Symmetric
             * cell-centered fields read zero self-force on any static
             * charge by symmetry; the impulse spreads over the axis's
             * 4 FCC pairs (AXP), same as qChargeKick. */
            PROC_NODES
                if(!IS_EVEN(x,y,z)){
                    const NodeState *o=&grid_next[si];
                    if(o->mass&&o->charge){
                        int32_t Ec[3],Bc[3];
                        mx_cell_eb(x,y,z,Ec,Bc);
                        /* self-wake regularization — average the
                         * 19-point stencil (site + 6 face + 12 edge
                         * neighbors): the retarded halo's self-bias
                         * is strongly local (peaks at the carrier's
                         * own edges) while real external fields are
                         * smooth at this scale, so the dilution is
                         * ~free. bit8 0x100 = diagnostic 1-site
                         * stencil for the r0 sweep. */
                        if(!(qMaxwell&0x100))
                        {int32_t ea[3]={0,0,0},ba[3]={0,0,0};
                         for(int d=0;d<18;d++){
                             int32_t e2[3],b2[3];
                             mx_cell_eb(x+QChannelVec[d][0],
                                        y+QChannelVec[d][1],
                                        z+QChannelVec[d][2],e2,b2);
                             for(int a=0;a<3;a++){ea[a]+=e2[a];ba[a]+=b2[a];}}
                         for(int a=0;a<3;a++){
                             Ec[a]=(Ec[a]+ea[a])/19;Bc[a]=(Bc[a]+ba[a])/19;}}
                        uint32_t m0=qEnergyMass?EREST(o):o->mass;
                        if(!m0)m0=1;
                        int64_t vel[3];   /* Q8 velocity per axis */
                        for(int a=0;a<3;a++){
                            int64_t Pa=0;
                            for(int e=3;e<9;e++)
                                Pa+=(int64_t)o->momentum[e]
                                    *QChannelVec[2*e][a];
                            vel[a]=(Pa*256)/m0;
                        }
                        /* saturate |v| at the lattice hop ceiling
                         * sqrt(2) (Q8: 362): raw p/m can exceed c
                         * (p3=400,m=200 -> vel 2.0c) while the hop
                         * scheduler already refuses to honor it —
                         * feeding it to q(v x B) over-reads the
                         * magnetic force. Arm-B dP3=+1 was exactly
                         * this: vel=2.0c pushed Fe+Fb just over
                         * 2^push_sh, depositing ka=+1 with ke=kb=0. */
                        {int64_t v2=vel[0]*vel[0]+vel[1]*vel[1]
                            +vel[2]*vel[2];
                         if(v2>(int64_t)362*362){
                             int64_t s=(362LL<<8)/isqrt64(v2);
                             for(int a=0;a<3;a++)
                                 vel[a]=(vel[a]*s)>>8;}}
                        for(int a=0;a<3;a++){
                            int b1=(a+1)%3,b2=(a+2)%3;
                            int64_t Fe=(int64_t)o->charge*Ec[a];
                            int64_t Fb=qMaxwell&0x80?0:
                                sshift64((int64_t)o->charge
                                *(vel[b1]*Bc[b2]-vel[b2]*Bc[b1]),8);
                            int32_t ka=sshift64(Fe+Fb,push_sh);
                            int32_t ke=sshift64(Fe,push_sh);
                            int32_t kb=sshift64(Fb,push_sh);
                            if(ka)for(int i2=0;i2<4;i2++){
                                int e=AXP[a][i2];
                                grid_next[si].momentum[e]+=
                                    ka*QChannelVec[2*e][a];
                            }
                            if(ke){uint64_t m=ke<0?-ke:ke;
                                #pragma omp atomic
                                qEvents[91]+=m;}
                            if(kb){uint64_t m=kb<0?-kb:kb;
                                #pragma omp atomic
                                qEvents[92]+=m;}
                            if(ka){uint64_t m=ka<0?-ka:ka;
                                #pragma omp atomic
                                qEvents[93]+=m;}
                        }
                    }
                }
            PROC_NODES_END
        }
    }

    AUDIT_PH(3)
    /* Phase 2: OFFER — arrived packets arm incipient transactions.
     * A packet on channel c offers to the node; passing the catch
     * gate (bare vacuum ~1/16, deeper structure catches more) and
     * the edge-local match (the channel's own absorption line), it
     * arms an incipient and leaves the stream. The node can hold at
     * most 13 concurrent negotiations — a saturated node DECLINES:
     * the offer scatters to the freest channel (the hard-core
     * bounce — deflection, not absorption). */
    PROC_NODES
        NodeState *n=&grid_next[si],*o=&grid_current[si];
        /* PAIR PRODUCTION (packet+packet -> mass): bare nodes only —
         * opposing arrivals on the same axis fuse when their combined
         * nu clears the fusion wall. The residue crystallizes as
         * mass+charge and LAUNCHES apart on the arrival channels
         * (momentum conservation — gamma+gamma -> e+e- flies, not a
         * static pile). Radiation recombining into knots: the
         * universe regenerates, not only degrades. */
        if(!n->mass){
            for(int c=0;c<QChannels;c++){
                /* pair production only fires on transporting edges —
                 * face/corner registers don't fuse or launch. */
                if(!IS_EDGE(c))continue;
                int oc=c^1;
                uint32_t a=n->packet[c],b=n->packet[oc];
                if(!a||!b)continue;
                uint32_t nua=n->packetNu[c]?n->packetNu[c]:1;
                uint32_t nub=n->packetNu[oc]?n->packetNu[oc]:1;
                if(nua+nub<(uint32_t)qFusionWall)continue;
                uint32_t pair=a<b?a:b;
                n->packet[c]-=pair;n->packet[oc]-=pair;
                uint64_t dep=(uint64_t)pair*(nua+nub);
                uint32_t rest=(uint32_t)(dep>>5);
                uint32_t m=n->mass+rest;
                n->mass=(uint16_t)(m>65535?65535:m);
                /* SIGNED pair: the separating fragments carry +q/-q
                 * (net zero minted — gamma+gamma -> e+ + e-). */
                int32_t qc=(int32_t)(dep>>4);
                /* throttle the pair mint to what BOTH flight ledgers
                 * can hold — asymmetric clamping would mint net
                 * charge; the signed sum stays exact at saturation */
                int32_t lim=127-n->chargeFlight[c];
                if(127+n->chargeFlight[oc]<lim)lim=127+n->chargeFlight[oc];
                if(lim<0)lim=0;
                if(qc>lim)qc=lim;
                n->chargeFlight[c]=(int8_t)(n->chargeFlight[c]+qc);
                n->chargeFlight[oc]=(int8_t)(n->chargeFlight[oc]-qc);
                /* the pair flies apart carrying dep minus the booked
                 * rest mass and wound residual — massFlight is 1
                 * quantum per unit (mass--->massFlight++ elsewhere),
                 * so it must take the whole remainder; crediting
                 * `pair` units evaporated ~97% of dep (ev23 drain). */
                uint64_t kin=dep-rest-2u*(pair>>2);
                uint32_t k0=(uint32_t)(kin>>1),k1=(uint32_t)(kin-k0);
                uint64_t f0=(uint64_t)n->massFlight[c]+k0,
                         f1=(uint64_t)n->massFlight[oc]+k1;
                if(f0>65535){uint32_t h2=n->heat+(uint32_t)(f0-65535);
                    n->heat=(uint16_t)(h2>65535?65535:h2);
                    f0=65535;if(n->sat<255)n->sat++;}
                if(f1>65535){uint32_t h2=n->heat+(uint32_t)(f1-65535);
                    n->heat=(uint16_t)(h2>65535?65535:h2);
                    f1=65535;if(n->sat<255)n->sat++;}
                n->massFlight[c]=(uint16_t)f0;
                n->massFlight[oc]=(uint16_t)f1;
                n->winding[c]+=pair>>2;          /* residual wound */
                n->winding[oc]+=pair>>2;
                qEvents[23]+=pair;
            }
        }
        int lvl=site_level(o);if(lvl<1)lvl=1;
        if(!IS_EVEN(x,y,z))continue;   /* packets never arm on odd cells */
        int vacBare=0;
        if(qVacFlight){
            /* truly empty even cell: nothing of its own to catch on
             * AND no odd matter on the 6 FACE channels (the odd
             * sublattice lives on faces — edge neighbors are same-
             * parity cells). grid_current reads the tick-start
             * snapshot: no sweep-order dependence under OpenMP. */
            vacBare=!o->mass&&(qWaveGuide||!o->heat);
            if(vacBare)for(int c2=0;c2<QChannels;c2++)
                if(o->incip[c2]||(o->winding[c2]>=(uint32_t)qCommitMin
                                 &&(!qWaveGuide||o->mass))){vacBare=0;break;}
            if(vacBare)for(int d=0;d<6;d++){
                int ni=nbr(x,y,z,QChannelVec[d][0],QChannelVec[d][1],QChannelVec[d][2]);
                if(grid_current[ni].mass){vacBare=0;break;}}
        }
        for(int c=0;c<QChannels;c++){
            /* OFFER BURST — each quantum on the conduit gets its own
             * negotiation this tick (catch roll salted per attempt so
             * the swarm isn't all-or-nothing; armed recomputed inside
             * so a dense swarm admits to cap then declines). Default 1
             * reproduces the legacy one-offer channel exactly. */
            /* in-flight helicity evolution (qParFlip): the carried
             * tag can invert en route — the arm below reads
             * n->packetPar THIS tick, so a flipped quantum presents
             * the 'forbidden' handedness at its very next vertex.
             * Per-hop rate, counted once per channel per tick — the
             * Majorana channel lives in flight, not at the vertex. */
            if(qParFlip&&n->packet[c]){
                /* in-flight helicity evolution — per-particle:
                 * expected flips this hop lambda = (n+*thrF +
                 * n-*thrR)/256 (each + quantum flips at thrF, each -
                 * at thrR); each event flips ONE quantum drawn from
                 * the population. The net parity does a birth-death
                 * walk that decoheres to the stationary ratio —
                 * a classical mixture, since the engine carries no
                 * amplitudes (per-channel register, per-particle
                 * semantics). */
                int np=n->packet[c],m=n->packetPar[c];
                int nf=(np+m)>>1,nr=np-nf;
                uint32_t thrF=(uint32_t)((qParFlip*qParAsym)>>7),
                         thrR=(uint32_t)((qParFlip*(256-qParAsym))>>7);
                uint32_t lam=(uint32_t)nf*thrF+(uint32_t)nr*thrR;
                uint32_t flips=(lam>>8)
                    +((rand_site(si,55+c)&255)<(lam&255));
                if(flips>(uint32_t)np)flips=np;
                for(uint32_t f=0;f<flips;f++){
                    uint32_t wp=(uint32_t)nf*thrF,tot=wp+(uint32_t)nr*thrR;
                    if(!tot)break;
                    if((uint32_t)(rand_site(si,88+c)&255)<wp*256/tot){
                        m-=2;nf--;nr++;}else{m+=2;nf++;nr--;}}
                if(m>np)m=np;if(m<-np)m=-np;
                if(m>127)m=127;if(m<-127)m=-127;
                n->packetPar[c]=(int8_t)m;}
            if(vacBare)continue;   /* lossless vacuum arms nothing —
             * bare cells hold no vertex for an offer to negotiate
             * with (the hidden site_level==1 catch, gated out) */
            for(int att=0;att<qArmBurst;att++){
            if(!n->packet[c])break;
            /* rail bypass: if THIS NODE carries a saturated rail,
             * arriving packets ride it — re-channeled onto the
             * node's most-committed member, skipping negotiation.
             * The rail condition is node-level: a stream packet can
             * arrive on any channel and still find the wire.
             * qRailSigma is the crossing-section: with probability
             * sigma/256 per hop the flux NEGOTIATES at the crossed
             * cell instead of riding sterile — the weak vertex. */
            if(qRailGate){
                int rc=-1;uint32_t rm=(uint32_t)qRailGate;
                for(int e2=0;e2<QChannels/2;e2++){
                    uint32_t mm=o->winding[2*e2]>o->winding[2*e2+1]
                             ?o->winding[2*e2]:o->winding[2*e2+1];
                    if(mm>rm){rm=mm;
                        rc=o->winding[2*e2]>o->winding[2*e2+1]?2*e2:2*e2+1;}
                }
                if(rc>=0&&(rand_site(si,75+c+att*32)&255)>=(uint32_t)qRailSigma){
                    if(rc!=c){pkn_merge(n,rc,n->packetNu[c],n->packet[c]);
                        uint32_t np=n->packet[rc]+n->packet[c];
                        if(np>255){/* u8 overflow would wrap to ~0 —
                             * the excess quanta thermalize at the
                             * merged nu instead of vanishing */
                            uint32_t over=np-255;
                            uint32_t h2=n->heat+over*n->packetNu[rc];
                            n->heat=(uint16_t)(h2>65535?65535:h2);
                            qEvents[52]+=over*n->packetNu[rc];
                            np=255;if(n->sat<255)n->sat++;}
                        n->packet[rc]=(uint8_t)np;
                        n->packetBorn[rc]=n->packetBorn[c];
                        n->packetPar[rc]=n->packetPar[c];
                        n->packetGen[rc]=n->packetGen[c];
                        if(IS_EDGE(c)&&IS_EDGE(rc))
                            n->packetFrame[rc-6]=n->packetFrame[c-6];
                        n->packet[c]=0;}
                    continue;
                }
            }
            /* axial catch (qAxialCatch): the offer meets the
             * absorber's committed record WHERE IT LANDS —
             * committed exchange on the arrival channel's own
             * pair raises that offer's catch level. The skeleton
             * is the polarizer: angle-selectivity falls out of
             * the cell's circulation record, no authored cos². */
            if(qAxialCatch){
                uint32_t wa=o->winding[c],wb=o->winding[c^1];
                uint32_t wm=wa<wb?wa:wb;
                lvl+=(int)(wm>>qAxialCatch);if(lvl>8)lvl=8;
            }
            if((rand_site(si,20+c+att*64)%qCatchGate)>=lvl)continue;   /* catch gate — per-quantum roll (att=0 keeps legacy salt) */
            uint32_t nu=n->packetNu[c]?n->packetNu[c]:1;
            /* OFF-SHELL arming: the nu%line resonance check moved to
             * CONFIRM. A virtual offer doesn't need the absorber's
             * gap to exert influence — only to settle (real energy
             * deposit still requires a real level). The standing
             * cloud is the field. */
            /* phase gate (qPhaseGate, qi3 effPhase port): the offer's
             * phase nu*age mod 256 must land within the site's
             * receptive window — else the transaction declines.
             * The 720 spinor register finally does work. */
            if(qPhaseGate){
                uint32_t age=((uint32_t)(qTick&255)-(uint32_t)n->packetBorn[c])&255;
                uint32_t op=(nu*age)&255;
                int d=(int)(o->phase&255)-(int)op;
                if(d<0)d=-d;if(d>128)d=256-d;
                if(d>qPhaseGate)continue;
            }
            int armed=0;
            for(int cc=0;cc<QChannels;cc++)armed+=n->incip[cc];
            /* charge-sign binding law: a node with net charge
             * declines SAME-sign arrivals early — two of the same
             * charge can't bind without an opposite present.
             * Opposite-sign arrivals keep full capacity (they
             * bind and neutralize). Neutral nodes unchanged. */
            int cap;
            int samesign=0;
            {
                int8_t pp=n->packetPar[c];
                samesign=pp&&n->charge&&((n->charge>0)==(pp>0));
                if(samesign)cap=qCapSame;
                else{
                    cap=qCapBase-((n->charge<0?-n->charge:n->charge)>>qCapShift);
                    if(cap<qCapSame)cap=qCapSame;
                }
            }
            /* BOUNDARY CONDITIONING (qBoundCond): a standing mode is
             * an open door for its own frequency — an arrival whose
             * nu matches the channel's held incipNu merges into the
             * mode WITHOUT spending a capacity permit. The skin's
             * spectral memory makes its own frequency transparent:
             * the surface learns the bath spectrum by keeping it. */
            int primed=0;
            if(qBoundCond&&armed>=cap&&n->incip[c]){
                uint8_t heard=INU(n,c);
                if(heard&&heard==(uint8_t)nu)primed=1;
            }
            if(armed>=cap&&!primed){
                /* DENSE-MEDIUM COLLISION (qNuSplit) — a declined
                 * arrival on a channel holding a mismatched mode
                 * repartitions nu with it BEFORE bouncing. This is
                 * where a gas actually lives: crowded cells keep
                 * declining, the packets keep flying, and every
                 * refusal is now also an energy exchange. Same
                 * conservation law as the sparse-path split: share
                 * bounded so both halves fit uint8, no heat. */
                if(qNuSplit&&((int)(rand_site(si,73)&255)<qNuSplit)
                   &&n->incip[c]==1&&n->incipNu[c]
                   &&n->incipNu[c]!=(uint8_t)nu){
                    /* exact 2-body exchange only: the shared register
                     * reprices the whole mode — for incip>1 the split
                     * minted/destroyed (h-1)*(share-u0) unbooked.
                     * share>=1 and nu'>=1: a 0 half reads nu||1 and
                     * mints 1 quantum. */
                    uint32_t pool=(uint32_t)INU(n,c)+(uint32_t)nu;
                    uint32_t lo=pool>256?pool-255:1,
                             hi=pool>255?255:pool-1;
                    uint32_t share=lo+((uint32_t)rand_site(si,74+c)
                                      %(hi-lo+1));
                    n->incipNu[c]=(qModeLedger
                        ?(uint8_t)share
                        :(uint8_t)((n->incipNu[c]&0x80)|share));
                    nu=(int)(pool-share);
                    qEvents[77]++;
                }
                qEvents[samesign?45:46]++;   /* ev45 = same-sign
                 * decline (the Coulomb repulsion signature),
                 * ev46 = baseline/congestion decline */
                if(qAttract&&(rand_site(si,93)&255)<qAttract){
                    /* ATTRACT — steer down the potential-well
                     * gradient: the retarded field carries the
                     * attractor's reach far past contact range, so a
                     * deep source wins over every local clump. Before
                     * the field diffuses out (all wells zero), fall
                     * back to contact density — mass + standing +
                     * in-flight occupation. Refusals curve radiation
                     * toward mass -> a potential well, not a mirror.
                     * ev67 */
                    uint32_t best=0;int bc=-1;
                    int wmax=0,wch=-1;
                    for(int k_=0;k_<12;k_++){
                        int c2=6+((k_+rand_site(si,70))%12);
                        const int8_t *v2=QChannelVec[c2];
                        const NodeState *tn=&grid_current[
                            nbr(x,y,z,v2[0],v2[1],v2[2])];
                        if(tn->sat)continue;   /* refuse saturated sink */
                        if(tn->well>wmax){wmax=tn->well;wch=c2;}
                    }
                    if(wmax>0){bc=wch;best=1;}
                    else for(int k_=0;k_<12;k_++){
                        int c2=6+((k_+rand_site(si,70))%12);
                        const int8_t *v2=QChannelVec[c2];
                        const NodeState *nb=&grid_current[
                            nbr(x,y,z,v2[0],v2[1],v2[2])];
                        if(nb->sat)continue;
                        uint32_t s=nb->mass;
                        for(int cc2=0;cc2<QChannels;cc2++)
                            s+=nb->incip[cc2]+nb->packet[cc2];
                        if(s>best){best=s;bc=c2;}
                    }
                    if(bc>=0&&best>0&&n->packet[bc]<255){
                        pkn_merge(n,bc,(uint32_t)nu,1);
                        n->packet[bc]++;
                        n->packetBorn[bc]=n->packetBorn[c];
                        n->packetGen[bc]=n->packetGen[c];
                        if(IS_EDGE(c)&&IS_EDGE(bc))
                            n->packetFrame[bc-6]=n->packetFrame[c-6];
                        n->packet[c]--;
                        qEvents[67]++;
                        continue;
                    }
                }
                if(REFLECT(si,c)){
                    /* REFLECTION — the offer returns down the mirror
                     * member of its own pair: the packet keeps its nu,
                     * the refuser takes a 2-unit recoil kick (absorb
                     * + re-emit). Degeneracy-pressure push: a packed
                     * field literally pushes back. ev53 */
                    int mc=c^1;
                    if(n->packet[mc]<255){
                        uint32_t rnu=qModeLedger?(uint32_t)nu
                                               :(nu>127?127u:(uint32_t)nu);
                        if(!qModeLedger&&nu>127){ /* legacy clip — book
                             * the excess instead of dropping it */
                            uint32_t h2=n->heat+(uint32_t)(nu-127);
                            n->heat=(uint16_t)(h2>65535?65535:h2);
                            qEvents[52]+=nu-127;}
                        pkn_merge(n,mc,rnu,1);
                        n->packet[mc]++;
                        n->packetBorn[mc]=n->packetBorn[c];
                        n->packetGen[mc]=n->packetGen[c];
                        if(IS_EDGE(c))
                            n->packetFrame[mc-6]=n->packetFrame[c-6];
                        int sgn=(c&1)?-1:1;
                        if(!route_catch_recoil(x,y,z,c>>1,sgn*2))
                            n->momentum[c>>1]+=sgn*2;
                        qEvents[53]++;
                        n->packet[c]--;
                        continue;
                    }
                }
                /* DECLINED — deflect to the freest channel: the packet
                 * bounces off the dense field to find another target
                 * rather than stacking inside it. Rotate the scan by
                 * a site+tick hash — a first-tie-wins loop on equally-
                 * free channels always picked ch6 (+1,+1,0): every
                 * decline jetted to the same corner (the lattice wind
                 * bug). A site-only hash just moves the jet to a
                 * per-site fixed direction — qTick salting spreads it
                 * over time too. */
                int fc=6;uint32_t fo=255;
                int rot=rand_site(si,70)%12;
                /* deflection target must be a transporting edge —
                 * scattering onto a face/corner register freezes the
                 * packet in a dead channel under the FCC gate.
                 * qDeflectAlign: parallel-transport deflection —
                 * prefer the 60-degree forward neighbors (dot=1),
                 * so wall declines route along the surface tangent
                 * instead of back-scattering. Falls back to the
                 * freest edge when the forward set is saturated. */
                if(qDeflectAlign){
                    const int8_t *vc=QChannelVec[c];
                    for(int k_=0;k_<12;k_++){
                        int c2=6+((k_+rot)%12);
                        const int8_t *v2=QChannelVec[c2];
                        if(vc[0]*v2[0]+vc[1]*v2[1]+vc[2]*v2[2]!=1)continue;
                        if(n->packet[c2]<fo){fo=n->packet[c2];fc=c2;}
                    }
                }
                if(fo==255||!qDeflectAlign){
                    for(int k_=0;k_<12;k_++){
                        int c2=6+((k_+rot)%12);
                        if(n->packet[c2]<fo){fo=n->packet[c2];fc=c2;}
                    }
                }
                int em=n->packet[fc]<255;
                if(em){pkn_merge(n,fc,(uint32_t)nu,1);n->packet[fc]++;}
                else{/* saturated: the declined quantum thermalizes
                      * whole — nu to heat, not 1 (unbooked loss) */
                     uint32_t h2=n->heat+(uint32_t)nu;
                     n->heat=(uint16_t)(h2>65535?65535:h2);
                     qEvents[52]+=nu;
                     if(n->sat<255)n->sat++;}
                n->packetFrame[fc-6]=
                    IS_EDGE(c)?n->packetFrame[c-6]:0;
                n->packet[c]--;
                /* DEFLECT RECOIL — the scatterer absorbs the incoming
                 * quantum on pair(c) and re-emits it on pair(fc):
                 * +sgn_c on axis c, -sgn_fc on axis fc. Degenerates
                 * cleanly: fc==c^1 is a bounce (2*sgn on one pair,
                 * matching the reflect arm), fc==c nets zero; a
                 * saturated fc thermalizes instead of re-emitting,
                 * so only the absorb component books. The last
                 * momentum sink — scattered flux now pushes too. */
                {int sA=(c&1)?-1:1,sB=(fc&1)?-1:1;
                 if(!route_catch_recoil(x,y,z,c>>1,sA))
                     n->momentum[c>>1]+=sA;
                 if(em&&!route_catch_recoil(x,y,z,fc>>1,-sB))
                     n->momentum[fc>>1]-=sB;}
                qEvents[30]++;
                continue;
            }
            /* ARBITRATION BEFORE STATE MUTATION — both merge gates
             * run before incipNu mixing so a declined offer leaves
             * no trace in the standing cloud's registers (a declined
             * arrival used to mutate incipNu[c] and double-credit
             * the nu>127 remainder to heat). */
            /* MERGE-ON-PHASE (qMergeGate) — the first law where two
             * transaction histories compare: when incipients already
             * stand at this node, the new offer's arrival phase
             * op=nu*age mod 256 is checked against each standing
             * incipient's frozen arrival phase (incipOp). If the whole
             * cloud is anti-phase, the offer thermalizes — relative
             * phase arbitrates who may join the field. In-phase: the
             * cloud admits. Same-path offers always agree (one path,
             * one phase); the gate only discriminates path difference. */
            int opn=((int)nu*(int)((qTick&255)-(uint32_t)n->packetBorn[c]))&255;
            if(qMergeGate&&armed&&o->mass>=qMergeMin){
                int aligned=0;
                for(int cc=0;cc<QChannels;cc++){
                    if(!o->incip[cc])continue;
                    int d=opn-(int)o->incipOp[cc];
                    if(d<0)d=-d;if(d>128)d=256-d;
                    if(d<=qMergeGate){aligned=1;break;}
                }
                if(!aligned){
                    if(REFLECT(si,c)){
                        int mc=c^1;
                        if(n->packet[mc]<255){
                            uint32_t rnu=qModeLedger?(uint32_t)nu
                                                   :(nu>127?127u:(uint32_t)nu);
                            if(!qModeLedger&&nu>127){
                                uint32_t h2=n->heat+(uint32_t)(nu-127);
                                n->heat=(uint16_t)(h2>65535?65535:h2);
                                qEvents[52]+=nu-127;}
                            pkn_merge(n,mc,rnu,1);
                            n->packet[mc]++;
                            n->packetBorn[mc]=n->packetBorn[c];
                            n->packetGen[mc]=n->packetGen[c];
                            if(IS_EDGE(c))
                                n->packetFrame[mc-6]=n->packetFrame[c-6];
                            int sgn=(c&1)?-1:1;
                            if(!route_catch_recoil(x,y,z,c>>1,sgn*2))
                                n->momentum[c>>1]+=sgn*2;
                            qEvents[53]++;
                            n->packet[c]--;
                            qEvents[50]++;
                            continue;
                        }
                    }
                    n->heat=(uint16_t)((n->heat+nu)>65535?65535:n->heat+nu);
                    qEvents[52]+=nu;   /* energy side of the decline */
                    n->packet[c]--;    /* consumed — a declined offer
                     * must not linger after its nu is credited */
                    qEvents[50]++;   /* phase-opposed decline */
                    continue;
                }
            }
            /* FRAME GATE (qFrameGate) — the conjugate-sheet arm of
             * merge arbitration: the arriving packet's carried 2O
             * frame is compared against every standing edge
             * incipient's frozen frame, dF = ref^-1 * in. The offer
             * thermalizes ONLY when EVERY compared incipient sits on
             * the conjugate sheet (dF == -e) — a 360-degree-rotated
             * history refuses to join the field it would cancel.
             * Any other relative rotation (dF a real group element,
             * not -e) is just a turned history and admits. This is a
             * double-cover gate, NOT an exact-match gate: the RW
             * discriminating arm is dF=-i (admits) vs dF=-e
             * (declines). Independent of op — isolates non-abelian
             * path memory from the phase gate. */
            if(qFrameGate&&armed&&o->mass>=qMergeMin&&IS_EDGE(c)){
                int seen=0,allConj=1;
                for(int cc=6;cc<18;cc++){
                    if(!o->incip[cc])continue;
                    seen=1;
                    if(M26CAY[M26INV[o->incipFrame[cc-6]]]
                             [n->packetFrame[c-6]]!=1)
                        {allConj=0;break;}
                }
                if(seen&&allConj){
                    n->heat=(uint16_t)((n->heat+nu)>65535?65535:n->heat+nu);
                    qEvents[52]+=nu;   /* energy side of the decline */
                    n->packet[c]--;
                    qEvents[50]++;   /* conjugate-sheet decline */
                    continue;
                }
            }
            /* weighted nu mixing: multiple offers on one channel
             * share incipNu — merge (count*old + new)/(count+1)
             * instead of overwriting, so the virtual layer's energy
             * is the real sum, not the last armer's. The remainder
             * thermalizes — nothing leaves the ledger. */
            if(qModeLedger){
                /* MODE PURITY — one channel holds ONE mode. Same-nu
                 * arrivals stack (boson-like sharing); off-resonant
                 * arrivals on an occupied channel reflect back to
                 * radiation with their FULL nu — conservative
                 * redistribution instead of spectral averaging.
                 * incipNu==0 marks a bookkeeping-only channel: the
                 * offer adopts it as a real mode (legacy merge
                 * semantics). */
                if(n->incip[c]&&n->incipNu[c]&&n->incipNu[c]!=(uint8_t)nu){
                    /* NU-SPLIT collision: pool the arrival's nu
                     * with the standing mode's per-quantum nu and
                     * repartition uniformly — a 2-body energy
                     * exchange. share range keeps BOTH halves in
                     * uint8 ([pool-255,255]), so conservation is
                     * exact and no heat is minted. The arrival then
                     * scatters on the mirror channel carrying its
                     * new nu — reflection WITH exchange. */
                    if(qNuSplit&&n->incip[c]==1
                       &&((int)(rand_site(si,71)&255)<qNuSplit)){
                        /* exact 2-body exchange ONLY: the shared-nu
                         * register reprices the whole standing mode,
                         * so for incip>1 the split minted/destroyed
                         * (h-1)*(share-u0) unbooked. share>=1,fly>=1
                         * — a 0 half reads nu||1 and mints 1. */
                        uint32_t pool=(uint32_t)INU(n,c)+(uint32_t)nu;
                        uint32_t lo=pool>256?pool-255:1,
                                 hi=pool>255?255:pool-1;
                        uint32_t share=lo+((uint32_t)rand_site(si,72+c)
                                          %(hi-lo+1));
                        uint32_t fly=pool-share;
                        n->incipNu[c]=(qModeLedger
                            ?(uint8_t)share
                            :(uint8_t)((n->incipNu[c]&0x80)|share));
                        /* the shared register can't hold the
                         * arrival's nu separately: reprice the pool
                         * (k*old - nu + fly)/k, remainder to heat */
                        {uint32_t k=n->packet[c];
                         int64_t tp=(int64_t)n->packetNu[c]*(int64_t)k
                                  +(int64_t)fly-(int64_t)nu;
                         if(tp<0)tp=0;
                         uint32_t nn=k?(uint32_t)(tp/k):0;
                         if(nn>255)nn=255;
                         uint64_t rem=(uint64_t)tp-(uint64_t)nn*k;
                         n->packetNu[c]=(uint8_t)nn;
                         if(rem){uint32_t h2=n->heat+(uint32_t)rem;
                             n->heat=(uint16_t)(h2>65535?65535:h2);
                             qEvents[52]+=rem;}}
                        qEvents[77]++;
                        continue;
                    }
                    if(REFLECT(si,c)){
                        int mc=c^1;
                        if(n->packet[mc]<255){
                            pkn_merge(n,mc,(uint32_t)nu,1);
                            n->packet[mc]++;
                            n->packetBorn[mc]=n->packetBorn[c];
                            n->packetGen[mc]=n->packetGen[c];
                            if(IS_EDGE(c))
                                n->packetFrame[mc-6]=n->packetFrame[c-6];
                            int sgn=(c&1)?-1:1;
                            if(!route_catch_recoil(x,y,z,c>>1,sgn*2))
                                n->momentum[c>>1]+=sgn*2;
                            qEvents[53]++;
                            n->packet[c]--;
                            qEvents[50]++;
                            continue;
                        }
                    }
                    n->heat=(uint16_t)((n->heat+nu)>65535?65535:n->heat+nu);
                    qEvents[52]+=nu;
                    n->packet[c]--;
                    qEvents[50]++;
                    continue;
                }
                /* Bookkeeping records (incip>0, incipNu==0) carry no
                 * energy — an arm must NOT stamp nu onto them (that
                 * repriced h records to +h*nu, the planckbath mint).
                 * Records clear like the !INU confirm path does;
                 * a stale nu on an EMPTIED channel likewise must not
                 * price the new arrival — always stamp fresh. */
                if(!n->incipNu[c])n->incip[c]=0;
                if(!n->incip[c])n->incipNu[c]=(uint8_t)nu;
            } else {
                uint32_t nnu=nu>127?127:nu;
                if(nu>127){uint32_t h2=n->heat+(nu-127);
                           n->heat=(uint16_t)(h2>65535?65535:h2);
                           qEvents[52]+=nu-127;}
                if(n->incip[c]){
                    uint32_t inu2=n->incipNu[c]&0x7f;
                    uint32_t tot=(uint32_t)inu2*n->incip[c]+nnu;
                    n->incipNu[c]&=0x80;
                    n->incipNu[c]|=(uint8_t)(tot/(n->incip[c]+1));
                    uint32_t r3=tot-(uint32_t)(n->incipNu[c]&0x7f)*(n->incip[c]+1);
                    if(r3){uint32_t h2=n->heat+r3;
                           n->heat=(uint16_t)(h2>65535?65535:h2);
                           qEvents[52]+=r3;}
                } else n->incipNu[c]=(uint8_t)nnu;
            }
            n->incip[c]++;TXN_WORK(n);   /* arming = table work */
            n->incipOp[c]=(uint8_t)opn;
            /* stim flag in bit7: an offer at the node's own loop gap
             * stimulates a downward transition instead of depositing.
             * Under qModeLedger incipNu is a full 8-bit mode register
             * — no flag; the gap is re-evaluated at confirm. */
            if(!qModeLedger&&nu==geo_gap(o,si))n->incipNu[c]|=0x80;
            n->incipBorn[c]=n->packetBorn[c];
            /* the offer samples ONE quantum's helicity from the
             * channel's mixture: + with prob n+/n — decoherence at
             * the vertex (no amplitudes, so the mixture is the state
             * and arming is the measurement). */
            {int np4=n->packet[c],m4=n->packetPar[c];
             n->incipPar[c]=(int8_t)(np4>0
                &&(rand_site(si,93+c)&255)<(uint32_t)(((np4+m4)>>1)*256/np4)
                ?1:-1);}
            n->incipGen[c]=n->packetGen[c];
            /* the standing offer freezes the arriving packet's 2O
             * sheet — the reference frame the merge gate measures
             * the next arrival against. */
            if(IS_EDGE(c))n->incipFrame[c-6]=n->packetFrame[c-6];
            n->packet[c]--;
            qEvents[5]++;
            }
        }
    PROC_NODES_END

    AUDIT_PH(4)
    /* Phase 3: CONFIRM — incipients armed LAST tick actualize: each
     * deposits its nu onto the arrival edge (matched, mA+nu<=160)
     * plus a feed to the dominant circulation axis (geometric
     * momentum — the vortex corrects absorbed momentum into its
     * spin). Arrival-full routes internally to the dominant/freest
     * edge; all-full sinks to charge (the thermalization path). */
    PROC_NODES
        NodeState *n=&grid_next[si],*o=&grid_current[si];
        /* ACK transit — returning confirms pull home like packets;
         * expiry delivers the measured reach to the emitter's edge
         * (the bond channel — its distance feeds emitted spectra). */
        for(int c=0;c<QChannels;c++){
            if(!IS_EVEN(x,y,z)){n->ack[c]=0;continue;}  /* ack rides the
             * even-sublattice transport graph like packets do */
            int up=nbr(x,y,z,-QChannelVec[c][0],-QChannelVec[c][1],-QChannelVec[c][2]);
            uint8_t a=grid_current[up].ack[c];
            if(!a){n->ack[c]=0;continue;}
            uint8_t ttl=grid_current[up].ackTtl[c],rtt=grid_current[up].ackRtt[c];
            if(ttl<=1){
                int reach=rtt>1?(int)(rtt>>1):1;
                int pb=(int)o->bondDist[c>>1];
                int dd=reach-pb;
                n->bondDist[c>>1]=(uint8_t)reach;qEvents[14]++;
                /* STRAIN-ENERGY CENSUS — each law's potential per bond:
                 * harmonic E = k*r^2/2 (k = qTension/16, so E = T*r^2>>5),
                 * string E = sigma*max(0, reach-slack) — the LINEAR
                 * potential of confinement (constant force because dE/dr
                 * = sigma, and what pair-produces on break). ev56 banks
                 * growth, ev57 releases contraction — the substrate's
                 * elastic energy inventory is now ledger-visible. */
                {
                    uint64_t eN=0,eO=0;
                    if(qTension){
                        eN+=(uint64_t)reach*reach*qTension>>5;
                        eO+=(uint64_t)pb*pb*qTension>>5;}
                    if(qString){
                        eN+=(uint64_t)qString*(reach>qSlack?reach-qSlack:0);
                        eO+=(uint64_t)qString*(pb>qSlack?pb-qSlack:0);}
                    if(eN>eO){
                        qEvents[56]+=eN-eO;
                        uint32_t b=n->strainBank+(eN-eO);
                        n->strainBank=(uint16_t)(b>65535?65535:b);
                    } else if(eO>eN){
                        qEvents[57]+=eO-eN;
                        uint32_t d=(uint32_t)(eO-eN);
                        n->strainBank=d>n->strainBank?0:n->strainBank-d;
                    }
                }
                /* TENSION (qTension): the bond stretched by dd hops —
                 * pull its two bend cells toward each other. For edge
                 * vec v=(a,b,0) the odd cells flanking the conduit sit
                 * at +(a,0,0) and +(0,b,0); their mutual axis is itself
                 * an edge vector, so each takes a kick toward the other
                 * on that pair — reciprocal contraction, measured not
                 * assumed. ev54 = stretch events. */
                if(qString&&reach>qSlack){
                    const int8_t *v=QChannelVec[2*(c>>1)];
                    int o1[3]={v[0],0,0},o2[3]={0,0,0};
                    if(v[0]&&v[1]){o1[0]=v[0];o2[1]=v[1];}
                    else if(v[0]&&v[2]){o1[0]=v[0];o2[2]=v[2];}
                    else{o1[1]=v[1];o2[2]=v[2];}
                    int kv[3]={o2[0]-o1[0],o2[1]-o1[1],o2[2]-o1[2]};
                    int m=-1;
                    for(int c2=6;c2<18;c2++){
                        const int8_t *w=QChannelVec[c2];
                        if(w[0]==kv[0]&&w[1]==kv[1]&&w[2]==kv[2]){m=c2;break;}
                    }
                    if(m>=0){
                        int ia=nbr(x,y,z,o1[0],o1[1],o1[2]),
                            ib=nbr(x,y,z,o2[0],o2[1],o2[2]);
                        int sgn=(m&1)?-1:1;
                        /* funded: each bend's kick spends banked strain */
                        int ka=qString>(int)n->strainBank?(int)n->strainBank:qString;
                        if(ka>0){n->strainBank-=ka;
                            grid_next[ia].momentum[m>>1]+=sgn*ka;qEvents[55]++;}
                        int kb=qString>(int)n->strainBank?(int)n->strainBank:qString;
                        if(kb>0){n->strainBank-=kb;
                            grid_next[ib].momentum[m>>1]-=sgn*kb;qEvents[55]++;}
                    }
                }
                if(qTension&&dd){
                    const int8_t *v=QChannelVec[2*(c>>1)];
                    int o1[3]={v[0],0,0},o2[3]={0,0,0};
                    if(v[0]&&v[1]){o1[0]=v[0];o2[1]=v[1];}
                    else if(v[0]&&v[2]){o1[0]=v[0];o2[2]=v[2];}
                    else{o1[1]=v[1];o2[2]=v[2];}
                    int kv[3]={o2[0]-o1[0],o2[1]-o1[1],o2[2]-o1[2]};
                    int m=-1;
                    for(int c2=6;c2<18;c2++){
                        const int8_t *w=QChannelVec[c2];
                        if(w[0]==kv[0]&&w[1]==kv[1]&&w[2]==kv[2]){m=c2;break;}
                    }
                    if(m>=0){
                        /* F = k*dd, BIDIRECTIONAL: stretch pulls the
                         * bend cells together, compression pushes them
                         * apart — dd IS the strain, qTension the
                         * spring constant (kick = dd*qTension>>4;
                         * tension=16 => k=1). */
                        int kick=dd*qTension>>4;
                        if(kick>127)kick=127; if(kick<-127)kick=-127;
                        int ia=nbr(x,y,z,o1[0],o1[1],o1[2]),
                            ib=nbr(x,y,z,o2[0],o2[1],o2[2]);
                        int sgn=(m&1)?-1:1;
                        int kabs=kick<0?-kick:kick;
                        int spend=kabs>(int)n->strainBank?(int)n->strainBank:kabs;
                        if(!spend)goto notension;
                        n->strainBank-=spend;
                        kick=kick<0?-spend:spend;
                        {grid_next[ia].momentum[m>>1]+=sgn*kick;
                         grid_next[ib].momentum[m>>1]-=sgn*kick;
                         qEvents[54]++;}
                        notension:;
                    }
                }
            }
            else{n->ack[c]=a;n->ackTtl[c]=ttl-1;n->ackRtt[c]=rtt;
                /* the answer paves the rail: redistribute 1 unit of
                 * committed winding from the node's freest channel
                 * onto the ack's return pair — conserved (transfer,
                 * not minting); each confirmed transaction lays
                 * track for the next stream. */
                int lo=-1;uint32_t lm=0xffff;
                for(int e2=0;e2<QChannels/2;e2++){
                    uint32_t mm=o->winding[2*e2]<o->winding[2*e2+1]
                             ?o->winding[2*e2]:o->winding[2*e2+1];
                    if(mm<lm){lm=mm;lo=2*e2;}
                }
                if(lo>=0&&o->winding[lo]>8){n->winding[lo]--;n->winding[c]++;}}
        }
        for(int c=0;c<QChannels;c++){
            uint32_t h=o->incip[c];
#ifdef M26_AUDIT
            uint64_t e0_=LE_(n);
#endif
            if(!h)continue;
            /* bookkeeping species (qRecoilLaw): hop-transit ledger
             * records are paperwork, not offers — the hop write
             * leaves incipNu==0, the signature of a record carrying
             * no energy. Clear them through the ledger without
             * gates, force, acks or thermalized expiry: the ledger
             * sees every crossing, paperwork is not an interaction. */
            if((qRecoilLaw||qModeLedger)&&!INU(o,c)){
                /* clear only records that are STILL bookkeeping in the
                 * staged state: if this tick's arm already swept the
                 * old records and stamped incipNu>0, n->incip[c] holds
                 * REAL priced offers — subtracting the stale pre-tick
                 * count h destroys them (loss) or wraps u8 (mint). */
                if(!n->incipNu[c])n->incip[c]=0;
#ifdef M26_AUDIT
                qAuditD[23]+=(int64_t)(LE_(n)-e0_);
#endif
                continue;
            }
            /* standing offers persist: an incipient is consumed only
             * when it CONFIRMS (decremented in the confirm branches
             * below). Unconfirmed offers stand for ~6 ticks — the
             * virtual layer has a lifetime, then expires. */
            uint8_t iage=(uint8_t)(qTick-o->incipBorn[c]);
            if(iage>qIncipTtl){
                n->incip[c]-=h;
                /* Landauer dust: erasing an unconfirmed offer costs
                 * heat — but the offer held REAL energy (the packet
                 * was consumed into it at arming), so the full h*nu
                 * thermalizes, not just the count. This was the
                 * last unbooked leak in the ledger. */
                uint32_t inu=INU(o,c);if(!inu)inu=1;
                if(qModeLedger){
                    /* RADIATIVE DECAY — an expired standing mode sheds
                     * its population as packets at the mode frequency
                     * on its own channel: mode->radiation is the second
                     * leg of detailed balance (arming is the first).
                     * packetBorn preserves the offer's epoch — the
                     * mode's phase clock resumes where it froze. */
                    radiate(n,c,inu,h,o->incipBorn[c],o->incipPar[c],
                            o->incipGen[c]);
#ifdef M26_AUDIT
                    qAuditD[24]+=(int64_t)(LE_(n)-e0_);
#endif
                    continue;
                }
                uint32_t ht=(uint32_t)n->heat+h*inu;
                n->heat=(uint16_t)(ht>65535?65535:ht);
                qEvents[52]+=(uint64_t)h*inu;
#ifdef M26_AUDIT
                qAuditD[24]+=(int64_t)(LE_(n)-e0_);
#endif
                continue;
            }
            if(qModeLedger&&qRungShift){
                /* RUNG CASCADE — an off-shell standing mode above its
                 * cell's ladder spacing sheds one rung per tick: the
                 * whole mode drops nu -> nu-line and emits its
                 * population as photons at `line` on its own channel.
                 * h*nu = h*(nu-line) + h*line — exact conservation,
                 * matter-mediated frequency conversion. Off-shell
                 * only (nu%line!=0): on-shell modes belong to the
                 * confirm. Terminates at nu<=line: an exact rung
                 * landing settles at the next confirm, a leftover
                 * remainder radiates at TTL. The emitted photons are
                 * on-shell BY CONSTRUCTION (nu=line) — the cascade
                 * feeds the ladder's own ground line. */
                /* live reads (grid_next): the pool's count and mode
                 * may already have moved this tick — repricing must
                 * pay rungs for the records actually staged, not the
                 * pre-tick snapshot. */
                uint32_t inu0=INU(n,c),hh=n->incip[c];
                uint32_t line2=((uint32_t)o->mass+(o->winding[c]>>2))>>2;
                if(line2<1)line2=1;
                if(inu0>line2&&(inu0%line2)!=0&&hh
                   &&(rand_site(si,90+c)&((1<<qRungShift)-1))==0){
                    n->incipNu[c]=(uint8_t)(inu0-line2);
                    /* ISOTROPIC emission — a standing mode is a
                     * non-propagating excitation; the shed rung
                     * radiates onto a random edge, not the armed
                     * channel (that's transmission, not decay). */
                    int ec=6+rand_site(si,91)%12;
                    radiate(n,ec,line2,hh,(uint32_t)qTick,o->incipPar[c],
                            o->incipGen[c]<255?o->incipGen[c]+1:255);
                    qEvents[66]+=(uint64_t)hh*line2;
#ifdef M26_AUDIT
                    qAuditD[25]+=(int64_t)(LE_(n)-e0_);
#endif
                    continue;
                }
            }
            uint8_t iv=o->incipNu[c];
            uint32_t nu=qModeLedger?(iv?iv:1):((iv&0x7f)?(iv&0x7f):1);
            int stim=qModeLedger?((int)nu==geo_gap(o,si)):(iv&0x80);
            if(stim){
                /* STIMULATED emission — the resonant offer triggers a
                 * downward transition: ONE clone + a rung shed (the
                 * laser analog — not a deposit). */
                n->incip[c]--;             /* confirmed — consume the offer */
                TXN_WORK(n);
                if(!n->bondTick)n->bondTick=(uint32_t)qTick;   /* binding birthday */
                uint32_t shed=site_unwind(x,y,z,si);
        if(shed)jrn(si,-1,61,(int32_t)shed);
                if(shed>=2){
                    /* LASER bookkeeping: the transition energy = the
                     * line — the emitted clone must carry nu (the
                     * resonant frequency), and the stimulator is NOT
                     * absorbed: it transmits. 1 in -> 2 out, funded by
                     * releasing `nu` winding from the committed state.
                     * Shed rungs until the release covers the line. */
                    uint32_t released=shed;
                    while(released<nu){
                        uint32_t s2=site_unwind(x,y,z,si);
                        if(!s2)break;
                        released+=s2;
                        jrn(si,-1,61,(int32_t)s2);
                    }
                    if(released>=nu){
                        /* fully funded: emit the pair — stimulator +
                         * clone — both at nu, both phase-locked to the
                         * offer's epoch (mutually coherent). Excess
                         * released -> heat. */
                        uint32_t rem2=released-nu;
                        if(rem2){
                            n->heat=(uint16_t)((n->heat+rem2)>65535?65535:(n->heat+rem2));
                            qEvents[52]+=rem2;
                        }
                        uint8_t cg=o->incipGen[c]<255
                                  ?(uint8_t)(o->incipGen[c]+1):255;
                        if(n->packet[c]){
                            uint32_t tot=(uint32_t)n->packetNu[c]*n->packet[c]+2*nu;
                            n->packetNu[c]=(uint8_t)(tot/(n->packet[c]+2));
                            uint32_t r3=tot-(uint32_t)n->packetNu[c]*(n->packet[c]+2);
                            n->heat=(uint16_t)((n->heat+r3)>65535?65535:(n->heat+r3));
                            qEvents[52]+=r3;
                            if(cg>n->packetGen[c])n->packetGen[c]=cg;
                        } else {n->packetNu[c]=(uint8_t)nu;
                                n->packetGen[c]=cg;}
                        PAR_MERGE(n,c,PAR_SIGN(n,c));
                        if(n->packet[c]<=253)n->packet[c]+=2;
                        else{/* u8 count cap — the short quantum's nu
                              * thermalizes instead of vanishing */
                             uint32_t sh=(n->packet[c]==254)?nu:2*nu;
                             uint32_t h2=(uint32_t)n->heat+sh;
                             n->heat=(uint16_t)(h2>65535?65535:h2);
                             qEvents[52]+=sh;n->packet[c]=255;}
                        n->packetBorn[c]=o->incipBorn[c];
                        qEvents[17]++;
                        /* clone recoil — the clone mints +nu forward
                         * momentum; Newton III books -nu on the
                         * emitter: the emitter is pushed TOWARD the
                         * stimulus source (gain-medium attraction).
                         * The stimulator transmits (its momentum was
                         * already in flight) — only the clone pays. */
                        {int pe=c>>1;int32_t *mp=&n->momentum[pe];
                         int32_t rk=(int32_t)nu;
                         if(c&1){if(*mp<(1<<30)-rk)(*mp)+=rk;}
                         else   {if(*mp>-(1<<30)+rk)(*mp)-=rk;}}
                    } else {
                        /* under-funded transition (near ground): the
                         * offer transmits, the partial release
                         * thermalizes — no gain below inversion. */
                        n->heat=(uint16_t)((n->heat+released)>65535?65535:(n->heat+released));
                        qEvents[52]+=released;
                        if(n->packet[c]){
                            uint32_t tot=(uint32_t)n->packetNu[c]*n->packet[c]+nu;
                            n->packetNu[c]=(uint8_t)(tot/(n->packet[c]+1));
                            uint32_t r3=tot-(uint32_t)n->packetNu[c]*(n->packet[c]+1);
                            n->heat=(uint16_t)((n->heat+r3)>65535?65535:(n->heat+r3));
                            qEvents[52]+=r3;
                            if(o->incipGen[c]>n->packetGen[c])
                                n->packetGen[c]=o->incipGen[c];
                        } else {n->packetNu[c]=(uint8_t)nu;
                                n->packetGen[c]=o->incipGen[c];}
                        PAR_MERGE(n,c,PAR_SIGN(n,c));
                        if(n->packet[c]<255)n->packet[c]++;
                        else{uint32_t h2=(uint32_t)n->heat+nu;
                             n->heat=(uint16_t)(h2>65535?65535:h2);
                             qEvents[52]+=nu;
                             if(n->sat<255)n->sat++;}
                        n->packetBorn[c]=o->incipBorn[c];
                    }
                } else {
                    if(n->packet[c]){
                        uint32_t tot=(uint32_t)n->packetNu[c]*n->packet[c]+nu;
                        n->packetNu[c]=(uint8_t)(tot/(n->packet[c]+1));
                        uint32_t r3=tot-(uint32_t)n->packetNu[c]*(n->packet[c]+1);
                        n->heat=(uint16_t)((n->heat+r3)>65535?65535:(n->heat+r3));
                        qEvents[52]+=r3;
                        if(o->incipGen[c]>n->packetGen[c])
                            n->packetGen[c]=o->incipGen[c];
                    } else {n->packetNu[c]=(uint8_t)nu;
                            n->packetGen[c]=o->incipGen[c];}
                    PAR_MERGE(n,c,PAR_SIGN(n,c));
                    if(n->packet[c]<255)n->packet[c]++;
                    else{uint32_t h2=(uint32_t)n->heat+nu;
                             n->heat=(uint16_t)(h2>65535?65535:h2);
                             qEvents[52]+=nu;
                             if(n->sat<255)n->sat++;}
                    n->packetBorn[c]=(uint8_t)qTick;
                }
#ifdef M26_AUDIT
                qAuditD[26]+=(int64_t)(LE_(n)-e0_);
#endif
                continue;
            }
            int arr=c>>1;
            for(uint32_t p=0;p<h;p++){
                uint32_t aA=n->winding[2*arr],bA=n->winding[2*arr+1];
                uint32_t mA=aA<bA?aA:bA;
                /* on-shell gate at CONFIRM: settling requires the
                 * offer's nu to match a real level — off-shell offers
                 * keep standing (influence, no deposit). */
                int line=((int)o->mass+((int)o->winding[c]>>2))>>2;
                if(line<1)line=1;
                /* qWaveGuide bit9 — ON-SHELL BATH TOP-UP: an
                 * off-shell offer within a wake-share tolerance
                 * (deficit <= line/4 — the co-propagating wake's
                 * largest plausible share) draws the deficit from
                 * local heat and settles at the full rung. The
                 * vacuum bath is the counterparty; SPLIT=0 stays
                 * intact (the offer still lands whole). ev89 =
                 * energy drawn; ev90 = starved confirms — the
                 * cold-vacuum falsifier. */
                if((qWaveGuide&512)
                   &&(nu<(uint32_t)line||(nu%(uint32_t)line)!=0)){
                    uint32_t deficit=
                        (uint32_t)line-(nu%(uint32_t)line);
                    if(deficit<=((uint32_t)line>>2)){
                        if(n->heat>=deficit){
                            n->heat=(uint16_t)(n->heat-deficit);
                            nu+=deficit;
                            #pragma omp atomic
                            qEvents[89]+=deficit;
                        }else{
                            #pragma omp atomic
                            qEvents[90]++;continue;}
                    }
                }
                if(nu%(uint32_t)line!=0||nu<(uint32_t)line)continue;
                if(qAlignGate){
                    /* helicity-selective acceptance on BONDED reach,
                     * not volatile winding dd — bondDist is written
                     * by confirmed-transaction ACKs and emission can't
                     * spend it: refuse offers on axes the node isn't
                     * already bonded into */
                    int mxd=1;
                    for(int e2=0;e2<13;e2++)
                        if(o->bondDist[e2]>mxd)mxd=o->bondDist[e2];
                    int mydd=o->bondDist[arr];
                    if(mydd*256<mxd*qAlignGate){
                        /* declined — don't let a refused offer clog
                         * the table: consume it and thermalize nu
                         * (active refusal, else the filter deadlocks) */
                        n->incip[c]--;
                        uint32_t ht2=(uint32_t)n->heat+nu;
                        n->heat=(uint16_t)(ht2>65535?65535:ht2);
                        qEvents[52]+=nu;
                        continue;
                    }
                }
                if(qParGate){
                    /* helicity selection: the offer's handedness must
                     * match the node's confirmed-bond chirality */
                    int8_t op=o->incipPar[c];
                    if(op&&n->bondPar&&((op>0)!=(n->bondPar>0))){
                        n->incip[c]--;         /* wrong helicity — decline */
                        /* the refusal ANSWERS: the declined offer is
                         * not pure heat — it emits a counter-parity
                         * recoil quantum on the RETURN channel (c^1):
                         * a sliver of flight carrying the refuser's
                         * charge back upstream. Each leg resolves
                         * locally from the arrival record, not a
                         * stored route — the recoil walks the offer's
                         * own trail home */
                        int8_t rc=(int8_t)(n->bondPar>0?1:-1);
                        int32_t cf=(int32_t)n->chargeFlight[c^1]+rc;
                        n->chargeFlight[c^1]=(int8_t)(cf>127?127:cf<-127?-127:cf);
                        /* qMaxwell: the minted counter-parity recoil
                         * arrives WITH its flux — Dirac string from
                         * this node, image credited on the rim */
                        if(qMaxwell&0x10)mx_mint(x,y,z,(int32_t)rc);
                        uint32_t fl=nu>4?nu>>2:1;
                        uint32_t mf=(uint32_t)n->massFlight[c^1]+fl;
                        if(mf>65535){mf=65535;if(n->sat<255)n->sat++;}
                        n->massFlight[c^1]=(uint16_t)mf;
                        uint32_t ht3=(uint32_t)n->heat+(nu-fl);
                        n->heat=(uint16_t)(ht3>65535?65535:ht3);
                        qEvents[52]+=nu-fl;
                        qEvents[82]++;   /* parity-gated declines */
                        jrn(si,-1,66,(int32_t)rc);   /* refusal recoil logged */
                        continue;
                    }
                }
                if(qMomentum){
                    /* boundary-selective confirm — the offer lands only
                     * where its channel exits into bare space. An
                     * interior offer STANDS (expires -> re-emits), so
                     * flux transposes at the edge instead of churning
                     * mid-body: momentum books where the quantum lands */
                    const int8_t *v=QChannelVec[c];
                    int nx=x+v[0],ny=y+v[1],nz=z+v[2];
                    QWRAP3(nx,ny,nz);
                    if(nx>=0&&nx<QWidth&&ny>=0&&ny<QHeight&&nz>=0&&nz<QDepth){
                        const NodeState *fn=&grid_current[(nz*QHeight+ny)*QWidth+nx];
                        uint32_t fa=fn->winding[c&~1],fb=fn->winding[c|1];
                        if((fa<fb?fa:fb)>=(uint32_t)qCommitMin)continue;   /* interior — keep flying */
                    }
                }
                if(mA+nu<=qConfirmCap){
                    n->incip[c]--;         /* confirmed — consume the offer */
                    TXN_WORK(n);
                    if(!n->bondTick)n->bondTick=(uint32_t)qTick;
                    /* the node's chirality accrues from its bonds */
                    if(o->incipPar[c]>0){if(n->bondPar<127)n->bondPar++;}
                    else if(o->incipPar[c]<0){if(n->bondPar>-127)n->bondPar--;}
                    /* charge PROVENANCE — the first established answer
                     * mints the dipole: the confirming node takes the
                     * offer's handedness as its charge, the opposite
                     * sign rides the conduit back upstream toward the
                     * offerer. +q/-q born at the handshake, summed 0 —
                     * charge is the record of an asymmetry a bond made,
                     * never a free register */
                    if(o->incipPar[c]){
                        int q2=(o->incipPar[c]>0?1:-1);
                        int32_t nc=(int32_t)n->charge+q2;
                        const int8_t *bv=QChannelVec[c];
                        int bxx=x-bv[0],byy=y-bv[1],bzz=z-bv[2];
                        QWRAP3(bxx,byy,bzz);
                        /* the pair mint is ATOMIC: if either endpoint
                         * can't hold its quantum neither is written —
                         * a bond can't mint a charge the ledger can't
                         * record (zero-sum preserved at saturation) */
                        int inr=nc<=32767&&nc>=-32767;
                        if(bxx>=0&&bxx<QWidth&&byy>=0&&byy<QHeight&&bzz>=0&&bzz<QDepth){
                            int bi=(bzz*QHeight+byy)*QWidth+bxx;
                            int32_t oc=(int32_t)grid_next[bi].charge-q2;
                            if(inr&&oc<=32767&&oc>=-32767){
                                n->charge=(int16_t)nc;
                                grid_next[bi].charge=(int16_t)oc;
                                grid_current[bi].charge=grid_next[bi].charge;
                                /* qMaxwell: the minted +- pair gets
                                 * its connecting flux — -q2 at bi,
                                 * +q2 at si = a current bi->si */
                                if(qMaxwell&0x10)
                                    dep_hop_J(bxx,byy,bzz,bv,
                                              q2*MQ_SCALE);
                            }
                        }
                    }
                    /* an offer absorbed into structure pushes it the
                     * way the packet was travelling — force on the
                     * momentum register (F=dp/dt: only force writes).
                     * qRecoilLaw=N: funded species-aware impulse —
                     * kick = nu>>N, p=E/c quantized — and DEBITED from
                     * the structure deposit below (nuIn): the absorbed
                     * energy splits between impulse and record instead
                     * of minting both. nu<2^N lands softly (kick=0 —
                     * sub-quantum offers book no force). */
                    int kick=qRecoilLaw?(int)(nu>>qRecoilLaw):1;
                    uint32_t nuIn=nu-(uint32_t)kick;
                    /* kick energy leaves the ledgered registers into
                     * the kinematic momentum register — book the
                     * dedicated sink (NOT ev44, which is strictly
                     * the heat drain wave-guide closes its books on) */
                    #pragma omp atomic
                    qKickSink+=kick;
                    {int pe=c>>1;
                     if(!route_catch_recoil(x,y,z,pe,(c&1)?-kick:kick)){
                         int32_t *mp=&n->momentum[pe];
                         if(c&1){if(*mp>-(1<<30)+kick)(*mp)-=kick;}
                         else   {if(*mp<(1<<30)-kick)(*mp)+=kick;}}}
                    if(qSpecMem&&p==h-1&&nuIn&&!n->incip[c]
                       &&(rand_site(si,211+c)&255)<qSpecMem){
                        /* SPECTRAL MEMORY — the heard line stands as a
                         * pending mode instead of depositing to
                         * winding: the offer's post-kick nu holds on
                         * the offer table as incipNu. Conserved by
                         * deferral — an off-shell heard line stands
                         * until TTL radiates the echo at its own nu
                         * (the object re-emits the frequencies it
                         * absorbed); if the node's ladder drifts to
                         * nu the next confirm internalizes it. The
                         * impulse/provenance above already booked —
                         * only the energy's STORAGE changed, and the
                         * stored nu is redshifted by the kick. ev71 */
                        n->incip[c]=1;
                        n->incipNu[c]=(uint8_t)(nuIn>255?255:nuIn);
                        n->incipBorn[c]=(uint8_t)qTick;
                        n->incipPar[c]=o->incipPar[c];
                        n->incipOp[c]=0;
                        n->incipGen[c]=o->incipGen[c];
                        qEvents[71]++;
                    } else {
                    /* direction-aware deposit: qDirBias (0-256) biases
                     * the pair toward the packet's arrival channel —
                     * the offer carries a direction bit; transducing it
                     * converts linear momentum into circulation.
                     * qDirBias=0 = symmetric (momentum shredder).
                     * qVolShare (0-256): a fraction of the deposit is
                     * answered by the node's whole flow — distributed
                     * to the two most-committed edges (the node's
                     * active axes) rather than the arrival pair. The
                     * bound structure absorbs volumetrically: energy
                     * follows the node's own routing, not just the
                     * arrival channel. */
                    uint32_t share=((uint32_t)nuIn*qVolShare)>>8;
                    uint32_t cnu=qChainShare?((uint32_t)nuIn*qChainShare)>>8:0;
                    uint32_t dep=nuIn-share;  /* cnu is funded by the
                     * rail toll (winding), not carved from dep */
                    /* signed qDirBias: >0 biases toward the travel
                     * direction (c, momentum forward); <0 biases
                     * toward the OFFERER (c^1, the response riding
                     * back upstream — like the ack). */
                    int32_t b=(int32_t)dep*qDirBias;
                    uint32_t bias=(uint32_t)(b<0?-b:b)>>8,half=dep>>1;
                    if(bias>half)bias=half;   /* clamp only — the
                     * split already writes dep total either way;
                     * the excess is phantom fraction, NOT lost
                     * energy (booking it to heat minted +0.03%). */
                    /* carried parity sets the deposit's circulation
                     * SIGN — +Par must land as +dd (even member),
                     * -Par as -dd (odd member), on ANY arrival
                     * channel. Deposit-to-member, not direction —
                     * odd-channel packets previously flipped the
                     * sign (substrate chirality bug). */
                    int ipar=o->incipPar[c];
                    int fwd=ipar>0?!(c&1):ipar<0?(c&1):(qDirBias>=0);
                    n->winding[fwd?c:c^1]+=dep-half+bias;
                    n->winding[fwd?c^1:c]+=half-bias;
                    /* momentum conservation: the absorbed quantum's
                     * momentum becomes the knot's momentum — massFlight
                     * gains the arrival direction (radiation pressure).
                     * qRecoilLaw: FUNDED photoevaporation — the ejected
                     * quantum is the node's OWN mass, debited from the
                     * reservoir. Massless nodes can't be pushed:
                     * radiation pressure accelerates only what has
                     * mass to lose. Locally = radiation-driven mass
                     * transport; at scale = the downwind shadow. */
                    if(qRecoilLaw){
                        if(n->mass){n->mass--;n->massFlight[c]++;}
                    } else {
                        n->massFlight[c]+=1;
                    }
                    if(share){
                        int t1=-1,t2=-1;uint32_t m1=0,m2=0;
                        for(int e2=0;e2<QChannels/2;e2++){
                            if(e2==arr)continue;
                            uint32_t m2_=n->winding[2*e2]<n->winding[2*e2+1]
                                       ?n->winding[2*e2]:n->winding[2*e2+1];
                            if(m2_>m1){m2=m1;t2=t1;m1=m2_;t1=e2;}
                            else if(m2_>m2){m2=m2_;t2=e2;}
                        }
                        if(t1>=0){
                            /* direction-following: the share deposits
                             * onto each target edge's DOMINANT member —
                             * it reinforces the local circulation's
                             * sign rather than shredding it. The
                             * volumetric share carries direction,
                             * not just volume. */
                            uint32_t s1=(t2>=0&&m1+m2>0)?(share*m1)/(m1+m2):share;
                            int m_=n->winding[2*t1]>n->winding[2*t1+1]?0:1;
                            n->winding[2*t1+m_]+=s1;
                            if(t2>=0){
                                uint32_t s2=share-s1;
                                int m2_=n->winding[2*t2]>n->winding[2*t2+1]?0:1;
                                n->winding[2*t2+m2_]+=s2;
                            }
                        }
                    }
                    /* offer-chaining (qChainShare): the confirmed
                     * transaction re-offers a share of nu on the node's
                     * dominant-dd channel — the signal hops along the
                     * structure's own rail instead of stopping at the
                     * node. Moving toward an established offer does
                     * more work than forging new structure. */
                    if(cnu){
                        int dch=-1;int32_t dm=0;
                        for(int e2=0;e2<QChannels/2;e2++){
                            int32_t d2=eff_dd(n,e2);
                            if(d2>dm){dm=d2;dch=2*e2;}else if(-d2>dm){dm=-d2;dch=2*e2+1;}
                        }
                        if(dch>=0){
                            /* rail toll: the chained re-offer draws
                             * only the SURPLUS above the pair's
                             * committed floor — the structural bond
                             * (min(a,b)) is protected, the imbalance
                             * margin pays for the re-offer. Riding
                             * the rail costs traffic, not topology. */
                            uint32_t floor_=n->winding[dch]<n->winding[dch^1]
                                          ?n->winding[dch]:n->winding[dch^1];
                            uint32_t surplus=n->winding[dch]>floor_
                                           ?n->winding[dch]-floor_:0;
                            uint32_t toll=(uint32_t)cnu>surplus?surplus:(uint32_t)cnu;
                            if(toll>0){
                                n->winding[dch]-=toll;
                                /* conserve the shared nu register:
                                 * mixing a new packet into occupied
                                 * traffic average-weights nu instead
                                 * of overwriting (count*nu ≈ preserved). */
                                uint32_t tn=toll>127?127:toll;
                                if(n->packet[dch]){
                                    uint32_t tot=(uint32_t)n->packetNu[dch]*n->packet[dch]+tn;
                                    n->packetNu[dch]=(uint8_t)(tot/(n->packet[dch]+1));
                                    uint32_t rem=tot-(uint32_t)n->packetNu[dch]*(n->packet[dch]+1);
                                    n->heat=(uint16_t)((n->heat+rem)>65535?65535:(n->heat+rem));
                                    qEvents[52]+=rem;
                                } else n->packetNu[dch]=(uint8_t)tn;
                                PAR_MERGE(n,dch,(dch&1)?-1:1);
                                if(n->packet[dch]<255)n->packet[dch]++;
                                else{n->heat+=tn;qEvents[52]+=tn;}   /* chain-share cap —
                                 * a u8 wrap would wipe 256 packets;
                                 * the chained energy thermalizes */
                                n->packetBorn[dch]=(uint8_t)qTick;
                                {uint8_t g2=o->incipGen[c]<255
                                     ?(uint8_t)(o->incipGen[c]+1):255;
                                 if(n->packet[dch]==1||g2>n->packetGen[dch])
                                     n->packetGen[dch]=g2;}
                            }
                        }
                    }
                    /* charge-response — the dominant directed edge
                     * feeds from the absorbed momentum (magnitude-
                     * dependent push). */
                    int de=-1,dsgn=1;int32_t dd=0;
                    for(int e2=0;e2<QChannels/2;e2++){
                        int32_t d2=eff_dd(n,e2);
                        int32_t a2=d2<0?-d2:d2;
                        if(a2>dd){dd=a2;de=e2;dsgn=d2<0?-1:1;}
                    }
                    if(de>=0){
                        int32_t feed=(dd*nuIn)>>9;
                        /* conserving: the feed REDIRECTS deposited
                         * energy — taken from the biased arrival
                         * member (src), added to the dominant member
                         * (was: signed argmax + even member only — a
                         * +dd-only ratchet that biased every feed +). */
                        int src=fwd?c:c^1;
                        uint32_t f2=(uint32_t)feed>n->winding[src]?n->winding[src]:(uint32_t)feed;
                        n->winding[src]-=f2;
                        n->winding[2*de+(dsgn<0)]+=f2;
                    }
                    }   /* end spectral-memory else */
                } else {
                    /* arrival edge full — route internally: dominant
                     * directedness first (circulation axis), else the
                     * freest edge (the corner). */
                    /* qRecoilLaw: an internally-routed offer still
                     * LANDS — the absorption event happened, so the
                     * transaction closes (consume) and the impulse
                     * books (nu>>N funded, debited from the deposit
                     * like any landing). Momentum belongs to the
                     * absorption event, not to which edge the energy
                     * settles on. Legacy law: the offer stands and
                     * re-deposits every tick until TTL — a repeat
                     * mint kept only for baseline comparison. */
                    uint32_t nuIn2=nu;
                    if(qRecoilLaw){
                        n->incip[c]--;         /* landed — consume */
                        TXN_WORK(n);
                        int kick=(int)(nu>>qRecoilLaw);
                        int pe=c>>1;
                        if(!route_catch_recoil(x,y,z,pe,(c&1)?-kick:kick)){
                            int32_t *mp=&n->momentum[pe];
                            if(c&1){if(*mp>-(1<<30)+kick)(*mp)-=kick;}
                            else   {if(*mp<(1<<30)+kick)(*mp)+=kick;}}
                        nuIn2=nu-(uint32_t)kick;
                        #pragma omp atomic
                        qKickSink+=kick;
                    }
                    int fe=-1;int32_t dd=0;
                    int rot2=(x+y+z+si)%13;
                    for(int k_=0;k_<QChannels/2;k_++){
                        int e2=(k_+rot2)%13;
                        int32_t d2=eff_dd(n,e2);
                        int32_t a2=d2<0?-d2:d2;
                        uint32_t m2=n->winding[2*e2]<n->winding[2*e2+1]?n->winding[2*e2]:n->winding[2*e2+1];
                        if(a2>dd&&m2<(uint32_t)qSat){dd=a2;fe=e2;}
                    }
                    uint32_t fm=999;
                    for(int k_=0;k_<QChannels/2&&fe<0;k_++){
                        int e2=(k_+rot2)%13;
                        uint32_t m2=n->winding[2*e2]<n->winding[2*e2+1]?n->winding[2*e2]:n->winding[2*e2+1];
                        if(m2<(uint32_t)qSat&&m2<fm){fm=m2;fe=e2;}
                    }
                    if(fe<0){
                        /* charge is NOT a ledgered register — sinking
                         * nuIn2 there destroyed the offer's energy
                         * outright. Thermalize to heat (counted) and
                         * keep the charge bump as the event record. */
                        uint32_t hf=(uint32_t)n->heat+nuIn2;
                        n->heat=(uint16_t)(hf>65535?65535:hf);
                        qEvents[52]+=nuIn2;
                        int32_t ch0=n->charge;
                        int32_t ch=(int32_t)n->charge+(int32_t)nuIn2;
                        n->charge=(int16_t)(ch>32767?32767:ch);
                        /* qMaxwell: thermalized charge mints WITH its
                         * field — Dirac string + rim image credit */
                        if(qMaxwell&0x10)
                            mx_mint(x,y,z,(int32_t)n->charge-ch0);
                        continue;
                    }
                    /* the offer's nuIn2 is a TOTAL across the pair —
                     * depositing nuIn2 to EACH lane booked 2*nuIn2
                     * (the "nu per lane" convention belongs to the
                     * mass-emit debit at ~7330; the ledger counts
                     * packets at nu, so per-lane deposit mints +nuIn2
                     * per internally-routed confirm — the dominant
                     * planckbath closed-box leak). qWearSplit's halved
                     * form WAS the conserving one; it is now the only
                     * form. */
                    {uint32_t dep=nuIn2>>1;
                     n->winding[2*fe]+=dep;n->winding[2*fe+1]+=dep;
                     if(nuIn2&1){uint32_t h2=(uint32_t)n->heat+1;
                         n->heat=(uint16_t)(h2>65535?65535:h2);}}
                }
            }
            qEvents[3]+=h;qEvents[16]+=(uint64_t)h*nu;
            /* the ACK returns home: tau = the offer's transit, the
             * ack walks back ttl hops carrying rtt — expiry at the
             * emitter's edge delivers the measured distance. */
            {
                int tau=((int)qTick-(int)o->incipBorn[c])&255;
                if(tau>40)tau=40;
                if(tau<1)tau=1;
                int oc=c^1;
                n->ack[oc]+=1;n->ackTtl[oc]=(uint8_t)tau;
                n->ackRtt[oc]=(uint8_t)(2*tau);
            }
#ifdef M26_AUDIT
            qAuditD[28]+=(int64_t)(LE_(n)-e0_);
#endif
        }
    PROC_NODES_END

    AUDIT_PH(5)
    /* Phase 4: winding conduction — the bound state's circulation
     * transferring to neighbors. OVER-PRESSURE ROUTING at 0.1fm:
     * a saturated core shunts excess outward (the interior staying
     * fluid, not crystallizing at 128). Reads current, writes next;
     * cross-node adds are atomic (pull-model refactor is the
     * atomic-free upgrade). */
    PROC_NODES
        NodeState *o=&grid_current[si];
        uint32_t sent[26]={0};   /* per-node outgoing tally — clamps
         * read grid_current−sent, NOT grid_next: incoming pushes from
         * earlier-swept neighbors must not count as sendable, else
         * conduction cascades in sweep order (the +x wind bug). */
        for(int e=0;e<QChannels/2;e++){
            uint32_t a=o->winding[2*e],b=o->winding[2*e+1];
            /* direction transport (qDdShift): an imbalanced edge's
             * excess pushes along its own channel — the dd the
             * direction-aware deposit wrote rides forward.
             * 0 = off (balanced pairs only, the original rule). */
            if(a!=b){
                /* effective imbalance: committed winding + held-offer
                 * parity weight — a standing offer steers conduction
                 * as if it were committed imbalance. Influence writes
                 * circulation through the node's own redistribution;
                 * the transfer is still clamped to real winding. */
                int32_t ed=eff_dd(o,e);
                int big=ed>0?2*e:2*e+1;
                uint32_t ex=ed>0?(uint32_t)ed:(uint32_t)-ed;
                /* impedance gate: probe the forward neighbor's committed
                 * pair — a bend exists only where straight conduction
                 * meets saturation. No macro-awareness, just refusal. */
                const int8_t *vb=QChannelVec[big];
                int ni=nbr(x,y,z,vb[0],vb[1],vb[2]);
                uint32_t rm=grid_current[ni].winding[2*e]<grid_current[ni].winding[2*e+1]
                          ?grid_current[ni].winding[2*e]:grid_current[ni].winding[2*e+1];
                if(!qDdShift||rm<(uint32_t)qSat){
                    if(qDdShift>=1){
                        uint32_t dk=ex>>qDdShift;
                        uint32_t dav=o->winding[big]-sent[big];
                        if(dav>grid_next[si].winding[big])dav=grid_next[si].winding[big];
                        if(dk>dav)dk=dav;
                        if(dk){
                            #pragma omp atomic
                            grid_next[ni].winding[big]+=dk;
                            grid_next[si].winding[big]-=dk;
                            sent[big]+=dk;
                        }
                    }
                    continue;
                }
                /* blocked: parallel transport — the projected share
                 * (dot=1 => cos60) rotates onto aligned edges; the
                 * remainder sheds as a packet continuing straight —
                 * curvature costs radiation, the discrete
                 * synchrotron tax. */
                if(qBendShift>=1){
                    for(int e2=0;e2<QChannels/2;e2++){
                        if(e2==e)continue;
                        int d0=vb[0]*QChannelVec[2*e2][0]+vb[1]*QChannelVec[2*e2][1]+vb[2]*QChannelVec[2*e2][2];
                        int d1=vb[0]*QChannelVec[2*e2+1][0]+vb[1]*QChannelVec[2*e2+1][1]+vb[2]*QChannelVec[2*e2+1][2];
                        int t=d0>d1?2*e2:2*e2+1,w=d0>d1?d0:d1;
                        if(w<=0)continue;
                        uint32_t s=(ex*(uint32_t)w)>>qBendShift;
                        uint32_t sav=o->winding[big]-sent[big];
                        if(sav>grid_next[si].winding[big])sav=grid_next[si].winding[big];
                        if(s>sav)s=sav;
                        if(!s)continue;
                        grid_next[si].winding[t]+=s;
                        grid_next[si].winding[big]-=s;
                        sent[big]+=s;
                    }
                }
                if(qRadShift>=1){
                    uint32_t rad=ex>>qRadShift;
                    uint32_t rav=o->winding[big]-sent[big];
                    if(rav>grid_next[si].winding[big])rav=grid_next[si].winding[big];
                    if(rad>rav)rad=rav;
                    if(rad){
                        grid_next[si].winding[big]-=rad;
                        sent[big]+=rad;
                        /* the quantum's nu carries rad — the u8 nu cap
                         * and the u8 count cap each thermalize their
                         * clipped share instead of dropping it */
                        uint32_t rnu=rad>255?255:rad;
                        if(rad>rnu){
                            uint32_t h2=grid_next[si].heat+(rad-rnu);
                            grid_next[si].heat=(uint16_t)(h2>65535?65535:h2);
                            qEvents[52]+=rad-rnu;}
                        if(grid_next[si].packet[big]<255){
                            pkn_merge(&grid_next[si],big,rnu,1);
                            grid_next[si].packet[big]++;
                        }else{uint32_t h2=grid_next[si].heat+rnu;
                            grid_next[si].heat=(uint16_t)(h2>65535?65535:h2);
                            qEvents[52]+=rnu;
                            if(grid_next[si].sat<255)grid_next[si].sat++;}
                        PAR_MERGE(&grid_next[si],big,PAR_SIGN(o,big));
                        qEvents[33]+=rad;
                    }
                }
                continue;
            }
            /* Meissner lock: committed balanced structure
             * (commitMin..127) is STRUCTURE, not free field — it
             * does not gradient-descend into the vacuum. Dust below
             * commitMin still relaxes; saturated pairs >=128 bleed
             * only the over-pressure excess, settling at ~128 —
             * right at the Phase 7 fracture gate. */
            if(a >= (uint32_t)qCommitMin && a < (uint32_t)qSat)continue;
            uint32_t k=(a>=(uint32_t)qSat)?(a-(qSat-1))>>3:a>>3;
            /* UNDERFLOW GUARD: deductions write grid_next but reads
             * saw grid_current — when several edges drain one node in
             * a tick, next can already be lower than current. Clamp
             * the deduction to what's actually staged (a uint16 wrap
             * to ~65k minted the conduction flood). */
            uint32_t av0=o->winding[2*e]-sent[2*e],av1=o->winding[2*e+1]-sent[2*e+1];
            if(av0>grid_next[si].winding[2*e])  av0=grid_next[si].winding[2*e];
            if(av1>grid_next[si].winding[2*e+1])av1=grid_next[si].winding[2*e+1];
            uint32_t avail=av0<av1?av0:av1;
            if(k>avail)k=avail;
            if(!k)continue;
            sent[2*e]+=k;sent[2*e+1]+=k;
            /* gradient descent: probe BOTH neighbors on the pair's
             * axis and push toward the freer side — the old rule
             * always pushed the + member's direction, a systematic
             * +x/+y/+z flux (the lattice wind). Tie breaks by node
             * hash so equal-freedom axes don't favor +. */
            int niP=nbr(x,y,z,QChannelVec[2*e][0],QChannelVec[2*e][1],QChannelVec[2*e][2]);
            int niM=nbr(x,y,z,QChannelVec[2*e+1][0],QChannelVec[2*e+1][1],QChannelVec[2*e+1][2]);
            uint32_t mP=grid_current[niP].winding[2*e]<grid_current[niP].winding[2*e+1]
                       ?grid_current[niP].winding[2*e]:grid_current[niP].winding[2*e+1];
            uint32_t mM=grid_current[niM].winding[2*e]<grid_current[niM].winding[2*e+1]
                       ?grid_current[niM].winding[2*e]:grid_current[niM].winding[2*e+1];
            int ni=(mP<mM)?niP:(mP>mM)?niM:(((x+y+z+si)&1)?niP:niM);
            int nx=(x+QChannelVec[ni==niP?2*e:2*e+1][0])&QMaskX,
                ny=(y+QChannelVec[ni==niP?2*e:2*e+1][1])&QMaskY,
                nz=(z+QChannelVec[ni==niP?2*e:2*e+1][2])&QMaskZ;
            uint32_t mn=mP<mM?mP:mM;
            if(mn>=(uint32_t)qSat){
                /* over-pressure shunt — the saturated recipient routes
                 * the excess to its own freest neighbor (the core not
                 * crystallizing, the knot's perimeter draining). */
                int fo=-1;uint32_t fr=128;
                /* rotated scan order — a first-tie-wins loop on a
                 * symmetric knot always picks channel 0 (+x), the
                 * lattice wind. Rotate by site+tick hash so ties
                 * break isotropically per site over time, not just
                 * across the ensemble. */
                int rot=rand_site(si,71)%13;
                for(int k_=0;k_<QChannels/2;k_++){
                    int e2=(k_+rot)%13;
                    int ni2=nbr(nx,ny,nz,QChannelVec[2*e2][0],QChannelVec[2*e2][1],QChannelVec[2*e2][2]);
                    uint32_t m2=grid_current[ni2].winding[2*e2]<grid_current[ni2].winding[2*e2+1]
                               ?grid_current[ni2].winding[2*e2]:grid_current[ni2].winding[2*e2+1];
                    if(m2<fr){fr=m2;fo=e2;}
                }
                if(fo>=0){
                    int ni3=nbr(nx,ny,nz,QChannelVec[2*fo][0],QChannelVec[2*fo][1],QChannelVec[2*fo][2]);
                    grid_next[si].winding[2*e]-=k;grid_next[si].winding[2*e+1]-=k;
                    TXN_WORK(&grid_next[si]);
                    #pragma omp atomic
                    grid_next[ni3].winding[2*fo]+=k;
                    #pragma omp atomic
                    grid_next[ni3].winding[2*fo+1]+=k;
                    /* charge rides the transfer — routed winding
                     * displaces the node's charge share (the induced-
                     * dipole path: asymmetric routing polarizes). */
                    int32_t cq=(int32_t)grid_next[si].charge>>qChargeShed;
                    grid_next[si].charge-=cq;
                    #pragma omp atomic
                    grid_next[ni3].charge+=cq;
                    /* qMaxwell: the 2-link re-route si->(n)->ni3 is a
                     * real current — deposit both legs */
                    if((qMaxwell&0x10)&&cq){
                        dep_hop_J(x,y,z,
                            QChannelVec[ni==niP?2*e:2*e+1],cq*MQ_SCALE);
                        dep_hop_J(nx,ny,nz,QChannelVec[2*fo],cq*MQ_SCALE);}
                }
            } else {
                uint32_t room=(uint32_t)qSat-mn;if(k>room)k=room;
                if(k>=8){
                    grid_next[si].winding[2*e]-=k;grid_next[si].winding[2*e+1]-=k;
                    TXN_WORK(&grid_next[si]);
                    #pragma omp atomic
                    grid_next[ni].winding[2*e]+=k;
                    #pragma omp atomic
                    grid_next[ni].winding[2*e+1]+=k;
                    /* charge rides the winding transfer */
                    int32_t cq=(int32_t)grid_next[si].charge>>qChargeShed;
                    grid_next[si].charge-=cq;
                    #pragma omp atomic
                    grid_next[ni].charge+=cq;
                    if((qMaxwell&0x10)&&cq)
                        dep_hop_J(x,y,z,
                            QChannelVec[ni==niP?2*e:2*e+1],cq*MQ_SCALE);
                }
            }
        }
    PROC_NODES_END

    AUDIT_PH(6)
    /* Phase 5: phase-sync — DECOUPLED at 0.1fm. A fast-pass
     * relaxation (~10 iters) lets the phase field reach equilibrium
     * across a ~10-node bound state before the next mechanical tick.
     * Pull-model: each node averages its neighbors' pull (unique
     * writer — no atomics). Reads next (post-carry), writes next. */
    PROC_NODES
        if(qPhaseSync){
            NodeState *n=&grid_next[si];
            if(qPhaseAdv&&node_live(n)){
                int armed=0;
                for(int cc=0;cc<QChannels;cc++)armed+=n->incip[cc];
                int cap=qMassCap?(int)((n->mass*(uint32_t)qMassCap)>>4):qWorkCap;
                int free_=cap-armed-n->txnWork;if(free_<0)free_=0;
                phaseA[si]=(n->phase+(uint32_t)free_*qPhaseAdv)&511;
                n->localTime+=(uint32_t)free_*qPhaseAdv;   /* tau: proper time */
            } else phaseA[si]=n->phase;
            n->workAge+=n->txnWork;
        }
    PROC_NODES_END
    for(int iter=0;iter<10&&qPhaseSync;iter++){
        PROC_NODES
            if(node_live(&grid_next[si])){
                int32_t pull=0;
                uint32_t ph=phaseA[si];
                for(int c=0;c<QChannels;c++){
                    int ni=nbr(x,y,z,QChannelVec[c][0],QChannelVec[c][1],QChannelVec[c][2]);
                    int dp=(int)phaseA[ni]-(int)ph;
                    if(dp>255)dp-=511;
                    if(dp<-255)dp+=511;
                    pull+=dp>>4;
                }
                /* OFFER-FIELD TORQUE (qOfferTorque) — the standing
                 * cloud's armed incipients pull the node clock toward
                 * their own born-phases, weighted by nu: a coherent
                 * offer field turns the absorber's clock together, an
                 * incoherent one cancels. The absorber responds to the
                 * field's coherent sum — interference emergent from
                 * local torque, no authored amplitude factor. */
                if(qOfferTorque){
                    for(int c=0;c<QChannels;c++){
                        uint32_t ic=grid_next[si].incip[c];if(!ic)continue;
                        int age=((int)(qTick&255)-(int)grid_next[si].incipBorn[c])&255;
                        int op=(INU(&grid_next[si],c)*age)&255;
                        int dp=op-(int)(ph&255);
                        if(dp>128)dp-=256;if(dp<-128)dp+=256;
                        pull+=(dp*(int)ic)>>qOfferTorque;
                    }
                }
                phaseB[si]=(uint32_t)((int)ph+pull)&511;
            } else phaseB[si]=phaseA[si];
        PROC_NODES_END
        uint32_t *t=phaseA;phaseA=phaseB;phaseB=t;
    }
    PROC_NODES
        if(qPhaseSync)grid_next[si].phase=phaseA[si];
    PROC_NODES_END

    AUDIT_PH(7)
    /* Phase 6: emission — the bound state radiates. A site at level
     * n>=2 stochastically sheds one rung of its weakest committed
     * edge into a packet. The packet needs a channel mode with room
     * (graded Pauli — refusal scales with occupancy) and escapes
     * only if the local density lets it (dense media stall the decay
     * product — the measured neighborhood IS the pressure). */
    PROC_NODES
        NodeState *o=&grid_current[si];
        int busy=o->spent&&qPropTime;
        if(o->spent)grid_next[si].spent=0;   /* one tick per flag */
        if(qConfine&&o->mass>1){
            /* CONFINEMENT — a route shelters its content: a cell
             * carrying a bidirectional lane (winding>=qConfine on
             * BOTH directions of some pair = through-flow, not a
             * dead end) protects its mass. Bare mass evaporates —
             * content can only exist committed. Runs before the
             * emission gates: unprotected mass must decay even when
             * it has no structure to emit through. Decay products
             * credit the thermal ledger — mass->heat is conserving. */
            int sheltered=confined_shelter(o);
            /* busy cells spent their tick translating — internal
             * decay skipped: moving clocks tick slower */
            if(!busy&&!sheltered&&qEvapShift){
                uint32_t ed=o->mass>>qEvapShift;
                /* rand_site is an 8-bit draw: (ed>>2) keeps the
                 * intended /1024 rate and saturates at ed>=1024 —
                 * the old (ed&1023) wrapped mod-1024 into dead
                 * zones and near-zero rates just above them. */
                if((rand_site(si,17)&255)<(int)(ed>>2)
                   &&grid_next[si].mass>1){
                    /* debit the LIVE register — o->mass is the stale
                     * current state; an earlier phase may already
                     * have relocated it. u16 wrap mints 65535. */
                    grid_next[si].mass--;jrn(si,-1,60,1);
                    /* RADIATIVE — the decay quantum leaves on a
                     * random edge channel (bare mass has no
                     * circulation to align it). Mobile products are
                     * what makes closed vs open geometry matter:
                     * a cavity can trap radiation, not heat. Falls
                     * back to heat when the cell can't transport. */
                    int c2=6+rand_site(si,18)%12;
                    if(IS_EVEN(x,y,z)&&grid_next[si].packet[c2]<255){
                        pkn_merge(&grid_next[si],c2,1,1);
                        grid_next[si].packet[c2]++;
                        grid_next[si].packetBorn[c2]=(uint8_t)qTick;
                        PAR_MERGE(&grid_next[si],c2,(c2&1)?-1:1);
                        if(grid_next[si].packet[c2]==1)
                            grid_next[si].packetGen[c2]=0;
                    }else grid_next[si].heat++;
                }
            }
        }
        if(qTubeToll&&o->mass>0){
            /* TUBE TENSION — the confining pull as ledger pressure:
             * a committed cell reads the lane's next odd cells along
             * +-v. Mid-lane (both sides committed) cancels; an
             * endpoint (one side bare) gets a net bias TOWARD the
             * committed side — the lane's own wear marks inward.
             * Constant per-tick bias = constant force, so V(r) is
             * linear in separation for free. The pull acts through
             * the momentum reservoir, so congestion/recoil still
             * govern when it lands — tension is a pressure, not a
             * teleport. */
            for(int e=3;e<=8;e++){
                const int8_t *v=QChannelVec[2*e];
                if(o->winding[2*e]<qConfine||o->winding[2*e+1]<qConfine)
                    continue;
                int wp=0,wm=0;   /* committed neighbor = the SHELTER
                 * semantic: both dirs >= confine. A half-drained
                 * post-break stub (64/dir) does NOT mark inward —
                 * a spent tube stops pulling. */
                int ax=x+v[0],ay=y+v[1],az=z+v[2];
                QWRAP3(ax,ay,az);
                if(ax>=0&&ax<QWidth&&ay>=0&&ay<QHeight&&az>=0&&az<QDepth){
                    const NodeState *cn=&grid_current[(az*QHeight+ay)*QWidth+ax];
                    wp=cn->winding[2*e]>=qConfine&&cn->winding[2*e+1]>=qConfine;}
                ax=x-v[0];ay=y-v[1];az=z-v[2];
                QWRAP3(ax,ay,az);
                if(ax>=0&&ax<QWidth&&ay>=0&&ay<QHeight&&az>=0&&az<QDepth){
                    const NodeState *cn=&grid_current[(az*QHeight+ay)*QWidth+ax];
                    wm=cn->winding[2*e]>=qConfine&&cn->winding[2*e+1]>=qConfine;}
                if((wp!=0)!=(wm!=0)){
                    int32_t *mp=&grid_next[si].momentum[e];
                    int32_t d=wp?qTubeToll:-qTubeToll;
                    *mp=(int32_t)((d>0&&*mp>2147483647-d)?2147483647
                       :(d<0&&*mp<-2147483647-d)?-2147483647:*mp+d);
                    qEvents[72]++;
                }
            }
        }
        /* METASTABILITY — unbound mass radiates (qUnbound): mass
         * parked at a node with no held pair has nothing binding it
         * — a free lump is an unpaired position. Bound states are
         * the attractors; unbound ones shed (the free neutron
         * beta-decays in ~15min, the bound one is immortal). Each
         * emission debits k mass and credits nu=k/2 in flight —
         * the pair-deposit convention (nu per lane, restoring 2*nu)
         * makes the mass<->packet round trip book-neutral. Placed
         * before the site_level/lifetime gates:
         * this is ledger decay, not emission work — it must fire for
         * bare mass that never reaches the emission path. Sub-
         * resolution probability: the Planck detail we can't see
         * becomes a rate gate, never a content invention. ev75. */
        if(qUnbound&&o->mass){
            /* depth-graded metastability: the binding barrier is
             * the node's deepest committed lane. rate ∝ deficit —
             * a node just under commit is lightly bound (slow shed),
             * a bare node is fully unbound (full gate). The same
             * flux-responds-to-force law as the layered meter,
             * applied to decay: unbinding force ~ (commit - depth). */
            uint32_t dmax2=0;
            for(int c2=0;c2<QChannels;c2++)
                if(o->winding[c2]>dmax2)dmax2=o->winding[c2];
            uint32_t gate2=qCommitMin>dmax2?qCommitMin-dmax2:0;
            if(gate2&&(rand_site(si,91)&255)<
               (int)((uint32_t)(qUnbound&255)*gate2/qCommitMin)){
                uint32_t k=o->mass<8?o->mass:8;
                if(k>grid_next[si].mass)k=grid_next[si].mass;
                /* stale-state clamp — same hazard, sixth site: o->mass
                 * is the pre-tick read; launch/hop/capacitor may have
                 * drained the live register, and a stale debit u16-
                 * wraps to ~65535 (the tangle audit's 14M mint). */
                if(k){
                int ch=-1;
                for(int k_=0;k_<12;k_++){
                    int c2=6+((k_+(int)(rand_site(si,92)&11))%12);
                    if(grid_next[si].packet[c2]<255){ch=c2;break;}
                }
                uint32_t nu=k>>1;
                if(qUnbound&256||ch<0||!nu){
                    /* phonon channel: the decay product is anonymous
                     * heat — drains via ev44 (the box's calibrated
                     * leak). Forced when qUnbound's 9th bit is set,
                     * when every edge channel is saturated, or when
                     * k=1 is too small to form a quantum. */
                    uint32_t h=grid_next[si].heat+k;   /* 1:1 — heat<->nu is 1:1 */
                    grid_next[si].mass-=k;
                    grid_next[si].heat=(uint16_t)(h>65535?65535:h);
                    DESC_WIPE(&grid_next[si]);
                    jrn(si,-1,75,(int32_t)k);
                    qEvents[75]++;
                } else {
                    grid_next[si].mass-=k;
                    DESC_WIPE(&grid_next[si]);
                    /* the quantum carries the FULL k — the ledger
                     * counts packets at nu and deposits are total-nu,
                     * so nu=k>>1 silently burned k/2 per decay (the
                     * old "nu per lane" deposit convention that made
                     * the round trip balance minted on every OTHER
                     * absorption — the planckbath +3.3M closed-box
                     * leak). nu=k is the exact book-neutral emit. */
                    uint32_t nu=k;
                    pkn_merge(&grid_next[si],ch,nu,1);
                    grid_next[si].packet[ch]++;
                    grid_next[si].packetBorn[ch]=(uint8_t)qTick;
                    PAR_MERGE(&grid_next[si],ch,(ch&1)?-1:1);
                    if(grid_next[si].packet[ch]==1)
                        grid_next[si].packetGen[ch]=0;
                    jrn(si,-1,75,(int32_t)k);
                    qEvents[75]++;
                }
                }
            }
        }
        /* REST DECAY (qRestDecay) — parked bare mass evaporates
         * exponentially. The parked-record disposal the persistent
         * corridor needs: a retired detector/herald sits with p=0
         * inside the interaction zone where neither openbox nor the
         * fixed-8 phonon shed reaches it in time. Momentum is the
         * gate (not spent/busy — a jammed carrier still has p and
         * stays immune): rest-frame lifetime ~2^n ticks, mass->heat
         * 1:1 so qHeatFlow/ev44 conduct the residue out. ev85. */
        if(qRestDecay&&o->mass){
            int64_t pm=0;
            for(int e=0;e<QChannels/2;e++){
                int32_t a2=o->momentum[e];pm+=a2<0?-a2:a2;}
            if(!pm){
                uint32_t dm=0;
                for(int c2=0;c2<QChannels;c2++)
                    if(o->winding[c2]>dm)dm=o->winding[c2];
                /* payload gate: only descriptor-carrying parked
                 * records evaporate — bare apparatus (gravity
                 * anchors, load plates, calibration masses) is NOT
                 * a corridor record and survives untouched */
                int dz=0;
                for(int i2=0;i2<M26_DESC_BYTES;i2++)if(o->desc[i2]){dz=1;break;}
                if(dm<qCommitMin&&dz){
                    uint32_t k=o->mass>>qRestDecay;
                    if(!k)k=1;
                    if(k>grid_next[si].mass)k=grid_next[si].mass;
                    /* stale-state clamp — same hazard as qUnbound's:
                     * o->mass is pre-tick; launch/hop may already
                     * have drained the live register. */
                    if(k){
                        uint32_t h2=grid_next[si].heat+k;
                        grid_next[si].mass-=k;
                        grid_next[si].heat=
                            (uint16_t)(h2>65535?65535:h2);
                        /* desc persists while mass persists — the
                         * record is wiped only when the carrier is
                         * fully gone (a mid-drain wipe would unlock
                         * the payload gate and freeze the decay) */
                        if(!grid_next[si].mass)
                            DESC_WIPE(&grid_next[si]);
                        jrn(si,-1,85,(int32_t)k);
                        qEvents[85]++;
                    }
                }
            }
        }
        /* POLARIZED mass radiates (qPolRad): net charge cannot sit
         * alone — it sheds a charged quantum until neutral. The
         * charge ledger's carrier is chargeFlight riding massFlight
         * (charged radiation IS matter emission — a photon can't
         * carry charge); the inverse already exists: chargeFlight
         * parks back into bound charge when caught. Funded: -1 mass
         * pays for the carrier, -1 charge rides it. The old packetNu
         * emission was doubly wrong — parity is not the charge
         * ledger and the nu was unfunded (a flagged mint). ev76. */
        if(qPolRad&&o->mass&&o->charge
           &&(rand_site(si,93)&255)<qPolRad){
            int sg=o->charge>0?1:-1;
            int ch=-1;
            for(int k_=0;k_<12;k_++){
                int c2=6+((k_+(int)(rand_site(si,94)&11))%12);
                if(grid_next[si].massFlight[c2]<65535
                   &&grid_next[si].chargeFlight[c2]>-127
                   &&grid_next[si].chargeFlight[c2]<127){ch=c2;break;}
            }
            if(ch>=0&&grid_next[si].mass>1){
                grid_next[si].mass--;
                grid_next[si].charge-=(int16_t)sg;
                grid_next[si].massFlight[ch]++;
                grid_next[si].chargeFlight[ch]+=(int8_t)sg;
                jrn(si,-1,76,sg);
                qEvents[76]++;
            }
        }
        /* MUTUAL FRICTION (qMutFric): the bath dissipates
         * circulation. A lane sheds into heat at a rate proportional
         * to the local temperature — superfluid vortices are
         * immortal at T=0, and the census showed the quench was a
         * gas of deep stubs with no lane-death channel at all.
         * winding -> heat 1:1: dissipation feeds the bath, bounded
         * by the winding supply (ev44/open box leak it back out).
         * Vanishes at T->0 by construction — cold vacuum keeps its
         * history. ev79. */
        if(qMutFric&&o->heat&&!busy){
            uint32_t rate=(uint32_t)o->heat*(uint32_t)qMutFric;
            for(int c=0;c<QChannels;c++){
                if(!grid_next[si].winding[c])continue;
                if((rand_site(si,99)&255)<(int)(rate>>8)){
                    grid_next[si].winding[c]--;
                    if(grid_next[si].heat<65535)grid_next[si].heat++;
                    qEvents[79]++;
                }
            }
        }
        /* THERMAL OCCUPATION (qBathEq): the two-way bath exchange
         * mutfric lacks. A committed lane is a MODE — its content
         * should be set by the bath it couples to, not by what its
         * formation left. Above the bath-mean w̄ the lane sheds to
         * heat; below, the bath invests heat->winding — a linear
         * restoring pair (rate ∝ |w−w̄|·T·gate). Fixed point w̄(T),
         * seed-independent. Lanes at 0 stay dead: the bath sets
         * CONTENT, it does not create topology. */
        if(qBathEq&&o->heat&&!busy){
            int wt=(int)(o->heat>>qBathEq);
            for(int c=0;c<QChannels;c++){
                int w=(int)grid_next[si].winding[c];if(!w)continue;
                int32_t d=w-wt;if(!d)continue;
                uint64_t rate=(uint64_t)(d<0?-d:d)*(uint32_t)o->heat
                             *(uint32_t)qBathEq;
                if((rand_site(si,98)&255)>=(int)(rate>>12))continue;
                if(d>0){
                    grid_next[si].winding[c]--;
                    if(grid_next[si].heat<65535)grid_next[si].heat++;
                    qEvents[79]++;
                }else if(grid_next[si].heat>1){
                    grid_next[si].winding[c]++;
                    grid_next[si].heat--;
                    qEvents[80]++;
                }
            }
        }
        if(site_level(o)<2)continue;
        if(rand_site(si,1)&3)continue;         /* excited-state lifetime */
        if(qBondAge&&o->bondTick){
            /* seniority temper: the older the node's first bond, the
             * harder it is to shed — history as material strength.
             * refusal prob ~ aged*qBondAge/65536 on a u8 draw scaled
             * <<8 so it's a dial, not a cliff */
            uint32_t aged=(uint32_t)qTick-o->bondTick;
            if((rand_site(si,12)<<8)<(int)((aged*(uint32_t)qBondAge)>>8))continue;
        }
        int line=geo_gap(&grid_next[si],si);  /* the gap gates emission */
        if(line<1)continue;
        /* channel occupancy — graded refusal: P(accept)=1-occ/128,
         * up to 4 tries on different modes. A saturated directional
         * mode refuses — the geometric Pauli analog. */
        int c=-1;
        /* bond preference: if exactly one edge has a measured reach
         * (an ACK-delivered bond), emit along it — the transaction's
         * channel is the established bond, not a random direction. */
        int nb=0,blive=-1;
        for(int ed=3;ed<=8;ed++)     /* edge pairs only — a face/corner
         * bond emission would freeze the packet in a dead channel */
            if(o->bondDist[ed]){nb++;blive=ed;}
        /* chiral emission: prefer the dominant-dd channel — the
         * packet leaves along the lump's circulation (dipole
         * emission, meso3i's drbest_). Falls back through bond,
         * then random. */
        int dch=-1;{int32_t dm=0;
            for(int e2=0;e2<QChannels/2;e2++){
                int32_t d2=eff_dd(o,e2);
                if(d2>dm){dm=d2;dch=2*e2;}else if(-d2>dm){dm=-d2;dch=2*e2+1;}
            }}
        for(int try_=0;try_<4;try_++){
            int tc=(try_==0&&nb==1)?(blive<<1)|(rand_site(si,11)&1)
                 :(try_==0&&dch>=0)?dch
                 :6+rand_site(si,2+try_)%12;   /* edge channels only */
            uint32_t occ=grid_next[si].packet[tc];
            if(occ<(uint32_t)qSat&&(rand_site(si,6+try_)&127)>=(int)occ){c=tc;break;}
        }
        if(c<0){qEvents[31]++;continue;}       /* modes refuse — stable */
        /* density refusal — the measured neighborhood structure is
         * the pressure: sparse vacuum lets emission escape, dense
         * media stall it. Context-stable, no global switch. */
        int live=0;
        for(int cc=0;cc<QChannels;cc++){
            int ni=nbr(x,y,z,QChannelVec[cc][0],QChannelVec[cc][1],QChannelVec[cc][2]);
            if(node_opaque(&grid_current[ni]))live++;
        }
        /* unified 0-255 density scale — same field Phase 1 writes */
        uint32_t dens=live*255/QChannels;
        grid_next[si].localDensity=(uint16_t)dens;
        /* composite band (capgate=2): BOTH edges of the mass<->
         * structure ratio evaluated over the bound neighborhood —
         * self plus every committed partner — so the composite
         * breathes as a unit. Hoisted above the density refusal so
         * the meter can read the ledger's demand: the refusal
         * stalls flow work proportional to neighborhood crowding,
         * layered by how far the cell's balance sits outside its
         * dead-band. */
        uint64_t lw=loop_winding(o),bm=o->mass,bl=lw;
        int nheld=0,deepe=-1;uint32_t dmax=0;
        if(qCapGate==2)
            for(int e2=0;e2<QChannels/2;e2++)
                if(o->winding[2*e2]>=qCommitMin&&o->winding[2*e2+1]>=qCommitMin){
                    nheld++;
                    uint32_t mn=o->winding[2*e2]<o->winding[2*e2+1]
                        ?o->winding[2*e2]:o->winding[2*e2+1];
                    if(mn>dmax){dmax=mn;deepe=e2;}
                    const int8_t *v2=QChannelVec[2*e2];
                    const NodeState *pn=&grid_current[nbr(x,y,z,v2[0],v2[1],v2[2])];
                    bm+=pn->mass;bl+=loop_winding(pn);
                }
        /* layered meter: disequilibrium is demand competing with
         * congestion — the refusal scales down by the cell's
         * distance outside its dead-band instead of partitioning
         * exempt/refused. Flux responds to the force: a balanced
         * cell feels full backpressure, deep deficit overrides it.
         * Flow work stays metered — the meter just reads the
         * ledger, not only the neighborhood.
         * Competition demand (qRecon): surplus held depth on
         * non-deepest pairs is ALSO demand — crowding licenses
         * settlement work, it doesn't just meter it. */
        if(qCapGate==2&&dens&&(o->mass>1||(qRecon>0&&nheld>1))){
            uint64_t def=bl<bm*4?bm*4-bl:(bl>bm*8?bl-bm*8:0);
            if(qRecon>0&&nheld>1){
                for(int e2=0;e2<QChannels/2;e2++){
                    if(e2==deepe)continue;
                    uint32_t mn=o->winding[2*e2]<o->winding[2*e2+1]
                        ?o->winding[2*e2]:o->winding[2*e2+1];
                    if(mn>(uint32_t)qCommitMin)def+=mn-qCommitMin;
                }
            }
            if(def){
                uint64_t urg=def*255/(bm*4?bm*4:1);
                dens=dens*(uint32_t)(urg>255?0:255-urg)/255;
            }
        }
        /* FUSION GAMMA (qFuseGamma) — a HELD cell stuck over-massed
         * (bl<bm*4 disequilibrium that the held-exemption freezes —
         * every route already committed) discharges its surplus as a
         * transporting packet: suppressed evaporation rerouted to
         * radiation. Merger pools both parents' mass onto shared
         * cells (~10x relaxed density) — the unbound share IS the
         * binding-energy defect (n+p -> d+gamma). surplus = mass-lw/4
         * (the capacitor's own 4m band edge); shed proportional,
         * asymptotes to the band. The packet's nu IS the shed mass,
         * so E_rest drops exactly the emitted energy and qExport[0]
         * books the escape. The gamma is born on the transport graph
         * at the thinnest even face — a photon, not capacitor work:
         * it exempts the density refusal below. Lone/piled cells sit
         * in-band (lw/m ~ 4.5): silent. */
        if(qFuseGamma&&o->mass>1&&bl<(uint64_t)bm*4){
            int held2=0;
            for(int e2=0;e2<QChannels/2;e2++)
                if(o->winding[2*e2]>=qCommitMin&&o->winding[2*e2+1]>=qCommitMin){held2=1;break;}
            int64_t sur=(int64_t)o->mass-(int64_t)(bl>>2);
            if(held2&&sur>0){
                uint32_t s=(uint32_t)(sur>>qFuseGamma);
                if(!s)s=1;
                if(s>255)s=255;
                if(s>grid_next[si].mass)s=grid_next[si].mass;
                if(s){
                    int fi=-1;uint32_t fw=0xffffffff;
                    for(int d2=0;d2<6;d2++){
                        int fni=nbr(x,y,z,
                                    (d2==0)-(d2==1),
                                    (d2==2)-(d2==3),
                                    (d2==4)-(d2==5));
                        if(fni<0)continue;
                        uint32_t tv2=0;
                        for(int e2=0;e2<QChannels/2;e2++){
                            uint32_t m2=grid_next[fni].winding[2*e2]
                                <grid_next[fni].winding[2*e2+1]
                                ?grid_next[fni].winding[2*e2]
                                :grid_next[fni].winding[2*e2+1];
                            tv2+=m2;
                        }
                        if(tv2<fw){fw=tv2;fi=fni;}
                    }
                    if(fi<0)continue;
                    grid_next[si].mass-=s;
                    jrn(si,-1,60,(int32_t)s);
                    radiate(&grid_next[fi],
                            6+(int)(rand_site(si,91)%12),
                            s,1,(uint32_t)qTick,0,0);
                    qEvents[95]+=s;
                    continue;
                }
            }
        }
        if(dens&&(rand_site(si,10)&255)<(int)dens){
            /* momentum boundary exemption — a cell with a bare -p
             * neighbor is a SURFACE cell, not congested interior:
             * its capacitor must run or the knot can't bleed its
             * recoil. The throttle governs interior congestion,
             * not the directional edge the knot walks on */
            int exempt=0;
            if(qMomentum){
                int be=-1;int32_t bp=0;
                for(int e=0;e<13;e++){int32_t p=o->momentum[e];
                    int32_t a=p<0?-p:p;if(a>bp){bp=a;be=e;}}
                if(be>=0){
                    const int8_t *v=QChannelVec[o->momentum[be]>0?2*be:2*be+1];
                    int bx=x-v[0],by=y-v[1],bz=z-v[2];
                    QWRAP3(bx,by,bz);
                    if(bx>=0&&bx<QWidth&&by>=0&&by<QHeight&&bz>=0&&bz<QDepth){
                        const NodeState *bn=&grid_current[(bz*QHeight+by)*QWidth+bx];
                        uint32_t ba=bn->winding[2*be],bb=bn->winding[2*be+1];
                        if((ba<bb?ba:bb)<32)exempt=1;
                    }
                }
            }
            if(!exempt){qEvents[28]++;continue;}
        }
        /* COMPETITION SETTLEMENT (qRecon>0): a node hosting >=2
         * committed pairs has positions competing for its ledger
         * budget. Settlement draws a fixed quantum from every held
         * pair except the deepest — per-cell rate ~ (nHeld-1),
         * so a crowded network thins at ~density: the reconnection
         * channel whose absence the Vinen measurement exposed
         * (dL/dt ~ -B*L^2, density-accelerated). NOT floored at
         * qCommitMin — a losing pair dissolves; the deepest
         * survives so each node keeps its strongest route. The
         * draw condenses to mass exactly: -2d winding, +2d mass. */
        if(qRecon>0&&qCapGate==2&&nheld>1){
            /* pairing hygiene: a lane below commit can't hold a
             * through-route — restore axis default on both sides of
             * a stale record so strand-ends can re-pair cleanly. */
            for(int c=0;c<QChannels;c++)
                if(grid_next[si].winding[c]<(uint32_t)qCommitMin){
                    int d=grid_next[si].pairOf[c];
                    if(d!=(c^1)){
                        if(d>=0&&d<QChannels&&grid_next[si].pairOf[d]==c)
                            grid_next[si].pairOf[d]=(uint8_t)(d^1);
                        grid_next[si].pairOf[c]=(uint8_t)(c^1);
                    }
                }
            /* enumerate held through-routes via pairOf — identical to
             * axis pairs while unswapped (pairOf[c]=c^1, always
             * mutual). Mutuality required: stale pairings fail it. */
            int pl[13];uint32_t pd[13];int np=0;
            for(int c=0;c<QChannels;c++){
                int d=grid_next[si].pairOf[c];
                if(d<=c||d>=QChannels)continue;
                if(grid_next[si].pairOf[d]!=c)continue;
                uint32_t a=grid_next[si].winding[c],
                         b=grid_next[si].winding[d];
                if(a<(uint32_t)qCommitMin||b<(uint32_t)qCommitMin)continue;
                pl[np]=c;pd[np]=a<b?a:b;np++;
            }
            /* RECONNECTION (qSwap) — the partner exchange the crossing
             * experiment showed absent: two through-routes at one
             * vertex swap tails. A permutation of pairOf plus a
             * funded burst: 1 winding off each swapped lane -> heat.
             * Crowding-licensed like settlement:
             * rate ~ (np-1)*qSwap. ev78. */
            if(qSwap>0&&np>1&&(rand_site(si,95)&255)<np*qSwap){
                int i1=(int)(rand_site(si,96)%(uint32_t)np),
                    i2=(int)(rand_site(si,97)%(uint32_t)np);
                if(i2==i1)i2=(i2+1)%np;
                int a1=pl[i1],a2=grid_next[si].pairOf[a1],
                    b1=pl[i2],b2=grid_next[si].pairOf[b1];
                if(rand_site(si,98)&1){
                    grid_next[si].pairOf[a1]=(uint8_t)b1;
                    grid_next[si].pairOf[b1]=(uint8_t)a1;
                    grid_next[si].pairOf[a2]=(uint8_t)b2;
                    grid_next[si].pairOf[b2]=(uint8_t)a2;
                }else{
                    grid_next[si].pairOf[a1]=(uint8_t)b2;
                    grid_next[si].pairOf[b2]=(uint8_t)a1;
                    grid_next[si].pairOf[a2]=(uint8_t)b1;
                    grid_next[si].pairOf[b1]=(uint8_t)a2;
                }
                /* RECONNECTION BURST — the crossing is dissipative,
                 * not a free permutation: each of the four swapped
                 * lanes sheds 1 winding -> +4 heat (the Kelvin-wave /
                 * phonon pulse a vortex reconnection radiates). This
                 * is what carries the Vinen scaling: the sink rate
                 * follows the ENCOUNTER rate (~line density^2), not
                 * a per-lane exponential the way mutfric decays. */
                {int lanes[4]={a1,a2,b1,b2};
                 for(int li=0;li<4;li++){
                     if(grid_next[si].winding[lanes[li]]>0){
                         grid_next[si].winding[lanes[li]]--;
                         uint32_t h=grid_next[si].heat+1;
                         grid_next[si].heat=(uint16_t)(h>65535?65535:h);}}}
                /* re-enumerate under the new pairing — settlement
                 * acts on the current topology, not the stale one */
                np=0;
                for(int c=0;c<QChannels;c++){
                    int d=grid_next[si].pairOf[c];
                    if(d<=c||d>=QChannels)continue;
                    if(grid_next[si].pairOf[d]!=c)continue;
                    uint32_t a=grid_next[si].winding[c],
                             b=grid_next[si].winding[d];
                    if(a<(uint32_t)qCommitMin||b<(uint32_t)qCommitMin)
                        continue;
                    pl[np]=c;pd[np]=a<b?a:b;np++;
                }
                qEvents[78]++;
                jrn(si,-1,63,0);
            }
            int dp=-1;uint32_t dm=0;
            for(int i=0;i<np;i++)if(pd[i]>dm){dm=pd[i];dp=i;}
            uint32_t drew=0;
            for(int i=0;i<np;i++){
                if(i==dp)continue;
                int c=pl[i],d=grid_next[si].pairOf[c];
                uint32_t a=grid_next[si].winding[c],
                         b=grid_next[si].winding[d];
                uint32_t mn=a<b?a:b;
                if(mn<(uint32_t)qCommitMin)continue;
                uint32_t dd=mn>(uint32_t)qRecon?(uint32_t)qRecon:mn;
                grid_next[si].winding[c]-=dd;
                grid_next[si].winding[d]-=dd;
                drew+=2*dd;
                if(qReconRad){
                    /* annihilation product = RADIATION: the losing
                     * pair's content leaves as a quantum down its own
                     * route — the sound wave a vortex segment emits.
                     * Edge lanes only; face/corner draws and saturated
                     * routes fall back to heat — anonymous residue
                     * that can't re-buy structure. */
                    int ch=-1;
                    if(IS_EDGE(c)&&grid_next[si].packet[c]<255)ch=c;
                    else if(IS_EDGE(d)&&grid_next[si].packet[d]<255)ch=d;
                    if(ch>=0){
                        pkn_merge(&grid_next[si],ch,(uint32_t)dd,1);
                        grid_next[si].packet[ch]++;
                        grid_next[si].packetBorn[ch]=(uint8_t)qTick;
                        PAR_MERGE(&grid_next[si],ch,(ch&1)?-1:1);
                        if(grid_next[si].packet[ch]==1)
                            grid_next[si].packetGen[ch]=0;
                    } else {/* saturated routes thermalize the FULL
                             * dd — heat++ booked only 1 (unbooked
                             * loss of dd-1) */
                        uint32_t h2=grid_next[si].heat+(uint32_t)dd;
                        grid_next[si].heat=(uint16_t)(h2>65535?65535:h2);
                        qEvents[52]+=dd;}
                }
            }
            if(drew){
                if(!qReconRad){
                    uint32_t m=grid_next[si].mass+drew;
                    grid_next[si].mass=(uint16_t)(m>65535?65535:m);
                }
                jrn(si,-1,61,(int32_t)drew);
                qEvents[29]++;
                continue;
            }
        }

        /* species-inverse: a composite's shed condenses to mass
         * instead of radiating, until the mass:bond ratio equilibrates
         * — the closed cycle where structure and mass hold each
         * other. A bare (massless) site still radiates a packet. */
        /* SPECIES-INVERSE, conserved: the shed winding condenses to
         * mass — mass += da+db exactly what the edges lost (the
         * mass:bond ratio equilibrating, no minted energy). A bare
         * (massless) site still radiates a packet instead. */
        if(o->mass>0){
            /* MASS TAX — always-on evaporation: holding mass costs a
             * per-tick fraction proportional to mass. Small knots
             * outgrow it under ambient flux; big knots bleed until
             * evaporation = supply — a dynamic equilibrium set by
             * thermodynamics, not an authored ratio. */
            uint32_t edrive=o->mass>>qEvapShift;
            if(qConfine&&edrive){
                /* CONFINEMENT — a route shelters its content:
                 * confined_shelter() is the meson rule (one
                 * bidirectional lane) or the baryon rule
                 * (qConfineVol: committed pairs in all three plane
                 * families). Bare mass evaporates; mass on a closed
                 * route persists — "content exists only committed." */
                if(confined_shelter(o))edrive=0;
            }
            if(qGravRad){
                /* the well's slope: drop to the lightest of all 26
                 * neighbors — flat field (interior) radiates ~zero */
                uint32_t mn=o->mass;
                for(int gc=0;gc<QChannels;gc++){
                    const int8_t *gv=QChannelVec[gc];
                    int gn=nbr(x,y,z,gv[0],gv[1],gv[2]);
                    if(grid_current[gn].mass<mn)mn=grid_current[gn].mass;
                }
                edrive=(uint32_t)(((uint64_t)edrive*(o->mass-mn))
                                  >>qGravRad);
            }
            if(qEvapShift&&o->mass>1&&grid_next[si].mass>1&&
               (rand_site(si,15)&255)<(int)(edrive>>2)){
                grid_next[si].mass--;
                jrn(si,-1,60,1);   /* radiative evaporation */
                /* RADIATIVE decay — the evaporated mass leaves as a
                 * quantum on the knot's dominant circulation edge
                 * (spin-aligned emission, like real particle decay).
                 * nu=1 per unit — exactly conserving. Falls back to
                 * heat only if the channel is saturated. */
                int dch=-1;uint32_t dw=0;
                for(int e2=6/2;e2<18/2;e2++){
                    uint32_t dd2=grid_next[si].winding[2*e2]>grid_next[si].winding[2*e2+1]
                                ?grid_next[si].winding[2*e2]-grid_next[si].winding[2*e2+1]
                                :grid_next[si].winding[2*e2+1]-grid_next[si].winding[2*e2];
                    if(dd2>dw){dw=dd2;dch=grid_next[si].winding[2*e2]
                                        >grid_next[si].winding[2*e2+1]?2*e2:2*e2+1;}
                }
                if(dch>=0&&grid_next[si].packet[dch]<255){
                    pkn_merge(&grid_next[si],dch,1,1);
                    grid_next[si].packet[dch]++;
                    grid_next[si].packetBorn[dch]=(uint8_t)qTick;
                    PAR_MERGE(&grid_next[si],dch,(dch&1)?-1:1);
                    if(grid_next[si].packet[dch]==1)
                        grid_next[si].packetGen[dch]=0;
                    /* Newton III — the emitted quantum's momentum
                     * recoils into the knot's flight register on the
                     * opposite channel, paid from mass so L stays
                     * sealed (structure → directed momentum). A
                     * consistently-aligned emitter accumulates net
                     * thrust along the axis opposite its radiation. */
                    if(grid_next[si].mass>1){
                        grid_next[si].mass--;
                        grid_next[si].massFlight[dch^1]++;
                        /* momentum books the recoil too — force on
                         * structure, direction of the recoil channel */
                        int pe=dch>>1;int32_t *mp=&grid_next[si].momentum[pe];
                        if(dch&1){if(*mp<(1<<30))(*mp)++;}else{if(*mp>-(1<<30))(*mp)--;}
                    }
                } else {
                    /* saturated or no circulation — non-radiative
                     * fall: the mass thermalizes in place */
                    grid_next[si].heat++;
                }
                qEvents[43]++;
                continue;
            }
            /* lw/bm/bl were hoisted above the density refusal — the
             * composite band must be visible there for the capacitor-
             * work exemption. Per-cell premise remains defeated by
             * erosion: dress pins each core cell's own lw at ~190/pair
             * while the composite's real ratio lives in the
             * neighborhood. */
            /* momentum tilts the capacitor: high-|p| cells de-bind
             * easier — trailing structure releases into mass for
             * the p-launch to carry forward. Asymmetric breathing:
             * the knot walks on its own unwind/wind cycle. */
            int mtilt=0;
            if(qMomentum){
                /* BOUNDARY-AWARE tilt — find the dominant |p| pair and
                 * its direction; only a cell whose -p neighbor is
                 * BARE (the knot's trailing edge) de-binds easier.
                 * Interior cells keep the full threshold: the knot
                 * breathes directionally, not uniformly — momentum is
                 * the orientation of its own unwind/wind cycle */
                int be=-1;int32_t bp=0;
                for(int e=0;e<13;e++){int32_t p=o->momentum[e];
                    int32_t a=p<0?-p:p;if(a>bp){bp=a;be=e;}}
                if(be>=0){
                    qEvents[62]++;
                    const int8_t *v=QChannelVec[o->momentum[be]>0?2*be:2*be+1];
                    int bx=x-v[0],by=y-v[1],bz=z-v[2];
                    QWRAP3(bx,by,bz);
                    if(bx>=0&&bx<QWidth&&by>=0&&by<QHeight&&bz>=0&&bz<QDepth){
                        const NodeState *bn=&grid_current[(bz*QHeight+by)*QWidth+bx];
                        uint32_t ba=bn->winding[2*be],bb=bn->winding[2*be+1];
                        if((ba<bb?ba:bb)<32){mtilt=4;qEvents[63]++;}   /* bare behind = trailing edge */
                    }
                }
            }
            if(bl>(uint64_t)bm*(qCapGate==2?8:(8-mtilt))){
                /* ROTATION-TIME rate limit — a bound state translates
                 * by RE-WINDING at the displaced position, and the
                 * wound pattern needs ~tau (measured ~100t) to rotate
                 * one cell over. Shed faster than ~1/128t and the knot
                 * tears at ~c; this gate keeps the drift inside the
                 * measured coherence band (v << c, not v ~ c) */
                /* the 1/128 rotation-time gate protects TRANSLATING
                 * knots (de-bind for re-wind at the displaced site). */
                if(qCapGate!=2&&mtilt&&(rand_site(si,22)&127)!=0)continue;
                if(qCapGate==2){
                    /* CONDENSATION — the composite's structure->mass
                     * direction. NOT site_unwind: unwind takes a bond
                     * APART (and rightly refuses reciprocal-closed
                     * routes — that's emission/translation machinery).
                     * Condensation spends surplus bond DEPTH instead:
                     * draw the DEEPEST held pair toward the band,
                     * floored at qCommitMin so the route's topology
                     * survives. Deficit-proportional (surplus>>4),
                     * ledger-conserving: -2*draw winding, +2*draw mass. */
                    int be=-1;uint32_t bmax=(uint32_t)qCommitMin;
                    for(int e=0;e<QChannels/2;e++){
                        uint32_t m2=grid_next[si].winding[2*e]<grid_next[si].winding[2*e+1]
                                   ?grid_next[si].winding[2*e]:grid_next[si].winding[2*e+1];
                        if(m2>bmax){bmax=m2;be=e;}
                    }
                    if(be<0)continue;
                    uint64_t sur=bl-bm*8;
                    uint32_t draw=(uint32_t)(sur>>4);
                    uint32_t room=bmax-(uint32_t)qCommitMin;
                    if(draw>room)draw=room;
                    if(draw<1)draw=1;
                    grid_next[si].winding[2*be]-=draw;
                    grid_next[si].winding[2*be+1]-=draw;
                    uint32_t m=grid_next[si].mass+draw*2;
                    grid_next[si].mass=(uint16_t)(m>65535?65535:m);
                    jrn(si,-1,61,(int32_t)(draw*2));
                    qEvents[29]++;
                    continue;
                }
                uint32_t shed=site_unwind(x,y,z,si);
        if(shed)jrn(si,-1,61,(int32_t)shed);
                if(!shed)continue;
                uint32_t m=grid_next[si].mass+shed;
                grid_next[si].mass=(uint16_t)(m>65535?65535:m);
                qEvents[29]++;
                continue;
            }
            /* EVAPORATION — the missing inverse: a starved composite
             * converts mass back into circulation on its weakest
             * committed pair. mass ⇄ winding is a capacitor, not a
             * sink — the knot breathes instead of eating the box.
             * The fixed point is set by ambient supply vs evaporation,
             * not by total box energy. Mass on ANY committed route is
             * exempt — the capacitor drains only content no committed
             * pair holds (the "exists only committed" doctrine, at the
             * same qCommitMin threshold the receiver check uses). */
            int held=0;
            for(int e2=0;e2<QChannels/2;e2++)
                if(o->winding[2*e2]>=qCommitMin&&o->winding[2*e2+1]>=qCommitMin){held=1;break;}
            /* capacitor gate — 0: legacy open pump (pre-regression);
             * 1: held-exempt (drain fix); 2: parity-gated — the mint
             * lands on the weakest committed pair, which only persists
             * on the structure lattice. Even cells unwind it straight
             * into emission (the pump); odd cells accumulate it into
             * bond depth, so the lw=4*mass band becomes reachable —
             * mass reservoir can invest into shelter. Gate on where
             * the product persists, not on whether content is held. */
            int cap_ok=qCapGate==2?!IS_EVEN(x,y,z)
                      :qCapGate==1?!held:1;
            if(bl<bm*4&&o->mass>1&&cap_ok){
                /* deficit-proportional rate (capgate=2): a relaxation
                 * toward the band, d(deficit) ~ deficit/16 per tick —
                 * the fixed 8/t mint can never close a large gap.
                 * Legacy gates keep the flat 8. */
                uint32_t ev;
                if(qCapGate==2){
                    uint64_t def=bm*4-bl;
                    ev=(uint32_t)(def>>4);
                    uint32_t cap=o->mass>>2;if(cap<1)cap=1;
                    if(ev>cap)ev=cap;
                    if(ev<1)ev=1;
                } else ev=o->mass>8?8:o->mass;
                if(ev>grid_next[si].mass)ev=grid_next[si].mass;
                /* stale-state clamp — same hazard, fifth site. */
                grid_next[si].mass-=ev;
                jrn(si,-1,60,(int32_t)ev);   /* capacitor wind drain */
                int wbe=-1;uint32_t wbm=0;
                for(int e2=0;e2<QChannels/2;e2++){
                    uint32_t m2=grid_next[si].winding[2*e2]<grid_next[si].winding[2*e2+1]
                               ?grid_next[si].winding[2*e2]:grid_next[si].winding[2*e2+1];
                    if(m2>=(uint32_t)qCommitMin&&(wbe<0||m2<wbm)){wbm=m2;wbe=e2;}
                }
                if(wbe>=0){
                    uint32_t half=ev>>1;
                    grid_next[si].winding[2*wbe]+=half;
                    grid_next[si].winding[2*wbe+1]+=(ev-half);
                } else {
                    /* no committed pair to receive — the mass vents
                     * to heat instead (the radiation sink) */
                    uint32_t h2=grid_next[si].heat+ev;
                    grid_next[si].heat=(uint16_t)(h2>65535?65535:h2);
                    qEvents[52]+=ev;
                }
                qEvents[42]++;
                continue;
            }
        }
        if(!IS_EVEN(x,y,z))continue;   /* packets are born only on the
         * transport graph — odd cells hold structure; their unwound
         * energy stays wound (conserved, not minted). */
        /* CONSERVING emission: the packet's nu IS half the shed
         * (per-side) — recapture deposits nu per channel, restoring
         * exactly da+db total (net zero), while escape or
         * thermalization makes the emission real radiation. */
        uint32_t shed=site_unwind(x,y,z,si);
        if(shed)jrn(si,-1,61,(int32_t)shed);
        if(shed<2)continue;
        /* resonant emission (qResEmit): the packet carries the
         * site's own line frequency — emitted at the structure's
         * characteristic nu so recycled quanta are always in-band
         * for reabsorption (the spectral-line closure). */
        uint32_t enu=qResEmit?(uint32_t)line:(shed>>1);
        uint32_t pn=enu>255?255:enu<1?1:enu;
        /* the quantum can't carry more than was unwound — an
         * off-ladder line above shed minted pn-shed per emit */
        if(pn>shed)pn=shed;
        /* conserving: the rung sheds 'shed' total — the packet
         * carries pn, the remainder dissipates as friction heat.
         * (shed>>1 alone lost half of every emission.) */
        if(shed>pn){uint32_t r=shed-pn;
            grid_next[si].heat=(uint16_t)((grid_next[si].heat+r)>65535?65535:(grid_next[si].heat+r));
            qEvents[52]+=r;}
        if(grid_next[si].packet[c]>=255){
            /* emit cap — the whole rung thermalizes at pn, not 1:
             * saturated channel returns the emitted energy to the
             * heat bath instead of deleting pn-1. */
            uint32_t h3=grid_next[si].heat+pn;
            grid_next[si].heat=(uint16_t)(h3>65535?65535:h3);
            qEvents[52]+=pn;
        } else {
        /* conserve the shared nu register — average-weight instead
         * of overwriting when the channel already holds packets */
        if(grid_next[si].packet[c]){
            uint32_t tot=(uint32_t)grid_next[si].packetNu[c]*grid_next[si].packet[c]+pn;
            grid_next[si].packetNu[c]=(uint8_t)(tot/(grid_next[si].packet[c]+1));
            uint32_t rem=tot-(uint32_t)grid_next[si].packetNu[c]*(grid_next[si].packet[c]+1);
            grid_next[si].heat=(uint16_t)((grid_next[si].heat+rem)>65535?65535:(grid_next[si].heat+rem));
            qEvents[52]+=rem;
        } else grid_next[si].packetNu[c]=(uint8_t)pn;
        PAR_MERGE(&grid_next[si],c,PAR_SIGN(&grid_next[si],c));
        /* spin-flip debit: the parity quantum costs 1 unit of the
         * emitting pair's circulation — the emitter's dd drops by
         * the handedness it sheds (conserved across the exchange,
         * counted via packet·par in the L ledger). */
        {
            int8_t p_=grid_next[si].packetPar[c];
            int bm=p_>0?(c&~1):(c|1);
            if(grid_next[si].winding[bm]){
                grid_next[si].winding[bm]--;
                /* the debited rung thermalizes — parity exchange
                 * costs angular momentum, not free energy; the
                 * winding unit can't just vanish from L */
                grid_next[si].heat++;
            }
        }
        grid_next[si].packet[c]++;
        grid_next[si].packetBorn[c]=(uint8_t)qTick;
        if(grid_next[si].packet[c]==1)grid_next[si].packetGen[c]=0;
        /* Newton III — emission recoil: the knot pays mass into
         * its flight register on the opposite channel (structure →
         * directed momentum, L conserved). A consistently-aligned
         * emitter accumulates net thrust opposite its radiation. */
        if(grid_next[si].mass>1){
            grid_next[si].mass--;
            grid_next[si].massFlight[c^1]++;
            jrn(si,-1,62,1);
        }
        }
        qEvents[4]++;qEvents[20]+=shed;TXN_WORK(&grid_next[si]);   /* emission = work */
    PROC_NODES_END

    AUDIT_PH(8)
    /* Phase 7: macroscopic string-breaking — forward-trace the
     * continuous >128 saturated tube, fracture only when the
     * INTEGRATED tension (the tube's length) exceeds the macro-
     * threshold, then pair-produce at the 2 endpoints. Not a
     * single-link saturation — the whole tube's tension. */
    PROC_NODES
        for(int e=3;e<=8;e++){   /* edge pairs only — faces/corners
         * are dead registers under FCC; pair production on them
         * would freeze the recoiling mass. */
            uint32_t a=grid_current[si].winding[2*e],b=grid_current[si].winding[2*e+1];
            if(a<(uint32_t)qSat||a!=b)continue;
            /* only the tube HEAD fires — the upstream neighbor must be
             * unsaturated (else every node of the same tube fractures
             * simultaneously, minting endpoint mass per node). */
            int un=nbr(x,y,z,-QChannelVec[2*e][0],-QChannelVec[2*e][1],-QChannelVec[2*e][2]);
            uint32_t ua=grid_current[un].winding[2*e],ub=grid_current[un].winding[2*e+1];
            if(ua>=(uint32_t)qSat&&ua==ub)continue;
            int len=0;
            for(int step=0;step<16;step++){
                int tni=nbr(x,y,z,QChannelVec[2*e][0]*step,QChannelVec[2*e][1]*step,QChannelVec[2*e][2]*step);
                uint32_t na=grid_current[tni].winding[2*e],nb=grid_current[tni].winding[2*e+1];
                if(na>=(uint32_t)qSat&&na==nb)len++;else break;
            }
            if(len>=12){
                /* macro-tension — the whole tube saturated: fracture,
                 * pair-produce mass at the two endpoints, and RECOIL-
                 * launch them apart along the tube axis. CONSERVED:
                 * the endpoint mass + recoil flight equals the winding
                 * actually drained — no minted energy. */
                int p2=nbr(x,y,z,QChannelVec[2*e][0]*(len-1),QChannelVec[2*e][1]*(len-1),QChannelVec[2*e][2]*(len-1));
                uint32_t totalDrain=0;
                for(int s=0;s<len;s++){
                    int tni=nbr(x,y,z,QChannelVec[2*e][0]*s,QChannelVec[2*e][1]*s,QChannelVec[2*e][2]*s);
                    uint32_t d0=grid_next[tni].winding[2*e]<64?grid_next[tni].winding[2*e]:64;
                    uint32_t d1=grid_next[tni].winding[2*e+1]<64?grid_next[tni].winding[2*e+1]:64;
                    #pragma omp atomic
                    grid_next[tni].winding[2*e]-=d0;
                    #pragma omp atomic
                    grid_next[tni].winding[2*e+1]-=d1;
                    totalDrain+=d0+d1;
                }
                if(totalDrain>128){
                    uint32_t endMass=(totalDrain-128)/2;
                    uint32_t m0=grid_next[si].mass+endMass,m1=grid_next[p2].mass+endMass;
                    #pragma omp atomic write
                    grid_next[si].mass=(uint16_t)(m0>65535?65535:m0);
                    #pragma omp atomic write
                    grid_next[p2].mass=(uint16_t)(m1>65535?65535:m1);
                    /* flight quanta only on the even sublattice —
                     * edge hops preserve parity so p2 shares si's
                     * parity; odd endpoints park mass without recoil */
                    if(IS_EVEN(x,y,z)){
                    #pragma omp atomic
                    grid_next[si].massFlight[2*e+1]+=64;   /* head recoils back */
                    #pragma omp atomic
                    grid_next[p2].massFlight[2*e]+=64;     /* tail recoils forward */
                    /* and the broken pair carries opposite charge —
                     * the tube's meson -> q + qbar signature. */
                    #pragma omp atomic
                    grid_next[si].chargeFlight[2*e+1]+=8;
                    #pragma omp atomic
                    grid_next[p2].chargeFlight[2*e]-=8;
                    /* qMaxwell: the minted q/qbar endpoints get the
                     * flux tube they were minted across — a chained
                     * deposit along the whole fractured span */
                    if(qMaxwell&0x10)
                        for(int s=0;s<len-1;s++)
                            dep_hop_J((x+QChannelVec[2*e][0]*s)&QMaskX,
                                      (y+QChannelVec[2*e][1]*s)&QMaskY,
                                      (z+QChannelVec[2*e][2]*s)&QMaskZ,
                                      QChannelVec[2*e],8*MQ_SCALE);
                    }else if(qBreakKick){
                    /* odd matter lattice: the recoil rides the
                     * momentum reservoir — each fragment gets the
                     * collapsing field's impulse directed AWAY from
                     * the break (head -v, tail +v). Jets, funded by
                     * the drained tube's own ledger share. */
                    int32_t rk=(int32_t)(endMass>>qBreakKick);
                    if(rk){
                        #pragma omp atomic
                        grid_next[si].momentum[e]-=rk;
                        #pragma omp atomic
                        grid_next[p2].momentum[e]+=rk;
                        qEvents[75]+=rk;
                    }
                    /* the q+qbar signature on the matter lattice too:
                     * opposite charge minted at the two break
                     * endpoints — sum zero, so charge is conserved.
                     * If the original endpoint carried the opposite
                     * sign, each fragment neutralizes — meson -> two
                     * neutral endpoints, never a bare quark. */
                    {int32_t c0=grid_next[si].charge+8,
                            c1=grid_next[p2].charge-8;
                     grid_next[si].charge=(int16_t)
                         (c0>32767?32767:c0<-32767?-32767:c0);
                     grid_next[p2].charge=(int16_t)
                         (c1>32767?32767:c1<-32767?-32767:c1);
                     if(qMaxwell&0x10)
                        for(int s=0;s<len-1;s++)
                            dep_hop_J((x+QChannelVec[2*e][0]*s)&QMaskX,
                                      (y+QChannelVec[2*e][1]*s)&QMaskY,
                                      (z+QChannelVec[2*e][2]*s)&QMaskZ,
                                      QChannelVec[2*e],8*MQ_SCALE);}
                    /* and the pair's chirality — the minted
                     * endpoint is a bond record, replayed like
                     * pair production's +-127, SUMMED against any
                     * prior handedness: an aligned meson endpoint
                     * neutralizes in chirality exactly as it does
                     * in charge; a bare tube yields a conjugate
                     * +127/-127 pair (recontact = the scar burn,
                     * which is consistent — it IS a q-qbar pair). */
                    {int32_t b0=grid_next[si].bondPar+127,
                            b1=grid_next[p2].bondPar-127;
                     grid_next[si].bondPar=(int8_t)
                         (b0>127?127:b0<-127?-127:b0);
                     grid_next[p2].bondPar=(int8_t)
                         (b1>127?127:b1<-127?-127:b1);}
                    }
                    qEvents[6]++;
                }
            }
        }
    PROC_NODES_END

    /* absorbing wall — zero the outer shell so torus wrap can't
     * recirculate pumped streams back into the scene */
    if(qAbsorbWall){
        int W=QWidth,H=QHeight,D=QDepth;
        for(int z=0;z<D;z++)for(int y=0;y<H;y++)for(int x=0;x<W;x++){
            if(x&&x<W-1&&y&&y<H-1&&z&&z<D-1)continue;
            memset(&grid_next[z*W*H+y*W+x],0,sizeof(NodeState));
        }
    }
    /* thermal conduction — the missing transport channel. Per
     * unordered pair (even channels visit each once): (ha-hb)>>s
     * moves hot->cold — the discrete Laplacian, antisymmetric so
     * heat sums are EXACTLY conserved. Sequential updates
     * (Gauss-Seidel flavor) but bounded. Cross-chunk writes are
     * atomic — a cold neighbor heats up and joins the process
     * list on the next rescan. Reads next, writes next. */
    if(qHeatFlow){
    PROC_NODES
        /* even channels = one member of each (c,c^1) opposite pair
         * — every unordered pair is visited exactly once */
        for(int c=0;c<QChannels;c+=2){
            const int8_t *v=QChannelVec[c];
            int ni=nbr(x,y,z,v[0],v[1],v[2]);
            int32_t d=((int32_t)grid_next[si].heat
                     -(int32_t)grid_next[ni].heat)>>qHeatFlow;
            if(d){
                #pragma omp atomic
                grid_next[si].heat-=d;
                #pragma omp atomic
                grid_next[ni].heat+=d;
            }
        }
    PROC_NODES_END
    }

    /* potential-well sweep — unconditional (NOT PROC_NODES): the
     * field must fill vacuum. Jacobi diffusion + mass source + slow
     * leak → steady state φ ~ m·exp(-r/λ)/r with λ≈16 links: the
     * well's reach extends far past any neighbor sample, so a deep
     * source outscores every local clump. Retarded — a fresh mass's
     * well grows outward 1 cell/tick. */
    if(qAttract||qLens||qWellPush){
        for(int z=0;z<QDepth;z++)for(int y=0;y<QHeight;y++)
        for(int x=0;x<QWidth;x++){
            uint32_t si=(z*QHeight+y)*QWidth+x;
            const NodeState *o=&grid_current[si];
            uint32_t s=0;
            for(int cc=0;cc<QChannels;cc++)
                s+=grid_current[nbr(x,y,z,QChannelVec[cc][0],
                    QChannelVec[cc][1],QChannelVec[cc][2])].well;
            /* Jacobi step w += (s-26w)/(26*8) with STOCHASTIC
             * rounding — integer floors killed the diffusion front
             * (a neighbor's <1-cell contribution vanished; the well
             * stayed a spike). Fractional increments propagate at the
             * right expectation rate. */
            if(qWellMode==0){
                int32_t d=(int32_t)s-QChannels*(int32_t)o->well;
                int32_t inc=d/qWellDiff;
                int32_t frac=d-inc*qWellDiff;
                if(frac&&(rand_site(si,95)%qWellDiff)<(frac<0?-frac:frac))
                    inc+=frac>0?1:-1;
                int32_t nw=(int32_t)o->well+inc
                         +(qEnergyMass?(int32_t)EREST(o)
                          :(o->mass?(int32_t)(o->mass>65535?65535:(int32_t)o->mass):0))
                         -((int32_t)o->well>>qWellLeak);
                grid_next[si].well=(uint16_t)(nw<0?0:nw>65535?65535:nw);
            }else{
                /* EIKONAL — the level-set cone: a cell inherits its
                 * deepest neighbor's field minus one hop cost. The
                 * front advances 1 cell/tick (retarded); behind it
                 * sits a linear ramp V = m - hop*r — confinement
                 * geometry. The mass re-mints its source each tick;
                 * leak rounds the far tail. */
                uint32_t mx=0;
                for(int cc=0;cc<QChannels;cc++){
                    uint32_t wn=grid_current[nbr(x,y,z,QChannelVec[cc][0],
                        QChannelVec[cc][1],QChannelVec[cc][2])].well;
                    if(wn>mx)mx=wn;
                }
                int32_t nw=mx>qWellHop?(int32_t)mx-qWellHop:0;
                if(nw<(int32_t)o->well)nw=o->well;   /* the cone
                     * holds itself — erosion is the leak's job,
                     * not the front's */
                if(qEnergyMass)nw+=(int32_t)EREST(o);
                else if(o->mass)nw+=(int32_t)(o->mass>65535?65535:o->mass);
                nw-=(int32_t)o->well>>qWellLeak;
                grid_next[si].well=(uint16_t)(nw<0?0:nw>65535?65535:nw);
            }
            if(qWellPush&&o->mass){
                /* WELLPUSH — committed mass reads the field it sits
                 * in. Gradient sampled on CURRENT wells (retarded a
                 * tick, causal); deposit on every pair axis: mass
                 * falls down-slope toward the source. Volumetric —
                 * the well permeates the interior, so every mass cell
                 * of a lump responds (bath-push could only reach the
                 * skin). */
                for(int e=0;e<13;e++){
                    int32_t wp=grid_current[nbr(x,y,z,
                        QChannelVec[2*e][0],QChannelVec[2*e][1],
                        QChannelVec[2*e][2])].well;
                    int32_t wn=grid_current[nbr(x,y,z,
                        QChannelVec[2*e+1][0],QChannelVec[2*e+1][1],
                        QChannelVec[2*e+1][2])].well;
                    grid_next[si].momentum[e]+=(int32_t)
                        (((int64_t)(qEnergyMass?EREST(o):o->mass)
                         *(wp-wn))>>qWellPush);
                }
            }
        }
    }

    /* electrostatic-field sweep — signed twin of the well pass, also
     * unconditional (the field must fill vacuum). Jacobi diffusion +
     * SIGNED charge source + slow leak + lagged zero-mean → screened
     * Coulomb φ ~ q·exp(-r/λ)/r around every charge. Retarded — a
     * fresh charge's field grows outward 1 cell/tick. */
    if(qElecSrc||qElecPush){
        int64_t eSum=0;
        for(int z=0;z<QDepth;z++)for(int y=0;y<QHeight;y++)
        for(int x=0;x<QWidth;x++){
            uint32_t si=(z*QHeight+y)*QWidth+x;
            const NodeState *o=&grid_current[si];
            if(qOpenBox&&on_shell(x,y,z)){
                /* grounded boundary: phi(infty)=0 right inside the
                 * window — kills torus wraparound contamination and
                 * the lagging g_elecMean jellium offset at once */
                grid_next[si].elec=0;
                continue;
            }
            int64_t s=0;
            for(int cc=0;cc<QChannels;cc++)
                s+=grid_current[nbr(x,y,z,QChannelVec[cc][0],
                    QChannelVec[cc][1],QChannelVec[cc][2])].elec;
            /* DETERMINISTIC Jacobi step: the <<8 fixed-point scale
             * puts the trunc residue 256x below the field unit, so
             * no stochastic rounding is needed — kills the rand_site
             * noise that seeded out-of-plane gradients (and the
             * stationary-charge self-force hops they triggered). */
            int64_t d=s-QChannels*(int64_t)o->elec;
            int64_t inc=d/qElecDiff;   /* C '/' truncates toward 0:
             * symmetric on both signs — C-exact like sshift. */
            int64_t nw=(int64_t)o->elec+inc
                     +(int64_t)qElecSrc*((int64_t)o->charge<<8)
                     -(qElecLeak?sshift64(o->elec,qElecLeak):0)
                     -g_elecMean;
            if(nw>1000000000)nw=1000000000;
            else if(nw<-1000000000)nw=-1000000000;
            grid_next[si].elec=(int32_t)nw;
            eSum+=nw;
            if(qElecPush&&o->charge&&!IS_EVEN(x,y,z)){
                /* charged odd cells ride the signed gradient —
                 * F = -q·∇elec: momentum[e] += q*(en-ep), so +q falls
                 * AWAY from a +hill (repulsion), -q toward it.
                 * Gradient read on CURRENT field (retarded, causal).
                 * e=3..8 ONLY — the six FCC edge pairs are the parity-
                 * preserving channels (odd->odd); face/corner pairs
                 * flip the sublattice, hopping the charge onto an even
                 * cell where odd-relay AND this push both switch off.
                 * The 6-edge stencil is still exactly isotropic:
                 * sum v v^T = 4*I3. */
                for(int e=3;e<9;e++){
                    int64_t ep=grid_current[nbr(x,y,z,
                        QChannelVec[2*e][0],QChannelVec[2*e][1],
                        QChannelVec[2*e][2])].elec;
                    int64_t en=grid_current[nbr(x,y,z,
                        QChannelVec[2*e+1][0],QChannelVec[2*e+1][1],
                        QChannelVec[2*e+1][2])].elec;
                    grid_next[si].momentum[e]+=sshift64(
                        o->charge*(en-ep),qElecPush);
                }
            }
        }
        /* jellium only on the closed torus: under qOpenBox the
         * grounded shell already sinks net flux — a uniform mean
         * subtraction would act as a false neutralizing background
         * (it was the r^-2.8 steepener + r*elec sag in the flaw arm). */
        g_elecMean=qOpenBox?0:eSum/QSites;
    }

    rescan_live();
    AUDIT_PH(9)   /* last phase sample — BEFORE the swap, while
                 * grid_next still holds the staged tick */
    {NodeState *t=grid_current;grid_current=grid_next;grid_next=t;}
}

/* getters/setters for the harnesses — the AoS node's state. Setters
 * mark their chunk live so seeded content is processed next tick.
 * Every function guards on grid_current: a failed init (mobile
 * Safari's wasm memory cap) leaves a dead engine — writes must
 * no-op instead of dereferencing NULL+si*NodeSize into unallocated
 * heap (the iPhone load-time OOB trap). */
int moore26_grid_ready(void){return grid_current!=0;}
uint32_t moore26_winding_get(int x,int y,int z,int c){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].winding[c];
}
void moore26_winding_set(int x,int y,int z,int c,uint32_t v){
    if(!grid_current)return;
    grid_current[z*QWidth*QHeight+y*QWidth+x].winding[c]=v;
    grid_next[z*QWidth*QHeight+y*QWidth+x].winding[c]=v;
    mark_chunk(x,y,z);
}
uint64_t moore26_packet_total(void){
    if(!grid_current)return 0;
    uint64_t t=0;
    for(uint32_t i=0;i<QSites;i++)
        for(int c=0;c<QChannels;c++)t+=grid_current[i].packet[c];
    return t;
}
uint64_t moore26_incip_total(void){
    if(!grid_current)return 0;
    uint64_t t=0;
    for(uint32_t i=0;i<QSites;i++)
        for(int c=0;c<QChannels;c++)t+=grid_current[i].incip[c];
    return t;
}
uint32_t moore26_packet_get(int x,int y,int z,int c){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].packet[c];
}
void moore26_packet_set(int x,int y,int z,int c,uint32_t v){
    if(!grid_current)return;
    if(!IS_EVEN(x,y,z))return;   /* odd sublattice is not for use —
     * quanta setters silently refuse interstitial cells */
    grid_current[z*QWidth*QHeight+y*QWidth+x].packet[c]=v;
        grid_next[z*QWidth*QHeight+y*QWidth+x].packet[c]=v;    grid_current[z*QWidth*QHeight+y*QWidth+x].packetBorn[c]=(uint8_t)qTick;
        grid_next[z*QWidth*QHeight+y*QWidth+x].packetBorn[c]=(uint8_t)qTick;    grid_current[z*QWidth*QHeight+y*QWidth+x].packetGen[c]=0;
        grid_next[z*QWidth*QHeight+y*QWidth+x].packetGen[c]=0;    mark_chunk(x,y,z);
}
void moore26_packet_nu_set(int x,int y,int z,int c,uint32_t v){
    if(!grid_current||!IS_EVEN(x,y,z))return;
    grid_current[z*QWidth*QHeight+y*QWidth+x].packetNu[c]=v;
        grid_next[z*QWidth*QHeight+y*QWidth+x].packetNu[c]=v;}
uint32_t moore26_packet_nu_get(int x,int y,int z,int c){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].packetNu[c];
}
uint32_t moore26_incipient_get(int x,int y,int z,int c){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].incip[c];
}
uint32_t moore26_incipop_get(int x,int y,int z,int c){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].incipOp[c];
}
uint32_t moore26_incipient_nu_get(int x,int y,int z,int c){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].incipNu[c];
}
uint32_t moore26_geo_gap(int x,int y,int z){
    if(!grid_current)return 0;
    return (uint32_t)geo_gap(&grid_current[z*QWidth*QHeight+y*QWidth+x],z*QWidth*QHeight+y*QWidth+x);
}
void moore26_incipient_set(int x,int y,int z,int c,uint32_t v){
    if(!grid_current)return;
    NodeState *n0=&grid_current[z*QWidth*QHeight+y*QWidth+x],
              *n1=&grid_next[z*QWidth*QHeight+y*QWidth+x];
    n0->incip[c]=n1->incip[c]=(uint8_t)(v>255?255:v);
    n0->incipBorn[c]=n1->incipBorn[c]=(uint8_t)qTick;
    n0->incipGen[c]=n1->incipGen[c]=0;
    if(!n0->incipNu[c]){n0->incipNu[c]=n1->incipNu[c]=1;}
    mark_chunk(x,y,z);
}
void moore26_incipient_nu_set(int x,int y,int z,int c,uint32_t v){
    if(!grid_current)return;
    uint8_t nv=(uint8_t)(v>255?255:v);
    grid_current[z*QWidth*QHeight+y*QWidth+x].incipNu[c]=nv;
    grid_next[z*QWidth*QHeight+y*QWidth+x].incipNu[c]=nv;
    mark_chunk(x,y,z);
}
uint32_t moore26_localdensity_get(int x,int y,int z){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].localDensity;
}
uint32_t moore26_packet_born_get(int x,int y,int z,int c){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].packetBorn[c];
}
void moore26_packet_par_set(int x,int y,int z,int c,int v){
    if(!grid_current)return;
    grid_current[z*QWidth*QHeight+y*QWidth+x].packetPar[c]=(int8_t)v;
    grid_next[z*QWidth*QHeight+y*QWidth+x].packetPar[c]=(int8_t)v;
}
void moore26_mass_set(int x,int y,int z,uint32_t v){
    if(!grid_current)return;
    grid_current[z*QWidth*QHeight+y*QWidth+x].mass=v;
    grid_next[z*QWidth*QHeight+y*QWidth+x].mass=v;
    mark_chunk(x,y,z);
}
uint32_t moore26_mass_get(int x,int y,int z){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].mass;
}
uint16_t moore26_well_get(int x,int y,int z){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].well;
}
int32_t moore26_elec_get(int x,int y,int z){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].elec;
}
void moore26_elec_set(int x,int y,int z,int v){
    if(!grid_current)return;
    if(v>1000000000)v=1000000000;else if(v<-1000000000)v=-1000000000;
    grid_current[z*QWidth*QHeight+y*QWidth+x].elec=v;
    grid_next[z*QWidth*QHeight+y*QWidth+x].elec=v;
    mark_chunk(x,y,z);
}
uint16_t moore26_heat_get(int x,int y,int z){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].heat;
}
void moore26_massflight_set(int x,int y,int z,int c,uint32_t v){
    if(!grid_current||!IS_EVEN(x,y,z))return;
    grid_current[z*QWidth*QHeight+y*QWidth+x].massFlight[c]=v;
        grid_next[z*QWidth*QHeight+y*QWidth+x].massFlight[c]=v;    mark_chunk(x,y,z);
}
uint32_t moore26_massflight_get(int x,int y,int z,int c){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].massFlight[c];
}
void moore26_chargeflight_set(int x,int y,int z,int c,int v){
    if(!grid_current||!IS_EVEN(x,y,z))return;
    grid_current[z*QWidth*QHeight+y*QWidth+x].chargeFlight[c]=(int8_t)v;
        grid_next[z*QWidth*QHeight+y*QWidth+x].chargeFlight[c]=(int8_t)v;
    mark_chunk(x,y,z);
}
uint64_t moore26_events(int i){return (i>=0&&i<96)?qEvents[i]:0;}
uint32_t moore26_journal_tick(int i){return qJTick[i&(QJRN-1)];}
uint32_t moore26_journal_kind(int i){return qJKind[i&(QJRN-1)];}
int32_t  moore26_journal_src(int i){return qJSrc[i&(QJRN-1)];}
int32_t  moore26_journal_dst(int i){return qJDst[i&(QJRN-1)];}
int32_t  moore26_journal_amt(int i){return qJAmt[i&(QJRN-1)];}
int      moore26_journal_pos(void){return qJPos;}
void moore26_phase_set(int x,int y,int z,uint32_t v){
    if(!grid_current)return;
    grid_current[z*QWidth*QHeight+y*QWidth+x].phase=v&511;
        grid_next[z*QWidth*QHeight+y*QWidth+x].phase=v&511;    mark_chunk(x,y,z);
}
uint32_t moore26_phase_get(int x,int y,int z){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].phase;
}
int32_t moore26_charge_get(int x,int y,int z){
    if(!grid_current)return 0;
    return (int32_t)grid_current[z*QWidth*QHeight+y*QWidth+x].charge;
}
void moore26_charge_set(int x,int y,int z,int v){
    if(!grid_current)return;
    grid_current[z*QWidth*QHeight+y*QWidth+x].charge=(int16_t)v;
        grid_next[z*QWidth*QHeight+y*QWidth+x].charge=(int16_t)v;    mark_chunk(x,y,z);
}
int32_t moore26_cvc(int c,int i){return QChannelVec[c][i];}

/* ---- visualizer surface (Cascade) ----
 * rg_refresh packs the four physics layers into an RGBA8 buffer the
 * JS side uploads straight to a 3D texture:
 *   R = structure (dominant winding, boosted at mass sites)
 *   G = phase (the Jacobi wake, 0-511 -> 0-255)
 *   B = heat   (the thermal sink)
 *   A = charge (signed, biased +127 — the polarization layer) */
uint32_t moore26_rg_pointer(void){return (uint32_t)(uintptr_t)rgBuf;}
void moore26_rg_refresh(void){
    const int ns=QWidth*QHeight*QDepth;
    if(!grid_current){if(rgBuf)memset(rgBuf,0,(size_t)ns*4);return;}
    if(!rgBuf)rgBuf=(uint8_t*)malloc((size_t)ns*4);
    for(int i=0;i<ns;i++){
        NodeState *n=&grid_current[i];
        uint8_t mx=0;
        for(int c=0;c<QChannels;c++)if(n->winding[c]>mx)mx=n->winding[c];
        uint8_t r=n->mass?(uint8_t)((n->mass*255)/(n->mass+64)):mx;
        /* asymptotic mass ramp — never clips: m=64->170, 256->204,
         * 4k->249 — structure stays legible at any mass */
        rgBuf[4*i+0]=r;
        rgBuf[4*i+1]=(uint8_t)(n->phase>>1);
        rgBuf[4*i+2]=(uint8_t)(n->heat>255?255:n->heat);
        int32_t ch=((int32_t)n->charge+32767)>>8;
        rgBuf[4*i+3]=(uint8_t)(ch>255?255:ch<0?0:ch);
    }
}
/* rg2 — the NEW physics layers the first texture can't carry:
 * R=packets in flight (moving flux — rail currents), G=signed dd
 * (channel-pair imbalance — handedness; 128=neutral), B/A spare. */
static uint8_t *rg2Buf=NULL;
uint8_t *moore26_rg2_pointer(void){return rg2Buf;}
void moore26_rg2_refresh(void){
    const int ns=QWidth*QHeight*QDepth;
    if(!rg2Buf)rg2Buf=(uint8_t*)malloc((size_t)ns*4);
    if(!grid_current){memset(rg2Buf,0,(size_t)ns*4);return;}
    for(int i=0;i<ns;i++){
        NodeState *n=&grid_current[i];
        uint32_t ps=0;
        for(int c=0;c<QChannels;c++)ps+=n->packet[c];
        int32_t dd=0;
        for(int e=0;e<QChannels/2;e++)dd+=(int32_t)n->winding[2*e]-(int32_t)n->winding[2*e+1];
        int32_t ds=dd>2032?127:dd<-2032?-127:dd>>4;
        rg2Buf[4*i+0]=ps>255?255:(uint8_t)ps;
        rg2Buf[4*i+1]=(uint8_t)(128+ds);
        rg2Buf[4*i+2]=0;
        rg2Buf[4*i+3]=0;
    }
}
void moore26_clear(void){
    if(!grid_current)return;
    memset(grid_current,0,(size_t)QWidth*QHeight*QDepth*sizeof(NodeState));
    if(waveF)memset(waveF,0,(size_t)QSites*3*sizeof(int16_t));
    if(waveRem)memset(waveRem,0,(size_t)QSites*sizeof(int64_t));
    if(waveEmit)memset(waveEmit,0,(size_t)QSites*sizeof(int32_t));
    if(maxE)memset(maxE,0,(size_t)QSites*3*sizeof(int32_t));
    if(maxB)memset(maxB,0,(size_t)QSites*3*sizeof(int32_t));
    if(maxE0)memset(maxE0,0,(size_t)QSites*3*sizeof(int32_t));
    if(maxB0)memset(maxB0,0,(size_t)QSites*3*sizeof(int32_t));
    if(maxJ)memset(maxJ,0,(size_t)QSites*3*sizeof(int32_t));
    if(maxRho)memset(maxRho,0,(size_t)QSites*sizeof(int32_t));
    qTick=0;
}
static uint64_t qTickSave=0;
uint32_t moore26_save(void){
    if(!grid_current)return 1;
    const size_t sz=(size_t)QWidth*QHeight*QDepth*sizeof(NodeState);
    if(!saveBuf)saveBuf=(NodeState*)malloc(sz);
    memcpy(saveBuf,grid_current,sz);
    qTickSave=qTick;   /* the drumbeat is part of the state — rand_site
     * salts every roll with it, so a saved universe must keep its
     * phase or restored runs diverge */
    return 0;
}
uint32_t moore26_restore(void){
    if(!saveBuf||!grid_current)return 1;
    memcpy(grid_current,saveBuf,(size_t)QWidth*QHeight*QDepth*sizeof(NodeState));
    qTick=qTickSave;
    return 0;
}
/* bulk telemetry — a C-side sum is far cheaper than a JS sweep */
uint64_t moore26_sum(int what){
    if(!grid_current)return 0;
    const int ns=QWidth*QHeight*QDepth;
    uint64_t t=0;
    for(int i=0;i<ns;i++){
        NodeState *n=&grid_current[i];
        switch(what){
            case 0:t+=n->mass;break;
            case 1:for(int c=0;c<QChannels;c++)t+=n->winding[c];break;
            case 2:for(int c=0;c<QChannels;c++)t+=n->packet[c];break;
            case 3:t+=n->heat;break;
            case 4:t+=n->charge<0?-(int32_t)n->charge:n->charge;break;
            case 5:for(int c=0;c<QChannels;c++)t+=n->incip[c]*INU(n,c);break;
            case 6:for(int c=0;c<QChannels;c++)t+=n->massFlight[c];break;
            case 9:for(int c=0;c<QChannels;c++)t+=(int64_t)n->packetPar[c];break;
            /* signed in-flight parity — the L ledger's flight term */
            case 7:for(int c=0;c<QChannels;c++)t+=n->chargeFlight[c]<0?-(int32_t)n->chargeFlight[c]:n->chargeFlight[c];break;
            case 8:for(int c=0;c<QChannels;c++)t+=n->packet[c]*n->packetNu[c];break;
        }
    }
    return t;
}
/* center of mass in fixed-point (x<<8) for the HUD core readout */
uint32_t moore26_cm(int axis){
    if(!grid_current)return 0;
    const int ns=QWidth*QHeight*QDepth;
    uint64_t m=0,s=0;
    for(int i=0;i<ns;i++){
        uint32_t mi=grid_current[i].mass;
        if(!mi)continue;
        int v=axis==0?i%QWidth:axis==1?(i/QWidth)%QHeight:i/(QWidth*QHeight);
        m+=mi;s+=(uint64_t)v*mi;
    }
    return m?(uint32_t)((s<<8)/m):0;
}
/* bulk-read support for wasm harnesses: the flat NodeState array —
 * JS strides it by moore26_node_size() to render the grid state. */
void *moore26_state_pointer(void){return grid_current;}
int moore26_node_size(void){return (int)sizeof(NodeState);}
/* moore26_node_off — field id -> byte offset inside NodeState.
 * Harnesses that read raw registers via state_pointer + node_size
 * MUST resolve offsets through this — a hardcoded table silently
 * rots every time the struct grows (incipOp/strainBank/
 * chargeFlight/creep insertions shifted every later field; seven
 * harnesses were reading garbage registers until this was added). */
int moore26_node_off(int fid){
    switch(fid){
        case 0:  return offsetof(NodeState,winding);
        case 1:  return offsetof(NodeState,massFlight);
        case 2:  return offsetof(NodeState,packet);
        case 3:  return offsetof(NodeState,packetNu);
        case 4:  return offsetof(NodeState,incip);
        case 5:  return offsetof(NodeState,incipNu);
        case 6:  return offsetof(NodeState,incipBorn);
        case 7:  return offsetof(NodeState,incipOp);
        case 8:  return offsetof(NodeState,packetBorn);
        case 9:  return offsetof(NodeState,packetPar);
        case 10: return offsetof(NodeState,incipPar);
        case 11: return offsetof(NodeState,ack);
        case 12: return offsetof(NodeState,ackTtl);
        case 13: return offsetof(NodeState,ackRtt);
        case 14: return offsetof(NodeState,bondDist);
        case 15: return offsetof(NodeState,strainBank);
        case 16: return offsetof(NodeState,chargeFlight);
        case 17: return offsetof(NodeState,phase);
        case 18: return offsetof(NodeState,mass);
        case 19: return offsetof(NodeState,charge);
        case 20: return offsetof(NodeState,flux);
        case 21: return offsetof(NodeState,fluxP);
        case 22: return offsetof(NodeState,fluxV);
        case 23: return offsetof(NodeState,scarPar);
        case 24: return offsetof(NodeState,heat);
        case 25: return offsetof(NodeState,localDensity);
        case 26: return offsetof(NodeState,txnWork);
        case 27: return offsetof(NodeState,bondTick);
        case 28: return offsetof(NodeState,workAge);
        case 29: return offsetof(NodeState,localTime);
        case 30: return offsetof(NodeState,bondPar);
        case 31: return offsetof(NodeState,momentum);
        case 32: return offsetof(NodeState,creep);
        case 33: return offsetof(NodeState,well);
        case 34: return offsetof(NodeState,packetGen);
        case 35: return offsetof(NodeState,incipGen);
        case 36: return offsetof(NodeState,sat);
        case 37: return offsetof(NodeState,spent);
        case 38: return offsetof(NodeState,packetFrame);
        case 39: return offsetof(NodeState,incipFrame);
        case 40: return offsetof(NodeState,desc);
        case 41: return offsetof(NodeState,oddFrame);
        case 42: return offsetof(NodeState,elec);
        default: return -1;
    }
}
#ifndef GIT_REV
#define GIT_REV "nogit"
#endif
/* build provenance — harnesses read this to refuse stale artifacts */
const char *moore26_gitrev(void){return GIT_REV;}
int moore26_channel_count(void){return QChannels;}
void moore26_fusion_wall_set(int v){qFusionWall=v;}
void moore26_commit_min_set(int v){qCommitMin=v;}
void moore26_energy_mass_set(int v){qEnergyMass=v?1:0;}
void moore26_ground_floor_set(int v){qGroundFloor=v;}
void moore26_confirm_cap_set(int v){qConfirmCap=v;}
void moore26_recoil_law_set(int v){qRecoilLaw=v<0?0:v>7?7:v;}
void moore26_catch_gate_set(int v){qCatchGate=v>0?v:16;}
void moore26_capgate_set(int v){qCapGate=v<0?0:v>2?2:v;}
void moore26_fuse_gamma_set(int v){qFuseGamma=v<0?0:v>15?15:v;}
void moore26_recon_set(int v){qRecon=v<0?0:v>255?255:v;}
void moore26_reconrad_set(int v){qReconRad=v?1:0;}
void moore26_swap_set(int v){qSwap=v<0?0:v>255?255:v;}
void moore26_mutfric_set(int v){qMutFric=v<0?0:v>255?255:v;}
void moore26_embath_set(int v){qEmBath=v<0?0:v>255?255:v;}
void moore26_batheq_set(int v){qBathEq=v<0?0:v>15?15:v;}
uint32_t moore26_pairof_get(int x,int y,int z,int c){
    return grid_current?grid_current[((z&QMaskZ)*QWidth*QHeight)
           +((y&QMaskY)*QWidth)+(x&QMaskX)].pairOf[c&31]:0;
}
void moore26_unbound_set(int v){qUnbound=v<0?0:v>511?511:v;}  /* bits 0-7 gate, bit 8 = phonon product */
void moore26_rest_decay_set(int v){qRestDecay=v<0?0:v>15?15:v;}  /* parked bare mass sheds mass>>n to heat */
void moore26_openbox_set(int v){qOpenBox=v<0?0:v>8?8:v;}  /* boundary
 * shell thickness in cells (0 = sealed torus). Content exported is
 * not destroyed — it's booked to qExport so the ledger closes:
 * internal + exported = conserved (minus calibrated sinks). */
uint64_t moore26_export_get(int i){return (i>=0&&i<4)?qExport[i]:0;}
     /* 0=packet nu, 1=mass flight, 2=heat, 3=|charge| */
void moore26_polrad_set(int v){qPolRad=v<0?0:v>255?255:v;}
void moore26_axial_catch_set(int v){qAxialCatch=v>=0&&v<16?v:0;}
void moore26_incip_ttl_set(int v){qIncipTtl=v>0&&v<250?v:6;}
void moore26_qseed_set(uint32_t v){qSeedSalt=v;}
void moore26_mode_ledger_set(int v){qModeLedger=v;}
void moore26_rung_shift_set(int v){qRungShift=v>0&&v<10?v:2;}
void moore26_attract_set(int v){qAttract=v<0?0:v>255?255:v;}
void moore26_lens_set(int v){qLens=v<0?0:v>255?255:v;}
void moore26_core_set(int v){qCore=v<0?0:v>65535?65535:v;}
void moore26_welltune_set(int diff,int leak){
    qWellDiff=diff<26?26:diff>4096?4096:diff;
    qWellLeak=leak<0?0:leak>16?16:leak;
}
void moore26_wellmode_set(int mode,int hop){
    qWellMode=mode?1:0;
    qWellHop=hop<1?1:hop>65535?65535:hop;
}
void moore26_wellpush_set(int v){qWellPush=v<0?0:v>30?30:v;}
void moore26_elec_tune_set(int src,int diff,int leak){
    qElecSrc=src<0?0:src>4096?4096:src;
    qElecDiff=diff<26?26:diff>4096?4096:diff;
    qElecLeak=leak<0?0:leak>16?16:leak;
}
void moore26_elecpush_set(int v){qElecPush=v<0?0:v>30?30:v;}
void moore26_dir_bias_set(int v){qDirBias=v;}
void moore26_deflect_align_set(int v){qDeflectAlign=v;}
void moore26_reflect_set(int v){qReflect=v<0?0:v>255?255:v;}
void moore26_arm_burst_set(int v){qArmBurst=v>0&&v<256?v:1;}
void moore26_stall_load_set(int v){qStallLoad=v>=0&&v<256?v:32;}
void moore26_carve_load_set(int v){qCarveLoad=v>=0&&v<256?v:16;}
void moore26_cap_same_set(int v){qCapSame=v>=0&&v<64?v:4;}
void moore26_cap_base_set(int v){qCapBase=v>0&&v<64?v:13;}
void moore26_cap_shift_set(int v){qCapShift=v>=0&&v<8?v:3;}
void moore26_worn_gate_set(int v){qWornGate=v>=0&&v<256?v:16;}
void moore26_sat_set(int v){qSat=v>0&&v<256?v:128;}
void moore26_charge_shed_set(int v){qChargeShed=v>=0&&v<8?v:4;}
void moore26_tension_set(int v){qTension=v<0?0:v>127?127:v;}
void moore26_string_set(int v){qString=v<0?0:v>127?127:v;}
void moore26_slack_set(int v){qSlack=v<1?1:v;}
void moore26_dd_shift_set(int v){qDdShift=v;}
void moore26_bend_shift_set(int v){qBendShift=v;}
void moore26_rad_shift_set(int v){qRadShift=v;}
int32_t moore26_chargeflight_get(int x,int y,int z,int c){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].chargeFlight[c];
}
void moore26_phase_gate_set(int v){qPhaseGate=v;}
void moore26_phase_sync_set(int v){qPhaseSync=v;}
void moore26_phase_adv_set(int v){qPhaseAdv=v;}
void moore26_offer_torque_set(int v){qOfferTorque=v>=0&&v<16?v:0;}
void moore26_merge_gate_set(int v){qMergeGate=v>=0&&v<=128?v:0;}
void moore26_merge_min_set(int v){qMergeMin=v>=0?v:0;}
void moore26_frame_gate_set(int v){qFrameGate=v?1:0;}
uint32_t moore26_packet_frame_get(int x,int y,int z,int c){
    if(!grid_current||!IS_EDGE(c))return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].packetFrame[c-6];}
void moore26_packet_frame_set(int x,int y,int z,int c,uint32_t v){
    if(!grid_current||!IS_EDGE(c)||!IS_EVEN(x,y,z)||v>=48)return;
    grid_current[z*QWidth*QHeight+y*QWidth+x].packetFrame[c-6]=(uint8_t)v;
    grid_next[z*QWidth*QHeight+y*QWidth+x].packetFrame[c-6]=(uint8_t)v;}
uint32_t moore26_incip_frame_get(int x,int y,int z,int c){
    if(!grid_current||!IS_EDGE(c))return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].incipFrame[c-6];}
void moore26_vac_floor_set(int v){qVacFloor=v>=0?v:128;}
void moore26_vac_rate_set(int v){qVacRate=v>=0?v:64;}
void moore26_vac_spec_set(int v){qVacSpec=v<0?0:v>63?63:v;}
void moore26_heat_set(int x,int y,int z,int v){
    /* seed a thermal reservoir: writes BOTH buffers (unprocessed
     * chunks never see the current->next copy) and wakes the chunk
     * ledger — a heat-only node is live now that re-emission exists */
    if(!grid_current)return;
    int i=((z&(QDepth-1))*QHeight+(y&(QHeight-1)))*QWidth+(x&(QWidth-1));
    uint16_t hv=(uint16_t)(v<0?0:v>65535?65535:v);
    grid_current[i].heat=hv;grid_next[i].heat=hv;
    mark_chunk(x&(QWidth-1),y&(QHeight-1),z&(QDepth-1));
}
void moore26_work_cap_set(int v){qWorkCap=v;}
void moore26_bond_age_set(int v){qBondAge=v;}
void moore26_align_gate_set(int v){qAlignGate=v;}
void moore26_par_gate_set(int v){qParGate=v;}
void moore26_mass_cap_set(int v){qMassCap=v;}
void moore26_momentum_set(int v){qMomentum=v;}
void moore26_launch_mode_set(int v){qLaunchMode=v;}
int32_t moore26_momentum_at_get(int x,int y,int z,int e){
    /* read the structure momentum on edge-pair e — force from
     * confirmed-offer flux asymmetry lands here (F=dp/dt) */
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth||e<0||e>12)return 0;
    return grid_current[(z*QHeight+y)*QWidth+x].momentum[e];
}
void moore26_momentum_at_set(int x,int y,int z,int e,int v){
    /* direct impulse: set momentum[pair] on one node — the placed
     * kick tool. Writes BOTH buffers — the drift reads grid_next,
     * and momentum is never copied current->next (field added after
     * the phase-copy paths), so a current-only write is invisible. */
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth||e<0||e>12)return;
    uint32_t si=(z*QHeight+y)*QWidth+x;
    grid_current[si].momentum[e]=v;grid_next[si].momentum[e]=v;
    mark_chunk(x,y,z);}
void moore26_vol_share_set(int v){qVolShare=v;}
void moore26_vol_route_set(int v){qVolRoute=v;}
void moore26_bond_share_set(int v){qBondShare=v>0&&v<16?v:0;}
void moore26_wrap_set(int v){qWrap=v&7;}
void moore26_charge_kick_set(int v){qChargeKick=v>0&&v<16?v:0;}
void moore26_charge_range_set(int v){qChargeRange=v>0&&v<32?v:0;}
void moore26_charge_flow_set(int v){qChargeFlow=v>0&&v<16?v:0;}
void moore26_transpar_set(int v){qTransPar=v?1:0;}
void moore26_transgate_set(int v){qTransGate=v?1:0;}
void moore26_charge_heat_set(int v){qChargeHeat=v>0&&v<16?v:0;}
void moore26_heat_pump_set(int v){qHeatPump=v>0&&v<512?v:0;}
void moore26_pump_carnot_set(int v){qPumpCarnot=v?1:0;}
void moore26_heat_flow_set(int v){qHeatFlow=v>0&&v<16?v:0;}
void moore26_mag_kick_set(int v){qMagKick=v>0&&v<32?v:0;}
void moore26_mag_range_set(int v){qMagRange=v>0&&v<32?v:0;}
void moore26_mag_ind_set(int v){qMagInd=v>0&&v<32?v:0;}
void moore26_ind_load_set(int v){qIndLoad=v?1:0;}
void moore26_vac_pol_set(int v){qVacPol=v>-16&&v<16?v:0;}
void moore26_vac_wave_set(int v){qVacWave=v<0?0:v>65535?65535:v;}
void moore26_wave_guide_set(int v){qWaveGuide=v;}
/* exact global symplectic wave energy
 *   H = Sum_si eps_si v^2 + Sum_{even edges (i<j), in-bounds}
 *       (fP_j - fP_i)(f_j - f_i)
 * — the quadratic ledger the qWaveGuide sub-steps book against.
 * Forward half of the edge stencil (c=6,8,...,16) counts each
 * undirected edge once; out-of-bounds neighbors are open boundary
 * (same bounds rule as Phase 1d — clipped, or folded when qWrap
 * covers that axis). */
int64_t moore26_wave_H_get(void){
    if(!grid_current)return 0;
    int64_t h=0;
    for(int z=0;z<QDepth;z++)for(int y=0;y<QHeight;y++)
    for(int x=0;x<QWidth;x++){
        if(!IS_EVEN(x,y,z))continue;
        int si=(z*QHeight+y)*QWidth+x;
        const NodeState *o=&grid_current[si];
        int64_t eps=(int64_t)1<<wave_vsl(site_maxwind(o));
        for(int a=0;a<3;a++)
            h+=eps*(int64_t)o->fluxV[a]*o->fluxV[a];
        for(int c=6;c<18;c+=2){
            const int8_t *v=QChannelVec[c];
            int hx=x+v[0],hy=y+v[1],hz=z+v[2];
            QWRAP3(hx,hy,hz);
            if(hx<0||hx>=QWidth||hy<0||hy>=QHeight
               ||hz<0||hz>=QDepth)continue;
            const NodeState *hn=&grid_current[
                (hz*QHeight+hy)*QWidth+hx];
            for(int a=0;a<3;a++)
                h+=(int64_t)(o->fluxP[a]-hn->fluxP[a])
                   *(o->flux[a]-hn->flux[a]);
        }
    }
    return h;
}
int64_t moore26_wave_rem_get(void){
    if(!waveRem)return 0;
    int64_t s=0;for(int i=0;i<QSites;i++)
        s+=waveRem[i]+(int64_t)waveEmit[i]*W_QUANT;
    return s;
}
int64_t moore26_wave_rem_at(int x,int y,int z){
    if(!waveRem||x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return 0;
    return waveRem[(z*QHeight+y)*QWidth+x];
}
/* funded wave kick: debit spent=min(d_ledger, heat) units at
 * (x,y,z) and inject the largest signed velocity kick whose exact
 * energy dv*(eps*(2v1+dv)+L1) <= spent*W_QUANT on `axis`, writing
 * fluxV+=dv AND fluxP-=dv (identity-preserving). Unfitted energy
 * banks to waveRem. Returns ledger units spent, -1 on bad target. */
int moore26_wave_kick_funded(int x,int y,int z,int axis,
                            int d_ledger,int sgn){
    if(!grid_current||!waveRem||axis<0||axis>2)return -1;
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return -1;
    if(!IS_EVEN(x,y,z))return -1;
    int si=(z*QHeight+y)*QWidth+x;
    NodeState *o=&grid_current[si];
    if(qVacWave&&(o->mass>=(uint32_t)qVacWave
                  ||wave_odd_walls(x,y,z)>=2))return -1;
    /* IDENTITY-PRESERVING KICK: fluxV += dv AND fluxP -= dv keeps
     * f - fP == v on ANY background — the kick's true energy is
     *   dH = dv*(eps*(2*v1+dv) + L1)
     * where the +dv*L1 term is the pair-strain cost of rewriting fP
     * (the dI/dt register stays meaningful: f-fP still reads the
     * velocity). Debit spent=min(d_ledger,heat) first, then the
     * largest |dv| the budget covers; the unfitted share banks to
     * waveRem (settles to heat — conserved, never minted). */
    int spent=d_ledger<0?0:d_ledger;
    if(spent>(int)o->heat)spent=o->heat;
    if(spent<=0)return 0;
    int64_t eps=(int64_t)1<<wave_vsl(site_maxwind(o));
    int32_t v1=o->fluxV[axis];
    int32_t fP0=o->fluxP[axis];
    int64_t L1=0;
    for(int c=6;c<18;c++){
        const int8_t *v=QChannelVec[c];
        int hx=x+v[0],hy=y+v[1],hz=z+v[2];
        QWRAP3(hx,hy,hz);
        if(hx<0||hx>=QWidth||hy<0||hy>=QHeight
           ||hz<0||hz>=QDepth)continue;
        const NodeState *hn=&grid_current[(hz*QHeight+hy)*QWidth+hx];
        L1+=(int64_t)hn->flux[axis]-o->flux[axis];
    }
    int64_t B=2*eps*(int64_t)v1+L1;
    int64_t bud=(int64_t)spent*W_QUANT;
    int64_t rt=isqrt64(B*B+4*eps*bud);
    int64_t m=sgn>=0?(rt-B)/(2*eps):(rt+B)/(2*eps);
    if(m<0)m=0;
    int64_t mmax=sgn>=0
        ?(32767-v1<(int64_t)fP0+32768?32767-v1:(int64_t)fP0+32768)
        :((int64_t)v1+32768<32767-fP0?(int64_t)v1+32768:32767-fP0);
    if(m>mmax)m=mmax;
    int64_t dv=sgn>=0?m:-m;
    int64_t dH=eps*dv*dv+dv*B;
    if(dH>bud)return 0;
    grid_current[si].fluxV[axis]=(int16_t)(v1+dv);
    grid_current[si].fluxP[axis]=(int16_t)(fP0-dv);
    grid_next[si].fluxV[axis]=grid_current[si].fluxV[axis];
    grid_next[si].fluxP[axis]=grid_current[si].fluxP[axis];
    grid_current[si].heat=(uint16_t)(o->heat-spent);
    grid_next[si].heat=grid_current[si].heat;
    waveRem[si]+=bud-dH;
    mark_chunk(x,y,z);
    return spent;
}
void moore26_vac_flight_set(int v){qVacFlight=v?1:0;}
void moore26_pol_prop_set(int v){qPolProp=v>-16&&v<16?v:0;}
void moore26_wall_press_set(int v){qWallPress=v>0&&v<16?v:0;}
void moore26_pack_press_set(int v){qPackPress=v>0&&v<16?v:0;}
void moore26_wall_stall_set(int v){qWallStall=v;}
void moore26_creep_yield_set(int v){qCreepYield=v;}
int  moore26_creep_get(int x,int y,int z){
    if(!grid_current)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].creep;}
void moore26_field_react_set(int v){qFieldReact=v>0&&v<16?v:0;}
void moore26_wave_press_set(int v){qWavePress=v>0&&v<32?v:0;}
void moore26_diode_set(int v){qDiode=v?1:0;}
int32_t moore26_flux_get(int x,int y,int z,int a){
    if(!grid_current||a<0||a>2)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].flux[a];
}
void moore26_flux_set(int x,int y,int z,int a,int v){
    if(!grid_current||a<0||a>2)return;
    grid_current[z*QWidth*QHeight+y*QWidth+x].flux[a]=(int16_t)v;
    grid_next[z*QWidth*QHeight+y*QWidth+x].flux[a]=(int16_t)v;
    /* under qVacWave a vacuum seed is content — wake its chunk so
     * rescan_live doesn't memset the pulse before it propagates */
    if(qVacWave)mark_chunk(x,y,z);
}
int32_t moore26_fluxp_get(int x,int y,int z,int a){
    if(!grid_current||a<0||a>2)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].fluxP[a];
}
int32_t moore26_fluxv_get(int x,int y,int z,int a){
    if(!grid_current||a<0||a>2)return 0;
    return grid_current[z*QWidth*QHeight+y*QWidth+x].fluxV[a];
}
void moore26_fluxv_set(int x,int y,int z,int a,int v){
    if(!grid_current||a<0||a>2)return;
    grid_current[z*QWidth*QHeight+y*QWidth+x].fluxV[a]=(int16_t)v;
    grid_next[z*QWidth*QHeight+y*QWidth+x].fluxV[a]=(int16_t)v;
    if(qVacWave)mark_chunk(x,y,z);
}
/* ---- qMaxwell exports (Campaign 6 staggered E/B lattice) ---- */
void moore26_maxwell_set(int v){qMaxwell=v;}
void moore26_dielectric_set(int v){qDielectric=v<0?0:v>24?24:v;}
int32_t moore26_maxwell_E_get(int x,int y,int z,int a){
    if(!maxE||a<0||a>2)return 0;
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return 0;
    return maxE[(z*QHeight+y)*QWidth+x][a];
}
void moore26_maxwell_E_set(int x,int y,int z,int a,int32_t v){
    if(!maxE||a<0||a>2)return;
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return;
    maxE[(z*QHeight+y)*QWidth+x][a]=v;mark_chunk(x,y,z);
}
int32_t moore26_maxwell_B_get(int x,int y,int z,int a){
    if(!maxB||a<0||a>2)return 0;
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return 0;
    return maxB[(z*QHeight+y)*QWidth+x][a];
}
void moore26_maxwell_B_set(int x,int y,int z,int a,int32_t v){
    if(!maxB||a<0||a>2)return;
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return;
    maxB[(z*QHeight+y)*QWidth+x][a]=v;mark_chunk(x,y,z);
}
void moore26_maxwell_J_add(int x,int y,int z,int a,int32_t dj){
    /* dipole/antenna drive: signed current on edge a at (x,y,z) —
     * consumed by the next tick's Ampere-Maxwell pass */
    if(!maxJ||a<0||a>2)return;
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return;
    maxJ[(z*QHeight+y)*QWidth+x][a]+=dj;
    /* external current = real Gauss source: rho_inj(tail) -= dj,
     * rho_inj(head) += dj — keeps divE - Q*charge - rho == 0 */
    int si=(z*QHeight+y)*QWidth+x;
    maxRho[si]-=dj;
    maxRho[((z+(a==2))&QMaskZ)*QWidth*QHeight
          +((y+(a==1))&QMaskY)*QWidth
          +((x+(a==0))&QMaskX)]+=dj;
    mark_chunk(x,y,z);
}
void moore26_maxwell_dress_charge(int x,int y,int z,int32_t dq){
    /* Dirac flux string: E_x += dq*Q_SCALE on the +x edges x..W-2 —
     * divE = Q_SCALE*dq at (x,y,z) bit-exact at t=0 and the
     * neutralizing -dq image parks on the x=W-1 rim vertex, credited
     * to maxRho (a lone charge now dresses cleanly even on the
     * periodic torus). Maxwell ticks relax the string into the
     * unscreened 1/r^2 field — no Poisson solver. */
    mx_mint(x,y,z,dq);
}
int64_t moore26_maxwell_H_get(void){
    /* exact integer symplectic EM energy
     *   H = 2 Sum E^2 + 2 Sum B^2 - Sum B.curlE(E) */
    if(!maxE)return 0;
    int64_t h=0;
    for(int z=0;z<QDepth;z++)for(int y=0;y<QHeight;y++)
    for(int x=0;x<QWidth;x++){
        int si=(z*QHeight+y)*QWidth+x;
        for(int a=0;a<3;a++){
            int64_t eps_=mx_eps(x,y,z,a);
            h+=eps_*2*(int64_t)maxE[si][a]*maxE[si][a]
              +2*(int64_t)maxB[si][a]*maxB[si][a]
              -(int64_t)maxB[si][a]*mx_curlE(maxE,x,y,z,a);
        }
    }
    return h;
}
int64_t moore26_maxwell_div_err_get(int which){
    /* which=0: max |divB| over all sites (must stay 0 bit-exact);
     * which=1: max |divE - Q_SCALE*charge - rho_inj| over INTERIOR
     * sites (shell cells excluded — the sponge intentionally
     * modifies divE on the absorbing rim). rho_inj tracks ONLY
     * external maxwell_J_add drives; internal hop/conduction J
     * exactly compensates the lattice charge register's move. */
    if(!maxE)return 0;
    int64_t m=0;
    for(int z=0;z<QDepth;z++)for(int y=0;y<QHeight;y++)
    for(int x=0;x<QWidth;x++){
        int64_t d;
        if(which==0){
            d=(int64_t)mxAt(maxB,x+1,y,z,0)-mxAt(maxB,x,y,z,0)
             +(int64_t)mxAt(maxB,x,y+1,z,1)-mxAt(maxB,x,y,z,1)
             +(int64_t)mxAt(maxB,x,y,z+1,2)-mxAt(maxB,x,y,z,2);
        }else{
            if(qOpenBox&&on_shell(x,y,z))continue;
            int si=(z*QHeight+y)*QWidth+x;
            /* bound charge + charge in flight AT this site — a
             * charged quantum in transit still carries its field;
             * emit/land are register-local (sum invariant), only the
             * link crossing needs a J deposit (the pull's dep_hop_J) */
            int32_t cf=0;
            for(int c=0;c<QChannels;c++)cf+=grid_current[si].chargeFlight[c];
            /* pending-J term: deposits made AFTER Phase 1d sit in
             * maxJ until next tick's Ampere — their future divE
             * effect -divJ is part of the continuous invariant */
            d=(int64_t)mxAt(maxE,x,y,z,0)-mxAt(maxE,x-1,y,z,0)
             +(int64_t)mxAt(maxE,x,y,z,1)-mxAt(maxE,x,y-1,z,1)
             +(int64_t)mxAt(maxE,x,y,z,2)-mxAt(maxE,x,y,z-1,2)
             -(int64_t)mxAt(maxJ,x,y,z,0)+mxAt(maxJ,x-1,y,z,0)
             -(int64_t)mxAt(maxJ,x,y,z,1)+mxAt(maxJ,x,y-1,z,1)
             -(int64_t)mxAt(maxJ,x,y,z,2)+mxAt(maxJ,x,y,z-1,2)
             -(int64_t)MQ_SCALE*(grid_current[si].charge+cf)
             -(int64_t)maxRho[si];
        }
        if(d<0)d=-d;
        if(d>m)m=d;
    }
    return m;
}
int64_t moore26_maxwell_div_at(int x,int y,int z){
    /* raw Gauss residual at one site: divE - divJ - Q*charge - rho */
    if(!maxE||x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return 0;
    int si=(z*QHeight+y)*QWidth+x;
    int32_t cf=0;
    for(int c=0;c<QChannels;c++)cf+=grid_current[si].chargeFlight[c];
    return (int64_t)mxAt(maxE,x,y,z,0)-mxAt(maxE,x-1,y,z,0)
          +(int64_t)mxAt(maxE,x,y,z,1)-mxAt(maxE,x,y-1,z,1)
          +(int64_t)mxAt(maxE,x,y,z,2)-mxAt(maxE,x,y,z-1,2)
          -(int64_t)mxAt(maxJ,x,y,z,0)+mxAt(maxJ,x-1,y,z,0)
          -(int64_t)mxAt(maxJ,x,y,z,1)+mxAt(maxJ,x,y-1,z,1)
          -(int64_t)mxAt(maxJ,x,y,z,2)+mxAt(maxJ,x,y,z-1,2)
          -(int64_t)MQ_SCALE*(grid_current[si].charge+cf)
          -(int64_t)maxRho[si];
}
int32_t moore26_maxwell_E_at(int x,int y,int z,int a){
    /* alias for E_get (harness convenience) */
    return moore26_maxwell_E_get(x,y,z,a);
}
uint64_t moore26_ledger_get(void){
    /* the audit ledger L on the CURRENT buffer — every register the
     * engine can move ENERGY into: mass + heat + winding + packet nu
     * + incip nu + massFlight + the bath dump (ev44). Charge registers
     * are deliberately excluded — charge is not energy, and counting
     * |q| would double-book mints whose physical cost is the Dirac
     * string field mx_mint already funds from the bath. The closed
     * invariant: H_EM + Sum(waveRem) + Sum(waveEmit)*W_QUANT
     *       + W_QUANT*(L + Sum qExport[0..2]) == const.
     * (qExport[3] is exited |charge| — not energy.) Packet nu uses
     * the engine's nu||1 convention: a coalesced zero-nu packet
     * still costs 1 quantum on export (qExport[0] line ~2238). */
    if(!grid_current)return 0;
    uint64_t t=0;
    for(int i=0;i<QSites;i++){
        NodeState *n=&grid_current[i];
        t+=n->mass;t+=n->heat;t+=n->strainBank;
        for(int c=0;c<QChannels;c++){
            t+=n->winding[c];
            t+=(uint64_t)n->packet[c]*(n->packetNu[c]?n->packetNu[c]:1);
            t+=(uint64_t)n->incip[c]*INU(n,c);
            t+=n->massFlight[c];
        }
    }
    return t+qEvents[44]+qKickSink;
}
uint64_t moore26_ledger_part(int which){
    /* one ledger component, for isolating registry-level drift:
     * 0 mass, 1 heat, 2 winding, 3 packet nu, 4 incip nu,
     * 5 massFlight, 6 |charge|, 7 |chargeFlight|, 8 ev44 bath,
     * 9 strainBank, 10 |momentum|, 11 kick sink */
    if(!grid_current)return 0;
    uint64_t t=0;
    if(which==8)return qEvents[44];
    if(which==11)return qKickSink;
    for(int i=0;i<QSites;i++){
        NodeState *n=&grid_current[i];
        switch(which){
            case 0:t+=n->mass;break;
            case 1:t+=n->heat;break;
            case 9:t+=n->strainBank;break;
            case 10:for(int c=0;c<QChannels/2;c++)
                t+=n->momentum[c]<0?-(int64_t)n->momentum[c]
                                   :(int64_t)n->momentum[c];break;
            case 6:t+=n->charge<0?-(int32_t)n->charge:n->charge;break;
            default:
            for(int c=0;c<QChannels;c++){
                if(which==2)t+=n->winding[c];
                else if(which==3)t+=(uint64_t)n->packet[c]
                     *(n->packetNu[c]?n->packetNu[c]:1);
                else if(which==4)t+=(uint64_t)n->incip[c]*INU(n,c);
                else if(which==5)t+=n->massFlight[c];
                else if(which==7)t+=n->chargeFlight[c]<0
                     ?-(int32_t)n->chargeFlight[c]:(int32_t)n->chargeFlight[c];
            }
        }
    }
    return t;
}
void moore26_skeleton_shift_set(int v){qSkeletonShift=v<0?0:v>6?6:v;}
void moore26_chain_share_set(int v){qChainShare=v;}
void moore26_spec_mem_set(int v){qSpecMem=v<0?0:v>255?255:v;}
void moore26_bound_cond_set(int v){qBoundCond=v?1:0;}
void moore26_res_emit_set(int v){qResEmit=v;}
void moore26_par_flip_set(int v){qParFlip=v&255;}
void moore26_rail_sigma_set(int v){qRailSigma=v&255;}
void moore26_par_asym_set(int v){qParAsym=v&255;}
void moore26_bondpar_set(int x,int y,int z,int v){
    /* seeded chirality: bondPar is normally written by confirmed
     * offers — this stamps it directly for handedness tests */
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return;
    uint32_t si=(z*QHeight+y)*QWidth+x;
    grid_current[si].bondPar=(int8_t)v;grid_next[si].bondPar=(int8_t)v;
    mark_chunk(x,y,z);}
int moore26_bondpar_get(int x,int y,int z){
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return 0;
    return grid_current[(z*QHeight+y)*QWidth+x].bondPar;}
void moore26_catch_recoil_set(int v){qCatchRecoil=v?1:0;}
/* desc[] — the boundary-carried descriptor payload. Writes BOTH
 * ping-pong buffers so a poke mid-sequence stays consistent, but
 * deliberately does NOT mark_chunk: desc is invisible to node_live
 * by design, so waking its chunk would let rescan_live erase it as
 * a dead record — the descriptor needs the same quiescent margin
 * as any dead register. */
int moore26_desc_size(void){return M26_DESC_BYTES;}
void moore26_desc_set(int x,int y,int z,int i,int v){
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth||i<0||i>=M26_DESC_BYTES)return;
    uint32_t si=(z*QHeight+y)*QWidth+x;
    grid_current[si].desc[i]=(uint8_t)v;
    grid_next[si].desc[i]=(uint8_t)v;}
int moore26_desc_get(int x,int y,int z,int i){
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth||i<0||i>=M26_DESC_BYTES)return 0;
    return grid_current[(z*QHeight+y)*QWidth+x].desc[i];}
/* moore26_desc_apply_frame — the native path-holonomy vertex:
 * conjugate the cell's desc[] descriptor by its accumulated
 * oddFrame 2O element. The descriptor's {X,Y,Z} term blocks
 * transform as an observable triple under the element's Clifford
 * rotation: new[ax] = s*old[src(ax)] where src() is the internal
 * axis the rotation maps onto world ax, s its sign. Total on 2O —
 * every element is a signed axis permutation, so all 12 FCC edges
 * (xy,xz,yz planes) succeed; there is no Y-leak case. On success
 * oddFrame resets to +e: the holonomy is CONSUMED into the
 * descriptor, so a second call is a no-op, not a double-rotation.
 * Returns the applied element index. */
int moore26_desc_apply_frame(int x,int y,int z){
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return -1;
    uint32_t si=(z*QHeight+y)*QWidth+x;
    NodeState *n=&grid_current[si];
    int g=n->oddFrame;
    if(g<0||g>47)g=0;
    if(M26ROT[g][0]==1&&M26ROT[g][1]==2&&M26ROT[g][2]==3){
        n->oddFrame=0;grid_next[si].oddFrame=0;
        return g;}                          /* +-e: identity Clifford */
    int cnt[3]={n->desc[0],n->desc[1],n->desc[2]};
    for(int ax=0;ax<3;ax++){               /* corrupt-count clamp */
        int hi=M26_NSLOTS-(ax?cnt[0]+(ax>1?cnt[1]:0):0);
        if(cnt[ax]>hi)cnt[ax]=hi;if(cnt[ax]<0)cnt[ax]=0;}
    int base[3]={0,cnt[0],cnt[0]+cnt[1]};
    int tot=base[2]+cnt[2];
    uint8_t in[6*M26_NSLOTS];
    memcpy(in,n->desc+24,tot*6);
    uint8_t out[6*M26_NSLOTS];int nc[3]={0,0,0},oi=0;
    for(int ax=0;ax<3;ax++){
        int r=M26ROT[g][ax],src=(r<0?-r:r)-1,sgn=r<0?-1:1;
        nc[ax]=cnt[src];
        for(int i=0;i<cnt[src];i++){
            memcpy(out+oi,in+(base[src]+i)*6,6);
            if(sgn<0){
                int am=(int16_t)(out[oi]|(out[oi+1]<<8));
                am=-am;
                out[oi]=(uint8_t)(am&0xFF);
                out[oi+1]=(uint8_t)((am>>8)&0xFF);
            }
            oi+=6;
        }
    }
    n->desc[0]=(uint8_t)nc[0];n->desc[1]=(uint8_t)nc[1];
    n->desc[2]=(uint8_t)nc[2];
    memset(n->desc+24,0,6*M26_NSLOTS);
    memcpy(n->desc+24,out,oi);
    grid_next[si].desc[0]=n->desc[0];
    grid_next[si].desc[1]=n->desc[1];
    grid_next[si].desc[2]=n->desc[2];
    memset(grid_next[si].desc+24,0,6*M26_NSLOTS);
    memcpy(grid_next[si].desc+24,out,oi);
    n->oddFrame=0;
    grid_next[si].oddFrame=0;
    return g;
}
/* read-only: the accumulated 2O frame index a cell carries */
int moore26_odd_frame_get(int x,int y,int z){
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return 0;
    return grid_current[(z*QHeight+y)*QWidth+x].oddFrame;}
void moore26_odd_frame_set(int x,int y,int z,int v){
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return;
    if(v<0||v>47)return;
    uint32_t si=(z*QHeight+y)*QWidth+x;
    grid_current[si].oddFrame=(uint8_t)v;
    grid_next[si].oddFrame=(uint8_t)v;}
void moore26_spin_couple_set(int v){qSpinCouple=v<0?0:v>24?24:v;}
void moore26_desc_force_set(int v){qDescForce=v?1:0;}
void moore26_desc_decoh_set(int v){qDescDecoh=v;}
void moore26_rail_gate_set(int v){qRailGate=v;}
void moore26_wear_decay_set(int v){qWearDecay=v<0?0:v>16?16:v;}
int moore26_localtime_get(int x,int y,int z){
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return 0;
    return (int)grid_current[(z*QHeight+y)*QWidth+x].localTime;}
int moore26_bondtick_get(int x,int y,int z){
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return 0;
    return (int)grid_current[(z*QHeight+y)*QWidth+x].bondTick;}
int moore26_workage_get(int x,int y,int z){
    if(x<0||x>=QWidth||y<0||y>=QHeight||z<0||z>=QDepth)return 0;
    return (int)grid_current[(z*QHeight+y)*QWidth+x].workAge;}
void moore26_evap_shift_set(int v){qEvapShift=v;}
void moore26_confine_set(int v){qConfine=v<0?0:v>65535?65535:v;}
void moore26_confinevol_set(int v){qConfineVol=v!=0;}
void moore26_visc_set(int v){qVisc=v>0&&v<16?v:0;}
void moore26_chargecore_set(int v){qChargeCore=v>0&&v<32768?v:0;}
void moore26_proptime_set(int v){qPropTime=v?1:0;}
void moore26_breakkick_set(int v){qBreakKick=v>0&&v<16?v:0;}
void moore26_parcore_set(int v){qParCore=v;}
void moore26_nusplit_set(int v){qNuSplit=v<0?0:v>255?255:v;}
void moore26_tubetoll_set(int v){qTubeToll=v<0?0:v>32767?32767:v;}
void moore26_wearsplit_set(int v){qWearSplit=v!=0;}
void moore26_grav_rad_set(int v){qGravRad=v>0&&v<16?v:0;}

void moore26_absorb_set(int v){qAbsorbWall=v;}
