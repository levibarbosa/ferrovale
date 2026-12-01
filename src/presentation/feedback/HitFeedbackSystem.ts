// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import * as THREE from 'three';
import { MT } from '../../data/enemies/forest-mobs.data';
import { SPC, YAW, scene } from '../SceneManager';
import { G, R, T2, mk, tx } from '../art/PixelCanvas';
import { glowC } from '../world/Props3D';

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
    if (tel) mt.color.lerp(TELC, .35 + .25 * Math.sin(store.simTimeMs * .03));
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
