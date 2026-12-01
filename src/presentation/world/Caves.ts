// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { store } from '../../core/GameStore';
import { sh } from '../EntityRenderer';
import { COS, PPU, box, lam, spr } from '../SceneManager';
import { G, R, T2, mk, rep, tile, tx } from '../art/PixelCanvas';
import { crystalC, mush2, mushC, skullC } from '../art/Sprites';
import { lpool, stone } from './Buildings';
import { brickC, candC, cartC, puddleC, urnC } from './DungeonBuilder';
import { col3, crateC, glowC, lampC, oreRC } from './Props3D';
import { wm } from './Village';
import { COSY, YAW } from '../../simulation/physics/MovementSystem';
import { CAVES } from '../../simulation/world/Dungeon';
import { walls } from '../../simulation/world/SpatialGrid';

let rockT;
let mossT;
const rk = (w, h, d, x, y, z, ry) => {
  const sd = lam(rep(rockT, Math.max(w, d) / 2, h * COS / 2)),
    b = box(w, h, d, x, y, z, [sd, sd, lam(rep(mossT, w / 2, d / 2)), sd, sd, sd]);
  b.rotation.y = ry || 0;
};
let dc;
let dg2;
const ar = (x, y) => ((x - 16) / 14) ** 2 + ((y - 14) / 14) ** 2;
let dtex;
export let cgm;
export let PGc;
/* arte extra */
const LVC = [0x8844ff, 0xff8844, 0xff3355, 0xff2299, 0xb040ff, 0xffffff];
export const LVS = ['#a066ff', '#ff8844', '#ff3355', '#ff3399', '#c040ff', '#ffffff'];
let cryT = null;
export function mkCave(x, z, lv, th) {
  cryT = cryT || tx(brickC, 1);
  th = th || 'gruta';
  const c = {
    x,
    z,
    lv,
    th,
    max: 5
  };
  CAVES.push(c);
  const vM = col3(0x3f7a3a),
    irM = col3(0x5a5a62),
    cyM = th == 'cripta' ? lam(rep(cryT, 1, 1)) : null;
  if (th == 'mina') {
    rk(7, 2.5, 2.4, x, 1.25, z - .45);
    rk(2.4, 1.7, 1.9, x - 3.6, .85, z, .3);
    rk(2, 1.3, 1.6, x + 3.6, .65, z + .2, -.35);
    rk(3, 1, 1.8, x + .4, 2.9, z - .7, .15);
    const d = new THREE.Mesh(new THREE.PlaneGeometry(32 / (PPU * COSY), 38 / (PPU * COS)), new THREE.MeshBasicMaterial({
      map: dtex,
      alphaTest: .5
    }));
    d.position.set(x, 19 / (PPU * COS), z + .83);
    store.sceneRoot.add(d);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({
      map: T2(glowC),
      color: LVC[Math.min(lv, 6) - 1],
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: .35
    }));
    gl.position.set(x, 1.2, z + 1.1);
    gl.renderOrder = 3;
    gl.rotation.y = YAW;
    store.sceneRoot.add(gl);
    c.gl = gl;
    const wd = wm(.4, 3.4);
    for (const k of [-1, 1]) {
      box(.4, 3.3, .4, x + k * 1.8, 1.65, z + .95, wd);
      const br = box(.22, 1.5, .22, x + k * 1.35, 2.55, z + 1, wd);
      br.rotation.z = k * .75;
      spr(lampC, x + k * 2.4, z + 1.3);
      lpool(x + k * 2.4, z + 1.55, 3.6);
      const tg = new THREE.Mesh(PGc, cgm);
      tg.position.set(x + k * 2.4, 1.5, z + 1.4);
      tg.rotation.y = YAW;
      tg.renderOrder = 3;
      store.sceneRoot.add(tg);
    }
    box(4.6, .45, .5, x, 3.3, z + .95, wm(4.6, .45));
    box(1.6, .5, .12, x, 2.75, z + 1.25, wm(1.6, .5));
    for (const k of [-1, 1]) box(.08, .07, 3.6, x + k * .45, .05, z + 2.7, irM);
    for (let i = 0; i < 6; i++) box(1.25, .07, .24, x, .02, z + 1.2 + i * .62, wd);
    spr(cartC, x + .05, z + 3.6);
    spr(oreRC, x - 2.8, z + 2.1);
    spr(oreRC, x + 2.9, z + 2.4);
    spr(crateC, x + 3.5, z + 1.4);
    sh(x, z + .3, 9, 4, .35);
    walls.push([x - 3.4, z - 1.6, x + 3.4, z + .75], [x - 4.8, z - 1, x - 2.3, z + 1], [x + 2.3, z - .8, x + 4.6, z + 1.1], [x - 2, z + .75, x - 1.6, z + 1.15], [x + 1.6, z + .75, x + 2, z + 1.15]);
  } else if (th == 'cripta') {
    const sb = (w, h, d, X, Y, Z) => box(w, h, d, X, Y, Z, lam(rep(cryT, Math.max(w, d) / 2, h / 2)));
    sb(6.4, 2.7, 2.2, x, 1.35, z - .55);
    sb(7, .35, 2.8, x, 2.88, z - .45);
    sb(5.6, .35, 2.4, x, 3.23, z - .5);
    sb(4, .35, 2, x, 3.58, z - .55);
    sb(2.4, .3, 1.6, x, 3.9, z - .6);
    for (const k of [-1, 1]) box(.12, 2, .12, x + k * .5 + (k < 0 ? -.2 : .2) * 0, 1, z + .75, irM);
    box(1.5, .1, .1, x, 1.95, z + .75, irM);
    box(.2, 1, .2, x, 4.5, z - .2, stone);
    box(.7, .2, .2, x, 4.65, z - .2, stone);
    for (const k of [-1, 1]) {
      sb(.75, 3, .75, x + k * 2.1, 1.5, z + .95);
      box(1, .3, 1, x + k * 2.1, 3.1, z + .95, stone);
      box(1, .25, 1, x + k * 2.1, .12, z + .95, stone);
      spr(candC, x + k * 1.35, z + 1.7);
      spr(urnC, x + k * 3, z + 1.2);
    }
    sb(3.4, .45, .8, x, 2.55, z + .95);
    const d = new THREE.Mesh(new THREE.PlaneGeometry(32 / (PPU * COSY), 38 / (PPU * COS)), new THREE.MeshBasicMaterial({
      map: dtex,
      alphaTest: .5
    }));
    d.position.set(x, 19 / (PPU * COS), z + .83);
    store.sceneRoot.add(d);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({
      map: T2(glowC),
      color: LVC[Math.min(lv, 6) - 1],
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: .35
    }));
    gl.position.set(x, 1.2, z + 1.1);
    gl.renderOrder = 3;
    gl.rotation.y = YAW;
    store.sceneRoot.add(gl);
    c.gl = gl;
    box(2.8, .14, .7, x, .07, z + 1.55, stone);
    box(3.2, .07, .5, x, .035, z + 2.05, stone);
    for (const [gx, gz] of [[-3.4, 2.6], [-2.6, 3.6], [3.2, 2.8], [2.5, 3.8]]) {
      box(.55, .75, .16, x + gx, .37, z + gz, stone);
      box(.55, .06, .3, x + gx, .03, z + gz + .25, cyM);
    }
    box(.12, .9, .12, x - 4.2, .45, z + 1.8, stone);
    box(.5, .12, .12, x - 4.2, .65, z + 1.8, stone);
    sh(x, z + .3, 9, 4, .38);
    walls.push([x - 3.3, z - 1.75, x + 3.3, z + .8], [x - 2.55, z + .55, x - 1.65, z + 1.4], [x + 1.65, z + .55, x + 2.55, z + 1.4], [x - 3.3, z + .9, x - 2.7, z + 1.5], [x + 2.7, z + .9, x + 3.3, z + 1.5]);
  } else {
    rk(6, 3.2, 2.2, x, 1.6, z - .3);
    rk(2, 2.2, 1.8, x - 3.2, 1.1, z + .1, .35);
    rk(1.8, 1.5, 1.5, x + 3.1, .75, z + .3, -.4);
    rk(2.8, 1.1, 1.8, x - .6, 3.7, z - .5, .2);
    rk(1.6, .9, 1.4, x + 1.8, 3.4, z - .6, -.3);
    rk(1.3, .8, 1.1, x - 3.9, .4, z + 1.4, .6);
    rk(1, .6, .9, x + 3.8, .3, z + 1.9, -.2);
    const d = new THREE.Mesh(new THREE.PlaneGeometry(32 / (PPU * COSY), 38 / (PPU * COS)), new THREE.MeshBasicMaterial({
      map: dtex,
      alphaTest: .5
    }));
    d.position.set(x, 19 / (PPU * COS), z + .83);
    store.sceneRoot.add(d);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({
      map: T2(glowC),
      color: LVC[Math.min(lv, 6) - 1],
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: .35
    }));
    gl.position.set(x, 1.2, z + 1.1);
    gl.renderOrder = 3;
    gl.rotation.y = YAW;
    store.sceneRoot.add(gl);
    c.gl = gl;
    for (let i = 0; i < 7; i++) {
      const L = .5 + i * 37 % 5 * .18;
      box(.07, L, .07, x - 1.5 + i * .5, 3 - L / 2, z + .92, vM);
      box(.16, .1, .08, x - 1.5 + i * .5, 3 - L + .05, z + .92, vM);
    }
    spr(crystalC, x - 2.7, z + 1.5);
    spr(crystalC, x + 2.8, z + 1.3);
    spr(crystalC, x - 3.5, z + 2.4);
    spr(crystalC, x + 3.6, z + 2.6);
    spr(mush2, x - 1.9, z + 2.3);
    spr(mush2, x + 2.1, z + 2.9);
    spr(mushC, x - 3, z + 3.2);
    spr(puddleC, x + 1.2, z + 3.4);
    sh(x, z + .3, 9, 4, .35);
    walls.push([x - 3, z - 1.4, x + 3, z + .8], [x - 4.2, z - .8, x - 2.2, z + 1], [x + 2.2, z - .5, x + 4, z + 1.1]);
  }
  const nS = Math.min(lv, 5);
  for (let i = 0; i < nS; i++) spr(skullC, x - (nS - 1) * .32 + i * .64, z + 3.2);
  return c;
}

/* mundo infinito procedural */

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  rockT = tx(tile(16, '#8a867e', ['#a09c94', '#6f6b64', '#5a564f', '#b0aca4'], 70), 1);
  mossT = tx(tile(16, '#4f7a3a', ['#5f9246', '#3f6a30', '#6aa050'], 50), 1);
  dc = mk(32, 38);
  dg2 = G(dc);
  for (let y = 0; y < 38; y++) for (let x = 0; x < 32; x++) {
    const on = y >= 14 ? x >= 2 && x < 30 : ar(x, y) <= 1;
    if (on) R(dg2, x, y, 1, 1, (y >= 14 ? x < 4 || x >= 28 : ar(x, y) > .72) ? '#2a2622' : y > 26 ? '#050302' : '#0f0a07');
  }
  R(dg2, 13, 30, 1, 1, '#ff3030');
  R(dg2, 19, 30, 1, 1, '#ff3030');
  dtex = tx(dc);
  cgm = new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: 0xff9a40,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: .45
  });
  PGc = new THREE.PlaneGeometry(3.4, 3.4);
  dtex._k = cgm._k = PGc._k = 1;
  /* arte extra */
}
