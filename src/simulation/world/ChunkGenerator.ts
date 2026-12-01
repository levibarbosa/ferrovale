import type { BiomeType, Rect, WaterCell } from '../../contracts/world.types';
import { store } from '../../core/GameStore';
import { earlySave } from '../persistence/SaveGame';

/**
 * Geração procedural determinística por seed (lógica pura: sem DOM, sem Three.js).
 *
 * Decide, para qualquer ponto do mundo infinito: bioma, água/lava/gelo, estrada, perigo e as
 * sementes por chunk. O ChunkRenderer usa estas funções para desenhar e povoar cada chunk; o
 * resultado é sempre o mesmo para a mesma seed — saves guardam só a seed.
 */

/** Meia-largura do mundo jogável (limite de segurança das coordenadas). */
export const WB = 30000;
/** Lado de um chunk em unidades de mundo. */
export const CH = 32;
/** Retângulo da vila de Ferrovale: [x0, z0, x1, z1]. */
export const VIL: Rect = [-31, -17, 31, 24];
/** Estradas principais: leste-oeste e sul. */
export const RDS: Rect[] = [
  [-WB, 0.6, WB, 4.6],
  [-2, 4.2, 2, WB],
];

/** Seed do mundo (1..2147483646) — salva no save. */
export let SEED0 = 1;
/** Seed reduzida usada pelo ruído de valor. */
let SEED = 1;

/**
 * Define a seed do mundo: `?seed=` na URL > seed do save > relógio.
 * Também reinicia o PRNG global com ela (a arte e o mundo iniciais dependem disso).
 */
export function initWorldSeed(): void {
  const fromUrl = +(new URLSearchParams(location.search).get('seed') ?? 0);
  const fromSave = earlySave ? +earlySave.seed : 0;
  // a seed salva já é o SEED0 final: usar como está (antes somava +1 a cada carregamento e o mundo mudava)
  if (fromUrl) SEED0 = (fromUrl % 2147483646) + 1;
  else if (fromSave >= 1 && fromSave <= 2147483646) SEED0 = fromSave;
  else SEED0 = (Date.now() % 2147483646) + 1;
  store.rngSeed = SEED0;
  SEED = SEED0 % 997;
}

/** Hash 2D contínuo em [0, 1). */
export const hh = (a: number, b: number): number => {
  const t = Math.sin(a * 127.1 + b * 311.7 + SEED) * 43758.5453;
  return t - Math.floor(t);
};

/** Ruído de valor suavizado (interpolação smoothstep) em [0, 1). */
export const vn = (x: number, z: number): number => {
  const a = Math.floor(x),
    b = Math.floor(z),
    u = x - a,
    v = z - b,
    su = u * u * (3 - 2 * u),
    sv = v * v * (3 - 2 * v);
  return hh(a, b) * (1 - su) * (1 - sv) + hh(a + 1, b) * su * (1 - sv) + hh(a, b + 1) * (1 - su) * sv + hh(a + 1, b + 1) * su * sv;
};

/** Hash inteiro por pixel (detalhes de terreno estáveis entre chunks). */
export const ihs = (x: number, y: number): number => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(SEED0 | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Bioma em (x, z). Perto da vila é sempre Campos; biomas extremos só longe. */
export function biome(x: number, z: number): BiomeType {
  const d = Math.hypot(x, z);
  if (d < 36) return 0;
  if (d > 62) {
    if (d > 125 && vn(x / 105 + 90.3, z / 105 - 60.7) > 0.79) return 7;
    const t = vn(x / 150 + 11.7, z / 150 - 7.3),
      h = vn(x / 130 - 40.2, z / 130 + 23.9);
    if (t < 0.235) return 4;
    if (t > 0.74) return h < 0.55 ? 5 : 9;
    if (h > 0.74) return 6;
    if (vn(x / 58 - 13.1, z / 58 + 44.6) > 0.79) return 8;
  }
  const r = vn(x / 48 + 31, z / 48 - 17),
    m = vn(x / 64, z / 64),
    k = vn(x / 90 - 50, z / 90 + 70);
  if (r > 0.64) return 3;
  if (k > 0.58 && d > 70) return 2;
  return m > 0.5 ? 1 : 0;
}

/** Faixa das estradas principais (atravessam rios por pontes). */
export function inRoad(x: number, z: number): boolean {
  return (z > 0.6 && z < 4.6) || (x > -2 && x < 2 && z > 4.2);
}

/** Água em (x, z): 0 nada · 1 água · 2 lava · 3 gelo (anda). Pontes (4) são decididas pelo chunk. */
export function wtr(x: number, z: number): WaterCell {
  const d = Math.hypot(x, z);
  if (d < 46) return 0;
  const f = Math.min(1, (d - 46) / 18),
    rv = Math.abs(vn(x / 170 + 7.3, z / 170 - 3.1) - 0.5),
    rw = (0.008 + 0.005 * vn(x / 26, z / 26)) * f;
  let w = rv < rw;
  if (!w && d > 125 && vn(x / 105 + 90.3, z / 105 - 60.7) > 0.79 && vn(x / 13 + 5.5, z / 13 - 9.1) > 0.74) return 2;
  if (!w && d > 58) {
    const lk = vn(x / 34 + 200.5, z / 34 - 150.5);
    if (lk > 0.74) {
      const b0 = biome(x, z);
      w = lk > (b0 == 6 ? 0.74 : b0 == 5 ? 0.9 : 0.84);
    }
  }
  if (!w) return 0;
  const b = biome(x, z);
  return b == 4 ? 3 : b == 7 ? 2 : 1;
}

/** Nível de perigo (nível base dos monstros): cresce a cada 45 unidades da vila. */
export const danger = (x: number, z: number): number => 1 + Math.floor(Math.hypot(x, z) / 45);

/** Chave numérica de um chunk. */
export const ckey = (a: number, b: number): number => (a + 30000) * 60000 + (b + 30000);

/** Retângulos se sobrepõem (com margem m)? */
export const ovl = (r: Rect | number[], q: Rect | number[], m: number): boolean =>
  r[0] - m < q[2] && r[2] + m > q[0] && r[1] - m < q[3] && r[3] + m > q[1];

/** Semente determinística de um chunk (geração local sem consumir o PRNG global). */
export const cseed = (a: number, b: number): number => {
  let h = Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(SEED0 | 0, 83492791);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return ((h >>> 0) % 2147483646) + 1;
};
