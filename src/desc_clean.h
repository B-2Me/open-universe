/* desc_clean.h — clean-room Contractive Relational Descriptor.
 * Standalone float-free C implementation of
 * docs/contractive-descriptor.md (the bravais3 descriptor register).
 * NO floating point anywhere in this module: Q1.14 fixed-point
 * amplitudes, integer sine table, truncate-toward-zero shifts,
 * i64 exact-precision merges, u64 unshifted ev87 accounting.
 *
 * 256B record layout:
 *   b[0..2]  = cnt[3]   block term counts (blocks ordered X,Y,Z)
 *   b[3]     = nt       dict high-water mark (<=16)
 *   b[4]     = flags    (bit0 = record present, mirroring moore26)
 *   b[5..7]  = pad
 *   b[8..39] = dict[16] u16 LE tags (0 = free slot)
 *   b[40..255] = 36 x {i16 amp Q1.14 LE, u32 word LE}
 *                word = 16 positions x 2-bit Pauli {I,X,Y,Z},
 *                position = dict slot index. */
#ifndef DESC_CLEAN_H
#define DESC_CLEAN_H
#include <stdint.h>

#define DC_BYTES    256
#define DC_NSLOTS   36
#define DC_NDICT    16
#define DC_Q14      16384          /* amplitude scale S */
#define DC_PERIOD   102912         /* 402*256 = 2pi in Q14 angle units */
#define DC_QUARTER  25728          /* DC_PERIOD/4 */
#define DC_WMAX     8              /* Pauli-weight cap on bath positions */
#define DC_BATH     32768          /* bath tags: 32768 | hash15(ni,ax) */

/* ---- tags ---- */
uint16_t dc_birth_tag(uint32_t site, uint32_t n); /* 1..32767 */
uint16_t dc_bath_tag(uint32_t ni, int world_ax);  /* 32768|hash15 */

/* ---- trig (integer only) ---- */
int32_t  dc_sin14(int32_t th);     /* period DC_PERIOD */
int32_t  dc_cos14(int32_t th);
/* ang in 1/256 turns -> coin-guarded (c14,s14) with c^2+s^2 <= S^2 */
void     dc_coin(int ang, int32_t *c14, int32_t *s14);

/* ---- packed-record ops ---- */
/* One bath kick U = exp(-i th/2 P_ax X_e) on local block ax.
 * Returns evicted norm^2 (unshifted amp^2, u64). wmax=DC_WMAX, 0=off. */
uint64_t dc_kick_axis(uint8_t *d, int ax, int32_t c14, int32_t s14,
                      uint16_t etag, int wmax);
/* One material neighbor ni: mode 1 = world-Z dephase (mapped through
 * carrier frame f), mode 2 = isotropic 3-axis (world axes each hash
 * (ni,world_ax)); ang>128 (inverse leg) iterates axes 2,1,0 so the
 * mode-2 eraser is an exact U†. Returns evicted norm^2. */
uint64_t dc_kick_nbr(uint8_t *d, uint32_t ni, int mode, int ang,
                     int frame, int wmax);
/* Full 3-block Heisenberg contraction, moore26 convention: returns
 * round(4*C_AB) on the M26DOT scale (product +-4, singlet -12). */
int      dc_contract(const uint8_t *dA, int fA,
                     const uint8_t *dB, int fB);
int64_t  dc_norm2(const uint8_t *d);          /* sum amp_i^2 */
int      dc_terms(const uint8_t *d);          /* cnt0+cnt1+cnt2 */
int      dc_nt(const uint8_t *d);
/* Conjugate record by 2O element g (block permutation + signs),
 * in place on the packed record (term count preserved). */
void     dc_frame_rotate(uint8_t *d, int g);
/* Razor: write a definite Z-eigenword record on `tag` (planted-fault
 * separated-wing commit; spec section 6). */
void     dc_commit_z(uint8_t *d, int sgn, uint16_t tag);
void     dc_wipe(uint8_t *d);                 /* DESC_WIPE */
int      dc_rot(int g, int ax);               /* M26ROT[g][ax] */

