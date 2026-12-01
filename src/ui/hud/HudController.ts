// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { bus } from '../../core/EventBus';
import { gameLoop } from '../../core/GameLoop';
import { store } from '../../core/GameStore';
import { TOUCH } from '../../core/InputManager';
import { rnd } from '../../core/Random';
import { CFG, STORAGE_KEYS, save, storage } from '../../core/SaveManager';
import { EQUIP_SLOTS } from '../../data/items/armor.data';
import { HOTBAR_ELIGIBLE } from '../../data/items/consumables.data';
import { THN } from '../../data/world/dungeons.data';
import { VPH, resize } from '../../presentation/SceneManager';
import { P } from '../../presentation/art/ItemIcons';
import { G, R, art, mk } from '../../presentation/art/PixelCanvas';
import { AU } from '../../presentation/audio/SynthAudioEngine';
import { burst, partUpd } from '../../presentation/feedback/ParticlePool';
import { pgm, slm, tfill, tgm, tring } from '../../presentation/world/DungeonBuilder';
import { DLM, IWM } from '../../presentation/world/InteriorBuilder';
import { SUM } from '../../simulation/ai/AllySystem';
import { MON } from '../../simulation/ai/BehaviorRunner';
import { MT } from '../../simulation/ai/Bestiary';
import { NP } from '../../simulation/ai/NpcBehavior';
import { MAXL, xpNext } from '../../simulation/combat/DamageCalculator';
import { HB, HBN, HBX, NEWI, USE, autoEq, cnt, eq, lantOn, own, pullPend, trackNew, useById, useItem } from '../../simulation/inventory/InventorySystem';
import { INV, RARE, shops } from '../../simulation/inventory/ItemCatalog';
import { COSY, SINY } from '../../simulation/physics/MovementSystem';
import { CAVES, CS, DX0, DZ0, caveClr, enterDungeon, exitD, inD, openChest } from '../../simulation/world/Dungeon';
import { HOUSES, HST, houseOpen } from '../../simulation/world/Housing';
import { ALT, WCH, openW, useAlt } from '../../simulation/world/WorldEvents';
import { $ } from '../dom';
import { drawMM } from './Minimap';
import { bagDraw, bagOpen } from '../inventory/BackpackGrid';
import { chrDraw } from '../panels/CharacterPanel';
import { talk } from '../panels/DialogBox';
import { drawShop, openShop, say } from '../panels/ShopPanel';

