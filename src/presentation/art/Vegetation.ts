// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { store } from '../../core/GameStore';
import { ri, rnd } from '../../core/Random';
import { P } from './ItemIcons';
import { G, R, art, mk, pxa, tint } from './PixelCanvas';
import { mush2, mushC } from './Sprites';
import { bonesC } from '../world/DungeonBuilder';
import { BX, CY, G3, boulderC, km } from '../world/Props3D';

const treeC = (v, cs2, ed) => {
  const W = 36,
    H = 44,
    c = mk(W, H),
    g = G(c);
  R(g, 14, 27, 8, 17, '#1c1410');
  R(g, 15, 28, 6, 16, '#5a3a20');
  R(g, 15, 28, 2, 16, '#6f4a2a');
  const ci = [[18, 15, 13], [9, 23, 9], [27, 23, 9], [18, 24, 10]],
    m = (x, y) => ci.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 <= r * r),
    cs = cs2 || (v ? ['#7fd06a', '#52a84c', '#348038', '#245a2c'] : ['#8ac860', '#5fa544', '#3f8038', '#2b5e2e']);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m(x, y)) {
    const e = !m(x - 1, y) || !m(x + 1, y) || !m(x, y - 1) || !m(x, y + 1),
      t = y / H * .6 + x / W * .4 + (rnd() - .5) * .25;
    R(g, x, y, 1, 1, e ? ed || '#173d1f' : t < .3 ? cs[0] : t < .46 ? cs[1] : t < .62 ? cs[2] : cs[3]);
  }
  return c;
};
export let trees;
export let tufts;
export let pineC;
export let deadC;
export let darkT;
export let autT;
const bushC = cs => {
  const c = mk(18, 12),
    g = G(c),
    ins = (x, y) => ((x - 8.5) / 8.5) ** 2 + ((y - 7) / 5.5) ** 2 <= 1;
  for (let y = 0; y < 12; y++) for (let x = 0; x < 18; x++) if (ins(x, y)) {
    const e = !ins(x - 1, y) || !ins(x + 1, y) || !ins(x, y - 1) || !ins(x, y + 1);
    R(g, x, y, 1, 1, e ? '#173d1f' : y < 5 ? cs[0] : y < 8 ? cs[1] : cs[2]);
  }
  for (let i = 0; i < 4; i++) R(g, 3 + ri(12), 3 + ri(6), 1, 1, cs[3]);
  return c;
};
export let bushes;
export let tuftD;
let _sdB;
const snowify = c => {
  const n = mk(c.width, c.height),
    g = G(n);
  g.drawImage(c, 0, 0);
  const d = g.getImageData(0, 0, n.width, n.height).data,
    W = n.width;
  for (let y = 1; y < n.height * .8; y++) for (let x = 0; x < W; x++) {
    const a = d[(y * W + x) * 4 + 3],
      up = d[((y - 1) * W + x) * 4 + 3];
    if (a > 0 && up == 0) {
      R(g, x, y, 1, 1, '#f4f8ff');
      R(g, x, y + 1, 1, 1, '#eef4fc');
      if (rnd() < .6) R(g, x, y + 2, 1, 1, '#dce8f4');
    } else if (a > 0 && rnd() < .07) R(g, x, y, 1, 1, '#e8f0f8');
  }
  return n;
};
export let snowPine;
export let snowDead;
export let burntC;
export let cherryT;
export let willowT;
export let palmC;
export let acaciaC;
export let reedsC;
export let pinkBush;
export let dryBush;
export let snowTuft;
export let petalT;
export let emberT;
const rockV = (x, z, col, k) => {
  const g = G3(x, z, .45, .6),
    m = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 0), km(k, () => new THREE.MeshLambertMaterial({
      color: col,
      flatShading: true
    })));
  m.scale.set(.95, .55, .75);
  m.position.set(0, .2, -.3);
  m.rotation.y = (x * 7.3 + z * 3.1) % 6.28;
  g.add(m);
  return g;
};
export let snowRockC;
export let sandRockC;
export let obsidC;
export let redRockC;
export let cactusC;
export let moundC;
export let iceCryC;
let fernC;
let logC;
let pebC;
let cattC;
let frzB;
let ashC;
let shrubD;
/* objetos decorativos pequenos (sem colisão) para dar volume à vegetação */
export const DECO = b => ({
  0: [tufts[0], tufts[1], fernC, pebC],
  1: [fernC, fernC, logC, mushC, tufts[2]],
  2: [fernC, mush2, mushC, shrubD],
  3: [pebC, pebC, boulderC],
  4: [frzB, snowTuft[0], snowTuft[1]],
  5: [pebC, bonesC, tuftD[0]],
  6: [cattC, cattC, reedsC, mush2],
  7: [ashC, emberT[0], ashC],
  8: [petalT[0], petalT[1], fernC],
  9: [tuftD[0], tuftD[1], pebC]
})[b];

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  trees = [treeC(0), treeC(1)];
  trees.forEach(t => t._sw = 1.2);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  tufts = [0, 1, 2, 3].map(() => {
    const c = mk(7, 6),
      g = G(c);
    for (const x of [1, 3, 5]) {
      const h = 2 + ri(3);
      R(g, x, 6 - h, 1, h, ri(2) ? '#5fae48' : '#3f7f32');
    }
    if (ri(2)) {
      R(g, 3, 3, 1, 1, ['#f2e35a', '#e86a8a', '#fff'][ri(3)]);
      R(g, 3, 4, 1, 2, '#3f7f32');
    }
    return c;
  });
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  pineC = (() => {
    const W = 26,
      H = 44,
      c = mk(W, H),
      g = G(c);
    R(g, 11, 34, 4, 10, '#1c1410');
    R(g, 12, 34, 2, 10, '#5a3a20');
    const ins = (x, y) => {
      for (const [t, b, w] of [[2, 16, 6], [10, 26, 9], [18, 36, 12]]) if (y >= t && y < b && Math.abs(x - 12.5) <= (y - t) / (b - t) * w + 1) return 1;
      return 0;
    };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (ins(x, y)) {
      const e = !ins(x - 1, y) || !ins(x + 1, y) || !ins(x, y - 1) || !ins(x, y + 1);
      R(g, x, y, 1, 1, e ? '#10301c' : x < 12 ? '#3f7a4a' : y % 5 == 0 ? '#244a30' : '#2f6040');
    }
    return c;
  })();
  deadC = (() => {
    const c = mk(24, 40),
      g = G(c),
      pts = [[10, 12, 4, 28], [5, 10, 6, 2], [13, 6, 7, 2], [4, 6, 2, 5], [18, 2, 2, 5], [11, 2, 2, 10]];
    pts.forEach(([x, y, w, h]) => R(g, x - 1, y - 1, w + 2, h + 2, '#1c1410'));
    pts.forEach(([x, y, w, h]) => {
      R(g, x, y, w, h, '#6a5a4a');
      R(g, x, y, 1, h, '#8a7a66');
    });
    return c;
  })();
  darkT = [treeC(0, ['#5a6a8a', '#465878', '#33445e', '#243248'], '#0e1620'), treeC(1, ['#6a5a8a', '#544878', '#3e345e', '#2a2448'], '#120e20')];
  autT = treeC(1, ['#e8a848', '#cc7e2e', '#a8562a', '#7a3a20'], '#3a1a10');
  bushes = [bushC(['#7fd06a', '#52a84c', '#348038', '#e86a8a']), bushC(['#6ab85a', '#4a9a40', '#2f7034', '#f2e35a'])];
  tuftD = [0, 1].map(() => {
    const c = mk(7, 6),
      g = G(c);
    for (const x of [1, 3, 5]) {
      const h = 2 + ri(3);
      R(g, x, 6 - h, 1, h, ri(2) ? '#a8a878' : '#7a7a52');
    }
    return c;
  });
  _sdB = store.rngSeed;
  snowPine = snowify(pineC);
  snowDead = snowify(deadC);
  burntC = tint(deadC, '#1e1618', .62);
  cherryT = [treeC(0, ['#ffd0e0', '#f8a0c4', '#e078a4', '#b05680'], '#5a2040'), treeC(1, ['#ffc4dc', '#f090b8', '#d06898', '#a04878'], '#4a1838')];
  willowT = [treeC(1, ['#8aa060', '#6a8448', '#506a38', '#3a5228'], '#1a2410'), treeC(0, ['#7a9658', '#5e7a42', '#465e32', '#324624'], '#141e0c')];
  palmC = (() => {
    const c = mk(28, 44),
      g = G(c);
    for (let y = 18; y < 44; y++) {
      const x = 13 + Math.round(Math.sin(y / 9) * 2);
      R(g, x - 1, y, 4, 1, '#1c1410');
      R(g, x, y, 2, 1, y % 4 ? '#8a6a3a' : '#6a4a2a');
    }
    const L = [[-12, 4], [-9, 9], [12, 4], [9, 9], [-4, -2], [5, -2]];
    for (const [dx, dy] of L) {
      for (let t = 0; t <= 10; t++) {
        const x = Math.round(14 + dx * t / 10),
          y = Math.round(17 + dy * t / 10 - Math.sin(t / 10 * 3.14) * 3);
        R(g, x - 1, y - 1, 3, 3, '#173d1f');
        R(g, x, y, 2, 1, t % 3 ? '#4aa040' : '#7ad060');
      }
    }
    R(g, 12, 15, 4, 4, '#173d1f');
    R(g, 13, 16, 2, 2, '#6a4a2a');
    return c;
  })();
  acaciaC = (() => {
    const c = mk(40, 36),
      g = G(c);
    R(g, 18, 16, 4, 20, '#1c1410');
    R(g, 19, 16, 2, 20, '#6a4a2a');
    R(g, 13, 13, 5, 2, '#1c1410');
    R(g, 22, 12, 6, 2, '#1c1410');
    const ins = (x, y) => ((x - 20) / 19) ** 2 + ((y - 9) / 5.5) ** 2 <= 1;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 40; x++) if (ins(x, y)) {
      const e = !ins(x - 1, y) || !ins(x + 1, y) || !ins(x, y - 1) || !ins(x, y + 1);
      R(g, x, y, 1, 1, e ? '#2a3a14' : y < 7 ? '#9ab84a' : y < 10 ? '#7a9a3a' : '#5a7a2a');
    }
    return c;
  })();
  reedsC = (() => {
    const c = mk(10, 14),
      g = G(c);
    for (const x of [1, 3, 5, 7, 8]) {
      const h = 7 + ri(6);
      R(g, x, 14 - h, 1, h, ri(2) ? '#6a8a3a' : '#4a6a2a');
      if (ri(2)) {
        R(g, x, 14 - h - 2, 1, 3, '#6a4020');
      }
    }
    return c;
  })();
  pinkBush = bushC(['#ffb0d0', '#e080b0', '#b05888', '#ffffff']);
  dryBush = bushC(['#b8a050', '#988438', '#6e5e28', '#c8b060']);
  snowTuft = [0, 1].map(() => {
    const c = mk(7, 6),
      g = G(c);
    for (const x of [1, 3, 5]) {
      const h = 2 + ri(3);
      R(g, x, 6 - h, 1, h, ri(2) ? '#e8f0f8' : '#b8cad8');
    }
    return c;
  });
  petalT = [0, 1].map(() => {
    const c = mk(7, 6),
      g = G(c);
    for (const x of [1, 3, 5]) {
      const h = 2 + ri(3);
      R(g, x, 6 - h, 1, h, '#5fae48');
    }
    R(g, 1 + ri(5), 1, 2, 2, ri(2) ? '#ffc0d8' : '#ffffff');
    return c;
  });
  emberT = [0, 1].map(() => {
    const c = mk(7, 6),
      g = G(c);
    R(g, 1 + ri(4), 4, 2, 2, '#2a2224');
    R(g, 2 + ri(3), 4, 1, 1, '#ff7a2a');
    return c;
  });
  snowRockC = tint(boulderC, '#ffffff', .6);
  sandRockC = tint(boulderC, '#d8b070', .55);
  obsidC = tint(boulderC, '#2a2034', .7);
  redRockC = tint(boulderC, '#b0603a', .5);
  snowRockC._b3 = (x, z) => rockV(x, z, 0xe4ecf4, 'rkS');
  sandRockC._b3 = (x, z) => rockV(x, z, 0xc8a464, 'rkD');
  obsidC._b3 = (x, z) => {
    const g = rockV(x, z, 0x2e2638, 'rkO');
    BX(g, .5, .04, .08, 0, .42, -.3, km('lvG', () => new THREE.MeshBasicMaterial({
      color: 0xff6a20
    })));
    return g;
  };
  redRockC._b3 = (x, z) => rockV(x, z, 0xa85a3a, 'rkR');
  cactusC = art(["..kk..", "..kGk.", "k.kGk.", "kGkGk.", "kGGGk.", "..kGkk", "..kGGk", "..kGk.", "..kGk.", "..kkk."], {
    ...P,
    G: '#4a9a3a'
  });
  cactusC._b3 = (x, z) => {
    const g = G3(x, z, .3, .36),
      mt = km('cac', () => new THREE.MeshLambertMaterial({
        color: 0x4a8a3a,
        flatShading: true
      }));
    BX(g, .3, 1.5, .3, 0, .75, -.18, mt);
    BX(g, .14, .55, .14, -.3, .9, -.18, mt);
    BX(g, .2, .12, .12, -.2, .66, -.18, mt);
    BX(g, .14, .45, .14, .29, 1.05, -.18, mt);
    BX(g, .18, .12, .12, .2, .86, -.18, mt);
    return g;
  };
  moundC = art(["..kk..", ".kbbk.", ".kbbk.", "kbbbbk", "kbbbbk", "kkkkkk"], {
    ...P,
    b: '#9a6a3a'
  });
  moundC._b3 = (x, z) => {
    const g = G3(x, z, .35, .5);
    CY(g, .07, .42, 1.1, 0, .55, -.25, km('mnd', () => new THREE.MeshLambertMaterial({
      color: 0x9a6a3a,
      flatShading: true
    })), 6);
    return g;
  };
  iceCryC = art(["...k...", "..kIk..", "..kIk..", ".kIIk..", ".kIIIk.", "kIIIIk.", "kkkkkk."], {
    ...P,
    I: '#bfe8ff'
  });
  iceCryC._b3 = (x, z) => {
    const g = G3(x, z, .3, .5),
      mt = km('ice', () => new THREE.MeshLambertMaterial({
        color: 0xcfefff,
        emissive: 0x2a5a7a,
        flatShading: true,
        transparent: true,
        opacity: .9
      }));
    for (const [a, b, s2] of [[0, -.25, 1], [-.22, -.15, .6], [.2, -.32, .7]]) {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(.26 * s2, 0), mt);
      m.scale.set(1, 1.9, 1);
      m.position.set(a, .48 * s2, b);
      m.rotation.z = a * 1.2;
      g.add(m);
    }
    return g;
  };
  store.rngSeed = _sdB;
  /* ===== detalhes de terreno (RNG próprio: não altera a geração do mundo nem os saves) ===== */
  fernC = pxa(["...g.....", "..g.g.g..", ".g.ggg.g.", "g.ggGgg.g", ".ggg.ggg.", "..g.G.g..", "....G...."], {
    g: '#4f9a3a',
    G: '#2f6428'
  });
  logC = pxa(["..kkkkkkkkkkkk..", ".kbbbbbbbbbbbbk.", "kRbBbbbbBbbbbbbk", "kRRbbbbbbbbBbbbk", ".kbbbbbbbbbbbbk.", "..kkkkkkkkkkkk.."], {
    b: '#7a5030',
    B: '#5a3a20',
    R: '#c8a070'
  });
  pebC = pxa([".hg...h.", "gggd.ggd", ".dd...d."], {
    h: '#c8c4b8',
    g: '#9a968a',
    d: '#5a564e'
  });
  cattC = pxa(["..k...", "..B..k", "..B..B", "..B..B", "..g..B", "..g..g", ".g.g.g", "g..gg.", "...g.."], {
    B: '#6a4020',
    g: '#6a8a3a'
  });
  frzB = (() => {
    const s0 = store.rngSeed,
      c = snowify(bushes[0]);
    store.rngSeed = s0;
    return c;
  })();
  ashC = pxa(["..kk..", ".kaak.", "kaAaak"], {
    a: '#5a5254',
    A: '#c84a1a'
  });
  shrubD = tint(bushes[1], '#2a3a5a', .45);
  [[trees, 1.2], [darkT, 1.1], [cherryT, 1.2], [willowT, 1.5], [[autT], 1.2], [[pineC, snowPine], .8], [[deadC, snowDead, burntC], .5], [[palmC], 1.6], [[acaciaC], .9], [bushes, .6], [[pinkBush, dryBush, frzB, shrubD], .6], [[reedsC, cattC], .9], [[fernC], .6]].forEach(([L, a]) => L.forEach(c => c._sw = a));
}
