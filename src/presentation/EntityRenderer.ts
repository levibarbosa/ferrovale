// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { store } from '../core/GameStore';
import { ri, rnd } from '../core/Random';
import { MT } from '../data/enemies/forest-mobs.data';
import { COSY, SG, SINY, SMAT, VPH, VPW, YAW, cam, dsp, qp, scene, spr, vv } from './SceneManager';
import { person, sheet } from './art/CharacterSprites';
import { G, R, T2, mk, tx } from './art/PixelCanvas';
import { AU } from './audio/SynthAudioEngine';
import { monVis } from './feedback/HitFeedbackSystem';
import { burst } from './feedback/ParticlePool';
import { PG3 } from './world/DungeonBuilder';
import { GLM } from './world/InteriorBuilder';
import { glowC } from './world/Props3D';
import { NP } from './world/Village';
import { MON } from '../simulation/ai/BehaviorRunner';
import { npcUpd, pick } from '../simulation/ai/NpcBehavior';
import { eq, own } from '../simulation/inventory/InventorySystem';
import { fdir, sdir } from '../simulation/physics/MovementSystem';
import { inD } from '../simulation/world/Dungeon';
import { PH } from '../simulation/world/WorldClock';
import { $ } from '../ui/dom';

let shT;
export const SHM = {};
let SHG;
export const sh = (x, z, w, d, o = .35) => {
  const m = new THREE.Mesh(SHG, SHM[o] || (SHM[o] = Object.assign(new THREE.MeshBasicMaterial({
    map: shT,
    transparent: true,
    opacity: o,
    depthWrite: false
  }), {
    _k: 1
  })));
  m.scale.set(w, d, 1);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, .03, z);
  m.renderOrder = -1;
  store.sceneRoot.add(m);
  return m;
};
let pc;
export let ptex;
export const dress = () => {
  const g = G(pc);
  g.clearRect(0, 0, 64, 192);
  const p = Object.assign(eq('a') == 'mail' ? {
    body: '#dce8f4',
    belt: '#3a5a8a',
    boot: '#5a6a7a',
    skin: '#e8b58a',
    hair: '#5a3418',
    helm: '#eef4fa',
    plume: '#4aa3ff',
    cape: '#2f5aa0',
    arm: 'mail'
  } : eq('a') ? {
    body: '#b4bfcb',
    belt: '#4a2f18',
    boot: '#3a3a46',
    skin: '#e8b58a',
    hair: '#5a3418',
    helm: '#c9d2dc',
    plume: '#c0392b',
    cape: '#a3262a',
    arm: 'plate'
  } : {
    body: '#3f6fb2',
    belt: '#4a2f18',
    boot: '#4a3020',
    skin: '#e8b58a',
    hair: '#5a3418',
    trim: '#d8c8a0'
  }, {
    hs: 'hero',
    sword: eq('w'),
    shield: eq('s')
  });
  for (let d = 0; d < 8; d++) for (let f = 0; f < 4; f++) person(g, f * 16, d * 24, d, f, p);
  ptex.needsUpdate = true;
  const pf = $('pf');
  if (pf) {
    const q = G(pf);
    q.clearRect(0, 0, 16, 16);
    q.drawImage(pc, 0, 0, 16, 15, 0, 2, 16, 15);
  }
};
export let pl;
export let psh;
export function mkNPC([name, pal, lines, gift, react], zone, at) {
  const [x, z] = at || pick(),
    [gx, gz] = at || pick(),
    t = sheet(pal),
    bb = document.createElement('div');
  bb.className = 'bb';
  document.body.appendChild(bb);
  return {
    name,
    lines,
    gift,
    react,
    x,
    z,
    gx,
    gz,
    t,
    bb,
    dir: 0,
    f: 0,
    anim: 0,
    wait: rnd() * 2,
    stuck: 0,
    bt: 0,
    m: spr({
      width: 16,
      height: 24
    }, x, z, t),
    s: sh(x, z, 1.1, .55),
    zone
  };
}
export const DY = [];
export let mkm;
export function rmSp(o) {
  scene.remove(o.m, o.s);
  if (o.aura) {
    scene.remove(o.aura);
    o.aura.material.dispose();
    o.aura = null;
  }
  if (o.tag) {
    o.tag.remove();
    o.tag = null;
  }
  if (!o.m.material) {
    o.m.traverse(dsp);
    return;
  }
  const mt = o.m.material,
    i = SMAT.indexOf(mt);
  if (i >= 0) SMAT.splice(i, 1);
  if (mt.map && mt.map.dispose) mt.map.dispose();
  if (mt.dispose) mt.dispose();
}
/* cor de impacto: cada inimigo guarda a sua tonalidade base na criação; o vermelho só existe enquanto m.fl>0 */
export let pg;
export let plS;
export let plt;

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  /* sombra de contato em pixel art: núcleo escuro + 2 anéis mais claros (borda suave sem desfoque) */
  shT = tx((() => {
    const c = mk(16, 8),
      g = G(c);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) {
      const r = ((x - 7.5) / 8) ** 2 + ((y - 3.5) / 4) ** 2;
      if (r <= 1) R(g, x, y, 1, 1, r < .42 ? '#000' : r < .74 ? 'rgba(0,0,0,.66)' : 'rgba(0,0,0,.34)');
    }
    return c;
  })());
  SHG = Object.assign(new THREE.PlaneGeometry(1, 1), {
    _k: 1
  });
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  pc = mk(64, 192);
  ptex = tx(pc);
  ptex.repeat.set(.25, .125);
  dress();
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  pl = spr({
    width: 16,
    height: 24
  }, store.playerX, store.playerZ, ptex);
  psh = sh(store.playerX, store.playerZ, 1.1, .55);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot4() {
  mkm = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    map: tx((() => {
      const c = mk(16, 16),
        g = G(c);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const r = Math.hypot(x - 7.5, y - 7.5);
        if (r > 5 && r < 7.5) R(g, x, y, 1, 1, '#f4c542');
      }
      return c;
    })()),
    transparent: true,
    depthWrite: false
  }));
  mkm.rotation.x = -Math.PI / 2;
  mkm.renderOrder = 3;
  mkm.visible = false;
  scene.add(mkm);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot5() {
  pg = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 4.5), new THREE.MeshBasicMaterial({
    map: T2(glowC),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: .3
  }));
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot6() {
  plS = new THREE.Mesh(SG, new THREE.MeshBasicMaterial({
    map: ptex,
    alphaTest: .5,
    color: 0x3a2a5a,
    transparent: true,
    opacity: .55,
    depthFunc: THREE.GreaterDepth,
    depthWrite: false
  }));
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot7() {
  plt = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: 0xffb060,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: .2
  }));
}

