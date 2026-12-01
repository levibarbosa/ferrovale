// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { TOUCH, keys } from '../../core/InputManager';
import { CFG, cfgSave, wipeSave } from '../../core/SaveManager';
import { EQUIP_SLOTS } from '../../data/items/armor.data';
import { FORGE_UPGRADES } from '../../data/items/forge.data';
import { ITEM_SOURCES } from '../../data/items/item-sources.data';
import { RARITY_NAMES } from '../../data/items/rarity.data';
import { HUP } from '../../data/world/housing.data';
import { ZM, setQ, setZoom } from '../../presentation/SceneManager';
import { RECU, person } from '../../presentation/art/CharacterSprites';
import { G, mk } from '../../presentation/art/PixelCanvas';
import { hpkC } from '../../presentation/art/Sprites';
import { AU } from '../../presentation/audio/SynthAudioEngine';
import { keeper, keepers } from '../../presentation/world/Village';
import { MER } from '../../simulation/ai/AllySystem';
import { HAB, MT, NMT } from '../../simulation/ai/Bestiary';
import { NP } from '../../simulation/ai/NpcBehavior';
import { MAXL, calcM, dmgNow, lvB, xpNext } from '../../simulation/combat/DamageCalculator';
import { evCost, upRow } from '../../simulation/inventory/CraftingSystem';
import { EV, KT, SEEN, cnt, eq, has, mt, own, up } from '../../simulation/inventory/InventorySystem';
import { ALL, EQUIP_STATS, GEAR2, INV, ITEMS, LOOT, RARE } from '../../simulation/inventory/ItemCatalog';
import { stop } from '../../simulation/physics/MovementSystem';
import { HST } from '../../simulation/world/Housing';
import { $ } from '../dom';
import { UIZ, uiApply } from '../hud/HudController';
import { slotTxt } from '../inventory/ItemTooltip';

