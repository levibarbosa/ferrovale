// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { bus } from '../../core/EventBus';
import { store } from '../../core/GameStore';
import { ri, rnd } from '../../core/Random';
import { save } from '../../core/SaveManager';
import { BIOME_SPAWNS } from '../../data/enemies/spawn-tables.data';
import { MATERIAL_SHORT_NAMES } from '../../data/items/materials.data';
import { NMS, VK } from '../../data/world/npcs.data';
import { DY, mkNPC, sh } from '../../presentation/EntityRenderer';
import { scene, spr } from '../../presentation/SceneManager';
import { T2 } from '../../presentation/art/PixelCanvas';
import { PG3, cartC } from '../../presentation/world/DungeonBuilder';
import { add3, chest3, glowC, openLid } from '../../presentation/world/Props3D';
import { NP } from '../../presentation/world/Village';
import { mercPow } from '../ai/AllySystem';
import { mkMon, pickW } from '../ai/BehaviorRunner';
import { MT, NMT } from '../ai/Bestiary';
import { gainXp, mdg } from '../combat/CombatSystem';
import { dmgNow, xpNext } from '../combat/DamageCalculator';
import { bagFits, cnt, own } from '../inventory/InventorySystem';
import { ALL, GEAR2, INV, LOOT, RARE } from '../inventory/ItemCatalog';
import { giveRare, rollRare } from '../inventory/LootSystem';
import { earlySave } from '../persistence/SaveGame';
import { findPath, freeNear, nhit } from '../physics/MovementSystem';
import { biome, danger } from './ChunkGenerator';
import { HST } from './Housing';
import { hit } from './SpatialGrid';
export const WCH = [];
export const ALT = [];
export let USED;
function evSpot(r0, r1) {
  for (let i = 0; i < 24; i++) {
    const a = rnd() * 6.28,
      r = r0 + rnd() * (r1 - r0),
      x = store.playerX + Math.cos(a) * r,
      z = store.playerZ + Math.sin(a) * r;
    if (Math.hypot(x, z) > 36 && !hit(x, z) && !nhit(x, z) && findPath(store.playerX, store.playerZ, x, z)) return [x, z];
  }
  return null;
}
function mkElite(ty, x, z, L, col) {
  const cv = {
      x,
      z,
      lv: L,
      roam: 1
    },
    m = mkMon(ty, cv, x, z),
    q = MT[ty];
  m.el = 1;
  m.ac = col;
  if (q.knight) {
    m.hp = m.mhp = Math.round((dmgNow() + mercPow() * .7) * 34 + m.lv * 8);
    m.dm = Math.max(2, Math.round(store.maxHp * .15));
    m.gv = Math.round(45 * store.level + 30 * L);
    m.xpv = Math.round(xpNext() * .3);
    m.nm = 'Cavaleiro Negro';
  } else {
    m.hp = m.mhp = Math.round(Math.max(m.hp * 4, (dmgNow() + mercPow() * .7) * 18));
    m.dm = Math.round(mdg(m) * 1.6);
    m.nm = 'Campeão ' + NMT[ty];
    m.m.scale.multiplyScalar(1.35);
  }
  const a = new THREE.Mesh(PG3, new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: col,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: .5
  }));
  a.rotation.x = -Math.PI / 2;
  a.renderOrder = -1;
  scene.add(a);
  m.aura = a;
  const e = document.createElement('div');
  e.className = 'bb el';
  e.textContent = m.nm + ' · Nv ' + m.lv;
  document.body.appendChild(e);
  m.tag = e;
  return m;
}
function spawnMerch(x, z, L) {
  const nm = NMS[ri(NMS.length)],
    it = [LOOT[1], LOOT[2], LOOT[0], ALL.find(i => i.id == 'scroll')];
  if (L >= 2) it.push(GEAR2[ri(3)]);
  const ra = RARE.filter(i => i.s || !own[i.id]);
  if (ra.length && rnd() < .6) it.push(ra[ri(ra.length)]);
  const n = mkNPC([nm + ', o Mercador Viajante', {
    body: '#7a2a5a',
    belt: '#f4c542',
    boot: '#3a2a1a',
    skin: '#dba077',
    hair: '#2a1a0e',
    apron: '#c8a040',
    cape: '#4a1a5a'
  }, ['Mercadorias raras de terras distantes!'], 0, 0], [x - 3, z - 2, x + 3, z + 2], [x, z]);
  n.ttl = 150;
  n.shop = {
    name: 'CARAVANA DE ' + nm.toUpperCase(),
    who: 'o Mercador',
    buyM: .95,
    sellM: .7,
    hi: 'Viajo muito e paro pouco. Aproveite enquanto estou aqui!',
    items: it
  };
  NP.push(n);
  bus.emit('fx:burst', {
    x: x,
    y: 1,
    z: z,
    count: 16,
    color: '#ffd84a',
    speed: 2,
    up: 3,
    life: .8
  });
}
export function startEv() {
  const u = rnd(),
    L = danger(store.playerX, store.playerZ);
  if (u < .32) {
    const p = evSpot(9, 13);
    if (!p) return;
    mkElite(17, p[0], p[1], L, '#a040ff');
    bus.emit('ui:banner', {
      title: 'EMBOSCADA!',
      subtitle: 'Um Cavaleiro Negro bloqueia o caminho'
    });
    bus.emit('fx:shake', { set: .3 });
  } else if (u < .6) {
    const p = evSpot(12, 16);
    if (!p) return;
    const ty = pickW(BIOME_SPAWNS[biome(p[0], p[1])], L);
    mkElite(ty, p[0], p[1], L, '#ff5040');
    bus.emit('ui:banner', {
      title: 'CAMPEÃO À VISTA',
      subtitle: 'Um ' + NMT[ty].toLowerCase() + ' colossal ronda a área'
    });
  } else if (u < .8) {
    const p = evSpot(6, 9);
    if (!p) return;
    spawnMerch(p[0], p[1], L);
    bus.emit('ui:banner', {
      title: 'CARAVANA',
      subtitle: 'Um mercador viajante parou por perto'
    });
  } else {
    const p = evSpot(18, 26);
    if (!p) return;
    const c = {
      x: p[0],
      z: p[1],
      lv: L,
      m: add3(chest3(p[0], p[1] + .3)),
      s: sh(p[0], p[1] + .05, 1.1, .5, .3)
    };
    WCH.push(c);
    for (let i = 0; i < 2; i++) {
      const q = freeNear(p[0] + (rnd() - .5) * 4, p[1] + (rnd() - .5) * 4, 2);
      mkMon(pickW(BIOME_SPAWNS[biome(p[0], p[1])], L), {
        x: p[0],
        z: p[1],
        lv: L,
        roam: 1
      }, q[0], q[1]);
    }
    bus.emit('ui:banner', {
      title: 'TESOURO PERDIDO',
      subtitle: 'Um baú pisca no radar'
    });
  }
}
export function openW(c) {
  const i = WCH.indexOf(c);
  if (i < 0) return;
  const L = c.lv;
  if (!c.lt) {
    const ms = ['ore', 'bone', 'fang', 'wing', 'goo', 'silk', 'pelt', 'ecto', 'tome'];
    c.lt = [];
    for (let k = 0; k < 3; k++) c.lt.push([ms[ri(ms.length)], 1 + ri(3)]);
    if (rnd() < .5) c.lt.push(['gem', 1]);
  }
  const add = {};
  for (const [id, q] of c.lt) add[id] = (add[id] | 0) + q;
  if (!bagFits(add)) {
    bus.emit('ui:toast', {
      text: 'Inventário cheio! O baú continua aqui · libere espaço',
      color: '#ffb040'
    });
    return;
  }
  WCH.splice(i, 1);
  const g = Math.round((60 + ri(60)) * L * (own.crown ? 1.25 : 1));
  store.gold += g;
  bus.emit('fx:floatText', {
    x: c.x,
    z: c.z,
    text: '+' + g + ' G',
    color: '#f4c542'
  });
  c.lt.forEach(([id, q], k) => {
    own[id] = cnt(id) + q;
    if (id != 'gem') bus.emit('fx:floatText', {
      x: c.x,
      z: c.z - .5 - k * .5,
      text: '+' + q + ' ' + MATERIAL_SHORT_NAMES[id],
      color: '#c8ffc8'
    });
  });
  if (rnd() < .3) giveRare(rollRare(.15 + L * .03), c.x, c.z - .5);
  bus.emit('fx:burst', {
    x: c.x,
    y: .6,
    z: c.z,
    count: 24,
    color: '#ffe066',
    speed: 2.5,
    up: 3.5,
    life: .8
  });
  openLid(c.m);
  bus.emit('audio:sfx', {
    id: 'chest'
  });
  DY.push({
    m: c,
    t: -1.2,
    sy: c.m.scale.y
  });
  gainXp(Math.max(15 * L, xpNext() * .06));
  bus.emit('ui:refresh', {});
  save();
}
export function useAlt(a) {
  if (a.used) return;
  a.used = 1;
  USED.add(a.key);
  a.m.visible = a.gl.visible = false;
  const L = danger(a.x, a.z),
    u = rnd();
  if (u < .3) {
    store.hp = store.maxHp;
    store.poisonTime = 0;
    bus.emit('ui:toast', {
      text: 'Bênção: vida restaurada!',
      color: '#7dff7d'
    });
  } else if (u < .55) {
    store.furyTime = 60;
    bus.emit('ui:toast', {
      text: 'Bênção da fúria: +50% de dano por 60s',
      color: '#ffa040'
    });
  } else if (u < .8) {
    bus.emit('ui:toast', {
      text: 'Bênção da sabedoria!',
      color: '#9ad0ff'
    });
    gainXp(Math.max(25 * L, xpNext() * .12));
  } else {
    const g = 40 * L;
    store.gold += g;
    bus.emit('fx:floatText', {
      x: store.playerX,
      z: store.playerZ,
      text: '+' + g + ' G',
      color: '#f4c542'
    });
    bus.emit('ui:toast', {
      text: 'Oferendas antigas!',
      color: '#f4c542'
    });
  }
  bus.emit('ui:refresh', {});
  save();
}
function spawnVisitor(x, z, ki) {
  const K = VK[ki],
    nm = NMS[ri(NMS.length)];
  let it = K.ids.map(id => INV.find(i => i.id == id));
  if (ki == 2) {
    const ra = RARE.filter(i => i.s || !own[i.id]);
    for (let i = 0; i < 2 && ra.length; i++) it.push(ra.splice(ri(ra.length), 1)[0]);
    if (!it.length) it = [LOOT[0]];
  }
  const [a, b] = freeNear(x, z, 1.5),
    n = mkNPC([nm + ', ' + K.t.charAt(0) + K.t.slice(1).toLowerCase() + ' Viajante', {
      body: ['#5a5a6a', '#6a3f8a', '#7a2a5a', '#8a6a2a'][ki],
      belt: '#f4c542',
      boot: '#3a2a1a',
      skin: '#dba077',
      hair: '#2a1a0e',
      apron: '#c8a040',
      cape: '#4a1a5a'
    }, ['De passagem!'], 0, 0], [a - 1.2, b - 1, a + 1.2, b + 1], [a, b]);
  n.ttl = 180;
  n.shop = {
    name: K.t + ' VIAJANTE · ' + nm.toUpperCase(),
    who: 'o Mercador',
    buyM: K.m,
    sellM: .7,
    hi: 'Fico pouco tempo por aqui. Dê uma olhada!',
    items: it
  };
  const cm = spr(cartC, a + 1.6, b - .5),
    cs = sh(a + 1.6, b - .4, 1.4, .6, .3);
  n.ex = [cm, cs];
  NP.push(n);
  bus.emit('fx:burst', {
    x: a,
    y: 1,
    z: b,
    count: 16,
    color: '#ffd84a',
    speed: 2,
    up: 3,
    life: .8
  });
  return n;
}
export function spawnVisitors() {
  const ki = ri(4),
    near = (x, z) => Math.hypot(store.playerX - x, store.playerZ - z) < 60;
  if (!NP.some(n => n.ttl !== undefined && Math.hypot(n.x - 4.2, n.z + .4) < 4)) {
    spawnVisitor(4.2, -.4, ki);
    if (near(0, 0)) bus.emit('ui:banner', {
      title: 'CARAVANA EM FERROVALE',
      subtitle: VK[ki].t.charAt(0) + VK[ki].t.slice(1).toLowerCase() + ' na praça por 3 minutos'
    });else bus.emit('ui:toast', {
      text: 'Uma caravana chegou em Ferrovale',
      color: '#ffd84a'
    });
  }
  const B = store.baseHouseKey && store.baseHouseKey[0] != 'v' && HST[store.baseHouseKey];
  if (B && near(B.x, B.z)) {
    const k2 = (ki + 1 + ri(3)) % 4;
    spawnVisitor(B.x + 2.4, B.z + .8, k2);
    bus.emit('ui:banner', {
      title: 'VISITA NA SUA CASA',
      subtitle: 'Um ' + VK[k2].t.toLowerCase() + ' parou na sua porta'
    });
  }
}
/* mercenários */

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  USED = new Set(earlySave && earlySave.used || []);
}
