// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { gameLoop } from '../core/GameLoop';
import { store } from '../core/GameStore';
import { rnd } from '../core/Random';
import { CFG, STORAGE_KEYS, cfgSave, storage } from '../core/SaveManager';
import { THA } from '../data/world/dungeons.data';
import { LKF } from '../data/world/lighting.data';
import { WNU, WTU } from './ChunkRenderer';
import { SHM, pg, pl, plS, plt } from './EntityRenderer';
import { T2, rep } from './art/PixelCanvas';
import { ambUpd } from './feedback/ParticlePool';
import { LPM, WGM } from './world/Buildings';
import { arw } from './world/DungeonBuilder';
import { inD } from '../simulation/world/Dungeon';
import { $ } from '../ui/dom';
import { lay } from '../ui/hud/HudController';

export let ROT = 0;
export let ZM = 1.2;
export const QH = [];
export function setQ(q) {
  CFG.q = Math.max(0, Math.min(2, q | 0));
  cfgSave();
  resize();
  QH.forEach(f => f());
}
export const VPW = () => ROT ? window.innerHeight : window.innerWidth;
export const VPH = () => ROT ? window.innerWidth : window.innerHeight;
export const ptr = e => ROT ? [e.clientY, window.innerWidth - e.clientX] : [e.clientX, e.clientY];
function applyRot() {
  const p = window.innerHeight > window.innerWidth && matchMedia('(pointer:coarse)').matches;
  ROT = p ? 1 : 0;
  const b = document.body;
  b.classList.toggle('rot', !!ROT);
  b.style.width = ROT ? window.innerHeight + 'px' : '';
  b.style.height = ROT ? window.innerWidth + 'px' : '';
  const r = document.documentElement.style;
  r.setProperty('--vw', VPW() + 'px');
  r.setProperty('--vh', VPH() + 'px');
  b.classList.toggle('short', VPH() <= 400);
  b.classList.toggle('tiny', VPH() <= 330);
}
export const PPU = 16;
export const TILT = 30 * Math.PI / 180;
export let COS;
export let SIN;
export const YAW = Math.PI / 4;
export let SINY;
export let COSY;
export let scene;
export let amb;
export let sun;
export let SG;
/* vegetação: balanço suave pelo vento (no shader, deslocando o topo em pixels inteiros) e variações sem consumir o RNG do mundo */
export const SWU = {
  value: 0
};
export let SWQ;
export const FLM = [];
function swayMat(mt, amp, w) {
  mt.onBeforeCompile = s => {
    s.uniforms.uT = SWU;
    s.uniforms.uQ = SWQ;
    s.vertexShader = 'uniform float uT;uniform float uQ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wp0=modelMatrix*vec4(0.,0.,0.,1.);float h0=clamp((position.y-.3)/.7,0.,1.);float sw0=sin(uT*1.5+wp0.x*.37+wp0.z*.23)+.4*sin(uT*2.7+wp0.x*.11-wp0.z*.19);transformed.x+=floor(sw0*' + amp.toFixed(2) + '*uQ*h0*h0+.5)/' + w.toFixed(1) + ';');
  };
  mt.customProgramCacheKey = () => 'sw' + amp + '_' + w;
}
const hv = (x, z) => {
  const t = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return t - Math.floor(t);
};
const flipC = c => {
  const n = document.createElement('canvas');
  n.width = c.width;
  n.height = c.height;
  const g = n.getContext('2d');
  g.translate(c.width, 0);
  g.scale(-1, 1);
  g.drawImage(c, 0, 0);
  return n;
};
const shadeC = (c, f) => {
  const n = document.createElement('canvas');
  n.width = c.width;
  n.height = c.height;
  const g = n.getContext('2d');
  g.drawImage(c, 0, 0);
  const d = g.getImageData(0, 0, n.width, n.height),
    a = d.data;
  for (let i = 0; i < a.length; i += 4) if (a[i + 3]) {
    a[i] = Math.min(255, a[i] * f[0]);
    a[i + 1] = Math.min(255, a[i + 1] * f[1]);
    a[i + 2] = Math.min(255, a[i + 2] * f[2]);
  }
  g.putImageData(d, 0, 0);
  return n;
};
export function tvar(c, x, z) {
  if (c._b3 || !c._sw) return c;
  if (!c._v) {
    c._v = [c, flipC(c), shadeC(c, [.88, .92, .9]), flipC(shadeC(c, [1.05, 1.02, .9]))];
    c._v.forEach(v => v._sw = c._sw);
  }
  return c._v[hv(x * 1.31 + .7, z * 2.17 - .3) * 4 | 0];
}
export const SMAT = [];
export const spr = (c, x, z, tex) => {
  if (!tex && c._b3) {
    const g3 = c._b3(x, z);
    store.sceneRoot.add(g3);
    return g3;
  }
  let mt = !tex && c._m;
  if (!mt) {
    mt = new THREE.MeshBasicMaterial({
      map: tex || T2(c),
      alphaTest: .5,
      color: 0xf2f2f2
    });
    SMAT.push(mt);
    if (!tex) {
      c._m = mt;
      mt._k = 1;
      if (c._sw) swayMat(mt, c._sw, c.width);
    }
  }
  const m = new THREE.Mesh(SG, mt);
  m.scale.set(c.width / PPU, c.height / PPU, 1);
  m.position.set(x, 0, z);
  m.rotation.order = 'YXZ';
  m.rotation.set(-TILT, YAW, 0);
  store.sceneRoot.add(m);
  return m;
};
export const box = (w, h, d, x, y, z, m) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z);
  store.sceneRoot.add(b);
  return b;
};
export const flat = (t, x1, z1, x2, z2, y) => {
  const w = x2 - x1,
    d = z2 - z1,
    m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({
      map: rep(t, w / 2, d / 2),
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1
    }));
  m.rotation.x = -Math.PI / 2;
  m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
  store.sceneRoot.add(m);
};
export const lam = t => new THREE.MeshLambertMaterial({
  map: t
});
let rd;
export let cam;
export let PS = 2;
export function resize() {
  applyRot();
  {
    const pr = Math.min(devicePixelRatio || 1, 2),
      mob = matchMedia('(pointer:coarse)').matches;
    PS = (mob ? Math.max(2, Math.round(Math.min(VPH() / 310, VPW() / 470) * pr)) / pr : Math.max(2, Math.round(Math.min(VPH() / 270, VPW() / 380)))) * ZM;
  }
  rd.setPixelRatio(CFG.q ? Math.min(devicePixelRatio || 1, 2) : 1);
  rd.setSize(VPW(), VPH(), false);
  const a = VPW() / 2 / (PPU * PS),
    b = VPH() / 2 / (PPU * PS);
  cam.left = -a;
  cam.right = a;
  cam.top = b;
  cam.bottom = -b;
  cam.updateProjectionMatrix();
}
const LKO = {
  S: [0, 0, 0],
  A: [0, 0, 0],
  C: [0, 0, 0],
  B: [0, 0, 0],
  ai: 0,
  si: 0
};
export function litAt(c) {
  const f = (c % 1 + 1) % 1;
  let i = 0;
  while (i < LKF.length - 2 && LKF[i + 1][0] <= f) i++;
  const a = LKF[i],
    b = LKF[i + 1];
  let t = (f - a[0]) / (b[0] - a[0]);
  t = t * t * (3 - 2 * t);
  const L = (x, y) => x + (y - x) * t;
  for (const [k, j] of [['S', 1], ['A', 2], ['C', 5], ['B', 6]]) for (let q = 0; q < 3; q++) LKO[k][q] = L(a[j][q], b[j][q]);
  LKO.ai = L(a[3], b[3]);
  LKO.si = L(a[4], b[4]);
  return LKO;
}
export let v3;
export const dsp = o => {
  if (o.geometry && !o.geometry._k) o.geometry.dispose();
  for (const m of o.material ? [].concat(o.material) : []) if (!m._k) {
    const i = SMAT.indexOf(m);
    if (i >= 0) SMAT.splice(i, 1);
    if (m.map && !m.map._k) m.map.dispose();
    if (m.emissiveMap && !m.emissiveMap._k) m.emissiveMap.dispose();
    m.dispose();
  }
};
export function setZoom(d) {
  ZM = Math.round(Math.min(1.8, Math.max(.7, ZM + d)) * 10) / 10;
  try {
    storage.set(STORAGE_KEYS.zoom, String(ZM));
  } catch (e) {}
  resize();
  $('zv').textContent = Math.round(ZM * 100) + '%';
}
export let SPC;
/* loop */
export const qp = (x, z) => [x, z];
export let vv;