/* ---- in-memory record (minting, integer RY2, frame conj, corr) ----
 * Terms hold final Q1.14 amplitudes; n may exceed DC_NSLOTS while a
 * record is being manipulated (e.g. post-RY2 pre-holonomy) — pack
 * runs the same merge/W-cap/prune/GC pipeline as a kick. */
typedef struct { int8_t blk; int32_t amp; uint32_t w; } DCTerm;
typedef struct {
    uint16_t dict[DC_NDICT];
    int      nt;                 /* high-water slot mark */
    int      flags;
    DCTerm   t[2*DC_NSLOTS];
    int      n;
} DCRec;

void     dc_unpack(const uint8_t *d, DCRec *r);
uint64_t dc_pack(uint8_t *d, DCRec *r);       /* returns evicted norm^2 */
int64_t  dc_rec_norm2(const DCRec *r);
/* Integer RY2 on an in-memory record about the local Y axis:
 * Z' = c*Z + s*X, X' = c*X - s*Z (i64 merge, single sshift14). */
void     dc_ry2(DCRec *r, int32_t c14, int32_t s14);
void     dc_rec_conj(DCRec *r, int g);        /* new[ax]=sgn*old[|r|-1] */
/* Single-block correlator <qA_blk . qB_blk> Pauli-word expectation on
 * |0..0>: returns C in Q1.14 units (16384 = 1.0, singlet ZZ = -16384). */
int32_t  dc_corr_blk(const DCRec *A, int blkA,
                     const DCRec *B, int blkB);
/* Word product for minting (Y = i*X*Z): returns word, *ph = 0..3
 * (powers of i). */
uint32_t dc_wmul(uint32_t w1, uint32_t w2, int *ph);
/* Insert/find a tag in a rec dict; returns slot or -1 (full). */
int      dc_dict_slot(DCRec *r, uint16_t tag);

/* ---- local two-record Clifford gates (W10 entanglement swap) ----
 * Strictly local Deutsch-Hayden gates on MEETING records: remote
 * wings are never touched. Descriptors from independent mints carry
 * disjoint dicts; gates first align both records on the union dict
 * (<=16 tags) so word products compose position-wise. */
/* Hadamard on one record: X<->Z block swap, Y amps negate
 * (H X H = Z, H Z H = X, H Y H = -Y). Zero multiply. */
void     dc_hadamard(DCRec *r);
/* Pauli-word product of A's blkA terms with B's blkB terms over the
 * merged dictionary -> out->blkOut (out's dict = the union). Amps
 * multiply Q1.14 x Q1.14 with one sshift14; anti-Hermitian
 * (odd-phase) products drop — for real Hermitian products of
 * commuting disjoint-tag words the dropped sector is empty. */
void     dc_poly_mul(const DCRec *A, int blkA, const DCRec *B, int blkB,
                     DCRec *out, int blkOut);
/* Local CNOT on meeting records (ctrl,tgt):
 *   X_c' = X_c.X_t   Z_c' = Z_c     X_t' = X_t    Z_t' = Z_c.Z_t
 *   Y' = i X' Z' (su(2) closure rederived per record).
 * Both records end on the union dict. */
void     dc_cnot(DCRec *ctrl, DCRec *tgt);
/* Conditioned 4-body correlator for the heralded swap:
 *   E = <O_A . P(m1,m2) . O_D> / <P(m1,m2)>,
 *   P(m1,m2) = (I + m1*M1)(I + m2*M2)/4  with the Bell observables
 *   M1 = B's blk-2 terms (post-CNOT+H Z_B'' = X_B X_C) and
 *   M2 = C's blk-2 terms (Z_B Z_C).  A and D are read-only.
 * m1,m2 in {+1,-1}; returns E in Q1.14 (16384 = 1.0). */
int32_t  dc_eval_4body(const DCRec *A, int blkA,
                       const DCRec *B, const DCRec *C,
                       const DCRec *D, int blkD, int m1, int m2);

#endif
