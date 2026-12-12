/* m26run — native Stage-2 wave-guide shot runner for the moore26 engine.
 *
 * Faithful port of script/cascade/wave-guide.mjs Stage-2 arms (slits,
 * splitter, knot, prism, cross): same dial packing, apparatus paint,
 * shot loop and det readout. Deterministic vs the wasm harness for
 * identical args (rand_site hashes on qTick/site/salt, engine-side).
 *
 * Build (x64 Native Tools / vcvars64):
 *   cl /O2 /openmp /W3 m26run.c ../moore26.c /Fe:m26run.exe
 *
 * Usage mirrors the JS harness:
 *   m26run.exe --arm=slits --shots=200 --dials=2ff,3ff,a00,23f
 */
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
#ifdef _WIN32
#include <direct.h>
#define MKDIR(d) _mkdir(d)
#else
#include <sys/stat.h>
#define MKDIR(d) mkdir((d), 0777)
#endif

/* ---- moore26 exports ---- */
extern void     moore26_init(int w, int h, int d);
extern int      moore26_grid_ready(void);
extern void     moore26_tick(void);
extern void     moore26_vac_wave_set(int v);
extern void     moore26_vac_pol_set(int v);
extern void     moore26_vac_rate_set(int v);
extern void     moore26_momentum_set(int v);
extern void     moore26_vac_flight_set(int v);
extern void     moore26_openbox_set(int v);
extern void     moore26_arm_burst_set(int v);
extern void     moore26_incip_ttl_set(int v);
extern void     moore26_embath_set(int v);
extern void     moore26_wave_guide_set(int v);
extern void     moore26_mass_set(int x, int y, int z, uint32_t v);
extern uint32_t moore26_mass_get(int x, int y, int z);
extern void     moore26_qseed_set(uint32_t v);
extern void     moore26_heat_set(int x, int y, int z, int v);
extern void     moore26_winding_set(int x, int y, int z, int c, uint32_t v);
extern uint32_t moore26_winding_get(int x, int y, int z, int c);
extern void     moore26_fluxv_set(int x, int y, int z, int a, int v);
extern void     moore26_packet_set(int x, int y, int z, int c, uint32_t v);
extern void     moore26_packet_nu_set(int x, int y, int z, int c, uint32_t v);
extern uint64_t moore26_packet_total(void);
extern uint64_t moore26_incip_total(void);
extern uint64_t moore26_events(int i);

/* ---- args: --k=v ---- */
static const char *g_argv[128]; static int g_argc;
static const char *argx(const char *k, const char *d) {
    char pfx[64]; snprintf(pfx, 64, "--%s=", k);
    for (int i = 1; i < g_argc; i++) if (!strncmp(g_argv[i], pfx, strlen(pfx)))
        return g_argv[i] + strlen(pfx);
    return d;
}
static int argi(const char *k, int d) { const char *s = argx(k, 0); return s ? atoi(s) : d; }

#define MAXCELLS 8192
typedef struct { int x, y, z, c, nu; } Launch;
typedef struct { int (*cells)[3]; int n, t0; } Src;

static int W, H, Dg;
static int even(int x, int y, int z) { return ((x + y + z) & 1) == 0; }

/* constants — identical defaults to wave-guide.mjs Stage-2 */
static int VWALL, VS, EMASS, N_SHOTS, SHOT0, DELAY, T0S, AMP2, NU, FLY, TTL, EMBATH, BATH;
static int XSRC2, XBAR2, XSCR2, XL, DETM, DETH;

