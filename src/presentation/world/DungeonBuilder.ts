// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { gameLoop } from '../../core/GameLoop';
import { store } from '../../core/GameStore';
import { ri, rnd } from '../../core/Random';
import { DUNGEON_BOSSES } from '../../data/enemies/spawn-tables.data';
import { THL } from '../../data/world/dungeons.data';
import { sh } from '../EntityRenderer';
import { COS, PPU, lam, scene, spr } from '../SceneManager';
import { P } from '../art/ItemIcons';
import { G, R, T2, art, mk, rep, tile, tx } from '../art/PixelCanvas';
import { crystalC, mush2, mushC, skullC } from '../art/Sprites';
import { barrelC, boulderC, candle3, cart3, chest3, coffin3, crateC, crystal3, glowC, lampC, oreRC, stal3, topTex, urn3 } from './Props3D';
import { mkMon, pickT } from '../../simulation/ai/BehaviorRunner';
import { YAW } from '../../simulation/physics/MovementSystem';
import { CS, DX0, DZ0, inD, mkChest } from '../../simulation/world/Dungeon';
import { addWG, dwalls, hit } from '../../simulation/world/SpatialGrid';

export let chestC;
let chestO;
export let portalC;
const WH = 2.2;
export let brickC;
let brickT;
let dfC;
let dfT;
const DGEO = {};
export const dbg = h => DGEO[h] || (DGEO[h] = Object.assign(new THREE.BoxGeometry(2, h, 2), {
  _k: 1
}));
const rockW = (b, cs, hl, dk, ex) => {
  const c = mk(16, 16),
    g = G(c);
  R(g, 0, 0, 16, 16, b);
  for (let i = 0; i < 9; i++) {
    const x = ri(14),
      y = ri(14),
      w = 2 + ri(3),
      h = 2 + ri(2);
    R(g, x, y, w, h, cs[ri(cs.length)]);
    R(g, x, y, w, 1, hl);
    R(g, x, y + h, w, 1, dk);
  }
  if (ex) ex(g);
  return c;
};
const rim = c => {
  const g = G(c),
    w = c.width;
  R(g, 0, 0, w, 1, 'rgba(255,236,210,.26)');
  R(g, 0, 0, 1, w, 'rgba(255,236,210,.18)');
  R(g, 0, w - 1, w, 1, 'rgba(0,0,0,.55)');
  R(g, w - 1, 0, 1, w, 'rgba(0,0,0,.45)');
};
const DTX = {};
function thTex(th) {
  if (DTX[th]) return DTX[th];
  let A, B, F, TP;
  if (th == 'gruta') {
    A = rockW('#4a3e34', ['#5a4c40', '#3e342c', '#665648'], '#7a6a58', '#2a221c');
    B = rockW('#4a3e34', ['#5a4c40', '#3e342c'], '#7a6a58', '#2a221c', g => {
      for (let i = 0; i < 10; i++) R(g, ri(16), ri(6), 1 + ri(2), 1, ['#4f7a3a', '#5f9246'][ri(2)]);
    });
    TP = tile(16, '#16120e', ['#1e1914', '#100c09'], 40);
    F = tile(32, '#3a3028', ['#443a30', '#30281f', '#4e4236', '#2a221b'], 200);
    const g = G(F);
    for (let i = 0; i < 6; i++) {
      const x = ri(28),
        y = ri(28);
      R(g, x, y, 3, 2, '#5a4c3e');
      R(g, x, y, 3, 1, '#6e5e4c');
    }
  } else if (th == 'cripta') {
    A = brickC;
    B = (() => {
      const c = mk(16, 16),
        g = G(c);
      g.drawImage(brickC, 0, 0);
      for (let i = 0; i < 8; i++) R(g, ri(16), ri(16), 1, 1 + ri(2), '#2a5a3a');
      R(g, 3 + ri(8), 0, 1, 6, '#1c1a22');
      return c;
    })();
    TP = tile(16, '#121018', ['#1a1722', '#0c0a10'], 40);
    F = dfC;
  } else {
    A = rockW('#5a4a38', ['#6a5844', '#4a3c2c', '#7a6650'], '#8a7458', '#2e2418', g => {
      R(g, 6, 0, 4, 16, '#1c1410');
      R(g, 7, 0, 2, 16, '#8b5a2f');
      R(g, 7, 0, 1, 16, '#a06c3a');
    });
    B = rockW('#5a4a38', ['#6a5844', '#4a3c2c'], '#8a7458', '#2e2418', g => {
      for (let i = 0; i < 4; i++) {
        const x = ri(13),
          y = ri(13);
        R(g, x, y, 3, 2, '#c8a040');
        R(g, x, y, 1, 1, '#fff2a0');
      }
    });
    TP = tile(16, '#18120c', ['#20180f', '#110c08'], 40);
    F = tile(32, '#5a4632', ['#64503a', '#4e3c2a', '#6e5a42'], 180);
    const g = G(F);
    for (let y = 4; y < 32; y += 12) {
      R(g, 0, y, 32, 4, '#7a5430');
      R(g, 0, y, 32, 1, '#9a6c3c');
      R(g, 0, y + 3, 32, 1, '#3a2414');
      R(g, ri(30), y, 1, 4, '#3a2414');
    }
  }
  TP = topTex(th == 'cripta' ? 'crypt' : th == 'mina' ? 'mine' : 'rock');
  rim(TP);
  return DTX[th] = {
    A,
    B,
    TP,
    F
  };
}
const DMAT = {};
function wallM(th, h, v) {
  const k = th + h + v;
  if (DMAT[k]) return DMAT[k];
  const t = thTex(th),
    sm = lam(rep(tx(v ? t.B : t.A, 1), 1.4, h * COS)),
    tp = lam(rep(tx(t.TP, 1), 1, 1));
  sm._k = tp._k = sm.map._k = tp.map._k = 1;
  return DMAT[k] = [sm, sm, tp, sm, sm, sm];
}
let PIL;
export let PG4;
export let PG3;
export let tgm;
export let pgm;
let cym;
let pum;
let torchWC;
let stalC;
export let cofC;
export let candC;
export let urnC;
export let cartC;
let crackC;
export let puddleC;
export let bonesC;
let runeC;
export const decal = (c, x, z, w, d, y, op, col) => {
  const mm = new THREE.MeshBasicMaterial({
    map: T2(c),
    transparent: true,
    opacity: op,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
  });
  if (col) {
    mm.color.setHex(col);
    mm.blending = THREE.AdditiveBlending;
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mm);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.renderOrder = -1;
  scene.add(m);
  return m;
};
let tRingC;
let tFillC;
export let tring;
export let tfill;
export let slm;
export function genDG(c) {
  const th = c.th || 'gruta',
    lv = c.lv;
  store.dungeonW = Math.min(34, 22 + (lv - 1) * 3);
  store.dungeonH = Math.min(26, 18 + (lv - 1) * 2);
  store.dungeonWallGrid = null;
  const W = store.dungeonW,
    H = store.dungeonH,
    g = [];
  for (let y = 0; y < H; y++) g.push(new Uint8Array(W));
  let rooms = [];
  const RN = Math.min(10, 6 + lv);
  for (let t = 0; t < 400 && rooms.length < RN; t++) {
    const w = 4 + ri(4),
      h = 4 + ri(3),
      x = 1 + ri(W - w - 1),
      y = 1 + ri(H - h - 1);
    if (rooms.every(r => x > r.x + r.w + 1 || x + w + 1 < r.x || y > r.y + r.h + 1 || y + h + 1 < r.y)) rooms.push({
      x,
      y,
      w,
      h,
      cx: x + (w >> 1),
      cy: y + (h >> 1)
    });
  }
  if (rooms.length < 3) rooms = [{
    x: 1,
    y: 1,
    w: 5,
    h: 5,
    cx: 3,
    cy: 3
  }, {
    x: 8,
    y: 6,
    w: 5,
    h: 5,
    cx: 10,
    cy: 8
  }, {
    x: 15,
    y: 2,
    w: 5,
    h: 5,
    cx: 17,
    cy: 4
  }];
  rooms.sort((a, b) => a.cx - b.cx);
  for (const r of rooms) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) g[y][x] = 1;
  for (let i = 1; i < rooms.length; i++) {
    const a = rooms[i - 1],
      b = rooms[i];
    let x = a.cx,
      y = a.cy;
    while (x != b.cx) {
      g[y][x] = 1;
      x += x < b.cx ? 1 : -1;
    }
    while (y != b.cy) {
      g[y][x] = 1;
      y += y < b.cy ? 1 : -1;
    }
    g[y][x] = 1;
  }
  const doors = [];
  for (const r of rooms) for (let y = r.y - 1; y <= r.y + r.h; y++) for (let x = r.x - 1; x <= r.x + r.w; x++) if (y >= 0 && y < H && x >= 0 && x < W && g[y][x] && !(x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h)) doors.push([DX0 + x * CS + 1, DZ0 + y * CS + 1]);
  const n1 = scene.children.length,
    wx = x => DX0 + x * CS,
    wz = y => DZ0 + y * CS,
    wm = [],
    mw = (geo, mat, x, y, z, h, hw) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      scene.add(m);
      wm.push({
        m,
        x,
        z,
        h,
        s: 1
      });
      dwalls.push([x - hw, z - hw, x + hw, z + hw]);
    };
  const TX = thTex(th);
  if (!TX.FT) {
    TX.FT = tx(TX.F, 1);
    TX.FT._k = 1;
  }
  {
    const fc = mk(W * 32, H * 32),
      fg = G(fc),
      wl = (x, y) => x < 0 || y < 0 || x >= W || y >= H || !g[y][x];
    fg.fillStyle = '#07050a';
    fg.fillRect(0, 0, W * 32, H * 32);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x]) {
      fg.drawImage(TX.F, x * 32, y * 32);
      const sh2 = [[.42, 3], [.24, 3], [.1, 4]];
      let o = 0;
      for (const [a, w] of sh2) {
        fg.fillStyle = 'rgba(0,0,0,' + a + ')';
        if (wl(x, y - 1)) fg.fillRect(x * 32, y * 32 + o, 32, w);
        if (wl(x - 1, y)) fg.fillRect(x * 32 + o, y * 32, w, 32);
        if (wl(x, y + 1)) fg.fillRect(x * 32, y * 32 + 32 - o - w, 32, w);
        if (wl(x + 1, y)) fg.fillRect(x * 32 + 32 - o - w, y * 32, w, 32);
        o += w;
      }
    }
    const fm = new THREE.Mesh(new THREE.PlaneGeometry(W * CS, H * CS), new THREE.MeshLambertMaterial({
      map: tx(fc),
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1
    }));
    fm.rotation.x = -Math.PI / 2;
    fm.position.set(DX0 + W * CS / 2, .02, DZ0 + H * CS / 2);
    scene.add(fm);
  }
  const glw = (x, z, y, mt2, k) => {
    const m = new THREE.Mesh(PG3, mt2);
    m.position.set(x, y, z + .1);
    m.rotation.y = YAW;
    m.renderOrder = 3;
    if (k) m.scale.setScalar(k);
    scene.add(m);
  };
  let tor = 0;
  const tmax = 4 + rooms.length;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!g[y][x]) {
    let a = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const yy = y + dy,
        xx = x + dx;
      if (yy >= 0 && yy < H && xx >= 0 && xx < W && g[yy][xx]) a = 1;
    }
    if (a) {
      const h = th == 'gruta' ? [1.2, 1.45, 1.7][ri(3)] : 1.5;
      mw(dbg(h), wallM(th, h, rnd() < .25 ? 1 : 0), wx(x) + 1, h / 2, wz(y) + 1, h, 1);
      const S = y + 1 < H && g[y + 1][x],
        E = x + 1 < W && g[y][x + 1];
      if ((S || E) && tor < tmax && rnd() < .11) {
        tor++;
        const tx2 = S ? wx(x) + 1 : wx(x) + 2.06,
          tz2 = S ? wz(y) + 2.06 : wz(y) + 1,
          t = spr(torchWC, tx2, tz2);
        t.position.y = .75;
        glw(tx2, tz2, 1.15, tgm, .9);
        decal(glowC, tx2 + (S ? 0 : .9), tz2 + (S ? .9 : 0), 4.5, 4.5, .035, .22, 0xff9a40);
      }
    }
  }
  const dp = (c, x, z, hw) => {
      const m = spr(c, x, z);
      if (m.fp) {
        sh(x, z - m.fp[1] / 2, m.fp[0] * 2.6 + .3, m.fp[1] * 1.4 + .2, .3);
        if (hw) dwalls.push([x - m.fp[0], z - m.fp[1], x + m.fp[0], z]);
      } else {
        sh(x, z + .05, c.width / PPU * 1.1, .5, .3);
        if (hw) dwalls.push([x - hw, z - .3, x + hw, z + .2]);
      }
    },
    fpos = (r, pr, av) => {
      for (let i = 0; i < 24; i++) {
        const x = wx(r.x) + .8 + rnd() * (r.w * CS - 1.6),
          z = wz(r.y) + .8 + rnd() * (r.h * CS - 1.6);
        if (!hit(x, z) && !(pr && doors.some(d => Math.hypot(d[0] - x, d[1] - z) < 2.8)) && !(av && av.some(p => p && Math.hypot(p[0] - x, p[1] - z) < 2))) return [x, z];
      }
      return pr ? null : [wx(r.cx) + 1, wz(r.cy) + 1];
    };
  const s0 = rooms[0],
    sx = wx(s0.cx) + 1,
    sz = wz(s0.cy) + 1,
    ex = wx(s0.x) + 1,
    ez = wz(s0.y) + 1.2;
  spr(portalC, ex, ez);
  sh(ex, ez + .05, 1.2, .6, .3);
  const pg = new THREE.Mesh(PG4, pgm);
  pg.position.set(ex, 1.4, ez + .1);
  pg.rotation.y = YAW;
  pg.renderOrder = 3;
  scene.add(pg);
  const lc = {
      gruta: cym,
      cripta: pum,
      mina: tgm
    }[th],
    LMP = [],
    CHS = rooms.map((r, i) => i > 0 && i < rooms.length - 1 && rnd() < .6 ? fpos(r, 1) || fpos(r) : null);
  for (let i = 0; i < rooms.length - 1; i++) {
    const r = rooms[i],
      x = wx(r.x + r.w - 1) + 1.1,
      z = wz(r.y) + .9;
    LMP[i] = [x, z];
    if (th == 'mina') {
      spr(lampC, x, z);
      glw(x, z, 1.6, tgm, 1.3);
      decal(glowC, x - .4, z + 1.2, 6, 6, .035, .3, 0xffb050);
    } else if (th == 'cripta') {
      for (let k = 0; k < 3; k++) spr(candC, x - .5 + k * .45, z + k % 2 * .3);
      glw(x, z, .7, pum, 1);
      decal(glowC, x, z + .6, 5, 5, .035, .28, 0xb070ff);
    } else {
      spr(crystalC, x, z);
      sh(x, z + .05, .6, .3, .3);
      glw(x, z, .9, cym, 1.2);
      decal(glowC, x, z + .4, 5, 5, .035, .3, 0x55e0d0);
    }
    for (let n = ri(3); n > 0; n--) {
      const q = fpos(r, 1);
      if (!q) continue;
      const u = rnd();
      decal(th == 'cripta' ? u < .5 ? bonesC : crackC : u < .4 ? puddleC : crackC, q[0], q[1], 1.6 + rnd(), 1.1 + rnd() * .6, .038, .85);
    }
  }
  const b = rooms[rooms.length - 1],
    bx = wx(b.cx) + 1,
    bz = wz(b.cy) + 1,
    rs = Math.min(b.w, b.h) * CS - .4;
  decal(runeC, bx, bz, rs, rs, .04, .9, THL[th]);
  decal(glowC, bx, bz, rs + 3, rs + 3, .036, .35, THL[th]);
  for (const [a, d] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const x = wx(b.x) + 1.3 + a * (b.w * CS - 2.6),
      z = wz(b.y) + 1.3 + d * (b.h * CS - 2.6);
    if (!doors.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.8)) {
      mw(PIL, wallM(th, 2.2, 0), x, 1.1, z, 2.2, .6);
      glw(x, z + .7, 1.2, lc, .8);
    }
  }
  const PRO = {
    gruta: [[boulderC, .45], [stalC, .3], [mushC, 0], [mush2, 0], [crystalC, .35]],
    cripta: [[skullC, 0], [cofC, .5], [urnC, .3], [skullC, 0], [candC, 0]],
    mina: [[barrelC, .4], [crateC, .45], [oreRC, .45], [cartC, .5], [boulderC, .45]]
  }[th];
  for (let i = 1; i < rooms.length - 1; i++) {
    const r = rooms[i];
    for (let n = 1 + ri(4); n > 0; n--) {
      const q = fpos(r, 1, [CHS[i], LMP[i]]);
      if (!q) continue;
      const [x, z] = q,
        [c2, hw] = PRO[ri(PRO.length)];
      dp(c2, x, z, hw);
      if (c2 == crystalC) glw(x, z, .9, cym, 1);else if (c2 == mushC || c2 == mush2) glw(x, z, .4, cym, .6);else if (c2 == candC) glw(x, z, .5, tgm, .6);
    }
  }
  const objs = scene.children.slice(n1);
  objs.forEach(o => {
    o.updateMatrix();
    o.matrixAutoUpdate = false;
  });
  store.dungeonWallGrid = new Map();
  for (const w of dwalls) addWG(store.dungeonWallGrid, w);
  const ok = new Set(),
    Q = [[Math.round(sx * 2), Math.round(sz * 2)]],
    X0 = DX0 * 2,
    Z0 = DZ0 * 2,
    X1 = (DX0 + W * CS) * 2,
    Z1 = (DZ0 + H * CS) * 2;
  ok.add(Q[0][0] * 1e6 + Q[0][1]);
  while (Q.length) {
    const [a, b2] = Q.pop();
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const na = a + dx,
        nb = b2 + dz,
        k = na * 1e6 + nb;
      if (ok.has(k) || na < X0 || nb < Z0 || na > X1 || nb > Z1 || hit(na / 2, nb / 2)) continue;
      ok.add(k);
      Q.push([na, nb]);
    }
  }
  const rch = (x, z) => ok.has(Math.round(x * 2) * 1e6 + Math.round(z * 2)),
    rp2 = (r, av) => {
      for (let i = 0; i < 50; i++) {
        const q = fpos(r);
        if (rch(q[0], q[1]) && !(av && Math.hypot(av[0] - q[0], av[1] - q[1]) < 1.5)) return q;
      }
      return null;
    };
  store.dungeon = {
    objs,
    chests: [],
    g,
    rooms,
    ex,
    ez,
    sx,
    sz,
    lv,
    th,
    ret: c,
    boss: null,
    wm,
    W,
    H,
    seen: new Uint8Array(W * H),
    mini: mk(W, H)
  };
  for (let i = 1; i < rooms.length - 1; i++) {
    const r = rooms[i],
      cv = {
        x: wx(r.cx) + 1,
        z: wz(r.cy) - 1,
        lv
      };
    for (let n = 2 + ri(3) + (lv > 1 ? 1 : 0); n > 0; n--) {
      const [x, z] = rp2(r) || fpos(r);
      mkMon(pickT(th, lv), cv, x, z).dg = 1;
    }
    const q = CHS[i] && (rch(CHS[i][0], CHS[i][1]) ? CHS[i] : rp2(r));
    if (q) mkChest(q[0], q[1], 0).mim = rnd() < (lv > 1 ? .22 : .12);
  }
  const BP = DUNGEON_BOSSES[th],
    bt = lv <= 1 ? BP[0] : lv == 2 ? BP[ri(2)] : BP[1],
    bq = rch(bx, bz + .2) ? [bx, bz + .2] : rp2(b) || [bx, bz + .2];
  store.dungeon.boss = mkMon(bt, {
    x: bx,
    z: bz - 2,
    lv
  }, bq[0], bq[1]);
  store.dungeon.boss.dg = 1;
}
export let arw;

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  chestC = art(["..kkkkkkkk..", ".kbbbbbbbbk.", "kbbbbbbbbbbk", "kkkkkyykkkkk", "kbbbbyybbbbk", "kbbbbbbbbbbk", "kbbbbbbbbbbk", ".kkkkkkkkkk."], P);
  chestO = art(["..kkkkkkkk..", ".kyyyyyyyyk.", "kyywyyyyyyyk", "kkkkkyykkkkk", "kbbbbyybbbbk", "kbbbbbbbbbbk", "kbbbbbbbbbbk", ".kkkkkkkkkk."], P);
  portalC = (() => {
    const c = mk(16, 26),
      g = G(c),
      a = (x, y) => ((x - 7.5) / 7) ** 2 + ((y - 10) / 7) ** 2;
    for (let y = 0; y < 26; y++) for (let x = 0; x < 16; x++) if (y >= 10 ? x >= 1 && x < 15 : a(x, y) <= 1) R(g, x, y, 1, 1, (y >= 10 ? x < 3 || x >= 13 : a(x, y) > .6) ? '#5a4a7a' : (x + y) % 3 ? '#8fd0ff' : '#c8ecff');
    return c;
  })();
  brickC = (() => {
    const c = mk(16, 16),
      g = G(c);
    R(g, 0, 0, 16, 16, '#3a3640');
    for (let y = 0; y < 4; y++) {
      const o = y % 2 * 4;
      for (let x = -1; x < 3; x++) {
        const bx = x * 8 + o;
        R(g, bx + 1, y * 4 + 1, 7, 3, ['#6a6676', '#5e5a6a', '#767282', '#625e70'][ri(4)]);
        R(g, bx + 1, y * 4 + 1, 7, 1, '#8a8698');
      }
    }
    for (let i = 0; i < 14; i++) R(g, ri(16), ri(16), 1, 1, '#4a4658');
    return c;
  })();
  brickT = tx(brickC, 1);
  dfC = (() => {
    const c = mk(32, 32),
      g = G(c);
    R(g, 0, 0, 32, 32, '#26232e');
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      R(g, x * 16 + 1, y * 16 + 1, 14, 14, ['#4c4858', '#464252', '#524e60', '#403c4c'][(x + y * 3) % 4]);
      R(g, x * 16 + 1, y * 16 + 1, 14, 1, '#5e5a6c');
      R(g, x * 16 + 1, y * 16 + 1, 1, 14, '#585466');
    }
    for (let i = 0; i < 70; i++) R(g, ri(32), ri(32), 1, 1, ri(2) ? '#3a3646' : '#5a566a');
    for (let k = 0; k < 2; k++) {
      let x = ri(28) + 2,
        y = ri(28) + 2;
      for (let i = 0; i < 7; i++) {
        R(g, x, y, 1, 1, '#1c1a22');
        x += ri(3) - 1;
        y += 1;
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = ri(30),
        y = ri(30);
      R(g, x, y, 2, 1, '#3f5a38');
      R(g, x + 1, y + 1, 1, 1, '#4f7040');
    }
    return c;
  })();
  dfT = tx(dfC, 1);
  PIL = Object.assign(new THREE.BoxGeometry(1.2, 2.2, 1.2), {
    _k: 1
  });
  PG4 = Object.assign(new THREE.PlaneGeometry(4, 4), {
    _k: 1
  });
  PG3 = Object.assign(new THREE.PlaneGeometry(3, 3), {
    _k: 1
  });
  tgm = new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: 0xff9a40,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: .5
  });
  pgm = new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: 0x66aaff,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: .5
  });
  cym = new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: 0x55bbff,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: .45
  });
  pum = new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: 0xb070ff,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: .45
  });
  tgm._k = pgm._k = cym._k = pum._k = 1;
  torchWC = art(["..yy..", ".yOOy.", ".yOOy.", "..OO..", "..kk..", "kkbbkk", "..bb..", "..bb.."], {
    ...P,
    O: '#ff8020'
  });
  stalC = art(["...k...", "..kSk..", "..kSk..", ".kSSSk.", ".kSHSk.", "kSSSSSk", "kSSHSSk", "kkkkkkk"], {
    ...P,
    S: '#6a5a4a',
    H: '#8a7a66'
  });
  cofC = art([".kkkkkkkkk.", "kbbbbbbbbbk", "kbbbbybbbbk", "kbbyyyyybbk", "kbbbbybbbbk", "kbbbbbbbbbk", ".kkkkkkkkk."], {
    ...P,
    b: '#4a3a30'
  });
  candC = art(["..y..", "..O..", ".kwk.", ".kwk.", ".kwk.", "kkkkk"], {
    ...P,
    O: '#ff9030',
    w: '#e8e0c8'
  });
  urnC = art([".kkkk.", "kUUUUk", ".kUUk.", "kUUUUk", "kUyyUk", "kUUUUk", ".kkkk."], {
    ...P,
    U: '#6a5a8a'
  });
  cartC = art([".kkkkkkkkkk.", "kbbbbbbbbbbk", "kbOgOgOgObbk", "kbbbbbbbbbbk", ".kkkkkkkkkk.", "..kgk..kgk..", "...k....k..."], {
    ...P,
    O: '#5a6470'
  });
  stalC._b3 = stal3;
  cofC._b3 = coffin3;
  urnC._b3 = urn3;
  cartC._b3 = cart3;
  candC._b3 = candle3;
  chestC._b3 = (x, z) => chest3(x, z);
  crystalC._b3 = crystal3;
  crackC = (() => {
    const c = mk(24, 24),
      g = G(c);
    for (let k = 0; k < 3; k++) {
      let x = 12,
        y = 12;
      const a = rnd() * 6.28;
      for (let i = 0; i < 9; i++) {
        R(g, x | 0, y | 0, 1, 1, '#120e0c');
        x += Math.cos(a + (rnd() - .5)) * 1.4;
        y += Math.sin(a + (rnd() - .5)) * 1.4;
      }
    }
    return c;
  })();
  puddleC = (() => {
    const c = mk(24, 14),
      g = G(c),
      ins = (x, y) => ((x - 11.5) / 11.5) ** 2 + ((y - 6.5) / 6.5) ** 2 <= 1;
    for (let y = 0; y < 14; y++) for (let x = 0; x < 24; x++) if (ins(x, y)) R(g, x, y, 1, 1, y < 4 ? '#5a8ab0' : '#2e4a68');
    R(g, 6, 3, 6, 1, '#a8d0f0');
    return c;
  })();
  bonesC = art(["k.....kk..", "wk...kww..", ".wwwww.k..", "k.....w...", "......k..k", "..kwwwwwk.", "....k....."], {
    ...P,
    w: '#d8d4c4'
  });
  runeC = (() => {
    const c = mk(64, 64),
      g = G(c);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const dx = x - 31.5,
        dy = y - 31.5,
        r = Math.hypot(dx, dy),
        a = Math.atan2(dy, dx);
      let col = null;
      if (r > 28 && r < 30.5) col = '#ffffff';else if (r > 20 && r < 21.5) col = '#c8c8c8';else if (r < 3) col = '#ffffff';else if (r > 21.5 && r < 28 && Math.abs((a * 4 / Math.PI % 1 + 1) % 1 - .5) < .06) col = '#a0a0a0';
      if (col) R(g, x, y, 1, 1, col);
    }
    return c;
  })();
  tRingC = (() => {
    const c = mk(64, 64),
      g = G(c);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const r = Math.hypot(x - 31.5, y - 31.5);
      if (r > 29 && r < 32) R(g, x, y, 1, 1, '#ffffff');else if (r <= 29 && r > 26 && (x + y) % 2 == 0) R(g, x, y, 1, 1, '#ffffff');
    }
    return c;
  })();
  tFillC = (() => {
    const c = mk(64, 64),
      g = G(c);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const r = Math.hypot(x - 31.5, y - 31.5);
      if (r < 32 && (x + y) % 2 == 0) R(g, x, y, 1, 1, '#ffffff');
    }
    return c;
  })();
  tring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    map: tx(tRingC),
    color: 0xff6a40,
    transparent: true,
    depthWrite: false
  }));
  tfill = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    map: tx(tFillC),
    color: 0xff3a20,
    transparent: true,
    opacity: .35,
    depthWrite: false
  }));
  for (const o of [tring, tfill]) {
    o.rotation.x = -Math.PI / 2;
    o.renderOrder = 2;
    o.visible = false;
    scene.add(o);
  }
  slm = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: 0xff2020,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: .6
  }));
  slm.rotation.x = -Math.PI / 2;
  slm.renderOrder = 3;
  slm.visible = false;
  scene.add(slm);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  arw = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    map: tx((() => {
      const c = mk(16, 16),
        g = G(c);
      for (let y = 1; y < 15; y++) {
        const w = y < 9 ? Math.round(y * .75) : 2;
        for (let x = 8 - w; x <= 8 + w && x < 16; x++) if (x >= 0) R(g, x, y, 1, 1, y < 9 ? '#ffe066' : '#c89030');
      }
      return c;
    })()),
    transparent: true,
    depthWrite: false
  }));
}

/** Seta no chão apontando para salas ainda não exploradas (ou chefe/portal). */
export function updateGuideArrow(dt, sx, sz) {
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
      arw.material.opacity = .5 + .3 * Math.sin(gameLoop.simTimeMs / 180);
    }
  } else arw.visible = false;
}
