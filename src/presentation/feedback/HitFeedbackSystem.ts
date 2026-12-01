// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { bus } from '../../core/EventBus';
import { gameLoop } from '../../core/GameLoop';
import { store } from '../../core/GameStore';
import { altM } from '../ChunkRenderer';
import { dress, mkm } from '../EntityRenderer';
import { SPC, scene } from '../SceneManager';
import { G, R, T2, mk, tx } from '../art/PixelCanvas';
import { AU } from '../audio/SynthAudioEngine';
import { FT, burst } from './ParticlePool';
import { mkRefresh } from '../world/Buildings';
import { cgm } from '../world/Caves';
import { glowC } from '../world/Props3D';
import { MT } from '../../simulation/ai/Bestiary';
import { YAW } from '../../simulation/physics/MovementSystem';
import { CAVES, caveClr } from '../../simulation/world/Dungeon';
import { HOUSES } from '../../simulation/world/Housing';

export let RMO;
let slC;
const slashC = (r0, r1, an, c1, c2) => {
  const c = mk(32, 32),
    g = G(c);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const dx = x - 8,
      dy = y - 16,
      r = Math.hypot(dx, dy),
      a = Math.atan2(dy, dx);
    if (r > r0 && r < r1 && Math.abs(a) < an) {
      const t = (a + an) / (2 * an);
      if (r1 - r < (r1 - r0) * (.25 + .5 * t)) R(g, x, y, 1, 1, r > r1 - 1.6 ? c1 : c2);
    }
  }
  return c;
};
export let SWT;
export let sw;
export let bmsh;
let HITC;
let TELC;
export function monVis(m) {
  const mt = m.m && m.m.material;
  if (!mt || !mt.color) return;
  if (!m.bs) m.bs = m.m.scale.clone();
  const k = m.sq > 0 ? m.sq / .12 : 0;
  m.m.scale.set(m.bs.x * (1 + .14 * k), m.bs.y * (1 - .12 * k), m.bs.z);
  const q = MT[m.ty],
    tel = m.tel || q.shoot && m.sc2 !== undefined && m.sc2 < .3 || q.knight && m.dc > 0 && m.dc < .4;
  if (m.fl > 0) mt.color.copy(HITC);else {
    mt.color.copy(SPC);
    if (m.bc) mt.color.multiply(m.bc);
    if (tel) mt.color.lerp(TELC, .35 + .25 * Math.sin(gameLoop.simTimeMs * .03));
  }
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  RMO = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  slC = (() => {
    const c = mk(32, 32),
      g = G(c);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const dx = x - 8,
        dy = y - 16,
        r = Math.hypot(dx, dy);
      if (r > 11 && r < 16 && Math.abs(Math.atan2(dy, dx)) < 1.05) R(g, x, y, 1, 1, r > 14 ? '#fff' : '#bfe6ff');
    }
    return c;
  })();
  SWT = {
    sword: {
      t: tx(slC),
      d: .18,
      s: 1
    },
    axe: {
      t: tx(slashC(9.5, 16, 1.25, '#fff4dc', '#ffb060')),
      d: .26,
      s: 1.3
    },
    dagger: {
      t: tx(slashC(12, 15.5, .75, '#ffffff', '#d8c8ff')),
      d: .12,
      s: .85
    },
    blade: {
      t: tx(slashC(10, 16, 1.1, '#ffffff', '#9ad0ff')),
      d: .22,
      s: 1.2
    }
  };
  sw = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({
    map: SWT.sword.t,
    transparent: true,
    depthWrite: false
  }));
  sw.rotation.x = -Math.PI / 2;
  sw.renderOrder = 3;
  sw.visible = false;
  scene.add(sw);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  bmsh = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: 0xff8030,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  bmsh.renderOrder = 3;
  bmsh.rotation.y = YAW;
  bmsh.visible = false;
  scene.add(bmsh);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot4() {
  HITC = new THREE.Color(1, .3, .3);
  TELC = new THREE.Color(1, .5, .32);
}

/** Efeitos de mundo contínuos: brilho de santuários/cavernas, arco do golpe, clarão da bomba, marcador de clique. */
export function updateWorldFx(dt) {
  altM.opacity = .35 + .18 * Math.sin(store.clock * 500);
  sw.visible = store.swingTime > 0;
  sw.material.opacity = Math.max(0, store.swingTime / store.swingDuration) * .9;
  for (const c of CAVES) c.gl.material.opacity = caveClr(c) ? .05 : .3 + .1 * Math.sin(store.clock * 300 + c.x);
  cgm.opacity = .42 + .1 * Math.sin(store.clock * 700) + .05 * Math.sin(store.clock * 1900);
  store.bombFlash -= dt;
  bmsh.visible = store.bombFlash > 0;
  if (store.bombFlash > 0) {
    bmsh.position.set(store.playerX, .8, store.playerZ + .2);
    bmsh.material.opacity = store.bombFlash / .35;
  }
  store.clickMarkerTime -= dt;
  mkm.visible = store.clickMarkerTime > 0;
  mkm.material.opacity = Math.max(0, store.clickMarkerTime / .6);
}

/**
 * Ouve os eventos da simulação e aplica o "juice": partículas, textos de dano, hitstop, tremor,
 * arco do golpe e sons. Respeita `prefers-reduced-motion` (sem hitstop nem tremor).
 */
export function installFeedbackListeners() {
  bus.on('fx:burst', p => burst(p.x, p.y, p.z, p.count, p.color, p.speed, p.up, p.life));
  bus.on('fx:floatText', p => FT(p.x, p.z, p.text, p.color, p.scale));
  bus.on('fx:hitstop', p => {
    if (!RMO) gameLoop.addHitstop(p.duration);
  });
  bus.on('fx:shake', p => {
    if (RMO) return;
    store.shake = 'set' in p ? p.set : Math.min(p.max, store.shake + p.add);
  });
  bus.on('combat:playerSwing', p => {
    const S = SWT[p.weapon] || SWT.sword;
    store.swingDuration = S.d;
    store.swingTime = S.d;
    sw.material.map = S.t;
    store.swingFlip = -store.swingFlip;
    sw.scale.set(S.s, S.s * store.swingFlip, 1);
    sw.position.set(p.x, .06, p.z);
    sw.rotation.z = -p.angle;
  });
  bus.on('audio:sfx', p => AU.sfx(p.id));
  bus.on('player:appearanceChanged', () => dress());
  bus.on('world:housesChanged', () => HOUSES.forEach(mkRefresh));
}