/** Câmera isométrica que segue o jogador com antecipação de movimento e tremor. */
export function updateCamera(dt) {
  const dv = dt || .016,
    vx = Math.max(-8, Math.min(8, (store.playerX - store.camPrevX) / dv)),
    vz = Math.max(-8, Math.min(8, (store.playerZ - store.camPrevZ) / dv)),
    ka = 1 - Math.exp(-dt * 3),
    k = 1 - Math.exp(-dt * 5);
  store.camPrevX = store.playerX;
  store.camPrevZ = store.playerZ;
  store.camLookX += (vx * .35 - store.camLookX) * ka;
  store.camLookZ += (vz * .35 - store.camLookZ) * ka;
  store.camX += (store.playerX + store.camLookX - store.camX) * k;
  store.camZ += (store.playerZ + store.camLookZ - store.camZ) * k;
  const [ccx, ccz] = qp(store.camX, store.camZ);
  const k1 = store.openPanel ? 0 : (rnd() - .5) * store.shake,
    k2 = store.openPanel ? 0 : (rnd() - .5) * store.shake;
  store.shake = Math.max(0, store.shake - dt * 1.4);
  cam.position.set(ccx + k1 + SINY * COS * 40, SIN * 40, ccz + k2 + COSY * COS * 40);
  cam.lookAt(ccx + k1, 0, ccz + k2);
  cam.updateMatrixWorld();
}

export function render() {
  rd.render(scene, cam);
}


