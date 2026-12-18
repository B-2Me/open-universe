/* desc_clean.c — clean-room Contractive Relational Descriptor.
 * See docs/contractive-descriptor.md. All integer: no float ops. */
#include "desc_clean.h"
#include <string.h>

/* ---------- sshift: truncate toward ZERO on both signs ---------- */
static inline int32_t sshift64(int64_t v, int sh) {
    int64_t r = v >= 0 ? (v >> sh) : -((-v) >> sh);
    return r > INT32_MAX ? INT32_MAX : r < INT32_MIN ? INT32_MIN : (int32_t)r;
}
static inline int64_t sshiftL(int64_t v, int sh) {
    return v >= 0 ? (v >> sh) : -((-v) >> sh);
}

/* ---------- 2O conjugation table (generated from build_frames) ---- */
static const int8_t DC_ROT[48][3] = {
  {1,2,3},{1,2,3},{1,-2,-3},{1,-2,-3},{-1,2,-3},{-1,2,-3},{-1,-2,3},{-1,-2,3},
  {1,3,-2},{1,-3,2},{1,-3,2},{1,3,-2},{-3,2,1},{3,2,-1},{3,2,-1},{-3,2,1},
  {2,-1,3},{-2,1,3},{-2,1,3},{2,-1,3},{2,3,1},{3,1,2},{-3,-1,2},{-2,3,-1},
  {3,-1,-2},{-2,-3,1},{2,-3,-1},{-3,1,-2},{-3,1,-2},{2,-3,-1},{-2,-3,1},
  {3,-1,-2},{-2,3,-1},{-3,-1,2},{3,1,2},{2,3,1},{2,1,-3},{-2,-1,-3},
  {-2,-1,-3},{2,1,-3},{3,-2,1},{-3,-2,-1},{-3,-2,-1},{3,-2,1},{-1,3,2},
  {-1,-3,-2},{-1,-3,-2},{-1,3,2}
};
int dc_rot(int g, int ax) {
    if (g < 0 || g > 47) g = 0;
    if (ax < 0 || ax > 2) ax = 0;
    return DC_ROT[g][ax];
}

/* ---------- Q1.14 sine: quarter table [0,pi/2], 129 pts ----------
 * DC_QUARTER = 25728 = 201*128, so idx = m/201, frac = m%201
 * (same shape as moore26 fsin8 but at 64x resolution). Linear interp
 * error ~0.3 LSB; the coin guard absorbs any residual. */
static const int16_t DC_SIN_Q14[129] = {
  0,201,402,603,804,1005,1205,1406,
  1606,1806,2006,2205,2404,2603,2801,2999,
  3196,3393,3590,3786,3981,4176,4370,4563,
  4756,4948,5139,5330,5520,5708,5897,6084,
  6270,6455,6639,6823,7005,7186,7366,7545,
  7723,7900,8076,8250,8423,8595,8765,8935,
  9102,9269,9434,9598,9760,9921,10080,10238,
  10394,10549,10702,10853,11003,11151,11297,11442,
  11585,11727,11866,12004,12140,12274,12406,12537,
  12665,12792,12916,13039,13160,13279,13395,13510,
  13623,13733,13842,13949,14053,14155,14256,14354,
  14449,14543,14635,14724,14811,14896,14978,15059,
  15137,15213,15286,15357,15426,15493,15557,15619,
  15679,15736,15791,15843,15893,15941,15986,16029,
  16069,16107,16143,16176,16207,16235,16261,16284,
  16305,16324,16340,16353,16364,16373,16379,16383,
  16384};
int32_t dc_sin14(int32_t th) {
    int64_t m = th % DC_PERIOD; if (m < 0) m += DC_PERIOD;
    int neg = 0;
    if (m >= DC_PERIOD/2) { neg = 1; m -= DC_PERIOD/2; }
    if (m > DC_QUARTER) m = DC_PERIOD/2 - m;   /* fold to [0, pi/2] */
    int idx = (int)(m / 201), frac = (int)(m - (int64_t)idx * 201);
    if (idx > 127) { idx = 127; frac = 201; }
    int s = DC_SIN_Q14[idx]
          + (int)(((int64_t)(DC_SIN_Q14[idx+1] - DC_SIN_Q14[idx]) * frac) / 201);
    return neg ? -s : s;
}
int32_t dc_cos14(int32_t th) { return dc_sin14(th + DC_QUARTER); }

