// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { bus } from '../../core/EventBus';
import { store } from '../../core/GameStore';
import { rnd } from '../../core/Random';
import { save } from '../../core/SaveManager';
import { EQUIP_SLOTS } from '../../data/items/armor.data';
import { MATERIAL_SHORT_NAMES } from '../../data/items/materials.data';
import { RARITY_COLORS } from '../../data/items/rarity.data';
import { SUM, mercTp, summonSk } from '../ai/AllySystem';
import { MON } from '../ai/BehaviorRunner';
import { clearPJ, kill } from '../combat/CombatSystem';
import { calcM, dmgNow } from '../combat/DamageCalculator';
import { INV, RARE } from './ItemCatalog';
import { stop } from '../physics/MovementSystem';
import { exitD, inD } from '../world/Dungeon';
import { HST, baseSpot, travelTo } from '../world/Housing';
import type { Stats } from '../../contracts/entities.types';
import type { EquipSlot } from '../../contracts/items.types';

/* jogador */
/** Quantidade possuída por id (inclui equipados e relíquias). */
export const own: Record<string, number> = {};
/** Abates por tipo de inimigo (bestiário). */
export const KT: Record<number, number> = {};
/** Tipos de inimigo já vistos. */
export let SEEN: Set<number>;
/** Atributos distribuídos. */
export const st: Stats = {
  vit: 0,
  str: 0,
  agi: 0
};
/** Nível de forja (+0..+3) por item. */
export const up: Record<string, number> = {
  sword: 0,
  shield: 0,
  armor: 0,
  blade: 0,
  tower: 0,
  mail: 0,
  staff: 0,
  axe: 0,
  dagger: 0,
  thorns: 0
};
/** Equipado por espaço ('-' = desequipado de propósito). */
export const EQ: Partial<Record<EquipSlot, string>> = {};
/** Evolução (0..5) por item. */
export const EV: Record<string, number> = {};
/** Id equipado no espaço `k`, se ainda possuído. */
export const eq = (k: EquipSlot): string | null => EQ[k] && own[EQ[k]!] ? EQ[k]! : null;
/** Barra rápida (10 posições). */
export const HB: (string | null)[] = [null, null, null, null, null, null, null, null, null, null];
export const HBN = () => own.belt ? 10 : 8;
export let HBX;
/** Espaço de equipamento ao qual o item pertence. */
export const slotOf = (id: string): [EquipSlot, string, string[]] | undefined => EQUIP_SLOTS.find(x => x[2].includes(id));
export const autoEq = () => {
  for (const [k,, L3] of EQUIP_SLOTS) if (!eq(k) && EQ[k] !== '-') {
    const o = L3.filter(i => own[i]);
    if (o.length) EQ[k] = o[o.length - 1];
  }
};
export const eqOnGet = id => {
  const x = slotOf(id);
  if (x) EQ[x[0]] = id;
};
export const cnt = id => own[id] | 0;
export const has = m => Object.entries(m).every(([k, v]) => cnt(k) >= v);
export const mt = m => Object.entries(m).map(([k, v]) => MATERIAL_SHORT_NAMES[k] + ' ' + cnt(k) + '/' + v).join(' · ');
/* bolsa: 32 espaços · cada item diferente ocupa 1 · pilhas ocupam 1 · equipados e relíquias não ocupam */
export const isEqd = (id: string): boolean => EQUIP_SLOTS.some(([k]) => eq(k) == id);
export const BAGN = 32;
export const PEND = {};
export const isRel = id => RARE.some(i => i.id == id);
export const bagItems = () => INV.filter(i => own[i.id] > 0 && !RARE.includes(i) && !isEqd(i.id));
/* eqA: o item recebido é equipado na hora (compra e retirada do baú usam eqOnGet) e o equipado anterior vai para a bolsa */
export function bagFits(add, rem, eqA) {
  const o = Object.assign({}, own),
    E = Object.assign({}, EQ);
  for (const k in rem || {}) {
    o[k] = (o[k] | 0) - rem[k];
    if (o[k] <= 0) delete o[k];
  }
  for (const k in add || {}) {
    o[k] = (o[k] | 0) + add[k];
    const s = eqA && slotOf(k);
    if (s) E[s[0]] = k;
  }
  const ie = id => EQUIP_SLOTS.some(([k]) => E[k] === id),
    n = INV.filter(i => o[i.id] > 0 && !RARE.includes(i) && !ie(i.id)).length;
  return n <= Math.max(BAGN, bagItems().length);
}
/* recompensas que não podem se perder: se não couber, ficam em "aguardando espaço" (visível na bolsa e salvo) */
/* recompensas que não podem se perder: se não couber, ficam em "aguardando espaço" (visível na bolsa e salvo) */
export function give(id, q) {
  q = q || 1;
  if (isRel(id) || bagFits({
    [id]: q
  })) {
    own[id] = cnt(id) + q;
    return 1;
  }
  PEND[id] = (PEND[id] | 0) + q;
  bus.emit('ui:toast', {
    text: 'Inventário cheio! ' + INV.find(i => i.id == id).n + ' aguardando espaço',
    color: '#ffb040'
  });
  return 0;
}
export function pullPend() {
  let n = 0;
  for (const id of Object.keys(PEND)) {
    if (!(PEND[id] > 0)) {
      delete PEND[id];
      continue;
    }
    if (bagFits({
      [id]: PEND[id]
    })) {
      own[id] = cnt(id) + PEND[id];
      delete PEND[id];
      n++;
    }
  }
  return n;
}
export const bagFull = () => {
  bus.emit('ui:toast', {
    text: 'Inventário cheio! (' + bagItems().length + '/' + BAGN + ')',
    color: '#ffb040'
  });
};
export let NEWI;
export function trackNew() {
  const c = Object.keys(own).filter(k => own[k] > 0 && !RARE.some(i => i.id == k));
  if (store.ownedSnapshot) for (const k of c) if (!store.ownedSnapshot.has(k)) NEWI.add(k);
  store.ownedSnapshot = new Set(c);
  for (const k of [...NEWI]) if (!(own[k] > 0)) NEWI.delete(k);
}
export function useItem() {
  const o = (store.poisonTime > 0 ? ['herb'] : []).concat(['hp', 'bread', 'apple', 'herb', 'hp2']).find(i => own[i] > 0);
  if (!o) {
    bus.emit('ui:toast', {
      text: 'Nada para curar'
    });
    return;
  }
  useById(o);
}
export let lantOn = 1;
/* itens usáveis */
const heal = v => {
  if (store.hp >= store.maxHp) {
    bus.emit('ui:toast', {
      text: 'Vida cheia',
      color: '#f4c542'
    });
    return false;
  }
  store.hp = Math.min(store.maxHp, store.hp + v);
  bus.emit('fx:floatText', {
    x: store.playerX,
    z: store.playerZ,
    text: '+' + v,
    color: '#7dff7d'
  });
};
const pct = (f, m0) => Math.max(m0, Math.round(store.maxHp * f));
export const USE = {
  hp2: () => heal(pct(.6, 15)),
  tonic: () => {
    store.furyTime = 30;
    bus.emit('ui:toast', {
      text: 'Fúria! +50% de dano por 30s',
      color: '#f4c542'
    });
  },
  hp: () => heal(pct(.3, 6)),
  bread: () => heal(pct(.15, 3)),
  apple: () => heal(pct(.1, 2)),
  herb: () => {
    if (store.poisonTime > 0) {
      store.poisonTime = 0;
      store.hp = Math.min(store.maxHp, store.hp + pct(.1, 2));
      bus.emit('ui:toast', {
        text: 'Veneno curado!',
        color: '#9ae05a'
      });
      return;
    }
    return heal(pct(.1, 2));
  },
  speed: () => {
    store.speedBoostTime = 8;
    bus.emit('ui:toast', {
      text: 'Vigor! Você está mais rápido',
      color: '#f4c542'
    });
  },
  bomb: () => {
    store.bombFlash = .35;
    bus.emit('fx:floatText', {
      x: store.playerX,
      z: store.playerZ,
      text: 'BOOM!',
      color: '#ffa040'
    });
    for (const m of MON.slice()) if (Math.hypot(m.x - store.playerX, m.z - store.playerZ) < 3.5) {
      const d = Math.hypot(m.x - store.playerX, m.z - store.playerZ) || 1;
      const bd = Math.round(8 + dmgNow() * 1.5);
      m.hp -= bd;
      m.fl = .2;
      m.kx = (m.x - store.playerX) / d * 9;
      m.kz = (m.z - store.playerZ) / d * 9;
      bus.emit('fx:floatText', {
        x: m.x,
        z: m.z,
        text: '-' + bd,
        color: '#ffa040'
      });
      if (m.hp <= 0) kill(m);
    }
  },
  scroll: () => {
    if (inD) exitD();
    clearPJ();
    [store.playerX, store.playerZ] = baseSpot();
    store.camX = store.playerX;
    store.camZ = store.playerZ;
    stop();
    bus.emit('world:playerTeleported', {});
    mercTp();
    bus.emit('ui:toast', {
      text: store.baseHouseKey ? 'Você voltou para casa' : 'Você retornou à praça',
      color: '#f4c542'
    });
  },
  barrier: () => {
    store.barrierShield = Math.max(store.barrierShield, Math.round(store.maxHp * .3));
    store.barrierTime = 15;
    bus.emit('fx:burst', {
      x: store.playerX,
      y: 1,
      z: store.playerZ,
      count: 20,
      color: '#7cc4ff',
      speed: 2.4,
      up: 2.6,
      life: .7
    });
    bus.emit('ui:toast', {
      text: 'Barreira espiritual: +' + store.barrierShield + ' de escudo por 15s',
      color: '#7cc4ff'
    });
  },
  antid: () => {
    store.poisonTime = 0;
    store.poisonImmuneTime = 45;
    bus.emit('fx:burst', {
      x: store.playerX,
      y: 1,
      z: store.playerZ,
      count: 14,
      color: '#9af05a',
      speed: 2,
      up: 2.4,
      life: .6
    });
    bus.emit('ui:toast', {
      text: 'Veneno curado · imune por 45s',
      color: '#9ae05a'
    });
  },
  skscroll: () => {
    if (SUM.length >= 2) {
      bus.emit('ui:toast', {
        text: 'Já há 2 esqueletos invocados'
      });
      return false;
    }
    summonSk();
  },
  smoke: () => {
    let n = 0;
    for (const m of MON) if (!!m.dg === !!inD && Math.hypot(m.x - store.playerX, m.z - store.playerZ) < 4.5) {
      m.bl = 4;
      n++;
    }
    for (let i = 0; i < 5; i++) bus.emit('fx:burst', {
      x: store.playerX + (rnd() - .5) * 5,
      y: .6,
      z: store.playerZ + (rnd() - .5) * 5,
      count: 12,
      color: '#a8a8b4',
      speed: 2.6,
      up: 1.4,
      life: 1.2
    });
    bus.emit('ui:toast', {
      text: n ? 'Fumaça! ' + n + ' inimigo' + (n > 1 ? 's' : '') + ' cego' + (n > 1 ? 's' : '') + ' por 4s' : 'Fumaça! Nenhum inimigo por perto',
      color: '#c8c8d0'
    });
  },
  lantern: () => {
    lantOn ^= 1;
    bus.emit('ui:toast', {
      text: lantOn ? 'Lanterna acesa' : 'Lanterna apagada',
      color: '#f4c542'
    });
  }
};
export function useById(id) {
  if (store.openPanel || !own[id]) return;
  const f = USE[id];
  if (!f) {
    const it = INV.find(i => i.id == id);
    bus.emit('ui:toast', {
      text: it.r ? it.n + ' · efeito passivo' : 'Sem uso direto · venda numa loja',
      color: it.r ? RARITY_COLORS[it.r] : '#f4c542'
    });
    return;
  }
  if (f() === false) return;
  bus.emit('audio:sfx', {
    id: {
      hp: 'heal',
      hp2: 'heal',
      bread: 'heal',
      apple: 'heal',
      herb: 'heal',
      antid: 'heal',
      tonic: 'buff',
      speed: 'buff',
      bomb: 'boom',
      scroll: 'warp',
      hstone: 'warp',
      barrier: 'shield',
      skscroll: 'summon',
      smoke: 'smoke',
      lantern: 'ui'
    }[id] || 'ui'
  });
  if (INV.find(i => i.id == id).s) own[id]--;
  bus.emit('ui:refresh', {});
}
export function unEq(k) {
  const id = eq(k);
  if (!id) return;
  if (bagItems().length >= BAGN) {
    bus.emit('ui:toast', {
      text: 'Inventário cheio! Sem espaço para guardar ' + INV.find(i => i.id == id).n,
      color: '#ffb040'
    });
    return;
  }
  EQ[k] = '-';
  store.maxHp = calcM();
  store.hp = Math.min(store.hp, store.maxHp);
  bus.emit('player:appearanceChanged', {});
  bus.emit('ui:toast', {
    text: INV.find(i => i.id == id).n + ' guardado na bolsa',
    color: '#c8b8a0'
  });
  bus.emit('ui:refresh', {});
  bus.emit('ui:panelRefresh', {
    panel: 'bag'
  });
  save();
}
export function swapEq(k) {
  const o = EQUIP_SLOTS.find(x => x[0] == k)[2].filter(i => own[i]);
  if (o.length < 2) return;
  EQ[k] = o[(o.indexOf(eq(k)) + 1) % o.length];
  store.maxHp = calcM();
  store.hp = Math.min(store.hp, store.maxHp);
  bus.emit('player:appearanceChanged', {});
  bus.emit('ui:refresh', {});
  bus.emit('ui:panelRefresh', {
    panel: 'character'
  });
  save();
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  SEEN = new Set();
  HBX = new Set();
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  NEWI = new Set();
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  USE.hstone = () => {
    if (!store.baseHouseKey) {
      bus.emit('ui:toast', {
        text: 'Defina uma casa como base primeiro'
      });
      return false;
    }
    if (inD && !(store.dungeon && store.dungeon.ho)) {
      bus.emit('ui:toast', {
        text: 'Não funciona dentro de masmorras'
      });
      return false;
    }
    if (store.homeStoneCooldown > 0) {
      bus.emit('ui:toast', {
        text: 'Pedra do Lar recarregando: ' + Math.ceil(store.homeStoneCooldown) + 's'
      });
      return false;
    }
    store.homeStoneCooldown = own.hglass ? 45 : 90;
    travelTo(HST[store.baseHouseKey], 0);
  };
}
