// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { bus } from '../../core/EventBus';
import { store } from '../../core/GameStore';
import { ri, rnd } from '../../core/Random';
import { MATERIAL_SHORT_NAMES } from '../../data/items/materials.data';
import { THN } from '../../data/world/dungeons.data';
import { updChunks } from '../../presentation/ChunkRenderer';
import { rmSp, sh } from '../../presentation/EntityRenderer';
import { YAW, dsp, scene, spr } from '../../presentation/SceneManager';
import { PG4, genDG, pgm, portalC } from '../../presentation/world/DungeonBuilder';
import { buildInt } from '../../presentation/world/InteriorBuilder';
import { add3, chest3, openLid } from '../../presentation/world/Props3D';
import { MER, mercTp } from '../ai/AllySystem';
import { MON, mkMon } from '../ai/BehaviorRunner';
import { clearPJ, gainXp } from '../combat/CombatSystem';
import { xpNext } from '../combat/DamageCalculator';
import { bagFits, give, own } from '../inventory/InventorySystem';
import { PK, giveRare, rollRare } from '../inventory/LootSystem';
import { freeNear, stop } from '../physics/MovementSystem';
import { WB } from './ChunkGenerator';
import { CLRC } from './Housing';
import { dwalls, hit } from './SpatialGrid';
export let inD = 0;
export const CAVES = [];
/* dungeons */
export const DX0 = 60000;
export const DZ0 = 60000;
export const CS = 2;
export function mkChest(x, z, big) {
  const c = {
    x,
    z,
    big,
    open: 0,
    lv: store.dungeon.lv,
    m: add3(chest3(x, z + .3, big)),
    s: sh(x, z + .05, 1.1, .5, .3)
  };
  store.dungeon.chests.push(c);
  return c;
}
export function openChest(c) {
  if (c.open) return;
  if (!c.mim) {
    if (!c.lt) {
      const ms = ['ore', 'bone', 'fang', 'wing', 'goo', 'silk', 'ecto'];
      c.lt = [];
      for (let i = 0, n = c.big ? 3 : 1 + ri(2); i < n; i++) c.lt.push([ms[ri(ms.length)], 1 + ri(2) + (c.big ? 1 : 0)]);
      if (c.big || rnd() < .12) c.lt.push(['gem', 1]);
    }
    const add = {};
    for (const [id, q] of c.lt) add[id] = (add[id] | 0) + q;
    if (!c.big && !bagFits(add)) {
      bus.emit('ui:toast', {
        text: 'Inventário cheio! O baú continua aqui · libere espaço',
        color: '#ffb040'
      });
      return;
    }
  }
  c.open = 1;
  if (c.mim) {
    rmSp(c);
    const i = store.dungeon.chests.indexOf(c);
    if (i >= 0) store.dungeon.chests.splice(i, 1);
    const m = mkMon(13, {
      x: c.x,
      z: c.z,
      lv: store.dungeon.lv
    }, c.x, c.z);
    m.dg = 1;
    m.cd = .6;
    bus.emit('fx:floatText', {
      x: c.x,
      z: c.z,
      text: 'MÍMICO!',
      color: '#ff6060'
    });
    bus.emit('ui:toast', {
      text: 'Era um MÍMICO!',
      color: '#ff6060'
    });
    return;
  }
  openLid(c.m);
  bus.emit('audio:sfx', {
    id: 'chest'
  });
  const cm = own.crown ? 1.25 : 1,
    g = Math.round((15 + ri(30)) * c.lv * (c.big ? 4 : 1) * cm);
  store.gold += g;
  bus.emit('fx:floatText', {
    x: c.x,
    z: c.z,
    text: '+' + g + ' G',
    color: '#f4c542'
  });
  c.lt.forEach(([id, q], i) => {
    give(id, q);
    bus.emit('fx:floatText', {
      x: c.x,
      z: c.z - (id == 'gem' ? 2 : .5 + i * .5),
      text: id == 'gem' ? '+Gema Rubra' : '+' + q + ' ' + MATERIAL_SHORT_NAMES[id],
      color: id == 'gem' ? '#ff7aa8' : '#c8ffc8'
    });
  });
  if (rnd() < (c.big ? .4 : .05)) giveRare(rollRare(c.big ? .35 : 0), c.x, c.z - .5);
  gainXp(Math.max(12 * c.lv * (c.big ? 4 : 1), xpNext() * (c.big ? .12 : .03)) * cm);
}
export function bossDown(m) {
  if (!store.dungeon || store.dungeon.boss !== m) return;
  CLRC[cKey(store.dungeon.ret)] = store.playTime;
  store.dungeon.boss = null;
  store.dungeonsCleared++;
  const [x, z] = freeNear(m.x, m.z + .8, 2);
  mkChest(x, z, 1);
  let qx, qz;
  for (let i = 0; i < 12; i++) {
    [qx, qz] = freeNear(m.x + 2, m.z - .6, 3 + i * .3);
    if (!hit(qx, qz + .6)) break;
  }
  if (hit(qx, qz + .6) && !hit(m.x, m.z - .6) && !hit(m.x, m.z)) {
    qx = m.x;
    qz = m.z - .6;
  }
  const pt = spr(portalC, qx, qz),
    pgl = new THREE.Mesh(PG4, pgm);
  pgl.position.set(qx, 1.4, qz + .1);
  pgl.rotation.y = YAW;
  pgl.renderOrder = 3;
  scene.add(pgl);
  store.dungeon.objs.push(pt, pgl);
  store.dungeon.exitP = [qx, qz];
  bus.emit('fx:burst', {
    x: qx,
    y: 1,
    z: qz,
    count: 30,
    color: '#8fd0ff',
    speed: 2.5,
    up: 3,
    life: 1
  });
  bus.emit('ui:banner', {
    title: 'CHEFE DERROTADO',
    subtitle: 'Um portal de retorno se abriu na sala'
  });
  gainXp(Math.max(40 * store.dungeon.lv, xpNext() * .2));
}
export function enterDungeon(c) {
  if (inD || store.openPanel) return;
  stop();
  bus.emit('ui:fade', {});
  bus.emit('audio:sfx', {
    id: 'warp'
  });
  clearPJ();
  inD = 1;
  genDG(c);
  store.playerX = store.dungeon.sx;
  store.playerZ = store.dungeon.sz;
  store.camX = store.playerX;
  store.camZ = store.playerZ;
  store.camPrevX = store.playerX;
  store.camPrevZ = store.playerZ;
  store.camLookX = store.camLookZ = 0;
  store.boundX0 = DX0;
  store.boundX1 = DX0 + store.dungeonW * CS;
  store.boundZ0 = DZ0;
  store.boundZ1 = DZ0 + store.dungeonH * CS;
  bus.emit('ui:toast', {
    text: THN[store.dungeon.th].toUpperCase() + ' · Nv ' + c.lv + ' · derrote o chefe!',
    color: '#ffe066'
  });
  mercTp();
}
export function exitD() {
  if (!inD) return;
  bus.emit('ui:fade', {});
  bus.emit('audio:sfx', {
    id: store.dungeon && store.dungeon.ho ? 'door' : 'warp'
  });
  clearPJ();
  for (const o of store.dungeon.objs) {
    scene.remove(o);
    o.traverse(dsp);
  }
  store.dungeon.chests.forEach(rmSp);
  for (let i = PK.length - 1; i >= 0; i--) if (PK[i].dg) {
    scene.remove(PK[i].m, PK[i].s);
    PK.splice(i, 1);
  }
  for (let i = MON.length - 1; i >= 0; i--) if (MON[i].dg) {
    rmSp(MON[i]);
    MON.splice(i, 1);
  }
  dwalls.length = 0;
  store.dungeonWallGrid = null;
  const r = store.dungeon.ret,
    wasHo = store.dungeon.ho;
  inD = 0;
  store.dungeon = null;
  store.boundX0 = -WB;
  store.boundX1 = WB;
  store.boundZ0 = -WB;
  store.boundZ1 = WB;
  stop();
  store.playerX = r.x;
  store.playerZ = r.z + 2.6;
  store.camX = store.playerX;
  store.camZ = store.playerZ;
  store.camPrevX = store.playerX;
  store.camPrevZ = store.playerZ;
  store.camLookX = store.camLookZ = 0;
  updChunks(1);
  if (!wasHo || MER.some(c => c.ko <= 0 && Math.hypot(c.x - store.playerX, c.z - store.playerZ) > 8)) mercTp();
}
export function enterInterior(o) {
  if (inD || store.openPanel) return;
  stop();
  bus.emit('ui:fade', {});
  bus.emit('audio:sfx', {
    id: 'door'
  });
  clearPJ();
  {
    let n = 0;
    MER.forEach((c, i) => {
      if (c.ko > 0) return;
      const [a, b] = freeNear(o.door[0] + (i - 1) * 1.1, o.door[1] + 1.6, 1.4);
      c.x = a;
      c.z = b;
      c.path = 0;
      c.tg = null;
      c.m.position.set(a, 0, b);
      c.s.position.set(a, .03, b);
      n++;
    });
    if (n) bus.emit('ui:toast', {
      text: n > 1 ? 'Seus mercenários esperam do lado de fora' : 'Seu mercenário espera do lado de fora',
      color: '#c8b8a0'
    });
  }
  inD = 1;
  buildInt(o);
  store.playerX = store.dungeon.sx;
  store.playerZ = store.dungeon.sz;
  store.camX = store.playerX;
  store.camZ = store.playerZ;
  store.camPrevX = store.playerX;
  store.camPrevZ = store.playerZ;
  store.camLookX = store.camLookZ = 0;
  store.boundX0 = DX0;
  store.boundX1 = DX0 + store.dungeonW * CS;
  store.boundZ0 = DZ0;
  store.boundZ1 = DZ0 + store.dungeonH * CS;
}
/* moradia, prefeitura, caravanas */
const cKey = c => Math.round(c.x) + ',' + Math.round(c.z);
export const caveClr = c => {
  const t = CLRC[cKey(c)];
  return t !== undefined && store.playTime - t < 400;
};
