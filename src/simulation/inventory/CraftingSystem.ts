// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { bus } from '../../core/EventBus';
import { store } from '../../core/GameStore';
import { save } from '../../core/SaveManager';
import { ALCHEMY_RECIPES, FORGE_GOLD, FORGE_UPGRADES, SMITH_RECIPES } from '../../data/items/forge.data';
import { RARITY_NAMES } from '../../data/items/rarity.data';
import { calcM, itDmg, itHp } from '../combat/DamageCalculator';
import { EV, cnt, eq, has, mt, own, slotOf, up } from './InventorySystem';
import { EQUIP_STATS, INV, shops } from './ItemCatalog';
export const upRow = k => {
  const [nm, mm, bn] = FORGE_UPGRADES[k],
    L = (up[k] | 0) + 1,
    it = INV.find(i => i.id == k);
  if (!own[k]) return {
    n: nm,
    d: 'Compre na loja primeiro',
    u: it.u,
    price: 0,
    ok: 0
  };
  if (L > 3) return {
    n: nm + ' +3 (máx.)',
    d: 'Melhoria máxima',
    u: it.u,
    price: 0,
    ok: 0
  };
  const m = {
    ore: 2 * L,
    [mm]: L + 2
  };
  if (L == 3) m.gem = 1;
  const w = EQUIP_STATS[k].d !== undefined,
    cv = w ? itDmg(k) : itHp(k),
    nv = cv + (w ? 2 : slotOf(k)[0] == 'a' ? 3 : 2);
  return {
    n: nm + ' +' + L,
    d: bn + ' (' + (w ? 'dano' : 'vida') + ' do item +' + cv + ' → +' + nv + ') · ' + mt(m),
    u: it.u,
    price: FORGE_GOLD[L - 1],
    ok: has(m) && store.gold >= FORGE_GOLD[L - 1],
    m,
    go() {
      up[k] = (up[k] | 0) + 1;
    }
  };
};
const crRow = (id, m, g) => {
  const it = INV.find(i => i.id == id);
  if (!it.s && own[id]) return {
    n: it.n,
    d: 'Você já possui',
    u: it.u,
    price: 0,
    ok: 0,
    r: it.r
  };
  return {
    id,
    n: it.n,
    d: (it.r ? RARITY_NAMES[it.r] + ' · ' : '') + mt(m),
    u: it.u,
    price: g,
    ok: has(m) && store.gold >= g,
    m,
    r: it.r,
    go() {
      own[id] = cnt(id) + 1;
    }
  };
};
/** Converte uma receita declarativa (data/items/forge.data.ts) na função que monta a linha da loja. */
const recipeRow = r => r.kind == 'upgrade' ? () => upRow(eq(r.slot) || r.fallback) : () => crRow(r.id, r.mats, r.gold);
/** Receitas do ferreiro/armeiro. */
export const RECF = SMITH_RECIPES.map(recipeRow);
/** Receitas da alquimista/herbalista. */
export const RECA = ALCHEMY_RECIPES.map(recipeRow);
export const evCost = id => {
  const n = EV[id] | 0;
  return n >= 5 ? null : n < 3 ? {
    e: n + 1,
    l: 0,
    g: 150 * (n + 1)
  } : {
    e: 2,
    l: 1,
    g: 600 * (n - 2)
  };
};
export function evolve(id) {
  const c = evCost(id);
  if (!c) return;
  if (cnt('stE') < c.e || cnt('stL') < c.l || store.gold < c.g) {
    bus.emit('ui:toast', {
      text: 'Faltam pedras ou ouro para evoluir'
    });
    return;
  }
  own.stE -= c.e;
  if (!own.stE) delete own.stE;
  if (c.l) {
    own.stL -= c.l;
    if (!own.stL) delete own.stL;
  }
  store.gold -= c.g;
  EV[id] = (EV[id] | 0) + 1;
  store.maxHp = calcM();
  bus.emit('fx:burst', {
    x: store.playerX,
    y: 1,
    z: store.playerZ,
    count: 28,
    color: c.l ? '#ffc850' : '#c89aff',
    speed: 3,
    up: 4,
    life: .9
  });
  bus.emit('ui:banner', {
    title: 'EVOLUÇÃO!',
    subtitle: INV.find(i => i.id == id).n + ' chegou à Ev ' + EV[id]
  });
  bus.emit('player:appearanceChanged', {});
  bus.emit('ui:refresh', {});
  bus.emit('ui:panelRefresh', {
    panel: 'character'
  });
  save();
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  for (const s of shops) if (typeof s.rec == 'string') s.rec = s.rec == 'smith' ? RECF : RECA;
}
