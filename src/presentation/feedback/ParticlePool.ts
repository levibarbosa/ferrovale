// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { store } from '../../core/GameStore';
import { rnd } from '../../core/Random';
import { CFG } from '../../core/SaveManager';
import { AK, AKB } from '../../data/world/biomes.data';
import { THL } from '../../data/world/dungeons.data';
import { WNU } from '../ChunkRenderer';
import { QH, SG, TILT, VPH, VPW, cam, scene, v3 } from '../SceneManager';
import { T2 } from '../art/PixelCanvas';
import { CHIM } from '../world/Buildings';
import { IA } from '../world/Props3D';
import { YAW } from '../../simulation/physics/MovementSystem';
import { biome } from '../../simulation/world/ChunkGenerator';
import { inD } from '../../simulation/world/Dungeon';

export const FL = [];
export const FT = (x, z, t, c, k) => {
  const e = document.createElement('div');
  e.className = 'bb';
  e.style.cssText += ';background:none;border:0;padding:0;font-size:10px;text-shadow:2px 2px 0 #1c1410,-1px -1px 0 #1c1410,1px -1px 0 #1c1410,-1px 1px 0 #1c1410;color:' + c;
  e.textContent = t;
  document.body.appendChild(e);
  FL.push({
    e,
    x,
    z,
    a: 0,
    k: k || 1
  });
};
const PNN = 320;
let PPos;
let PCol;
let PL;
let PV;
let pgeo;
let ppts;
let pI = 0;
let PC;
export function burst(x, y, z, n, col, sp, up, life) {
  PC.set(col);
  for (let i = 0; i < n; i++) {
    const k = pI;
    pI = (pI + 1) % PNN;
    const a = rnd() * 6.28,
      v = sp * (.4 + rnd() * .6),
      o = k * 7;
    PPos[k * 3] = x;
    PPos[k * 3 + 1] = y;
    PPos[k * 3 + 2] = z;
    PV[o] = Math.cos(a) * v;
    PV[o + 1] = up * (.5 + rnd());
    PV[o + 2] = Math.sin(a) * v;
    PV[o + 3] = PC.r;
    PV[o + 4] = PC.g;
    PV[o + 5] = PC.b;
    PV[o + 6] = PL[k] = life * (.6 + rnd() * .4);
  }
}
export function pfxUpd(dt) {
  for (let k = 0; k < PNN; k++) {
    const j = k * 3;
    if (PL[k] <= 0) {
      PPos[j + 1] = -999;
      continue;
    }
    const o = k * 7;
    PL[k] -= dt;
    PPos[j] += PV[o] * dt;
    PPos[j + 1] += PV[o + 1] * dt;
    PPos[j + 2] += PV[o + 2] * dt;
    PV[o + 1] -= 6 * dt;
    PV[o] *= .98;
    PV[o + 2] *= .98;
    if (PPos[j + 1] < .05) {
      PPos[j + 1] = .05;
      PV[o + 1] *= -.3;
    }
    const f = Math.max(0, PL[k] / PV[o + 6]);
    PCol[j] = PV[o + 3] * f;
    PCol[j + 1] = PV[o + 4] * f;
    PCol[j + 2] = PV[o + 5] * f;
  }
  pgeo.attributes.position.needsUpdate = true;
  pgeo.attributes.color.needsUpdate = true;
}
const NPT = 36;
let FP;
let FO;
let fgeo;
let fpm;
let fpt;
export function partUpd(t) {
  const on = inD || store.daylight < .45;
  fpt.visible = on;
  if (!on) return;
  fpm.color.setHex(inD && store.dungeon ? THL[store.dungeon.th] : 0xd8ff7a);
  fpm.opacity = inD ? .5 : .9;
  for (let i = 0; i < NPT; i++) {
    const o = FO[i];
    FP[i * 3] = store.playerX + o[0] * 13 + Math.sin(t * .0006 + o[2]) * 1.2;
    FP[i * 3 + 1] = .6 + (o[1] + 1) * 1.2 + Math.sin(t * .0009 + o[2] * 2) * .3;
    FP[i * 3 + 2] = store.playerZ + o[1] * 9 + Math.cos(t * .0005 + o[2]) * 1.2;
  }
  fgeo.attributes.position.needsUpdate = true;
}
/* partículas ambientais por bioma: poucas, pequenas e lentas; congelam na pausa */
/* partículas ambientais por bioma: poucas, pequenas e lentas; congelam na pausa */
const NAP = 56;
let APos;
let ACol;
let AV;
let ageo;
let apm;
let apt;
let AKN = '';
let AC;
function apSpawn(i, K, top) {
  const o = i * 3,
    v = i * 4,
    R = K.in ? 5 : 14;
  APos[o] = store.camX + (rnd() * 2 - 1) * R;
  APos[o + 2] = store.camZ + (rnd() * 2 - 1) * (K.in ? 4 : 11);
  APos[o + 1] = top ? K.y[1] : K.y[0] + rnd() * (K.y[1] - K.y[0]);
  let ci = rnd() * K.c.length | 0;
  if (K.em) ci = rnd() < .22 ? 2 + (rnd() * 2 | 0) : rnd() * 2 | 0;
  AV[v] = (rnd() * .6 + .7) * K.vx * (rnd() < .5 && K.vx < 1 ? -1 : 1);
  AV[v + 1] = K.em && ci > 1 ? .6 + rnd() * .5 : K.vy[0] + rnd() * (K.vy[1] - K.vy[0]);
  AV[v + 2] = rnd() * 6.28;
  AV[v + 3] = ci;
  AC.set(K.c[ci]);
  ACol[o] = AC.r;
  ACol[o + 1] = AC.g;
  ACol[o + 2] = AC.b;
}
export function ambUpd(dt) {
  const kn = inD ? store.dungeon && store.dungeon.ho ? 'dust' : '' : Math.abs(store.playerX) < 31 && store.playerZ > -17 && store.playerZ < 24 ? 'pollen' : AKB[biome(store.playerX, store.playerZ)],
    K = AK[kn],
    n = K ? K.n[CFG.q] : 0;
  apt.visible = n > 0;
  if (!n) {
    AKN = kn;
    return;
  }
  const nw = kn !== AKN;
  AKN = kn;
  apm.opacity = .85 * (inD ? 1 : Math.max(.45, WNU.value));
  for (let i = 0; i < NAP; i++) {
    const o = i * 3,
      v = i * 4;
    if (i >= n) {
      APos[o + 1] = -999;
      continue;
    }
    if (nw || APos[o + 1] < -100) {
      apSpawn(i, K, 0);
      continue;
    }
    if (!dt) continue;
    AV[v + 2] += dt * K.w * 2;
    APos[o] += (AV[v] + Math.sin(AV[v + 2]) * K.w * .5) * dt;
    APos[o + 1] += AV[v + 1] * dt;
    APos[o + 2] += Math.cos(AV[v + 2] * .7) * K.w * .25 * dt;
    const R = K.in ? 6 : 16,
      Z = K.in ? 5 : 12;
    if (APos[o + 1] < 0 || APos[o + 1] > 7.5 || Math.abs(APos[o] - store.camX) > R || Math.abs(APos[o + 2] - store.camZ) > Z) apSpawn(i, K, K.vy[1] < 0 && !K.in);
  }
  ageo.attributes.position.needsUpdate = true;
  if (nw || dt) ageo.attributes.color.needsUpdate = true;
}
const PUF = [];
let smT = 0;
export function smokeUpd(dt) {
  if ((smT -= dt) <= 0 && !inD) {
    smT = .3;
    for (const c of CHIM) if (Math.hypot(c.x - store.playerX, c.z - store.playerZ) < 30 && rnd() < (store.daylight < .4 ? .6 : .35)) {
      const p = PUF.find(p => p.t >= p.L);
      if (!p) break;
      p.t = 0;
      p.L = 2.4 + rnd() * 1.2;
      p.m.position.set(c.x + (rnd() - .5) * .3, c.y, c.z);
      p.m.visible = true;
    }
  }
  for (const p of PUF) {
    if (p.t >= p.L) {
      p.m.visible = false;
      continue;
    }
    if (inD) {
      p.t = p.L;
      continue;
    }
    p.t += dt;
    const k = p.t / p.L,
      s2 = .45 + k * 1.1;
    p.m.position.y += dt * .75;
    p.m.position.x += dt * .28;
    p.m.scale.set(s2, s2, 1);
    p.m.material.opacity = .5 * (1 - k) * Math.min(1, p.t * 4);
  }
}
/* moradia, prefeitura, caravanas */

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  PPos = new Float32Array(PNN * 3).fill(-999);
  PCol = new Float32Array(PNN * 3);
  PL = new Float32Array(PNN);
  PV = new Float32Array(PNN * 7);
  pgeo = new THREE.BufferGeometry();
  pgeo.setAttribute('position', new THREE.BufferAttribute(PPos, 3));
  pgeo.setAttribute('color', new THREE.BufferAttribute(PCol, 3));
  ppts = new THREE.Points(pgeo, new THREE.PointsMaterial({
    size: 5,
    sizeAttenuation: false,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }));
  ppts.frustumCulled = false;
  ppts.renderOrder = 5;
  scene.add(ppts);
  PC = new THREE.Color();
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  FP = new Float32Array(NPT * 3);
  FO = Array.from({
    length: NPT
  }, () => [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 6.28]);
  fgeo = new THREE.BufferGeometry();
  fgeo.setAttribute('position', new THREE.BufferAttribute(FP, 3));
  fpm = new THREE.PointsMaterial({
    color: 0xffe9a0,
    size: 4,
    sizeAttenuation: false,
    transparent: true,
    opacity: .85,
    depthWrite: false
  });
  fpt = new THREE.Points(fgeo, fpm);
  fpt.frustumCulled = false;
  fpt.renderOrder = 4;
  scene.add(fpt);
  APos = new Float32Array(NAP * 3).fill(-999);
  ACol = new Float32Array(NAP * 3);
  AV = new Float32Array(NAP * 4);
  ageo = new THREE.BufferGeometry();
  ageo.setAttribute('position', new THREE.BufferAttribute(APos, 3));
  ageo.setAttribute('color', new THREE.BufferAttribute(ACol, 3));
  apm = new THREE.PointsMaterial({
    size: 3,
    sizeAttenuation: false,
    vertexColors: true,
    transparent: true,
    opacity: .85,
    depthWrite: false
  });
  apt = new THREE.Points(ageo, apm);
  apt.frustumCulled = false;
  apt.renderOrder = 4;
  scene.add(apt);
  AC = new THREE.Color();
  QH.push(() => {
    AKN = '';
  });
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  for (let i = 0; i < 30; i++) {
    const m = new THREE.Mesh(SG, new THREE.MeshBasicMaterial({
      map: T2(IA.puff),
      transparent: true,
      depthWrite: false,
      opacity: 0
    }));
    m.rotation.order = 'YXZ';
    m.rotation.set(-TILT, YAW, 0);
    m.visible = false;
    m.renderOrder = 4;
    scene.add(m);
    PUF.push({
      m,
      t: 9,
      L: 1
    });
  }
}

/** Números e textos flutuantes (tempo real: continuam subindo mesmo na pausa). */
export function updateFloatingTexts(rdt) {
  for (let i = FL.length - 1; i >= 0; i--) {
    const f = FL[i];
    f.a += rdt;
    v3.set(f.x, 2.4 + f.a * 1.2, f.z).project(cam);
    f.e.style.left = (v3.x * .5 + .5) * VPW() + 'px';
    f.e.style.top = (-v3.y * .5 + .5) * VPH() + 'px';
    f.e.style.display = 'block';
    f.e.style.opacity = 1 - f.a / .9;
    f.e.style.transform = 'translate(-50%,-100%) scale(' + f.k * (1 + Math.max(0, .18 - f.a) * (f.k > 1 ? 4.5 : 3)) + ')';
    if (f.a > .9) {
      f.e.remove();
      FL.splice(i, 1);
    }
  }
}
