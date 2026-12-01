// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { rnd } from '../../core/Random';
import { save } from '../../core/SaveManager';
import { SL } from '../../data/items/armor.data';
import { MN } from '../../data/items/materials.data';
import { RCOL } from '../../data/items/rarity.data';
import { updChunks } from '../../presentation/ChunkRenderer';
import { dress } from '../../presentation/EntityRenderer';
import { AU } from '../../presentation/audio/SynthAudioEngine';
import { FT, burst } from '../../presentation/feedback/ParticlePool';
import { SUM, mercTp, summonSk } from '../ai/AllySystem';
import { MON } from '../ai/BehaviorRunner';
import { clearPJ, kill } from '../combat/CombatSystem';
import { calcM, dmgNow } from '../combat/DamageCalculator';
import { INV, RARE } from './ItemCatalog';
import { stop } from '../physics/MovementSystem';
import { exitD, inD } from '../world/Dungeon';
import { HST, baseSpot, travelTo } from '../world/Housing';
import { hud, toast } from '../../ui/hud/HudController';
import { bagDraw } from '../../ui/inventory/BackpackGrid';
import { chrDraw } from '../../ui/panels/CharacterPanel';

/* jogador */
export const own = {};
export const KT = {};
export let SEEN;
export const st = {
  vit: 0,
  str: 0,
  agi: 0
};
export const up = {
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
export const EQ = {};
export const EV = {};
export const eq = k => EQ[k] && own[EQ[k]] ? EQ[k] : null;
export const HB = [null, null, null, null, null, null, null, null, null, null];
export const HBN = () => own.belt ? 10 : 8;
export let HBX;
export const slotOf = id => SL.find(x => x[2].includes(id));
export const autoEq = () => {
  for (const [k,, L3] of SL) if (!eq(k) && EQ[k] !== '-') {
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
export const mt = m => Object.entries(m).map(([k, v]) => MN[k] + ' ' + cnt(k) + '/' + v).join(' · ');
/* bolsa: 32 espaços · cada item diferente ocupa 1 · pilhas ocupam 1 · equipados e relíquias não ocupam */
export const isEqd = id => SL.some(([k]) => eq(k) == id);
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
  const ie = id => SL.some(([k]) => E[k] === id),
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
  toast('Inventário cheio! ' + INV.find(i => i.id == id).n + ' aguardando espaço', '#ffb040');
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
  toast('Inventário cheio! (' + bagItems().length + '/' + BAGN + ')', '#ffb040');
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
    toast('Nada para curar');
    return;
  }
  useById(o);
}
export let lantOn = 1;
/* itens usáveis */
const heal = v => {
  if (store.hp >= store.maxHp) {
    toast('Vida cheia', '#f4c542');
    return false;
  }
  store.hp = Math.min(store.maxHp, store.hp + v);
  FT(store.playerX, store.playerZ, '+' + v, '#7dff7d');
};
const pct = (f, m0) => Math.max(m0, Math.round(store.maxHp * f));
export const USE = {
  hp2: () => heal(pct(.6, 15)),
  tonic: () => {
    store.furyTime = 30;
    toast('Fúria! +50% de dano por 30s', '#f4c542');
  },
  hp: () => heal(pct(.3, 6)),
  bread: () => heal(pct(.15, 3)),
  apple: () => heal(pct(.1, 2)),
  herb: () => {
    if (store.poisonTime > 0) {
      store.poisonTime = 0;
      store.hp = Math.min(store.maxHp, store.hp + pct(.1, 2));
      toast('Veneno curado!', '#9ae05a');
      return;
    }
    return heal(pct(.1, 2));
  },
  speed: () => {
    store.speedBoostTime = 8;
    toast('Vigor! Você está mais rápido', '#f4c542');
  },
  bomb: () => {
    store.bombFlash = .35;
    FT(store.playerX, store.playerZ, 'BOOM!', '#ffa040');
    for (const m of MON.slice()) if (Math.hypot(m.x - store.playerX, m.z - store.playerZ) < 3.5) {
      const d = Math.hypot(m.x - store.playerX, m.z - store.playerZ) || 1;
      const bd = Math.round(8 + dmgNow() * 1.5);
      m.hp -= bd;
      m.fl = .2;
      m.kx = (m.x - store.playerX) / d * 9;
      m.kz = (m.z - store.playerZ) / d * 9;
      FT(m.x, m.z, '-' + bd, '#ffa040');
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
    updChunks(1);
    mercTp();
    toast(store.baseHouseKey ? 'Você voltou para casa' : 'Você retornou à praça', '#f4c542');
  },
  barrier: () => {
    store.barrierShield = Math.max(store.barrierShield, Math.round(store.maxHp * .3));
    store.barrierTime = 15;
    burst(store.playerX, 1, store.playerZ, 20, '#7cc4ff', 2.4, 2.6, .7);
    toast('Barreira espiritual: +' + store.barrierShield + ' de escudo por 15s', '#7cc4ff');
  },
  antid: () => {
    store.poisonTime = 0;
    store.poisonImmuneTime = 45;
    burst(store.playerX, 1, store.playerZ, 14, '#9af05a', 2, 2.4, .6);
    toast('Veneno curado · imune por 45s', '#9ae05a');
  },
  skscroll: () => {
    if (SUM.length >= 2) {
      toast('Já há 2 esqueletos invocados');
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
    for (let i = 0; i < 5; i++) burst(store.playerX + (rnd() - .5) * 5, .6, store.playerZ + (rnd() - .5) * 5, 12, '#a8a8b4', 2.6, 1.4, 1.2);
    toast(n ? 'Fumaça! ' + n + ' inimigo' + (n > 1 ? 's' : '') + ' cego' + (n > 1 ? 's' : '') + ' por 4s' : 'Fumaça! Nenhum inimigo por perto', '#c8c8d0');
  },
  lantern: () => {
    lantOn ^= 1;
    toast(lantOn ? 'Lanterna acesa' : 'Lanterna apagada', '#f4c542');
  }
};
export function useById(id) {
  if (store.openPanel || !own[id]) return;
  const f = USE[id];
  if (!f) {
    const it = INV.find(i => i.id == id);
    toast(it.r ? it.n + ' · efeito passivo' : 'Sem uso direto · venda numa loja', it.r ? RCOL[it.r] : '#f4c542');
    return;
  }
  if (f() === false) return;
  AU.sfx({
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
  }[id] || 'ui');
  if (INV.find(i => i.id == id).s) own[id]--;
  hud();
}
export function unEq(k) {
  const id = eq(k);
  if (!id) return;
  if (bagItems().length >= BAGN) {
    toast('Inventário cheio! Sem espaço para guardar ' + INV.find(i => i.id == id).n, '#ffb040');
    return;
  }
  EQ[k] = '-';
  store.maxHp = calcM();
  store.hp = Math.min(store.hp, store.maxHp);
  dress();
  toast(INV.find(i => i.id == id).n + ' guardado na bolsa', '#c8b8a0');
  hud();
  bagDraw();
  save();
}
export function swapEq(k) {
  const o = SL.find(x => x[0] == k)[2].filter(i => own[i]);
  if (o.length < 2) return;
  EQ[k] = o[(o.indexOf(eq(k)) + 1) % o.length];
  store.maxHp = calcM();
  store.hp = Math.min(store.hp, store.maxHp);
  dress();
  hud();
  chrDraw();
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
      toast('Defina uma casa como base primeiro');
      return false;
    }
    if (inD && !(store.dungeon && store.dungeon.ho)) {
      toast('Não funciona dentro de masmorras');
      return false;
    }
    if (store.homeStoneCooldown > 0) {
      toast('Pedra do Lar recarregando: ' + Math.ceil(store.homeStoneCooldown) + 's');
      return false;
    }
    store.homeStoneCooldown = own.hglass ? 45 : 90;
    travelTo(HST[store.baseHouseKey], 0);
  };
}
