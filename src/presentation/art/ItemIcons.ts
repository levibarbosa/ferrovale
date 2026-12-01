// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { art } from './PixelCanvas';
import { INV } from '../../simulation/inventory/ItemCatalog';

export const P = {
  k: '#1c1410',
  w: '#e6ecf2',
  g: '#9aa6b4',
  y: '#f4c542',
  b: '#6b4423',
  r: '#b3262d'
};
export let swordC;
export let shieldC;
export let armorC;
export let potR;
export let potB;
export let herbC;
export let breadC;
export let appleC;
export let lampI;
export let amuC;
export let bombC;
export let scrollC;
export let gooC;
export let fangC;
export let gemC;
const PR = ["..kbbk..", "..kwwk..", ".kwrrrk.", "kwrrrrrk", "krrrrrrk", "krrrrrrk", ".kkrrkk.", "..kkkk.."];
export let hp2C;
export let tnC;
export let wingC;
export let boneC;
export let oreC;
export let silkC;
export let peltC;
export let tomeC;
export let ectoC;
export let ringC;
export let bootC;
export let heartC;
export let runeBC;
export let featherC;
export let crownC;
export let beltC;
export let hglC;
export let brochC;
export let hsC;

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  swordC = art(["...kk...", "..kwgk..", "..kwgk..", "..kwgk..", "..kwgk..", "..kwgk..", "..kwgk..", ".kkwgkk.", ".kyyyyk.", "..kbbk..", "..kbbk..", "..kyyk..", "...kk..."], P);
  shieldC = art(["kkkkkkkkkk", "kyyyyyyyyk", "kyrrwwrryk", "kyrrwwrryk", "kywwwwwwyk", "kyrrwwrryk", ".kyrwwryk.", ".kyrwwryk.", "..kyrryk..", "...kyyk...", "....kk...."], P);
  armorC = art(["..kk....kk..", ".kwwk..kwwk.", ".kwgkkkkgwk.", ".kwggggggwk.", ".kwggyyggwk.", ".kwgyyyygwk.", ".kwggyyggwk.", ".kwggggggwk.", ".kbbbbbbbbk.", "..kwggggwk..", "...kkkkkk..."], P);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  /* itens novos */
  potR = art(["..kbbk..", "..kwwk..", ".kwrrrk.", "kwrrrrrk", "krrrrrrk", "krrrrrrk", ".kkrrkk.", "..kkkk.."], P);
  potB = art(["..kbbk..", "..kwwk..", ".kwrrrk.", "kwrrrrrk", "krrrrrrk", "krrrrrrk", ".kkrrkk.", "..kkkk.."], {
    ...P,
    r: '#3a6ad0',
    w: '#bcd4ff'
  });
  herbC = art(["..n..n..", ".nnn.nn.", ".nnnnnn.", "..nnnn..", "...bb...", "...yy...", "...bb..."], {
    ...P,
    n: '#4a9a3a'
  });
  breadC = art(["..kkkkkk..", ".kooooook.", "kooppooook", "kooooppook", ".kooooook.", "..kkkkkk.."], {
    ...P,
    o: '#c8863a',
    p: '#e8c890'
  });
  appleC = art(["...kn...", ".kkrrkk.", "krrrrrrk", "krwrrrrk", "krrrrrrk", "krrrrrrk", ".krrrrk.", "..kkkk.."], {
    ...P,
    n: '#4a9a3a'
  });
  lampI = art(["...kk...", "..kkkk..", ".kyyyyk.", ".kyLLyk.", ".kyLLyk.", ".kyyyyk.", "..kkkk..", "..kbbk.."], {
    ...P,
    L: '#fff2b0'
  });
  amuC = art([".k....k.", "..k..k..", "...kk...", "..kyyk..", ".kyuuyk.", ".kyuuyk.", "..kyyk..", "...kk..."], {
    ...P,
    u: '#5a8aff'
  });
  bombC = art(["....y...", "...yk...", "..kkkk..", ".kkwkkk.", "kkwkkkkk", "kkkkkkkk", ".kkkkkk.", "..kkkk.."], {
    ...P,
    k: '#4a4a5a'
  });
  scrollC = art(["..kkkkkkk.", "kppppppppk", ".kpkkkkpk.", ".kppppppk.", ".kpkkkkpk.", ".kppppppk.", "kppppppppk", "..kkkkkkk."], {
    ...P,
    p: '#e8d5a8'
  });
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot3() {
  gooC = art(["..kkkk..", ".kgggnk.", "kgggggnk", "kgwgggnk", "kgggggnk", ".kkkkkk."], {
    ...P,
    g: '#5fc95a',
    n: '#2d7a3a'
  });
  fangC = art(["..kk..", "kwwwk.", "kwwwk.", ".kwwk.", ".kwwk.", "..kwk.", "..kk.."], P);
  gemC = art(["...kk...", "..kRRk..", ".kRwRRk.", "kRRRRRRk", ".kRRRRk.", "..kRRk..", "...kk..."], {
    ...P,
    R: '#e0407a'
  });
  hp2C = art(PR, {
    ...P,
    r: '#e0409a'
  });
  tnC = art(PR, {
    ...P,
    r: '#e08a20'
  });
  wingC = art(["kk....kk", "kpkkkkpk", ".kppppk.", "..kppk..", "...kk..."], {
    ...P,
    p: '#7a5a9a'
  });
  boneC = art(["kk....kk", "kwk..kwk", ".kwkkwk.", "..kwwk..", ".kwkkwk.", "kwk..kwk", "kk....kk"], P);
  oreC = art(["..kkk...", ".kgggk..", "kgwggnk.", "kggggnk.", ".kknnk.."], {
    ...P,
    n: '#5a6470'
  });
  silkC = art(["..kkkk..", ".kwwwwk.", "kwgwwgwk", "kwwggwwk", "kwgwwgwk", ".kwwwwk.", "..kkkk.."], {
    ...P,
    w: '#eef2f6',
    g: '#b8c2cc'
  });
  peltC = art([".kk..kk.", "kBBkkBBk", "kBLBBBBk", "kBBBBLBk", ".kBBBBk.", "..kBBk..", "...kk..."], {
    ...P,
    B: '#7a7a86',
    L: '#a8a8b4'
  });
  tomeC = art(["kkkkkkkk", "kPPPPPPk", "kPyPPyPk", "kPPrrPPk", "kPPrrPPk", "kPyPPyPk", "kPPPPPPk", "kkkkkkkk"], {
    ...P,
    P: '#3a2050'
  });
  ectoC = art(["...kk...", "..kEEk..", ".kEwEEk.", "kEEEEEEk", "kEEwEEEk", ".kEEEEk.", "..kkkk.."], {
    ...P,
    E: '#9ae0ff'
  });
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot4() {
  ringC = art(["...RR...", "..RwRR..", "..kRRk..", ".yk..ky.", "y......y", "y......y", ".y....y.", "..yyyy.."], {
    ...P,
    R: '#d0203a'
  });
  bootC = art(["..kkk...", "..kbbk..", "..kbbk.W", "..kbbkWW", ".kkbbkkW", ".kbbbbbk", "kwbbbbbk", "kkkkkkkk"], {
    ...P,
    W: '#eef2f6'
  });
  heartC = art([".kk..kk.", "kHHkkHHk", "kHwHHHHk", "kHHHHHHk", ".kHHHHk.", "..kHHk..", "...kk..."], {
    ...P,
    H: '#40d8ff'
  });
  runeBC = art(["...kk...", "..kwgk..", "..kwgk..", "..kwgk..", "..kwgk..", "..kwgk..", "..kwgk..", ".kkwgkk.", ".kyyyyk.", "..kbbk..", "..kbbk..", "..kyyk..", "...kk..."], {
    ...P,
    w: '#e4c8ff',
    g: '#8a40e0'
  });
  featherC = art(["......kF", "....kFFk", "...kFOk.", "..kFOk..", ".kFOk...", ".kOk....", "kOk.....", "kk......"], {
    ...P,
    F: '#ff7020',
    O: '#ffd040'
  });
  crownC = art(["y...y...y", "yy.yyy.yy", "yyyyyyyyy", "yRyyGyyRy", "yyyyyyyyy", "kkkkkkkkk"], {
    ...P,
    R: '#d0203a',
    G: '#40c060'
  });
  beltC = art(["kkkkkkkkkk", "kbbbbbbbbk", "kbyyybbbbk", "kbykybbbbk", "kbyyybbbbk", "kbbbbbbbbk", "kkkkkkkkkk"], P);
  hglC = art(["kkkkkkk", "kbbbbbk", ".kyyyk.", "..kyk..", "...k...", "..kwk..", ".kwywk.", "kbbbbbk", "kkkkkkk"], {
    ...P,
    w: '#9ad0ff'
  });
  brochC = art(["..kkkk..", ".kyyyyk.", "kyRRRRyk", "kyRwRRyk", "kyRRRRyk", ".kyyyyk.", "..kRRk..", "...kk..."], {
    ...P,
    R: '#a0102a'
  });
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot5() {
  INV.forEach(i => i.u = i.c.toDataURL());
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot6() {
  hsC = art(["..kkkk..", ".kBBBBk.", "kBwBBBBk", "kBBkkBBk", "kBkyykBk", "kBBkkBBk", ".kBBBBk.", "..kkkk.."], {
    ...P,
    B: '#3a6ab0'
  });
}
