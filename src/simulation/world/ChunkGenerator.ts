// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { earlySave } from '../persistence/SaveGame';

/* mundo infinito procedural */
export const WB = 30000;
export let SEED0;
let SEED;
export const hh = (a, b) => {
  const t = Math.sin(a * 127.1 + b * 311.7 + SEED) * 43758.5453;
  return t - Math.floor(t);
};
export const vn = (x, z) => {
  const a = Math.floor(x),
    b = Math.floor(z),
    u = x - a,
    v = z - b,
    su = u * u * (3 - 2 * u),
    sv = v * v * (3 - 2 * v);
  return hh(a, b) * (1 - su) * (1 - sv) + hh(a + 1, b) * su * (1 - sv) + hh(a, b + 1) * (1 - su) * sv + hh(a + 1, b + 1) * su * sv;
};
export function biome(x, z) {
  const d = Math.hypot(x, z);
  if (d < 36) return 0;
  if (d > 62) {
    if (d > 125 && vn(x / 105 + 90.3, z / 105 - 60.7) > .79) return 7;
    const t = vn(x / 150 + 11.7, z / 150 - 7.3),
      h = vn(x / 130 - 40.2, z / 130 + 23.9);
    if (t < .235) return 4;
    if (t > .74) return h < .55 ? 5 : 9;
    if (h > .74) return 6;
    if (vn(x / 58 - 13.1, z / 58 + 44.6) > .79) return 8;
  }
  const r = vn(x / 48 + 31, z / 48 - 17),
    m = vn(x / 64, z / 64),
    k = vn(x / 90 - 50, z / 90 + 70);
  if (r > .64) return 3;
  if (k > .58 && d > 70) return 2;
  return m > .5 ? 1 : 0;
}
/* água: 0 nada · 1 água · 2 lava · 3 gelo (anda) · 4 ponte (anda) */
/* água: 0 nada · 1 água · 2 lava · 3 gelo (anda) · 4 ponte (anda) */
export function inRoad(x, z) {
  return z > .6 && z < 4.6 || x > -2 && x < 2 && z > 4.2;
}
export function wtr(x, z) {
  const d = Math.hypot(x, z);
  if (d < 46) return 0;
  const f = Math.min(1, (d - 46) / 18),
    rv = Math.abs(vn(x / 170 + 7.3, z / 170 - 3.1) - .5),
    rw = (.008 + .005 * vn(x / 26, z / 26)) * f;
  let w = rv < rw;
  if (!w && d > 125 && vn(x / 105 + 90.3, z / 105 - 60.7) > .79 && vn(x / 13 + 5.5, z / 13 - 9.1) > .74) return 2;
  if (!w && d > 58) {
    const lk = vn(x / 34 + 200.5, z / 34 - 150.5);
    if (lk > .74) {
      const b0 = biome(x, z);
      w = lk > (b0 == 6 ? .74 : b0 == 5 ? .9 : .84);
    }
  }
  if (!w) return 0;
  const b = biome(x, z);
  return b == 4 ? 3 : b == 7 ? 2 : 1;
}
export const danger = (x, z) => 1 + Math.floor(Math.hypot(x, z) / 45);
export const ihs = (x, y) => {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(SEED0 | 0, 1442695041) | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
};
export const CH = 32;
export const ckey = (a, b) => (a + 30000) * 60000 + (b + 30000);
export const VIL = [-31, -17, 31, 24];
export let RDS;
export const ovl = (r, q, m) => r[0] - m < q[2] && r[2] + m > q[0] && r[1] - m < q[3] && r[3] + m > q[1];
export const cseed = (a, b) => {
  let h = Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(SEED0 | 0, 83492791);
  h = Math.imul(h ^ h >>> 13, 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) % 2147483646 + 1;
};

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  /* a seed salva já é o SEED0 final: usar como está (antes somava +1 a cada carregamento e o mundo mudava) */
  SEED0 = (() => {
    const u = +new URLSearchParams(location.search).get('seed'),
      v = earlySave && +earlySave.seed;
    if (u) return u % 2147483646 + 1;
    if (v >= 1 && v <= 2147483646) return v;
    return Date.now() % 2147483646 + 1;
  })();
  store.rngSeed = SEED0;
  SEED = SEED0 % 997;
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  RDS = [[-WB, .6, WB, 4.6], [-2, 4.2, 2, WB]];
}
