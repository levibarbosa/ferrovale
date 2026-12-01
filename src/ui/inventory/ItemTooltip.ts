// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { save } from '../../core/SaveManager';
import { HOTBAR_ELIGIBLE } from '../../data/items/consumables.data';
import { RARITY_COLORS, RARITY_NAMES } from '../../data/items/rarity.data';
import { dress } from '../../presentation/EntityRenderer';
import { aSpd, calcM, cmpR, fx1, gVerd, itBlk, itDmg, itHp } from '../../simulation/combat/DamageCalculator';
import { EQ, EV, HB, HBN, HBX, PEND, USE, bagFits, bagFull, cnt, eq, eqOnGet, own, slotOf, unEq, up, useById } from '../../simulation/inventory/InventorySystem';
import { EQUIP_PROS, EQUIP_STATS, INV } from '../../simulation/inventory/ItemCatalog';
import { $ } from '../dom';
import { hud, toast } from '../hud/HudController';
import { bagClose, bagDraw } from './BackpackGrid';
import { chrOpen } from '../panels/CharacterPanel';

export const RLB = it => it.r ? [RARITY_NAMES[it.r], RARITY_COLORS[it.r]] : it.q ? ['INCOMUM', '#8ae07a'] : ['COMUM', '#e8dcc0'];
function itStats(it) {
  const id = it.id,
    B = EQUIP_STATS[id],
    L = [];
  if (B) {
    const u = up[id] | 0,
      e = EV[id] | 0;
    if (B.d !== undefined) {
      L.push(['Dano do item', '+' + itDmg(id)], ['Base+forja+ev.', B.d + '+' + u * 2 + '+' + e * 2], ['Golpes/s', fx1(1 / B.cd)]);
      if (B.rng) L.push(['Alcance', 'Longo']);
    } else {
      const a = slotOf(id)[0] == 'a';
      L.push(['Vida do item', '+' + itHp(id)], ['Base+forja+ev.', B.h + '+' + u * (a ? 3 : 2) + '+' + e * (a ? 4 : 3)], ['Bloqueio', itBlk(id) + (e >= 4 ? ' (base ' + B.b + ' +1)' : '')]);
    }
    L.push(['Forja', '+' + u + '/3'], ['Evolução', e + '/5']);
  } else if (id == 'amulet') L.push(['Velocidade', '+' + aSpd(id) + '%'], ['Evolução', (EV.amulet | 0) + '/5']);
  if (it.s) L.push(['Quantidade', own[id] | 0]);
  L.push(['Valor base', it.p + ' G']);
  return L;
}
export function bagDet() {
  const D = $('bdet');
  if (!(store.bagHover && own[store.bagHover]) && store.bagSelected && store.bagSelected[0] == '@') {
    const p = store.bagSelected.slice(1),
      q = PEND[p] | 0,
      pi = q && INV.find(x => x.id == p);
    if (pi) {
      const ok = bagFits({
        [p]: q
      });
      D.innerHTML = `<div class="bdc"><div class="bdi" style="border-color:#e0902a"><img src="${pi.u}" alt=""></div><div><b style="color:#ffb040">${pi.n}</b><small style="color:#ffb040">AGUARDANDO ESPAÇO · ×${q}</small></div></div><div class="bdm"><p>Chegou com a bolsa cheia e está guardado aqui com segurança (também no save). Entra na bolsa sozinho assim que houver um espaço livre.</p><p>${pi.d}</p></div><div class="bda"><button data-a="prc" tabindex="-1" ${ok ? '' : 'disabled'}>RECOLHER</button><button data-a="pdel" class="dg" tabindex="-1">${store.bagDiscardConfirm == store.bagSelected ? 'CONFIRMAR?' : 'DESCARTAR'}</button></div>`;
      return;
    }
    store.bagSelected = null;
  }
  const id = store.bagHover && own[store.bagHover] ? store.bagHover : store.bagSelected,
    it = id && own[id] && INV.find(x => x.id == id);
  if (!it) {
    D.innerHTML = '<div class="bdh">Passe o mouse ou toque num item para ver os detalhes.<br><br>Toque de novo num equipamento vestido para guardá-lo na bolsa.<br><br>Relíquias ficam na ficha do personagem.<br><br>Equipados e relíquias não ocupam espaço. Itens com borda tracejada chegaram com a bolsa cheia e aguardam espaço.</div>';
    return;
  }
  const pv = id !== store.bagSelected,
    [rn, rc] = RLB(it),
    sl = slotOf(id),
    isE = !!sl && eq(sl[0]) == id,
    hb = HB.indexOf(id);
  let a = '';
  if (!pv) {
    if (sl) a += isE ? '<button data-a="uneq" tabindex="-1">DESEQUIPAR</button>' : '<button data-a="eq" tabindex="-1">EQUIPAR</button>';
    if (USE[id]) a += '<button data-a="use" tabindex="-1">USAR</button>';
    if (HOTBAR_ELIGIBLE.includes(id)) a += `<button data-a="pin" tabindex="-1">${hb >= 0 && hb < HBN() ? 'TIRAR DA BARRA' : 'FIXAR NA BARRA'}</button>`;
    if (sl) a += '<button data-a="evo" tabindex="-1">EVOLUIR</button>';
    a += `<button data-a="del" class="dg" tabindex="-1">${store.bagDiscardConfirm == id ? 'CONFIRMAR?' : 'DESCARTAR'}</button>`;
  }
  D.innerHTML = `<div class="bdc"><div class="bdi" style="border-color:${rc}"><img src="${it.u}" alt=""></div><div><b style="color:${rc}">${it.n}</b><small style="color:${rc}">${rn}${sl ? ' · ' + sl[1] : it.s ? ' · CONSUMÍVEL' : ''}${isE ? ' · EQUIPADO' : ''}</small></div></div><div class="bdm"><dl>${itStats(it).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>${sl && !isE ? `<span class="bct">SE EQUIPAR${eq(sl[0]) ? ' · no lugar de ' + INV.find(i => i.id == eq(sl[0])).n : ''}</span><dl class="cmp">${cmpR(id).map(r => `<dt>${r.n}</dt><dd class="${r.d > 0 ? 'gup' : r.d < 0 ? 'gdn' : ''}">${fmtV(r.a, r.dc)} → ${fmtV(r.b, r.dc)}${r.d > 0 ? ' ▲' : r.d < 0 ? ' ▼' : ''}</dd>`).join('')}</dl>` : ''}${EQUIP_PROS[id] ? `<p class="pros">${EQUIP_PROS[id][0].map(t => '<span class="gup">+ ' + t + '</span>').concat(EQUIP_PROS[id][1].map(t => '<span class="gdn">− ' + t + '</span>')).join('<br>')}</p>` : ''}<p>${it.d}</p></div>` + (pv ? '<div class="bdh">Clique para selecionar</div>' : `<div class="bda">${a}</div>`);
}
export const slotTxt = (k, id) => k == 'w' ? 'Item: dano +' + itDmg(id) + ' · ' + fx1(1 / EQUIP_STATS[id].cd) + ' golpes/s' : k == 'c' ? 'Item: velocidade +' + aSpd(id) + '%' : 'Item: vida +' + itHp(id) + ' · bloqueio ' + itBlk(id);
export const evoTxt = id => {
  const s = slotOf(id),
    n = (EV[id] | 0) + 1;
  if (!s) return '';
  return s[0] == 'w' ? '+2 dano' : s[0] == 'c' ? '+3% velocidade' : (s[0] == 'a' ? '+4 vida' : '+3 vida') + (n == 4 ? ' e +1 bloqueio' : '');
};
export const CMPK = [['dmg', 'Dano total', 0], ['dps', 'Dano/s médio', 1], ['hp', 'Vida máx.', 0], ['blk', 'Bloqueio', 0], ['spd', 'Velocidade', 1]];
const fmtV = (v, dc) => dc ? fx1(v) : v;
function cmpL(id) {
  return cmpR(id).map(r => [r.n, fmtV(r.a, r.dc) + ' → ' + fmtV(r.b, r.dc) + (r.d ? ' (' + (r.d > 0 ? '+' : '') + fmtV(r.d, r.dc) + ')' : '')]);
}
export const cmpHTML = id => cmpR(id).filter(r => r.d).map(r => `<span class="${r.d > 0 ? 'gup' : 'gdn'}">${r.n} ${fmtV(r.a, r.dc)}→${fmtV(r.b, r.dc)} ${r.d > 0 ? '▲' : '▼'}</span>`).join(' · ') || 'sem mudança nos atributos';
export const vTag = id => {
  const v = gVerd(id);
  return v === null ? '' : `<span class="tag ${v > 0 ? 'gup' : v < 0 ? 'gdn' : 'geq'}">${v > 0 ? '▲ MELHOR' : v < 0 ? '▼ PIOR' : '◆ TROCA'}</span>`;
};
const cmpTxt = id => cmpL(id).filter(r => r[1].includes('(')).map(r => r[0] + ' ' + r[1]).join(' · ') || 'sem mudança nos atributos';

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  if (window.matchMedia && matchMedia('(hover:hover)').matches) {
    const hov = e => {
      const c = e.target.closest && e.target.closest('[data-b]'),
        v = c ? c.dataset.b : null;
      if (v !== store.bagHover) {
        store.bagHover = v;
        bagDet();
      }
    };
    for (const k of ['bgrid', 'beq']) {
      $(k).addEventListener('mouseover', hov);
      $(k).addEventListener('mouseleave', () => {
        store.bagHover = null;
        bagDet();
      });
    }
  }
  $('bdet').onclick = e => {
    const a = e.target.dataset && e.target.dataset.a;
    if (!a || !store.bagSelected) return;
    if (store.bagSelected[0] == '@') {
      const p = store.bagSelected.slice(1),
        it = INV.find(i => i.id == p);
      if (a == 'prc') {
        if (PEND[p] > 0 && bagFits({
          [p]: PEND[p]
        })) {
          own[p] = cnt(p) + PEND[p];
          delete PEND[p];
          store.bagSelected = p;
          store.bagDiscardConfirm = null;
          toast(it.n + ' entrou na bolsa', '#c8ffc8');
        } else bagFull();
      } else if (a == 'pdel') {
        if (store.bagDiscardConfirm != store.bagSelected) {
          store.bagDiscardConfirm = store.bagSelected;
          bagDet();
          return;
        }
        delete PEND[p];
        store.bagSelected = null;
        store.bagDiscardConfirm = null;
        toast(it.n + ' descartado', '#c8b8a0');
      }
      hud();
      bagDraw();
      save();
      return;
    }
    const id = store.bagSelected;
    if (a != 'del') store.bagDiscardConfirm = null;
    if (a == 'use') {
      store.openPanel = 0;
      useById(id);
      store.openPanel = 6;
    } else if (a == 'pin') {
      const hn = HBN(),
        k = HB.indexOf(id);
      if (k >= 0 && k < hn) {
        HB[k] = null;
        HBX.add(id);
      } else {
        if (k >= 0) HB[k] = null;
        HBX.delete(id);
        const f = HB.slice(0, hn).indexOf(null);
        HB[f >= 0 ? f : hn - 1] = id;
      }
    } else if (a == 'eq') {
      eqOnGet(id);
      store.maxHp = calcM();
      store.hp = Math.min(store.hp, store.maxHp);
      dress();
      toast(INV.find(i => i.id == id).n + ' equipado', '#f4c542');
    } else if (a == 'uneq') {
      const sl = slotOf(id);
      if (sl) {
        unEq(sl[0]);
        return;
      }
    } else if (a == 'evo') {
      bagClose();
      chrOpen();
      return;
    } else if (a == 'del') {
      if (store.bagDiscardConfirm != id) {
        store.bagDiscardConfirm = id;
        bagDet();
        return;
      }
      store.bagDiscardConfirm = null;
      const sl = slotOf(id),
        wasE = !!sl && eq(sl[0]) == id;
      own[id]--;
      if (own[id] <= 0) {
        delete own[id];
        store.bagSelected = null;
        const k = HB.indexOf(id);
        if (k >= 0) HB[k] = null;
        if (wasE) {
          EQ[sl[0]] = '-';
          store.maxHp = calcM();
          store.hp = Math.min(store.hp, store.maxHp);
          dress();
        }
      }
      toast(INV.find(i => i.id == id).n + ' descartado', '#c8b8a0');
    }
    hud();
    bagDraw();
    save();
  };
  /* progressão, dungeons e chefes */
}
