/**
 * Índice do catálogo de itens. A ORDEM importa: define a ordem da bolsa, da barra rápida automática
 * e os sorteios por índice em lojas geradas (mudar a ordem muda o que um mundo semeado oferece).
 */
import type { ItemDef } from '../../contracts/items.types';
import { ARMOR } from './armor.data';
import { CONSUMABLES } from './consumables.data';
import { MATERIALS } from './materials.data';
import { RELICS } from './relics.data';
import { WEAPONS } from './weapons.data';

export const ITEM_DEFS: Record<string, ItemDef> = Object.fromEntries(
  [...WEAPONS, ...ARMOR, ...CONSUMABLES, ...MATERIALS, ...RELICS].map(i => [i.id, i]),
);

/** Drops e itens de forja, na ordem original. */
export const LOOT_ORDER = ['gem', 'hp2', 'tonic', 'wing', 'bone', 'ore', 'goo', 'fang', 'silk', 'pelt', 'tome', 'ecto', 'stE', 'stL'];
/** Equipamento avançado (postos distantes e caravanas). */
export const ADVANCED_GEAR_ORDER = ['blade', 'tower', 'mail'];
/** Relíquias, na ordem original. */
export const RELIC_ORDER: string[] = RELICS.map(i => i.id);