export const UIZ = [.85, 1, 1.15, 1.3];
export const uiApply = L => {
  CFG.uiz = Math.max(0, Math.min(UIZ.length - 1, CFG.uiz | 0));
  document.documentElement.style.setProperty('--uiz', UIZ[CFG.uiz]);
  document.body.classList.toggle('joy', !!(CFG.joy && TOUCH));
  if (L) setTimeout(() => {
    lay();
    resize();
  }, 30);
};
let FSP = 1;
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
function fsOn() {
  const d = document.documentElement,
    rq = d.requestFullscreen || d.webkitRequestFullscreen;
  if (!rq || fsEl()) return;
  try {
    const p = rq.call(d, {
      navigationUI: 'hide'
    });
    if (p && p.then) p.then(() => {
      if (matchMedia('(pointer:coarse)').matches && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
    }).catch(() => {});
  } catch (e) {}
}
function fsOff() {
  const x = document.exitFullscreen || document.webkitExitFullscreen;
  if (fsEl() && x) try {
    const p = x.call(document);
    if (p && p.catch) p.catch(() => {});
  } catch (e) {}
}
export function fsTog() {
  if (fsEl()) {
    FSP = 0;
    fsOff();
  } else {
    FSP = 1;
    fsOn();
  }
  try {
    storage.set(STORAGE_KEYS.fullscreen, FSP ? '1' : '0');
  } catch (e) {}
}
let fsA = 0;
const fsAuto = e => {
  if (fsA) return;
  if (e && e.target && e.target.closest && e.target.closest('#bFs')) {
    fsA = 1;
    return;
  }
  fsA = 1;
  if (FSP) fsOn();
};
export function hud() {
  autoEq();
  if (pullPend()) toast('Itens que aguardavam espaço entraram na bolsa', '#c8ffc8');
  trackNew();
  $('gold').textContent = store.gold + ' G';
  $('lv').textContent = store.level;
  const b = $('bChr');
  $('ppt').textContent = store.attrPoints ? '+' + store.attrPoints : '';
  b.classList.toggle('pt', store.attrPoints > 0);
  const hn = HBN();
  document.documentElement.style.setProperty('--hbn', hn + 1);
  for (let k = 0; k < 10; k++) if (HB[k] && !own[HB[k]]) HB[k] = null;
  for (const id of HOTBAR_ELIGIBLE) if (own[id] && !HB.slice(0, hn).includes(id) && !HBX.has(id)) {
    const k = HB.slice(0, hn).indexOf(null);
    if (k < 0) break;
    const o = HB.indexOf(id);
    if (o >= 0) HB[o] = null;
    HB[k] = id;
  }
  store.hotbarDisplay = HB.slice(0, hn);
  {
    const ex = INV.filter(i => own[i.id] && !RARE.includes(i) && !HOTBAR_ELIGIBLE.includes(i.id) && !store.hotbarDisplay.includes(i.id) && !EQUIP_SLOTS.some(([k]) => eq(k) == i.id));
    for (let k = 0; k < hn && ex.length; k++) if (!store.hotbarDisplay[k]) store.hotbarDisplay[k] = ex.shift().id;
  }
  const nh = ['hp', 'hp2', 'bread', 'apple', 'herb'].reduce((a, i) => a + cnt(i), 0),
    bu = $('bUse');
  bu.innerHTML = 'CURAR<small>' + nh + '</small>';
  bu.disabled = !nh;
  $('inv').innerHTML = store.hotbarDisplay.map((id, k) => {
    const it = id && INV.find(x => x.id == id),
      ex = id && !HB[k];
    return `<i data-hb="${k}" class="${ex ? 'ex' : ''}" title="${it ? it.n : 'Vazio'}"><u>${k + 1}</u>${it ? `<img src="${it.u}" alt="">${it.s ? `<em>${own[id]}</em>` : ''}` : ''}</i>`;
  }).join('') + `<i class="bag${NEWI.size ? ' nw' : ''}" data-bag="1" title="Bolsa"><img src="${BAGI}" alt=""></i>`;
  if (store.openPanel == 6) bagDraw();
}
let BAGI;
export const lay = () => {
  const r = document.documentElement.style;
  r.setProperty('--toph', Math.ceil($('top').offsetTop + $('top').offsetHeight) + 'px');
  r.setProperty('--both', Math.ceil(VPH() - $('bot').offsetTop) + 'px');
};
export const toast = (t, c) => {
  const e = $('toast');
  e.textContent = t;
  e.style.color = c || '#ffb0a0';
  e.style.display = 'block';
  clearTimeout(store.toastTimer);
  store.toastTimer = setTimeout(() => e.style.display = 'none', 1600);
};
export function banner(t, sub) {
  AU.sfx(/^(NÍVEL|EVOLUÇÃO|CASA)/.test(t) ? 'level' : 'sting');
  const e = $('evb');
  e.innerHTML = t + (sub ? '<small>' + sub + '</small>' : '');
  e.classList.remove('on');
  void e.offsetWidth;
  e.classList.add('on');
}
export function fade() {
  const f = $('fade');
  f.style.transition = 'none';
  f.style.opacity = 1;
  requestAnimationFrame(() => {
    f.style.transition = 'opacity .6s';
    f.style.opacity = 0;
  });
}
export function dgNear() {
  let r = null,
    b = 9;
  const U = (d, t, act) => {
    if (d < b) {
      b = d;
      r = {
        d,
        t,
        act
      };
    }
  };
  if (inD) {
    const d = Math.hypot(store.playerX - store.dungeon.ex, store.playerZ - store.dungeon.ez);
    if (d < (store.dungeon.ho ? 2.2 : 1.7)) U(d, store.dungeon.ho ? '[E] Sair para a rua' : '[E] Sair da dungeon', exitD);
    for (const f of store.dungeon.fur || []) {
      const e = Math.hypot(store.playerX - f.x, store.playerZ - f.z);
      if (e < f.r) U(e, f.t(), f.act);
    }
    if (store.dungeon.exitP) {
      const e = Math.hypot(store.playerX - store.dungeon.exitP[0], store.playerZ - store.dungeon.exitP[1] - .6);
      if (e < 1.7) U(e, '[E] Portal de retorno', exitD);
    }
    for (const c of store.dungeon.chests) if (!c.open) {
      const e = Math.hypot(store.playerX - c.x, store.playerZ - c.z);
      if (e < 1.8) U(e, '[E] Abrir baú', () => openChest(c));
    }
  } else {
    for (const h of HOUSES) {
      const e = Math.hypot(store.playerX - h.dx, store.playerZ - h.dz);
      if (e < 1.4) U(e, h.pub || HST[h.k] ? '[E] Entrar: ' + h.n : '[E] Comprar ' + h.n + ' · ' + h.price + ' G', () => houseOpen(h));
    }
    for (const c of WCH) {
      const e = Math.hypot(store.playerX - c.x, store.playerZ - c.z);
      if (e < 1.8) U(e, '[E] Abrir baú perdido', () => openW(c));
    }
    for (const c of CAVES) if (Math.abs(store.playerX - c.x) < 1.8 && store.playerZ > c.z + .6 && store.playerZ < c.z + 2.6) U(Math.hypot(store.playerX - c.x, store.playerZ - c.z - 1.5), '[E] Entrar: ' + THN[c.th] + ' · Nv ' + c.lv + (caveClr(c) ? ' · limpa' : ''), () => enterDungeon(c));
    for (const a of ALT) if (!a.used) {
      const d = Math.hypot(store.playerX - a.x, store.playerZ - a.z - 1.2);
      if (d < 1.6) U(d, '[E] Tocar o santuário', () => useAlt(a));
    }
  }
  return r;
}
let lD = 0;
let lSts = '';
export function uiUpd(dt, sdt) {
  const B = inD && store.dungeon && store.dungeon.boss && Math.hypot(store.dungeon.boss.x - store.playerX, store.dungeon.boss.z - store.playerZ) < 15 && store.dungeon.boss || !inD && MON.find(m => m.el && Math.hypot(m.x - store.playerX, m.z - store.playerZ) < 16),
    tn = gameLoop.simTimeMs;
  AU.ctx(B, dt);
  $('boss').style.display = B ? 'block' : 'none';
  document.body.classList.toggle('bs', !!B);
  if (B) {
    $('bn').textContent = (B.nm || MT[B.ty].name).toUpperCase() + ' · NV ' + B.lv;
    $('bf').style.width = Math.max(0, B.hp / B.mhp * 100) + '%';
    slm.visible = !!B.tel;
    slm.position.set(B.x, .07, B.z);
    slm.scale.setScalar(MT[B.ty].heavy ? 1.27 : 1);
    const R2 = (MT[B.ty].heavy ? 3.8 : 3) * 2,
      ch = B.tel ? Math.min(1, Math.max(0, 1 - B.sl / .9)) : 0;
    tring.visible = tfill.visible = !!B.tel && !!MT[B.ty].boss;
    if (tring.visible) {
      tring.position.set(B.x, .065, B.z);
      tring.scale.set(R2, R2, 1);
      tring.material.opacity = .55 + .35 * Math.sin(gameLoop.simTimeMs * .03);
      tfill.position.set(B.x, .06, B.z);
      tfill.scale.set(R2 * ch, R2 * ch, 1);
    }
  } else {
    slm.visible = false;
    tring.visible = tfill.visible = false;
  }
  const BF = (k, c, t, n) => `<span class="bf" style="--c:${c}" title="${n}"><img src="${BFI[k]}" alt="${n}"><i>${t}</i></span>`,
    sv = (store.furyTime > 0 ? BF('f', '#ffa040', Math.ceil(store.furyTime) + 's', 'Fúria') : '') + (store.speedBoostTime > 0 ? BF('v', '#7cc4ff', Math.ceil(store.speedBoostTime) + 's', 'Vigor') : '') + (store.poisonTime > 0 ? BF('p', '#9ae05a', Math.ceil(store.poisonTime) + 's', 'Veneno') : '') + (store.restBonusTime > 0 ? BF('r', '#9ad0ff', Math.ceil(store.restBonusTime / 60) + 'm', 'Descansado') : '') + (store.barrierShield > 0 ? BF('b', '#5ad8ff', Math.ceil(store.barrierTime) + 's', 'Barreira') : '') + (store.poisonImmuneTime > 0 ? BF('a', '#c8ffb0', Math.ceil(store.poisonImmuneTime) + 's', 'Imune a veneno') : '') + (SUM.length ? BF('s', '#d8d0ff', Math.ceil(Math.max(...SUM.map(x => x.t))) + 's', 'Esqueleto aliado') : '');
  if (sv !== lSts) {
    lSts = sv;
    $('sts').innerHTML = sv;
  }
  document.body.classList.toggle('poi', store.poisonTime > 0);
  document.body.classList.toggle('low', store.hp > 0 && store.hp < store.maxHp * .3);
  if (inD && store.dungeon) {
    const D = store.dungeon,
      ax = Math.floor((store.playerX - DX0) / CS),
      az = Math.floor((store.playerZ - DZ0) / CS);
    for (let y = az - 3; y <= az + 3; y++) for (let x = ax - 3; x <= ax + 3; x++) if (x >= 0 && y >= 0 && x < D.W && y < D.H) D.seen[y * D.W + x] = 1;
    for (const r of D.rooms) if (!r.sn && ax >= r.x && ax < r.x + r.w && az >= r.y && az < r.y + r.h) {
      r.sn = 1;
      for (let y = r.y - 1; y <= r.y + r.h; y++) for (let x = r.x - 1; x <= r.x + r.w; x++) if (x >= 0 && y >= 0 && x < D.W && y < D.H) D.seen[y * D.W + x] = 1;
    }
  }
  if (inD !== lD) {
    lD = inD;
    $('vig').className = inD ? 'dg' : '';
  }
  if (inD) {
    $('vig').style.setProperty('--lr', store.dungeon && store.dungeon.ho ? '62%' : own.lantern && lantOn ? '46%' : '34%');
    if (store.dungeon && store.dungeon.ho) {
      const od = Math.max(0, Math.sin(store.clock * 6.2832));
      IWM.opacity = .08 + .42 * od;
      DLM.opacity = .25 + .45 * od;
      if (store.dungeon.exA) {
        store.dungeon.exA.position.y = 3 + .18 * Math.sin(tn * .005);
        store.dungeon.exR.material.opacity = .45 + .35 * Math.sin(tn * .006);
        store.dungeon.exR.scale.setScalar(1 + .08 * Math.sin(tn * .006));
      }
    }
    tgm.opacity = .42 + .1 * Math.sin(tn * .012) + .05 * Math.sin(tn * .031);
    pgm.opacity = .5 + .1 * Math.sin(tn * .004);
    for (const w of store.dungeon.wm) {
      const dx = w.x - store.playerX,
        dz = w.z - store.playerZ,
        tt = dx * SINY + dz * COSY,
        tg = tt > 0 && tt < 4.2 && Math.abs(dx * COSY - dz * SINY) < 2.4 ? .28 : 1;
      if (Math.abs(w.s - tg) > .02) {
        w.s += (tg - w.s) * Math.min(1, dt * 12);
        w.m.scale.y = w.s;
        w.m.position.y = w.h * w.s / 2;
        w.m.updateMatrix();
      }
    }
  }
  if (inD && store.dungeon && !store.dungeon.ho) {
    if (rnd() < sdt * 12) burst(store.dungeon.ex, .4, store.dungeon.ez + .2, 1, '#8fd0ff', .3, 2.2, .9);
    if (store.dungeon.exitP && rnd() < sdt * 18) burst(store.dungeon.exitP[0], .4, store.dungeon.exitP[1] + .2, 1, '#c8f0ff', .4, 2.6, .9);
  }
  partUpd(tn);
  if ((store.autosaveTimer -= dt) <= 0) {
    store.autosaveTimer = 5;
    save();
  }
}
/* dt = tempo de simulação (0 com qualquer interface bloqueante aberta) · rdt = tempo real, só para HUD/interface */
let BFI;

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  uiApply();
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  try {
    FSP = storage.get(STORAGE_KEYS.fullscreen) !== '0';
  } catch (e) {}
  $('bFs').onclick = fsTog;
  addEventListener('pointerdown', fsAuto);
  addEventListener('keydown', fsAuto);
  if (document.addEventListener) {
    const fc = () => {
      $('bFs').classList.toggle('on', !!fsEl());
      setTimeout(() => {
        resize();
        lay();
      }, 150);
    };
    document.addEventListener('fullscreenchange', fc);
    document.addEventListener('webkitfullscreenchange', fc);
  }
  if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) $('bFs').hidden = true;
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  BAGI = art(["..kkkk..", ".k....k.", "kkkkkkkk", "kbbbbbbk", "kbbyybbk", "kbbbbbbk", "kbbbbbbk", "kkkkkkkk"], P).toDataURL();
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(lay);
    ro.observe($('top'));
    ro.observe($('bot'));
  } else setInterval(lay, 800);
  addEventListener('resize', lay);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot4() {
  $('prompt').onclick = () => {
    if (store.nearAction && !store.openPanel) store.nearAction.act();
  };
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot5() {
  hud();
  /* mundo: combate, caverna, dia/noite, mobile */
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot6() {
  $('bUse').onclick = useItem;
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot7() {
  $('inv').onclick = e => {
    const i = e.target.closest('i');
    if (!i) return;
    if (i.dataset.bag) bagOpen();else {
      const id = store.hotbarDisplay[+i.dataset.hb];
      if (!id) return;
      if (USE[id]) useById(id);else {
        store.bagSelected = id;
        bagOpen();
      }
    }
  };
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot8() {
  BFI = (() => {
    const D = {
        f: ['..r..r..', '.rrrrrr.', 'rryrryrr', 'rrrrrrrr', '.rrrrrr.', '..rrrr..', '..r..r..', '........'],
        v: ['...b....', '..bb....', '.bbbbbb.', 'bbbbbbb.', '.bbbbbb.', '..bb....', '...b....', '........'],
        p: ['...g....', '...g....', '..ggg...', '.gggGg..', '.ggggGg.', '.ggggGg.', '..gggg..', '........'],
        r: ['..www...', '.ww.....', 'ww......', 'ww......', 'ww....w.', '.ww..ww.', '..wwww..', '........'],
        b: ['.cccccc.', 'cwwccccc', 'cwccccc.', 'cccccccc', '.cccccc.', '..cccc..', '...cc...', '........'],
        a: ['..gggg..', '.gGGGGg.', 'gGgggGGg', 'gGGggGGg', '.gGggGg.', '..gGGg..', '...gg...', '........'],
        s: ['..www...', '.wkwkw..', '.wwwww..', '..wkw...', '..www...', '.w.w.w..', '..www...', '.w...w..']
      },
      C = {
        c: '#5ad8ff',
        k: '#1c1410',
        r: '#ff7a30',
        y: '#ffe066',
        b: '#7cc4ff',
        g: '#7ad84a',
        G: '#d8ffb0',
        w: '#d8ecff'
      },
      o = {};
    for (const k in D) {
      const c = mk(8, 8),
        g = G(c);
      D[k].forEach((r, y) => [...r].forEach((ch, x) => {
        if (C[ch]) R(g, x, y, 1, 1, C[ch]);
      }));
      o[k] = c.toDataURL();
    }
    return o;
  })();
}

/** Marcação estática deste componente (montada por ui/layout.ts). */
export const HUD_TEMPLATE = `<div id="vig"></div>
<div id="top"><div id="hud"><button id="bChr" tabindex="-1" aria-label="Personagem e equipamento (C)" title="Personagem e equipamento (C)"><canvas id="pf" width="16" height="16"></canvas><span id="lv">1</span><span id="ppt"></span></button><div class="col"><div id="hpb"><i id="hpf"></i><i id="shf"></i><span id="hpt"></span></div><div id="xpb" class="bar"><i id="xpf"></i></div><div class="r2"><div id="gold"></div><div id="sts"></div></div><div id="party"></div></div></div>
<div id="tr"><button id="bFs" tabindex="-1" aria-label="Tela cheia" title="Tela cheia (F)"><b></b></button><button id="bMenu" tabindex="-1" aria-label="Pausar" title="Pausar (ESC)"><b></b></button><div id="mmw"><canvas id="mm" width="96" height="96"></canvas><div id="loc"></div></div></div></div>
<div id="boss" class="px"><div id="bn"></div><div class="bar"><i id="bf"></i></div></div>
<div id="toast"></div><div id="evb"></div>
<div id="bot"><div id="inv"></div><div id="help">CLIQUE: mover, falar, atacar, abrir<br>1-8 barra · I inventário · M mapa · E interagir · R curar · C ficha · +/- zoom · F tela cheia · ESC menu</div><button id="bUse" tabindex="-1">CURAR</button><div id="joy" aria-label="Joystick virtual"><i></i></div><button id="bAtk" tabindex="-1" aria-label="Atacar">ATACAR</button></div>
<div id="prompt" class="px"></div>`;

/** Marcação estática deste componente (montada por ui/layout.ts). */
export const FADE_TEMPLATE = `<div id="fade"></div>`;

/** Escolhe a interação mais próxima ([E] ...) e atualiza o aviso no rodapé. */
export function updateInteractionPrompt() {
  let best = null,
    bd = 9;
  if (!store.openPanel) {
    shops.forEach(s => {
      const nc = Math.max(s.cx - s.hw, Math.min(s.cx + s.hw, store.playerX)),
        d = Math.hypot(store.playerX - nc, store.playerZ - s.fz);
      if (d < 2.4 && store.playerZ > s.fz && d < bd) {
        bd = d;
        best = {
          t: '[E] Falar com ' + s.who,
          act: () => openShop(s)
        };
      }
    });
    NP.forEach(n => {
      const d = Math.hypot(store.playerX - n.x, store.playerZ - n.z);
      if (!n.inside && d < 2 && d < bd) {
        bd = d;
        best = {
          t: (n.shop ? '[E] Negociar com ' : '[E] Conversar com ') + n.name.split(',')[0],
          act: () => talk(n)
        };
      }
    });
    const o = dgNear();
    if (o && o.d < bd) {
      bd = o.d;
      best = o;
    }
  }
  store.nearAction = best;
  const pr = $('prompt');
  pr.style.display = best ? 'block' : 'none';
  if (best) pr.textContent = best.t;
}

/** HUD por quadro: status, chefe, minimapa e barras de vida/escudo/XP. */
export function updateHud(dt, rdt) {
  uiUpd(rdt, dt);
  if ((store.minimapTimer -= rdt) <= 0) {
    store.minimapTimer = .25;
    drawMM();
  }
  $('hpf').style.width = Math.max(0, store.hp / store.maxHp * 100) + '%';
  $('shf').style.width = Math.min(100, store.barrierShield / store.maxHp * 100) + '%';
  $('hpt').textContent = Math.max(0, Math.ceil(store.hp)) + '/' + store.maxHp;
  $('xpf').style.width = (store.level >= MAXL ? 100 : Math.min(100, store.xp / xpNext() * 100)) + '%';
}

/** Liga a UI aos eventos emitidos pela simulação. */
export function installHudListeners() {
  bus.on('ui:toast', p => toast(p.text, p.color));
  bus.on('ui:banner', p => banner(p.title, p.subtitle));
  bus.on('ui:refresh', () => hud());
  bus.on('ui:shopSay', p => say(p.text));
  bus.on('ui:fade', () => fade());
  bus.on('ui:openShop', p => openShop(p.shop));
  bus.on('ui:talk', p => talk(p.npc));
  bus.on('ui:panelRefresh', p => (p.panel == 'character' ? chrDraw() : p.panel == 'bag' ? bagDraw() : drawShop()));
}
