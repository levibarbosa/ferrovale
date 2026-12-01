// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { gameLoop } from '../core/GameLoop';
import { store } from '../core/GameStore';
import { JOY, bufferAction, keys } from '../core/InputManager';
import { CFG } from '../core/SaveManager';
import { mkm } from '../presentation/EntityRenderer';
import { PS, ROT, VPH, VPW, cam, ptr, setZoom, v3 } from '../presentation/SceneManager';
import { NP } from '../presentation/world/Village';
import { MON } from '../simulation/ai/BehaviorRunner';
import { atk, attackFacing } from '../simulation/combat/CombatSystem';
import { USE, useById, useItem } from '../simulation/inventory/InventorySystem';
import { shops } from '../simulation/inventory/ItemCatalog';
import { DA, goTo, stop } from '../simulation/physics/MovementSystem';
import { CAVES, inD } from '../simulation/world/Dungeon';
import { HOUSES } from '../simulation/world/Housing';
import { ALT, WCH } from '../simulation/world/WorldEvents';
import { $ } from './dom';
import { UIZ, fsTog } from './hud/HudController';
import { bagClose, bagDraw, bagOpen } from './inventory/BackpackGrid';
import { chrClose, chrOpen } from './panels/CharacterPanel';
import { closeDl, nextDl } from './panels/DialogBox';
import { MZ, mapClose, mapDraw, mapOpen } from './panels/MapPanel';
import { PORD, pClose, pDraw, pOpen } from './panels/PausePanel';
import { L, buy, close, cur, drawShop } from './panels/ShopPanel';

