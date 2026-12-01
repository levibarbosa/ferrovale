// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
/**
 * [CAMADA 2] Navegação em grade: linha de visão, A* com suavização por visibilidade e
 * steering com desvio de obstáculos. Usado pelo clicar-para-andar e pela IA (monstros,
 * aliados, aldeões). Determinístico, sem RNG.
 */
import { hit } from '../world/SpatialGrid';

export function steer(o, ex, ez, sp, ck) {
  const l = Math.hypot(ex, ez) || 1;
  const sd = o.sd || 1;
  for (const a0 of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9]) {
    const a = a0 * sd;
    const c = Math.cos(a),
      s = Math.sin(a),
      dx = (ex * c - ez * s) / l * sp,
      dz = (ex * s + ez * c) / l * sp;
    if (!hit(o.x + dx, o.z + dz) && !(ck && ck(o.x + dx, o.z + dz))) {
      o.x += dx;
      o.z += dz;
      if (a) o.sd = a > 0 ? 1 : -1;
      return 1;
    }
  }
  return 0;
}
const PGS = .5;
let PB = null;
let PN = 0;
export function los(x0, z0, x1, z1) {
  const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .25);
  for (let i = 1; i < n; i++) if (hit(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)) return 0;
  return 1;
}
export function findPath(x0, z0, x1, z1) {
  const CAP = 34,
    M = 8,
    ax = Math.max(Math.min(x0, x1) - M, x0 - CAP),
    az = Math.max(Math.min(z0, z1) - M, z0 - CAP),
    bx = Math.min(Math.max(x0, x1) + M, x0 + CAP),
    bz = Math.min(Math.max(z0, z1) + M, z0 + CAP);
  x1 = Math.max(ax + .3, Math.min(bx - .3, x1));
  z1 = Math.max(az + .3, Math.min(bz - .3, z1));
  const GW = Math.ceil((bx - ax) / PGS),
    GH = Math.ceil((bz - az) / PGS),
    N = GW * GH;
  if (N > PN) {
    PN = N;
    PB = {
      g: new Float32Array(N),
      f: new Int32Array(N),
      c: new Uint8Array(N),
      b: new Uint8Array(N)
    };
  }
  const g = PB.g,
    from = PB.f,
    cd = PB.c,
    blk = PB.b;
  g.fill(1e9, 0, N);
  cd.fill(0, 0, N);
  blk.fill(0, 0, N);
  const okc = (a, b) => {
    if (a < 0 || b < 0 || a >= GW || b >= GH) return 0;
    const k = b * GW + a;
    let v = blk[k];
    if (!v) v = blk[k] = hit(ax + (a + .5) * PGS, az + (b + .5) * PGS) ? 2 : 1;
    return v == 1;
  };
  const cl = (x, z) => [Math.max(0, Math.min(GW - 1, Math.floor((x - ax) / PGS))), Math.max(0, Math.min(GH - 1, Math.floor((z - az) / PGS)))];
  let [sa, sb] = cl(x0, z0),
    [ga, gb] = cl(x1, z1);
  if (!okc(ga, gb)) {
    let bs = null,
      bd = 1e9;
    for (let r = 1; r <= 8 && !bs; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) == r && okc(ga + a, gb + b) && a * a + b * b < bd) {
      bd = a * a + b * b;
      bs = [ga + a, gb + b];
    }
    if (!bs) return null;
    [ga, gb] = bs;
  }
  const S = sb * GW + sa,
    Gl = gb * GW + ga,
    h = (a, b) => {
      const dx = Math.abs(a - ga),
        dz = Math.abs(b - gb);
      return dx + dz - .586 * Math.min(dx, dz);
    },
    hk = [],
    hf = [];
  const push = (k, f) => {
    let i = hk.length;
    hk.push(k);
    hf.push(f);
    while (i > 0) {
      const p = i - 1 >> 1;
      if (hf[p] <= f) break;
      hk[i] = hk[p];
      hf[i] = hf[p];
      i = p;
    }
    hk[i] = k;
    hf[i] = f;
  };
  const pop = () => {
    const k = hk[0],
      lk = hk.pop(),
      lf = hf.pop();
    if (hk.length) {
      let i = 0;
      const n = hk.length;
      for (;;) {
        const l = 2 * i + 1,
          r = l + 1;
        let m = i,
          mf = lf;
        if (l < n && hf[l] < mf) {
          m = l;
          mf = hf[l];
        }
        if (r < n && hf[r] < mf) m = r;
        if (m == i) break;
        hk[i] = hk[m];
        hf[i] = hf[m];
        i = m;
      }
      hk[i] = lk;
      hf[i] = lf;
    }
    return k;
  };
  g[S] = 0;
  push(S, h(sa, sb));
  let ex = 0;
  while (hk.length && ex++ < 12000) {
    const k = pop();
    if (cd[k]) continue;
    cd[k] = 1;
    if (k == Gl) break;
    const a = k % GW,
      b = k / GW | 0;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const na = a + dx,
        nb = b + dz;
      if (!okc(na, nb) || dx && dz && (!okc(a + dx, b) || !okc(a, b + dz))) continue;
      const nk = nb * GW + na,
        c = g[k] + (dx && dz ? 1.414 : 1);
      if (c < g[nk]) {
        g[nk] = c;
        from[nk] = k;
        push(nk, c + h(na, nb));
      }
    }
  }
  if (!cd[Gl]) return null;
  const pts = [];
  for (let k = Gl; k != S; k = from[k]) pts.push([ax + (k % GW + .5) * PGS, az + ((k / GW | 0) + .5) * PGS]);
  pts.reverse();
  const la = pts.length ? pts[pts.length - 1] : [x0, z0];
  if (!hit(x1, z1) && Math.hypot(la[0] - x1, la[1] - z1) < .8) pts.push([x1, z1]);
  const out = [];
  let c = [x0, z0],
    i = 0;
  while (i < pts.length) {
    let j = pts.length - 1;
    while (j > i && !los(c[0], c[1], pts[j][0], pts[j][1])) j--;
    out.push(pts[j]);
    c = pts[j];
    i = j + 1;
  }
  return out;
}
export function fp(o, sp, ck) {
  const w = o.path && o.path[0];
  if (!w) return 0;
  if (Math.hypot(w[0] - o.x, w[1] - o.z) < .2) {
    o.path.shift();
    return fp(o, sp, ck);
  }
  return steer(o, w[0] - o.x, w[1] - o.z, sp, ck);
}
