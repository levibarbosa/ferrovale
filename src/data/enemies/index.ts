import type { EnemyDef } from '../../contracts/entities.types';
import { BOSSES } from './bosses.data';
import { MOBS } from './forest-mobs.data';

/** Bestiário completo, indexado por id (o índice do array É o id). */
export const ENEMY_DEFS: EnemyDef[] = [...MOBS, ...BOSSES].sort((a, b) => a.id - b.id);

if (ENEMY_DEFS.some((e, i) => e.id !== i)) throw new Error('data/enemies: ids devem ser contínuos a partir de 0');
