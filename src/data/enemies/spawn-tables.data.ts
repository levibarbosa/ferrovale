/**
 * [CAMADA 1 · DADOS] Tabelas de spawn: entradas [id do inimigo, nível mínimo de perigo, peso].
 */
import type { LootTable } from '../../contracts/items.types';

/** Masmorras por tema. */
export const DUNGEON_SPAWNS: Record<string, LootTable> = {
  gruta: [[0, 1, 4], [2, 1, 3], [8, 1, 3], [11, 2, 1], [4, 3, 1]],
  cripta: [[3, 1, 4], [11, 1, 3], [2, 1, 2], [10, 2, 2], [8, 3, 1]],
  mina: [[1, 1, 4], [0, 1, 2], [2, 1, 1], [12, 2, 2], [4, 2, 2]],
};

/** Mundo aberto, por bioma (índice = BiomeType). */
export const BIOME_SPAWNS: LootTable[] = [
  [[9, 1, 3], [0, 1, 3], [1, 2, 1]],
  [[9, 1, 4], [8, 1, 2], [1, 1, 2]],
  [[8, 1, 3], [9, 1, 3], [11, 1, 2], [10, 2, 2]],
  [[12, 1, 2], [1, 1, 3], [4, 2, 2], [2, 1, 2]],
  [[18, 1, 4], [19, 1, 3], [9, 1, 1], [12, 3, 1]],
  [[20, 1, 4], [21, 1, 3], [4, 2, 1], [2, 1, 1]],
  [[22, 1, 4], [8, 1, 2], [11, 1, 2], [10, 2, 1]],
  [[24, 1, 4], [23, 1, 3], [2, 1, 1], [12, 2, 1]],
  [[26, 1, 3], [0, 1, 3], [9, 1, 1]],
  [[25, 1, 4], [1, 1, 2], [4, 2, 1]],
];

/** Chefes por tema: [nível 1, nível 2+]. */
export const DUNGEON_BOSSES: Record<string, [number, number]> = { gruta: [5, 14], cripta: [7, 16], mina: [6, 15] };

/** Entrada extra das tabelas do mundo aberto à noite (fantasmas). */
export const NIGHT_SPAWN: LootTable = [[11, 1, 3]];