/* ang (1/256 turns) -> coin-guarded (c14,s14): th14 = ang*402 exact
 * (period 402*256 divides by 256 with zero remainder — kills the
 * Q8.8 (a*1608+128)>>8 half-integer asymmetry at ang=16). Coin
 * guard: deflate |c14| until c^2+s^2 <= S^2 (never upscale). */
void dc_coin(int ang, int32_t *c14, int32_t *s14) {
    int64_t th = ((int64_t)(ang & 0xffff) * 402) % DC_PERIOD;
    int32_t s = dc_sin14((int32_t)th), c = dc_cos14((int32_t)th);
    while ((int64_t)c*c + (int64_t)s*s > (int64_t)DC_Q14*DC_Q14)
        c += c > 0 ? -1 : 1;
    *c14 = c; *s14 = s;
}

/* ---------- tags ---------- */
uint16_t dc_birth_tag(uint32_t site, uint32_t n) {
    /* 15-bit: per-site monotonic counter xor-folded with site hash —
     * kills moore26's 8-bit 11.9% collision floor. */
    uint32_t v = ((site * 2654435761u) >> 16) ^ n;
    uint16_t t = (uint16_t)(v & 0x7FFF);
    return t ? t : 1;
}
uint16_t dc_bath_tag(uint32_t ni, int world_ax) {
    /* (ni, world_ax) hashing: an isotropic 3-axis kick addresses
     * three INDEPENDENT bath modes; shared across oddFrame carriers
     * so a world-Z bath stays shared on moving pairs (DFS). */
    uint32_t h = ni * 2654435761u ^ (uint32_t)world_ax * 2246822519u;
    return (uint16_t)(DC_BATH | ((h >> 17) & 0x7FFF));
}

/* ---------- packed record access ---------- */
static int rd_cnt(const uint8_t *d, int b) { return d[b] <= DC_NSLOTS ? d[b] : DC_NSLOTS; }
int dc_nt(const uint8_t *d) { return d[3] > DC_NDICT ? DC_NDICT : d[3]; }
int dc_terms(const uint8_t *d) { return rd_cnt(d,0)+rd_cnt(d,1)+rd_cnt(d,2); }
static int rd_amp(const uint8_t *d, int i) {
    const uint8_t *s = d + 40 + i*6;
    return (int16_t)(s[0] | (s[1] << 8));
}
static uint32_t rd_word(const uint8_t *d, int i) {
    const uint8_t *s = d + 40 + i*6;
    return s[2] | ((uint32_t)s[3]<<8) | ((uint32_t)s[4]<<16) | ((uint32_t)s[5]<<24);
}
static void wr_term(uint8_t *d, int i, int32_t amp, uint32_t w) {
    uint8_t *s = d + 40 + i*6;
    uint16_t ua = (uint16_t)(int16_t)amp;
    s[0] = ua & 0xFF; s[1] = ua >> 8;
    s[2] = w & 0xFF; s[3] = (w>>8) & 0xFF; s[4] = (w>>16) & 0xFF; s[5] = (w>>24) & 0xFF;
}
int64_t dc_norm2(const uint8_t *d) {
    int64_t s = 0; int n = dc_terms(d);
    for (int i = 0; i < n; i++) { int a = rd_amp(d,i); s += (int64_t)a*a; }
    return s;
}
int64_t dc_rec_norm2(const DCRec *r) {
    int64_t s = 0;
    for (int i = 0; i < r->n; i++) s += (int64_t)r->t[i].amp * r->t[i].amp;
    return s;
}

