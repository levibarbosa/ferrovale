// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { ri } from '../../core/Random';
import { FLM, scene } from '../SceneManager';
import { person } from '../art/CharacterSprites';
import { G, R, dkn, mk, tx } from '../art/PixelCanvas';
import { gableCan, roofThatch, woodT } from '../art/Textures';
import { cofC } from './DungeonBuilder';
import { CS, DX0 } from '../../simulation/world/Dungeon';

export let IA;
/* objetos 3D (móveis, barris, caixas, baús, lampiões, poço, pedras) */
const K3 = {};
export const km = (k, f) => K3[k] || (K3[k] = Object.assign(f(), {
  _k: 1
}));
const lamC = (c, rx, ry) => {
  const t = tx(c, 1);
  t._k = 1;
  if (rx) t.repeat.set(rx, ry || 1);
  return new THREE.MeshLambertMaterial({
    map: t
  });
};
export const col3 = c => km('c' + c, () => new THREE.MeshLambertMaterial({
  color: c
}));
const fl3 = c => km('f' + c, () => new THREE.MeshBasicMaterial({
  color: c
}));
export const BX = (g, w, h, d, x, y, z, m) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z);
  g.add(o);
  return o;
};
export const CY = (g, rt, rb, h, x, y, z, m, sg) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, sg || 10), m);
  o.position.set(x, y, z);
  g.add(o);
  return o;
};
export const G3 = (x, z, hw, dp) => {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.fp = [hw, dp];
  return g;
};
export const add3 = g => {
  scene.add(g);
  return g;
};
export const MW = () => km('mw', () => new THREE.MeshLambertMaterial({
  map: woodT
}));
const MDW = () => col3(0x4a2f1c);
export const MIR = () => col3(0x34343c);
const MST = () => km('mst', () => lamC(gableCan(1), .5, .5));
let staveC;
let chestFC;
let chestTC;
let lanternC;
let deskTC;
export function topTex(k) {
  const c = mk(32, 32),
    g = G(c);
  if (k == 'stone' || k == 'crypt') {
    const P2 = k == 'crypt' ? ['#6a6676', '#5e5a6a', '#767282', '#54506a'] : ['#9a9284', '#8a8274', '#a8a092', '#7e786c'],
      hl = k == 'crypt' ? '#8a8698' : '#bab2a2';
    R(g, 0, 0, 32, 32, k == 'crypt' ? '#2e2a36' : '#4e4840');
    for (let y = 0; y < 32; y += 8) {
      const o = (y >> 3) % 2 * 6;
      for (let x = -o; x < 32; x += 12) {
        const a = Math.max(0, x + 1),
          b = Math.min(32, x + 12);
        if (b <= a) continue;
        R(g, a, y + 1, b - a, 6, P2[ri(4)]);
        R(g, a, y + 1, b - a, 1, hl);
        R(g, a, y + 6, b - a, 1, P2[3]);
        for (let i = 0; i < 3; i++) R(g, a + ri(b - a), y + 2 + ri(4), 1, 1, P2[3]);
      }
    }
  } else if (k == 'rock' || k == 'mine') {
    R(g, 0, 0, 32, 32, k == 'mine' ? '#5a4a38' : '#4a3e34');
    for (let i = 0; i < 16; i++) {
      const x = ri(28),
        y = ri(28),
        w = 3 + ri(5),
        h = 2 + ri(4);
      R(g, x, y, w, h, (k == 'mine' ? ['#6a5844', '#7a6650', '#4a3c2c'] : ['#5a4c40', '#665648', '#3e342c'])[ri(3)]);
      R(g, x, y, w, 1, k == 'mine' ? '#8a7458' : '#7a6a58');
    }
    for (let i = 0; i < 3; i++) {
      let x = ri(32),
        y = ri(32);
      for (let j = 0; j < 8; j++) {
        R(g, x & 31, y & 31, 1, 1, '#1c1610');
        x += ri(3) - 1;
        y += 1;
      }
    }
    if (k == 'rock') for (let i = 0; i < 12; i++) R(g, ri(32), ri(32), 1 + ri(2), 1, ['#4f7a3a', '#5f9246'][ri(2)]);else {
      R(g, 0, 13, 32, 6, '#6b4423');
      R(g, 0, 13, 32, 1, '#8b5a2f');
      R(g, 0, 18, 32, 1, '#3a2414');
      for (let x = 3; x < 32; x += 9) R(g, x, 15, 1, 1, '#2a2a2e');
    }
  } else {
    const b = k == 'wood' ? ['#6a4428', '#7a5030', '#5e3c24'] : ['#84583a', '#7a5030', '#946436'];
    for (let y = 0; y < 32; y += 6) {
      R(g, 0, y, 32, 6, b[(y / 6 | 0) % 3]);
      R(g, 0, y + 5, 32, 1, '#3a2414');
      const o = ri(32);
      R(g, o, y, 1, 5, '#3a2414');
      for (let i = 0; i < 5; i++) R(g, ri(30), y + 1 + ri(4), 2 + ri(3), 1, '#4e3018');
      R(g, (o + 3) % 32, y + 2, 1, 1, '#2a2a2e');
    }
    if (k == 'wood') {
      R(g, 0, 0, 2, 32, '#3a2414');
      R(g, 30, 0, 2, 32, '#3a2414');
    }
  }
  return c;
}
function barrel3(x, z) {
  const g = G3(x, z, .38, .76),
    sd = km('stv', () => lamC(staveC, 3, 1));
  CY(g, .34, .34, .86, 0, .43, -.38, [sd, MW(), MW()], 12);
  CY(g, .365, .365, .07, 0, .2, -.38, MIR(), 12);
  CY(g, .365, .365, .07, 0, .66, -.38, MIR(), 12);
  return g;
}
function crate3(x, z) {
  const g = G3(x, z, .42, .84);
  BX(g, .8, .8, .8, 0, .4, -.42, km('crt', () => lamC(crateC)));
  return g;
}
export function chest3(x, z, big) {
  const k = big ? 1.3 : 1,
    g = G3(x, z, .48 * k, .6 * k),
    mf = km('chf', () => lamC(chestFC)),
    mt = km('cht', () => lamC(chestTC)),
    M = [mf, mf, mt, mt, mf, mf];
  BX(g, .9 * k, .42 * k, .55 * k, 0, .21 * k, -.3 * k, M);
  const pv = new THREE.Group();
  pv.position.set(0, .42 * k, -.575 * k);
  g.add(pv);
  BX(pv, .92 * k, .16 * k, .57 * k, 0, .08 * k, .285 * k, M);
  g.lid = pv;
  return g;
}
export function openLid(g) {
  if (g && g.lid) g.lid.rotation.x = -1.15;
}
function lamp3(x, z) {
  const g = G3(x, z, .12, .24);
  BX(g, .12, 1.75, .12, 0, .875, -.12, col3(0x3a2a1c));
  BX(g, .22, .06, .22, 0, 1.76, -.12, MIR());
  BX(g, .26, .3, .26, 0, 1.94, -.12, km('lnt', () => new THREE.MeshBasicMaterial({
    map: tx(lanternC)
  })));
  const cp = new THREE.Mesh(new THREE.ConeGeometry(.22, .18, 4), MIR());
  cp.position.set(0, 2.18, -.12);
  cp.rotation.y = Math.PI / 4;
  g.add(cp);
  return g;
}
function well3(x, z) {
  const g = G3(x, z, .8, 1.5),
    ms = km('wst', () => lamC(gableCan(1), 2, .6));
  CY(g, .75, .8, .7, 0, .35, -.75, [ms, col3(0x6a6458), ms], 14);
  CY(g, .62, .62, .02, 0, .66, -.75, col3(0x1a2a3a), 14);
  for (const k of [-1, 1]) BX(g, .1, 1.45, .1, k * .68, 1.05, -.75, col3(0x5a3a20));
  for (const k of [-1, 1]) {
    const r = BX(g, 1.9, .06, .72, 0, 1.95, -.75 + k * .28, col3(0x8a3a24));
    r.rotation.x = k * .6;
  }
  BX(g, 1.3, .08, .08, 0, 1.45, -.75, col3(0x5a3a20));
  BX(g, .18, .22, .18, .2, 1.2, -.75, col3(0x6b4423));
  return g;
}
function rock3(x, z, ore) {
  const g = G3(x, z, .45, .6),
    m = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 0), km('rk', () => new THREE.MeshLambertMaterial({
      color: 0x8a867e,
      flatShading: true
    })));
  m.scale.set(.95, .55, .75);
  m.position.set(0, .2, -.3);
  m.rotation.y = (x * 7.3 + z * 3.1) % 6.28;
  g.add(m);
  if (ore) for (let i = 0; i < 3; i++) BX(g, .12, .08, .12, (i - 1) * .22, .42, -.32 + i % 2 * .14, col3(0xe0c040));
  return g;
}
export function stal3(x, z) {
  const g = G3(x, z, .3, .5),
    m = new THREE.Mesh(new THREE.ConeGeometry(.3, 1.1, 6), km('stl', () => new THREE.MeshLambertMaterial({
      color: 0x6a5a4a,
      flatShading: true
    })));
  m.position.set(0, .55, -.28);
  g.add(m);
  return g;
}
export function crystal3(x, z) {
  const g = G3(x, z, .3, .5),
    mt = km('cry', () => new THREE.MeshLambertMaterial({
      color: 0x4aa8ff,
      emissive: 0x1a5aa0,
      flatShading: true
    }));
  for (const [a, b, s2] of [[0, -.25, 1], [-.22, -.15, .6], [.2, -.32, .7]]) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(.26 * s2, 0), mt);
    m.scale.set(1, 1.9, 1);
    m.position.set(a, .48 * s2, b);
    m.rotation.z = a * 1.2;
    g.add(m);
  }
  return g;
}
export function coffin3(x, z) {
  const g = G3(x, z, .72, .8),
    mt = km('cof', () => lamC(cofC));
  BX(g, 1.4, .32, .72, 0, .16, -.4, [col3(0x4a3a30), col3(0x4a3a30), mt, mt, col3(0x4a3a30), col3(0x4a3a30)]);
  return g;
}
export function urn3(x, z) {
  const g = G3(x, z, .26, .5);
  CY(g, .16, .24, .42, 0, .21, -.25, col3(0x6a5a8a), 10);
  CY(g, .1, .14, .14, 0, .49, -.25, col3(0x6a5a8a), 10);
  CY(g, .14, .14, .04, 0, .58, -.25, col3(0xc8a040), 10);
  return g;
}
export function cart3(x, z) {
  const g = G3(x, z, .65, .8);
  BX(g, 1.2, .45, .7, 0, .5, -.4, MW());
  for (const a of [-.25, .15]) BX(g, .3, .2, .28, a, .82, -.4, col3(0x5a6470));
  for (const a of [-.45, .45]) for (const b of [-.78, -.02]) {
    const w = CY(g, .24, .24, .08, a, .24, b, MIR(), 10);
    w.rotation.x = Math.PI / 2;
  }
  return g;
}
export function candle3(x, z) {
  const g = G3(x, z, 0, .1);
  for (const [a, b, h] of [[0, -.05, .28], [-.12, -.1, .2], [.1, -.12, .16]]) {
    CY(g, .04, .04, h, a, h / 2, b, col3(0xe8e0c8), 6);
    BX(g, .05, .08, .05, a, h + .05, b, fl3(0xffa030));
  }
  return g;
}
function bed3(x, z, col, hay) {
  const g = G3(x, z, .9, 1.1),
    c0 = -.55,
    cn = parseInt(col.slice(1), 16);
  if (hay) {
    BX(g, 1.6, .28, 1, 0, .14, c0, km('hay', () => new THREE.MeshLambertMaterial({
      map: roofThatch
    })));
    BX(g, 1, .06, .92, .2, .31, c0, col3(0x5a7a9a));
    BX(g, .35, .1, .6, -.5, .33, c0, col3(0xeae2d0));
    return g;
  }
  BX(g, 1.8, .3, 1.05, 0, .18, c0, MW());
  BX(g, 1.7, .16, .97, 0, .4, c0, col3(0xeae2d0));
  BX(g, 1.15, .08, 1.01, .3, .5, c0, col3(cn));
  BX(g, .36, .12, .7, -.6, .53, c0, col3(0xffffff));
  BX(g, .1, .85, 1.05, -.9, .52, c0, MW());
  BX(g, .1, .55, 1.05, .9, .38, c0, MW());
  return g;
}
function table3(x, z, map) {
  const g = G3(x, z, map ? .75 : .65, map ? .9 : .75),
    w = map ? 1.5 : 1.3,
    d = map ? .9 : .75,
    top = map ? km('mapt', () => lamC(IA.mapW)) : MW();
  BX(g, w, .1, d, 0, .72, -d / 2, [MW(), MW(), top, MW(), MW(), MW()]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) BX(g, .09, .67, .09, a * (w / 2 - .1), .335, -d / 2 + b * (d / 2 - .1), MDW());
  if (!map) {
    CY(g, .07, .07, .13, -.35, .84, -.42, col3(0x8a8a96), 8);
    CY(g, .04, .04, .16, .42, .85, -.45, col3(0xece4d0), 6);
    BX(g, .05, .07, .05, .42, .97, -.45, fl3(0xffa030));
    BX(g, .26, .08, .12, 0, .81, -.3, col3(0xc8863a));
  }
  return g;
}
function desk3(x, z) {
  const g = G3(x, z, 1, .8);
  BX(g, 2, .75, .8, 0, .375, -.4, [MW(), MW(), km('dsk', () => lamC(deskTC)), MW(), MDW(), MW()]);
  CY(g, .04, .04, .16, .75, .83, -.6, col3(0xece4d0), 6);
  BX(g, .05, .07, .05, .75, .95, -.6, fl3(0xffa030));
  return g;
}
function stool3(x, z) {
  const g = G3(x, z, .22, .44);
  CY(g, .22, .2, .08, 0, .44, -.22, MW(), 10);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.09;
    BX(g, .05, .4, .05, Math.cos(a) * .13, .2, -.22 + Math.sin(a) * .13, MDW());
  }
  return g;
}
function bench3(x, z) {
  const g = G3(x, z, .7, .36);
  BX(g, 1.4, .08, .35, 0, .44, -.18, MW());
  for (const a of [-.55, .55]) BX(g, .08, .4, .3, a, .2, -.18, MDW());
  return g;
}
function chair3(x, z) {
  const g = G3(x, z, .3, .6);
  BX(g, .6, .08, .55, 0, .48, -.3, MW());
  BX(g, .6, .9, .08, 0, .93, -.55, MW());
  BX(g, .44, .6, .02, 0, .98, -.5, col3(0x7a1e24));
  for (const a of [-1, 1]) for (const b of [-.08, -.52]) BX(g, .06, .45, .06, a * .25, .22, b, MDW());
  return g;
}
function book3(x, z) {
  const g = G3(x, z, .5, .42);
  BX(g, 1, 1.7, .4, 0, .85, -.21, [MDW(), MDW(), MDW(), MDW(), km('bkf', () => lamC(IA.book)), MDW()]);
  return g;
}
function hearth3(x, z) {
  const g = G3(x, z, .8, .62);
  BX(g, 1.6, 1.6, .6, 0, .8, -.31, [MST(), MST(), MST(), MST(), km('hth', () => new THREE.MeshBasicMaterial({
    map: tx(IA.hearth),
    color: 0xe8e0d8
  })), MST()]);
  BX(g, 1.75, .12, .7, 0, 1.62, -.33, MDW());
  BX(g, 1.25, .75, .45, 0, 2.05, -.28, MST());
  return g;
}
function pit3(x, z) {
  const g = G3(x, z, .6, .9),
    c0 = -.45;
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.28;
    BX(g, .2, .15, .2, Math.cos(a) * .48, .075, c0 + Math.sin(a) * .38, col3(0x8f877a));
  }
  for (const r of [.6, -.6]) {
    const l = BX(g, .6, .08, .08, 0, .08, c0, col3(0x5a3a20));
    l.rotation.y = r;
  }
  for (const [a, b, h, c] of [[0, 0, .42, 0xff8020], [-.1, .06, .3, 0xffb030], [.12, -.05, .28, 0xffb030], [0, .02, .2, 0xffe070]]) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(.11, h, 5), fl3(c));
    f.position.set(a, .1 + h / 2, c0 + b);
    f.userData.h = h;
    g.add(f);
    FLM.push(f);
  }
  return g;
}
function caul3(x, z) {
  const g = G3(x, z, .38, .72);
  CY(g, .36, .28, .45, 0, .42, -.36, col3(0x2a2a30), 12);
  CY(g, .32, .32, .02, 0, .65, -.36, fl3(0x5ab84a), 12);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.09;
    BX(g, .06, .25, .06, Math.cos(a) * .22, .12, -.36 + Math.sin(a) * .22, MIR());
  }
  return g;
}
function cand3(x, z) {
  const g = G3(x, z, .2, .4);
  CY(g, .16, .2, .06, 0, .03, -.2, MIR(), 8);
  CY(g, .035, .035, 1, 0, .53, -.2, MIR(), 6);
  CY(g, .12, .06, .05, 0, 1.05, -.2, MIR(), 8);
  CY(g, .04, .04, .15, 0, 1.15, -.2, col3(0xece4d0), 6);
  BX(g, .05, .08, .05, 0, 1.27, -.2, fl3(0xffa030));
  return g;
}
function rack3(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  for (const a of [-.5, .5]) BX(g, .08, 1.15, .08, a, .58, -.1, MDW());
  for (const y of [.2, 1.1]) BX(g, 1.1, .06, .06, 0, y, -.1, MDW());
  for (const a of [-.25, .05]) {
    BX(g, .05, .9, .02, a, .62, -.05, col3(0xdfe6ee));
    BX(g, .22, .04, .05, a, .3, -.05, col3(0xc8a040));
  }
  const sh2 = CY(g, .24, .24, .05, .32, .62, -.02, col3(0xa3262a), 12);
  sh2.rotation.x = Math.PI / 2;
  BX(g, .08, .08, .04, .32, .62, .01, col3(0xc8a040));
  if (x - DX0 < CS + 1.6 && x - DX0 > 0) g.rotation.y = Math.PI / 2;
  return g;
}
function pot3(x, z) {
  const g = G3(x, z, 0, .36);
  CY(g, .17, .12, .28, 0, .14, -.18, col3(0xb8653a), 10);
  for (let i = 0; i < 4; i++) {
    const l = BX(g, .07, .26, .02, (i - 1.5) * .07, .4, -.18, col3([0x4a9a3a, 0x5fb84a][i % 2]));
    l.rotation.y = i * .8;
    l.rotation.z = (i - 1.5) * .3;
  }
  BX(g, .07, .07, .07, 0, .55, -.18, col3(0xe86a8a));
  return g;
}
export let barrelC;
export let crateC;
export let lampC;
export let glowC;
export let boulderC;
export let oreRC;

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  IA = (() => {
    const K = '#1c1410',
      D = (w, h, f) => {
        const c = mk(w, h),
          g = G(c);
        f(g);
        return c;
      },
      o = (g, x, y, w, h, c) => {
        R(g, x - 1, y - 1, w + 2, h + 2, K);
        R(g, x, y, w, h, c);
      },
      dk = (c, f) => dkn(c, f);
    const bed = col => D(26, 17, g => {
      o(g, 2, 1, 22, 5, '#7a4a28');
      R(g, 2, 1, 22, 1, '#9a6a3a');
      o(g, 1, 6, 24, 8, '#eae2d0');
      R(g, 3, 7, 8, 3, '#ffffff');
      R(g, 15, 7, 8, 3, '#ffffff');
      R(g, 1, 10, 24, 4, col);
      R(g, 1, 13, 24, 1, dk(col, .7));
      o(g, 1, 14, 24, 1, '#6b4423');
      R(g, 1, 15, 2, 2, K);
      R(g, 23, 15, 2, 2, K);
    });
    const hay = D(24, 12, g => {
      o(g, 1, 3, 22, 7, '#c8a458');
      for (let i = 0; i < 40; i++) R(g, 1 + ri(22), 3 + ri(7), 1, 1, ['#e0c070', '#a8843e', '#d8b860'][ri(3)]);
      R(g, 8, 4, 13, 5, '#5a7a9a');
      R(g, 8, 8, 13, 1, '#3a5a7a');
      R(g, 2, 4, 5, 3, '#eae2d0');
    });
    const table = D(22, 15, g => {
      o(g, 1, 4, 20, 4, '#9a6a3a');
      R(g, 1, 4, 20, 1, '#b8844a');
      R(g, 1, 7, 20, 1, '#6b4423');
      o(g, 2, 9, 2, 5, '#6b4423');
      o(g, 18, 9, 2, 5, '#6b4423');
      o(g, 4, 1, 3, 3, '#8a8a96');
      R(g, 15, 0, 1, 1, '#ffb030');
      o(g, 15, 1, 2, 3, '#ece4d0');
      o(g, 9, 2, 4, 2, '#c8863a');
    });
    const stool = D(9, 8, g => {
        o(g, 1, 1, 7, 2, '#9a6a3a');
        o(g, 2, 4, 1, 3, '#6b4423');
        o(g, 6, 4, 1, 3, '#6b4423');
      }),
      bench = D(24, 8, g => {
        o(g, 1, 1, 22, 2, '#9a6a3a');
        o(g, 3, 4, 2, 3, '#6b4423');
        o(g, 19, 4, 2, 3, '#6b4423');
      });
    const chair = D(12, 19, g => {
      o(g, 2, 1, 8, 9, '#7a4a28');
      R(g, 3, 2, 6, 7, '#7a1e24');
      o(g, 1, 10, 10, 3, '#9a6a3a');
      o(g, 2, 14, 2, 4, '#6b4423');
      o(g, 8, 14, 2, 4, '#6b4423');
    });
    const book = D(16, 27, g => {
      o(g, 1, 1, 14, 25, '#5a3418');
      for (let s2 = 0; s2 < 3; s2++) {
        const y = 3 + s2 * 8;
        R(g, 2, y, 12, 6, '#2a1a10');
        let x = 2;
        while (x < 13) {
          const bw = 1 + ri(2),
            bh = 4 + ri(2);
          R(g, x, y + 6 - bh, Math.min(bw, 14 - x), bh, ['#7a1e24', '#2f5aa0', '#3a7a3a', '#c8a040', '#6a3f8a'][ri(5)]);
          x += bw + (ri(4) ? 0 : 1);
        }
        R(g, 2, y + 6, 12, 1, '#7a4a28');
      }
    });
    const hearth = D(26, 30, g => {
      o(g, 1, 8, 24, 21, '#8f877a');
      for (let y = 9; y < 29; y += 4) for (let x = y % 8 ? 2 : 4; x < 24; x += 6) R(g, x, y, 5, 3, ['#a39b8c', '#7d766a'][ri(2)]);
      o(g, 4, 0, 18, 8, '#7d766a');
      R(g, 4, 7, 18, 1, '#5a5248');
      R(g, 6, 16, 14, 12, '#140c08');
      R(g, 7, 15, 12, 1, '#140c08');
      for (let i = 0; i < 30; i++) {
        const x = 8 + ri(10),
          y = 20 + ri(7);
        R(g, x, y, 1, 2, ['#ff8020', '#ffb030', '#ffe070', '#e04010'][ri(4)]);
      }
      R(g, 7, 27, 12, 1, '#3a2a1c');
      R(g, 3, 28, 20, 1, '#5a5248');
    });
    const pit = D(18, 10, g => {
      for (let i = 0; i < 14; i++) R(g, 6 + ri(6), 1 + ri(5), 1, 2, ['#ff8020', '#ffb030', '#ffe070'][ri(3)]);
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * 6.28;
        o(g, 8 + Math.round(Math.cos(a) * 6), 5 + Math.round(Math.sin(a) * 2.5), 2, 2, '#8f877a');
      }
    });
    const caul = D(14, 13, g => {
      o(g, 1, 3, 12, 8, '#2a2a30');
      R(g, 2, 3, 10, 2, '#5ab84a');
      R(g, 4, 3, 2, 1, '#9ae07a');
      o(g, 2, 11, 2, 1, '#2a2a30');
      o(g, 10, 11, 2, 1, '#2a2a30');
      R(g, 3, 6, 8, 1, '#45454e');
    });
    const desk = D(32, 16, g => {
      o(g, 1, 4, 30, 5, '#7a4a28');
      R(g, 1, 4, 30, 1, '#9a6a3a');
      o(g, 2, 10, 3, 5, '#5a3418');
      o(g, 27, 10, 3, 5, '#5a3418');
      R(g, 1, 9, 30, 1, '#5a3418');
      R(g, 5, 2, 6, 3, '#ece4d0');
      R(g, 6, 3, 4, 1, '#9a9080');
      o(g, 13, 2, 6, 2, '#7a1e24');
      R(g, 13, 2, 6, 1, '#c8a040');
      R(g, 21, 0, 1, 4, '#e8e8e8');
      R(g, 22, 0, 1, 2, '#c8c8c8');
      R(g, 26, 0, 1, 1, '#ffb030');
      o(g, 26, 1, 2, 3, '#ece4d0');
    });
    const cand = D(7, 17, g => {
      R(g, 3, 0, 1, 1, '#ffb030');
      R(g, 3, 1, 1, 1, '#ffe070');
      o(g, 2, 2, 3, 3, '#ece4d0');
      o(g, 3, 6, 1, 9, '#3a3a40');
      o(g, 1, 15, 5, 1, '#3a3a40');
    });
    const mapT = D(24, 14, g => {
      o(g, 1, 3, 22, 5, '#7a4a28');
      R(g, 3, 3, 18, 4, '#e8d8a8');
      R(g, 6, 4, 4, 2, '#7aa86a');
      R(g, 12, 5, 5, 1, '#5a8ab0');
      R(g, 16, 3, 1, 3, '#7a1e24');
      o(g, 2, 9, 2, 4, '#5a3418');
      o(g, 20, 9, 2, 4, '#5a3418');
    });
    const rack = D(18, 19, g => {
      o(g, 1, 2, 16, 2, '#6b4423');
      o(g, 1, 14, 16, 2, '#6b4423');
      o(g, 2, 4, 1, 10, '#6b4423');
      o(g, 15, 4, 1, 10, '#6b4423');
      R(g, 5, 0, 1, 14, '#dfe6ee');
      R(g, 4, 10, 3, 1, '#f4c542');
      R(g, 9, 0, 1, 14, '#dfe6ee');
      R(g, 8, 10, 3, 1, '#f4c542');
      o(g, 12, 5, 3, 6, '#a3262a');
      R(g, 13, 6, 1, 4, '#f4c542');
    });
    const pot = D(9, 11, g => {
      for (let i = 0; i < 7; i++) R(g, 2 + ri(5), ri(5), 1, 2 + ri(2), ['#4a9a3a', '#5fb84a', '#3a7a2a'][ri(3)]);
      R(g, 3, 0, 1, 1, '#e86a8a');
      o(g, 2, 5, 5, 5, '#b8653a');
      R(g, 2, 5, 5, 1, '#d8854a');
    });
    const mayor = D(16, 24, g => person(g, 0, 0, 0, 0, {
      body: '#7a1e24',
      belt: '#f4c542',
      boot: '#2a1a0e',
      skin: '#e0b090',
      hair: '#cfcfcf',
      apron: '#c8a040',
      cape: '#4a1a2a',
      hs: 'long',
      dress: 1
    }));
    const rug = (a, b) => D(32, 20, g => {
      R(g, 0, 0, 32, 20, b);
      R(g, 1, 1, 30, 18, a);
      R(g, 3, 3, 26, 14, b);
      R(g, 4, 4, 24, 12, a);
      for (let x = 6; x < 27; x += 4) R(g, x, 9, 2, 2, b);
      for (let x = 0; x < 32; x += 2) {
        R(g, x, 0, 1, 1, '#e8d8a8');
        R(g, x, 19, 1, 1, '#e8d8a8');
      }
    });
    const carpet = D(16, 48, g => {
        R(g, 0, 0, 16, 48, '#c8a040');
        R(g, 1, 0, 14, 48, '#8a1e24');
        R(g, 3, 0, 10, 48, '#a8282e');
        for (let y = 4; y < 48; y += 8) R(g, 7, y, 2, 2, '#c8a040');
      }),
      mat = D(18, 10, g => {
        R(g, 0, 0, 18, 10, '#5a3e22');
        R(g, 1, 1, 16, 8, '#8a6a3a');
        for (let x = 2; x < 16; x += 2) R(g, x, 2, 1, 6, '#6b4a26');
      });
    const win = D(16, 19, g => {
      R(g, 0, 2, 16, 17, '#8f877a');
      R(g, 2, 0, 12, 2, '#8f877a');
      R(g, 1, 3, 14, 15, '#b0a898');
      R(g, 3, 3, 10, 13, K);
      R(g, 4, 4, 8, 11, '#a8c4d4');
      for (let y = 4; y < 15; y += 3) R(g, 4, y, 8, 1, '#4a4038');
      for (let x = 4; x < 12; x += 3) R(g, x, 4, 1, 11, '#4a4038');
      R(g, 4, 4, 8, 1, '#d8ecf4');
      R(g, 2, 16, 12, 2, '#a39b8c');
    });
    const tap = c2 => D(14, 22, g => {
      R(g, 0, 0, 14, 2, '#5a3418');
      R(g, 1, 2, 12, 18, '#c8a040');
      R(g, 2, 2, 10, 17, c2);
      for (let x = 2; x < 12; x += 2) R(g, x, 19, 1, 2, c2);
      R(g, 5, 7, 4, 6, '#c8a040');
      R(g, 6, 8, 2, 4, c2);
    });
    const shelf = D(20, 11, g => {
      R(g, 0, 8, 20, 2, '#6b4423');
      R(g, 1, 10, 2, 1, '#4a2f18');
      R(g, 17, 10, 2, 1, '#4a2f18');
      o(g, 2, 4, 3, 4, '#b8653a');
      o(g, 7, 3, 3, 5, '#4a7a9a');
      o(g, 12, 5, 2, 3, '#e8e0c8');
      o(g, 15, 2, 3, 6, '#7a1e24');
    });
    const herbs = D(20, 9, g => {
      R(g, 0, 0, 20, 1, '#6b4423');
      for (let x = 2; x < 19; x += 5) {
        R(g, x + 1, 1, 1, 2, '#c8a458');
        for (let i = 0; i < 7; i++) R(g, x + ri(3), 3 + ri(5), 1, 1, ['#5a8a3a', '#7aa84a', '#8a6a3a'][ri(3)]);
      }
    });
    const banP = D(12, 26, g => {
      R(g, 0, 0, 12, 1, '#3a2414');
      R(g, 1, 1, 10, 22, '#7a1e24');
      R(g, 1, 1, 10, 1, '#c8a040');
      for (let x = 1; x < 11; x += 3) R(g, x, 23, 2, 2, '#7a1e24');
      R(g, 4, 6, 4, 4, '#f4c542');
      R(g, 5, 10, 2, 6, '#f4c542');
      R(g, 3, 12, 6, 1, '#f4c542');
    });
    const mapW = D(24, 17, g => {
      R(g, 0, 0, 24, 17, '#5a3418');
      R(g, 1, 1, 22, 15, '#e8d8a8');
      R(g, 3, 3, 7, 5, '#9ac07a');
      R(g, 12, 6, 8, 6, '#9ac07a');
      R(g, 5, 10, 5, 1, '#5a8ab0');
      R(g, 10, 4, 1, 8, '#a07a4a');
      R(g, 17, 3, 2, 2, '#7a1e24');
    });
    const well = D(20, 24, g => {
      o(g, 2, 13, 16, 9, '#8f877a');
      for (let y = 14; y < 22; y += 3) for (let x = y % 2 ? 3 : 5; x < 17; x += 5) R(g, x, y, 4, 2, '#a39b8c');
      R(g, 4, 13, 12, 2, '#1a2a3a');
      o(g, 3, 3, 1, 10, '#6b4423');
      o(g, 16, 3, 1, 10, '#6b4423');
      o(g, 1, 0, 18, 3, '#7a3320');
      R(g, 1, 0, 18, 1, '#a8482a');
      R(g, 9, 4, 1, 6, '#8a7a66');
      o(g, 8, 9, 3, 3, '#6b4423');
    });
    const puff = D(12, 12, g => {
      for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
        const r = Math.hypot(x - 5.5, y - 5.5);
        if (r < 5.6) R(g, x, y, 1, 1, r < 3 ? '#d8d4cc' : '#b8b4ac');
      }
    });
    return {
      bed,
      hay,
      table,
      stool,
      bench,
      chair,
      book,
      hearth,
      pit,
      caul,
      desk,
      cand,
      mapT,
      rack,
      pot,
      mayor,
      rug,
      carpet,
      mat,
      win,
      tap,
      shelf,
      herbs,
      banP,
      mapW,
      well,
      puff
    };
  })();
  staveC = (() => {
    const c = mk(16, 16),
      g = G(c);
    for (let x = 0; x < 16; x += 4) {
      R(g, x, 0, 4, 16, ['#8b5a2f', '#7a4e28', '#946436', '#84542c'][x / 4]);
      R(g, x, 0, 1, 16, '#4a2f18');
    }
    return c;
  })();
  chestFC = (() => {
    const c = mk(16, 8),
      g = G(c);
    R(g, 0, 0, 16, 8, '#8b5a2f');
    for (let y = 0; y < 8; y += 3) R(g, 0, y, 16, 1, '#5a3a1c');
    R(g, 2, 0, 2, 8, '#3a3a44');
    R(g, 12, 0, 2, 8, '#3a3a44');
    R(g, 7, 1, 2, 3, '#f4c542');
    R(g, 7, 3, 2, 1, '#8a6a20');
    return c;
  })();
  chestTC = (() => {
    const c = mk(16, 16),
      g = G(c);
    R(g, 0, 0, 16, 16, '#9a6436');
    for (let y = 0; y < 16; y += 4) R(g, 0, y, 16, 1, '#5a3a1c');
    R(g, 2, 0, 2, 16, '#3a3a44');
    R(g, 12, 0, 2, 16, '#3a3a44');
    return c;
  })();
  lanternC = (() => {
    const c = mk(8, 8),
      g = G(c);
    R(g, 0, 0, 8, 8, '#1c1410');
    R(g, 1, 1, 6, 6, '#ffd36a');
    R(g, 3, 1, 2, 6, '#fff2b0');
    R(g, 1, 4, 6, 1, '#2a2a30');
    return c;
  })();
  deskTC = (() => {
    const c = mk(32, 13),
      g = G(c);
    R(g, 0, 0, 32, 13, '#8a5a32');
    for (let y = 0; y < 13; y += 4) R(g, 0, y, 32, 1, '#6a4428');
    R(g, 4, 3, 7, 5, '#ece4d0');
    R(g, 5, 4, 5, 1, '#9a9080');
    R(g, 5, 6, 4, 1, '#9a9080');
    R(g, 14, 2, 7, 6, '#7a1e24');
    R(g, 14, 2, 7, 1, '#c8a040');
    R(g, 23, 3, 1, 6, '#e8e8e8');
    R(g, 25, 5, 3, 3, '#2a2a30');
    return c;
  })();
  [['table', (x, z) => table3(x, z)], ['mapT', (x, z) => table3(x, z, 1)], ['stool', stool3], ['bench', bench3], ['chair', chair3], ['book', book3], ['hearth', hearth3], ['pit', pit3], ['caul', caul3], ['desk', desk3], ['cand', cand3], ['rack', rack3], ['pot', pot3], ['well', well3], ['hay', (x, z) => bed3(x, z, '#5a7a9a', 1)]].forEach(([k, f]) => IA[k]._b3 = f);
  {
    const b0 = IA.bed;
    IA.bed = c2 => {
      const c = b0(c2);
      c._b3 = (x, z) => bed3(x, z, c2);
      return c;
    };
  }
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  /* decoração */
  barrelC = (() => {
    const c = mk(12, 14),
      g = G(c);
    R(g, 0, 1, 12, 13, '#1c1410');
    R(g, 1, 0, 10, 14, '#1c1410');
    R(g, 1, 1, 10, 12, '#8b5a2f');
    R(g, 3, 1, 1, 12, '#a5703a');
    R(g, 0, 4, 12, 2, '#3a3a44');
    R(g, 0, 9, 12, 2, '#3a3a44');
    R(g, 1, 0, 10, 1, '#c99a5a');
    return c;
  })();
  crateC = (() => {
    const c = mk(14, 14),
      g = G(c);
    R(g, 0, 0, 14, 14, '#1c1410');
    R(g, 1, 1, 12, 12, '#a5703a');
    R(g, 1, 1, 12, 2, '#c99a5a');
    R(g, 3, 3, 1, 9, '#6b4423');
    R(g, 10, 3, 1, 9, '#6b4423');
    for (let i = 0; i < 10; i++) R(g, 2 + i, 2 + i, 1, 1, '#6b4423');
    return c;
  })();
  lampC = (() => {
    const c = mk(8, 30),
      g = G(c);
    R(g, 2, 8, 4, 22, '#1c1410');
    R(g, 3, 8, 2, 22, '#4a3626');
    R(g, 0, 0, 8, 9, '#1c1410');
    R(g, 1, 1, 6, 7, '#ffd36a');
    R(g, 3, 2, 2, 5, '#fff2b0');
    R(g, 0, 0, 8, 1, '#1c1410');
    return c;
  })();
  barrelC._b3 = barrel3;
  crateC._b3 = crate3;
  lampC._b3 = lamp3;
  glowC = (() => {
    const c = mk(48, 48),
      g = G(c),
      gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    gr.addColorStop(0, 'rgba(255,190,90,.9)');
    gr.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 48, 48);
    return c;
  })();
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  boulderC = (() => {
    const c = mk(14, 10),
      g = G(c),
      ins = (x, y) => ((x - 6.5) / 6.5) ** 2 + ((y - 6) / 4) ** 2 <= 1;
    for (let y = 0; y < 10; y++) for (let x = 0; x < 14; x++) if (ins(x, y)) {
      const e = !ins(x - 1, y) || !ins(x + 1, y) || !ins(x, y - 1) || !ins(x, y + 1);
      R(g, x, y, 1, 1, e ? '#2a2622' : y < 5 ? '#b0aca4' : y < 7 ? '#8a867e' : '#6a665f');
    }
    return c;
  })();
  oreRC = (() => {
    const c = mk(14, 10),
      g = G(c);
    g.drawImage(boulderC, 0, 0);
    for (let i = 0; i < 5; i++) {
      const x = 2 + ri(10),
        y = 3 + ri(5);
      R(g, x, y, 2, 1, '#e0c040');
      R(g, x, y, 1, 1, '#fff6b0');
    }
    return c;
  })();
  boulderC._b3 = (x, z) => rock3(x, z);
  oreRC._b3 = (x, z) => rock3(x, z, 1);
}