static void boot2(int wg) {
    moore26_init(W, H, Dg);
    if (!moore26_grid_ready()) { fprintf(stderr, "init %dx%dx%d FAILED\n", W, H, Dg); exit(1); }
    moore26_vac_wave_set(VWALL);
    moore26_vac_pol_set(VS);
    moore26_vac_rate_set(0);
    moore26_momentum_set(0);
    moore26_vac_flight_set(1);
    moore26_openbox_set(argi("openbox", 0)); /* CLOSED: the y/z torus
      * is load-bearing — diagonal ch6/ch8 aims span the full H over
      * ~20 hops and must WRAP, not rim-export (openbox=1 measured:
      * prism/knot ballistic exits at y=31 before the det plane) */
    moore26_arm_burst_set(64);
    moore26_incip_ttl_set(TTL);
    moore26_embath_set(EMBATH);
    moore26_wave_guide_set(wg);
    /* x end walls: even cells on x=0 / x=W-1 bound the wave */
    for (int xi = 0; xi < 2; xi++) {
        int x = xi ? W - 1 : 0;
        for (int y = 0; y < H; y++) for (int z = 0; z < Dg; z++)
            if (even(x, y, z)) moore26_mass_set(x, y, z, 255);
    }
}
static void detWall(int x) {
    for (int y = 0; y < H; y++) for (int z = 0; z < Dg; z++)
        if (even(x, y, z)) { moore26_mass_set(x, y, z, (uint32_t)DETM); moore26_heat_set(x, y, z, DETH); }
}
/* clicks: [y,z,w] triples, count returned; out[y*Dg+z] = wsum>1 ? wsum : 0 */
static int clicksAt(int x, int *out) {
    int n = 0;
    for (int y = 0; y < H; y++) for (int z = 0; z < Dg; z++) {
        int w = 0;
        for (int c = 6; c <= 17; c++) w += (int)moore26_winding_get(x, y, z, c);
        out[y * Dg + z] = (w > 1) ? w : 0;
        if (w > 1) n++;
    }
    return n;
}
static void driveSrc(const Src *s, int t) {
    int t0 = s->t0 ? s->t0 : T0S;
    int sgn = (t % t0) < t0 / 2 ? 1 : -1;
    for (int i = 0; i < s->n; i++)
        moore26_fluxv_set(s->cells[i][0], s->cells[i][1], s->cells[i][2], 0, sgn * AMP2);
}
static Src srcPlane(int x0, int ylo, int yhi, int zlo, int zhi) {
    static int cells[MAXCELLS][3];
    Src s; s.cells = cells; s.n = 0; s.t0 = 0;
    for (int y = ylo; y < yhi; y++) for (int z = zlo; z < zhi; z++)
        if (even(x0, y, z) && s.n < MAXCELLS) { cells[s.n][0] = x0; cells[s.n][1] = y; cells[s.n][2] = z; s.n++; }
    return s;
}

/* runArm: fills hist[] (H), click (y,z) list for classify */
typedef struct { int y, z, w; } Click;
static Click g_clicks[MAXCELLS]; static int g_nclicks; static uint64_t g_steers;
/* --out=<dir>: smatrix-style per-job subdir — status.json heartbeat
 * (atomic tmp->rename, one write per shot) + result.json at the end.
 * Files never land flat in the working dir. */
static char g_outdir[512]; static const char *g_arm = ""; static int g_wg;
static int g_stClicks, g_stLost, g_stSplit; static uint64_t g_stEv88;
static clock_t g_t0;
static FILE *g_out;
#define OUT(...) fprintf(g_out, __VA_ARGS__)
static void writeStatus(int k) {
    if (!g_outdir[0]) return;
    char fp[600], tp[600];
    snprintf(tp, sizeof(tp), "%s\\status.tmp", g_outdir);
    snprintf(fp, sizeof(fp), "%s\\status.json", g_outdir);
    FILE *f = fopen(tp, "w");
    if (!f) return;
    fprintf(f, "{\"arm\":\"%s\",\"dial\":\"0x%x\",\"shot\":%d,\"shots\":%d,"
               "\"clicks\":%d,\"lost\":%d,\"split\":%d,\"ev88\":%llu,\"ms\":%.0f}\n",
            g_arm, g_wg, k, N_SHOTS, g_stClicks, g_stLost, g_stSplit,
            (unsigned long long)g_stEv88,
            1000.0 * (clock() - g_t0) / CLOCKS_PER_SEC);
    fclose(f);
    remove(fp); rename(tp, fp);
}