/** Sincroniza o sprite do jogador (animação, passos, avanço do golpe, luz). Retorna a posição desenhada. */
export function syncPlayer(dt, moving) {
  const f = moving ? (store.playerAnim / (store.speedBoostTime > 0 ? .09 : .13) | 0) % 4 : 0;
  if (moving && (store.footstepTimer -= dt) <= 0) {
    store.footstepTimer = store.speedBoostTime > 0 ? .13 : .24;
    AU.sfx('step');
    burst(store.playerX, .08, store.playerZ + .1, 2, inD ? '#5a5468' : '#8a7a52', .6, .5, .35);
  }
  ptex.offset.set(f * .25, 1 - (store.playerDir + 1) * .125);
  const [sx0, sz0] = qp(store.playerX, store.playerZ),
    lk = Math.max(0, store.lungeTime) / .12,
    sx = sx0 + store.lungeX * .2 * lk * lk,
    sz = sz0 + store.lungeZ * .2 * lk * lk;
  store.lungeTime -= dt;
  if (store.playerHurtSquash > 0) {
    store.playerHurtSquash -= dt;
    pl.scale.set(1.08, 1.5 * .9, 1);
  } else pl.scale.set(1, 1.5, 1);
  pl.position.set(sx, 0, sz);
  psh.position.set(sx, .03, sz);
  const lo = !!own.lantern && !!lantOn;
  pg.visible = lo || !!inD;
  pg.material.opacity = lo ? .3 : .15;
  pg.position.set(sx, 1.1, sz + .2);
  plS.position.copy(pl.position);
  plt.visible = !!inD;
  plt.position.set(sx, .045, sz);
  return [sx, sz];
}

