// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from './GameStore';
import { dress } from '../presentation/EntityRenderer';
import { mkRefresh } from '../presentation/world/Buildings';
import { MER } from '../simulation/ai/AllySystem';
import { calcM } from '../simulation/combat/DamageCalculator';
import { EQ, EV, HB, HBX, KT, PEND, SEEN, autoEq, own, st, up } from '../simulation/inventory/InventorySystem';
import { INV } from '../simulation/inventory/ItemCatalog';
import { SEED0 } from '../simulation/world/ChunkGenerator';
import { CLRC, HOUSES, HST } from '../simulation/world/Housing';
import { USED } from '../simulation/world/WorldEvents';
import { hud } from '../ui/hud/HudController';

export let CFG;
export const cfgSave = () => {
  try {
    localStorage.setItem('ferrovale_cfg', JSON.stringify(CFG));
  } catch (e) {}
};
export let SVD = null;
export const SVK = 'ferrovale_save_v1';
export function save() {
  try {
    localStorage.setItem(SVK, JSON.stringify({
      gold: store.gold,
      own,
      lvl: store.level,
      xp: store.xp,
      pts: store.attrPoints,
      st,
      up,
      clr: store.dungeonsCleared,
      kills: store.kills,
      elk: store.eliteKills,
      kt: KT,
      seen: [...SEEN],
      hp: store.hp,
      seed: SEED0,
      used: [...USED],
      eq: EQ,
      ev: EV,
      hb: HB,
      hst: HST,
      base: store.baseHouseKey,
      pt: store.playTime,
      ck: store.clock,
      cc: (() => {
        for (const k in CLRC) if (store.playTime - CLRC[k] > 400) delete CLRC[k];
        return CLRC;
      })(),
      mer: MER.map(c => ({
        ci: c.ci,
        n: c.n,
        w: c.w,
        a: c.a
      })),
      hbx: [...HBX],
      pd: PEND
    }));
  } catch (e) {}
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  CFG = {
    q: matchMedia('(pointer:coarse)').matches ? 1 : 2,
    mv: .5,
    sv: .7,
    mm: 0,
    sm: 0,
    mmz: 1,
    uiz: 1,
    joy: matchMedia('(pointer:coarse)').matches ? 1 : 0
  };
  try {
    const c = JSON.parse(localStorage.getItem('ferrovale_cfg') || 'null');
    if (c) for (const k in CFG) if (typeof c[k] == 'number') CFG[k] = c[k];
  } catch (e) {}
  CFG.q = Math.max(0, Math.min(2, CFG.q | 0));
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  try {
    SVD = JSON.parse(localStorage.getItem('ferrovale_save_v1') || 'null');
  } catch (e) {}
  /* a seed salva já é o SEED0 final: usar como está (antes somava +1 a cada carregamento e o mundo mudava) */
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  try {
    const d = JSON.parse(localStorage.getItem(SVK) || 'null');
    if (d) {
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
      HOUSES.forEach(mkRefresh);
      (d.hbx || []).forEach(x => HBX.add(x));
      if (Array.isArray(d.hb)) d.hb.slice(0, 10).forEach((x, i) => HB[i] = x || null);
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
      dress();
      hud();
    }
  } catch (e) {}
  /* dungeons */
}