/* ---------- dict helpers ---------- */
static int dget_tag(const uint8_t *d, int k) {
    return d[8+2*k] | (d[9+2*k] << 8);
}
static void dset_tag(uint8_t *d, int k, uint16_t t) {
    d[8+2*k] = t & 0xFF; d[9+2*k] = t >> 8;
}
/* find slot holding `tag` in packed dict; -1 absent */
static int dfind(const uint8_t *d, int nt, uint16_t tag) {
    for (int k = 0; k < nt; k++) if (dget_tag(d,k) == tag && tag) return k;
    return -1;
}
/* find-or-alloc: existing slot, then a freed (dict[k]==0) slot,
 * then fresh nt++ slot; -1 if dict full. */
static int dalloc(uint8_t *d, int *ntp, uint16_t tag) {
    int nt = *ntp, k = dfind(d, nt, tag);
    if (k >= 0) return k;
    for (k = 0; k < nt; k++) if (!dget_tag(d,k)) { dset_tag(d,k,tag); return k; }
    if (nt < DC_NDICT) { dset_tag(d, nt, tag); *ntp = nt+1; return nt; }
    return -1;
}
int dc_dict_slot(DCRec *r, uint16_t tag) {
    for (int k = 0; k < r->nt; k++) if (r->dict[k] == tag && tag) return k;
    for (int k = 0; k < r->nt; k++) if (!r->dict[k]) { r->dict[k] = tag; return k; }
    if (r->nt < DC_NDICT) { r->dict[r->nt] = tag; return r->nt++; }
    return -1;
}

/* ---------- store pipeline (shared by kick + pack) ----------
 * terms already hold final Q1.14 amps. Order per spec section 5:
 * W-cap -> top-|amp| prune -> tag GC -> repack blocks X,Y,Z. */
static uint64_t dc_store(uint8_t *d, uint16_t *dict, int nt,
                         DCTerm *T, int nT, int wmax) {
    uint64_t ev = 0;
    int w_ = 0;
    /* drop zero-amp */
    for (int i = 0; i < nT; i++) if (T[i].amp != 0) T[w_++] = T[i];
    nT = w_;
    /* W-cap: count non-I fields at positions whose dict tag is a
     * bath tag (>=32768); over-W terms bank amp^2 to ev87 BEFORE
     * the capacity prune. */
    if (wmax > 0) {
        w_ = 0;
        for (int i = 0; i < nT; i++) {
            int wgt = 0;
            for (int k = 0; k < nt; k++)
                if (dict[k] >= DC_BATH && ((T[i].w >> (2*k)) & 3)) wgt++;
            if (wgt > wmax) ev += (uint64_t)T[i].amp * T[i].amp;
            else T[w_++] = T[i];
        }
        nT = w_;
    }
    /* top-|amp| capacity prune */
    if (nT > DC_NSLOTS) {
        for (int k = 0; k < DC_NSLOTS; k++) {
            int mi = k;
            for (int j = k+1; j < nT; j++) {
                int64_t aj = T[j].amp, am = T[mi].amp;
                if ((aj<0?-aj:aj) > (am<0?-am:am)) mi = j;
            }
            DCTerm tp = T[k]; T[k] = T[mi]; T[mi] = tp;
        }
        for (int j = DC_NSLOTS; j < nT; j++)
            ev += (uint64_t)T[j].amp * T[j].amp;
        nT = DC_NSLOTS;
    }
    /* tag GC: any dict slot that is I in every surviving term is
     * freed (position-indexed, so reuse is repack-free). */
    for (int k = 0; k < nt; k++) {
        if (!dict[k]) continue;
        int used = 0;
        for (int i = 0; i < nT; i++)
            if ((T[i].w >> (2*k)) & 3) { used = 1; break; }
        if (!used) dict[k] = 0;
    }
    /* repack: header + blocks ordered X,Y,Z */
    int nb2[3] = {0,0,0};
    for (int i = 0; i < nT; i++) nb2[T[i].blk]++;
    d[0] = (uint8_t)nb2[0]; d[1] = (uint8_t)nb2[1]; d[2] = (uint8_t)nb2[2];
    d[3] = (uint8_t)nt; d[4] |= 1;
    for (int k = 0; k < DC_NDICT; k++) dset_tag(d, k, dict[k]);
    int bs[3] = {0, nb2[0], nb2[0]+nb2[1]}, wp[3] = {0,0,0};
    for (int i = 0; i < nT; i++) {
        int b = T[i].blk, o = bs[b] + wp[b]++;
        wr_term(d, o, T[i].amp, T[i].w);
    }
    memset(d + 40 + nT*6, 0, (size_t)(DC_BYTES - 40 - nT*6));
    return ev;
}

