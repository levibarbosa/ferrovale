// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { G, R, mk, tint, tx } from './PixelCanvas';
import { MT } from '../../simulation/ai/Bestiary';

let slimeC;
export let slT;
export let batT;
export let spT2;
export let wolfT;
export let ghT;
export let golT;
export let mimT;

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  slimeC = (() => {
    const c = mk(24, 10),
      g = G(c);
    for (let f = 0; f < 2; f++) {
      const rx = 5.5 + f * .6,
        ry = 4 - f * .5,
        cy = 9 - ry,
        ey = Math.round(cy),
        ins = (x, y) => ((x - 5.5) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
      for (let y = 0; y < 10; y++) for (let x = 0; x < 12; x++) if (ins(x, y)) {
        const e = !ins(x - 1, y) || !ins(x + 1, y) || !ins(x, y - 1) || !ins(x, y + 1);
        R(g, f * 12 + x, y, 1, 1, e ? '#2d7a3a' : y < cy ? '#8ff08a' : '#5fc95a');
      }
      R(g, f * 12 + 3, ey, 1, 2, '#1c1410');
      R(g, f * 12 + 8, ey, 1, 2, '#1c1410');
    }
    return c;
  })();
  slT = tx(slimeC);
  batT = tx((() => {
    const c = mk(24, 8),
      g = G(c);
    for (let f = 0; f < 2; f++) {
      const o = f * 12;
      R(g, o + 4, 3, 4, 4, '#3a2a4a');
      R(g, o + 4, 2, 1, 2, '#3a2a4a');
      R(g, o + 7, 2, 1, 2, '#3a2a4a');
      R(g, o + 5, 4, 1, 1, '#ff5050');
      R(g, o + 6, 4, 1, 1, '#ff5050');
      for (let i = 0; i < 4; i++) {
        const y = f ? 3 + i : 3 - i;
        R(g, o + 3 - i, y, 1, 2, '#5a3a6a');
        R(g, o + 8 + i, y, 1, 2, '#5a3a6a');
      }
    }
    return c;
  })());
  spT2 = tx((() => {
    const c = mk(28, 8),
      g = G(c);
    for (let f = 0; f < 2; f++) {
      const o = f * 14;
      for (let i = 0; i < 4; i++) {
        const y = 1 + i,
          s2 = (i + f) % 2;
        R(g, o + 1 + s2, y + 1, 3, 1, '#1c1410');
        R(g, o + 10 - s2, y + 1, 3, 1, '#1c1410');
        R(g, o + s2, y + 2, 1, 2, '#1c1410');
        R(g, o + 13 - s2, y + 2, 1, 2, '#1c1410');
      }
      R(g, o + 4, 1, 6, 5, '#1c1410');
      R(g, o + 5, 2, 4, 3, '#3a2a4a');
      R(g, o + 5, 2, 4, 1, '#6a5a7a');
      R(g, o + 6, 3, 1, 1, '#ff4040');
      R(g, o + 8, 3, 1, 1, '#ff4040');
    }
    return c;
  })());
  wolfT = tx((() => {
    const c = mk(36, 12),
      g = G(c),
      B = '#7a7a86',
      D = '#4a4a56',
      L = '#a8a8b4',
      K = '#1c1410';
    for (let f = 0; f < 2; f++) {
      const o = f * 18;
      R(g, o + 2, 3, 12, 5, K);
      R(g, o + 3, 4, 10, 3, B);
      R(g, o + 3, 4, 10, 1, L);
      R(g, o + 12, 1, 5, 5, K);
      R(g, o + 13, 2, 3, 3, B);
      R(g, o + 16, 4, 2, 2, K);
      R(g, o + 14, 0, 1, 2, K);
      R(g, o + 15, 3, 1, 1, '#ffd040');
      R(g, o, 3, 3, 2, K);
      R(g, o + 1, 3, 2, 1, D);
      for (const [x, s2] of f ? [[3, 1], [6, 0], [10, 1], [12, 0]] : [[3, 0], [6, 1], [10, 0], [12, 1]]) {
        R(g, o + x, 8, 2, 3 + s2, K);
        R(g, o + x, 8, 1, 2 + s2, D);
      }
    }
    return c;
  })());
  ghT = tx((() => {
    const c = mk(24, 14),
      g = G(c);
    for (let f = 0; f < 2; f++) {
      const o = f * 12,
        ins = (x, y) => y < 7 ? ((x - 5.5) / 5.5) ** 2 + ((y - 6) / 6) ** 2 <= 1 : x >= 0 && x < 12 && y < 12 + ((x + f) % 3 == 0 ? 1 : 0);
      for (let y = 0; y < 14; y++) for (let x = 0; x < 12; x++) if (ins(x, y)) {
        const e = !ins(x - 1, y) || !ins(x + 1, y) || !ins(x, y - 1);
        R(g, o + x, y, 1, 1, e ? '#5a7a9a' : y < 6 ? '#eaf6ff' : '#c8dcf0');
      }
      R(g, o + 3, 5, 2, 2, '#1c1410');
      R(g, o + 7, 5, 2, 2, '#1c1410');
      R(g, o + 5, 8, 2, 1, '#1c1410');
    }
    return c;
  })());
  golT = tx((() => {
    const c = mk(32, 18),
      g = G(c),
      K = '#1c1410',
      S = '#8a867e',
      D = '#5a564f',
      H = '#b0aca4';
    for (let f = 0; f < 2; f++) {
      const o = f * 16,
        b = f,
        q = (x, y, w, h, col) => {
          R(g, o + x - 1, y - 1, w + 2, h + 2, K);
          R(g, o + x, y, w, h, col);
        };
      q(4, 13, 3, 5, D);
      q(9, 13, 3, 5, D);
      q(3, 5 + b, 10, 8, S);
      R(g, o + 3, 5 + b, 10, 2, H);
      q(5, 1 + b, 6, 4, S);
      R(g, o + 6, 2 + b, 1, 1, '#40e0ff');
      R(g, o + 9, 2 + b, 1, 1, '#40e0ff');
      q(0, 6 + b, 3, 6, S);
      q(13, 6 + b, 3, 6, S);
      R(g, o + 6, 8 + b, 3, 2, '#40e0ff');
    }
    return c;
  })());
  mimT = tx((() => {
    const c = mk(24, 10),
      g = G(c),
      K = '#1c1410';
    for (let f = 0; f < 2; f++) {
      const o = f * 12;
      R(g, o, f ? 0 : 2, 12, f ? 4 : 3, K);
      R(g, o + 1, f ? 1 : 3, 10, f ? 2 : 1, '#6b4423');
      R(g, o, 5, 12, 5, K);
      R(g, o + 1, 6, 10, 3, '#6b4423');
      R(g, o + 5, 6, 2, 2, '#f4c542');
      if (f) {
        R(g, o + 1, 4, 10, 1, '#8a1020');
        for (let x = 1; x < 11; x += 2) {
          R(g, o + x, 3, 1, 1, '#fff');
          R(g, o + x + 1, 5, 1, 1, '#fff');
        }
      } else R(g, o + 1, 4, 10, 1, '#3a2010');
    }
    return c;
  })());
}

/** Anexa a textura de cada tipo de inimigo com folha de sprite (`q.cv`), inclusive as tingidas. */
export function decorateEnemySprites() {
  const base = { slime: slT, bat: batT, spider: spT2, wolf: wolfT, ghost: ghT, golem: golT, mimic: mimT };
  for (const q of MT) {
    if (!q.sheet) continue;
    q.cv = typeof q.sheet == 'string' ? base[q.sheet] : tx(tint(base[q.sheet.tintOf].image, q.sheet.color, q.sheet.alpha));
  }
}
