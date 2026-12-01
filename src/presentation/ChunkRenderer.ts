// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { bus } from '../core/EventBus';
import { store } from '../core/GameStore';
import { drng, ri, rnd } from '../core/Random';
import { CFG } from '../core/SaveManager';
import { BIOME_FLORA, WCOL } from '../data/world/biomes.data';
import { THK } from '../data/world/dungeons.data';
import { COLS, KINDS, LINES, NMS, PALS, TIT } from '../data/world/npcs.data';
import { mkNPC, rmSp, sh } from './EntityRenderer';
import { PPU, QH, SWQ, box, dsp, scene, spr, tvar } from './SceneManager';
import { P } from './art/ItemIcons';
import { G, T2, art, mk, tx } from './art/PixelCanvas';
import { mush2, mushC } from './art/Sprites';
import { basePaint, detCluster, detPaint, roadEdge, roadTint, rootPaint, shoreFx, terrBlend, terrMacro } from './art/TerrainPainter';
import { GTL, ROADC } from './art/TerrainTiles';
import { roofRed, roofSlate, roofThatch } from './art/Textures';
import { DECO, acaciaC, autT, burntC, bushes, cactusC, cherryT, darkT, deadC, dryBush, emberT, iceCryC, moundC, obsidC, palmC, petalT, pineC, pinkBush, redRockC, reedsC, sandRockC, snowDead, snowPine, snowRockC, snowTuft, trees, tuftD, tufts, willowT } from './art/Vegetation';
import { CHIM, house, lpool, mkStall, prop, regHouse, stone } from './world/Buildings';
import { PGc, mkCave } from './world/Caves';
import { bonesC } from './world/DungeonBuilder';
import { boulderC, crateC, glowC, lampC, oreRC } from './world/Props3D';
import { keepers, wm } from './world/Village';
import { MON } from '../simulation/ai/BehaviorRunner';
import { NP } from '../simulation/ai/NpcBehavior';
import { RECA, RECF } from '../simulation/inventory/CraftingSystem';
import { ALL, GEAR2, LOOT, RARE, shops } from '../simulation/inventory/ItemCatalog';
import { YAW } from '../simulation/physics/MovementSystem';
import { CH, RDS, VIL, WB, biome, ckey, cseed, danger, hh, inRoad, ovl, vn, wtr } from '../simulation/world/ChunkGenerator';
import { CAVES, inD } from '../simulation/world/Dungeon';
import { HOUSES } from '../simulation/world/Housing';
import { WATER_MASKS, WG, addWG, delWG, hs, walls } from '../simulation/world/SpatialGrid';
import { ALT, USED } from '../simulation/world/WorldEvents';

