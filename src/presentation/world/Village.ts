// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { gameLoop } from '../../core/GameLoop';
import { store } from '../../core/GameStore';
import { ri, rnd } from '../../core/Random';
import { RPAL, sk } from '../../data/world/npcs.data';
import { mkNPC, sh } from '../EntityRenderer';
import { COS, COSY, PPU, SIN, YAW, box, flat, lam, scene, spr, tvar } from '../SceneManager';
import { person } from '../art/CharacterSprites';
import { iconOf } from '../art/ItemIcons';
import { G, R, mk, rep, tx } from '../art/PixelCanvas';
import { bannerC } from '../art/Sprites';
import { cobT, floorT, roofRed, roofSlate, roofThatch, roofWood, woodT } from '../art/Textures';
import { trees, tufts } from '../art/Vegetation';
import { house, lpool, mkStall, prop, regHouse, roofMesh } from './Buildings';
import { IA, barrelC, crateC, glowC, lampC } from './Props3D';
import { own } from '../../simulation/inventory/InventorySystem';
import { shops } from '../../simulation/inventory/ItemCatalog';
import { HOUSES } from '../../simulation/world/Housing';
import { hs, walls } from '../../simulation/world/SpatialGrid';

let VH;
/* loja */
export const wm = (w, h) => lam(rep(woodT, w, h * COS));
export let rw;
let cm;
let ct;
let rc;
let rg;
let rug;
export let shopRoof;
let sgn;
export let signM;
let sign;
export let keeper;
export const glows = [];
const tree = (x, z, col) => {
  spr(tvar(trees[ri(2)], x, z), x, z);
  sh(x, z + .1, 2.4, 1);
  if (col) walls.push([x - .45, z - .4, x + .45, z + .2]);
};
const okp = (x, z) => !(Math.abs(x) < 3 && z > -5) && !(Math.abs(x) > 2 && Math.abs(x) < 10.5 && z > 4 && z < 11) && !(x > 14 && z < -1.5) && !(z > -.5 && z < 5.4) && !(Math.abs(x) < 8 && z < 1.5 && z > -11.5) && !hs.some(([a, b, c, d]) => x > a - 2 && x < c + 2 && z > b - 2 && z < d + 2);
export let keepers;
export let NP;
export const PREFN = {
  shop: {
    name: 'PREFEITURA DE FERROVALE',
    who: 'a Prefeita',
    hi: 'Imóveis, viagens entre suas casas e a agenda das caravanas.'
  }
};

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  flat(cobT, -7, -4.5, 7, 1, .02);
  flat(floorT, -4.1, -9.6, 4.1, -4.5, .015);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  VH = [house(-13, -6.5, 6, 5, 4, roofRed, 2, 0), house(13, -7, 6.5, 5, 4.4, roofSlate, 2.2, 1), house(-12, 10, 5.5, 4.5, 3.8, roofSlate, 1.9, 3), house(13, 10.5, 6, 4.5, 4, roofRed, 2, 0), house(-21, -5, 4.6, 4, 3.6, roofThatch, 1.8, 2), house(-21, 11, 4.8, 4, 3.6, roofThatch, 1.8, 0), house(21, 12, 4.6, 4, 3.6, roofThatch, 1.8, 3)];
  {
    spr(IA.well, -1.8, -2.2);
    sh(-1.8, -2.95, 2, 1.6, .3);
    walls.push([-2.6, -3.7, -1, -2.2]);
  }
  regHouse(VH[2], 'v2', 'Casa do Moinho', 1200);
  regHouse(VH[3], 'v3', 'Casa da Colina', 2000);
  HOUSES.push({
    k: 'pref',
    n: 'Prefeitura',
    dx: 13,
    dz: -3.6,
    pub: 1
  });
  /* loja */
  box(9, 4, .4, 0, 2, -9.8, wm(9, 4));
  walls.push([-4.5, -10, 4.5, -9.6]);
  box(.4, 4, 5.5, -4.3, 2, -7.25, wm(1, 4));
  walls.push([-4.5, -10, -4.1, -4.5]);
  rw = wm(1, 4);
  rw.transparent = true;
  box(.4, 4, 5.5, 4.3, 2, -7.25, rw).renderOrder = 2;
  walls.push([4.1, -10, 4.5, -4.5]);
  cm = wm(8.2, 1.4);
  ct = lam(rep(floorT, 4.1, .6));
  box(8.2, 1.4, 1.2, 0, .7, -6.4, [cm, cm, ct, cm, cm, cm]);
  walls.push([-4.1, -7, 4.1, -5.8]);
  rc = mk(48, 12);
  rg = G(rc);
  R(rg, 0, 0, 48, 12, '#f4c542');
  R(rg, 1, 1, 46, 10, '#7a1e24');
  R(rg, 3, 3, 42, 6, '#a3262a');
  for (let x = 5; x < 44; x += 6) R(rg, x, 5, 2, 2, '#f4c542');
  rug = new THREE.Mesh(new THREE.PlaneGeometry(3, 12 / (PPU * SIN)), new THREE.MeshLambertMaterial({
    map: tx(rc),
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, .025, -5.15);
  scene.add(rug);
  shopRoof = roofMesh(0, -7.25, 9, 6, 4, 2.2, roofWood, 1);
  sgn = (() => {
    const c = mk(96, 22),
      g = G(c),
      t = mk(96, 22),
      h = G(t);
    R(g, 0, 0, 96, 22, '#1c1410');
    R(g, 2, 2, 92, 18, '#6b4423');
    R(g, 4, 4, 88, 14, '#8b5a2f');
    h.font = 'bold 10px monospace';
    h.textAlign = 'center';
    h.textBaseline = 'middle';
    h.fillStyle = '#f4c542';
    h.fillText('FORJA DO CORVO', 48, 12);
    const im = h.getImageData(0, 0, 96, 22),
      d = im.data;
    for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
    h.putImageData(im, 0, 0);
    g.drawImage(t, 0, 0);
    return c;
  })();
  signM = new THREE.MeshBasicMaterial({
    map: tx(sgn),
    transparent: true
  });
  sign = new THREE.Mesh(new THREE.PlaneGeometry(96 / (PPU * COSY), 22 / (PPU * COS)), signM);
  sign.position.set(0, 4.5, -3.6);
  sign.renderOrder = 2;
  scene.add(sign);
  [[iconOf('sword'), -3], [iconOf('shield'), -1.6], [iconOf('armor'), -.2]].forEach(([c, x]) => {
    const m = spr(c, x, -6.4);
    m.position.y = 1.4;
  });
  keeper = (() => {
    const c = mk(32, 24),
      g = G(c),
      p = {
        body: '#7a4a28',
        belt: '#2a1a0e',
        boot: '#3a2a1a',
        skin: '#dba077',
        hair: '#8a8a8a',
        beard: '#9a9a9a',
        apron: '#d8c8a0',
        big: 1,
        hs: 'bald',
        prop: 'hammer'
      };
    person(g, 0, 0, 0, 0, p);
    person(g, 16, 0, 0, 4, p);
    const t = tx(c);
    t.repeat.set(.5, 1);
    return {
      t,
      m: spr({
        width: 16,
        height: 24
      }, 2.4, -7.6, t)
    };
  })();
  sh(2.4, -7.6, 1.1, .55);
  /* decoração */
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  prop(barrelC, -4.75, -3.35, 0, 0, 0, .4);
  prop(barrelC, -5.55, -3.75, 0, 0, 0, .4);
  prop(crateC, 6, -3.3, 0, 0, 0, .45);
  prop(crateC, 6.9, -3.6, 0, 0, 0, .45);
  {
    const m = spr(crateC, 6.45, -3.45);
    m.position.y = .8;
  }
  [-3.6, 3.6].forEach(x => {
    prop(lampC, x, -2.2, 0, 0, 0, .25);
    lpool(x, -1.95, 4.2);
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({
      map: tx(glowC),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: .35
    }));
    gm.position.set(x, 1.55, -2.1);
    gm.renderOrder = 3;
    gm.rotation.y = YAW;
    scene.add(gm);
    glows.push(gm);
  });
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot4() {
  for (let x = -27; x <= 27; x += 3.1) {
    tree(x, -12.6 + ri(3) * .3, 1);
    if (Math.abs(x + 1) > 3.5) tree(x + 1, 19.6, 1);
  }
  for (let z = -9; z < 19; z += 3.1) {
    if (z < .7 || z > 4.7) tree(-26, z, 1);
    if (z + 1 < .7 || z + 1 > 4.7) tree(26, z + 1, 1);
  }
  for (let i = 0, n = 0; i < 300 && n < 24; i++) {
    const x = (rnd() - .5) * 46,
      z = -10 + rnd() * 28;
    if (okp(x, z)) {
      tree(x, z, 1);
      n++;
    }
  }
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot5() {
  for (let i = 0, n = 0; i < 400 && n < 110; i++) {
    const x = (rnd() - .5) * 52,
      z = -11 + rnd() * 30;
    if (okp(x, z) && !walls.some(w => x > w[0] - .5 && x < w[2] + .5 && z > w[1] - .5 && z < w[3] + .5)) {
      spr(tufts[ri(4)], x, z);
      n++;
    }
  }
  /* jogador */
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot6() {
  keepers = [keeper.t];
  shops.slice(1).forEach(mkStall);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot7() {
  NP = [['Aldrin, o Velho', {
    body: '#6b4a2e',
    belt: '#3a2a1a',
    boot: '#3a2a1a',
    skin: '#e0b090',
    hair: '#cfcfcf',
    beard: '#cfcfcf',
    hs: 'bald',
    prop: 'cane'
  }, ['Ah, um jovem cavaleiro! Ferrovale já foi um forte, sabia?', 'Dizem que o Corvo Negro forjou a primeira espada aqui mesmo.', 'Cuide bem das suas botas, a estrada é longa.'], 0, () => own.lantern ? 'Uma lanterna! Ótima para as noites em Ferrovale.' : 0], ['Lyra, a Padeira', {
    body: '#b3562d',
    belt: '#3a2a1a',
    boot: '#4a3020',
    ...sk,
    hair: '#3a2418',
    apron: '#f0e0b8',
    hs: 'bun',
    dress: 1,
    hat: 'scarf',
    hatc: '#f4ecd8'
  }, ['Bom dia! Acordo antes do sol para assar o pão.', 'O Tobias vende o meu pão, mas cobra caro demais!'], 10, () => own.bread ? 'Comprou pão? Espero que seja o meu, hein!' : 0], ['Corvin, o Guarda', {
    body: '#8a96a6',
    belt: '#3a2a1a',
    boot: '#3a3a46',
    ...sk,
    hair: '#5a3418',
    helm: '#b4bfcb',
    plume: '#3a6ab0',
    cape: '#3a5a90',
    sword: 1,
    arm: 'mail',
    tab: '#3a5a90',
    prop: 'spear'
  }, ['Mantenho a paz na vila. Nada de confusão, entendeu?', 'Se ouvir lobos ao norte, me avise.'], 0, () => own.armor ? 'Essa armadura é digna da guarda!' : own.sword ? 'Bela espada. Use com sabedoria.' : 0], ['Mira', {
    body: '#3a8a5a',
    belt: '#2a3a1a',
    boot: '#4a3020',
    ...sk,
    hair: '#c8642a',
    hs: 'long',
    dress: 1
  }, ['A Mirta faz poções incríveis, mas o cheiro...', 'Achei estas moedas no mercado. Fique com elas!'], 25, () => own.hp ? 'Uma poção de vida? Sábio da sua parte.' : 0], ['Tomás, o Fazendeiro', {
    body: '#a08a3a',
    belt: '#4a2f18',
    boot: '#4a3020',
    ...sk,
    hair: '#c8a040',
    hat: 'straw',
    hatc: '#e0c070'
  }, ['As colheitas foram boas este ano.', 'Traga maçãs do Tobias e faremos uma torta!'], 0, () => own.apple ? 'Essas maçãs parecem ótimas!' : 0], ['Finn, o Bardo', {
    body: '#7a3a8a',
    belt: '#2a1a0e',
    boot: '#2a1a0e',
    ...sk,
    hair: '#2a1a0e',
    hat: 'cap',
    hatc: '#c0392b',
    prop: 'lute'
  }, ['Lá lá lá... um herói entre nós!', 'Vou compor uma canção sobre você.'], 15, 0]].map(a => mkNPC(a));
  {
    const D = i => [VH[i].cx, VH[i].cz + VH[i].d / 2 + .9],
      A = [[0, [-6, -3.5, -2, .5]], [4, [3, 9.4, 8, 10.5]], [6, [-19, 1.5, 19, 3.8], 'guard'], [5, [-3, -3.5, 4, .5]], [6, [-1, 5, 1, 16]], [0, [-4, -3.5, 4, .5], 'bard']];
    NP.forEach((n, i) => {
      const a = A[i];
      if (a) {
        n.home = D(a[0]);
        n.work = a[1];
        n.role = a[2] || '';
      }
    });
  }
  {
    const gw = wm(.2, 3.2);
    box(.18, 3.2, .18, -7.7, 1.6, -2.4, gw);
    box(.18, 3.2, .18, -5.5, 1.6, -2.4, gw);
    walls.push([-7.85, -2.55, -7.55, -2.25], [-5.65, -2.55, -5.35, -2.25]);
    const W = Math.round(2.4 * PPU * COSY),
      bm = new THREE.Mesh(new THREE.PlaneGeometry(W / (PPU * COSY), 14 / (PPU * COS)), new THREE.MeshBasicMaterial({
        map: tx(bannerC('GUILDA', W, '#3a5a8a', '#f4c542')),
        alphaTest: .5
      }));
    bm.position.set(-6.6, 2.75, -2.4);
    store.sceneRoot.add(bm);
  }
  {
    const W = Math.round(5 * PPU * COSY),
      bm = new THREE.Mesh(new THREE.PlaneGeometry(W / (PPU * COSY), 14 / (PPU * COS)), new THREE.MeshBasicMaterial({
        map: tx(bannerC('PREFEITURA', W, '#7a1e24', '#f4c542')),
        alphaTest: .5
      }));
    bm.position.set(13, 3.05, -4.42);
    store.sceneRoot.add(bm);
  }
  {
    const n = mkNPC(['Brannoc, o Recrutador', RPAL, ['Procurando aliados?'], 0, 0], [-7.2, -1.9, -6, -1.1], [-6.6, -1.5]);
    n.shop = {
      name: 'GUILDA DOS MERCENÁRIOS',
      who: 'o Recrutador',
      merc: 1,
      buyM: 1,
      sellM: .5,
      hi: 'Espadas de aluguel! Até três por vez, e o salário sai a cada dia de jogo.',
      items: []
    };
    NP.push(n);
  }
}

/** Animações fixas da vila: telhado da forja transparente, ferreiro, brilho dos lampiões. */
export function updateVillage(dt) {
  const tg = Math.abs(store.playerX) < 8 && store.playerZ < 1.8 && store.playerZ > -12 ? .18 : 1;
  store.shopRoofOpacity += (tg - store.shopRoofOpacity) * (1 - Math.exp(-dt * 6));
  shopRoof.opacity = signM.opacity = rw.opacity = shopRoof.g2.opacity = store.shopRoofOpacity;
  shopRoof.depthWrite = rw.depthWrite = shopRoof.g2.depthWrite = store.shopRoofOpacity > .98;
  keepers.forEach(x => x.offset.x = (gameLoop.simTimeMs / 700 | 0) % 2 * .5);
  glows.forEach((g, i) => g.material.opacity = .18 + .4 * (1 - store.daylight) + .08 * Math.sin(gameLoop.simTimeMs / 140 + i * 2) + .04 * Math.sin(gameLoop.simTimeMs / 57 + i));
}