/* ---------- read-only unpack ---------- */
void dc_unpack(const uint8_t *d, DCRec *r) {
    memset(r, 0, sizeof *r);
    int cnt[3], base[3] = {0,0,0};
    for (int b = 0; b < 3; b++) {
        cnt[b] = rd_cnt(d,b);
        if (b) base[b] = base[b-1] + cnt[b-1];
        if (cnt[b] > DC_NSLOTS - base[b]) cnt[b] = DC_NSLOTS - base[b];
        if (cnt[b] < 0) cnt[b] = 0;
        if (b < 2) base[b+1] = base[b] + cnt[b];
    }
    r->nt = dc_nt(d); r->flags = d[4];
    for (int k = 0; k < DC_NDICT; k++) r->dict[k] = dget_tag(d,k);
    for (int b = 0; b < 3; b++)
        for (int i = 0; i < cnt[b]; i++) {
            r->t[r->n].blk = (int8_t)b;
            r->t[r->n].amp = rd_amp(d, base[b]+i);
            r->t[r->n].w   = rd_word(d, base[b]+i);
            r->n++;
        }
}

/* ---------- pack in-memory record (merge + store pipeline) ------- */
uint64_t dc_pack(uint8_t *d, DCRec *r) {
    /* merge same (blk,word) in int32, saturate */
    DCTerm M[2*DC_NSLOTS]; int nM = 0;
    for (int i = 0; i < r->n; i++) {
        int j;
        for (j = 0; j < nM; j++)
            if (M[j].blk == r->t[i].blk && M[j].w == r->t[i].w) {
                int64_t a = (int64_t)M[j].amp + r->t[i].amp;
                if (a > 32767) a = 32767;
                if (a < -32768) a = -32768;
                M[j].amp = (int32_t)a; break;
            }
        if (j == nM && nM < 2*DC_NSLOTS) M[nM++] = r->t[i];
    }
    /* dict sync: rec's dict may hold tags not yet in packed record —
     * write the rec dict wholesale (positions are authoritative). */
    return dc_store(d, r->dict, r->nt, M, nM, DC_WMAX);
}

/* ---------- the contractive bath kick ---------- */
typedef struct { int8_t blk; int64_t num; uint32_t w; } DNum;
static void dst_add(DNum *D, int *n, int blk, uint32_t w, int64_t num) {
    if (!num) return;
    for (int j = 0; j < *n; j++)
        if (D[j].blk == blk && D[j].w == w) { D[j].num += num; return; }
    if (*n < 2*DC_NSLOTS) { D[*n].blk = (int8_t)blk; D[*n].num = num; D[*n].w = w; (*n)++; }
    /* Dst overflow beyond 2*NSLOTS is impossible (<=2 terms per src) */
}

