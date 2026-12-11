/* desc[M26_DESC_BYTES] shared codec — the ONE copy of the format.
 * All desc harnesses import from here; the six inline copies
 * rotted the same way raw-offset tables did.
 *
 * Layout (format v1, M26_DESC_BYTES=256 default -> NSLOTS=38):
 *   b[0]=nx b[1]=ny b[2]=nz      block term counts
 *   b[3]=nt                      tag dictionary size (0..16)
 *   b[4]=0x01 | flags<<4         v1 low nibble | flags high nibble
 *   b[5..7]=0                    reserved
 *   b[8..23]=dict[16]            u8 birth tags, 0=empty
 *   b[24..]=NSLOTS*6B slots:     int16 LE amp (Q8.8) | uint32 LE word
 *     word = 16 positions x 2-bit Pauli (00=I 01=X 10=Y 11=Z);
 *     position k refers to dict[k]. Blocks in canonical X,Y,Z
 *     order: X=[0..nx) Y=[nx..nx+ny) Z=[nx+ny..nx+ny+nz).
 * Term objects: {a:number, w:Map(tag->'I'|'X'|'Y'|'Z')}; callers may
 * omit d.Y (and d.X) — absent blocks pack as count 0. */
export const P2B = { I: 0, X: 1, Y: 2, Z: 3 }, B2P = ['I', 'X', 'Y', 'Z'];
export const HEAT = { v: 0 }, EVICT = { n: 0 };  /* pack-side loss ledger */

export const descBytes = q => q._moore26_desc_size();
export const nslots = nbytes => ((nbytes - 24) / 6) | 0;

export function packDesc(d, nbytes = 256, flags = 1) {
  const b = new Uint8Array(nbytes), SLOTS = nslots(nbytes);
  const terms = [];
  for (const t of (d.X || [])) terms.push({ ...t, op: 'X' });
  for (const t of (d.Y || [])) terms.push({ ...t, op: 'Y' });
  for (const t of (d.Z || [])) terms.push({ ...t, op: 'Z' });
  const dict = [];
  for (const t of [...terms].sort((x, y) => Math.abs(y.a) - Math.abs(x.a)))
    for (const tag of t.w.keys()) if (!dict.includes(tag)) dict.push(tag);
  const useDict = dict.slice(0, 16), over = new Set(dict.slice(16));
  let slots = terms.filter(t => {
    for (const tag of t.w.keys()) if (over.has(tag)) { HEAT.v += t.a * t.a; EVICT.n++; return false; }
    return true;
  });
  if (slots.length > SLOTS) {
    const keep = new Set([...slots].sort((x, y) => Math.abs(y.a) - Math.abs(x.a)).slice(0, SLOTS));
    slots = slots.filter(t => { if (!keep.has(t)) { HEAT.v += t.a * t.a; EVICT.n++; return false; } return true; });
  }
  const nxs = slots.filter(t => t.op === 'X').length,
        nys = slots.filter(t => t.op === 'Y').length,
        nzs = slots.length - nxs - nys;
  b[0] = nxs; b[1] = nys; b[2] = nzs; b[3] = useDict.length;
  b[4] = 0x01 | (flags << 4);
  useDict.forEach((t, i) => b[8 + i] = t);
  slots.forEach((t, i) => {
    let w = 0;
    for (const [tag, p] of t.w) w |= P2B[p] << (2 * useDict.indexOf(tag));
    w >>>= 0;
    const ri = Math.max(-32768, Math.min(32767, Math.trunc(t.a * 256)));
    HEAT.v += t.a * t.a - (ri / 256) * (ri / 256);
    const am = ri & 0xFFFF, o = 24 + i * 6;
    b[o] = am & 0xFF; b[o + 1] = (am >> 8) & 0xFF;
    b[o + 2] = w & 0xFF; b[o + 3] = (w >>> 8) & 0xFF;
    b[o + 4] = (w >>> 16) & 0xFF; b[o + 5] = (w >>> 24) & 0xFF;
  });
  return b;
}

export function unpackDesc(b) {
  const nx = b[0], ny = b[1], nz = b[2], nt = b[3], flags = b[4] >> 4;
  const tags = [...b.slice(8, 8 + nt)], terms = [];
  for (let i = 0; i < nx + ny + nz; i++) {
    const o = 24 + i * 6;
    let am = (b[o] | (b[o + 1] << 8)); if (am & 0x8000) am -= 0x10000;
    const w = (b[o + 2] | (b[o + 3] << 8) | (b[o + 4] << 16) | (b[o + 5] << 24)) >>> 0, wm = new Map();
    for (let k = 0; k < 16; k++) { const p = (w >>> (2 * k)) & 3; if (p) wm.set(tags[k], B2P[p]); }
    terms.push({ a: am / 256, w: wm });
  }
  return { tags, X: terms.slice(0, nx), Y: terms.slice(nx, nx + ny),
           Z: terms.slice(nx + ny, nx + ny + nz), flags };
}

/* engine I/O — byte-at-a-time through the poked-window API (same
 * pattern as the old per-file copies; size comes from the wasm) */
export const dget = (q, x, y, z) => {
  const n = q._moore26_desc_size(), b = new Uint8Array(n);
  for (let i = 0; i < n; i++) b[i] = q._moore26_desc_get(x, y, z, i);
  return b;
};
export const dset = (q, x, y, z, b) => {
  for (let i = 0; i < b.length; i++) q._moore26_desc_set(x, y, z, i, b[i]);
};
export const dzero = q => new Uint8Array(q._moore26_desc_size());
