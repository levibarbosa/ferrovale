// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { ri } from '../../core/Random';
import { G, R, mk, tile, tx } from './PixelCanvas';

let grassT;
let dirtT;
export let cobT;
export let woodT;
export let floorT;
export let plasterT;
const roofTile = (a, b, c) => {
  const t = mk(16, 16),
    g = G(t);
  R(g, 0, 0, 16, 16, c);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) {
    const px = x * 8 + y % 2 * 4;
    for (const o of [0, -16]) {
      R(g, px + o, y * 4, 8, 3, a);
      R(g, px + o, y * 4, 8, 1, b);
      R(g, px + o + 7, y * 4, 1, 3, c);
    }
  }
  return tx(t, 1);
};
export let roofRed;
export let roofSlate;
export let roofWood;
export let roofThatch;
export function gableCan(sty) {
  const c = mk(32, 32),
    g = G(c);
  if (sty == 1) {
    R(g, 0, 0, 32, 32, '#4e4840');
    for (let y = 0, r = 0; y < 32; y += 5, r++) for (let x = -(r % 2 ? 4 : 0); x < 32; x += 8) {
      R(g, Math.max(0, x + 1), y + 1, 7, 4, ['#8f877a', '#7d766a', '#a39b8c'][ri(3)]);
      R(g, Math.max(0, x + 1), y + 1, 7, 1, '#b0a898');
    }
  } else if (sty == 2) {
    for (let x = 0; x < 32; x += 4) {
      R(g, x, 0, 4, 32, ['#7a5030', '#6a4428', '#84583a'][ri(3)]);
      R(g, x, 0, 1, 32, '#3a2414');
      for (let i = 0; i < 4; i++) R(g, x + 1 + ri(2), ri(30), 1, 2, '#5a3a20');
    }
  } else {
    const D = sty == 3 ? ['#dcbc80', '#cfae70', '#e6c992'] : ['#e6dcc2', '#d9cdb0', '#efe6d0'];
    R(g, 0, 0, 32, 32, D[0]);
    for (let i = 0; i < 170; i++) R(g, ri(32), ri(32), 1, 1, D[1 + ri(2)]);
    R(g, 0, 0, 3, 32, '#4a2f1c');
    R(g, 15, 0, 3, 32, '#4a2f1c');
    R(g, 0, 30, 32, 2, '#4a2f1c');
    for (let k = 0; k < 12; k++) R(g, 3 + k, 2 + k * 2, 2, 2, '#4a2f1c');
  }
  return c;
}
export let GTX;
export function front2(w, H, nd, sty, sd0) {
  const W = Math.max(16, Math.round(w * 16)),
    c = mk(W, H),
    g = G(c),
    wins = [],
    K = '#1c1410';
  let q = Math.abs(sd0 | 0) % 2147483646 + 1;
  const li = n => (q = q * 16807 % 2147483647) / 2147483647 * n | 0;
  const fl = Math.round(H * .54),
    DA = sty == 3 ? ['#dcbc80', '#cfae70', '#e6c992'] : ['#e6dcc2', '#d9cdb0', '#efe6d0'],
    TM = sty == 3 ? '#4f311d' : '#4a2f1c',
    TH = sty == 3 ? '#6a442a' : '#5e3c24',
    ST = ['#8f877a', '#7d766a', '#a39b8c', '#857d70'];
  const stones = (x0, y0, x1, y1) => {
    R(g, x0, y0, x1 - x0, y1 - y0, '#4e4840');
    for (let y = y0, r = 0; y < y1; y += 5, r++) {
      let x = x0 - (r % 2 ? 4 : 0);
      while (x < x1) {
        const sw = 6 + li(5),
          a = Math.max(x0, x + 1),
          b = Math.min(x1, x + sw);
        if (b > a) {
          R(g, a, y + 1, b - a, Math.min(4, y1 - y - 1), ST[li(4)]);
          R(g, a, y + 1, b - a, 1, '#aca494');
        }
        x += sw;
      }
    }
  };
  const daub = (x0, y0, x1, y1) => {
    R(g, x0, y0, x1 - x0, y1 - y0, DA[0]);
    for (let i = 0; i < (x1 - x0) * (y1 - y0) / 6; i++) R(g, x0 + li(x1 - x0), y0 + li(y1 - y0), 1, 1, DA[1 + li(2)]);
  };
  const planks = (x0, y0, x1, y1) => {
    for (let x = x0; x < x1; x += 4) {
      R(g, x, y0, Math.min(4, x1 - x), y1 - y0, ['#7a5030', '#6a4428', '#84583a'][li(3)]);
      R(g, x, y0, 1, y1 - y0, '#3a2414');
      for (let i = 0; i < 3; i++) R(g, x + 1 + li(2), y0 + li(y1 - y0), 1, 2, '#5a3a20');
    }
  };
  if (sty == 1) stones(0, 0, W, H);else if (sty == 2) planks(0, 0, W, H);else {
    daub(0, 0, W, fl);
    stones(0, fl, W, H);
  }
  const nw = Math.max(1, Math.floor(W / 26)),
    ww = sty == 1 ? 6 : 8,
    wh = sty == 1 ? 10 : 8,
    wy = Math.round(fl * .3),
    slots = [];
  for (let i = 0; i < nw; i++) slots.push(Math.round(W * (i + .5) / nw - ww / 2));
  if (sty == 0 || sty == 3) {
    const posts = [0];
    for (let x = 14; x < W - 10; x += 14 + li(4)) posts.push(x);
    posts.push(W - 3);
    R(g, 0, 0, W, 2, TM);
    R(g, 0, fl - 3, W, 3, TM);
    R(g, 0, fl - 3, W, 1, TH);
    for (const x of posts) R(g, x, 0, 3, fl, TM);
    for (let i = 0; i < posts.length - 1; i++) {
      const a = posts[i] + 3,
        b = posts[i + 1];
      if (b - a < 6 || slots.some(s2 => s2 + ww + 4 > a && s2 - 4 < b)) continue;
      const hh = fl - 6;
      for (let k = 0; k <= hh; k++) {
        const t = k / hh,
          x = Math.round(i % 2 ? a + (b - a - 2) * t : b - 2 - (b - a - 2) * t);
        R(g, x, 2 + k, 2, 1, TM);
      }
    }
  } else if (sty == 2) {
    R(g, 0, fl - 2, W, 3, '#3a2414');
    R(g, 0, 0, 3, H, '#3a2414');
    R(g, W - 3, 0, 3, H, '#3a2414');
  } else {
    R(g, 0, fl - 2, W, 2, '#b8b0a0');
    for (let y = 0; y < H; y += 6) {
      R(g, 0, y, 4, 5, '#a8a090');
      R(g, W - 4, y, 4, 5, '#a8a090');
    }
  }
  for (const x of slots) {
    if (sty == 1) {
      R(g, x - 1, wy - 1, ww + 2, wh + 2, '#b8b0a0');
      R(g, x, wy, ww, wh, '#241a14');
      R(g, x, wy, 1, 2, '#b8b0a0');
      R(g, x + ww - 1, wy, 1, 2, '#b8b0a0');
      R(g, x + (ww >> 1), wy + 1, 1, wh - 1, '#4a3420');
      R(g, x - 1, wy + wh + 1, ww + 2, 1, '#8f877a');
    } else {
      R(g, x - 1, wy - 1, ww + 2, wh + 2, TM);
      R(g, x, wy, ww, wh, '#241a14');
      R(g, x + (ww >> 1) - 1, wy, 1, wh, '#4a3420');
      R(g, x, wy + (wh >> 1), ww, 1, '#4a3420');
      for (const sx of [x - 4, x + ww + 1]) {
        R(g, sx, wy, 3, wh, '#6b4423');
        R(g, sx, wy + 2, 3, 1, '#4a2f18');
        R(g, sx, wy + wh - 3, 3, 1, '#4a2f18');
      }
      R(g, x - 1, wy + wh + 1, ww + 2, 1, '#a39b8c');
      if (sty != 2 && li(2)) {
        R(g, x - 1, wy + wh + 2, ww + 2, 2, '#6b4423');
        for (let k = 0; k < ww; k += 2) R(g, x + k, wy + wh + 1, 1, 1, ['#e86a8a', '#f2e35a', '#c84040', '#ffffff'][li(4)]);
      }
    }
    wins.push([x, wy, ww, wh]);
  }
  const gh = H - fl,
    sur = sty == 2 ? '#3a2414' : '#b8b0a0';
  if (!nd) {
    const dw = 12,
      dx = (W >> 1) - 6,
      dh = Math.min(gh - 2, Math.round(gh * .9)),
      dy = H - dh;
    R(g, dx - 2, dy - 2, dw + 4, dh + 2, sur);
    R(g, dx, dy, dw, dh, '#6b4423');
    for (let x = dx + 3; x < dx + dw; x += 3) R(g, x, dy, 1, dh, '#4e3018');
    R(g, dx, dy, 3, 1, sur);
    R(g, dx + dw - 3, dy, 3, 1, sur);
    R(g, dx, dy + 1, 1, 1, sur);
    R(g, dx + dw - 1, dy + 1, 1, 1, sur);
    R(g, dx, dy + 4, dw, 1, '#2a2a2e');
    R(g, dx, H - 5, dw, 1, '#2a2a2e');
    R(g, dx + dw - 4, dy + (dh * .55 | 0), 2, 2, '#c8a040');
    if (W >= 60) for (const sx of [dx - 14, dx + dw + 8]) {
      const y = fl + 3;
      R(g, sx - 1, y - 1, 8, 7, sty == 2 ? '#3a2414' : K);
      R(g, sx, y, 6, 5, '#241a14');
      R(g, sx + 2, y, 1, 5, '#4a3420');
      R(g, sx + 4, y, 1, 5, '#4a3420');
      wins.push([sx, y, 6, 5]);
    }
  } else if (W >= 40) {
    const sx = (W >> 1) - 3,
      y = fl + 3;
    R(g, sx - 1, y - 1, 8, 7, sty == 2 ? '#3a2414' : K);
    R(g, sx, y, 6, 5, '#241a14');
    R(g, sx + 3, y, 1, 5, '#4a3420');
    wins.push([sx, y, 6, 5]);
  }
  R(g, 0, H - 2, W, 2, '#3a342c');
  return {
    c,
    wins,
    fl
  };
}
const front = (w, H, nd) => {
  const W = w * 16,
    c = mk(W, H),
    g = G(c),
    B = '#5a3a20';
  R(g, 0, 0, W, H, '#d8c8a0');
  for (let i = 0; i < W * H / 8; i++) R(g, ri(W), ri(H), 1, 1, ri(2) ? '#cbb98c' : '#e3d5b2');
  R(g, 0, 0, W, 3, B);
  R(g, 0, H - 3, W, 3, B);
  R(g, 0, 0, 3, H, B);
  R(g, W - 3, 0, 3, H, B);
  R(g, 0, H * .42 | 0, W, 2, B);
  if (!nd) {
    const dh = Math.round(H * .5),
      dx = W / 2 - 8 | 0;
    R(g, dx - 2, H - dh - 2, 20, dh + 2, '#2a1a0e');
    R(g, dx, H - dh, 16, dh, '#7b4a24');
    for (let x = dx + 4; x < dx + 16; x += 4) R(g, x, H - dh, 1, dh, '#5a3418');
    R(g, dx + 12, H - dh * .5 | 0, 2, 2, '#f4c542');
  }
  const wy = (H * .42 | 0) + 5;
  for (const wx of [W * .2 | 0, (W * .8 | 0) - 11]) {
    R(g, wx - 1, wy - 1, 13, 12, '#2a1a0e');
    R(g, wx, wy, 11, 10, '#8fc4e0');
    R(g, wx, wy, 11, 2, '#c9e6f5');
    R(g, wx + 5, wy, 1, 10, '#2a1a0e');
    R(g, wx, wy + 4, 11, 1, '#2a1a0e');
    R(g, wx - 2, wy + 10, 15, 2, '#6b4423');
  }
  return c;
};

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  /* texturas */
  grassT = tx(tile(32, '#4f8b3b', ['#5c9e45', '#447d33', '#67ab4c', '#3e7130'], 150), 1);
  dirtT = tx(tile(32, '#a8804e', ['#b98f59', '#94703f', '#c69e68', '#7c5a34'], 130), 1);
  cobT = tx((() => {
    const c = mk(32, 32),
      g = G(c);
    R(g, 0, 0, 32, 32, '#5f5b52');
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const px = (x * 8 + y % 2 * 4) % 32,
        col = ['#9b968a', '#8d887c', '#a5a094'][(x + y * 3) % 3];
      for (const o of [0, -32]) {
        R(g, px + 1 + o, y * 8 + 1, 6, 6, col);
        R(g, px + 1 + o, y * 8 + 1, 6, 1, '#b3aea2');
      }
    }
    return c;
  })(), 1);
  woodT = tx((() => {
    const c = mk(16, 16),
      g = G(c);
    R(g, 0, 0, 16, 16, '#8b5a2f');
    for (let x = 0; x < 16; x += 4) {
      R(g, x, 0, 1, 16, '#4d301a');
      R(g, x + 1, 0, 1, 16, '#a06c3a');
    }
    for (let i = 0; i < 20; i++) R(g, ri(16), ri(16), 1, 2, '#744a26');
    return c;
  })(), 1);
  floorT = tx((() => {
    const c = mk(32, 32),
      g = G(c);
    for (let y = 0; y < 4; y++) {
      R(g, 0, y * 8, 32, 8, ['#9a6a3a', '#8a5c31'][y % 2]);
      R(g, 0, y * 8 + 7, 32, 1, '#4d301a');
      const o = y * 11 % 32;
      R(g, o, y * 8, 1, 8, '#4d301a');
      R(g, (o + 16) % 32, y * 8, 1, 8, '#4d301a');
    }
    for (let i = 0; i < 30; i++) R(g, ri(32), ri(32), 2, 1, '#7a4f28');
    return c;
  })(), 1);
  plasterT = tx((() => {
    const c = tile(32, '#d8c8a0', ['#cbb98c', '#e3d5b2'], 80),
      g = G(c);
    R(g, 0, 0, 32, 2, '#5a3a20');
    R(g, 0, 0, 2, 32, '#5a3a20');
    return c;
  })(), 1);
  roofRed = roofTile('#a8482a', '#c8643a', '#6a2c1a');
  roofSlate = roofTile('#56606c', '#727e8c', '#353d48');
  roofWood = roofTile('#7a4a2a', '#a06a3c', '#452614');
  roofThatch = (() => {
    const c = mk(16, 16),
      g = G(c);
    R(g, 0, 0, 16, 16, '#a8843e');
    for (let y = 0; y < 16; y += 4) {
      R(g, 0, y + 3, 16, 1, '#5e4420');
      for (let x = 0; x < 16; x++) if (ri(3)) R(g, x, y + ri(3), 1, 2, ['#c8a458', '#8a6a30', '#b89448'][ri(3)]);
    }
    return tx(c, 1);
  })();
  GTX = [0, 1, 2, 3].map(s2 => {
    const t = tx(gableCan(s2), 1);
    t._k = 1;
    return t;
  });
}
