// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { store } from '../../core/GameStore';
import { mkm, sh } from '../EntityRenderer';
import { PPU, TILT, box, flat, lam, scene, spr } from '../SceneManager';
import { G, R, T2, mk, tx } from '../art/PixelCanvas';
import { cobT, floorT, gableCan } from '../art/Textures';
import { CAPM, TIMB } from './Buildings';
import { PG3, chestC, dbg, decal, tgm } from './DungeonBuilder';
import { IA, MIR, MW, barrelC, col3, crateC, glowC, topTex } from './Props3D';
import { PREFN } from './Village';
import { YAW } from '../../simulation/physics/MovementSystem';
import { CS, DX0, DZ0 } from '../../simulation/world/Dungeon';
import { HST, doRest, houseMenu } from '../../simulation/world/Housing';
import { addWG, dwalls } from '../../simulation/world/SpatialGrid';
import { PH } from '../../simulation/world/WorldClock';
import { openShop } from '../../ui/panels/ShopPanel';

export let GLM;
export let IWM;
let IWC;
const IMAT = {};
const imat = (wt, h) => IMAT[wt + '_' + h] || (IMAT[wt + '_' + h] = (() => {
  const t = tx(IWC[wt], 1);
  t.repeat.set(1, h / 2);
  t._k = 1;
  const sm = Object.assign(lam(t), {
      _k: 1
    }),
    tp = Object.assign(new THREE.MeshLambertMaterial({
      map: (() => {
        const t = tx(topTex(['wood', 'stone', 'plank'][wt]), 1);
        t._k = 1;
        return t;
      })()
    }), {
      _k: 1
    });
  return [sm, sm, tp, sm, sm, sm];
})());
export let DLM;
let exitC;
export function buildInt(o) {
  const isP = o.kind == 'pref',
    v = o.v | 0,
    W = isP ? 10 : 8,
    H = isP ? 7 : 6;
  store.dungeonW = W;
  store.dungeonH = H;
  store.dungeonWallGrid = null;
  const g = [];
  for (let y = 0; y < H; y++) {
    const r = new Uint8Array(W);
    if (y > 0 && y < H - 1) for (let x = 1; x < W - 1; x++) r[x] = 1;
    g.push(r);
  }
  const n1 = scene.children.length,
    X0 = DX0 + CS,
    Z0 = DZ0 + CS,
    IW = (W - 2) * CS,
    IH = (H - 2) * CS,
    wt = isP ? 1 : v,
    day0 = PH() != 2;
  flat(isP || v == 1 ? cobT : floorT, X0, Z0, X0 + IW, Z0 + IH, .02);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!g[y][x]) {
    const tall = y == 0 || x == 0,
      h = tall ? 2.3 : y == H - 1 && Math.abs(DX0 + x * CS + 1 - (X0 + IW / 2)) < 2 ? .1 : .5,
      m = new THREE.Mesh(dbg(h), imat(wt, h));
    m.position.set(DX0 + x * CS + 1, h / 2, DZ0 + y * CS + 1);
    scene.add(m);
    dwalls.push([DX0 + x * CS, DZ0 + y * CS, DX0 + x * CS + 2, DZ0 + y * CS + 2]);
  }
  const P = (c, u, w2, hw, hd, sc) => {
    const m = spr(c, X0 + u, Z0 + w2);
    if (m.fp) {
      if (m.fp[0]) sh(X0 + u, Z0 + w2 - m.fp[1] / 2, m.fp[0] * 2.5 + .3, m.fp[1] * 1.3 + .2, .28);
      if (hw) dwalls.push([X0 + u - m.fp[0], Z0 + w2 - m.fp[1], X0 + u + m.fp[0], Z0 + w2]);
    } else {
      if (sc) m.scale.multiplyScalar(sc);
      sh(X0 + u, Z0 + w2 + .05, c.width / PPU * .85 * (sc || 1), .45, .3);
      if (hw) dwalls.push([X0 + u - hw, Z0 + w2 - (hd || .35), X0 + u + hw, Z0 + w2 + .15]);
    }
    return m;
  };
  const WN = (c, u, y, sc) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(c.width / PPU * (sc || 1), c.height / PPU * (sc || 1)), new THREE.MeshBasicMaterial({
      map: T2(c),
      alphaTest: .5
    }));
    m.position.set(X0 + u, y, Z0 + .03);
    scene.add(m);
    return m;
  };
  const WW = (c, w2, y, sc) => {
    const m = WN(c, 0, y, sc);
    m.rotation.y = Math.PI / 2;
    m.position.set(X0 + .03, y, Z0 + w2);
    return m;
  };
  const GL = (u, w2, y, k, mt) => {
    const m = new THREE.Mesh(PG3, mt || tgm);
    m.position.set(X0 + u, y, Z0 + w2 + .1);
    m.rotation.y = YAW;
    m.renderOrder = 3;
    if (k) m.scale.setScalar(k);
    scene.add(m);
  };
  const FG = (u, w2, k) => decal(glowC, X0 + u, Z0 + w2, 4 * k, 3 * k, .034, .32, 0xff9a40),
    SHF = u => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.2), IWM);
      m.rotation.x = -Math.PI / 2;
      m.position.set(X0 + u, .036, Z0 + 1.4);
      m.renderOrder = -1;
      scene.add(m);
    };
  const fur = [],
    F = (u, w2, t, act, r) => fur.push({
      x: X0 + u,
      z: Z0 + w2,
      t: typeof t == 'function' ? t : () => t,
      act,
      r: r || 1.7
    });
  const bedRest = () => doRest(HST[o.k]),
    chestM = () => houseMenu(o.k, 1),
    tableM = () => houseMenu(o.k, 0),
    lv = isP ? 0 : HST[o.k] ? HST[o.k].lv : 1;
  if (isP) {
    decal(IA.carpet, X0 + 8, Z0 + 5.8, 2.2, 8.2, .03, 1);
    WN(IA.win, 2.5, 1.45, 1.2);
    SHF(2.5);
    WN(IA.win, 13.5, 1.45, 1.2);
    SHF(13.5);
    WN(IA.banP, 5, 1.4, 1.1);
    WN(IA.banP, 11, 1.4, 1.1);
    WN(IA.mapW, 8, 1.6, 1.1);
    WW(IA.tap('#7a1e24'), 5, 1.3);
    WW(IA.shelf, 8.5, 1.4);
    P(IA.book, 1.1, .5, .55, .45);
    P(IA.book, 14.9, .5, .55, .45);
    P(IA.chair, 8, 1.05, .4, .3);
    if (day0) P(IA.mayor, 8, 1.45);
    P(IA.desk, 8, 2.3, 1.95, .55);
    P(IA.cand, 5.4, 2.4, .15);
    GL(5.4, 2.4, 1.05, .8, GLM);
    P(IA.cand, 10.6, 2.4, .15);
    GL(10.6, 2.4, 1.05, .8, GLM);
    for (const u of [4, 12]) for (const w2 of [5.4, 7.6]) P(IA.bench, u, w2, 1.4, .3);
    P(IA.mapT, 13.6, 3.6, 1.3, .45);
    P(barrelC, 1, 9, .4);
    F(8, 3.2, () => PH() != 2 ? '[E] Falar com a Prefeita' : '[E] Livro de registros', () => {
      PREFN.shop.hi = PH() != 2 ? 'Imóveis, viagens entre suas casas e a agenda das caravanas.' : 'A prefeita foi para casa. O livro de registros fica aberto na mesa.';
      openShop(PREFN.shop);
    }, 2);
  } else if (v == 0) {
    WN(IA.win, 6, 1.45, 1.2);
    SHF(6);
    WW(IA.shelf, 3.5, 1.45);
    WW(IA.tap('#2f5aa0'), 6.5, 1.3);
    decal(IA.rug('#7a1e24', '#c8a040'), X0 + 5.5, Z0 + 5, 4.6, 3, .03, 1);
    P(IA.hearth, 2.4, .5, 1.3, .5);
    GL(2.4, .7, .55, 1.5);
    FG(2.4, 1.4, 1);
    P(IA.bed('#7a1e24'), 10, 1.2, 1.5, .95);
    P(chestC, 10, 2.6, .5, .3, 1.4);
    P(IA.table, 5.5, 4.8, 1.3, .45);
    P(IA.stool, 3.8, 5.3);
    P(IA.stool, 7.2, 5.3);
    P(barrelC, 11.2, 7.2, .4);
    F(10, 2.1, '[E] Dormir', bedRest);
    F(10, 3.3, '[E] Abrir baú', chestM);
    F(5.5, 5.6, '[E] Mesa · cuidar da casa', tableM);
  } else if (v == 1) {
    WN(IA.win, 4, 1.45, 1.2);
    SHF(4);
    WW(IA.tap('#7a1e24'), 5.5, 1.3);
    decal(IA.rug('#2f5aa0', '#e8d8a8'), X0 + 5, Z0 + 5.4, 4.2, 2.8, .03, 1);
    P(IA.bed('#2f5aa0'), 1.9, 1.5, 1.5, .95);
    P(chestC, 1.6, 3.2, .5, .3, 1.4);
    P(IA.hearth, 8, .5, 1.3, .5);
    GL(8, .7, .55, 1.5);
    FG(8, 1.4, 1);
    P(IA.caul, 8, 1.75, .5, .3);
    P(IA.book, 11.1, .5, .55, .45);
    P(IA.table, 5, 5.2, 1.3, .45);
    P(IA.stool, 6.8, 5.6);
    P(crateC, 11, 7.1, .45);
    P(crateC, 10.1, 7.4, .45);
    F(1.9, 2.4, '[E] Dormir', bedRest);
    F(1.6, 3.9, '[E] Abrir baú', chestM);
    F(5, 6, '[E] Mesa · cuidar da casa', tableM);
  } else {
    WN(IA.win, 7, 1.45, 1.2);
    SHF(7);
    WN(IA.herbs, 3.5, 1.9, 1.1);
    WN(IA.herbs, 10, 1.9, 1.1);
    WW(IA.shelf, 4, 1.45);
    P(IA.hay, 2.6, 1.3, 1.4, .8);
    P(chestC, 4.9, .9, .5, .3, 1.4);
    P(IA.table, 10, 1.4, 1.3, .45);
    P(barrelC, 11.4, 2.9, .4);
    P(barrelC, 1, 7.1, .4);
    P(barrelC, 1.8, 7.4, .4);
    P(IA.pit, 6, 4.6, .7, .4);
    GL(6, 4.7, .45, 1.6);
    FG(6, 4.9, 1.3);
    P(IA.stool, 4.4, 4.9);
    P(IA.stool, 7.6, 4.9);
    P(IA.stool, 6, 6.2);
    F(2.6, 2.2, '[E] Dormir', bedRest);
    F(4.9, 1.7, '[E] Abrir baú', chestM);
    F(10, 2.3, '[E] Bancada · cuidar da casa', tableM);
  }
  if (!isP) {
    if (lv >= 2) {
      P(IA.pot, v == 1 ? 3 : v == 0 ? 7.3 : 8.3, .45);
      P(IA.pot, v == 1 ? 5 : v == 0 ? 4.7 : 5.7, .45);
    }
    if (lv >= 3) {
      P(IA.rack, .9, v == 1 ? 6.3 : 4.2, .6, .3);
      WN(IA.banP, v == 2 ? 12 : 8.6, 1.45);
      P(IA.cand, v == 1 ? 3.2 : 11.6, v == 1 ? 7.2 : 4.6, .15);
      GL(v == 1 ? 3.2 : 11.6, v == 1 ? 7.2 : 4.6, 1.05, .8, GLM);
    }
  }
  const ex = X0 + IW / 2,
    ez = Z0 + IH - .6,
    dz0 = Z0 + IH + .1;
  decal(IA.mat, ex, Z0 + IH - .5, 1.8, 1, .032, 1);
  for (const k of [-1, 1]) {
    box(.24, 2.15, .24, ex + k * 1.05, 1.075, dz0, TIMB);
    box(.36, .2, .36, ex + k * 1.05, .1, dz0, CAPM);
  }
  box(2.5, .24, .3, ex, 2.2, dz0, TIMB);
  box(1.6, .12, .24, ex, 2.42, dz0, CAPM);
  {
    const pv = new THREE.Group();
    pv.position.set(ex - .93, 0, dz0);
    pv.rotation.y = 1.15;
    scene.add(pv);
    const dr = new THREE.Mesh(new THREE.BoxGeometry(.92, 1.95, .08), MW());
    dr.position.set(.46, .98, 0);
    pv.add(dr);
    for (const y of [.45, 1.5]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(.8, .07, .1), MIR());
      b.position.set(.46, y, 0);
      pv.add(b);
    }
    const rg = new THREE.Mesh(new THREE.TorusGeometry(.06, .015, 4, 8), col3(0xc8a040));
    rg.position.set(.8, 1, .06);
    pv.add(rg);
  }
  {
    const lg = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 2.05), DLM);
    lg.position.set(ex, 1.03, dz0 + .02);
    lg.renderOrder = 3;
    scene.add(lg);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.6), DLM);
    fl.rotation.x = -Math.PI / 2;
    fl.position.set(ex, .037, Z0 + IH - 1);
    fl.renderOrder = -1;
    scene.add(fl);
  }
  var exA = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({
      map: T2(exitC),
      transparent: true,
      alphaTest: .3,
      depthTest: false
    })),
    exR = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({
      map: mkm.material.map,
      transparent: true,
      depthWrite: false,
      color: 0xffe066,
      blending: THREE.AdditiveBlending
    }));
  exA.rotation.order = 'YXZ';
  exA.rotation.set(-TILT, YAW, 0);
  exA.position.set(ex, 3, dz0 - .3);
  exA.renderOrder = 9;
  scene.add(exA);
  exR.rotation.x = -Math.PI / 2;
  exR.position.set(ex, .05, ez);
  exR.renderOrder = 3;
  scene.add(exR);
  const objs = scene.children.slice(n1);
  objs.forEach(m => {
    m.updateMatrix();
    m.matrixAutoUpdate = false;
  });
  exA.matrixAutoUpdate = exR.matrixAutoUpdate = true;
  store.dungeon = {
    exA,
    exR,
    objs,
    chests: [],
    g,
    rooms: [{
      x: 1,
      y: 1,
      w: W - 2,
      h: H - 2,
      cx: W >> 1,
      cy: H >> 1,
      sn: 1
    }],
    ex,
    ez,
    sx: ex,
    sz: ez - 1.3,
    lv: 0,
    th: isP ? 'pref' : 'casa',
    ho: 1,
    nm: o.nm,
    k: o.k,
    ret: {
      x: o.door[0],
      z: o.door[1] - 2.6
    },
    boss: null,
    wm: [],
    W,
    H,
    seen: new Uint8Array(W * H).fill(1),
    mini: mk(W, H),
    fur
  };
  store.dungeonWallGrid = new Map();
  for (const w2 of dwalls) addWG(store.dungeonWallGrid, w2);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  /* interiores e fumaça */
  GLM = Object.assign(new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: 0xffb050,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: .5
  }), {
    _k: 1
  });
  IWM = Object.assign(new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: 0xfff0d0,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: .3
  }), {
    _k: 1
  });
  IWC = [gableCan(0), gableCan(1), gableCan(2)];
  DLM = Object.assign(new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: 0xfff0c8,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: .5
  }), {
    _k: 1
  });
  exitC = (() => {
    const c = mk(13, 13),
      g = G(c),
      Y = '#ffe066',
      D = '#c89020',
      K = '#1c1410';
    const rows = ["....kkkkk....", "....kYYYk....", "....kYYYk....", "....kYYYk....", "kkkkkYYYkkkkk", ".kYYYYYYYYYk.", "..kYYYYYYYk..", "...kYYYYYk...", "....kYYYk....", ".....kYk.....", "......k......"];
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      if (ch == 'k') R(g, x, y + 1, 1, 1, K);else if (ch == 'Y') R(g, x, y + 1, 1, 1, x > 6 ? D : Y);
    }));
    return c;
  })();
}
