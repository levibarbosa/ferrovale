// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { keys } from '../../core/InputManager';
import { ri } from '../../core/Random';
import { save } from '../../core/SaveManager';
import { RARITY_NAMES } from '../../data/items/rarity.data';
import { MCL } from '../../data/world/mercenaries.data';
import { dress } from '../../presentation/EntityRenderer';
import { AU } from '../../presentation/audio/SynthAudioEngine';
import { FT } from '../../presentation/feedback/ParticlePool';
import { MER, hireCost, hireMerc, wage } from '../../simulation/ai/AllySystem';
import { bagFits, bagFull, eqOnGet, isEqd, isRel, own, slotOf } from '../../simulation/inventory/InventorySystem';
import { INV, shops } from '../../simulation/inventory/ItemCatalog';
import { $ } from '../dom';
import { hud, toast } from '../hud/HudController';
import { cmpHTML, vTag } from '../inventory/ItemTooltip';

export let cur;
const disc = () => Math.min(.1, (cur.spent || 0) / 2000);
const buyP = it => Math.max(1, Math.round(it.p * cur.buyM * (1 - disc())));
const sellP = it => Math.max(1, Math.round(it.p * cur.sellM));
export const L = () => cur.merc ? MCL : cur.cust ? cur.cust.rows() : store.shopMode == 1 ? INV.filter(i => own[i.id] > 0 && i.p > 0) : store.shopMode == 2 ? cur.rec.map(f => f()) : cur.items;
export function drawShop() {
  if (cur.merc) {
    mercShopDraw();
    return;
  }
  if (cur.cust) {
    custDraw();
    return;
  }
  const l = L();
  if (store.shopSel >= l.length) store.shopSel = Math.max(0, l.length - 1);
  $('mul').textContent = store.shopMode == 2 ? 'Forja: materiais de monstros e dungeons' : 'Compra ×' + (cur.buyM * (1 - disc())).toFixed(2) + ' · Venda ×' + cur.sellM.toFixed(2) + (disc() ? ' · Amigo -' + Math.round(disc() * 100) + '%' : '');
  $('mode').textContent = ['VENDER (TAB)', cur.rec ? 'FORJAR (TAB)' : 'COMPRAR (TAB)', 'COMPRAR (TAB)'][store.shopMode];
  $('buy').textContent = ['COMPRAR', 'VENDER', 'FORJAR'][store.shopMode] + ' (ENTER)';
  $('sl').innerHTML = l.length ? l.map((it, i) => `<div class="row${i == store.shopSel ? ' on' : ''}${store.shopMode == 2 && !it.ok ? ' dim' : ''}" data-i="${i}"><img src="${it.u}"><div><b class="${it.r ? 'r' + it.r : ''}">${it.n}${it.r ? `<span class="tag">${RARITY_NAMES[it.r]}</span>` : ''}${store.shopMode == 0 && !isEqd(it.id) ? vTag(it.id) : ''}</b><small>${store.shopMode == 1 ? 'Você tem ×' + own[it.id] : it.d}${store.shopMode == 0 && i == store.shopSel && slotOf(it.id) && !isEqd(it.id) ? '<br><span style="color:#9ad0ff">Se equipar: ' + cmpHTML(it.id) + '</span>' : ''}</small></div><span>${store.shopMode == 2 ? it.price ? it.price + ' G' : '' : store.shopMode == 1 ? '+' + sellP(it) + ' G' : it.s ? buyP(it) + ' G' + (own[it.id] ? ' ×' + own[it.id] : '') : own[it.id] ? '✔ POSSUI' : buyP(it) + ' G'}</span></div>`).join('') : '<div class="row"><div><small>Nada para vender.</small></div></div>';
}
export const say = t => $('say').textContent = t;
export function openShop(s) {
  cur = s;
  store.shopSel = 0;
  store.shopMode = 0;
  store.openPanel = 1;
  $('mode').style.display = s.merc || s.cust && !s.cust.tab ? 'none' : '';
  for (const k in keys) keys[k] = 0;
  $('sn').textContent = s.name;
  $('shop').style.display = 'grid';
  $('prompt').style.display = 'none';
  say(s.hi);
  drawShop();
}
export function close() {
  store.openPanel = 0;
  $('shop').style.display = 'none';
}
function craft(r) {
  if (!r.ok) {
    say(r.m ? 'Faltam materiais ou ouro...' : r.d);
    return;
  }
  if (r.id && !isRel(r.id) && !bagFits({
    [r.id]: 1
  }, r.m)) {
    say('Sua bolsa está cheia. Libere um espaço para forjar.');
    bagFull();
    return;
  }
  for (const [k, v] of Object.entries(r.m)) own[k] -= v;
  store.gold -= r.price;
  r.go();
  dress();
  hud();
  drawShop();
  say('Forjado com sucesso!');
  AU.sfx('forge');
  FT(store.playerX, store.playerZ, 'FORJADO!', '#ffe066');
}
export function buy() {
  if (cur.merc) {
    hireMerc(store.shopSel);
    return;
  }
  if (cur.cust) {
    const r = cur.cust.rows()[store.shopSel];
    if (r && r.act && r.ok !== false) r.act();else if (r && r.no) say(r.no);
    if (store.openPanel == 1 && cur.cust) drawShop();
    hud();
    save();
    return;
  }
  const it = L()[store.shopSel];
  if (!it) return;
  if (store.shopMode == 2) {
    craft(it);
    return;
  }
  if (store.shopMode == 1) {
    own[it.id]--;
    if (!own[it.id]) delete own[it.id];
    store.gold += sellP(it);
    dress();
    hud();
    drawShop();
    say('Feito! ' + sellP(it) + ' moedas para você.');
    AU.sfx('buy');
    return;
  }
  if (!it.s && own[it.id]) {
    say('Você já carrega isso, amigo.');
    return;
  }
  const c = buyP(it);
  if (store.gold < c) {
    say('Faltam moedas, cavaleiro...');
    toast('Ouro insuficiente!');
    return;
  }
  if (!isRel(it.id) && !bagFits({
    [it.id]: 1
  }, null, 1)) {
    say('Sua bolsa está cheia, amigo. Libere um espaço primeiro.');
    bagFull();
    return;
  }
  store.gold -= c;
  cur.spent = (cur.spent || 0) + c;
  own[it.id] = it.s ? (own[it.id] | 0) + 1 : 1;
  eqOnGet(it.id);
  dress();
  hud();
  drawShop();
  say(['Boa escolha!', 'Negócio fechado!', 'Volte sempre!'][ri(3)]);
  AU.sfx('buy');
}
function custDraw() {
  const R = cur.cust.rows();
  if (store.shopSel >= R.length) store.shopSel = Math.max(0, R.length - 1);
  $('mul').textContent = cur.cust.hdr();
  $('buy').textContent = cur.cust.btn || 'CONFIRMAR (ENTER)';
  $('sl').innerHTML = R.length ? R.map((r, i) => `<div class="row${i == store.shopSel ? ' on' : ''}${r.ok === false ? ' dim' : ''}" data-i="${i}">${r.u ? `<img src="${r.u}" alt="">` : ''}<div><b>${r.n}</b><small>${r.d || ''}</small></div><span>${r.p || ''}</span></div>`).join('') : '<div class="row"><div><small>Nada aqui.</small></div></div>';
}
function mercShopDraw() {
  if (store.shopSel >= MCL.length) store.shopSel = 0;
  $('mul').textContent = 'Contratados ' + MER.length + '/3 · salário a cada dia de jogo';
  $('buy').textContent = 'CONTRATAR (ENTER)';
  $('sl').innerHTML = MCL.map((C, i) => {
    const cost = hireCost(C),
      ok = MER.length < 3 && store.gold >= cost,
      hp2 = Math.round((12 + store.level * 2.2) * C.hp),
      dm2 = Math.round((2 + store.level * .6) * C.dm);
    return `<div class="row${i == store.shopSel ? ' on' : ''}${ok ? '' : ' dim'}" data-i="${i}"><img src="${C.u}" alt=""><div><b>${C.n} · Nv ${store.level}</b><small>${C.d}<br>Vida ${hp2} · Dano ${dm2} · Salário ${wage(C)} G/dia</small></div><span>${cost} G</span></div>`;
  }).join('');
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  cur = shops[0];
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  $('sl').addEventListener('click', e => {
    const r = e.target.closest('.row');
    if (r) {
      store.shopSel = +r.dataset.i;
      drawShop();
    }
  });
  $('buy').onclick = buy;
  $('cls').onclick = close;
  $('mode').onclick = () => {
    if (cur.cust) {
      cur.cust.tab && cur.cust.tab();
    } else store.shopMode = (store.shopMode + 1) % (cur.rec ? 3 : 2);
    store.shopSel = 0;
    drawShop();
  };
  /* NPCs */
}

/** Marcação estática deste componente (montada por ui/layout.ts). */
export const SHOP_TEMPLATE = `<div id="shop"><div class="px"><h1 id="sn">FORJA DO CORVO NEGRO</h1><div id="say"></div><div id="mul" style="font-size:8px;color:var(--gold);margin-bottom:8px"></div><div id="sl"></div>
<div class="btns"><button id="mode" tabindex="-1">VENDER (TAB)</button><button id="buy" tabindex="-1">COMPRAR (ENTER)</button><button id="cls" tabindex="-1">SAIR (ESC)</button></div></div></div>`;
