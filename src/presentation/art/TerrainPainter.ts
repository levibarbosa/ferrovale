// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { CFG } from '../../core/SaveManager';
import { SHC, TPL, ZPL } from '../../data/world/biomes.data';
import { G, h2r, mk } from './PixelCanvas';
import { ROADC, TPR, ZPR } from './TerrainTiles';
import { biome, hh, ihs, vn } from '../../simulation/world/ChunkGenerator';

/* estrutura do chão do chunk: limites de bioma deslocados por ruído (bordas irregulares) e manchas por zona (solo exposto, musgo, cascalho...) */
export function terrMacro(g, x0, z0) {
  const W = 512,
    TB2 = new Uint8Array(324);
  for (let j = -1; j < 17; j++) for (let i = -1; i < 17; i++) {
    const x = x0 + i * 2 + 1,
      z = z0 + j * 2 + 1;
    TB2[(j + 1) * 18 + i + 1] = biome(x + (hh(x * .37, z * .53) - .5) * 4, z + (hh(z * .41 + 3, x * .29) - .5) * 4);
  }
  const tb = (px, py) => TB2[(Math.max(-1, Math.min(16, Math.floor(py / 32))) + 1) * 18 + Math.max(-1, Math.min(16, Math.floor(px / 32))) + 1];
  /* campos de ruído amostrados a cada 1 unidade (33x33 nós) e interpolados por célula de 8px: deslocamento da borda, zona e ondulação */
  const NX = new Float32Array(1089),
    NY = new Float32Array(1089),
    NZ = new Float32Array(1089),
    NR = new Float32Array(1089);
  for (let j = 0; j < 33; j++) for (let i = 0; i < 33; i++) {
    const wx = x0 + i,
      wz = z0 + j,
      k = j * 33 + i;
    NX[k] = vn(wx / 1.9 + 3.3, wz / 1.9 - 8.1);
    NY[k] = vn(wx / 1.9 - 5.2, wz / 1.9 + 2.7);
    NZ[k] = vn(wx / 6.5 + 17.1, wz / 6.5 - 23.3);
    NR[k] = vn(wx / 2.6 + 7.7, wz / 2.6 + 1.9);
  }
  const bil = (F, u, v) => {
    const i = u | 0,
      j = v | 0,
      fu = u - i,
      fv = v - j,
      k = j * 33 + i;
    return F[k] * (1 - fu) * (1 - fv) + F[k + 1] * fu * (1 - fv) + F[k + 33] * (1 - fu) * fv + F[k + 34] * fu * fv;
  };
  const BM = new Uint8Array(16384);
  for (let cy = 0; cy < 128; cy++) for (let cx = 0; cx < 128; cx++) {
    const u = cx * .25 + .125,
      v = cy * .25 + .125;
    BM[cy * 128 + cx] = tb(cx * 4 + 2 + (bil(NX, u, v) - .5) * 30, cy * 4 + 2 + (bil(NY, u, v) - .5) * 30);
  }
  const X0 = Math.round(x0 * 16),
    Z0 = Math.round(z0 * 16);
  let im = null,
    a = null;
  for (let cy = 0; cy < 128; cy++) for (let cx = 0; cx < 128; cx++) {
    const k = cy * 128 + cx,
      own = TB2[((cy >> 3) + 1) * 18 + (cx >> 3) + 1],
      b0 = BM[k],
      Zc = ZPR[b0],
      u0 = cx * .25,
      v0 = cy * .25,
      zc = bil(NZ, u0 + .125, v0 + .125),
      nL = cx > 0 && BM[k - 1] !== b0,
      nU = cy > 0 && BM[k - 128] !== b0,
      plain = b0 === own && !nL && !nU && zc > Zc[2] + .05 && zc < Zc[3] - .05;
    /* célula trivial (mesmo bioma do tile, longe dos limiares de zona, sem ondulação): nada a fazer */
    if (plain && b0 != 5 && b0 != 4) continue;
    const rp = bil(NR, u0 + .125, v0 + .125);
    for (let ly = 0; ly < 4; ly++) {
      const py = cy * 4 + ly,
        wz = z0 + py / 16;
      let rr = 0;
      if (b0 == 5) {
        const s = Math.sin(wz * 13 + rp * 9);
        rr = s > .9 ? 1 : s < -.92 ? -1 : 0;
      } else if (b0 == 4) {
        const s = Math.sin(wz * 5 + rp * 7);
        rr = s > .95 ? 1 : 0;
      }
      if (plain && !rr) continue;
      if (!a) {
        im = g.getImageData(0, 0, W, W);
        a = im.data;
      }
      for (let lx = 0; lx < 4; lx++) {
        const px = cx * 4 + lx,
          hs = ihs(X0 + px, Z0 + py);
        let tg = b0;
        if (lx == 0 && nL && hs < .4) tg = BM[k - 1];else if (ly == 0 && nU && hs < .4) tg = BM[k - 128];
        const Z = ZPR[tg],
          zv = bil(NZ, px / 16, py / 16) + (((px & 1) * 2 + (py & 1) * 3) % 4 - 1.5) * .006,
          lo = zv < Z[2],
          hi = zv > Z[3],
          rip = tg == b0 ? rr : 0;
        if (tg === own && !lo && !hi && !rip) continue;
        const i = (py * W + px) * 4,
          S = TPR[own];
        let bi = 0,
          bd = 1e9;
        for (let q = 0; q < 5; q++) {
          const c = S[q],
            d = (a[i] - c[0]) ** 2 + (a[i + 1] - c[1]) ** 2 + (a[i + 2] - c[2]) ** 2;
          if (d < bd) {
            bd = d;
            bi = q;
          }
        }
        if (bd > 1400) continue;
        let c;
        if (lo || hi) {
          const P2 = lo ? Z[0] : Z[1],
            ring = lo ? Z[2] - zv < .03 : zv - Z[3] < .03,
            pc = P2[Math.min(3, bi * 3 + 1 >> 2)],
            bc = TPR[tg][bi];
          c = ring ? [pc[0] + bc[0] >> 1, pc[1] + bc[1] >> 1, pc[2] + bc[2] >> 1] : pc;
          if (tg == 8 && hi && hs < .45) c = bc;
        } else c = TPR[tg][Math.max(0, Math.min(4, bi + rip))];
        a[i] = c[0];
        a[i + 1] = c[1];
        a[i + 2] = c[2];
      }
    }
  }
  if (a) g.putImageData(im, 0, 0);
  /* elementos compartilhados na troca de bioma: alguns pixels de um lado salpicados no outro */
  for (let cy = 1; cy < 127; cy++) for (let cx = 1; cx < 127; cx++) {
    const k = cy * 128 + cx,
      b = BM[k],
      nb = BM[k + 1] !== b ? BM[k + 1] : BM[k + 128] !== b ? BM[k + 128] : -1;
    if (nb < 0) continue;
    const hs = ihs(X0 + cx * 4, Z0 + cy * 4);
    if (hs > .5) continue;
    g.fillStyle = TPL[nb][1 + (hs * 6 | 0)];
    g.fillRect(cx * 4 + (hs * 97 | 0) % 6 - 1, cy * 4 + (hs * 389 | 0) % 6 - 1, hs < .15 ? 2 : 1, 1);
  }
}
/* bordas de estrada e de terreiro: avanço irregular de terra, acostamento escurecido e capim invadindo a borda */
/* bordas de estrada e de terreiro: avanço irregular de terra, acostamento escurecido e capim invadindo a borda */
const RDT = {};
export const roadTint = b => RDT[b] || (RDT[b] = (() => {
  const c = mk(32, 32),
    q = G(c);
  q.drawImage(ROADC, 0, 0);
  q.globalAlpha = [.12, .25, .38, .3, .5, .35, .55, .5, .18, .22][b];
  q.fillStyle = TPL[b][1];
  q.fillRect(0, 0, 32, 32);
  c._d = q.getImageData(0, 0, 32, 32).data;
  return c;
})());
export function roadEdge(g, snap, RR, x0, z0) {
  const RDP0 = ROADC._d || (ROADC._d = G(ROADC).getImageData(0, 0, 32, 32).data);
  const im = g.getImageData(0, 0, 512, 512),
    a = im.data,
    s = snap.data,
    X0 = Math.round(x0 * 16),
    Z0 = Math.round(z0 * 16),
    inR = (wx, wz) => RR.some(r => wx > r[0] && wx < r[2] && wz > r[1] && wz < r[3]);
  for (const r of RR) {
    const RDP = r[4] >= 0 ? roadTint(r[4])._d : RDP0,
      bx0 = Math.max(0, Math.floor((r[0] - x0) * 16) - 7),
      bx1 = Math.min(511, Math.ceil((r[2] - x0) * 16) + 7),
      by0 = Math.max(0, Math.floor((r[1] - z0) * 16) - 7),
      by1 = Math.min(511, Math.ceil((r[3] - z0) * 16) + 7);
    if (bx1 < bx0 || by1 < by0) continue;
    for (let py = by0; py <= by1; py++) for (let px = bx0; px <= bx1; px++) {
      const wx = x0 + (px + .5) / 16,
        wz = z0 + (py + .5) / 16,
        dx = Math.max(r[0] - wx, 0, wx - r[2]),
        dz = Math.max(r[1] - wz, 0, wz - r[3]),
        out = dx > 0 || dz > 0;
      const din = out ? 0 : Math.min(wx - r[0], r[2] - wx, wz - r[1], r[3] - wz) * 16;
      if (!out && din > 3) continue;
      const d = out ? Math.hypot(dx, dz) * 16 : 0;
      if (out && d > 7) continue;
      const n = vn(wx * 1.7 + 11.1, wz * 1.7 - 7.7),
        hs = ihs(X0 + px, Z0 + py),
        i = (py * 512 + px) * 4;
      if (out) {
        if (inR(wx, wz)) continue;
        const e = n * 5.2 - 1.2;
        if (d < e) {
          const j = ((py & 31) * 32 + (px & 31)) * 4;
          a[i] = RDP[j];
          a[i + 1] = RDP[j + 1];
          a[i + 2] = RDP[j + 2];
        } else if (d < e + 2.2 && hs < .8) {
          const f = d < e + 1 ? .74 : .86;
          a[i] = s[i] * f;
          a[i + 1] = s[i + 1] * f;
          a[i + 2] = s[i + 2] * f;
        }
      } else if (din < n * 3.2 - 1.1 && hs < .75) {
        a[i] = s[i];
        a[i + 1] = s[i + 1];
        a[i + 2] = s[i + 2];
      }
    }
  }
  g.putImageData(im, 0, 0);
}
/* margens de água: faixa molhada e areia/lama com largura irregular, rasinho claro junto à terra e espuma ocasional */
/* margens de água: faixa molhada e areia/lama com largura irregular, rasinho claro junto à terra e espuma ocasional */
export function shoreFx(g, SHL, EDL, cb2, x0, z0) {
  const im = g.getImageData(0, 0, 512, 512),
    a = im.data,
    X0 = Math.round(x0 * 16),
    Z0 = Math.round(z0 * 16),
    D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]],
    isW = v => v == 1 || v == 2 || v == 3;
  const dist = (lx, ly, dirs) => {
    let d = 99;
    for (const [p, q] of dirs) {
      const dx = p > 0 ? 7.5 - lx : p < 0 ? lx + .5 : 0,
        dy = q > 0 ? 7.5 - ly : q < 0 ? ly + .5 : 0;
      d = Math.min(d, p && q ? Math.hypot(dx, dy) : dx + dy);
    }
    return d;
  };
  for (let n = 0; n < SHL.length; n += 2) {
    const i = SHL[n],
      j = SHL[n + 1],
      b = biome(x0 + i * .5 + .25, z0 + j * .5 + .25),
      sc = h2r(SHC[b] || '#b8a070'),
      dirs = D8.filter(([p, q]) => isW(cb2(i + p, j + q)));
    if (!dirs.length) continue;
    const wx = x0 + i * .5,
      wz = z0 + j * .5,
      q00 = vn(wx * 2.3 + 4.1, wz * 2.3 - 6.3),
      q10 = vn((wx + .5) * 2.3 + 4.1, wz * 2.3 - 6.3),
      q01 = vn(wx * 2.3 + 4.1, (wz + .5) * 2.3 - 6.3),
      q11 = vn((wx + .5) * 2.3 + 4.1, (wz + .5) * 2.3 - 6.3);
    for (let ly = 0; ly < 8; ly++) for (let lx = 0; lx < 8; lx++) {
      const px = i * 8 + lx,
        py = j * 8 + ly,
        d = dist(lx, ly, dirs),
        u = lx / 8,
        w = ly / 8,
        hs = ihs(X0 + px, Z0 + py),
        t = 2.6 + 4.6 * (q00 * (1 - u) * (1 - w) + q10 * u * (1 - w) + q01 * (1 - u) * w + q11 * u * w) + (hs - .5) * 1.4,
        k = (py * 512 + px) * 4;
      let f = -1;
      if (d < t * .42) f = .78;else if (d < t) f = 1;else if (d < t + 1.6 && hs < .35) f = 1.03;
      if (f < 0) continue;
      const m = f > 1 ? .5 : .85;
      for (let q = 0; q < 3; q++) a[k + q] = Math.min(255, sc[q] * f * m + a[k + q] * (1 - m));
      if (f == .78 && hs < .04) {
        a[k] = a[k + 1] = a[k + 2] = 200;
      }
    }
  }
  for (let n = 0; n < EDL.length; n += 3) {
    const i = EDL[n],
      j = EDL[n + 1],
      C = EDL[n + 2],
      dirs = D8.slice(0, 4).filter(([p, q]) => !cb2(i + p, j + q));
    if (!dirs.length) continue;
    const e0 = vn((x0 + i * .5) * 2.1 - 2.2, (z0 + j * .5) * 2.1 + 8.4),
      e1 = vn((x0 + i * .5 + .5) * 2.1 - 2.2, (z0 + j * .5 + .5) * 2.1 + 8.4);
    for (let ly = 0; ly < 8; ly++) for (let lx = 0; lx < 8; lx++) {
      const px = i * 8 + lx,
        py = j * 8 + ly,
        d = dist(lx, ly, dirs),
        hs = ihs(X0 + px, Z0 + py),
        t = 1.2 + 2.6 * (e0 + (e1 - e0) * (lx + ly) / 14) + (hs - .5) * .8,
        k = (py * 512 + px) * 4;
      let c = null;
      if (d < .9 && hs < .22) c = C[2];else if (d < t) c = C[1];
      if (c) {
        const v = h2r(c);
        a[k] = v[0];
        a[k + 1] = v[1];
        a[k + 2] = v[2];
      }
    }
  }
  g.putImageData(im, 0, 0);
}
/* aglomerados de detalhes com propósito, escolhidos pela zona do terreno (pedrinhas no solo exposto, flores no capim, musgo e folhas na floresta...) */
/* aglomerados de detalhes com propósito, escolhidos pela zona do terreno (pedrinhas no solo exposto, flores no capim, musgo e folhas na floresta...) */
export function detCluster(g, b, X, Y, r, z) {
  const P = (x, y, c, w, h) => {
      g.fillStyle = c;
      g.fillRect(X + x, Y + y, w || 1, h || 1);
    },
    pk = a => a[r() * a.length | 0],
    I = n => r() * n | 0,
    lo = z < ZPL[b][2] + .06,
    hi = z > ZPL[b][3] - .06,
    n = 3 + I(4);
  const peb = (c1, c2, c3) => {
      for (let i = 0; i < n; i++) {
        const x = I(11) - 5,
          y = I(7) - 3,
          w = r() < .35 ? 2 : 1;
        P(x, y, c1, w);
        P(x, y + 1, c3, w);
        if (w == 2) P(x, y, c2);
      }
    },
    tuftG = (c1, c2, c0) => {
      for (let i = 0; i < n; i++) {
        const x = I(11) - 5,
          y = I(7) - 3;
        P(x, y + 2, c0, 2);
        P(x, y + 1, c1);
        P(x, y, c2);
        P(x + 1, y + 1, c1);
        if (r() < .5) P(x - 1, y + 1, c1);
      }
    };
  switch (b) {
    case 0:
      if (lo) peb('#b0aca4', '#d0ccc0', '#4a4640');else if (hi) {
        const f = pk(['#f2e35a', '#ffffff', '#e86a8a', '#8ab0ff', '#f2a03a']);
        for (let i = 0; i < n + 2; i++) {
          const x = I(13) - 6,
            y = I(7) - 3;
          P(x, y + 1, '#3f7a32');
          P(x, y, f);
        }
      } else tuftG('#5fae48', '#7cc060', '#3f7a30');
      break;
    case 1:
      if (lo) for (let i = 0; i < n + 3; i++) P(I(13) - 6, I(7) - 3, pk(['#c87a2a', '#a85a20', '#d8a040', '#7a5a28']), r() < .3 ? 2 : 1);else if (hi) for (let i = 0; i < n + 4; i++) {
        const x = I(11) - 5,
          y = I(5) - 2;
        P(x, y, '#56a040');
        if (r() < .3) P(x, y - 1, '#8ad06a');
      } else {
        P(-3, 0, '#5a3a1a', 4);
        P(1, -1, '#5a3a1a', 3);
        P(4, -2, '#6b4423');
        P(-1, 1, '#3f7a32', 2);
      }
      break;
    case 2:
      if (hi) for (let i = 0; i < n; i++) {
        const x = I(11) - 5,
          y = I(5) - 2;
        P(x, y, '#2a5048', 2);
        if (r() < .4) P(x, y - 1, '#5ad8c0');
      } else for (let i = 0; i < n + 2; i++) P(I(13) - 6, I(7) - 3, pk(['#5a3a6a', '#3a2a4a', '#2a3a30']));
      break;
    case 3:
      if (hi) tuftG('#728652', '#8ea060', '#55553f');else peb('#a8a492', '#c0bcac', '#4a4838');
      break;
    case 4:
      if (lo) {
        let x = -5,
          y = 0;
        for (let i = 0; i < 9; i++) {
          P(x, y, '#9ac0d8');
          x++;
          y += r() < .4 ? r() < .5 ? 1 : -1 : 0;
        }
      } else {
        const w = 6 + I(6);
        P(-w >> 1, 0, '#ffffff', w);
        P((-w >> 1) + 1, 1, '#c8d6e2', w - 2);
      }
      break;
    case 5:
      if (lo) {
        for (let k = 0; k < 2; k++) {
          let x = I(7) - 3,
            y = I(5) - 2;
          for (let i = 0; i < 5; i++) {
            P(x, y, '#a8884a');
            x += r() < .6 ? 1 : -1;
            y += r() < .6 ? 1 : 0;
          }
        }
      } else if (hi) {
        for (let i = 0; i < 3; i++) {
          const w = 5 + I(4),
            y = i * 2 - 2;
          P(-w >> 1, y, '#fcecbc', w);
          P(-w >> 1, y + 1, '#d4b46a', w);
        }
      } else {
        P(0, 0, '#8a6a3a', 3);
        P(3, -1, '#8a6a3a');
        P(-1, 1, '#6e5a38');
      }
      break;
    case 6:
      if (lo) {
        const w = 4 + I(4);
        P(-w >> 1, 0, '#2a3424', w, 2);
        P((-w >> 1) + 1, -1, '#2a3424', w - 2);
        P(-1, 0, '#5a7a6a', 2);
      } else for (let i = 0; i < n; i++) {
        const x = I(11) - 5,
          y = I(5) - 2,
          h = 2 + I(2);
        P(x, y - h + 1, pk(['#5a6a3a', '#6a7a40', '#4a5a2a']), 1, h);
      }
      break;
    case 7:
      if (hi) {
        let x = -4,
          y = 0;
        for (let i = 0; i < 8; i++) {
          P(x, y, '#1c1618');
          if (r() < .45) P(x, y, pk(['#c84a1a', '#ff7a2a']));
          x++;
          y += r() < .5 ? 1 : 0;
        }
      } else for (let i = 0; i < n + 2; i++) P(I(13) - 6, I(7) - 3, pk(['#8a8486', '#7a7476', '#9a9496']));
      break;
    case 8:
      for (let i = 0; i < n + 5; i++) P(I(15) - 7, I(7) - 3, pk(['#ffc0d8', '#f090b8', '#ffffff', '#ffd8e4']));
      break;
    case 9:
      if (lo) peb('#b88a5a', '#d0a070', '#5a3a20');else tuftG('#c8aa44', '#e0cc78', '#8a7030');
      break;
  }
}
/* base de rochas e arbustos: pedrinhas, terra mais escura e capim ao redor, para o objeto "assentar" no chão */
/* base de rochas e arbustos: pedrinhas, terra mais escura e capim ao redor, para o objeto "assentar" no chão */
export function basePaint(g, b, X, Y, r) {
  const P = (x, y, c, w) => {
      g.fillStyle = c;
      g.fillRect(X + x, Y + y, w || 1, 1);
    },
    I = n => r() * n | 0,
    T = TPL[b];
  for (let i = 0; i < 10; i++) {
    const x = I(17) - 8,
      y = I(5) - 1;
    P(x, y, T[0]);
  }
  if (b == 3 || b == 5 || b == 7 || b == 9 || b == 4) for (let i = 0; i < 3 + I(3); i++) {
    const x = (I(2) ? 1 : -1) * (5 + I(5)),
      y = I(4) - 1,
      c = b == 4 ? '#dceef8' : b == 7 ? '#6a6266' : b == 5 ? '#c8b08a' : '#a8a492';
    P(x, y, c);
    P(x, y + 1, T[0]);
  }
  if (b == 0 || b == 1 || b == 8 || b == 3 || b == 9 || b == 6) for (let i = 0; i < 4; i++) {
    const x = (I(2) ? 1 : -1) * (4 + I(6)),
      y = I(3);
    P(x, y, T[3]);
    P(x, y - 1, T[4]);
    P(x, y + 1, T[0]);
  }
}
/* transições pontilhadas entre biomas + variação tonal de baixa frequência (antes da água e das estradas) */
export function terrBlend(g, TB, x0, z0, r) {
  const Q = [14, 30, 42][CFG.q];
  for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) {
    const v = vn((x0 + i * .5) / 5.5 + 17.3, (z0 + j * .5) / 5.5 - 4.1);
    if (v > .63) {
      g.fillStyle = 'rgba(255,250,210,.06)';
      g.fillRect(i * 8, j * 8, 8, 8);
    } else if (v < .36) {
      g.fillStyle = 'rgba(10,20,10,.07)';
      g.fillRect(i * 8, j * 8, 8, 8);
    }
  }
}
/* pequenos detalhes desenhados no chão do chunk, por bioma */
/* pequenos detalhes desenhados no chão do chunk, por bioma */
export function detPaint(g, b, X, Y, r) {
  const P = (x, y, c, w, hh2) => {
      g.fillStyle = c;
      g.fillRect(X + x, Y + y, w || 1, hh2 || 1);
    },
    pk = a => a[r() * a.length | 0],
    k = r();
  if (r() < .05 && (b < 2 || b == 6 || b == 8)) {
    P(1, -1, '#2a3e4e', 5, 1);
    P(0, 0, '#34506a', 7, 2);
    P(1, 2, '#2e4a5e', 5, 1);
    P(2, 0, '#7aa8c8', 2, 1);
    P(5, 1, '#4a6a88');
    P(1, 3, 'rgba(0,0,0,.22)', 5, 1);
    P(-1, 1, 'rgba(40,30,10,.25)');
    P(7, 0, 'rgba(40,30,10,.25)');
    return;
  }
  switch (b) {
    case 0:
    case 8:
      if (k < .45) {
        const c = b == 8 ? '#4e8a42' : '#3f7a30';
        P(0, 0, c, 1, 2);
        P(2, 1, c, 1, 2);
        P(1, -1, b == 8 ? '#84c870' : '#74b858', 1, 2);
      } else if (k < .72) {
        const f = b == 8 ? pk(['#ffc0d8', '#f090b8', '#ffffff']) : pk(['#f2e35a', '#ffffff', '#e86a8a', '#8ab0ff']);
        P(1, 1, '#3f7a32', 1, 2);
        P(1, 0, f);
        if (b == 8) {
          P(3, 2, f);
          P(-2, 3, f);
        }
      } else if (k < .86) {
        P(0, 0, '#8a867e', 2, 1);
        P(0, 0, '#b0aca4');
        P(0, 1, '#4a4640', 2, 1);
      } else for (let i = 0; i < 4; i++) P(r() * 4 | 0, r() * 3 | 0, pk(['#4f8b3b', '#67ab4c']));
      break;
    case 1:
    case 2:
      {
        const L = b == 1 ? ['#c87a2a', '#a85a20', '#d8a040', '#7a8a30', '#6a4a20'] : ['#5a3a6a', '#3a2a4a', '#6a4a2a', '#2a3a30'];
        if (k < .4) {
          for (let i = 0, n = 2 + (r() * 4 | 0); i < n; i++) P(r() * 6 | 0, r() * 4 | 0, pk(L), r() < .3 ? 2 : 1, 1);
        } else if (k < .66) {
          const M = b == 1 ? ['#3f7a32', '#4f8a3a', '#2f6428'] : ['#24402f', '#2e4a36', '#3a5e3a'];
          for (let i = 0, n = 4 + (r() * 6 | 0); i < n; i++) P(r() * 7 | 0, r() * 4 | 0, pk(M));
        } else if (k < .8) {
          P(0, 2, '#5a3a1a', 3, 1);
          P(3, 1, '#5a3a1a', 2, 1);
          P(5, 0, '#6b4423');
        } else if (k < .9) {
          P(0, 1, '#e8dcc8', 1, 2);
          P(-1, 0, b == 1 ? '#c83a2a' : '#40c0b0', 3, 1);
          P(0, 0, b == 1 ? '#ffffff' : '#a0fff0');
        } else {
          P(0, 0, '#2a4a30', 2, 2);
          P(0, 0, b == 2 ? '#5ad8c0' : '#6aa850');
        }
        break;
      }
    case 3:
      if (k < .5) {
        for (let i = 0, n = 3 + (r() * 5 | 0); i < n; i++) {
          const x = r() * 7 | 0,
            y = r() * 4 | 0;
          P(x, y, pk(['#9a968a', '#86866c', '#a8a492']));
          P(x, y + 1, '#4a4838');
        }
      } else if (k < .75) {
        let x = 0,
          y = 0;
        for (let i = 0; i < 6; i++) {
          P(x, y, '#4a4838');
          x += r() < .6 ? 1 : 0;
          y += r() < .5 ? 1 : 0;
        }
      } else if (k < .92) {
        P(0, 0, '#a8a492', 4, 3);
        P(0, 0, '#c0bcac', 4, 1);
        P(0, 3, '#4a4838', 4, 1);
      } else {
        P(0, 0, '#e0c040');
        P(1, 1, '#fff6b0');
      }
      break;
    case 4:
      if (k < .45) {
        const w = 5 + (r() * 6 | 0);
        P(0, 0, '#ffffff', w, 2);
        P(1, -1, '#ffffff', w - 2, 1);
        P(0, 2, '#c8d6e2', w, 1);
      } else if (k < .72) {
        P(0, 0, '#bfe0f0', 5, 2);
        P(1, 0, '#ffffff', 2, 1);
        P(0, 2, '#9ac0d8', 5, 1);
      } else {
        P(0, 0, '#c8e0ec', 1, 2);
        P(2, 1, '#dceef8', 1, 2);
        P(1, -1, '#ffffff');
      }
      break;
    case 5:
      if (k < .5) {
        const w = 4 + (r() * 6 | 0);
        P(0, 0, '#f2dc9c', w, 1);
        P(1, 1, '#c8a85e', w - 1, 1);
      } else if (k < .75) {
        P(0, 0, '#a89a7a', 2, 1);
        P(0, 1, '#6e6248', 2, 1);
      } else if (k < .9) {
        P(0, 0, '#8a6a3a', 3, 1);
        P(3, -1, '#8a6a3a');
      } else {
        P(0, 0, '#ece8dc', 3, 1);
        P(1, 1, '#ece8dc');
      }
      break;
    case 6:
      if (k < .35) {
        const w = 4 + (r() * 5 | 0);
        P(0, 0, '#3a3020', w, 3);
        P(1, -1, '#3a3020', w - 2, 1);
        P(1, 0, '#5a4a30', 2, 1);
      } else if (k < .55) {
        P(0, 0, '#2a3a34', 5, 2);
        P(1, 0, '#4a6a60', 2, 1);
      } else if (k < .8) {
        P(0, 0, '#5a6a3a', 1, 3);
        P(2, 1, '#4a5a2a', 1, 2);
        P(4, 0, '#6a7a40', 1, 3);
      } else {
        P(0, 0, '#3a2a1a', 4, 1);
        P(3, 1, '#3a2a1a', 2, 1);
      }
      break;
    case 7:
      if (k < .45) {
        for (let i = 0, n = 3 + (r() * 5 | 0); i < n; i++) P(r() * 7 | 0, r() * 4 | 0, pk(['#6a6266', '#585054', '#7a7276']));
      } else if (k < .78) {
        let x = 0,
          y = 0;
        for (let i = 0; i < 5; i++) {
          P(x, y, '#1c1618');
          if (r() < .35) P(x, y, '#c84a1a');
          x++;
          y += r() < .5 ? 1 : 0;
        }
      } else {
        P(0, 0, '#1a1420', 2, 2);
        P(0, 0, '#6a4a8a');
      }
      break;
    case 9:
      if (k < .5) {
        const c = pk(['#a88e40', '#d2ba64', '#8a7030']);
        P(0, 0, c, 1, 2);
        P(2, 0, c, 1, 3);
        P(4, 1, c, 1, 2);
      } else if (k < .75) {
        let x = 0,
          y = 0;
        for (let i = 0; i < 6; i++) {
          P(x, y, '#8a7030');
          x += r() < .7 ? 1 : 0;
          y += r() < .5 ? 1 : 0;
        }
      } else {
        P(0, 0, '#9a8a6a', 2, 1);
        P(0, 1, '#5a4a30', 2, 1);
      }
      break;
  }
}
/* raízes, musgo e folhas na base das árvores: integra o tronco ao chão */
/* raízes, musgo e folhas na base das árvores: integra o tronco ao chão */
export function rootPaint(g, b, X, Y, r) {
  const P = (x, y, c, w) => {
    g.fillStyle = c;
    g.fillRect(X + x, Y + y, w || 1, 1);
  };
  if (b == 4 || b == 5 || b == 7) return;
  const rc = b == 2 ? '#2a1c14' : '#4a301a';
  P(-4, 0, rc, 3);
  P(-6, 1, rc, 2);
  P(2, 0, rc, 3);
  P(4, 1, rc, 2);
  P(-1, 1, rc, 1);
  P(0, 2, '#3a2414', 1);
  if (r() < .5) {
    P(-7, 2, rc, 1);
    P(6, 2, rc, 1);
  }
  if (b == 1 || b == 2 || b == 6) for (let i = 0; i < 5; i++) P((r() * 12 | 0) - 6, (r() * 3 | 0) - 1, b == 2 ? '#2e4a36' : '#3f7a32');
  if (b == 1 || b == 8) for (let i = 0; i < 4; i++) P((r() * 16 | 0) - 8, (r() * 5 | 0) - 1, b == 8 ? r() < .5 ? '#ffc0d8' : '#f090b8' : r() < .5 ? '#c87a2a' : '#d8a040');
}
/* objetos decorativos pequenos (sem colisão) para dar volume à vegetação */
