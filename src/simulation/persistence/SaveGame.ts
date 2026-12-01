// @ts-nocheck — usa estruturas legadas ainda não tipadas (own, HST, MER...).
import { bus } from '../../core/EventBus';
import { store } from '../../core/GameStore';
import { SaveEnvelope, readSave, registerSaveProvider } from '../../core/SaveManager';
import { MER } from '../ai/AllySystem';
import { calcM } from '../combat/DamageCalculator';
import { EQ, EV, HB, HBX, KT, PEND, SEEN, autoEq, own, st, up } from '../inventory/InventorySystem';
import { INV } from '../inventory/ItemCatalog';
import { SEED0 } from '../world/ChunkGenerator';
import { CLRC, HST } from '../world/Housing';
import { USED } from '../world/WorldEvents';

/**
 * Formato do save do Ferrovale (chaves curtas mantidas por compatibilidade com saves antigos).
 * Toda mudança de formato exige nova versão + migração em core/SaveManager.ts.
 */
export interface FerrovaleSave extends SaveEnvelope {
  gold: number; own: Record<string, number>; lvl: number; xp: number; pts: number;
  st: { vit: number; str: number; agi: number }; up: Record<string, number>;
  clr: number; kills: number; elk: number; kt: Record<string, number>; seen: number[];
  hp: number; seed: number; used: number[]; eq: Record<string, string>; ev: Record<string, number>;
  hb: (string | null)[]; hst: Record<string, unknown>; base: string | null; pt: number; ck: number;
  cc: Record<string, number>; mer: { ci: number; n: string; w: number; a: number }[]; hbx: string[];
  pd: Record<string, number>;
}

/**
 * Save lido no início do boot, antes de o mundo existir: fornece a seed e os santuários usados,
 * que precisam ser conhecidos já na geração dos primeiros chunks.
 */
export let earlySave: FerrovaleSave | null = null;

export function readEarlySave(): void {
  earlySave = readSave<FerrovaleSave>();
}

function snapshot(): FerrovaleSave {
  for (const k in CLRC) if (store.playTime - CLRC[k] > 400) delete CLRC[k];
  return {
    gold: store.gold, own, lvl: store.level, xp: store.xp, pts: store.attrPoints, st, up,
    clr: store.dungeonsCleared, kills: store.kills, elk: store.eliteKills, kt: KT, seen: [...SEEN],
    hp: store.hp, seed: SEED0, used: [...USED], eq: EQ, ev: EV, hb: HB, hst: HST, base: store.baseHouseKey,
    pt: store.playTime, ck: store.clock, cc: CLRC,
    mer: MER.map(c => ({ ci: c.ci, n: c.n, w: c.w, a: c.a })), hbx: [...HBX], pd: PEND,
  };
}

function restore(d: FerrovaleSave): void {
  store.gold = d.gold;
  Object.assign(own, d.own);
  store.level = d.lvl;
  store.xp = d.xp;
  store.attrPoints = d.pts;
  Object.assign(st, d.st);
  Object.assign(up, d.up);
  Object.assign(EQ, d.eq || {});
  Object.assign(EV, d.ev || {});
  store.savedMercs = d.mer || [];
  Object.assign(HST, d.hst || {});
  store.baseHouseKey = d.base && HST[d.base] ? d.base : null;
  store.playTime = d.pt || 0;
  if (d.ck) store.clock = d.ck;
  Object.assign(CLRC, d.cc || {});
  bus.emit('world:housesChanged', {});
  (d.hbx || []).forEach(x => HBX.add(x));
  if (Array.isArray(d.hb)) d.hb.slice(0, 10).forEach((x, i) => (HB[i] = x || null));
  autoEq();
  for (const k in d.pd || {}) if (d.pd[k] > 0 && (k == 'hstone' || INV.some(i => i.id == k))) PEND[k] = d.pd[k] | 0;
  store.dungeonsCleared = d.clr | 0;
  store.kills = d.kills | 0;
  store.eliteKills = d.elk | 0;
  Object.assign(KT, d.kt || {});
  (d.seen || []).forEach(x => SEEN.add(x));
  store.ownedSnapshot = null;
  store.maxHp = calcM();
  store.hp = Math.max(1, Math.min(d.hp || store.maxHp, store.maxHp));
  bus.emit('player:appearanceChanged', {});
  bus.emit('ui:refresh', {});
}

/** Registra este módulo como o provider de save do jogo. */
export function installSaveProvider(): void {
  registerSaveProvider<FerrovaleSave>({ snapshot, restore });
}