static void shotClicks(int wg, int k, void (*paint)(void), Src *srcs, int nsrcs,
                       Launch *launches, int nlaunch, int detX, int fly) {
    static int clmap[64 * 64];
    boot2(wg);
    moore26_qseed_set((uint32_t)(k + 1) * 2654435761u); /* decorrelate
      * the trial's rand_site stream — replaces k*37 dead idle ticks
      * (~2s each; dominated the wall-clock cost by late k) */
    paint();
    /* vacuum bath heat: embath kicks gate on heat>0 — seed every
     * massless even cell or the embath sweep tests drag only */
    if (BATH > 0) for (int x = 0; x < W; x++) for (int y = 0; y < H; y++) for (int z = 0; z < Dg; z++)
        if (even(x, y, z) && !moore26_mass_get(x, y, z)) moore26_heat_set(x, y, z, (uint32_t)BATH);
    uint64_t e0 = moore26_events(88);
    for (int t = 0; t < fly; t++) {
        for (int s = 0; s < nsrcs; s++) driveSrc(&srcs[s], t);
        if (t == DELAY) for (int l = 0; l < nlaunch; l++) {
            moore26_packet_set(launches[l].x, launches[l].y, launches[l].z, launches[l].c, 1);
            moore26_packet_nu_set(launches[l].x, launches[l].y, launches[l].z, launches[l].c, (uint32_t)launches[l].nu);
        }
        moore26_tick();
        if (t > DELAY && !moore26_packet_total() && !moore26_incip_total()) break;
    }
    memset(clmap, 0, sizeof(clmap));
    int n = clicksAt(detX, clmap);
    g_nclicks = 0;
    for (int y = 0; y < H; y++) for (int z = 0; z < Dg; z++)
        if (clmap[y * Dg + z]) { g_clicks[g_nclicks].y = y; g_clicks[g_nclicks].z = z; g_clicks[g_nclicks].w = clmap[y * Dg + z]; g_nclicks++; }
    (void)n;
    g_steers = moore26_events(88) - e0;
}

typedef struct { double hist[64]; int clicks, split, lost; uint64_t ev88; double *extra; int nextra; } ArmRes;

static ArmRes runArm(int wg, void (*paint)(void), Src *srcs, int nsrcs,
                     Launch *launches, int nlaunch,
                     double (*classify)(int y, int z), int detX) {
    ArmRes r; memset(&r, 0, sizeof(r));
    r.extra = malloc(sizeof(double) * N_SHOTS * 4);
    int fly = FLY ? FLY : DELAY + (detX - XL) + 6;
    g_wg = wg; g_stClicks = g_stLost = g_stSplit = 0; g_stEv88 = 0; g_t0 = clock();
    for (int k = SHOT0; k < SHOT0 + N_SHOTS; k++) {
        shotClicks(wg, k, paint, srcs, nsrcs, launches, nlaunch, detX, fly);
        r.ev88 += g_steers;
        if (g_nclicks == 0) r.lost++;
        else if (g_nclicks > 1) r.split++;
        for (int i = 0; i < g_nclicks; i++) {
            r.hist[g_clicks[i].y]++;
            r.clicks++;
            if (classify) r.extra[r.nextra++] = classify(g_clicks[i].y, g_clicks[i].z);
        }
        g_stClicks = r.clicks; g_stLost = r.lost; g_stSplit = r.split; g_stEv88 = r.ev88;
        writeStatus(k - SHOT0 + 1);
    }
    return r;
}

static void printRes(const char *tag, ArmRes *r) {
    OUT("{\"wg\":\"%s\",\"shots\":%d,\"clicks\":%d,\"split\":%d,\"lost\":%d,\"ev88\":%llu,\"hist\":[",
           tag, N_SHOTS, r->clicks, r->split, r->lost, (unsigned long long)r->ev88);
    for (int y = 0; y < H; y++) OUT("%s%d", y ? "," : "", (int)r->hist[y]);
    OUT("]");
    if (r->nextra) {
        OUT(",\"extra\":[");
        for (int i = 0; i < r->nextra; i++) OUT("%s%.1f", i ? "," : "", r->extra[i]);
        OUT("]");
    }
    OUT("}");
}

