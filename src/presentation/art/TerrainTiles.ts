// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { drng, ri, rnd } from '../../core/Random';
import { TPL, ZPL } from '../../data/world/biomes.data';
import { G, R, h2r, tile } from './PixelCanvas';

const gt = (b, cs, n, f) => {
  const c = tile(32, b, cs, n);
  if (f) f(G(c));
  return c;
};
export let GTL;
export let ROADC;
export let TPR;
export let ZPR;
const pnz = r => {
  const N = [];
  for (let i = 0; i < 16; i++) N.push(r());
  return (x, y) => {
    const gx = x / 8,
      gy = y / 8,
      ix = Math.floor(gx),
      iy = Math.floor(gy),
      fx = gx - ix,
      fy = gy - iy,
      h = (i, j) => N[(j & 3) * 4 + (i & 3)],
      sx = fx * fx * (3 - 2 * fx),
      sy = fy * fy * (3 - 2 * fy);
    return h(ix, iy) * (1 - sx) * (1 - sy) + h(ix + 1, iy) * sx * (1 - sy) + h(ix, iy + 1) * (1 - sx) * sy + h(ix + 1, iy + 1) * sx * sy;
  };
};
/* tiles 32x32 sem emenda (coordenadas em módulo 32): poucas variantes, cada uma com estrutura de verdade */
function gtRefine(c, b, v) {
  const g = G(c),
    r = drng(7919 + b * 977 + v * 131),
    T = TPL[b],
    P = (x, y, col) => {
      g.fillStyle = col;
      g.fillRect(x & 31, y & 31, 1, 1);
    },
    pk = a => a[r() * a.length | 0],
    pn = pnz(r),
    I = n => r() * n | 0;
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const n = pn(x, y) + (r() - .5) * .12;
    P(x, y, n < .36 ? T[1] : n > .68 ? T[3] : T[2]);
  }
  const tuft = (x, y, cs) => {
      P(x, y + 2, T[0]);
      P(x + 1, y + 2, T[0]);
      P(x, y + 1, cs[0]);
      P(x, y, cs[1]);
      P(x + 1, y + 1, cs[0]);
      if (r() < .6) {
        P(x - 1, y + 1, cs[0]);
        P(x - 1, y + 2, T[0]);
      }
      if (r() < .5) P(x + 1, y, cs[1]);
    },
    clump = (n, cs, sp) => {
      for (let k = 0; k < n; k++) {
        const cx = I(32),
          cy = I(32),
          m = 2 + I(3);
        for (let i = 0; i < m; i++) tuft(cx + I(sp * 2 + 1) - sp, cy + I(sp + 1), cs);
      }
    },
    plate = (x, y, w, h) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, j == 0 ? T[4] : j == h - 1 ? T[1] : T[3]);
      for (let i = 0; i < w; i++) P(x + i, y + h, T[0]);
    },
    crack = (n, col, hot) => {
      let x = I(32),
        y = I(32);
      for (let i = 0; i < n; i++) {
        P(x, y, col);
        if (hot && i == 2 && r() < .6) P(x, y, hot);
        x += r() < .6 ? 1 : 0;
        y += r() < .6 ? 1 : -1;
      }
    };
  switch (b) {
    case 0:
      clump(4 + v, [T[3], T[4]], 3);
      if (v == 2) {
        P(9, 12, '#f2e35a');
        P(11, 13, '#ffffff');
        P(10, 13, '#3f7a32');
      }
      break;
    case 8:
      clump(4 + v, [T[3], T[4]], 3);
      for (let i = 0; i < 2 + v; i++) P(I(32), I(32), pk(['#ffc0d8', '#f090b8']));
      break;
    case 1:
      clump(2 + v, [T[3], T[4]], 2);
      for (let k = 0; k < 2 + v; k++) {
        const x = I(32),
          y = I(32);
        for (let i = 0, n = 3 + I(3); i < n; i++) P(x + I(4), y + I(3), pk(['#6a4a20', '#8a6a30', '#7a5a28', '#a8702a']));
      }
      break;
    case 2:
      clump(1 + v, [T[3], T[4]], 2);
      for (let k = 0; k < 2; k++) {
        const x = I(32),
          y = I(32);
        for (let i = 0; i < 4; i++) P(x + I(3), y + I(2), pk(['#2a5048', '#346054']));
      }
      if (v == 2) {
        P(20, 9, '#5a3a6a');
        P(21, 9, '#5a3a6a');
      }
      break;
    case 3:
      for (let k = 0; k < 3 + v; k++) plate(I(32), I(32), 2 + I(3), 2 + I(2));
      for (let k = 0; k < 2; k++) crack(5, T[0]);
      for (let i = 0; i < 6; i++) P(I(32), I(32), T[0]);
      break;
    case 4:
      for (let k = 0; k < 3; k++) {
        const x = I(32),
          y = I(32),
          w = 5 + I(6);
        for (let i = 0; i < w; i++) {
          P(x + i, y, T[4]);
          P(x + i, y + 1, i > 0 && i < w - 1 ? T[0] : T[1]);
        }
      }
      for (let i = 0; i < 2 + v; i++) P(I(32), I(32), '#ffffff');
      if (v == 2) {
        P(6, 20, '#bfe0f0');
        P(7, 20, '#bfe0f0');
        P(6, 21, '#9ac0d8');
      }
      break;
    case 5:
      for (let y = 2; y < 32; y += 6 + I(2)) {
        const ph = r() * 6.28;
        for (let x = 0; x < 32; x++) {
          const yy = y + Math.round(Math.sin(x / 32 * 12.566 + ph) * 1.2);
          P(x, yy, T[4]);
          P(x, yy + 1, T[1]);
        }
      }
      if (v == 2) for (let i = 0; i < 3; i++) P(I(32), I(32), '#a89a7a');
      break;
    case 6:
      for (let k = 0; k < 2 + v; k++) {
        const x = I(32),
          y = I(32),
          w = 3 + I(4);
        for (let j = 0; j < 2; j++) for (let i = 0; i < w - j * 2; i++) P(x + i + j, y + j, j ? T[0] : '#3a3020');
      }
      clump(2, [T[3], T[4]], 2);
      if (v == 1) {
        P(14, 6, '#4a6a60');
        P(15, 6, '#6a9a88');
      }
      break;
    case 7:
      for (let k = 0; k < 2 + v; k++) crack(6, '#1c1618', '#c84a1a');
      for (let i = 0; i < 6; i++) P(I(32), I(32), T[4]);
      break;
    case 9:
      clump(3 + v, ['#a88e40', '#e0cc78'], 3);
      for (let i = 0; i < 3; i++) {
        const x = I(32),
          y = I(32);
        P(x, y, '#9a7a48');
        P(x + 1, y, '#8a6a3a');
      }
      break;
  }
}
/* chão de estrada: terra batida com áreas compactadas, pedrinhas em grupos e pequenas fissuras */
/* chão de estrada: terra batida com áreas compactadas, pedrinhas em grupos e pequenas fissuras */
function roadRefine(c) {
  const g = G(c),
    r = drng(4242),
    P = (x, y, col) => {
      g.fillStyle = col;
      g.fillRect(x & 31, y & 31, 1, 1);
    },
    pn = pnz(r),
    I = n => r() * n | 0;
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const n = pn(x, y) + (r() - .5) * .12;
    P(x, y, n < .34 ? '#94703f' : n > .7 ? '#b98f59' : '#a8804e');
  }
  for (let k = 0; k < 2; k++) {
    const x = I(32),
      y = I(32);
    for (let i = 0, n = 1 + I(2); i < n; i++) {
      const a = x + I(4),
        b2 = y + I(2);
      P(a, b2, '#c0a274');
      P(a, b2 + 1, '#7c5a34');
    }
  }
  let x = I(32),
    y = I(32);
  for (let i = 0; i < 5; i++) {
    P(x, y, '#7c5a34');
    x++;
    y += r() < .5 ? 1 : 0;
  }
}
/* estrutura do chão do chunk: limites de bioma deslocados por ruído (bordas irregulares) e manchas por zona (solo exposto, musgo, cascalho...) */

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  GTL = [[0, 1, 2].map(() => gt('#5a9a42', ['#67ab4c', '#4f8b3b', '#74b858', '#4a8238'], 150, g => {
    for (let i = 0; i < 3; i++) if (rnd() < .6) R(g, ri(30), ri(30), 1, 1, ['#f2e35a', '#e86a8a', '#ffffff', '#8ab0ff'][ri(4)]);
  })), [0, 1, 2].map(() => gt('#457f37', ['#3c7030', '#518c3f', '#356428', '#5c9a48'], 170)), [0, 1, 2].map(() => gt('#2c4a38', ['#355640', '#24402f', '#3e5e48', '#1e3628'], 170, g => {
    if (rnd() < .5) R(g, ri(28), ri(28), 2, 1, '#5a3a6a');
  })), [0, 1, 2].map(() => gt('#77775e', ['#86866c', '#68684f', '#929278', '#5c5c46'], 160, g => {
    for (let i = 0; i < 3; i++) {
      const x = ri(29),
        y = ri(29);
      R(g, x, y, 3, 2, '#9a968a');
      R(g, x, y, 3, 1, '#b0aca0');
      R(g, x, y + 2, 3, 1, '#55524a');
    }
  }))];
  ROADC = gt('#a8804e', ['#b98f59', '#94703f', '#c69e68', '#7c5a34'], 130);
  {
    const _s = store.rngSeed;
    GTL.push([0, 1, 2].map(() => gt('#e4ecf2', ['#f4f8fc', '#d4e0ea', '#c8d6e2', '#ffffff'], 150, g => {
      for (let i = 0; i < 2; i++) R(g, ri(30), ri(30), 2, 1, '#b8cad8');
    })), [0, 1, 2].map(() => gt('#e0c27a', ['#ecd08a', '#d4b46a', '#f2dc9c', '#c8a85e'], 140, g => {
      for (let i = 0; i < 3; i++) {
        const y = ri(28),
          x = ri(20);
        R(g, x, y, 8 + ri(5), 1, '#c8a660');
      }
    })), [0, 1, 2].map(() => gt('#4c5a34', ['#56663a', '#3e4a2a', '#5e6e40', '#34402a'], 170, g => {
      for (let i = 0; i < 2; i++) if (rnd() < .6) {
        const x = ri(26),
          y = ri(28);
        R(g, x, y, 4, 2, '#3a4632');
        R(g, x + 1, y, 2, 1, '#5a6a52');
      }
    })), [0, 1, 2].map(() => gt('#4a4244', ['#564c4e', '#3c3638', '#625858', '#322c30'], 160, g => {
      if (rnd() < .5) {
        let x = ri(28),
          y = ri(28);
        for (let i = 0; i < 5; i++) {
          R(g, x, y, 1, 1, '#c84a1a');
          x += ri(3) - 1;
          y += 1;
        }
      }
    })), [0, 1, 2].map(() => gt('#6ab05a', ['#78c066', '#5a9a4c', '#84c870', '#4e8a42'], 150, g => {
      for (let i = 0; i < 5; i++) R(g, ri(31), ri(31), 1, 1, ['#ffc0d8', '#f090b8', '#ffffff'][ri(3)]);
    })), [0, 1, 2].map(() => gt('#c4ac56', ['#d2ba64', '#b49c48', '#dcc672', '#a88e40'], 150, g => {
      for (let i = 0; i < 4; i++) {
        const x = ri(30),
          y = ri(28);
        R(g, x, y, 1, 3, '#9a8238');
      }
    })));
    store.rngSeed = _s;
  }
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  TPR = TPL.map(L => L.map(h2r));
  ZPR = ZPL.map(([a, b, lo, hi]) => [a.map(h2r), b.map(h2r), lo, hi]);
  GTL.forEach((L, b) => L.forEach((c, v) => gtRefine(c, b, v)));
  roadRefine(ROADC);
  /* transições pontilhadas entre biomas + variação tonal de baixa frequência (antes da água e das estradas) */
}
