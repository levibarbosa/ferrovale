// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { EQ, EV, eq, isEqd, own, slotOf, st, up } from '../inventory/InventorySystem';
import { EQUIP_STATS, INV } from '../inventory/ItemCatalog';

export const lvB = () => Math.floor((store.level - 1) / 3);
export const WPN = () => EQUIP_STATS[eq('w')] || {
  d: 0,
  cd: .5
};
export const itHp = id => {
  const B = EQUIP_STATS[id],
    a = slotOf(id)[0] == 'a';
  return B.h + (up[id] | 0) * (a ? 3 : 2) + (EV[id] | 0) * (a ? 4 : 3);
};
export const itBlk = id => EQUIP_STATS[id].b + ((EV[id] | 0) >= 4 ? 1 : 0);
export const itDmg = id => EQUIP_STATS[id].d + (up[id] | 0) * 2 + (EV[id] | 0) * 2;
export const eqHp = () => (eq('s') ? itHp(eq('s')) : 0) + (eq('a') ? itHp(eq('a')) : 0);
export const eqDmg = () => eq('w') ? itDmg(eq('w')) : 0;
export const eqBlk = () => (eq('s') ? itBlk(eq('s')) : 0) + (eq('a') ? itBlk(eq('a')) : 0);
const eqSpd = () => eq('c') ? 1.12 + (EV.amulet | 0) * .03 : 1;
/* fonte única: textos de equipamento derivados de EQUIP_STATS (os mesmos números usados no combate e na defesa) */
export const fx1 = v => (+v).toFixed(1);
export const aSpd = id => Math.round((.12 + (EV[id] | 0) * .03) * 100);
export const baseTxt = id => {
  const B = EQUIP_STATS[id];
  return B.d !== undefined ? 'Dano +' + B.d + ' · ' + fx1(1 / B.cd) + ' golpes/s' : 'Vida +' + B.h + ' · Bloqueio ' + B.b;
};
/* dano/s médio: inclui o crítico esperado e, na adaga, o sangramento esperado (15% por golpe, 25% do dano a cada 0.5s por 3s) */
const totNow = () => {
  const d = dmgNow(),
    B = WPN();
  let v = d * (1 + (own.rune ? .2 : .05)) / B.cd;
  if (eq('w') == 'dagger') v += (1 - Math.exp(-.45 / B.cd)) * Math.max(1, Math.round(d * .25)) / .5;
  return {
    dmg: d,
    dps: +v.toFixed(1),
    hp: calcM(),
    blk: eqBlk(),
    spd: spd()
  };
};
/* simula a troca sem efetivá-la: altera EQ/own só durante o cálculo e restaura em seguida */
function totWith(id) {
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
    if (hE) EQ[k] = oE;else delete EQ[k];
    if (hO) own[id] = oO;else delete own[id];
  }
}
export function cmpR(id) {
  const a = totNow(),
    b = totWith(id);
  return CMPK.map(([k, n, dc]) => ({
    k,
    n,
    a: a[k],
    b: b[k],
    d: Math.round((b[k] - a[k]) * 10) / 10,
    dc
  }));
}
/* veredito: arma = dano por segundo · escudo/armadura = vida e bloqueio · acessório = velocidade */
export function gVerd(id) {
  const s = slotOf(id);
  if (!s || isEqd(id) || !own[id] && !INV.find(i => i.id == id)) return null;
  const R = cmpR(id),
    g = k => R.find(r => r.k == k).d,
    ks = s[0] == 'w' ? ['dmg', 'dps'] : s[0] == 'c' ? ['spd'] : ['hp', 'blk'],
    u = ks.some(k => g(k) > 0),
    d = ks.some(k => g(k) < 0);
  if (s[0] == 'w' && !!EQUIP_STATS[id].rng !== !!WPN().rng) return 0;
  return u && !d ? 1 : d && !u ? -1 : u && d ? 0 : null;
}
export const MAXL = 300;
export const xpNext = () => Math.round(24 * store.level ** 1.75 + 10 * store.level);
export const calcM = () => {
  const b = 10 + (store.level - 1) * 2 + st.vit * 3 + eqHp();
  return b + (own.heart ? Math.max(10, Math.round(b * .1)) : 0);
};
export const dmgNow = () => Math.round((2 + eqDmg() + Math.floor((store.level - 1) * .7) + st.str + (own.rune ? 3 : 0)) * (store.furyTime > 0 ? 1.5 : 1));
export const spd = () => 5 * eqSpd() * (own.boots ? 1.15 : 1) * (1 + st.agi * .04);

/** Atributos comparados ao trocar equipamento: [chave, rótulo, casas decimais]. */
export const CMPK = [['dmg', 'Dano total', 0], ['dps', 'Dano/s médio', 1], ['hp', 'Vida máx.', 0], ['blk', 'Bloqueio', 0], ['spd', 'Velocidade', 1]];
