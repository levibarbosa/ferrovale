// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { store } from '../../core/GameStore';
import { sh } from '../EntityRenderer';
import { COS, PPU, SMAT, box, lam, spr } from '../SceneManager';
import { person } from '../art/CharacterSprites';
import { G, R, T2, mk, rep, tx } from '../art/PixelCanvas';
import { bannerC, bflagC, flagC, saleC } from '../art/Sprites';
import { GTX, floorT, front2, plasterT, woodT } from '../art/Textures';
import { barrelC, crateC } from './Props3D';
import { keepers, wm } from './Village';
import { COSY } from '../../simulation/physics/MovementSystem';
import { HOUSES, HST } from '../../simulation/world/Housing';
import { hs, walls } from '../../simulation/world/SpatialGrid';

export const roofMesh = (cx, cz, w, d, y0, rise, rt, tr, gtx) => {
  const g = new THREE.Group(),
    hd = d / 2 + .6,
    an = Math.atan2(rise, hd),
    sl = Math.hypot(hd, rise),
    m = new THREE.MeshLambertMaterial({
      map: rep(rt, w + 1, sl),
      transparent: !!tr
    });
  for (const s of [1, -1]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w + 1, .3, sl), m);
    b.position.set(cx, y0 + rise / 2, cz + s * hd / 2);
    b.rotation.x = s * an;
    if (tr) b.renderOrder = 2;
    g.add(b);
  }
  const gm = new THREE.MeshLambertMaterial({
      map: rep(tr ? woodT : gtx || plasterT, tr ? 1 : .5, tr ? 1 : .5),
      transparent: !!tr,
      side: THREE.DoubleSide
    }),
    sp = new THREE.Shape([new THREE.Vector2(-hd, 0), new THREE.Vector2(hd, 0), new THREE.Vector2(0, rise)]);
  for (const s of [1, -1]) {
    const b = new THREE.Mesh(new THREE.ShapeGeometry(sp), gm);
    b.position.set(cx + s * (w / 2 + .05), y0, cz);
    b.rotation.y = s * Math.PI / 2;
    if (tr) b.renderOrder = 2;
    g.add(b);
  }
  m.g2 = gm;
  store.sceneRoot.add(g);
  return m;
};
export let stone;
let AOM;
let plM;
export let TIMB;
let CHM;
export let CAPM;
export let WGM;
let WGG;
export const CHIM = [];
export let LPM;
let LPG;
export const lpool = (x, z, s) => {
  if (!LPM.map) {
    const c = mk(32, 32),
      g = G(c);
    for (let y = 0; y < 32; y++) for (let x2 = 0; x2 < 32; x2++) {
      const r = Math.hypot(x2 - 15.5, y - 15.5) / 16;
      if (r < 1) R(g, x2, y, 1, 1, 'rgba(255,255,255,' + (r < .35 ? .9 : r < .6 ? .55 : r < .82 ? .28 : .1) + ')');
    }
    LPM.map = tx(c);
    LPM.map._k = 1;
    LPM.needsUpdate = true;
  }
  const m = new THREE.Mesh(LPG, LPM);
  m.rotation.x = -Math.PI / 2;
  m.scale.set(s, s * .8, 1);
  m.position.set(x, .04, z);
  m.renderOrder = -1;
  store.sceneRoot.add(m);
  return m;
};
export function house(cx, cz, w, d, h, rt, rise, sty) {
  if (sty === undefined) sty = Math.abs(Math.round(cx * 7 + cz * 13)) % 4;
  const sdh = Math.abs(Math.round(cx * 928 + cz * 541)) + 7,
    H = Math.round(h * PPU * COS),
    FR = front2(w, H, 0, sty, sdh),
    SD = front2(d, H, 1, sty, sdh + 3),
    S = lam(tx(SD.c)),
    F = lam(tx(FR.c));
  box(w, h, d, cx, h / 2, cz, [S, S, S, S, F, S]);
  if (sty != 1) {
    if (sty != 2) box(w + .14, .14, d + .14, cx, h * (1 - FR.fl / H), cz, TIMB);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(.16, h, .16, cx + a * w / 2, h / 2, cz + b * d / 2, TIMB);
  }
  for (const [x, y, ww, wh] of FR.wins) {
    const m = new THREE.Mesh(WGG, WGM);
    m.scale.set(ww / 16, wh * h / H, 1);
    m.position.set(cx - w / 2 + (x + ww / 2) / 16, h - (y + wh / 2) * h / H, cz + d / 2 + .02);
    m.renderOrder = 1;
    store.sceneRoot.add(m);
  }
  for (const [x, y, ww, wh] of SD.wins) {
    const m = new THREE.Mesh(WGG, WGM);
    m.scale.set(ww / 16, wh * h / H, 1);
    m.rotation.y = Math.PI / 2;
    m.position.set(cx + w / 2 + .02, h - (y + wh / 2) * h / H, cz + d / 2 - (x + ww / 2) / 16);
    m.renderOrder = 1;
    store.sceneRoot.add(m);
  }
  box(w + .3, .26, d + .3, cx, .13, cz, plM);
  {
    const a = new THREE.Mesh(new THREE.PlaneGeometry(w + 1.1, d + 1.1), AOM);
    a.rotation.x = -Math.PI / 2;
    a.position.set(cx, .028, cz + .15);
    a.renderOrder = -1;
    store.sceneRoot.add(a);
  }
  const r = [cx - w / 2 - .15, cz - d / 2 - .15, cx + w / 2 + .15, cz + d / 2 + .15];
  walls.push(r);
  hs.push(r);
  sh(cx, cz + .3, w + 2, d + 1.8, .18);
  roofMesh(cx, cz, w, d, h, rise, rt, 0, GTX[sty]);
  box(.9, 2.4, .9, cx + w * .28, h + rise * .5 + .9, cz - d * .22, CHM);
  box(1.06, .18, 1.06, cx + w * .28, h + rise * .5 + 2.15, cz - d * .22, CAPM);
  CHIM.push({
    x: cx + w * .28,
    y: h + rise * .5 + 2.3,
    z: cz - d * .22,
    k: store.currentChunkKey
  });
  return {
    cx,
    cz,
    w,
    d
  };
}
const matOf = c => {
  if (!c._m) {
    c._m = new THREE.MeshBasicMaterial({
      map: T2(c),
      alphaTest: .5,
      color: 0xf2f2f2
    });
    c._m._k = 1;
    SMAT.push(c._m);
  }
  return c._m;
};
export function mkRefresh(h) {
  if (!h.mk) return;
  h.mk.material = matOf(HST[h.k] ? store.baseHouseKey == h.k ? bflagC : flagC : saleC);
}
export function regHouse(hd, k, n, price) {
  const dx = hd.cx,
    dz = hd.cz + hd.d / 2 + .9,
    m = spr(saleC, hd.cx + 1.3, hd.cz + hd.d / 2 + .55),
    h = {
      k,
      n,
      price,
      dx,
      dz,
      mk: m
    };
  HOUSES.push(h);
  mkRefresh(h);
  return h;
}
export const prop = (c, x, z, y, cx, cz, hw) => {
  const m = spr(c, x, z);
  m.position.y = y || 0;
  if (m.fp) {
    sh(x, z - m.fp[1] / 2, m.fp[0] * 2.6 + .3, m.fp[1] * 1.4 + .2, .3);
    walls.push([x - Math.max(hw, m.fp[0]), z - m.fp[1], x + Math.max(hw, m.fp[0]), z]);
  } else {
    sh(x, z + .05, c.width / PPU * 1.1, .5, .3);
    walls.push([x - hw, z - .3, x + hw, z + .2]);
  }
};
export const mkStall = s => {
  s.fz = s.cz + .55;
  const w = s.hw * 2,
    cm = wm(w, 1.2),
    ct = lam(rep(floorT, w / 2, .55));
  box(w, 1.2, 1.1, s.cx, .6, s.cz, [cm, cm, ct, cm, cm, cm]);
  walls.push([s.cx - s.hw, s.cz - .55, s.cx + s.hw, s.cz + .55], [s.cx - s.hw - .3, s.cz - 1.7, s.cx + s.hw + .3, s.cz - .55]);
  [-1, 1].forEach(k => box(.3, 4.6, .3, s.cx + k * (s.hw + .15), 2.3, s.cz - .8, wm(.3, 4.6)));
  const W = Math.round((w + 1.6) * PPU * COSY),
    bm = new THREE.Mesh(new THREE.PlaneGeometry(W / (PPU * COSY), 14 / (PPU * COS)), new THREE.MeshBasicMaterial({
      map: tx(bannerC(s.tag, W, s.cols[0], s.cols[1])),
      alphaTest: .5
    }));
  bm.position.set(s.cx, 3.9, s.cz - .7);
  store.sceneRoot.add(bm);
  s.items.forEach((it, i) => {
    const m = spr(it.c, s.cx - s.hw + (i + .5) * w / s.items.length, s.cz);
    m.position.y = 1.2;
  });
  const kc = mk(32, 24),
    kg = G(kc);
  person(kg, 0, 0, 0, 0, s.pal);
  person(kg, 16, 0, 0, 4, s.pal);
  const kt = tx(kc);
  kt.repeat.set(.5, 1);
  keepers.push(kt);
  spr({
    width: 16,
    height: 24
  }, s.cx, s.cz - 1.15, kt);
  sh(s.cx, s.cz - 1.15, 1.1, .55);
  prop(s.cx < 0 ? barrelC : crateC, s.cx + (s.cx < 0 ? -1 : 1) * (s.hw + 1.1), s.cz + .4, 0, 0, 0, .4);
};

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  stone = new THREE.MeshLambertMaterial({
    color: 0x7b756b
  });
  stone._k = 1;
  AOM = Object.assign(new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: .28,
    depthWrite: false
  }), {
    _k: 1
  });
  plM = Object.assign(new THREE.MeshLambertMaterial({
    color: 0x6e665a
  }), {
    _k: 1
  });
  TIMB = Object.assign(new THREE.MeshLambertMaterial({
    color: 0x4a2f1c
  }), {
    _k: 1
  });
  CHM = Object.assign(lam(rep(GTX[1], .5, 1.2)), {
    _k: 1
  });
  CAPM = Object.assign(new THREE.MeshLambertMaterial({
    color: 0x3a342c
  }), {
    _k: 1
  });
  WGM = Object.assign(new THREE.MeshBasicMaterial({
    color: 0xffa848,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0
  }), {
    _k: 1
  });
  WGG = Object.assign(new THREE.PlaneGeometry(1, 1), {
    _k: 1
  });
  /* poça de luz no chão para fontes reais (lampiões): um único material compartilhado, opacidade guiada pela noite */
  LPM = Object.assign(new THREE.MeshBasicMaterial({
    color: 0xffb060,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0
  }), {
    _k: 1
  });
  LPG = Object.assign(new THREE.PlaneGeometry(1, 1), {
    _k: 1
  });
}
