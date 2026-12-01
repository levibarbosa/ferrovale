// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { keys } from '../../core/InputManager';
import { EQUIP_SLOTS } from '../../data/items/armor.data';
import { AU } from '../../presentation/audio/SynthAudioEngine';
import { dmgNow, eqBlk, gVerd, spd } from '../../simulation/combat/DamageCalculator';
import { BAGN, HB, HBN, NEWI, PEND, USE, bagItems, eq, own, slotOf } from '../../simulation/inventory/InventorySystem';
import { INV } from '../../simulation/inventory/ItemCatalog';
import { stop } from '../../simulation/physics/MovementSystem';
import { $ } from '../dom';
import { hud } from '../hud/HudController';
import { RLB, bagDet } from './ItemTooltip';

let BAGL;
const bCat = id => slotOf(id) ? 0 : USE[id] ? 1 : 2;
const BFLT = ['TUDO', 'EQUIP.', 'USÁVEIS', 'MATERIAIS'];
export function bagDraw() {
  const L4 = BAGL().slice().sort((a, b) => bCat(a.id) - bCat(b.id)),
    PN = Object.keys(PEND).filter(k => PEND[k] > 0 && INV.some(i => i.id == k));
  $('bcap').textContent = L4.length + '/' + BAGN + (PN.length ? ' · +' + PN.length + ' aguardando' : '');
  let e = '';
  const cn = [L4.length, 0, 0, 0];
  L4.forEach(i => cn[bCat(i.id) + 1]++);
  $('bflt').innerHTML = BFLT.map((n, i) => `<button data-f="${i}" class="${store.bagFilter == i ? 'on' : ''}" tabindex="-1">${n} ${cn[i]}</button>`).join('');
  for (const [k, lab] of EQUIP_SLOTS) {
    const id = eq(k),
      it = id && INV.find(i => i.id == id);
    e += `<div class="bes${it ? '' : ' e'}${id && store.bagSelected == id ? ' on' : ''}" data-e="${k}"${id ? ` data-b="${id}"` : ''}><span class="bei">${it ? `<img src="${it.u}" alt="">` : ''}</span><span class="bet"><small>${lab}</small><b>${it ? it.n : 'Vazio'}</b></span></div>`;
  }
  $('beq').innerHTML = e + `<div class="bst"><span class="bsh">TOTAL DO PERSONAGEM</span><span>VIDA <b>${store.maxHp}</b></span><span>DANO <b>${dmgNow()}</b></span><span>BLOQ. <b>${eqBlk()}</b></span><span>VEL. <b>${spd().toFixed(1)}</b></span></div>`;
  const LF = store.bagFilter ? L4.filter(i => bCat(i.id) == store.bagFilter - 1) : L4;
  let h = '';
  for (let k = 0, NC = store.bagFilter ? LF.length : Math.max(BAGN, LF.length); k < NC; k++) {
    const it = LF[k];
    if (!it) {
      h += '<div class="bc e"></div>';
      continue;
    }
    const vd = gVerd(it.id);
    const hb = HB.indexOf(it.id),
      rc = RLB(it)[1];
    h += `<div class="bc${it.r ? ' r' + it.r + 'b' : ''}${store.bagSelected == it.id ? ' on' : ''}" data-b="${it.id}"${it.q && !it.r ? ` style="border-color:${rc}"` : ''}><img src="${it.u}" alt="">${it.s ? `<em>${own[it.id]}</em>` : ''}${hb >= 0 && hb < HBN() ? `<u>${(hb + 1) % 10}</u>` : ''}${NEWI.has(it.id) ? '<i class="nw">NOVO</i>' : ''}${vd === null ? '' : `<i class="vd ${vd > 0 ? 'gup' : vd < 0 ? 'gdn' : 'geq'}">${vd > 0 ? '▲' : vd < 0 ? '▼' : '◆'}</i>`}</div>`;
  }
  if (store.bagFilter && !LF.length) h = '<div class="bce">Nenhum item nesta categoria.</div>';
  if (!store.bagFilter) for (const id of PN) {
    const it = INV.find(i => i.id == id);
    h += `<div class="bc pd${store.bagSelected == '@' + id ? ' on' : ''}" data-p="${id}" title="${it.n} · aguardando espaço"><img src="${it.u}" alt=""><em>${PEND[id]}</em></div>`;
  }
  $('bgrid').innerHTML = h;
  bagDet();
}
export function bagOpen() {
  if (store.openPanel) return;
  AU.sfx('ui');
  if (store.bagSelected && !own[store.bagSelected]) store.bagSelected = null;
  store.bagHover = null;
  store.bagDiscardConfirm = null;
  store.openPanel = 6;
  for (const k in keys) keys[k] = 0;
  stop();
  $('bag').style.display = 'grid';
  $('prompt').style.display = 'none';
  bagDraw();
}
export function bagClose() {
  store.openPanel = 0;
  $('bag').style.display = 'none';
  if (NEWI.size) {
    NEWI.clear();
    hud();
  }
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  BAGL = bagItems;
  $('bflt').onclick = e => {
    const b = e.target.closest && e.target.closest('[data-f]');
    if (b) {
      store.bagFilter = +b.dataset.f;
      bagDraw();
    }
  };
  $('bcl').onclick = bagClose;
  $('bgrid').onclick = e => {
    const c = e.target.closest && e.target.closest('.bc');
    if (c && c.dataset.b) {
      store.bagSelected = c.dataset.b;
      store.bagDiscardConfirm = null;
      bagDraw();
    } else if (c && c.dataset.p) {
      store.bagSelected = '@' + c.dataset.p;
      store.bagDiscardConfirm = null;
      bagDraw();
    }
  };
}

/** Marcação estática deste componente (montada por ui/layout.ts). */
export const BAG_TEMPLATE = `<div id="bag"><div class="px"><div class="bhd"><h1>INVENTÁRIO<span id="bcap"></span></h1><div id="bflt"></div><button id="bcl" tabindex="-1">FECHAR (I)</button></div><div class="bwrap"><div id="beq"></div><div id="bgrid"></div><div id="bdet"></div></div></div></div>`;
