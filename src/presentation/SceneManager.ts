// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../core/GameStore';
import * as THREE from 'three';
import { JOY, keys } from '../core/InputManager';
import { ri, rnd } from '../core/Random';
import { CFG, cfgSave } from '../core/SaveManager';
import { LKF } from '../data/world/lighting.data';
import { updChunks } from './ChunkRenderer';
import { pg, pl, plS, plt, psh, ptex } from './EntityRenderer';
import { T2, rep } from './art/PixelCanvas';
import { AU } from './audio/SynthAudioEngine';
import { burst } from './feedback/ParticlePool';
import { PG3, arw } from './world/DungeonBuilder';
import { GLM } from './world/InteriorBuilder';
import { NP, glows, keepers, rw, shopRoof, signM } from './world/Village';
import { worldUpd } from '../simulation/ai/BehaviorRunner';
import { npcUpd } from '../simulation/ai/NpcBehavior';
import { spd } from '../simulation/combat/DamageCalculator';
import { lantOn, own } from '../simulation/inventory/InventorySystem';
import { shops } from '../simulation/inventory/ItemCatalog';
import { clickMove, fdir, pblk } from '../simulation/physics/MovementSystem';
import { CS, DX0, DZ0, inD } from '../simulation/world/Dungeon';
import { hit } from '../simulation/world/SpatialGrid';
import { PH } from '../simulation/world/WorldClock';
import { $ } from '../ui/dom';
import { dgNear, lay } from '../ui/hud/HudController';
import { talk } from '../ui/panels/DialogBox';
import { openShop } from '../ui/panels/ShopPanel';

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
    localStorage.setItem('ferrovale_zoom', ZM);
  } catch (e) {}
  resize();
  $('zv').textContent = Math.round(ZM * 100) + '%';
}
export let SPC;
/* loop */
export const qp = (x, z) => [x, z];
export let vv;
export function tick(t) {
  requestAnimationFrame(tick);
  const rdt = Math.max(0, Math.min(.05, (t - store.lastFrameTime) / 1000 || 0));
  store.lastFrameTime = t;
  const dt = store.openPanel || store.hitstop > 0 ? 0 : rdt;
  store.hitstop = Math.max(0, store.hitstop - rdt);
  store.simTimeMs += dt * 1000;
  let mx = 0,
    mz = 0,
    jm = 1;
  if (!store.openPanel) {
    mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
    mz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
    if (!mx && !mz && JOY.a) {
      const m = Math.hypot(JOY.x, JOY.y);
      if (m > .18) {
        mx = JOY.x;
        mz = JOY.y;
        jm = Math.min(1, (m - .18) / .6);
      }
    }
  }
  if (mx || mz) {
    const a = mx * COSY + mz * SINY;
    mz = mz * COSY - mx * SINY;
    mx = a;
  }
  const mv = mx || mz;
  if (mv) {
    store.movePath = store.moveTarget = null;
    const l = Math.hypot(mx, mz),
      sp = spd() * (store.speedBoostTime > 0 ? 1.6 : 1) * dt * jm,
      nx = Math.max(store.boundX0, Math.min(store.boundX1, store.playerX + mx / l * sp));
    if (!hit(nx, store.playerZ) && !pblk(nx, store.playerZ)) store.playerX = nx;
    const nz = Math.max(store.boundZ0, Math.min(store.boundZ1, store.playerZ + mz / l * sp));
    if (!hit(store.playerX, nz) && !pblk(store.playerX, nz)) store.playerZ = nz;
    store.playerDir = fdir(mx, mz);
    store.playerAnim += dt;
  } else if (!store.movePath && !store.moveTarget) store.playerAnim = 0;
  const cm = mv ? 0 : clickMove(dt);
  store.speedBoostTime = Math.max(0, store.speedBoostTime - dt);
  updChunks(0);
  worldUpd(dt, rdt);
  const f = mv || cm ? (store.playerAnim / (store.speedBoostTime > 0 ? .09 : .13) | 0) % 4 : 0;
  if ((mv || cm) && (store.footstepTimer -= dt) <= 0) {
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
  if (inD && store.dungeon) {
    if ((store.guideArrowTimer -= dt) <= 0) {
      store.guideArrowTimer = .4;
      store.guideArrowGoal = null;
      let bd2 = 1e9;
      for (const r of store.dungeon.rooms) if (!r.sn) {
        const x = DX0 + r.cx * CS + 1,
          z = DZ0 + r.cy * CS + 1,
          e = Math.hypot(x - store.playerX, z - store.playerZ);
        if (e < bd2) {
          bd2 = e;
          store.guideArrowGoal = [x, z];
        }
      }
      if (!store.guideArrowGoal) store.guideArrowGoal = store.dungeon.boss ? [store.dungeon.boss.x, store.dungeon.boss.z] : store.dungeon.exitP || null;
    }
    const ax = store.guideArrowGoal && store.guideArrowGoal[0] - store.playerX,
      az = store.guideArrowGoal && store.guideArrowGoal[1] - store.playerZ,
      ad = store.guideArrowGoal ? Math.hypot(ax, az) : 0;
    arw.visible = ad > 3 && !store.openPanel;
    if (arw.visible) {
      arw.rotation.set(-Math.PI / 2, 0, Math.atan2(-ax, -az));
      arw.position.set(sx + ax / ad * 1.5, .07, sz + az / ad * 1.5);
      arw.material.opacity = .5 + .3 * Math.sin(store.simTimeMs / 180);
    }
  } else arw.visible = false;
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
  let best = null,
    bd = 9;
  if (!store.openPanel) {
    shops.forEach(s => {
      const nc = Math.max(s.cx - s.hw, Math.min(s.cx + s.hw, store.playerX)),
        d = Math.hypot(store.playerX - nc, store.playerZ - s.fz);
      if (d < 2.4 && store.playerZ > s.fz && d < bd) {
        bd = d;
        best = {
          t: '[E] Falar com ' + s.who,
          act: () => openShop(s)
        };
      }
    });
    NP.forEach(n => {
      const d = Math.hypot(store.playerX - n.x, store.playerZ - n.z);
      if (!n.inside && d < 2 && d < bd) {
        bd = d;
        best = {
          t: (n.shop ? '[E] Negociar com ' : '[E] Conversar com ') + n.name.split(',')[0],
          act: () => talk(n)
        };
      }
    });
    const o = dgNear();
    if (o && o.d < bd) {
      bd = o.d;
      best = o;
    }
  }
  store.nearAction = best;
  const pr = $('prompt');
  pr.style.display = best ? 'block' : 'none';
  if (best) pr.textContent = best.t;
  const tg = Math.abs(store.playerX) < 8 && store.playerZ < 1.8 && store.playerZ > -12 ? .18 : 1;
  store.shopRoofOpacity += (tg - store.shopRoofOpacity) * (1 - Math.exp(-dt * 6));
  shopRoof.opacity = signM.opacity = rw.opacity = shopRoof.g2.opacity = store.shopRoofOpacity;
  shopRoof.depthWrite = rw.depthWrite = shopRoof.g2.depthWrite = store.shopRoofOpacity > .98;
  keepers.forEach(x => x.offset.x = (store.simTimeMs / 700 | 0) % 2 * .5);
  glows.forEach((g, i) => g.material.opacity = .18 + .4 * (1 - store.daylight) + .08 * Math.sin(store.simTimeMs / 140 + i * 2) + .04 * Math.sin(store.simTimeMs / 57 + i));
  rd.render(scene, cam);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  try {
    const z = parseFloat(localStorage.getItem('ferrovale_zoom'));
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
