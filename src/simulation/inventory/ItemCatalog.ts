// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { HBOK } from '../../data/items/consumables.data';
import { MN } from '../../data/items/materials.data';
import { EQB } from '../../data/items/weapons.data';
import { P, amuC, appleC, armorC, beltC, bombC, boneC, bootC, breadC, brochC, crownC, ectoC, fangC, featherC, gemC, gooC, heartC, herbC, hglC, hp2C, hsC, lampI, oreC, peltC, potB, potR, ringC, runeBC, scrollC, shieldC, silkC, swordC, tnC, tomeC, wingC } from '../../presentation/art/ItemIcons';
import { art, tint } from '../../presentation/art/PixelCanvas';
import { baseTxt } from '../combat/DamageCalculator';

export let shops;
let staffC;
let axeC;
let daggerC;
let thornC;
let barC;
let antC;
let skrC;
let smkC;
export let ALL;
export let LOOT;
export let RARE;
export let GEAR2;
export let INV;

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  /* lojas */
  shops = [{
    name: 'FORJA DO CORVO NEGRO',
    who: 'o Ferreiro',
    buyM: 1,
    sellM: .5,
    cx: 0,
    fz: -5.8,
    hw: 4.1,
    hi: 'Bem-vindo, cavaleiro! Aço forjado no fogo do Corvo Negro.',
    items: [{
      id: 'sword',
      n: 'Espada de Ferro',
      d: 'Lâmina afiada',
      p: 120,
      c: swordC,
      g: 1
    }, {
      id: 'shield',
      n: 'Escudo do Corvo',
      d: 'Madeira e aço',
      p: 90,
      c: shieldC,
      g: 1
    }, {
      id: 'armor',
      n: 'Armadura de Placas',
      d: 'Aço polido',
      p: 220,
      c: armorC,
      g: 1
    }]
  }, {
    name: 'POÇÕES DA MIRTA',
    tag: 'POÇÕES',
    who: 'a Alquimista',
    buyM: 1.2,
    sellM: .4,
    cx: -6,
    cz: 8,
    hw: 1.8,
    hi: 'Poções fresquinhas! Cuidado com a azul, ela borbulha.',
    pal: {
      body: '#6a3f8a',
      belt: '#2a1a0e',
      boot: '#3a2a1a',
      skin: '#e8b58a',
      hair: '#8a3a2a',
      apron: '#c9a8e0',
      hs: 'long',
      dress: 1,
      hat: 'hood',
      hatc: '#4a2a6a'
    },
    cols: ['#7a3fa0', '#e8d0f0'],
    items: [{
      id: 'hp',
      n: 'Poção de Vida',
      d: 'Restaura 30% da vida',
      p: 25,
      c: potR,
      s: 1
    }, {
      id: 'speed',
      n: 'Elixir de Vigor',
      d: 'Tecla Q · corrida por 8s',
      p: 40,
      c: potB,
      s: 1
    }, {
      id: 'herb',
      n: 'Ervas Curativas',
      d: 'Cura veneno · 10% da vida',
      p: 8,
      c: herbC,
      s: 1
    }, {
      id: 'amulet',
      n: 'Amuleto do Corvo',
      d: 'Pedra azul · +12% velocidade',
      p: 150,
      c: amuC
    }, {
      id: 'bomb',
      n: 'Bomba Alquímica',
      d: 'Explode em área · dano 8 + 150% do seu dano',
      p: 35,
      c: bombC,
      s: 1
    }]
  }, {
    name: 'MERCEARIA DO TOBIAS',
    tag: 'MERCEARIA',
    who: 'o Tobias',
    buyM: .85,
    sellM: .6,
    cx: 6,
    cz: 8,
    hw: 1.8,
    hi: 'Pão quentinho e frutas da estação! O que vai ser?',
    pal: {
      body: '#5a7a3a',
      belt: '#3a2a1a',
      boot: '#3a2a1a',
      skin: '#dba077',
      hair: '#5a3418',
      apron: '#f0e0b8',
      beard: '#5a3418',
      hs: 'short'
    },
    cols: ['#b3262d', '#f0e0b8'],
    items: [{
      id: 'bread',
      n: 'Pão Fresco',
      d: 'Restaura 15% da vida',
      p: 5,
      c: breadC,
      s: 1
    }, {
      id: 'apple',
      n: 'Maçã Vermelha',
      d: 'Restaura 10% da vida',
      p: 3,
      c: appleC,
      s: 1
    }, {
      id: 'lantern',
      n: 'Lanterna',
      d: 'Clique no ícone: liga/desliga',
      p: 45,
      c: lampI
    }, {
      id: 'scroll',
      n: 'Pergaminho de Retorno',
      d: 'Leva você à sua casa (ou à praça)',
      p: 60,
      c: scrollC,
      s: 1
    }]
  }];
  staffC = art(["....kkk.", "...kEwEk", "...kEEEk", "....kkk.", "....kb..", "...kbk..", "...kbk..", "..kbk...", "..kbk...", ".kbk....", ".kbk....", "kbk.....", "kk......"], {
    ...P,
    E: '#5ab8ff'
  });
  axeC = art(["..kkk...", ".kgwgk..", "kgwwggk.", "kgwggbk.", "kggggbk.", ".kkk.bk.", ".....bk.", ".....bk.", ".....bk.", ".....bk.", ".....yk.", ".....kk."], P);
  daggerC = art(["....k", "...kw", "..kwg", ".kwgk", "kygk.", "kyk..", "bk...", "kk..."], P);
  thornC = art(["k.kkkkkk.k", "kkGGGGGGkk", "kGGwGGwGGk", "kGwGGGGwGk", "kGGGyyGGGk", "kGwGGGGwGk", ".kGGwwGGk.", ".kGGGGGGk.", "..kGGGGk..", "...kGGk...", "....kk...."], {
    ...P,
    G: '#3f7a3a'
  });
  barC = art(["..kkk...", "...k....", "..kwk...", ".kCCCk..", "kCCwCCk.", "kCwCCCk.", "kCCCCCk.", ".kkkkk.."], {
    ...P,
    C: '#5ad8ff'
  });
  antC = art(["..kkk...", "...k....", "..kwk...", ".kGGGk..", "kGGwGGk.", "kGwGGGk.", "kGGGGGk.", ".kkkkk.."], {
    ...P,
    G: '#9af05a'
  });
  skrC = art([".kkkkkk.", "kwwwwwwk", "kwkwkwwk", "kwwwwwwk", "kwkkwwwk", "kwwwwwwk", ".kkkkkk."], {
    ...P,
    w: '#e8e0c8'
  });
  smkC = art(["...ww...", "..w.w...", "...kk...", ".kGGGk..", "kGwGGGk.", "kGGGGGk.", "kGGGGGk.", ".kkkkk.."], {
    ...P,
    G: '#8a8a94',
    w: '#c8c8d0'
  });
  shops[0].items.push({
    id: 'staff',
    n: 'Cajado de Centelha',
    d: 'Arma à distância · dispara um projétil mágico de longo alcance',
    p: 380,
    c: staffC,
    g: 1,
    q: 1
  }, {
    id: 'axe',
    n: 'Machado do Carrasco',
    d: 'Arma pesada · dano alto, golpe lento · 20% de chance de atordoar (1s) monstros comuns',
    p: 520,
    c: axeC,
    g: 1,
    q: 1
  }, {
    id: 'dagger',
    n: 'Adaga Sombria',
    d: 'Arma leve · 15% de chance de sangramento (3s, 25% do seu dano a cada 0.5s)',
    p: 300,
    c: daggerC,
    g: 1,
    q: 1
  }, {
    id: 'thorns',
    n: 'Escudo de Espinhos',
    d: 'Devolve ao atacante 25% do dano de cada golpe corpo a corpo que você recebe',
    p: 480,
    c: thornC,
    g: 1,
    q: 1
  });
  shops[1].items.push({
    id: 'barrier',
    n: 'Elixir de Barreira',
    d: 'Escudo azul de 30% da vida máxima por 15s',
    p: 70,
    c: barC,
    s: 1
  }, {
    id: 'antid',
    n: 'Antídoto Concentrado',
    d: 'Cura o veneno e dá imunidade a veneno por 45s',
    p: 30,
    c: antC,
    s: 1
  }, {
    id: 'skscroll',
    n: 'Pergaminho do Esqueleto',
    d: 'Invoca um esqueleto aliado por 30s que atrai e ataca inimigos',
    p: 55,
    c: skrC,
    s: 1
  }, {
    id: 'smoke',
    n: 'Bomba de Fumaça',
    d: 'Cega inimigos próximos por 4s: eles erram os ataques',
    p: 45,
    c: smkC,
    s: 1
  });
  ALL = shops.flatMap(s => s.items);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  LOOT = [{
    id: 'gem',
    n: 'Gema Rubra',
    d: 'Rara · usada na forja final',
    p: 60,
    c: gemC,
    s: 1
  }, {
    id: 'hp2',
    n: 'Poção Maior',
    d: 'Restaura 60% da vida',
    p: 40,
    c: hp2C,
    s: 1
  }, {
    id: 'tonic',
    n: 'Tônico de Fúria',
    d: '+50% de dano por 30s',
    p: 45,
    c: tnC,
    s: 1
  }, {
    id: 'wing',
    n: 'Asa de Morcego',
    d: 'Drop de morcego',
    p: 10,
    c: wingC,
    s: 1
  }, {
    id: 'bone',
    n: 'Osso Antigo',
    d: 'Drop de esqueleto',
    p: 14,
    c: boneC,
    s: 1
  }, {
    id: 'ore',
    n: 'Minério Bruto',
    d: 'Drop de bruto',
    p: 35,
    c: oreC,
    s: 1
  }, {
    id: 'goo',
    n: 'Gosma Viscosa',
    d: 'Drop de slime',
    p: 8,
    c: gooC,
    s: 1
  }, {
    id: 'fang',
    n: 'Presa de Goblin',
    d: 'Drop de goblin',
    p: 16,
    c: fangC,
    s: 1
  }, {
    id: 'silk',
    n: 'Seda de Aranha',
    d: 'Drop de aranha',
    p: 12,
    c: silkC,
    s: 1
  }, {
    id: 'pelt',
    n: 'Pele de Lobo',
    d: 'Drop de lobo',
    p: 18,
    c: peltC,
    s: 1
  }, {
    id: 'tome',
    n: 'Tomo Profano',
    d: 'Drop de cultista',
    p: 30,
    c: tomeC,
    s: 1
  }, {
    id: 'ecto',
    n: 'Ectoplasma',
    d: 'Drop de fantasma',
    p: 20,
    c: ectoC,
    s: 1
  }, {
    id: 'stE',
    n: 'Pedra de Ascensão',
    d: 'Épica · evolui equipamentos (Ev 1 a 3)',
    p: 250,
    c: art(["..kkkk..", ".kPPwPk.", "kPPwPPPk", "kPPPPPPk", "kPPPPPPk", ".kPPPPk.", "..kkkk.."], {
      ...P,
      P: '#a050e0',
      w: '#f0d8ff'
    }),
    s: 1,
    r: 2
  }, {
    id: 'stL',
    n: 'Pedra Astral',
    d: 'Lendária · evolução máxima (Ev 4 e 5)',
    p: 900,
    c: art(["...kk...", "..kPPk..", ".kPwPPk.", "kPwPPPPk", ".kPPPPk.", "..kPPk..", "...kk..."], {
      ...P,
      P: '#f0b020',
      w: '#fff6c0'
    }),
    s: 1,
    r: 3
  }];
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  RARE = [{
    id: 'belt',
    n: 'Cinto do Colecionador',
    d: 'Raro · +2 espaços na barra e atrai itens caídos de longe',
    p: 520,
    c: beltC,
    r: 1
  }, {
    id: 'hglass',
    n: 'Ampulheta Arcana',
    d: 'Épico · recarga da Pedra do Lar cai de 90s para 45s e mercenários caídos voltam em 20s (em vez de 25s)',
    p: 980,
    c: hglC,
    r: 2
  }, {
    id: 'brooch',
    n: 'Broche do Vampiro Ancião',
    d: 'Lendário · cada acerto crítico restaura 5% da vida máxima',
    p: 1600,
    c: brochC,
    r: 3
  }, {
    id: 'vamp',
    n: 'Anel Vampírico',
    d: 'Raro · cada abate cura 3% da vida máxima (mínimo 2)',
    p: 420,
    c: ringC,
    r: 1
  }, {
    id: 'boots',
    n: 'Botas Aladas',
    d: 'Raro · +15% de velocidade',
    p: 460,
    c: bootC,
    r: 1
  }, {
    id: 'heart',
    n: 'Coração de Golem',
    d: 'Épico · +10% de vida máxima (mínimo +10)',
    p: 900,
    c: heartC,
    r: 2
  }, {
    id: 'rune',
    n: 'Lâmina Rúnica',
    d: 'Épico · +3 de dano e chance de crítico de 5% para 20%',
    p: 1050,
    c: runeBC,
    r: 2
  }, {
    id: 'phoenix',
    n: 'Pena de Fênix',
    d: 'Lendário · revive uma vez ao cair',
    p: 1400,
    c: featherC,
    r: 3,
    s: 1
  }, {
    id: 'crown',
    n: 'Coroa do Rei Caído',
    d: 'Lendário · +25% de ouro e XP',
    p: 2000,
    c: crownC,
    r: 3
  }];
  GEAR2 = [{
    id: 'blade',
    n: 'Montante de Aço',
    d: 'Arma pesada',
    p: 650,
    c: tint(swordC, '#6ab8ff', .4),
    q: 1
  }, {
    id: 'tower',
    n: 'Escudo Torre',
    d: 'Escudo pesado',
    p: 600,
    c: tint(shieldC, '#3a5aa0', .5),
    q: 1
  }, {
    id: 'mail',
    n: 'Cota de Mithril',
    d: 'Malha leve e resistente',
    p: 900,
    c: tint(armorC, '#9ae0ff', .4),
    q: 1
  }];
  INV = ALL.concat(LOOT, RARE, GEAR2);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot4() {
  INV.forEach(i => {
    if (EQB[i.id] && !i.bt) {
      i.bt = 1;
      i.d += ' · ' + baseTxt(i.id);
    }
  });
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot5() {
  INV.push({
    id: 'hstone',
    n: 'Pedra do Lar',
    d: 'Leva você à sua base · recarga 90s',
    p: 0,
    c: hsC,
    u: hsC.toDataURL()
  });
  HBOK.push('hstone');
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot6() {
  /* mercenários */
  MN.stE = 'Ascensão';
  MN.stL = 'Astral';
}
