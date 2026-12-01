// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { P } from './ItemIcons';
import { G, R, art, mk } from './PixelCanvas';

export let saleC;
const flagMk = (f, e) => art(["kk..........", "kgkkkkkkkkk.", "kgFFFFFFFFFk", "kgFFFeeFFFFk", "kgFFeeeeFFFk", "kgFFFeeFFFFk", "kgFFFFFFFFk.", "kgFFFFFFFk..", "kgkkkkkkk...", "kg..........", "kg..........", "kg..........", "kg..........", "kg..........", "kg..........", "kg..........", "kg..........", "kg..........", "kg..........", "kkk........."], {
  ...P,
  g: '#8a7a66',
  F: f,
  e
});
export let flagC;
export let bflagC;
export const bannerC = (txt, W, a, b) => {
  const c = mk(W, 14),
    g = G(c),
    t = mk(W, 14),
    h = G(t);
  for (let x = 0; x < W; x += 8) {
    const col = x / 8 % 2 ? a : b;
    R(g, x, 0, 8, 10, col);
    R(g, x, 10, 8, 2, col);
    R(g, x + 2, 12, 4, 2, col);
  }
  R(g, 0, 0, W, 1, '#1c1410');
  R(g, 6, 2, W - 12, 8, '#1c1410');
  R(g, 7, 3, W - 14, 6, '#3b2716');
  h.font = 'bold 7px monospace';
  h.textAlign = 'center';
  h.textBaseline = 'middle';
  h.fillStyle = '#f4c542';
  h.fillText(txt, W / 2, 6.5);
  const im = h.getImageData(0, 0, W, 14),
    d = im.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
  h.putImageData(im, 0, 0);
  g.drawImage(t, 0, 0);
  return c;
};
export let skullC;
export let crystalC;
const MSH = ["..kkkk..", ".kPPwPk.", "kPwPPPPk", "kkkkkkkk", "...ww...", "...ww...", "..kkkk.."];
export let mushC;
export let mush2;
export let hpkC;

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  saleC = art(["kkkkkkkkkkkk", "kttttttttttk", "kttkkkkkkttk", "ktkyyyyyyktk", "ktkyykkyyktk", "ktkyyyyyyktk", "kttkkkkkkttk", "kttttttttttk", "kkkkkkkkkkkk", ".....kk.....", ".....bb.....", ".....bb.....", ".....bb.....", ".....bb.....", ".....bb.....", ".....bb.....", ".....bb.....", ".....bb.....", ".....bb.....", "....kkkk...."], {
    ...P,
    t: '#d8b878'
  });
  flagC = flagMk('#2f5aa0', '#f4c542');
  bflagC = flagMk('#b3262d', '#f4c542');
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  skullC = art([".kkkkk.", "kwwwwwk", "kwkwkwk", "kwwwwwk", ".kwkwk.", "..kkk.."], {
    ...P,
    w: '#d8d4c4'
  });
  crystalC = art(["...kk...", "..kBBk..", "..kBwk..", ".kBBBBk.", ".kBwBBk.", "kBBBBBBk", "kBBwBBBk", ".kkkkkk."], {
    ...P,
    B: '#4aa8ff'
  });
  mushC = art(MSH, {
    ...P,
    P: '#a050d0',
    w: '#e8dcc8'
  });
  mush2 = art(MSH, {
    ...P,
    P: '#40c0b0',
    w: '#e8dcc8'
  });
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  hpkC = art([".kk.kk.", "kRRkRRk", "kRwRRRk", "kRRRRRk", ".kRRRk.", "..kRk..", "...k..."], {
    ...P,
    R: '#ff3a5a'
  });
}