/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  try {
    const z = parseFloat(storage.get(STORAGE_KEYS.zoom));
    if (z >= .7 && z <= 1.8) ZM = z;
  } catch (e) {}
  /* configurações: q = qualidade gráfica (0 baixa · 1 média · 2 alta) · mv/sv = volume de música/efeitos · mm/sm = mudo */
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  applyRot();
  COS = Math.cos(TILT);
  SIN = Math.sin(TILT);
  SINY = Math.sin(YAW);
  COSY = Math.cos(YAW);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  /* cena */
  scene = new THREE.Scene();
  scene.background = new THREE.Color('#1d3320');
  amb = new THREE.AmbientLight(0xffffff, .68);
  scene.add(amb);
  sun = new THREE.DirectionalLight(0xffe9c0, .5);
  sun.position.set(-6, 10, 8);
  scene.add(sun);
  SG = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0);
  SG._k = 1;
  /* vegetação: balanço suave pelo vento (no shader, deslocando o topo em pixels inteiros) e variações sem consumir o RNG do mundo */
  SWQ = {
    value: CFG.q ? 1 : 0
  };
  store.sceneRoot = scene;
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot4() {
  store.camX = store.playerX;
  store.camZ = store.playerZ;
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot5() {
  /* câmera / render */
  rd = new THREE.WebGLRenderer({
    canvas: $('game-canvas'),
    antialias: false
  });
  cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200);
  addEventListener('resize', resize);
  addEventListener('orientationchange', () => setTimeout(() => {
    resize();
    lay && lay();
  }, 200));
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot6() {
  resize();
  /* controles */
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot7() {
  v3 = new THREE.Vector3();
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot8() {
  /* cor de impacto: cada inimigo guarda a sua tonalidade base na criação; o vermelho só existe enquanto m.fl>0 */
  SPC = new THREE.Color(1, 1, 1);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot9() {
  vv = new THREE.Vector3();
  store.camPrevX = store.playerX;
  store.camPrevZ = store.playerZ;
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot10() {
  pg.renderOrder = 3;
  pg.rotation.y = YAW;
  pg.visible = false;
  scene.add(pg);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot11() {
  plS.rotation.order = 'YXZ';
  plS.rotation.set(-TILT, YAW, 0);
  plS.scale.copy(pl.scale);
  plS.renderOrder = 6;
  scene.add(plS);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot12() {
  arw.renderOrder = 4;
  arw.visible = false;
  scene.add(arw);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot13() {
  plt.rotation.x = -Math.PI / 2;
  plt.renderOrder = 2;
  plt.visible = false;
  scene.add(plt);
}

/** Iluminação por hora do dia (ou tema da masmorra), sombras, água, vento e partículas ambientais. */
export function updateLighting(dt) {
  const dk = inD ? 0 : Math.max(0, 1 - Math.abs(store.daylight - .38) / .16),
    LK = litAt(store.clock);
  amb.intensity = LK.ai;
  amb.color.setRGB(LK.A[0], LK.A[1], LK.A[2]);
  sun.color.setRGB(LK.C[0], LK.C[1], LK.C[2]);
  if (inD && store.dungeon) {
    const a = THA[store.dungeon.th];
    amb.color.setRGB(a[0], a[1], a[2]);
    sun.color.setHex(0xffe9c0);
  }
  sun.intensity = inD ? .3 : LK.si;
  if (inD) amb.intensity = store.dungeon && store.dungeon.ho ? .92 : .62;
  WGM.opacity = Math.min(.9, store.night) * (CFG.q ? .92 + .08 * Math.sin(gameLoop.simTimeMs * .011) * Math.sin(gameLoop.simTimeMs * .0037) : 1);
  LPM.opacity = store.night * .42 * (CFG.q ? .9 + .1 * Math.sin(gameLoop.simTimeMs * .013) + .05 * Math.sin(gameLoop.simTimeMs * .041) : 1);
  scene.background.setRGB(inD ? .02 : LK.B[0], inD ? .02 : LK.B[1], inD ? .04 : LK.B[2]);
  {
    const sf = inD ? .8 : .62 + .38 * Math.min(1, LK.si / .5);
    for (const k in SHM) SHM[k].opacity = +k * sf;
  }
  const dl = inD ? store.dungeon && store.dungeon.ho ? .95 : .62 : store.daylight;
  if (inD) SPC.setRGB(.45 + .5 * dl, .55 + .4 * dl, .85 + .1 * dl);else SPC.setRGB(LK.S[0], LK.S[1], LK.S[2]);
  WNU.value = Math.min(1, (SPC.r + SPC.g + SPC.b) / 2.85);
  SWU.value = WTU.value = gameLoop.simTimeMs / 1000;
  ambUpd(dt);
  for (let i = FLM.length - 1; i >= 0; i--) {
    const f = FLM[i];
    if (!f.parent || !f.parent.parent) {
      FLM.splice(i, 1);
      continue;
    }
    if (dt) f.scale.set(1, 1 + .2 * Math.sin(gameLoop.simTimeMs * .018 + i * 1.7) + .08 * Math.sin(gameLoop.simTimeMs * .047 + i), 1);
  }
  SMAT.forEach(m => m.color.copy(SPC));
}
