// @ts-nocheck — objetos de item são mutados em runtime (ícone, descrição com atributos).
import { ARMOR_PROS, DEFENSE_STATS } from '../../data/items/armor.data';
import { ADVANCED_GEAR_ORDER, ITEM_DEFS, LOOT_ORDER, RELIC_ORDER } from '../../data/items/index';
import { WEAPON_PROS, WEAPON_STATS } from '../../data/items/weapons.data';
import { VILLAGE_SHOPS } from '../../data/world/shops.data';
import { baseTxt } from '../combat/DamageCalculator';

/**
 * Catálogo de itens em runtime, montado a partir de data/items.
 *
 * Cada item é UM objeto compartilhado por referência entre lojas, saques e inventário
 * (`INV.find(i => i.id == id)`). A apresentação acrescenta `c` (canvas do ícone) e `u`
 * (data URL) — ver presentation/art/ItemIcons.ts.
 */

/** Atributos de combate de todo equipamento (armas: d/cd/rng · defesas: h/b). */
export const EQUIP_STATS = { ...WEAPON_STATS, ...DEFENSE_STATS };
/** Prós e contras de cada equipamento. */
export const EQUIP_PROS = { ...WEAPON_PROS, ...ARMOR_PROS };

/** Item por id. */
export const ITEMS = {};
/** Lojas da vila (as lojas de postos gerados são acrescentadas pelo ChunkRenderer). */
export let shops;
/** Estoque das lojas da vila, na ordem das prateleiras. */
export let ALL;
/** Drops, poções avançadas e pedras de evolução. */
export let LOOT;
/** Relíquias. */
export let RARE;
/** Equipamento avançado. */
export let GEAR2;
/** Todos os itens, na ordem canônica (bolsa, barra rápida, compêndio). */
export let INV;

/** Monta o catálogo. Não consome o RNG global. */
export function buildCatalog() {
  for (const id in ITEM_DEFS) {
    const { icon, ...rest } = ITEM_DEFS[id];
    ITEMS[id] = { ...rest };
  }
  shops = VILLAGE_SHOPS.map(s => ({ ...s, pal: s.pal && { ...s.pal }, items: s.items.map(id => ITEMS[id]) }));
  ALL = shops.flatMap(s => s.items);
  LOOT = LOOT_ORDER.map(id => ITEMS[id]);
  RARE = RELIC_ORDER.map(id => ITEMS[id]);
  GEAR2 = ADVANCED_GEAR_ORDER.map(id => ITEMS[id]);
  INV = ALL.concat(LOOT, RARE, GEAR2, [ITEMS.hstone]);
}

/** Acrescenta os atributos base à descrição de cada equipamento ("· Dano +4 · 2.0 golpes/s"). */
export function appendStatTexts() {
  INV.forEach(i => {
    if (EQUIP_STATS[i.id] && !i.bt) {
      i.bt = 1;
      i.d += ' · ' + baseTxt(i.id);
    }
  });
}
