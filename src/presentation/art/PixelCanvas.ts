// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { ri } from '../../core/Random';
import { P } from './ItemIcons';

export const mk = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
export const G = c => c.getContext('2d');
export const R = (g, x, y, w, h, c) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};
export const tx = (c, wrap) => {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
export const rep = (t, x, y) => {
  const c = t.clone();
  c.needsUpdate = true;
  c.repeat.set(x, y);
  return c;
};
export const T2 = c => c._t || (c._t = Object.assign(tx(c), {
  _k: 1
}));
export const art = (rows, p) => {
  const w = Math.max(...rows.map(r => r.length)),
    c = mk(w, rows.length),
    g = G(c);
  rows.forEach((r, y) => [...r].forEach((k, x) => {
    if (p[k]) R(g, x, y, 1, 1, p[k]);
  }));
  return c;
};
export const tile = (s, b, cs, n) => {
  const c = mk(s, s),
    g = G(c);
  R(g, 0, 0, s, s, b);
  for (let i = 0; i < n; i++) R(g, ri(s), ri(s), 1, 1, cs[ri(cs.length)]);
  return c;
};
/* pessoas */
export const dkn = (c, f) => {
  const n = parseInt(c.slice(1), 16),
    r = (n >> 16) * f | 0,
    gg = (n >> 8 & 255) * f | 0,
    b = (n & 255) * f | 0;
  return '#' + (1 << 24 | r << 16 | gg << 8 | b).toString(16).slice(1);
};
export const tint = (c, col, a) => {
  const n = mk(c.width, c.height),
    g = G(n);
  g.drawImage(c, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = a;
  g.fillStyle = col;
  g.fillRect(0, 0, n.width, n.height);
  return n;
};
export const pxa = (rows, pal) => art(rows, {
  ...P,
  ...pal
});
export const h2r = c => {
  const n = parseInt(c.slice(1), 16);
  return [n >> 16, n >> 8 & 255, n & 255];
};