/** Atualiza IA dos aldeões e sincroniza sprites, lampiões e balões de fala. */
export function syncNpcs(dt) {
  NP.forEach(n => {
    if (inD) {
      n.bb.style.display = 'none';
      return;
    }
    if (!store.openPanel) npcUpd(n, dt);
    const [x, z] = qp(n.x, n.z);
    n.m.position.set(x, 0, z);
    n.s.position.set(x, .03, z);
    n.t.offset.set(n.f * .25, 1 - (n.dir + 1) * .125);
    if (n.role == 'guard') {
      if (!n.lp) {
        n.lp = new THREE.Mesh(PG3, GLM);
        n.lp.rotation.y = YAW;
        n.lp.renderOrder = 3;
        scene.add(n.lp);
      }
      n.lp.visible = store.daylight < .38 && !n.inside;
      n.lp.position.set(x, 1.1, z + .2);
    }
    if (n.bt <= 0 && !n.talking && !n.inside && rnd() < dt * (n.role == 'bard' && PH() == 1 ? .5 : .12)) {
      const ph = PH();
      n.bb.textContent = (n.role == 'bard' && ph == 1 ? ['♪ ♫ ♪', '♫ La la...', '♪ Ferrovale ♪'] : n.role == 'guard' && ph == 2 ? ['Tudo tranquilo...', 'Quem vem lá?', '*boceja*'] : ph == 1 ? ['Boa tarde!', 'Que dia longo...', 'Vamos à praça?', 'Ha ha!'] : ['Bom dia!', 'Hmm...', 'Belo dia!', 'Trabalho, trabalho...', '...'])[ri(3)];
      n.bt = 2.2;
    }
    n.bt -= dt;
    if (n.bt > 0 && !n.talking && !store.openPanel && !n.inside) {
      vv.set(n.x, 2.7, n.z).project(cam);
      n.bb.style.left = (vv.x * .5 + .5) * VPW() + 'px';
      n.bb.style.top = (-vv.y * .5 + .5) * VPH() + 'px';
      n.bb.style.display = 'block';
    } else n.bb.style.display = 'none';
  });
}

/** Sincroniza sprites dos monstros processados pela IA neste quadro (posição, animação, aura, nome). */
export function syncMonsters(dt) {
  for (const m of MON) {
    if (!m.synced) continue;
    m.synced = 0;
    const q = MT[m.ty];
  m.anim += dt;
  const [x, z] = qp(m.x, m.z);
  m.m.position.set(x, q.fly ? .9 + .15 * Math.sin(m.anim * 8) : 0, z);
  m.s.position.set(x, .03, z);
  if (q.cv) {
    const fr = (m.anim * (q.fly ? 9 : q.fps || 3) | 0) % 2 * .5;
    if (q.flip) {
      const sx2 = (m.x - (m.lx ?? m.x)) * COSY - (m.z - (m.lz ?? m.z)) * SINY;
      if (Math.abs(sx2) > .0005) m.fl2 = sx2 < 0;
      m.t.repeat.x = m.fl2 ? -.5 : .5;
      m.t.offset.set(fr + (m.fl2 ? .5 : 0), 0);
    } else m.t.offset.set(fr, 0);
  } else m.t.offset.set(m.mv ? (m.anim / .15 | 0) % 4 * .25 : 0, 1 - (sdir(m, fdir(m.fdx, m.fdz), dt) + 1) * .125);
  m.lx = m.x;
  m.lz = m.z;
  if (m.aura) {
    m.aura.position.set(x, .04, z);
    m.aura.material.opacity = .38 + .15 * Math.sin(m.anim * 6);
    if (rnd() < dt * 8) burst(m.x, .3, m.z, 1, m.ac, .5, 2, .6);
  }
  if (m.tag) {
    vv.set(m.x, (m.m.scale.y + .35) / .866, m.z).project(cam);
    m.tag.style.left = (vv.x * .5 + .5) * VPW() + 'px';
    m.tag.style.top = (-vv.y * .5 + .5) * VPH() + 'px';
    m.tag.style.display = m.dP < 28 && !store.openPanel ? 'block' : 'none';
  }
  }
  for (const m of MON) {
    if (m.fl > 0) m.fl = Math.max(0, m.fl - dt);
    if (m.sq > 0) m.sq = Math.max(0, m.sq - dt);
    monVis(m);
  }
  for (let i = DY.length - 1; i >= 0; i--) {
    const o = DY[i];
    o.t += dt;
    const f = Math.min(1, 1 - o.t / .3);
    if (f <= 0) {
      rmSp(o.m);
      DY.splice(i, 1);
    } else {
      o.m.m.scale.y = o.sy * f;
      if (o.m.m.material) o.m.m.material.color.setRGB(1, 1, 1);
    }
  }
}

/** Tinta de dano/veneno no sprite do jogador (depois da iluminação, que reseta as cores). */
export function tintPlayer() {
  if (store.hurtInvuln > 0 && (store.hurtInvuln * 20 | 0) % 2) pl.material.color.setRGB(1, .3, .3);else if (store.poisonTime > 0) pl.material.color.setRGB(.62, 1, .5);
}
