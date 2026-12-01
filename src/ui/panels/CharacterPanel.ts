// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { keys } from '../../core/InputManager';
import { wipeSave } from '../../core/SaveManager';
import { EQUIP_SLOTS } from '../../data/items/armor.data';
import { MCL } from '../../data/world/mercenaries.data';
import { AU } from '../../presentation/audio/SynthAudioEngine';
import { MER, dismissAsk, mBlk, mDmg, mMhp, upCostM, upMerc, wage } from '../../simulation/ai/AllySystem';
import { MAXL, calcM, dmgNow, eqBlk, eqDmg, eqHp, lvB, spd, xpNext } from '../../simulation/combat/DamageCalculator';
import { evCost, evolve } from '../../simulation/inventory/CraftingSystem';
import { EV, cnt, eq, has, mt, own, st, swapEq, up } from '../../simulation/inventory/InventorySystem';
import { INV, RARE } from '../../simulation/inventory/ItemCatalog';
import { $ } from '../dom';
import { hud } from '../hud/HudController';
import { cmpHTML, evoTxt, slotTxt } from '../inventory/ItemTooltip';

export function chrDraw() {
  const nx = xpNext(),
    pips = id => {
      const n = EV[id] | 0;
      return '<span class="pips">' + [1, 2, 3, 4, 5].map(k => `<i class="${k <= n ? k > 3 ? 'lg' : 'on' : ''}"></i>`).join('') + '</span>';
    };
  let h = `<div class="cst"><span>Nível <b>${store.level}</b>/${MAXL}</span><div class="bar"><i style="width:${store.level >= MAXL ? 100 : store.xp / nx * 100}%"></i></div><span style="font-size:var(--fsx)">${store.level >= MAXL ? 'MÁX.' : store.xp + '/' + nx + ' XP'}</span></div><h2>EQUIPAMENTO</h2><div class="eqg">`;
  for (const [k, lab, L3] of EQUIP_SLOTS) {
    const id = eq(k),
      it = id && INV.find(i => i.id == id),
      c = id && evCost(id),
      no = L3.filter(i => own[i]).length,
      ok = c && cnt('stE') >= c.e && cnt('stL') >= c.l && store.gold >= c.g;
    h += `<div class="eqs${id ? '' : ' empty'}"><div class="eqi">${id ? `<img src="${it.u}" alt="">` : 'VAZIO'}</div><div class="eqt"><small>${lab}</small><b>${id ? it.n + (up[id] ? ' +' + up[id] : '') : 'Nada equipado'}</b>${id ? pips(id) + `<em>${slotTxt(k, id)}</em>` : `<em style="color:#a89878">Compre em lojas ou caravanas</em>`}</div>` + (id ? `<div class="eqb">${no > 1 ? `<button data-sw="${k}" tabindex="-1">TROCAR</button>` : ''}<button data-ev="${id}" tabindex="-1" ${ok ? '' : 'disabled'}>${c ? 'EVOLUIR' : 'EV MÁX.'}</button></div><div class="evc">${up[id] ? 'Forja +' + up[id] + '/3 · ' : ''}${c ? 'Próxima Ev (' + evoTxt(id) + '): ' + c.e + ' Ascensão' + (c.l ? ' + ' + c.l + ' Astral' : '') + ' + ' + c.g + ' G' : 'Evolução completa'}${no > 1 ? (() => {
      const o = L3.filter(i => own[i]),
        nx = o[(o.indexOf(id) + 1) % o.length];
      return '<br><span style="color:#9ad0ff">TROCAR → ' + INV.find(i => i.id == nx).n + ': ' + cmpHTML(nx) + '</span>';
    })() : ''}</div>` : '') + `</div>`;
  }
  h += `</div><h2>ATRIBUTOS · ${store.attrPoints} PONTO${store.attrPoints == 1 ? '' : 'S'} LIVRE${store.attrPoints == 1 ? '' : 'S'}</h2><div class="atr">` + [['vit', 'Vitalidade', '+3 vida'], ['str', 'Força', '+1 dano'], ['agi', 'Agilidade', '+4% veloc. · máx. 20']].map(([k, n, d]) => `<div><b>${n} ${st[k]}</b><small>${d}</small><button data-s="${k}" tabindex="-1" ${store.attrPoints && !(k == 'agi' && st.agi >= 20) ? '' : 'disabled'}>+</button></div>`).join('') + `</div>
<h2>STATUS</h2><div class="stg"><div class="stb"><small>VIDA</small><b>${store.maxHp}</b></div><div class="stb"><small>DANO</small><b>${dmgNow()}</b></div><div class="stb"><small>BLOQUEIO</small><b>${eqBlk()}</b></div><div class="stb"><small>VELOC.</small><b>${spd().toFixed(1)}</b></div></div><p class="stx">Totais do personagem (já somam equipamento, nível, atributos e relíquias):<br>Dano ${dmgNow()} = 2 base + ${eqDmg()} arma + ${Math.floor((store.level - 1) * .7)} nível + ${st.str} força${own.rune ? ' + 3 Lâmina Rúnica' : ''}${store.furyTime > 0 ? ' · ×1.5 Fúria' : ''}<br>Vida ${store.maxHp} = 10 base + ${(store.level - 1) * 2} nível + ${st.vit * 3} vitalidade + ${eqHp()} escudo/armadura${own.heart ? ' + ' + (calcM() - (10 + (store.level - 1) * 2 + st.vit * 3 + eqHp())) + ' Coração de Golem' : ''}<br>Bloqueio ${eqBlk()}: cada golpe recebido perde ${eqBlk()} de dano (mínimo 1)</p>${mercSheet()}
<h2>PEDRAS DE EVOLUÇÃO</h2><div class="stn">` + ['stE', 'stL'].map(id => {
    const it = INV.find(i => i.id == id);
    return `<span><img src="${it.u}" alt=""><span class="${'r' + it.r}" style="border:0;padding:0;background:none">${it.n} ×${cnt(id)}</span></span>`;
  }).join('') + `</div><p style="font-size:var(--fsx);line-height:1.8;opacity:.85;margin:6px 0 0">Ascensão cai de elites, Cavaleiros Negros, chefes e mímicos. A Astral, rara, só de chefes e elites. Ev 4 também dá +1 de bloqueio em escudos e armaduras.</p>
<h2>RELÍQUIAS</h2>` + (RARE.filter(i => own[i.id]).map(i => `<div class="row"><img src="${i.u}" alt=""><div><b class="r${i.r}">${i.n}${i.s ? ' ×' + own[i.id] : ''}</b><small>${i.d}</small></div></div>`).join('') || '<p style="font-size:var(--fsx);opacity:.75">Nenhuma ainda · chefes, baús e antiquários</p>') + `<p style="font-size:var(--fsx);opacity:.75;margin-top:10px">Dungeons ${store.dungeonsCleared} · Abates ${store.kills} · Elites ${store.eliteKills} · Inimigos +${lvB()} níveis pelo seu poder</p>`;
  $('cb').innerHTML = h;
}
export function chrOpen() {
  if (store.openPanel) return;
  AU.sfx('ui');
  store.openPanel = 4;
  for (const k in keys) keys[k] = 0;
  $('chr').style.display = 'grid';
  $('prompt').style.display = 'none';
  chrDraw();
}
export function chrClose() {
  store.openPanel = 0;
  $('chr').style.display = 'none';
  $('rst').textContent = 'NOVO JOGO';
}
function mercSheet() {
  let h = `<h2>MERCENÁRIOS · ${MER.length}/3</h2>`;
  if (!MER.length) return h + '<p style="font-size:var(--fsx);opacity:.8;line-height:1.8;margin:0">Contrate aliados na Guilda, na praça de Ferrovale. Eles sobem de nível com você e cobram salário a cada dia de jogo.</p>';
  return h + '<div class="eqg">' + MER.map((c, i) => {
    const C = MCL[c.ci],
      uw = upCostM(c, 'w'),
      ua = upCostM(c, 'a'),
      okw = uw && has(uw.m) && store.gold >= uw.g,
      oka = ua && has(ua.m) && store.gold >= ua.g;
    return `<div class="eqs"><div class="eqi"><img src="${C.u}" alt=""></div><div class="eqt"><small>${C.n.toUpperCase()} · NV ${store.level}</small><b>${c.n}</b><em>${c.ko > 0 ? 'Caído · volta em ' + Math.ceil(c.ko) + 's' : 'Vida ' + Math.ceil(c.hp) + '/' + mMhp(c)}</em><em>${C.heal ? 'Cura ' + Math.round((.14 + .012 * c.w) * 100) + '% · ' : ''}Dano ${mDmg(c)} · Bloq. ${mBlk(c)} · ${wage(C)} G/dia</em></div><div class="eqb"><button data-mw="${i}" tabindex="-1" ${okw ? '' : 'disabled'}>ARMA ${c.w}/10</button><button data-ma="${i}" tabindex="-1" ${oka ? '' : 'disabled'}>ARMAD. ${c.a}/10</button></div><div class="evc">${uw ? 'Arma: ' + mt(uw.m) + ' · ' + uw.g + ' G' : 'Arma no máximo'}<br>${ua ? 'Armadura: ' + mt(ua.m) + ' · ' + ua.g + ' G' : 'Armadura no máximo'}</div><div class="eqb"><button data-md="${i}" tabindex="-1">${c.cf ? 'CONFIRMAR' : 'DISPENSAR'}</button></div></div>`;
  }).join('') + '</div>';
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  $('bChr').onclick = chrOpen;
  $('cx').onclick = chrClose;
  $('cb').onclick = e => {
    const ds = e.target.dataset || {};
    if (ds.s && store.attrPoints > 0 && !(ds.s == 'agi' && st.agi >= 20)) {
      store.attrPoints--;
      st[ds.s]++;
      store.maxHp = calcM();
      hud();
      chrDraw();
    } else if (ds.sw) swapEq(ds.sw);else if (ds.ev) evolve(ds.ev);else if (ds.mw !== undefined) upMerc(+ds.mw, 'w');else if (ds.ma !== undefined) upMerc(+ds.ma, 'a');else if (ds.md !== undefined) dismissAsk(+ds.md);
  };
  $('rst').onclick = () => {
    if ($('rst').textContent == 'NOVO JOGO') {
      $('rst').textContent = 'CONFIRMAR?';
      return;
    }
    try {
      wipeSave();
    } catch (e) {}
    store.autosaveTimer = 1e9;
    location.reload();
  };
}

/** Marcação estática deste componente (montada por ui/layout.ts). */
export const CHARACTER_TEMPLATE = `<div id="chr"><div class="px"><h1>PERSONAGEM</h1><div id="cb"></div><div class="btns"><button id="rst" tabindex="-1">NOVO JOGO</button><button id="cx" tabindex="-1">FECHAR (C)</button></div></div></div>`;
