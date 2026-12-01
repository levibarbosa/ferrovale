// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { bus } from '../../core/EventBus';
import { store } from '../../core/GameStore';
import { save } from '../../core/SaveManager';
import { UG, UPG } from '../../data/items/forge.data';
import { RNM } from '../../data/items/rarity.data';
import { EQB } from '../../data/items/weapons.data';
import { calcM, itDmg, itHp } from '../combat/DamageCalculator';
import { EV, cnt, eq, has, mt, own, slotOf, up } from './InventorySystem';
import { INV, shops } from './ItemCatalog';
export const upRow = k => {
  const [nm, mm, bn] = UPG[k],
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
  const w = EQB[k].d !== undefined,
    cv = w ? itDmg(k) : itHp(k),
    nv = cv + (w ? 2 : slotOf(k)[0] == 'a' ? 3 : 2);
  return {
    n: nm + ' +' + L,
    d: bn + ' (' + (w ? 'dano' : 'vida') + ' do item +' + cv + ' → +' + nv + ') · ' + mt(m),
    u: it.u,
    price: UG[L - 1],
    ok: has(m) && store.gold >= UG[L - 1],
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
    d: (it.r ? RNM[it.r] + ' · ' : '') + mt(m),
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
export const RECF = [() => upRow(eq('w') || 'sword'), () => upRow(eq('s') || 'shield'), () => upRow(eq('a') || 'armor'), () => crRow('vamp', {
  pelt: 4,
  fang: 4,
  gem: 1
}, 300), () => crRow('boots', {
  silk: 4,
  wing: 4,
  gem: 1
}, 320)];
export const RECA = [() => crRow('hp2', {
  herb: 2,
  goo: 2
}, 15), () => crRow('tonic', {
  wing: 2,
  bone: 1,
  herb: 1
}, 25), () => crRow('bomb', {
  goo: 2,
  ore: 1
}, 10), () => crRow('speed', {
  ecto: 1,
  herb: 1
}, 8), () => crRow('hp', {
  silk: 1,
  herb: 1
}, 4)];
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
  shops[0].rec = RECF;
  shops[1].rec = RECA;
}
