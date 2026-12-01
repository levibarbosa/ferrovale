// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { CH, ckey, inRoad, wtr } from './ChunkGenerator';
import { inD } from './Dungeon';

/** Máscaras de água (64×64 por chunk) dos chunks carregados, registradas pelo ChunkRenderer. */
export const WATER_MASKS = new Map();

export const walls = [];
export const hs = [];
/* controles */
export let WG = null;
export const dwalls = [];
const wkey = (a, b) => (a + 60000) * 120000 + (b + 60000);
const wcells = (w, f) => {
  for (let a = Math.floor((w[0] - .3) / 4); a <= Math.floor((w[2] + .3) / 4); a++) for (let b = Math.floor((w[1] - .3) / 4); b <= Math.floor((w[3] + .3) / 4); b++) f(wkey(a, b));
};
export const addWG = (M, w) => wcells(w, k => (M.get(k) || M.set(k, []).get(k)).push(w));
export const delWG = (M, w) => wcells(w, k => {
  const L = M.get(k);
  if (L) {
    const i = L.indexOf(w);
    if (i >= 0) L.splice(i, 1);
    if (!L.length) M.delete(k);
  }
});
export const hit = (x, z) => {
  if (!inD && wBlk(x, z)) return 1;
  const L = inD ? store.dungeonWallGrid ? store.dungeonWallGrid.get(wkey(Math.floor(x / 4), Math.floor(z / 4))) : dwalls : WG ? WG.get(wkey(Math.floor(x / 4), Math.floor(z / 4))) : walls;
  if (L) for (const w of L) {
    const a = Math.max(w[0], Math.min(x, w[2])),
      b = Math.max(w[1], Math.min(z, w[3]));
    if ((x - a) ** 2 + (z - b) ** 2 < .09) return 1;
  }
  return 0;
};
function wBlk(x, z) {
  if (x * x + z * z < 2116) return 0;
  const ch = WATER_MASKS.get(ckey(Math.floor(x / CH), Math.floor(z / CH)));
  if (ch && ch.wm) {
    const i = Math.floor((x - ch.x0) * 2),
      j = Math.floor((z - ch.z0) * 2),
      v = ch.wm[(j & 63) * 64 + (i & 63)];
    return v == 1 || v == 2;
  }
  const v = wtr(x, z);
  return (v == 1 || v == 2) && !inRoad(x, z);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  WG = new Map();
  for (const w of walls) addWG(WG, w);
}