uint64_t dc_kick_axis(uint8_t *d, int ax, int32_t c14, int32_t s14,
                      uint16_t etag, int wmax) {
    DCRec R; dc_unpack(d, &R);
    uint16_t dict[DC_NDICT]; memcpy(dict, R.dict, sizeof dict);
    int nt = R.nt;
    int lo = (ax+1)%3, hi = (ax+2)%3;
    int epos = dfind(d, nt, etag);
    uint64_t ev = 0;
    DNum Dst[2*DC_NSLOTS]; int nD = 0;
    for (int i = 0; i < R.n; i++) {
        int b = R.t[i].blk;
        int64_t a0 = R.t[i].amp;
        if (b == lo || b == hi) {
            /* unshifted i64 numerator merge — Parseval-exact */
            dst_add(Dst, &nD, b, R.t[i].w, a0 * c14);
            if (!s14 || !a0) continue;
            int dst = (b == lo) ? hi : lo;
            int64_t ga = a0 * s14;
            if (dst == lo) ga = -ga;
            if (epos < 0) {
                /* lazy dict insert on first real emission */
                int32_t gaS = sshift64(ga, 14);
                if (!gaS) continue;
                epos = dalloc(d, &nt, etag);   /* writes dict bytes */
                if (epos >= 0) dict[epos] = etag;
                else { ev += (uint64_t)gaS*gaS; continue; }
            }
            uint32_t w2 = R.t[i].w;
            int pe = (w2 >> (2*epos)) & 3;
            if (pe == 0) w2 |= (uint32_t)1 << (2*epos);        /* I -> X_e */
            else if (pe == 1) w2 &= ~((uint32_t)3 << (2*epos));/* X -> I */
            else { /* Y/Z bath factor -> iZ/iY unrepresentable:
                    * term banks evicted norm^2 (post-shift amp^2) */
                int32_t gaS = sshift64(ga, 14);
                ev += (uint64_t)gaS*gaS; continue;
            }
            dst_add(Dst, &nD, dst, w2, ga);
        } else dst_add(Dst, &nD, b, R.t[i].w, a0 * DC_Q14); /* untouched */
    }
    /* single sshift14 per merged Dst term; saturation loss banks */
    DCTerm T[2*DC_NSLOTS]; int nT = 0;
    for (int i = 0; i < nD; i++) {
        int64_t lin = sshiftL(Dst[i].num, 14);
        int32_t a = lin > 32767 ? 32767 : lin < -32768 ? -32768 : (int32_t)lin;
        if (lin != a) ev += (uint64_t)(lin*lin - (int64_t)a*a);
        T[nT].blk = Dst[i].blk; T[nT].amp = a; T[nT].w = Dst[i].w; nT++;
    }
    ev += dc_store(d, dict, nt, T, nT, wmax);
    return ev;
}

uint64_t dc_kick_nbr(uint8_t *d, uint32_t ni, int mode, int ang,
                     int frame, int wmax) {
    int32_t c, s; dc_coin(ang, &c, &s);
    uint64_t ev = 0;
    if (mode == 1) {
        /* world-Z dephase: map world ax 2 through the carrier frame */
        int r = dc_rot(frame, 2);
        int axw = r < 0 ? -r : r;
        int32_t sw = r < 0 ? -s : s;
        ev += dc_kick_axis(d, axw-1, c, sw, dc_bath_tag(ni, 2), wmax);
    } else {
        /* isotropic 3-axis: each world axis is its own bath mode.
         * ang>128 (inverse leg) runs 2,1,0 for exact U†. */
        int order[3] = {0,1,2};
        if (ang > 128) { order[0]=2; order[1]=1; order[2]=0; }
        for (int i = 0; i < 3; i++) {
            int wax = order[i];
            int r = dc_rot(frame, wax);
            int axw = r < 0 ? -r : r;
            int32_t sw = r < 0 ? -s : s;
            ev += dc_kick_axis(d, axw-1, c, sw, dc_bath_tag(ni, wax), wmax);
        }
    }
    return ev;
}

/* ---------- contractions ---------- */
/* shared evaluator: sum e(wA,wB)*aA*aB over term pairs.
 * Per shared tag t: Z-types {I,Z} compatible; {I,Z}x{X,Y} -> e=0;
 * XX/YY -> ph+=0; X.Y -> ph+=1; Y.X -> ph+=3. B-only tags must be
 * I/Z on B. Returns i64 sum in Q2.28 units. */