let OPH = null;
let HS0;
/* água, lava e gelo animados: uma camada transparente por chunk com máscara 64x64 e efeito em grade de pixels */
export const WTU = {
  value: 0
};
export const WNU = {
  value: 1
};
const WOV = [];
const WVS = 'varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const WFS = 'uniform sampler2D uM;uniform float uT;uniform float uN;varying vec2 vU;varying vec3 vW;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){float v=floor(texture2D(uM,vU).r*255.+.5);vec2 px=floor(vW.xz*16.);vec4 o=vec4(0.);if(v>.5&&v<1.5){vec2 c=floor(px/vec2(12.,6.));float ph=hs(c);float on=step(.82,sin(uT*.9+ph*6.283)*.5+.5);float lx=mod(px.x+floor(uT*1.5+ph*12.),12.);float ly=mod(px.y,6.);if(on>.5&&ly<1.&&lx<3.)o=vec4(.78,.92,1.,.5);}else if(v>1.5&&v<2.5){float n=hs(floor(px/4.));float p=.5+.5*sin(uT*1.2+n*6.283+vW.x*.35);o=vec4(1.,.5,.12,.1+.16*p);if(n>.94&&mod(px.x+px.y+floor(uT*2.),6.)<1.)o=vec4(1.,.88,.45,.55);}else if(v>2.5&&v<3.5){float ph=hs(floor(px/6.));if(ph>.75&&sin(uT*1.4+ph*40.)>.97&&mod(px.x,6.)<1.&&mod(px.y,6.)<1.)o=vec4(1.,1.,1.,.8);}o.a*=uN;if(o.a<.01)discard;gl_FragColor=o;}';
function waterOv(grp, WM, xm, zm) {
  const d = new Uint8Array(64 * 64 * 4);
  for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) {
    const v = WM[j * 64 + i];
    d[((63 - j) * 64 + i) * 4] = v == 4 ? 0 : v;
    d[((63 - j) * 64 + i) * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(d, 64, 64, THREE.RGBAFormat);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  const m = new THREE.Mesh(GPL, new THREE.ShaderMaterial({
    uniforms: {
      uM: {
        value: t
      },
      uT: WTU,
      uN: WNU
    },
    vertexShader: WVS,
    fragmentShader: WFS,
    transparent: true,
    depthWrite: false
  }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(xm, .026, zm);
  m.renderOrder = 0;
  m.visible = CFG.q > 0;
  grp.add(m);
  WOV.push(m);
  return m;
}
export let CHK;
let GPL;
let VMM;
function outpost(x, z, rel) {
  const R2 = [roofRed, roofSlate, roofThatch],
    k = KINDS[rel ? 5 : ri(5)],
    nm = NMS[ri(NMS.length)],
    it = [],
    a = (rel ? RARE : ALL).slice();
  for (let i = 0, n = rel ? 2 : 3 + ri(2); i < n; i++) it.push(a.splice(ri(a.length), 1)[0]);
  const dq = Math.hypot(x, z);
  if (!rel && dq > 80) {
    it.push(GEAR2[ri(3)]);
    if (dq > 120) it.push(LOOT[ri(3)]);
  }
  OPH = (hd => [hd.cx, hd.cz + hd.d / 2 + .9])(house(x - 6.5, z - 3.5, 4.6 + rnd() * 1.2, 4 + rnd() * .8, 3.6 + rnd() * .5, R2[ri(3)], 1.8));
  {
    const hd = house(x + 6.5, z - 3.5, 4.6 + rnd() * 1.2, 4 + rnd() * .8, 3.6 + rnd() * .5, R2[ri(3)], 1.8);
    regHouse(hd, 'o' + store.currentChunkKey, 'Casa de ' + nm, Math.round((1200 + Math.hypot(x, z) * 12) / 50) * 50);
  }
  const s = {
    name: k[0] + ' DE ' + nm.toUpperCase(),
    tag: k[0],
    who: k[1] + ' ' + nm,
    buyM: +((rel ? 1.05 : .8) + rnd() * .45).toFixed(2),
    sellM: +(.35 + rnd() * .3).toFixed(2),
    cx: x,
    cz: z + 1,
    hw: 1.6 + rnd() * .3,
    hi: k[2],
    pal: PALS[ri(PALS.length)],
    cols: rel ? ['#4a2a6a', '#f4c542'] : COLS[ri(COLS.length)],
    items: it
  };
  if (k[0] == 'ARMAS') s.rec = RECF;
  if (k[0] == 'ERVAS') s.rec = RECA;
  shops.push(s);
  mkStall(s);
  prop(lampC, x - 3.4, z + 3.4, 0, 0, 0, .25);
  lpool(x - 3.4, z + 3.65, 4);
  prop(crateC, x + 3.4, z + 3.4, 0, 0, 0, .45);
  return s;
}
let orbC;
export let altM;
function altar(x, z, key) {
  box(1.4, .8, 1, x, .4, z, stone);
  const o = spr(orbC, x, z);
  o.position.y = .8;
  const gl = new THREE.Mesh(PGc, altM);
  gl.position.set(x, 1.2, z + .1);
  gl.rotation.y = YAW;
  gl.renderOrder = 3;
  store.sceneRoot.add(gl);
  box(.7, 2.6, .7, x - 2, 1.3, z - .6, stone);
  box(.9, .3, .9, x - 2, 2.75, z - .6, stone);
  box(.7, 1.3, .7, x + 2, .65, z - .4, stone);
  spr(boulderC, x + 2.5, z + .5);
  sh(x, z + .1, 2.2, .9, .3);
  walls.push([x - .7, z - .5, x + .7, z + .5], [x - 2.35, z - .95, x - 1.65, z - .25], [x + 1.65, z - .75, x + 2.35, z - .05]);
  const al = {
    x,
    z,
    key,
    used: USED.has(key),
    m: o,
    gl
  };
  if (al.used) o.visible = gl.visible = false;
  ALT.push(al);
  return al;
}
function genChunk(ca, cb) {
  store.currentChunkKey = ckey(ca, cb);
  const hz0 = HOUSES.length;
  const x0 = ca * CH,
    z0 = cb * CH,
    x1 = x0 + CH,
    z1 = z0 + CH,
    svd = store.rngSeed;
  store.rngSeed = cseed(ca, cb);
  const grp = new THREE.Group(),
    ch = {
      a: ca,
      b: cb,
      grp,
      x0,
      z0,
      np: []
    },
    occ = [VIL, ...RDS],
    dirt = [],
    shd = [],
    trs = [],
    sec = [];
  const w0 = walls.length,
    h0 = hs.length,
    s0 = shops.length,
    k0 = keepers.length,
    c0 = CAVES.length,
    a0 = ALT.length;
  scene.add(grp);
  store.sceneRoot = grp;
  let npcAt = null;
  const xm = x0 + CH / 2,
    zm = z0 + CH / 2,
    dd = Math.hypot(xm, zm),
    u = rnd();
  const WM = new Uint8Array(4096);
  ch.wm = WM;
  let anyW = 0,
    anyL = 0;
  for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) {
    const x = x0 + i * .5 + .25,
      z = z0 + j * .5 + .25;
    let v = wtr(x, z);
    if (v && inRoad(x, z)) v = 4;
    if (v) {
      WM[j * 64 + i] = v;
      anyW = 1;
      if (v == 2) anyL = 1;
    }
  }
  const wAt = (x, z) => {
      const i = Math.floor((x - x0) * 2),
        j = Math.floor((z - z0) * 2);
      return i < 0 || j < 0 || i > 63 || j > 63 ? wtr(x, z) : WM[j * 64 + i];
    },
    wNear = (x, z, r) => {
      for (let a = -r; a <= r; a += .5) for (let b = -r; b <= r; b += .5) if (wAt(x + a, z + b)) return 1;
      return 0;
    },
    wRect = r => {
      for (let x = r[0] - 1; x <= r[2] + 1; x += .7) for (let z = r[1] - 1; z <= r[3] + 1; z += .7) if (wAt(x, z)) return 1;
      return 0;
    };
  const tryP = (hw, t, bt, f) => {
    for (let i = 0; i < 8; i++) {
      const x = x0 + hw + 1 + rnd() * (CH - 2 * hw - 2),
        z = z0 + t + 1 + rnd() * (CH - t - bt - 2),
        r = [x - hw, z - t, x + hw, z + bt];
      if (!occ.some(o => ovl(r, o, 1.5)) && !(anyW && wRect(r))) {
        occ.push(r);
        f(x, z);
        return 1;
      }
    }
    return 0;
  };
  if (dd > 42) {
    if (u < .3 && dd > 58) tryP(5, 3, 7, (x, z) => {
      mkCave(x, z, danger(x, z), THK[ri(3)]);
      dirt.push([x - 1.6, z + .7, x + 1.6, z + 6.5]);
    });else if (u < .44 && dd > 50) tryP(10, 7, 7, (x, z) => {
      outpost(x, z, dd > 90 && rnd() < (dd > 160 ? .5 : .3));
      dirt.push([x - 8.5, z - .5, x + 8.5, z + 7]);
      npcAt = [x, z + 4.6];
    });else if (u < .53) tryP(3, 2, 4, (x, z) => {
      altar(x, z, ckey(ca, cb));
      dirt.push([x - 2.6, z - 1.4, x + 2.6, z + 3.4]);
    });
  }
  const plant = (c, x, z, hw) => {
    const m = spr(c, x, z);
    if (m.fp) {
      shd.push([x, z - m.fp[1] / 2, m.fp[0] * 1.3, m.fp[1] * .75]);
      if (hw) walls.push([x - m.fp[0], z - m.fp[1], x + m.fp[0], z]);
    } else {
      shd.push([x, z + .1, c.width / PPU * .62, c.width / PPU * .24]);
      if (hw) walls.push([x - hw, z - .35, x + hw, z + .2]);
    }
  };
  for (let gx = x0 + 1.6; gx < x1; gx += 3.2) for (let gz = z0 + 1.6; gz < z1; gz += 3.2) {
    const x = gx + (rnd() - .5) * 2.4,
      z = gz + (rnd() - .5) * 2.4,
      b = biome(x, z),
      n = vn(x / 14, z / 14),
      v = rnd();
    if (occ.some(o => x > o[0] - 1.4 && x < o[2] + 1.4 && z > o[1] - 1.4 && z < o[3] + 1.4)) continue;
    if (anyW && wNear(x, z, 1.5)) {
      if (anyW && !wAt(x, z) && (b == 6 || b < 2 || b == 8) && v < .45 && !inRoad(x, z)) spr(reedsC, x, z);
      continue;
    }
    const flora = BIOME_FLORA[b],
      den = flora.base + flora.noise * n;
    if (v < den) {
      const c = b == 1 ? rnd() < .18 ? pineC : trees[ri(2)] : b == 2 ? rnd() < .2 ? deadC : darkT[ri(2)] : b == 3 ? rnd() < .5 ? pineC : deadC : b == 4 ? rnd() < .82 ? snowPine : snowDead : b == 5 ? anyW && wNear(x, z, 3) ? palmC : rnd() < .75 ? cactusC : deadC : b == 6 ? rnd() < .18 ? deadC : willowT[ri(2)] : b == 7 ? burntC : b == 8 ? rnd() < .14 ? trees[ri(2)] : cherryT[ri(2)] : b == 9 ? rnd() < .2 ? deadC : acaciaC : rnd() < .3 ? autT : trees[ri(2)];
      plant(tvar(c, x, z), x, z, .45);
      trs.push([x, z, b]);
    } else if (v < den + flora.secondary) {
      sec.push([x, z, b]);
      if (b == 3) plant(rnd() < .3 ? oreRC : boulderC, x, z, .45);else if (b == 2) spr(rnd() < .5 ? mushC : mush2, x, z);else if (b == 4) plant(rnd() < .4 ? iceCryC : snowRockC, x, z, .45);else if (b == 5) {
        if (rnd() < .6) plant(sandRockC, x, z, .45);else spr(bonesC, x, z);
      } else if (b == 6) {
        if (rnd() < .5) spr(reedsC, x, z);else spr(rnd() < .5 ? mushC : mush2, x, z);
      } else if (b == 7) plant(rnd() < .25 ? oreRC : obsidC, x, z, .45);else if (b == 8) plant(tvar(pinkBush, x, z), x, z, 0);else if (b == 9) plant(tvar(rnd() < .45 ? moundC : rnd() < .5 ? redRockC : dryBush, x, z), x, z, .45);else plant(tvar(bushes[ri(2)], x, z), x, z, 0);
    }
  }
  for (let i = 0; i < 28; i++) {
    const x = x0 + rnd() * CH,
      z = z0 + rnd() * CH;
    if (occ.some(o => x > o[0] - .3 && x < o[2] + .3 && z > o[1] - .3 && z < o[3] + .3)) continue;
    if (anyW && wAt(x, z)) continue;
    const b = biome(x, z);
    spr(b == 3 || b == 5 || b == 9 ? tuftD[ri(2)] : b == 4 ? snowTuft[ri(2)] : b == 7 ? emberT[ri(2)] : b == 8 ? petalT[ri(2)] : b == 6 && rnd() < .4 ? reedsC : b == 2 && rnd() < .3 ? rnd() < .5 ? mushC : mush2 : tufts[ri(4)], x, z);
  }
  {
    const rd2 = drng(cseed(ca, cb) % 2147483646 + 101);
    let nD = [0, 9, 20][CFG.q];
    for (let i = 0; i < nD * 3 && nD > 0; i++) {
      const x = x0 + .5 + rd2() * (CH - 1),
        z = z0 + .5 + rd2() * (CH - 1);
      if (occ.some(o => x > o[0] - .6 && x < o[2] + .6 && z > o[1] - .6 && z < o[3] + .6) || anyW && wNear(x, z, .5) || walls.slice(w0).some(w => x > w[0] - .5 && x < w[2] + .5 && z > w[1] - .5 && z < w[3] + .5)) continue;
      const L = DECO(biome(x, z));
      spr(tvar(L[rd2() * L.length | 0], x, z), x, z);
      if (--nD <= 0) break;
    }
  }
  const cv = mk(CH * 16, CH * 16),
    g = G(cv),
    TB = new Uint8Array(256);
  g.imageSmoothingEnabled = false;
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
    const x = x0 + i * 2 + 1,
      z = z0 + j * 2 + 1;
    const bb = biome(x + (hh(x * .37, z * .53) - .5) * 4, z + (hh(z * .41 + 3, x * .29) - .5) * 4);
    TB[j * 16 + i] = bb;
    g.drawImage(GTL[bb][ri(3)], i * 32, j * 32);
  }
  terrMacro(g, x0, z0);
  const r2 = drng(cseed(ca, cb) % 2147483646 + 7);
  terrBlend(g, TB, x0, z0, r2);
  let lvC = null;
  if (anyW) {
    const SHL = [],
      EDL = [],
      cb2 = (i, j) => {
        if (i < 0 || j < 0 || i > 63 || j > 63) {
          const x = x0 + i * .5 + .25,
            z = z0 + j * .5 + .25;
          let v = wtr(x, z);
          if (v && inRoad(x, z)) v = 4;
          return v;
        }
        return WM[j * 64 + i];
      },
      isB = v => v == 1 || v == 2;
    for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) {
      const v = WM[j * 64 + i],
        X = i * 8,
        Y = j * 8,
        x = x0 + i * .5,
        z = z0 + j * .5;
      if (!v) {
        let nb = 0;
        for (const [a, c2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (isB(cb2(i + a, j + c2)) || cb2(i + a, j + c2) == 3) nb = 1;
        if (nb) SHL.push(i, j);
        continue;
      }
      if (v == 4) {
        const vv = wtr(x, z);
        g.fillStyle = vv == 2 ? '#3a3034' : '#8a6a40';
        g.fillRect(X, Y, 8, 8);
        g.fillStyle = vv == 2 ? '#2a2224' : '#5a4026';
        for (let k = 0; k < 8; k += 4) g.fillRect(X + ((i + k) % 2 ? 0 : 0), Y + k, 8, 1);
        continue;
      }
      const b = biome(x, z),
        C = v == 1 && b == 6 ? WCOL[6] : WCOL[v],
        edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c2]) => !cb2(i + a, j + c2));
      g.fillStyle = C[0];
      g.fillRect(X, Y, 8, 8);
      if (edge) EDL.push(i, j, C);
      const hh2 = hh(i + x0 * 3, j + z0 * 7);
      if (hh2 < .12) {
        g.fillStyle = C[2];
        g.fillRect(X + (hh2 * 40 | 0) % 6, Y + 3, 2 + (hh2 * 90 | 0) % 3, 1);
      }
      if (v == 1 && b == 6 && hh2 > .9) {
        g.fillStyle = '#4a8a3a';
        g.fillRect(X + 2, Y + 2, 4, 3);
        g.fillStyle = '#e8a0c8';
        g.fillRect(X + 3, Y + 3, 1, 1);
      }
      if (v == 3 && hh2 > .88) {
        g.fillStyle = '#ffffff';
        g.fillRect(X + 1, Y + (hh2 * 50 | 0) % 7, 6, 1);
      }
      if (v == 2) {
        if (!lvC) {
          lvC = mk(512, 512);
        }
        const lg = G(lvC);
        lg.fillStyle = edge ? '#802a10' : hh2 < .3 ? '#ffd060' : '#ff7a2a';
        lg.fillRect(X, Y, 8, 8);
      }
    }
    shoreFx(g, SHL, EDL, cb2, x0, z0);
    /* corrimões das pontes */
    const rail = (ax, az, bx, bz) => {
      const L = Math.hypot(bx - ax, bz - az);
      if (L < .9) return;
      const wd = wm(L, .3);
      const r2 = box(bx - ax + .12, .12, bz - az + .12, (ax + bx) / 2, .55, (az + bz) / 2, wd);
      for (let t = 0; t <= L; t += 2) box(.16, .6, .16, ax + (bx - ax) * t / L, .3, az + (bz - az) * t / L, wd);
    };
    for (const zz of [.75, 4.45]) {
      let st = null;
      for (let i = 0; i <= 64; i++) {
        const x = x0 + i * .5 + .25,
          on = i < 64 && wAt(x, zz - .0) == 4 && wtr(x, zz) != 0;
        if (on && st === null) st = x0 + i * .5;
        if (!on && st !== null) {
          rail(st, zz, x0 + i * .5, zz);
          st = null;
        }
      }
    }
    for (const xx of [-1.85, 1.85]) {
      if (xx < x0 || xx > x1) continue;
      let st = null;
      for (let j = 0; j <= 64; j++) {
        const z = z0 + j * .5 + .25,
          on = j < 64 && z > 4.6 && wAt(xx, z) == 4;
        if (on && st === null) st = z0 + j * .5;
        if (!on && st !== null) {
          rail(xx, st, xx, z0 + j * .5);
          st = null;
        }
      }
    }
  }
  const pr = (r, st) => {
      const X0 = Math.max(r[0], x0),
        Z0 = Math.max(r[1], z0),
        X1 = Math.min(r[2], x1),
        Z1 = Math.min(r[3], z1);
      if (X1 <= X0 || Z1 <= Z0) return;
      g.fillStyle = st;
      g.fillRect((X0 - x0) * 16, (Z0 - z0) * 16, (X1 - X0) * 16, (Z1 - Z0) * 16);
    },
    pat = g.createPattern(ROADC, 'repeat');
  {
    const RR = [[-WB, 1, WB, 4.2, -1], [-1.6, 4.2, 1.6, WB, -1]].concat(dirt.map(r => [...r, biome((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)])).filter(r => ovl(r, [x0, z0, x1, z1], 1)),
      snap = RR.length ? g.getImageData(0, 0, 512, 512) : null;
    for (const r of RR) pr(r, r[4] >= 0 ? g.createPattern(roadTint(r[4]), 'repeat') : pat);
    if (RR.length) roadEdge(g, snap, RR, x0, z0);
    /* marcas na estrada (sulcos de roda no sentido da via, pedrinhas): quebram a repetição do padrão */
    const rr = drng(cseed(ca, cb) % 2147483646 + 77);
    for (const r of RR) {
      const X0 = Math.max(r[0], x0),
        Z0 = Math.max(r[1], z0),
        X1 = Math.min(r[2], x1),
        Z1 = Math.min(r[3], z1);
      if (X1 <= X0 || Z1 <= Z0) continue;
      const hz = r[2] - r[0] > r[3] - r[1];
      for (let i = 0, n = Math.min(60, (X1 - X0) * (Z1 - Z0) * .9 | 0); i < n; i++) {
        const X = (X0 + rr() * (X1 - X0) - x0) * 16 | 0,
          Y = (Z0 + rr() * (Z1 - Z0) - z0) * 16 | 0,
          k = rr();
        if (k < .45) {
          g.fillStyle = 'rgba(90,60,30,.35)';
          if (hz) g.fillRect(X, Y, 4 + (rr() * 6 | 0), 1);else g.fillRect(X, Y, 1, 4 + (rr() * 6 | 0));
        } else if (k < .8) {
          g.fillStyle = '#c0a274';
          g.fillRect(X, Y, 1, 1);
          g.fillStyle = '#6a4e2c';
          g.fillRect(X, Y + 1, 1, 1);
        } else {
          g.fillStyle = 'rgba(60,40,20,.3)';
          g.fillRect(X, Y, 2, 1);
          g.fillRect(X + 1, Y + 1, 1, 1);
        }
      }
    }
  }
  if (anyW) for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) if (WM[j * 64 + i] == 4) {
    const X = i * 8,
      Y = j * 8,
      vv = wtr(x0 + i * .5 + .25, z0 + j * .5 + .25);
    g.fillStyle = vv == 2 ? '#4a4044' : '#9a7848';
    g.fillRect(X, Y, 8, 8);
    g.fillStyle = vv == 2 ? '#2a2224' : '#5a4026';
    const hz = i >= 0 && Math.abs(z0 + j * .5 + .25 - 2.6) < 2.1;
    if (hz) g.fillRect(X + (i * 8 % 16 ? 0 : 7), Y, 1, 8);else g.fillRect(X, Y + (j * 8 % 16 ? 0 : 7), 8, 1);
  }
  {
    const r3 = drng(cseed(ca, cb) % 2147483646 + 53),
      nP = [60, 130, 200][CFG.q],
      sk = (x, z) => inRoad(x, z) || anyW && wAt(x, z) || occ.slice(1).some(o => x > o[0] - .3 && x < o[2] + .3 && z > o[1] - .3 && z < o[3] + .3) || dirt.some(o => x > o[0] && x < o[2] && z > o[1] && z < o[3]);
    for (let i = 0; i < nP; i++) {
      const x = x0 + .4 + r3() * (CH - .8),
        z = z0 + .4 + r3() * (CH - .8);
      if (sk(x, z)) continue;
      detPaint(g, biome(x, z), Math.round((x - x0) * 16), Math.round((z - z0) * 16), r3);
    }
    for (const [x, z, b] of trs) rootPaint(g, b, Math.round((x - x0) * 16), Math.round((z - z0) * 16), r3);
    for (let i = 0, nC = [8, 18, 28][CFG.q]; i < nC; i++) {
      const x = x0 + .6 + r3() * (CH - 1.2),
        z = z0 + .6 + r3() * (CH - 1.2);
      if (sk(x, z)) continue;
      const b = biome(x, z);
      detCluster(g, b, Math.round((x - x0) * 16), Math.round((z - z0) * 16), r3, vn(x / 6.5 + 17.1, z / 6.5 - 23.3));
    }
    for (const [x, z, b] of sec) basePaint(g, b, Math.round((x - x0) * 16), Math.round((z - z0) * 16), r3);
  }
  g.fillStyle = 'rgba(0,0,0,.26)';
  for (const [x, z, rx, rz] of shd) {
    g.beginPath();
    g.ellipse((x - x0) * 16, (z - z0) * 16, rx * 16, rz * 16, 0, 0, 6.2832);
    g.fill();
  }
  const gm = new THREE.Mesh(GPL, new THREE.MeshLambertMaterial({
    map: tx(cv),
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1
  }));
  if (lvC) {
    gm.material.emissive = new THREE.Color(0xffffff);
    gm.material.emissiveMap = tx(lvC);
  }
  gm.rotation.x = -Math.PI / 2;
  gm.position.set(xm, 0, zm);
  grp.add(gm);
  if (anyW) ch.wov = waterOv(grp, WM, xm, zm);
  const mi = mk(CH, CH),
    mx = G(mi);
  mx.drawImage(cv, 0, 0, CH, CH);
  mx.fillStyle = 'rgba(12,34,16,.9)';
  for (const [x, z] of trs) mx.fillRect(x - x0 - .5, z - z0 - .5, 1.4, 1.4);
  ch.hs = hs.splice(h0);
  const fr = r => {
    mx.fillStyle = r[4];
    mx.fillRect(r[0] - x0, r[1] - z0, r[2] - r[0], r[3] - r[1]);
  };
  for (const r of ch.hs) fr([...r, '#9a5a34']);
  if (ovl([x0, z0, x1, z1], VIL, 0)) for (const r of VMM) fr(r);
  ch.mini = mi;
  store.sceneRoot = scene;
  grp.children.forEach(o => {
    o.updateMatrix();
    o.matrixAutoUpdate = false;
  });
  ch.hz = HOUSES.slice(hz0);
  ch.walls = walls.splice(w0);
  for (const w of ch.walls) addWG(WG, w);
  ch.sh = shops.slice(s0);
  ch.kp = keepers.slice(k0);
  ch.cv = CAVES.slice(c0);
  ch.al = ALT.slice(a0);
  if (npcAt) {
    const n = mkNPC([NMS[ri(NMS.length)] + ', ' + TIT[ri(TIT.length)], PALS[ri(PALS.length)], [LINES[ri(LINES.length)], LINES[ri(LINES.length)]], ri(3) ? 0 : 10, 0], [npcAt[0] - 7, npcAt[1] - 2.2, npcAt[0] + 7, npcAt[1] + 2], npcAt);
    n.home = OPH;
    n.work = n.zone;
    NP.push(n);
    ch.np.push(n);
  }
  store.rngSeed = svd;
  CHK.set(ckey(ca, cb), ch);
  WATER_MASKS.set(ckey(ca, cb), ch);
}
function unloadChunk(k, ch) {
  CHK.delete(k);
  WATER_MASKS.delete(k);
  if (ch.wov) {
    ch.wov.material.uniforms.uM.value.dispose();
    const i = WOV.indexOf(ch.wov);
    if (i >= 0) WOV.splice(i, 1);
  }
  scene.remove(ch.grp);
  ch.grp.traverse(dsp);
  for (const w of ch.walls) delWG(WG, w);
  const rm = (A, L) => {
    for (const x of L) {
      const i = A.indexOf(x);
      if (i >= 0) A.splice(i, 1);
    }
  };
  rm(shops, ch.sh);
  rm(HOUSES, ch.hz);
  rm(keepers, ch.kp);
  rm(CAVES, ch.cv);
  rm(ALT, ch.al);
  for (let j = MON.length - 1; j >= 0; j--) if (ch.cv.includes(MON[j].cv)) {
    rmSp(MON[j]);
    MON.splice(j, 1);
  }
  for (const n of ch.np) {
    rm(NP, [n]);
    rmSp(n);
    n.bb.remove();
  }
  for (let i = CHIM.length - 1; i >= 0; i--) if (CHIM[i].k === k) CHIM.splice(i, 1);
}
export function updChunks(force) {
  if (inD) return;
  const ca = Math.floor(store.playerX / CH),
    cb = Math.floor(store.playerZ / CH);
  for (const [k, ch] of CHK) if (Math.abs(ch.a - ca) > 2 || Math.abs(ch.b - cb) > 2) unloadChunk(k, ch);
  const need = [];
  for (let a = ca - 1; a <= ca + 1; a++) for (let b = cb - 1; b <= cb + 1; b++) if (!CHK.has(ckey(a, b))) need.push([a, b, Math.abs(a - ca) + Math.abs(b - cb)]);
  need.sort((p, q) => p[2] - q[2]);
  let n = force ? 99 : 1;
  for (const [a, b] of need) {
    if (n-- <= 0) break;
    genChunk(a, b);
  }
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  HS0 = hs.slice();
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  QH.push(() => {
    SWQ.value = CFG.q ? 1 : 0;
    for (const m of WOV) m.visible = CFG.q > 0;
  });
  CHK = new Map();
  GPL = Object.assign(new THREE.PlaneGeometry(CH, CH), {
    _k: 1
  });
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  VMM = [[-7, -4.5, 7, 1, '#9a968a'], [-4.5, -10, 4.5, -4.5, '#7a4a2a'], [-7.8, 7.4, -4.2, 9, '#7a4a2a'], [4.2, 7.4, 7.8, 9, '#7a4a2a'], [18, -11, 24, -8.5, '#55524a']].concat(HS0.map(r => [...r, '#9a5a34']));
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot4() {
  orbC = art(["..kkk..", ".kBwBk.", "kBwBBBk", "kBBBBBk", "kBBBBBk", ".kBBBk.", "..kkk.."], {
    ...P,
    B: '#5ad8ff',
    w: '#e8fbff'
  });
  altM = Object.assign(new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: 0x5ad8ff,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: .5
  }), {
    _k: 1
  });
}

/** Recarrega imediatamente os chunks ao redor quando o jogador é teleportado (morte, pergaminho, viagem). */
export function installChunkListeners() {
  bus.on('world:playerTeleported', () => updChunks(1));
}