static int g_gaplo[8], g_gaphi[8], g_ngaps;
static int inGap(int y) { for (int i = 0; i < g_ngaps; i++) if (y >= g_gaplo[i] && y < g_gaphi[i]) return 1; return 0; }
static int g_xw, g_yc, g_z0;
static int g_rc, g_rh, g_kmass, g_ww, g_b, g_xdet, g_x0, g_kc[3];
static int g_mode; /* cross: 0=cross 1=loneA 2=loneB */
static int g_wedge, g_yB, g_arms[2], g_bare;
/* classify helpers (no lambdas — plain C function pointers) */
static double cls_split(int y, int z) { g_arms[y < g_yc ? 0 : 1]++; return y < g_yc ? 0.0 : 1.0; }
static double cls_knot(int y, int z) {
    /* torus-wrapped dy AND dz: unwrapped deltas across a seam read
     * the launch-angle offset as a phantom large-angle scatter */
    double dy = y - g_yB, dz = z - g_z0;
    if (dy > H / 2.0) dy -= H; else if (dy < -H / 2.0) dy += H;
    if (dz > Dg / 2.0) dz -= Dg; else if (dz < -Dg / 2.0) dz += Dg;
    double dx = g_xdet - g_kc[0];
    return atan2(sqrt(dy * dy + dz * dz), dx) * 180.0 / 3.14159265358979;
}

static void paint_slits(void) {
    for (int y = 0; y < H; y++) for (int z = 0; z < Dg; z++)
        if (even(XBAR2, y, z) && !inGap(y)) moore26_mass_set(XBAR2, y, z, (uint32_t)EMASS);
    detWall(XSCR2);
}
static void paint_splitter(void) {
    /* SAME 2-slit mask as slits — the fringe-contrast drop vs a bare
     * slit pair is the Andersen-Bohr observable */
    for (int y = 0; y < H; y++) for (int z = 0; z < Dg; z++)
        if (even(XBAR2, y, z) && !inGap(y)) moore26_mass_set(XBAR2, y, z, (uint32_t)EMASS);
    for (int x = XBAR2; x <= g_xw; x++) for (int z = 0; z < Dg; z++)
        if (even(x, g_yc, z)) moore26_mass_set(x, g_yc, z, (uint32_t)EMASS);
    detWall(XSCR2);
}
static void paint_knot(void) {
    /* g_bare: skip the composite entirely — the bare guided run is
     * the control that separates true knot scattering from the
     * generic +x plane-wave turn a guided packet makes anyway */
    if (!g_bare) for (int x = 0; x < W; x++) for (int y = 0; y < H; y++) for (int z = 0; z < Dg; z++) {
        int dx = x - g_kc[0], dy = y - g_kc[1], dz = z - g_kc[2];
        double r = sqrt((double)(dx * dx + dy * dy + dz * dz));
        if (r <= g_rc && !even(x, y, z)) moore26_mass_set(x, y, z, (uint32_t)g_kmass);
        if (r <= g_rh && even(x, y, z)) for (int c = 6; c < 18; c++) moore26_winding_set(x, y, z, c, (uint32_t)g_ww);
    }
    detWall(g_xdet);
}
static void paint_prism(void) {
    if (g_wedge) for (int x = g_x0; x < g_x0 + 12; x++) for (int y = 0; y < H; y++) for (int z = 0; z < Dg; z++) {
        if (!even(x, y, z) || x > XSCR2 - 2 || !(x < g_x0 + (y - 8 > 0 ? (y - 8) / 2 : 0))) continue;
        for (int c = 6; c < 18; c++) moore26_winding_set(x, y, z, c, (uint32_t)g_ww);
    }
    detWall(XSCR2);
}
static void paint_cross(void) { detWall(XSCR2); }