static int64_t corr_sum(const DCRec *A, int blkA,
                        const DCRec *B, int blkB) {
    int64_t sum = 0;
    for (int i = 0; i < A->n; i++) {
        if (A->t[i].blk != blkA) continue;
        for (int j = 0; j < B->n; j++) {
            if (B->t[j].blk != blkB) continue;
            int ph = 0, bad = 0;
            for (int k = 0; k < A->nt; k++) {
                int t = A->dict[k]; if (!t) continue;
                int pa = (A->t[i].w >> (2*k)) & 3;
                int kb = -1;
                for (int m = 0; m < B->nt; m++)
                    if (B->dict[m] == t) { kb = m; break; }
                int pb = kb >= 0 ? (B->t[j].w >> (2*kb)) & 3 : 0;
                int za = (pa == 0 || pa == 3), zb = (pb == 0 || pb == 3);
                if (za && zb) continue;
                if (za != zb) { bad = 1; break; }
                if (pa == pb) continue;
                ph += (pa == 1) ? 1 : 3;
            }
            if (!bad) for (int k = 0; k < B->nt; k++) {
                int t = B->dict[k]; if (!t) continue;
                int inA = 0;
                for (int m = 0; m < A->nt; m++) if (A->dict[m] == t) { inA = 1; break; }
                if (inA) continue;
                int pb = (B->t[j].w >> (2*k)) & 3;
                if (pb == 1 || pb == 2) { bad = 1; break; }
            }
            if (bad) continue;
            int e = (ph & 1) ? 0 : ((ph & 2) ? -1 : 1);
            if (!e) continue;
            sum += (int64_t)e * A->t[i].amp * B->t[j].amp;
        }
    }
    return sum;
}

/* C in Q1.14 units, round-half (reporting only — never stored) */
int32_t dc_corr_blk(const DCRec *A, int blkA,
                    const DCRec *B, int blkB) {
    int64_t s = corr_sum(A, blkA, B, blkB);
    return sshift64(s + (s >= 0 ? (1<<13) : -(1<<13)), 14);
}

/* full 3-block contract on packed records, moore26 convention:
 * round(4*C_AB), virtual frame alignment via M26ROT. */
int dc_contract(const uint8_t *dA, int fA, const uint8_t *dB, int fB) {
    DCRec A, B; dc_unpack(dA, &A); dc_unpack(dB, &B);
    if (fA < 0 || fA > 47) fA = 0;
    if (fB < 0 || fB > 47) fB = 0;
    int64_t sum = 0;
    for (int ax = 0; ax < 3; ax++) {
        int rA = DC_ROT[fA][ax], rB = DC_ROT[fB][ax];
        int srcA = (rA<0?-rA:rA)-1, sgnA = rA<0?-1:1;
        int srcB = (rB<0?-rB:rB)-1, sgnB = rB<0?-1:1;
        int64_t s = corr_sum(&A, srcA, &B, srcB);
        sum += sgnA*sgnB*s;
    }
    int64_t s4 = sum * 4;
    return (int)sshift64(s4 + (s4 >= 0 ? (1<<27) : -(1<<27)), 28);
}

/* ---------- in-memory ops ---------- */
static void rec_add(DCRec *r, int blk, int32_t amp, uint32_t w) {
    if (!amp) return;
    for (int j = 0; j < r->n; j++)
        if (r->t[j].blk == blk && r->t[j].w == w) {
            int64_t a = (int64_t)r->t[j].amp + amp;
            if (a > 32767) a = 32767;
            if (a < -32768) a = -32768;
            r->t[j].amp = (int32_t)a; return;
        }
    if (r->n < 2*DC_NSLOTS) {
        r->t[r->n].blk = (int8_t)blk; r->t[r->n].amp = amp; r->t[r->n].w = w;
        r->n++;
    }
}
/* integer RY2: Z' = c*Z + s*X, X' = c*X - s*Z (i64 numerator merge,
 * one sshift14 per merged term — same discipline as the kick). */
