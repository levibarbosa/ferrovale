import type { DerivedStats } from '../../contracts/entities.types';
import type { DefenseStats, WeaponStats } from '../../contracts/items.types';
import { store } from '../../core/GameStore';
import { EQ, EV, eq, isEqd, own, slotOf, st, up } from '../inventory/InventorySystem';
import { EQUIP_STATS, INV } from '../inventory/ItemCatalog';

/**
 * Fórmulas de combate e progressão.
 *
 * As funções `*Formula` / `xpForLevel` são PURAS (recebem tudo por parâmetro) — use-as em testes,
 * balanceamento e ferramentas. As funções curtas (`dmgNow`, `calcM`, `spd`...) aplicam as mesmas
 * fórmulas ao estado atual do jogador e são as usadas pelo jogo. Os números exibidos na interface
 * vêm daqui: a fonte é única.
 */

export const MAXL = 300;

// ——— fórmulas puras ———

/** XP necessário para passar do nível `level` ao seguinte. */
export const xpForLevel = (level: number): number => Math.round(24 * level ** 1.75 + 10 * level);

/** Vida máxima: base + nível + vitalidade + equipamento, e +10% (mín. 10) com o Coração de Golem. */
export function maxHpFormula(p: { level: number; vit: number; equipHp: number; golemHeart: boolean }): number {
  const b = 10 + (p.level - 1) * 2 + p.vit * 3 + p.equipHp;
  return b + (p.golemHeart ? Math.max(10, Math.round(b * 0.1)) : 0);
}

/** Dano por golpe: base 2 + arma + nível + força (+3 Lâmina Rúnica), ×1.5 com fúria. */
export function damageFormula(p: { level: number; str: number; weaponDmg: number; runeBlade: boolean; fury: boolean }): number {
  return Math.round((2 + p.weaponDmg + Math.floor((p.level - 1) * 0.7) + p.str + (p.runeBlade ? 3 : 0)) * (p.fury ? 1.5 : 1));
}

/** Velocidade de movimento (unidades/s). */
export function speedFormula(p: { amulet: boolean; amuletEv: number; wingedBoots: boolean; agi: number }): number {
  const eqSpd = p.amulet ? 1.12 + p.amuletEv * 0.03 : 1;
  return 5 * eqSpd * (p.wingedBoots ? 1.15 : 1) * (1 + p.agi * 0.04);
}

/** Dano recebido após bloqueio (mínimo 1). */
export const mitigatedDamage = (raw: number, block: number): number => Math.max(1, raw - block);

/** Chance de crítico: 5% (20% com a Lâmina Rúnica); crítico causa dano dobrado. */
export const critChance = (runeBlade: boolean): number => (runeBlade ? 0.2 : 0.05);

// ——— aplicadas ao estado atual ———

/** Níveis extras dos inimigos conforme o poder do jogador. */
export const lvB = (): number => Math.floor((store.level - 1) / 3);

const weaponStats = (id: string | null): WeaponStats | undefined => (id ? (EQUIP_STATS[id] as WeaponStats) : undefined);
const defenseStats = (id: string): DefenseStats => EQUIP_STATS[id] as DefenseStats;

/** Atributos da arma equipada (desarmado: dano 0, 2 golpes/s). */
export const WPN = (): WeaponStats => weaponStats(eq('w')) || { d: 0, cd: 0.5 };

/** Vida dada por um escudo/armadura, incluindo forja (+2/+3) e evolução (+3/+4). */
export const itHp = (id: string): number => {
  const a = slotOf(id)?.[0] == 'a';
  return defenseStats(id).h + (up[id] | 0) * (a ? 3 : 2) + (EV[id] | 0) * (a ? 4 : 3);
};
/** Bloqueio de um escudo/armadura (+1 a partir da Ev 4). */
export const itBlk = (id: string): number => defenseStats(id).b + ((EV[id] | 0) >= 4 ? 1 : 0);
/** Dano de uma arma com forja e evolução (+2 cada nível). */
export const itDmg = (id: string): number => (weaponStats(id) as WeaponStats).d + (up[id] | 0) * 2 + (EV[id] | 0) * 2;

const sum = (ids: (string | null)[], f: (id: string) => number): number => ids.reduce((t, id) => t + (id ? f(id) : 0), 0);
export const eqHp = (): number => sum([eq('s'), eq('a')], itHp);
export const eqDmg = (): number => sum([eq('w')], itDmg);
export const eqBlk = (): number => sum([eq('s'), eq('a')], itBlk);

