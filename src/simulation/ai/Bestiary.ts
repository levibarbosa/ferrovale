// @ts-nocheck — entradas recebem o campo `cv` (textura) da apresentação em runtime.
import { ENEMY_DEFS } from '../../data/enemies/index';

/**
 * Bestiário em runtime: uma cópia mutável de cada EnemyDef, indexada pelo id do tipo.
 * A apresentação anexa `cv` (textura da folha de sprite) — ver MonsterSprites.decorateEnemySprites.
 */
export const MT = ENEMY_DEFS.map(d => ({ ...d }));
/** Nomes do bestiário por id (vazio para chefes). */
export const NMT = ENEMY_DEFS.map(d => d.label);
/** Onde encontrar cada tipo (texto do compêndio). */
export const HAB = ENEMY_DEFS.map(d => d.habitat);
