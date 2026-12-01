import type { Rect, WaterCell } from '../../contracts/world.types';
import { store } from '../../core/GameStore';
import { CH, ckey, inRoad, wtr } from './ChunkGenerator';
import { inD } from './Dungeon';

/**
 * Colisão do mundo: retângulos de parede indexados num hash espacial de células 4×4
 * (consulta O(1) por ponto) + água/lava bloqueando a passagem.
 */

/** Tamanho da célula do hash espacial (unidades de mundo). */
const CELL = 4;
/** Raio de colisão do corpo (distância mínima ao retângulo, ao quadrado = .09). */
const BODY_R2 = 0.09;
/** Folga ao indexar um retângulo nas células vizinhas. */
const PAD = 0.3;

export type WallGrid = Map<number, Rect[]>;

/** Chunk carregado com máscara de água 64×64 (0.5 unidade por célula). */
export interface WaterMaskChunk {
  x0: number;
  z0: number;
  wm?: Uint8Array;
}

/** Máscaras de água dos chunks carregados (registradas/removidas pelo ChunkRenderer). */
export const WATER_MASKS = new Map<number, WaterMaskChunk>();

/** Paredes do mundo aberto ainda não indexadas (vila e chunk em geração). */
export const walls: Rect[] = [];
/** Retângulos das casas (mini-mapa e áreas livres de vegetação). */
export const hs: Rect[] = [];
/** Paredes da masmorra/interior ativo (lista crua; indexada em store.dungeonWallGrid). */
export const dwalls: Rect[] = [];
/** Hash espacial das paredes do mundo aberto (null até o fim do boot da vila). */
export let WG: WallGrid | null = null;

const wkey = (a: number, b: number): number => (a + 60000) * 120000 + (b + 60000);

function forCells(w: Rect, f: (key: number) => void): void {
  for (let a = Math.floor((w[0] - PAD) / CELL); a <= Math.floor((w[2] + PAD) / CELL); a++)
    for (let b = Math.floor((w[1] - PAD) / CELL); b <= Math.floor((w[3] + PAD) / CELL); b++) f(wkey(a, b));
}

/** Indexa um retângulo em todas as células que ele toca. */
export const addWG = (grid: WallGrid, w: Rect): void =>
  forCells(w, (k) => {
    let list = grid.get(k);
    if (!list) grid.set(k, (list = []));
    list.push(w);
  });

/** Remove um retângulo do índice (descarregamento de chunk). */
export const delWG = (grid: WallGrid, w: Rect): void =>
  forCells(w, (k) => {
    const list = grid.get(k);
    if (!list) return;
    const i = list.indexOf(w);
    if (i >= 0) list.splice(i, 1);
    if (!list.length) grid.delete(k);
  });

/** Água/lava bloqueia em (x, z)? (gelo e pontes deixam passar) */
function waterBlocks(x: number, z: number): boolean {
  if (x * x + z * z < 2116) return false; // nada de água perto da vila
  const ch = WATER_MASKS.get(ckey(Math.floor(x / CH), Math.floor(z / CH)));
  if (ch && ch.wm) {
    const i = Math.floor((x - ch.x0) * 2),
      j = Math.floor((z - ch.z0) * 2),
      v = ch.wm[(j & 63) * 64 + (i & 63)] as WaterCell;
    return v == 1 || v == 2;
  }
  const v = wtr(x, z);
  return (v == 1 || v == 2) && !inRoad(x, z);
}

/** Um corpo em (x, z) colide com parede ou água? Retorna 1/0 (compatível com o código legado). */
export const hit = (x: number, z: number): 0 | 1 => {
  if (!inD && waterBlocks(x, z)) return 1;
  const key = wkey(Math.floor(x / CELL), Math.floor(z / CELL));
  const list = inD
    ? store.dungeonWallGrid
      ? store.dungeonWallGrid.get(key)
      : dwalls
    : WG
      ? WG.get(key)
      : walls;
  if (list)
    for (const w of list) {
      const a = Math.max(w[0], Math.min(x, w[2])),
        b = Math.max(w[1], Math.min(z, w[3]));
      if ((x - a) ** 2 + (z - b) ** 2 < BODY_R2) return 1;
    }
  return 0;
};

/** Indexa as paredes da vila construídas até aqui (fase de boot). */
export function boot(): void {
  WG = new Map();
  for (const w of walls) addWG(WG, w);
}