const TH = {};
const thumb = (k, img, sx, sy, sw, sh, dk) => {
  const key = k + (dk ? 'd' : '');
  if (TH[key]) return TH[key];
  const c = mk(sw, sh),
    g = G(c);
  g.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  if (dk) {
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = '#120c08';
    g.fillRect(0, 0, sw, sh);
  }
  return TH[key] = c.toDataURL();
};
const monImg = (ty, dk) => {
  const q = MT[ty];
  if (q.cv) {
    const im = q.cv.image;
    return thumb('m' + ty, im, 0, 0, im.width / 2, im.height, dk);
  }
  const c = mk(16, 24);
  person(G(c), 0, 0, 0, 0, q.pal);
  return thumb('m' + ty, c, 0, 0, 16, 24, dk);
};
const PTAB = ['ITENS', 'RELÍQUIAS', 'MONSTROS', 'ALDEÕES', 'MUNDO', 'CONTROLES', 'DIÁRIO'];
export const PORD = [6, 0, 1, 2, 3, 4, 5];
/* diário: só organiza dados que o jogo já registra (nível, contadores, equipamento, forja, evolução, casa, bestiário) */
function diaryHTML() {
  const nx = xpNext(),
    pc = store.level >= MAXL ? 100 : Math.floor(store.xp / nx * 100),
    t = Math.floor(store.playTime),
    hm = Math.floor(t / 3600) + 'h ' + String(Math.floor(t / 60) % 60).padStart(2, '0') + 'm',
    bosses = MT.reduce((a, q, i) => a + (q.boss ? KT[i] | 0 : 0), 0),
    rel = RARE.filter(i => own[i.id]).length,
    nh = Object.keys(HST).length;
  const st2 = (k, v) => '<div class="dst"><small>' + k + '</small><b>' + v + '</b></div>',
    goal = (ok, t, d) => '<div class="dgl' + (ok ? ' ok' : '') + '"><i>' + (ok ? '✔' : '•') + '</i><div><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</div></div>';
  let g = '';
  if (store.level < MAXL) g += goal(0, 'Nível ' + (store.level + 1), 'Faltam ' + (nx - store.xp) + ' XP (' + pc + '% concluído)');
  if (store.attrPoints) g += goal(1, store.attrPoints + ' ponto' + (store.attrPoints > 1 ? 's' : '') + ' de atributo para distribuir', 'Abra a ficha (C)');
  for (const [k, lab] of EQUIP_SLOTS) {
    const id = eq(k);
    if (!id) continue;
    const it = INV.find(i => i.id == id);
    if (FORGE_UPGRADES[id]) {
      const r = upRow(id);
      if (r.price) g += goal(r.ok, 'Forja: ' + r.n, r.d + ' · ' + r.price + ' G');
    }
    const c = evCost(id);
    if (c) g += goal(cnt('stE') >= c.e && cnt('stL') >= c.l && store.gold >= c.g, 'Evolução de ' + it.n + ' (Ev ' + ((EV[id] | 0) + 1) + ')', 'Ascensão ' + cnt('stE') + '/' + c.e + (c.l ? ' · Astral ' + cnt('stL') + '/' + c.l : '') + ' · ' + c.g + ' G');
  }
  const B = store.baseHouseKey && HST[store.baseHouseKey];
  if (B) {
    const u = HUP[B.lv];
    if (u) g += goal(has(u.m) && store.gold >= u.g, 'Melhorar ' + B.n + ' → Nv ' + (B.lv + 1), mt(u.m) + ' · ' + u.g + ' G');
  } else g += goal(0, 'Comprar uma casa', 'Vira base, ponto de renascimento e baú · Prefeitura ou placas À VENDA');
  const ns = MT.length - SEEN.size;
  if (ns > 0) g += goal(0, 'Bestiário: ' + ns + ' criatura' + (ns > 1 ? 's' : '') + ' ainda não encontrada' + (ns > 1 ? 's' : ''), 'Aba MONSTROS');
  if (rel < RARE.length) g += goal(0, 'Relíquias: ' + rel + '/' + RARE.length, 'Chefes, baús, mímicos e antiquários');
  let eqh = '';
  for (const [k, lab] of EQUIP_SLOTS) {
    const id = eq(k),
      it = id && INV.find(i => i.id == id);
    eqh += '<div class="deq">' + (it ? '<img src="' + it.u + '" alt="">' : '<span></span>') + '<div><small>' + lab + '</small><b>' + (it ? it.n + (up[id] ? ' +' + up[id] : '') : 'Vazio') + '</b>' + (it ? '<small>' + (EQUIP_STATS[id] ? slotTxt(k, id).replace('Item: ', '') : '') + (EQUIP_STATS[id] || id == 'amulet' ? ' · Ev ' + (EV[id] | 0) + '/5' : '') + '</small>' : '') + '</div></div>';
  }
  return '<h2>PROGRESSO</h2><div class="dbar"><span>Nível <b>' + store.level + '</b></span><div class="bar"><i style="width:' + pc + '%"></i></div><span>' + (store.level >= MAXL ? 'MÁX.' : store.xp + '/' + nx + ' XP') + '</span></div><div class="dgrid">' + st2('Tempo de jogo', hm) + st2('Dias', Math.max(0, Math.floor(store.clock))) + st2('Ouro', store.gold + ' G') + st2('Abates', store.kills) + st2('Elites', store.eliteKills) + st2('Chefes', bosses) + st2('Masmorras', store.dungeonsCleared) + st2('Bestiário', SEEN.size + '/' + MT.length) + st2('Relíquias', rel + '/' + RARE.length) + st2('Casas', nh + (B ? ' · base: ' + B.n : '')) + st2('Mercenários', MER.length + '/3') + st2('Vida · Dano', calcM() + ' · ' + dmgNow()) + '</div>' + '<h2>PRÓXIMAS METAS</h2><p class="dnote">Calculadas a partir do seu progresso atual.</p>' + g + '<h2>EQUIPAMENTO</h2><div class="deqg">' + eqh + '</div>';
}
const prow = (img, name, cls, desc, meta, lock) => `<div class="row${lock ? ' lock' : ''}"><img src="${img}" alt=""><div><b class="${cls || ''}">${name}</b><small>${desc}</small>${meta ? `<span class="meta">${meta}</span>` : ''}</div></div>`;
export function pDraw() {
  $('ptabs').innerHTML = PORD.map(i => `<button class="tb${i == store.pauseTab ? ' on' : ''}" data-t="${i}" tabindex="-1">${PTAB[i]}</button>`).join('');
  let h = '';
  if (store.pauseTab == 6) {
    $('pbody').innerHTML = diaryHTML();
    $('pbody').scrollTop = 0;
    return;
  }
  if (store.pauseTab == 0) {
    const grp = [['EQUIPAMENTO', ALL.filter(i => i.g).concat(GEAR2, ALL.filter(i => i.id == 'amulet' || i.id == 'lantern'))], ['CONSUMÍVEIS', ALL.filter(i => i.s).concat(LOOT.filter(i => i.id == 'hp2' || i.id == 'tonic'))], ['MATERIAIS', LOOT.filter(i => !['hp2', 'tonic'].includes(i.id))]];
    for (const [t, L3] of grp) {
      h += `<h2>${t}</h2>` + L3.map(i => prow(i.u, i.n, '', i.d, 'Valor base ' + i.p + ' G · ' + (ITEM_SOURCES[i.id] || 'Drop: ' + (NMT[MT.findIndex(q => q.lt == i.id)] || 'monstros')) + (own[i.id] ? ' · Você tem ' + (i.s ? '×' + own[i.id] : '✔') : ''))).join('');
    }
  } else if (store.pauseTab == 1) h = '<p>Relíquias são passivas: basta carregá-las.</p>' + RARE.map(i => prow(i.u, i.n + `<span class="tag">${RARITY_NAMES[i.r]}</span>`, 'r' + i.r, i.d, (ITEM_SOURCES[i.id] || '') + (own[i.id] ? ' · Encontrada' : ' · Ainda não encontrada'), !own[i.id])).join('');else if (store.pauseTab == 2) {
    const sec = (t, f) => `<h2>${t}</h2>` + MT.map((q, ty) => [q, ty]).filter(([q, ty]) => f(q, ty)).map(([q, ty]) => {
      const sn = SEEN.has(ty) || KT[ty];
      const tr = [q.fly && 'voa', q.poi && 'venenoso', q.shoot && 'ataca à distância', q.heavy && 'não é empurrado', q.knight && 'investida', q.al && 'translúcido'].filter(Boolean).join(', ');
      return prow(monImg(ty, !sn), sn ? q.name ? q.name.charAt(0) + q.name.slice(1).toLowerCase() : NMT[ty] : '???', q.boss || q.knight ? 'r2' : '', sn ? 'Vida base ' + q.hp + ' · dano base ' + q.dmg + (tr ? ' · ' + tr : '') : 'Ainda não encontrado', sn ? 'Onde: ' + HAB[ty] + ' · Drop: ' + (INV.find(i => i.id == q.lt) || {
        n: '—'
      }).n + ' · Derrotados: ' + (KT[ty] | 0) : '', !sn);
    }).join('');
    h = '<p>Inimigos ganham nível com a distância da vila e com o seu nível (+' + lvB() + ' agora). Elites têm aura e nome.</p>' + sec('CRIATURAS', q => !q.boss && !q.knight) + sec('CHEFES E ELITES', q => q.boss || q.knight);
  } else if (store.pauseTab == 3) {
    h = '<h2>FERROVALE</h2>' + NP.filter(n => !n.zone && !n.shop).map(n => prow(thumb('n' + n.name, n.t.image, 0, 0, 16, 24), n.name, '', n.lines[0], n.gift && !n.given ? 'Tem um presente para você' : '')).join('');
    h += `<h2>COMERCIANTES</h2>` + [[keeper.t.image, 'O Ferreiro', 'Forja do Corvo Negro: armas, escudos, armaduras e melhorias +1 a +3.'], [keepers[1] && keepers[1].image, 'Mirta, a Alquimista', 'Poções e forja de poções. Cobra caro e paga pouco.'], [keepers[2] && keepers[2].image, 'Tobias', 'Mercearia: comida, lanterna e pergaminhos. Preços camaradas.']].filter(x => x[0]).map(([im, n, d], i) => prow(thumb('k' + i, im, 0, 0, 16, 24), n, '', d, '')).join('') + prow(RECU, 'Brannoc, o Recrutador', '', 'Guilda dos Mercenários na praça: contrata até 3 aliados que sobem de nível com você.', 'Escudeiro, Arqueira e Clériga') + prow(hpkC.toDataURL(), 'Mercadores Viajantes', '', 'Aparecem em caravanas pela estrada e vendem itens raros por pouco tempo.', 'Evento aleatório') + prow(ITEMS.gem.u, 'Antiquários', 'r3', 'Postos distantes que vendem relíquias.', 'Mais comuns longe da vila');
  } else if (store.pauseTab == 4) h = `<h2>BIOMAS</h2><p>Campos perto da vila · Florestas densas com lobos · Pedregal com golens e minério · Bosque Sombrio, longe e perigoso, com fantasmas à noite.</p><p>Mais longe: Tundra Gelada (lagos congelados, lobos das neves, slimes de gelo) · Deserto (cactos, oásis com palmeiras, escorpiões e múmias) · Pântano (lagoas turvas, juncos, gosmas tóxicas) · Savana (acácias, cupinzeiros, hienas) · Bosque das Cerejeiras (espíritos da flor) · Terras Vulcânicas, as mais perigosas (rios de lava, golens de magma, diabretes).</p><p>Rios e lagos cortam o mapa: a água não dá passagem, mas as estradas atravessam por pontes.</p><h2>CAVERNAS</h2><p>Gruta (slimes, aranhas, Rei Slime e Rainha Aranha) · Cripta (esqueletos, cultistas, Lorde Esqueleto e Necromante) · Mina (goblins, brutos, golens, Chefe Goblin e Golem Ancião). Derrote o chefe para abrir o portal de retorno. A seta no chão aponta para salas ainda não exploradas.</p><h2>EVENTOS</h2><p>Emboscada do Cavaleiro Negro · Campeão de aura vermelha · Caravana de mercador · Tesouro perdido no radar.</p><h2>MERCENÁRIOS</h2><p>Contrate até 3 na Guilda da praça. Escudeiro atrai os inimigos, Arqueira ataca de longe, Clériga cura o grupo. Eles têm o seu nível, cobram salário a cada dia de jogo (se faltar ouro, vão embora) e voltam 25s depois de cair. Melhore arma e armadura deles na ficha.</p><h2>XP</h2><p>Nível máximo 300. Cada nível pede bem mais XP que o anterior. Monstros de nível alto, elites, chefes, baús e santuários dão mais.</p><h2>OUTROS</h2><p>Santuários dão uma bênção única. Corações caem raramente de monstros e curam 25% da vida ao serem tocados. Baús podem ser mímicos.</p><h2>SEU PROGRESSO</h2><p>Nível ${store.level} · Abates ${store.kills} · Elites ${store.eliteKills} · Dungeons ${store.dungeonsCleared} · Monstros conhecidos ${SEEN.size}/${MT.length}</p>`;else h = `<h2>COMPUTADOR</h2><p>Clique no chão para andar · em monstros para atacar · em pessoas, lojas, baús e portais para interagir.<br>WASD / setas: andar · Espaço: atacar · E: interagir · R: curar · Q: elixir · C: ficha · M: mapa (roda do mouse no minimapa: zoom) · ESC ou P: menu</p><h2>CELULAR</h2><p>Toque no chão para andar e em monstros para atacar. O aviso amarelo no rodapé também é tocável. CURAR usa a melhor cura disponível. Toque nos ícones do inventário para usar itens.</p>`;
  $('pbody').innerHTML = h;
  $('pbody').scrollTop = 0;
}
export function pOpen() {
  if (store.openPanel) return;
  AU.sfx('ui');
  store.openPanel = 5;
  oDraw();
  for (const k in keys) keys[k] = 0;
  stop();
  $('pause').style.display = 'grid';
  $('prompt').style.display = 'none';
  pDraw();
}
export function pClose() {
  store.openPanel = 0;
  $('pause').style.display = 'none';
  $('prst').textContent = 'NOVO JOGO';
}
function oDraw() {
  const Q = ['BAIXA', 'MÉDIA', 'ALTA'],
    vb = (k, mk, lab) => `<span class="og">${lab} <button data-o="${k}-" tabindex="-1" aria-label="Diminuir ${lab}">−</button><b>${CFG[mk] ? 'MUDO' : Math.round(CFG[k] * 100) + '%'}</b><button data-o="${k}+" tabindex="-1" aria-label="Aumentar ${lab}">+</button><button data-o="${mk}" class="${CFG[mk] ? 'on' : ''}" tabindex="-1">${CFG[mk] ? 'LIGAR' : 'MUDO'}</button></span>`;
  $('orow').innerHTML = `<span class="og">GRÁFICOS ${Q.map((n, i) => `<button data-o="q${i}" class="${CFG.q == i ? 'on' : ''}" tabindex="-1">${n}</button>`).join('')}</span>` + vb('mv', 'mm', 'MÚSICA') + vb('sv', 'sm', 'EFEITOS') + `<span class="og">INTERFACE <button data-o="z-" tabindex="-1" aria-label="Diminuir interface">−</button><b>${Math.round(UIZ[CFG.uiz] * 100)}%</b><button data-o="z+" tabindex="-1" aria-label="Aumentar interface">+</button></span>` + (TOUCH ? `<span class="og">JOYSTICK <button data-o="joy" class="${CFG.joy ? 'on' : ''}" tabindex="-1">${CFG.joy ? 'LIGADO' : 'DESLIGADO'}</button></span>` : '');
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  $('bMenu').onclick = pOpen;
  $('prst').onclick = () => {
    const b = $('prst');
    if (b.textContent == 'NOVO JOGO') {
      b.textContent = 'CONFIRMAR?';
      return;
    }
    try {
      wipeSave();
    } catch (e) {}
    store.autosaveTimer = 1e9;
    location.reload();
  };
  $('pres').onclick = pClose;
  $('zmm').onclick = () => setZoom(-.1);
  $('zmp').onclick = () => setZoom(.1);
  $('zv').textContent = Math.round(ZM * 100) + '%';
  $('orow').onclick = e => {
    const o = e.target.dataset && e.target.dataset.o;
    if (!o) return;
    if (o[0] == 'q') setQ(+o[1]);else if (o == 'mm' || o == 'sm') CFG[o] ^= 1;else if (o == 'z-' || o == 'z+') {
      CFG.uiz += o == 'z+' ? 1 : -1;
      uiApply(1);
    } else if (o == 'joy') {
      CFG.joy ^= 1;
      uiApply(1);
    } else {
      const k = o.slice(0, 2);
      CFG[k] = Math.round(Math.max(0, Math.min(1, CFG[k] + (o[2] == '+' ? .1 : -.1))) * 10) / 10;
      if (CFG[k] > 0) CFG[k == 'mv' ? 'mm' : 'sm'] = 0;
    }
    cfgSave();
    AU.apply();
    AU.sfx('ui');
    oDraw();
  };
  $('ptabs').onclick = e => {
    const b = e.target.closest && e.target.closest('.tb');
    if (b) {
      store.pauseTab = +b.dataset.t;
      pDraw();
    }
  };
}

/** Marcação estática deste componente (montada por ui/layout.ts). */
export const PAUSE_TEMPLATE = `<div id="pause"><div class="px"><h1>PAUSA · COMPÊNDIO</h1><div id="ptabs" class="tabs"></div><div id="pbody"></div><div id="zrow">ZOOM <button id="zmm" tabindex="-1" aria-label="Afastar">−</button><span id="zv"></span><button id="zmp" tabindex="-1" aria-label="Aproximar">+</button></div><div id="orow"></div><div class="btns"><button id="prst" tabindex="-1">NOVO JOGO</button><button id="pres" tabindex="-1">CONTINUAR (ESC)</button></div></div></div>`;