int main(int argc, char **argv) {
    g_argc = argc; for (int i = 0; i < argc && i < 128; i++) g_argv[i] = argv[i];
    const char *ARM = argx("arm", "slits"); g_arm = ARM;
    const char *od = argx("out", "");
    g_out = stdout;
    if (*od) {
        strncpy(g_outdir, od, 511); MKDIR("runs"); MKDIR(g_outdir);
        char tp[600]; snprintf(tp, sizeof(tp), "%s\\result.tmp", g_outdir);
        g_out = fopen(tp, "w");
        if (!g_out) { fprintf(stderr, "cannot open %s\n", tp); return 1; }
    }
    W = argi("w", 32); H = argi("h", 32); Dg = argi("d", 32);
    /* stage-2 mass ladder: qVacWave=200 is THE wall threshold —
     * barrier 240 mirrors + vetoes steering around slits, det 128
     * is wave-transparent yet still absorbs/confirms at line=32.
     * (was 16/24: det>=VWALL made the screen a wave mirror AND a
     * steering repeller — steered packets skated off at x=det-1) */
    VWALL = argi("vwall", 200); VS = argi("vs", 3); EMASS = argi("emass", 240);
    N_SHOTS = argi("shots", 200); SHOT0 = argi("shot0", 0); DELAY = argi("delay", 8); T0S = argi("t0", 4);
    AMP2 = argi("amp", 2000); NU = argi("nu", 64); FLY = argi("fly", 0);
    XL = argi("lx", -1); BATH = argi("bath", 0);
    TTL = argi("ttl", 40); EMBATH = argi("embath", 0);
    XSRC2 = argi("xsrc", 4); XBAR2 = argi("xbar", 12); XSCR2 = argi("xscr", 24);
    if (XL < 0) XL = XSRC2 + 2;   /* launch downstream of the driven
      * plane — on the plane itself the bilateral standing wave
      * drags p_steer packets back into [0,4] (source trapping) */
    DETM = argi("detm", 128); DETH = argi("deth", 2000);
    g_yc = H >> 1; g_z0 = Dg >> 1;

    /* dials list */
    int dials[16], ndials = 0;
    { char buf[256]; strncpy(buf, argx("dials", "2ff,3ff,a00"), 255); buf[255] = 0;
      for (char *p = strtok(buf, ","); p && ndials < 16; p = strtok(0, ","))
          dials[ndials++] = (int)strtol(p, 0, 16); }

    if (!strcmp(ARM, "slits")) {
        int NS = argi("ns", 2), SLW = argi("slitw", 4), SLD = argi("slitd", 8);
        int CL2 = argi("cl2", 0);   /* close gap1 but keep gap0 at its
          * 2-slit position — the MATCHED 1-slit control: isolates the
          * empty slit's wave contribution to the fringe histogram */
        g_ngaps = NS == 2 ? 2 : 1;
        if (CL2) { g_ngaps = 1; g_gaplo[0] = g_yc - SLD / 2 - SLW / 2; g_gaphi[0] = g_yc - SLD / 2 + SLW / 2; }
        else if (NS == 2) {
            g_gaplo[0] = g_yc - SLD / 2 - SLW / 2; g_gaphi[0] = g_yc - SLD / 2 + SLW / 2;
            g_gaplo[1] = g_yc + SLD / 2 - SLW / 2; g_gaphi[1] = g_yc + SLD / 2 + SLW / 2;
        } else { g_gaplo[0] = g_yc - SLW / 2; g_gaphi[0] = g_yc + SLW / 2; }
        Src src = srcPlane(XSRC2, 0, H, 0, Dg);
        int yT = (g_gaplo[0] + g_gaphi[0]) >> 1;
        int y0 = yT - (XBAR2 - XL);
        while (((XL + y0 + g_z0) & 1) || y0 < 0) y0--;
        Launch L[1] = {{XL, y0, g_z0, 6, NU}};
        OUT("{\"arm\":\"slits\",\"ns\":%d,\"cl2\":%d,\"y0\":%d,\"out\":{", NS, CL2, y0);
        for (int d = 0; d < ndials; d++) {
            ArmRes r = runArm(dials[d], paint_slits, &src, 1, L, 1, 0, XSCR2);
            char tag[16]; snprintf(tag, 16, "0x%x", dials[d]);
            OUT("%s\"%s\":", d ? "," : "", tag); printRes(tag, &r); free(r.extra);
        }
        OUT("}}\n");
    }
    else if (!strcmp(ARM, "splitter")) {
        g_xw = argi("xw", 18);
        Src src = srcPlane(XSRC2, 0, H, 0, Dg);
        g_ngaps = 2; g_gaplo[0] = g_yc - 6; g_gaphi[0] = g_yc - 2;
        g_gaplo[1] = g_yc + 2; g_gaphi[1] = g_yc + 6;   /* same as slits */
        if (argi("cl2", 0)) g_ngaps = 1;   /* gap0 only — matched 1-slit control */
        int y0 = ((g_gaplo[0] + g_gaphi[0]) >> 1) - (XBAR2 - XL);
        while (((XL + y0 + g_z0) & 1) || y0 < 0) y0--;
        Launch L[1] = {{XL, y0, g_z0, 6, NU}};
        OUT("{\"arm\":\"splitter\",\"xw\":%d,\"y0\":%d,\"out\":{", g_xw, y0);
        for (int d = 0; d < ndials; d++) {
            g_arms[0] = g_arms[1] = 0;
            ArmRes r = runArm(dials[d], paint_splitter, &src, 1, L, 1, cls_split, XSCR2);
            char tag[16]; snprintf(tag, 16, "0x%x", dials[d]);
            OUT("%s\"%s\":", d ? "," : "", tag); printRes(tag, &r);
            OUT(",\"arms\":{\"low\":%d,\"high\":%d}", g_arms[0], g_arms[1]); free(r.extra);
        }
        OUT("}}\n");
    }
    else if (!strcmp(ARM, "knot")) {
        g_rc = argi("rc", 2); g_rh = argi("rh", 4); g_kmass = argi("kmass", 500); g_ww = argi("ww", 64);
        g_kc[0] = W >> 1; g_kc[1] = g_yc; g_kc[2] = g_z0;
        g_b = argi("b", 6); g_xdet = argi("xdet", 28);
        Src src = srcPlane(XSRC2, 0, H, 0, Dg);
        int y0 = g_yc + g_b - (g_kc[0] - XL);
        if (y0 < 0) y0 = 0; if ((XL + y0 + g_z0) & 1) y0--;
        Launch L[1] = {{XL, y0, g_z0, 6, NU}};
        g_yB = (y0 + g_xdet - XL) % H;   /* y wraps the lattice torus */
        OUT("{\"arm\":\"knot\",\"rc\":%d,\"rh\":%d,\"b\":%d,\"y0\":%d,\"yBall\":%d,\"out\":{", g_rc, g_rh, g_b, y0, g_yB);
        /* bare (no-knot) vs knot at every dial — the bare centroid is
         * the confound control: a guided packet on the empty +x wave
         * already leaves the 45deg line, so scattering must be read
         * knot-minus-bare, not theta-vs-yBall alone */
        for (int bare = 0; bare < 2; bare++) {
            g_bare = bare;
            OUT("%s:{", bare ? ",\"bare\"" : "\"knot\"");
            for (int d = 0; d < ndials; d++) {
                ArmRes r = runArm(dials[d], paint_knot, &src, 1, L, 1, cls_knot, g_xdet);
                char tag[16]; snprintf(tag, 16, "0x%x", dials[d]);
                OUT("%s\"%s\":", d ? "," : "", tag); printRes(tag, &r); free(r.extra);
            }
            OUT("}");
        }
        OUT("}}\n");
    }
    else if (!strcmp(ARM, "prism")) {
        g_x0 = argi("x0", 14); g_ww = argi("ww", 64);
        Src src = srcPlane(XSRC2, g_yc - 6, g_yc + 6, 0, Dg);
        int y0 = g_yc; while (((XL + y0 + g_z0) & 1) || y0 < 0) y0--;   /* inside the beam */
        Launch L[1] = {{XL, y0, g_z0, 6, NU}};
        int yB = (y0 + XSCR2 - XL) % H;
        OUT("{\"arm\":\"prism\",\"x0\":%d,\"y0\":%d,\"yBall\":%d,\"out\":{", g_x0, y0, yB);
        for (int w = 0; w < 2; w++) {
            g_wedge = w;
            OUT("%s\"%s\":{", w ? ",\n" : "", w ? "wedge" : "bare");
            for (int d = 0; d < ndials; d++) {
                ArmRes r = runArm(dials[d], paint_prism, &src, 1, L, 1, 0, XSCR2);
                char tag[16]; snprintf(tag, 16, "0x%x", dials[d]);
                OUT("%s\"%s\":", d ? "," : "", tag); printRes(tag, &r);
                double s = 0, m = 0; for (int y = 0; y < H; y++) { s += r.hist[y] * y; m += r.hist[y]; }
                OUT(",\"yCentroid\":%.2f", m ? s / m : 0.0); free(r.extra);
            }
            OUT("}");
        }
        OUT("}}\n");
    }
    else if (!strcmp(ARM, "cross")) {
        int T0B = argi("t0b", 6);
        const char *mode = argx("mode", "cross");
        g_mode = !strcmp(mode, "loneA") ? 1 : !strcmp(mode, "loneB") ? 2 : 0;
        int YA = 6, YB = 26;
        static Src srcA, srcB;
        static int ca[64][3], cb[64][3];
        srcA.cells = ca; srcA.n = 0; srcA.t0 = 0;
        for (int y = YA - 2; y < YA + 3; y++) for (int z = g_z0 - 2; z < g_z0 + 3; z++)
            if (even(XSRC2, y, z)) { ca[srcA.n][0] = XSRC2; ca[srcA.n][1] = y; ca[srcA.n][2] = z; srcA.n++; }
        srcB.cells = cb; srcB.n = 0; srcB.t0 = 0;
        for (int y = YB - 2; y < YB + 3; y++) for (int z = g_z0 - 2; z < g_z0 + 3; z++)
            if (even(XSRC2, y, z)) { cb[srcB.n][0] = XSRC2; cb[srcB.n][1] = y; cb[srcB.n][2] = z; srcB.n++; }
        Src match[2], mis[2]; int nsrc;
        if (g_mode == 0) { match[0] = srcA; match[1] = srcB; nsrc = 2; }
        else if (g_mode == 1) { match[0] = srcA; nsrc = 1; }
        else { match[0] = srcB; nsrc = 1; }
        mis[0] = match[0]; if (nsrc > 1) { mis[1] = match[1]; mis[1].t0 = T0B; }
        Launch Lm[2]; int nl;
        if (g_mode == 0) { Lm[0] = (Launch){XL, YA, g_z0, 6, NU}; Lm[1] = (Launch){XL, YB, g_z0, 8, NU}; nl = 2; }
        else if (g_mode == 1) { Lm[0] = (Launch){XL, YA, g_z0, 6, NU}; nl = 1; }
        else { Lm[0] = (Launch){XL, YB, g_z0, 8, NU}; nl = 1; }
        OUT("{\"arm\":\"cross\",\"mode\":\"%s\",\"t0\":%d,\"t0b\":%d,\"out\":{", mode, T0S, T0B);
        for (int tg = 0; tg < 2; tg++) {
            Src *ss = tg ? mis : match;
            OUT("%s\"%s\":{", tg ? "," : "", tg ? "mismatch" : "match");
            for (int d = 0; d < ndials; d++) {
                ArmRes r = runArm(dials[d], paint_cross, ss, nsrc, Lm, nl, 0, XSCR2);
                char tag[16]; snprintf(tag, 16, "0x%x", dials[d]);
                OUT("%s\"%s\":", d ? "," : "", tag); printRes(tag, &r);
                OUT(",\"landed\":["); int f = 1;
                for (int y = 0; y < H; y++) if (r.hist[y]) { OUT("%s%d", f ? "" : ",", y); f = 0; }
                OUT("]"); free(r.extra);
            }
            OUT("}");
        }
        OUT("}}\n");
    }
    else { fprintf(stderr, "unknown arm %s\n", ARM); return 1; }
    if (g_out != stdout) {
        fclose(g_out);
        char tp[600], fp[600];
        snprintf(tp, sizeof(tp), "%s\\result.tmp", g_outdir);
        snprintf(fp, sizeof(fp), "%s\\result.json", g_outdir);
        remove(fp); rename(tp, fp);
    }
    return 0;
}
