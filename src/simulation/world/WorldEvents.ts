// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import * as THREE from 'three';
import { ri, rnd } from '../../core/Random';
import { SVD, save } from '../../core/SaveManager';
import { MT, NMT, RPOOL } from '../../data/enemies/forest-mobs.data';
import { MN } from '../../data/items/materials.data';
import { NMS, VK } from '../../data/world/npcs.data';
import { DY, mkNPC, sh } from '../../presentation/EntityRenderer';
import { scene, spr } from '../../presentation/SceneManager';
import { T2 } from '../../presentation/art/PixelCanvas';
import { AU } from '../../presentation/audio/SynthAudioEngine';
import { RMO } from '../../presentation/feedback/HitFeedbackSystem';
import { FT, burst } from '../../presentation/feedback/ParticlePool';
import { PG3, cartC } from '../../presentation/world/DungeonBuilder';
import { add3, chest3, glowC, openLid } from '../../presentation/world/Props3D';
import { NP } from '../../presentation/world/Village';
import { mercPow } from '../ai/AllySystem';
import { mkMon, pickW } from '../ai/BehaviorRunner';
import { gainXp, mdg } from '../combat/CombatSystem';
import { dmgNow, xpNext } from '../combat/DamageCalculator';
import { bagFits, cnt, own } from '../inventory/InventorySystem';
import { ALL, GEAR2, INV, LOOT, RARE } from '../inventory/ItemCatalog';
import { giveRare, rollRare } from '../inventory/LootSystem';
import { findPath, freeNear, nhit } from '../physics/MovementSystem';
import { biome, danger } from './ChunkGenerator';
import { HST } from './Housing';
import { hit } from './SpatialGrid';
import { banner, hud, toast } from '../../ui/hud/HudController';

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
  burst(x, 1, z, 16, '#ffd84a', 2, 3, .8);
}
export function startEv() {
  const u = rnd(),
    L = danger(store.playerX, store.playerZ);
  if (u < .32) {
    const p = evSpot(9, 13);
    if (!p) return;
    mkElite(17, p[0], p[1], L, '#a040ff');
    banner('EMBOSCADA!', 'Um Cavaleiro Negro bloqueia o caminho');
    if (!RMO) store.shake = .3;
  } else if (u < .6) {
    const p = evSpot(12, 16);
    if (!p) return;
    const ty = pickW(RPOOL[biome(p[0], p[1])], L);
    mkElite(ty, p[0], p[1], L, '#ff5040');
    banner('CAMPEÃO À VISTA', 'Um ' + NMT[ty].toLowerCase() + ' colossal ronda a área');
  } else if (u < .8) {
    const p = evSpot(6, 9);
    if (!p) return;
    spawnMerch(p[0], p[1], L);
    banner('CARAVANA', 'Um mercador viajante parou por perto');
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
      mkMon(pickW(RPOOL[biome(p[0], p[1])], L), {
        x: p[0],
        z: p[1],
        lv: L,
        roam: 1
      }, q[0], q[1]);
    }
    banner('TESOURO PERDIDO', 'Um baú pisca no radar');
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
    toast('Inventário cheio! O baú continua aqui · libere espaço', '#ffb040');
    return;
  }
  WCH.splice(i, 1);
  const g = Math.round((60 + ri(60)) * L * (own.crown ? 1.25 : 1));
  store.gold += g;
  FT(c.x, c.z, '+' + g + ' G', '#f4c542');
  c.lt.forEach(([id, q], k) => {
    own[id] = cnt(id) + q;
    if (id != 'gem') FT(c.x, c.z - .5 - k * .5, '+' + q + ' ' + MN[id], '#c8ffc8');
  });
  if (rnd() < .3) giveRare(rollRare(.15 + L * .03), c.x, c.z - .5);
  burst(c.x, .6, c.z, 24, '#ffe066', 2.5, 3.5, .8);
  openLid(c.m);
  AU.sfx('chest');
  DY.push({
    m: c,
    t: -1.2,
    sy: c.m.scale.y
  });
  gainXp(Math.max(15 * L, xpNext() * .06));
  hud();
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
    toast('Bênção: vida restaurada!', '#7dff7d');
  } else if (u < .55) {
    store.furyTime = 60;
    toast('Bênção da fúria: +50% de dano por 60s', '#ffa040');
  } else if (u < .8) {
    toast('Bênção da sabedoria!', '#9ad0ff');
    gainXp(Math.max(25 * L, xpNext() * .12));
  } else {
    const g = 40 * L;
    store.gold += g;
    FT(store.playerX, store.playerZ, '+' + g + ' G', '#f4c542');
    toast('Oferendas antigas!', '#f4c542');
  }
  hud();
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
  burst(a, 1, b, 16, '#ffd84a', 2, 3, .8);
  return n;
}
export function spawnVisitors() {
  const ki = ri(4),
    near = (x, z) => Math.hypot(store.playerX - x, store.playerZ - z) < 60;
  if (!NP.some(n => n.ttl !== undefined && Math.hypot(n.x - 4.2, n.z + .4) < 4)) {
    spawnVisitor(4.2, -.4, ki);
    if (near(0, 0)) banner('CARAVANA EM FERROVALE', VK[ki].t.charAt(0) + VK[ki].t.slice(1).toLowerCase() + ' na praça por 3 minutos');else toast('Uma caravana chegou em Ferrovale', '#ffd84a');
  }
  const B = store.baseHouseKey && store.baseHouseKey[0] != 'v' && HST[store.baseHouseKey];
  if (B && near(B.x, B.z)) {
    const k2 = (ki + 1 + ri(3)) % 4;
    spawnVisitor(B.x + 2.4, B.z + .8, k2);
    banner('VISITA NA SUA CASA', 'Um ' + VK[k2].t.toLowerCase() + ' parou na sua porta');
  }
}
/* mercenários */

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  USED = new Set(SVD && SVD.used || []);
}