void dc_ry2(DCRec *r, int32_t c14, int32_t s14) {
    DNum D[2*2*DC_NSLOTS]; int nD = 0;
    for (int i = 0; i < r->n; i++) {
        int b = r->t[i].blk; int64_t a = r->t[i].amp;
        if (b == 2)      { dst_add(D, &nD, 2, r->t[i].w,  a*c14);
                           dst_add(D, &nD, 0, r->t[i].w, -a*s14); }
        else if (b == 0) { dst_add(D, &nD, 0, r->t[i].w,  a*c14);
                           dst_add(D, &nD, 2, r->t[i].w,  a*s14); }
        else               dst_add(D, &nD, 1, r->t[i].w,  a*DC_Q14);
    }
    DCRec out; memset(&out, 0, sizeof out);
    memcpy(out.dict, r->dict, sizeof out.dict);
    out.nt = r->nt; out.flags = r->flags;
    for (int i = 0; i < nD; i++) {
        int64_t lin = sshiftL(D[i].num, 14);
        int32_t a = lin > 32767 ? 32767 : lin < -32768 ? -32768 : (int32_t)lin;
        if (a) rec_add(&out, D[i].blk, a, D[i].w);
    }
    *r = out;
}
void dc_rec_conj(DCRec *r, int g) {
    if (g < 0 || g > 47) g = 0;
    /* pull convention (moore26_desc_apply_frame): ROT[g][ax] names
     * the SOURCE block for output ax — new[ax] = sgn*old[|r|-1].
     * ROT is not an involution for 3-cycles, so gather per output
     * block rather than pushing terms forward. */
    DCRec out; memset(&out, 0, sizeof out);
    memcpy(out.dict, r->dict, sizeof out.dict);
    out.nt = r->nt; out.flags = r->flags;
    for (int ax = 0; ax < 3; ax++) {
        int rr = DC_ROT[g][ax], src = (rr<0?-rr:rr)-1, sgn = rr<0?-1:1;
        for (int i = 0; i < r->n; i++)
            if (r->t[i].blk == src)
                { out.t[out.n].blk = (int8_t)ax;
                  out.t[out.n].amp = sgn * r->t[i].amp;
                  out.t[out.n].w   = r->t[i].w; out.n++; }
    }
    *r = out;
}
void dc_frame_rotate(uint8_t *d, int g) {
    DCRec r; dc_unpack(d, &r);
    dc_rec_conj(&r, g);
    /* conj preserves term count: write back directly (no prune) */
    int nb2[3] = {0,0,0};
    for (int i = 0; i < r.n; i++) nb2[r.t[i].blk]++;
    d[0] = (uint8_t)nb2[0]; d[1] = (uint8_t)nb2[1]; d[2] = (uint8_t)nb2[2];
    int bs[3] = {0, nb2[0], nb2[0]+nb2[1]}, wp[3] = {0,0,0};
    for (int i = 0; i < r.n; i++)
        wr_term(d, bs[r.t[i].blk] + wp[r.t[i].blk]++, r.t[i].amp, r.t[i].w);
}
void dc_commit_z(uint8_t *d, int sgn, uint16_t tag) {
    memset(d, 0, DC_BYTES);
    d[3] = 1; d[4] = 1;
    dset_tag(d, 0, tag);
    d[0] = 1; d[1] = 1; d[2] = 1;
    int32_t s = sgn >= 0 ? DC_Q14 : -DC_Q14;
    wr_term(d, 0, DC_Q14, 1);            /* X: X_tag */
    wr_term(d, 1, s,      2);            /* Y: s*Y_tag */
    wr_term(d, 2, s,      3);            /* Z: s*Z_tag */
}
void dc_wipe(uint8_t *d) { memset(d, 0, DC_BYTES); }

/* Pauli word product (for minting): per position p1,p2 ->
 * I.P=P, P.I=P, P.P=I, X.Y=iZ(+1), Y.X=-iZ(+3), Y.Z=iX, Z.Y=-iX,
 * Z.X=iY, X.Z=-iY. *ph accumulates powers of i (mod 4). */
uint32_t dc_wmul(uint32_t w1, uint32_t w2, int *ph) {
    static const int8_t PM[4][4] = { /* [p1][p2] -> {result, phase(+1=+i,+3=-i)} */
        {0,1,2,3}, {1,0,3,2}, {2,3,0,1}, {3,2,1,0} };
    static const int8_t PH[4][4] = {
        {0,0,0,0}, {0,0,1,3}, {0,3,0,1}, {0,1,3,0} };
    uint32_t w = 0; int p = 0;
    for (int k = 0; k < DC_NDICT; k++) {
        int p1 = (w1 >> (2*k)) & 3, p2 = (w2 >> (2*k)) & 3;
        w |= (uint32_t)PM[p1][p2] << (2*k);
        p += PH[p1][p2];
    }
    *ph = p & 3;
    return w;
}
