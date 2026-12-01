// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { batT, ghT, golT, mimT, slT, spT2, wolfT } from '../../presentation/art/MonsterSprites';
import { tint, tx } from '../../presentation/art/PixelCanvas';

const GP = {
  body: '#7a5a2a',
  belt: '#3a2a1a',
  boot: '#3a2a1a',
  skin: '#6ab04a',
  hair: '#3a5a20',
  sword: 1,
  hs: 'spiky'
};
const SK = {
  body: '#cfcbbf',
  belt: '#5a5a5a',
  boot: '#b0ac9f',
  skin: '#ece8dc',
  hair: '#ece8dc',
  shield: 1,
  hs: 'bald'
};
const BR = {
  body: '#8a3a2a',
  belt: '#2a1a0e',
  boot: '#2a1a0e',
  skin: '#9a6a3a',
  hair: '#2a1a0e',
  beard: '#2a1a0e',
  sword: 1,
  shield: 1,
  big: 1,
  hs: 'bald'
};
const CU = {
  body: '#3a2050',
  belt: '#c8a040',
  boot: '#1c1410',
  skin: '#c8a890',
  hair: '#2a1838',
  apron: '#5a3070',
  hat: 'hood',
  hatc: '#3a2050'
};
const NC = {
  body: '#1e1e2a',
  belt: '#8a1020',
  boot: '#1c1410',
  skin: '#d8d4c4',
  hair: '#4a1a5a',
  apron: '#2a1a3a',
  cape: '#4a1a5a',
  hat: 'hood',
  hatc: '#2a1a3a',
  dress: 1
};
export let MT;
export const NMT = ['Slime', 'Goblin', 'Morcego', 'Esqueleto', 'Bruto', '', '', '', 'Aranha', 'Lobo', 'Cultista', 'Fantasma', 'Golem', 'Mímico'];
export const POOL = {
  gruta: [[0, 1, 4], [2, 1, 3], [8, 1, 3], [11, 2, 1], [4, 3, 1]],
  cripta: [[3, 1, 4], [11, 1, 3], [2, 1, 2], [10, 2, 2], [8, 3, 1]],
  mina: [[1, 1, 4], [0, 1, 2], [2, 1, 1], [12, 2, 2], [4, 2, 2]]
};
export const RPOOL = [[[9, 1, 3], [0, 1, 3], [1, 2, 1]], [[9, 1, 4], [8, 1, 2], [1, 1, 2]], [[8, 1, 3], [9, 1, 3], [11, 1, 2], [10, 2, 2]], [[12, 1, 2], [1, 1, 3], [4, 2, 2], [2, 1, 2]]];
export const BOSS = {
  gruta: [5, 14],
  cripta: [7, 16],
  mina: [6, 15]
};
export const HAB = {
  0: 'Grutas, Minas, Campos',
  1: 'Minas, Campos, Pedregal',
  2: 'Grutas, Criptas, Pedregal',
  3: 'Criptas',
  4: 'Minas, Pedregal',
  5: 'Chefe das Grutas',
  6: 'Chefe das Minas',
  7: 'Chefe das Criptas',
  8: 'Grutas, Florestas, Bosque Sombrio',
  9: 'Florestas, Campos, Bosque Sombrio',
  10: 'Criptas, Bosque Sombrio',
  11: 'Criptas, Grutas, qualquer lugar à noite',
  12: 'Minas, Pedregal',
  13: 'Disfarçado de baú nas masmorras',
  14: 'Chefe das Grutas (Nv 2+)',
  15: 'Chefe das Minas (Nv 2+)',
  16: 'Chefe das Criptas (Nv 2+)',
  17: 'Emboscadas na estrada'
};

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  MT = [{
    hp: 4,
    sp: 1.3,
    dmg: 1,
    gd: [2, 6],
    lt: 'goo',
    lc: .5,
    w: 12,
    h: 10,
    cv: slT
  }, {
    hp: 7,
    sp: 2.2,
    dmg: 2,
    gd: [6, 14],
    lt: 'fang',
    lc: .45,
    w: 16,
    h: 24,
    pal: GP
  }, {
    hp: 3,
    sp: 3,
    dmg: 1,
    gd: [3, 8],
    lt: 'wing',
    lc: .5,
    w: 12,
    h: 8,
    cv: batT,
    fly: 1,
    r: 8
  }, {
    hp: 10,
    sp: 1.7,
    dmg: 3,
    gd: [10, 20],
    lt: 'bone',
    lc: .5,
    w: 16,
    h: 24,
    pal: SK
  }, {
    hp: 18,
    sp: 1.5,
    dmg: 4,
    gd: [25, 45],
    lt: 'ore',
    lc: .6,
    w: 16,
    h: 24,
    pal: BR,
    sc: 1.35
  }, {
    name: 'REI SLIME',
    boss: 1,
    mn: 0,
    hp: 45,
    sp: 1.1,
    dmg: 3,
    gd: [60, 90],
    lt: 'goo',
    lc: 1,
    w: 12,
    h: 10,
    cv: slT,
    sc: 3.2,
    rng: 1.6,
    xp: 90
  }, {
    name: 'CHEFE GOBLIN',
    boss: 1,
    mn: 1,
    hp: 70,
    sp: 2.1,
    dmg: 4,
    gd: [90, 130],
    lt: 'fang',
    lc: 1,
    w: 16,
    h: 24,
    pal: GP,
    sc: 1.8,
    rng: 1.5,
    xp: 130
  }, {
    name: 'LORDE ESQUELETO',
    boss: 1,
    mn: 3,
    hp: 100,
    sp: 1.8,
    dmg: 5,
    gd: [120, 180],
    lt: 'bone',
    lc: 1,
    w: 16,
    h: 24,
    pal: SK,
    sc: 1.7,
    rng: 1.5,
    xp: 180
  }, {
    hp: 5,
    sp: 2.6,
    dmg: 1,
    gd: [4, 9],
    lt: 'silk',
    lc: .5,
    w: 14,
    h: 8,
    cv: spT2,
    fps: 8,
    poi: 1
  }, {
    hp: 8,
    sp: 3.2,
    dmg: 2,
    gd: [5, 12],
    lt: 'pelt',
    lc: .55,
    w: 18,
    h: 12,
    cv: wolfT,
    fps: 7,
    flip: 1,
    r: 9
  }, {
    hp: 7,
    sp: 1.8,
    dmg: 2,
    gd: [10, 18],
    lt: 'tome',
    lc: .35,
    w: 16,
    h: 24,
    pal: CU,
    shoot: 1,
    rng: 5,
    keep: 3,
    rate: 2.2,
    ps: 5.5,
    r: 8
  }, {
    hp: 6,
    sp: 1.9,
    dmg: 2,
    gd: [8, 15],
    lt: 'ecto',
    lc: .5,
    w: 12,
    h: 14,
    cv: ghT,
    fly: 1,
    al: .72,
    r: 8
  }, {
    hp: 26,
    sp: 1,
    dmg: 5,
    gd: [25, 40],
    lt: 'ore',
    lc: .7,
    w: 16,
    h: 18,
    cv: golT,
    fps: 2,
    sc: 1.3,
    heavy: 1,
    acd: 1.6
  }, {
    hp: 16,
    sp: 2.4,
    dmg: 3,
    gd: [30, 60],
    lt: 'gem',
    lc: .4,
    w: 12,
    h: 10,
    cv: mimT,
    fps: 6,
    rare: .3
  }, {
    name: 'RAINHA ARANHA',
    boss: 1,
    mn: 8,
    hp: 80,
    sp: 2,
    dmg: 4,
    gd: [110, 160],
    lt: 'silk',
    lc: 1,
    w: 14,
    h: 8,
    cv: spT2,
    fps: 8,
    sc: 3,
    rng: 1.6,
    xp: 150,
    poi: 1
  }, {
    name: 'GOLEM ANCIÃO',
    boss: 1,
    mn: 12,
    hp: 140,
    sp: .9,
    dmg: 6,
    gd: [150, 220],
    lt: 'ore',
    lc: 1,
    w: 16,
    h: 18,
    cv: golT,
    fps: 2,
    sc: 2.4,
    rng: 1.7,
    xp: 210,
    heavy: 1
  }, {
    name: 'NECROMANTE',
    boss: 1,
    mn: 3,
    hp: 95,
    sp: 1.4,
    dmg: 4,
    gd: [140, 200],
    lt: 'tome',
    lc: 1,
    w: 16,
    h: 24,
    pal: NC,
    sc: 1.6,
    shoot: 1,
    rng: 6,
    keep: 3.5,
    rate: 1.8,
    ps: 5,
    vol: 3,
    r: 12,
    xp: 200
  }, {
    name: 'CAVALEIRO NEGRO',
    knight: 1,
    hp: 30,
    sp: 2.6,
    dmg: 3,
    gd: [0, 0],
    lt: 'gem',
    lc: .7,
    w: 16,
    h: 24,
    pal: {
      body: '#2a2438',
      belt: '#8a1020',
      boot: '#1c1410',
      skin: '#3a3448',
      hair: '#1c1410',
      helm: '#3a3448',
      plume: '#a040ff',
      cape: '#4a1a5a',
      sword: 1,
      shield: 1,
      arm: 'plate'
    },
    sc: 1.25,
    r: 14,
    acd: 1
  }];
  {
    const _s = store.rngSeed,
      tt = (t, c, a) => tx(tint(t.image, c, a));
    MT.push({
      hp: 10,
      sp: 3.2,
      dmg: 2,
      gd: [7, 14],
      lt: 'pelt',
      lc: .55,
      w: 18,
      h: 12,
      cv: tt(wolfT, '#eef4ff', .6),
      fps: 7,
      flip: 1,
      r: 9
    }, {
      hp: 8,
      sp: 1.2,
      dmg: 2,
      gd: [5, 10],
      lt: 'goo',
      lc: .5,
      w: 12,
      h: 10,
      cv: tt(slT, '#8ad8ff', .55)
    }, {
      hp: 7,
      sp: 2.4,
      dmg: 2,
      gd: [6, 12],
      lt: 'silk',
      lc: .5,
      w: 14,
      h: 8,
      cv: tt(spT2, '#d0902a', .55),
      fps: 8,
      poi: 1
    }, {
      hp: 13,
      sp: 1.4,
      dmg: 3,
      gd: [12, 22],
      lt: 'bone',
      lc: .5,
      w: 16,
      h: 24,
      pal: {
        body: '#d8ccb0',
        belt: '#a89878',
        boot: '#a89878',
        skin: '#d8ccb0',
        hair: '#c8bca0',
        hs: 'bald'
      }
    }, {
      hp: 6,
      sp: 1.5,
      dmg: 1,
      gd: [4, 9],
      lt: 'goo',
      lc: .6,
      w: 12,
      h: 10,
      cv: tt(slT, '#6a8a2a', .6),
      poi: 1
    }, {
      hp: 30,
      sp: 1,
      dmg: 6,
      gd: [30, 50],
      lt: 'ore',
      lc: .7,
      w: 16,
      h: 18,
      cv: tt(golT, '#ff5a1a', .45),
      fps: 2,
      sc: 1.3,
      heavy: 1,
      acd: 1.6
    }, {
      hp: 6,
      sp: 3,
      dmg: 2,
      gd: [6, 14],
      lt: 'fang',
      lc: .45,
      w: 16,
      h: 24,
      pal: {
        body: '#5a1414',
        belt: '#1c0a0a',
        boot: '#1c0a0a',
        skin: '#d04030',
        hair: '#1c1410',
        sword: 1,
        hs: 'spiky'
      },
      sc: .85
    }, {
      hp: 8,
      sp: 3.4,
      dmg: 2,
      gd: [5, 12],
      lt: 'pelt',
      lc: .55,
      w: 18,
      h: 12,
      cv: tt(wolfT, '#c8a050', .55),
      fps: 7,
      flip: 1,
      r: 9
    }, {
      hp: 6,
      sp: 1.9,
      dmg: 2,
      gd: [8, 15],
      lt: 'herb',
      lc: .5,
      w: 12,
      h: 14,
      cv: tt(ghT, '#ffb0d8', .5),
      fly: 1,
      al: .8,
      r: 8
    });
    NMT.push('', '', '', '', 'Lobo das Neves', 'Slime de Gelo', 'Escorpião', 'Múmia', 'Gosma Tóxica', 'Golem de Magma', 'Diabrete', 'Hiena', 'Espírito da Flor');
    RPOOL.push([[18, 1, 4], [19, 1, 3], [9, 1, 1], [12, 3, 1]], [[20, 1, 4], [21, 1, 3], [4, 2, 1], [2, 1, 1]], [[22, 1, 4], [8, 1, 2], [11, 1, 2], [10, 2, 1]], [[24, 1, 4], [23, 1, 3], [2, 1, 1], [12, 2, 1]], [[26, 1, 3], [0, 1, 3], [9, 1, 1]], [[25, 1, 4], [1, 1, 2], [4, 2, 1]]);
    store.rngSeed = _s;
  }
}