export const xpNext = (): number => xpForLevel(store.level);
export const calcM = (): number => maxHpFormula({ level: store.level, vit: st.vit, equipHp: eqHp(), golemHeart: !!own.heart });
export const dmgNow = (): number =>
  damageFormula({ level: store.level, str: st.str, weaponDmg: eqDmg(), runeBlade: !!own.rune, fury: store.furyTime > 0 });
export const spd = (): number => speedFormula({ amulet: !!eq('c'), amuletEv: EV.amulet | 0, wingedBoots: !!own.boots, agi: st.agi });

// ——— textos derivados (fonte única com o combate) ———

export const fx1 = (v: number): string => (+v).toFixed(1);
/** Bônus de velocidade do amuleto em % (com evolução). */
export const aSpd = (id: string): number => Math.round((0.12 + (EV[id] | 0) * 0.03) * 100);
/** "Dano +4 · 2.0 golpes/s" ou "Vida +3 · Bloqueio 1". */
export const baseTxt = (id: string): string => {
  const B = EQUIP_STATS[id] as WeaponStats & DefenseStats;
  return B.d !== undefined ? 'Dano +' + B.d + ' · ' + fx1(1 / B.cd) + ' golpes/s' : 'Vida +' + B.h + ' · Bloqueio ' + B.b;
};

// ——— comparação de equipamento ———

type StatKey = keyof DerivedStats;

/** Atributos comparados ao trocar equipamento: [chave, rótulo, casas decimais]. */
export const CMPK: [StatKey, string, number][] = [
  ['dmg', 'Dano total', 0],
  ['dps', 'Dano/s médio', 1],
  ['hp', 'Vida máx.', 0],
  ['blk', 'Bloqueio', 0],
  ['spd', 'Velocidade', 1],
];

/** Totais atuais. Dano/s inclui o crítico esperado e, na adaga, o sangramento esperado
 *  (15% por golpe, 25% do dano a cada 0.5s por 3s). */
const totNow = (): DerivedStats => {
  const d = dmgNow(),
    B = WPN();
  let v = (d * (1 + critChance(!!own.rune))) / B.cd;
  if (eq('w') == 'dagger') v += ((1 - Math.exp(-0.45 / B.cd)) * Math.max(1, Math.round(d * 0.25))) / 0.5;
  return { dmg: d, dps: +v.toFixed(1), hp: calcM(), blk: eqBlk(), spd: spd() };
};

/** Simula a troca sem efetivá-la: altera EQ/own só durante o cálculo e restaura em seguida. */
function totWith(id: string): DerivedStats {
  const s = slotOf(id);
  if (!s) return totNow();
  const k = s[0],
    hE = Object.prototype.hasOwnProperty.call(EQ, k),
    oE = EQ[k],
    hO = Object.prototype.hasOwnProperty.call(own, id),
    oO = own[id];
  EQ[k] = id;
  if (!(own[id] > 0)) own[id] = 1;
  try {
    return totNow();
  } finally {
    if (hE) EQ[k] = oE;
    else delete EQ[k];
    if (hO) own[id] = oO;
    else delete own[id];
  }
}

export interface StatDiff {
  k: StatKey;
  n: string;
  a: number;
  b: number;
  d: number;
  dc: number;
}

/** Linhas "antes → depois" de cada atributo se `id` for equipado. */
export function cmpR(id: string): StatDiff[] {
  const a = totNow(),
    b = totWith(id);
  return CMPK.map(([k, n, dc]) => ({ k, n, a: a[k], b: b[k], d: Math.round((b[k] - a[k]) * 10) / 10, dc }));
}

/**
 * Veredito de troca: 1 melhor · -1 pior · 0 troca (ganha e perde) · null indiferente/não se aplica.
 * Arma = dano e dano/s · escudo/armadura = vida e bloqueio · acessório = velocidade.
 */
export function gVerd(id: string): -1 | 0 | 1 | null {
  const s = slotOf(id);
  if (!s || isEqd(id) || (!own[id] && !INV.find((i: { id: string }) => i.id == id))) return null;
  const R = cmpR(id),
    g = (k: StatKey) => R.find((r) => r.k == k)!.d,
    ks: StatKey[] = s[0] == 'w' ? ['dmg', 'dps'] : s[0] == 'c' ? ['spd'] : ['hp', 'blk'],
    u = ks.some((k) => g(k) > 0),
    d = ks.some((k) => g(k) < 0);
  if (s[0] == 'w' && !!(EQUIP_STATS[id] as WeaponStats).rng !== !!WPN().rng) return 0;
  return u && !d ? 1 : d && !u ? -1 : u && d ? 0 : null;
}