let rcst;
let pln;
let gp;

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  addEventListener('keydown', e => {
    const k = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(k) || store.openPanel) e.preventDefault();
    if (store.openPanel == 2) {
      if (k == 'KeyE' || k == 'Enter' || k == 'Space') nextDl();else if (k == 'Escape') closeDl();
      return;
    }
    if (store.openPanel == 7) {
      if (k == 'Escape' || k == 'KeyM') mapClose();else if (k == 'Equal' || k == 'NumpadAdd') {
        store.mapZoomIdx = Math.min(MZ.length - 1, store.mapZoomIdx + 1);
        mapDraw();
      } else if (k == 'Minus' || k == 'NumpadSubtract') {
        store.mapZoomIdx = Math.max(0, store.mapZoomIdx - 1);
        mapDraw();
      }
      return;
    }
    if (store.openPanel == 6) {
      if (k == 'Escape' || k == 'KeyI' || k == 'KeyB') bagClose();else if (k == 'Tab') {
        store.bagFilter = (store.bagFilter + 1) % 4;
        bagDraw();
      }
      return;
    }
    if (k == 'KeyF' && !store.openPanel) {
      fsTog();
      return;
    }
    if (k == 'Equal' || k == 'NumpadAdd') {
      setZoom(.1);
      return;
    }
    if (k == 'Minus' || k == 'NumpadSubtract') {
      setZoom(-.1);
      return;
    }
    if (store.openPanel == 5) {
      if (k == 'Escape' || k == 'KeyP') pClose();else if (k == 'ArrowRight' || k == 'Tab') {
        store.pauseTab = PORD[(PORD.indexOf(store.pauseTab) + 1) % PORD.length];
        pDraw();
      } else if (k == 'ArrowLeft') {
        store.pauseTab = PORD[(PORD.indexOf(store.pauseTab) + PORD.length - 1) % PORD.length];
        pDraw();
      }
      return;
    }
    if (store.openPanel == 4) {
      if (k == 'Escape' || k == 'KeyC') chrClose();
      return;
    }
    if (store.openPanel) {
      if (k == 'Escape' || k == 'KeyE') {
        close();
        return;
      }
      const n = L().length || 1;
      if (k == 'ArrowUp' || k == 'KeyW') store.shopSel = (store.shopSel + n - 1) % n;else if (k == 'ArrowDown' || k == 'KeyS') store.shopSel = (store.shopSel + 1) % n;else if (k == 'Tab') {
        if (cur.cust) {
          cur.cust.tab && cur.cust.tab();
        } else store.shopMode = (store.shopMode + 1) % (cur.rec ? 3 : 2);
        store.shopSel = 0;
      } else if (k == 'Enter' || k == 'Space') {
        buy();
        return;
      }
      drawShop();
      return;
    }
    keys[k] = 1;
    if (k == 'Escape' || k == 'KeyP') {
      pOpen();
      return;
    }
    if (k == 'KeyI' || k == 'KeyB') {
      bagOpen();
      return;
    }
    if (k == 'KeyM') {
      mapOpen();
      return;
    }
    if (/^Digit[0-9]$/.test(k)) {
      const id = store.hotbarDisplay[(+k.slice(5) + 9) % 10];
      if (id) {
        if (USE[id]) useById(id);else {
          store.bagSelected = id;
          bagOpen();
        }
      }
      return;
    }
    if (k == 'KeyE' && store.nearAction) store.nearAction.act();
    if (k == 'KeyR') useItem();
    if (k == 'KeyC') chrOpen();
    if (k == 'Space' && !attackFacing()) bufferAction('attack', .15); // input buffering: golpe sai assim que a recarga acabar
    if (k == 'KeyQ') useById('speed');
  });
  addEventListener('keyup', e => {
    keys[e.code] = 0;
  });
  addEventListener('blur', () => {
    for (const k in keys) keys[k] = 0;
    if (!store.openPanel) pOpen();
  });
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  rcst = new THREE.Raycaster();
  pln = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  gp = new THREE.Vector3();
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  $('game-canvas').addEventListener('pointerdown', e => {
    if (store.openPanel || e.button > 0) return;
    const [W, H] = ptr(e);
    rcst.setFromCamera(new THREE.Vector2(W / VPW() * 2 - 1, 1 - H / VPH() * 2), cam);
    if (!rcst.ray.intersectPlane(pln, gp)) return;
    let bt = null,
      bd = 17 * Math.max(PS, 2);
    const chk = (o, t) => {
      v3.set(o.x, 1.1, o.z).project(cam);
      const d = Math.hypot((v3.x * .5 + .5) * VPW() - W, (-v3.y * .5 + .5) * VPH() - H);
      if (d < bd) {
        bd = d;
        bt = {
          t,
          o
        };
      }
    };
    NP.forEach(n => n.inside || chk(n, 'n'));
    MON.forEach(m => chk(m, 'm'));
    if (inD) {
      store.dungeon.chests.forEach(c => c.open || chk(c, 'c'));
      (store.dungeon.fur || []).forEach(f => chk(f, 'f'));
    } else WCH.forEach(c => chk(c, 'w'));
    if (!bt && inD) {
      const P2 = [[store.dungeon.ex, store.dungeon.ez]].concat(store.dungeon.exitP ? [store.dungeon.exitP] : []).find(p => Math.hypot(gp.x - p[0], gp.z - p[1]) < 1.3);
      if (P2) bt = {
        t: 'p',
        x: P2[0],
        z: P2[1] + .9
      };
    }
    if (!bt && !inD) {
      const c = CAVES.find(c => Math.abs(gp.x - c.x) < 3 && gp.z > c.z - 1.4 && gp.z < c.z + 1.4);
      if (c) bt = {
        t: 'd',
        c,
        x: c.x,
        z: c.z + 1.8
      };else {
        const a = ALT.find(a => !a.used && Math.abs(gp.x - a.x) < 1.2 && Math.abs(gp.z - a.z) < 1.2);
        if (a) bt = {
          t: 'a',
          a,
          x: a.x,
          z: a.z + 1.3
        };else {
          const hh = HOUSES.find(h => Math.hypot(gp.x - h.dx, gp.z - h.dz + .7) < 1.5);
          if (hh) bt = {
            t: 'h',
            h: hh,
            x: hh.dx,
            z: hh.dz
          };
        }
      }
    }
    if (!bt) {
      const s = shops.find(s => gp.x > s.cx - s.hw && gp.x < s.cx + s.hw && gp.z > s.fz - (s.cz == null ? 4.2 : 2.25) && gp.z < s.fz);
      if (s) bt = {
        t: 's',
        s,
        x: Math.max(s.cx - s.hw + .6, Math.min(s.cx + s.hw - .6, gp.x)),
        z: s.fz + 1
      };
    }
    if (bt && (bt.t == 's' || bt.t == 'd' || bt.t == 'a' || bt.t == 'p' || bt.t == 'h')) goTo(bt.x, bt.z, bt);else if (bt) goTo(bt.o.x, bt.o.z, bt);else {
      goTo(gp.x, gp.z, null);
      mkm.position.set(gp.x, .06, gp.z);
      store.clickMarkerTime = .6;
    }
  });
  /* itens usáveis */
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot4() {
  document.addEventListener && document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      for (const k in keys) keys[k] = 0;
      if (!store.openPanel) pOpen();
    } else gameLoop.resetClock();
  });
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot5() {
  {
    const J = $('joy'),
      K = J.firstChild,
      XY = (x, y) => ROT ? [y, innerWidth - x] : [x, y];
    let C = [0, 0],
      RR = 40;
    const mv = e => {
      const [a, b] = XY(e.clientX, e.clientY);
      let dx = (a - C[0]) / RR,
        dy = (b - C[1]) / RR;
      const m = Math.hypot(dx, dy);
      if (m > 1) {
        dx /= m;
        dy /= m;
      }
      JOY.x = dx;
      JOY.y = dy;
      K.style.transform = 'translate(' + dx * RR * .62 / UIZ[CFG.uiz] + 'px,' + dy * RR * .62 / UIZ[CFG.uiz] + 'px)';
    };
    const end = e => {
      if (e.pointerId !== JOY.id) return;
      JOY.a = 0;
      JOY.x = JOY.y = 0;
      JOY.id = null;
      K.style.transform = '';
      J.classList.remove('on');
    };
    J.addEventListener('pointerdown', e => {
      if (store.openPanel) return;
      e.preventDefault();
      e.stopPropagation();
      const r = J.getBoundingClientRect();
      C = XY(r.left + r.width / 2, r.top + r.height / 2);
      RR = Math.max(r.width, r.height) / 2;
      JOY.a = 1;
      JOY.id = e.pointerId;
      J.classList.add('on');
      try {
        J.setPointerCapture(e.pointerId);
      } catch (_) {}
      stop();
      mv(e);
    });
    J.addEventListener('pointermove', e => {
      if (e.pointerId === JOY.id) mv(e);
    });
    J.addEventListener('pointerup', end);
    J.addEventListener('pointercancel', end);
    $('bAtk').addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      if (!store.openPanel) atk(Math.atan2(DA[store.playerDir][1], DA[store.playerDir][0]));
    });
  }
  /* loop */
}
