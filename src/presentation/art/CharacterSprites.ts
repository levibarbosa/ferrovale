// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { MCL } from '../../data/world/mercenaries.data';
import { RPAL } from '../../data/world/npcs.data';
import { G, mk, tx } from './PixelCanvas';

let PSC;
const PSX = {};
const pci = s => PSX[s] || (PSX[s] = 0x1000000 | parseInt(s.slice(1), 16));
const ptn = (c, f) => {
  let r = c >> 16 & 255,
    g = c >> 8 & 255,
    b = c & 255;
  if (f < 1) {
    r *= f;
    g *= f;
    b *= f;
  } else {
    const k = f - 1;
    r += (255 - r) * k;
    g += (255 - g) * k;
    b += (255 - b) * k;
  }
  return 0x1000000 | (r | 0) << 16 | (g | 0) << 8 | (b | 0);
};
const plum = c => (c >> 16 & 255) * .3 + (c >> 8 & 255) * .59 + (c & 255) * .11;
/* cabeças: 8 colunas, linhas a partir de y=3 · S pele · s pele sombra · E olho · N nariz */
const PHB = [["..SSSS..", ".SSSSSS.", "SSSSSSSS", "SSSSSSSS", "SSESSESs", ".SSSSSs.", "..ssss.."], ["..SSSS..", ".SSSSSS.", "SSSSSSSS", "SSSSSSSS", "SSSESSES", ".SSSSSSs", "..ssss.."], ["..SSSS..", ".SSSSSS.", "SSSSSSS.", "SSSSSSS.", "SSSSSESN", "SSSSSSs.", ".sssss.."], ["..SSSS..", ".SSSSSS.", "SSSSSSSS", "SSSSSSSS", "SSSSSSSs", ".SSSSSs.", "..ssss.."], ["..SSSS..", ".SSSSSS.", "SSSSSSSS", "SSSSSSSS", "SSSSSSSS", ".SSSSSS.", "..ssss.."]];
/* cabelos e chapéus por vista (0 frente · 1 diag. frente · 2 lado · 3 diag. costas · 4 costas): [x,y,linhas]
 H cabelo · h sombra · L brilho · e orelha · T chapéu · t sombra · l brilho · F pena · x apaga */
const PHR = {
  short: [[4, 3, ["..HHHH..", ".HLHHHH.", "HHHHHHHH", "Hh....hH", "H......H"]], [4, 3, ["..HHHH..", ".HLHHHH.", "HHHHHHHH", "HHh....H", "Hh......", "H......."]], [5, 3, ["..HHHH..", ".HLHHHH.", "HHHHHHH.", "HHHHh...", "HHHe....", "HHH.....", ".H......"]], [4, 3, ["..HHHH..", ".HLHHHH.", "HHHHHHHH", "HHHHHHh.", "HHHHHHe.", "hHHHHh..", ".hhhh..."]], [4, 3, ["..HHHH..", ".HLHHHH.", "HHHHHHHH", "HHHHHHHH", "HHHHHHHH", "hHHHHHHh", ".hhhhhh."]]],
  hero: [[4, 2, ["..HHH...", ".HHHHHH.", "HLLHHHHH", "HHHHHHHH", "HHHHh..H", "Hh.....H", "H......H"]], [4, 2, ["...HHH..", ".HHHHHH.", "HLLHHHHH", "HHHHHHHH", "HHHHHh.H", "HHh.....", "Hh......"]], [5, 2, ["..HHH...", ".HHHHHH.", "HLLHHHHH", "HHHHHHHH", "HHHHHHh.", "HHHe....", "HHH.....", ".H......"]], [4, 2, ["..HHH...", ".HHHHHH.", "HLLHHHHH", "HHHHHHHH", "HHHHHHHh", "HHHHHHe.", "hHHHHh..", ".hhhh..."]], [4, 2, ["..HHH...", ".HHHHHH.", "HLLHHHHH", "HHHHHHHH", "HHHHHHHH", "HHHHHHHH", "hHHhhHHh", ".hhhhhh."]]],
  spiky: [[4, 2, [".H.HH.H.", ".HHHHHH.", "HHLHHHHH", "HHHHHHHH", "Hh.hh.hH", "H......H"]], [4, 2, ["..H.HH.H", ".HHHHHH.", "HHLHHHHH", "HHHHHHHH", "HHh.hh.H", "Hh......", "H......."]], [5, 2, [".H.H.H..", "HHHHHHH.", "HHLHHHHH", "HHHHHHH.", "HHHHh...", "HHHe....", "HHH.....", ".H......"]], [4, 2, [".H.HH.H.", ".HHHHHH.", "HHLHHHHH", "HHHHHHHH", "HHHHHHh.", "HHHHHHe.", "hHHHHh..", ".hhhh..."]], [4, 2, [".H.HH.H.", ".HHHHHH.", "HHLHHHHH", "HHHHHHHH", "HHHHHHHH", "HHHHHHHH", "hHHHHHHh", ".hhhhhh."]]],
  long: [[3, 3, ["...HHHH...", "..HLHHHH..", ".HHHHHHHH.", ".HHh..hHH.", ".HH....HH.", ".HH....HH.", ".Hh....hH.", "Hh......hH", "H........H"]], [3, 3, ["...HHHH...", "..HLHHHH..", ".HHHHHHHH.", ".HHHh...H.", ".HHH....H.", ".HHh....h.", ".Hh.......", "Hh........", "H........."]], [4, 3, ["...HHHH..", "..HLHHHH.", ".HHHHHHH.", ".HHHHHh..", ".HHHHe...", "HHHHH....", "HHHHh....", "HHHh.....", "hHh......", "hh......."]], [3, 3, ["...HHHH...", "..HLHHHH..", ".HHHHHHHH.", ".HHHHHHHh.", ".HHHHHHHe.", ".HHHHHHh..", ".HHHHHHh..", ".hHHHHHh..", "..hHHHh...", "...hhh...."]], [3, 3, ["...HHHH...", "..HLHHHH..", ".HHHHHHHH.", ".HHHHHHHH.", ".HHHHHHHH.", ".HHHHHHHH.", ".HHHHHHHH.", ".hHHHHHHh.", "..hHHHHh..", "...hhhh..."]]],
  bun: [[4, 1, ["..HHHH..", "..hHHh..", "..HHHH..", ".HLHHHH.", "HHHHHHHH", "Hh....hH", "H......H"]], [4, 1, ["..HHHH..", "..hHHh..", "..HHHH..", ".HLHHHH.", "HHHHHHHH", "HHh....H", "Hh......", "H......."]], [4, 3, ["...HHHH..", "..HLHHHH.", ".HHHHHHH.", "HH.HHHHh...", "HhHHHe....", ".HHHH.....", "..H......."]], [4, 3, ["..HHHH..", ".HLHHHH.", "HHHHHHHH", "HHHHHHh.", "HHHHHHe.", "hHHHHh..", ".hhhh..."]], [4, 1, ["..HHHH..", "..HLHH..", "..HHHH..", ".HHHHHH.", "HHHHHHHH", "HHHHHHHH", "HHHHHHHH", "hHHHHHHh", ".hhhhhh."]]],
  pony: [[4, 3, ["..HHHH..", ".HLHHHH.", "HHHHHHHH", "Hh....hH", "H......H"]], [4, 3, ["..HHHH..", ".HLHHHH.", "HHHHHHHH", "HHh....H", "Hh......", "H......."]], [3, 3, ["...HHHH..", "..HLHHHH.", "..HHHHHHH.", "..HHHHh...", ".HHHHe....", "HhHHH.....", "Hh.H......", "h........."]], [4, 3, ["..HHHH..", ".HLHHHH.", "HHHHHHHH", "HHHHHHh.", "HHHHHHe.", "hHHHHh..", ".hHHh...", "..Hh....", "..h....."]], [4, 3, ["..HHHH..", ".HLHHHH.", "HHHHHHHH", "HHHHHHHH", "HHHHHHHH", "hHHHHHHh", ".hhHHhh.", "...HH...", "...hh..."]]],
  bald: [[4, 3, ["..ssss..", ".SlSSSS.", "sSSSSSSs", "Hh....hH", "H......H"]], [4, 3, ["..ssss..", ".SlSSSS.", "sSSSSSSs", "HHh....s", "Hh......", "H......."]], [5, 3, ["..ssss..", ".SlSSSS.", "sSSSSSS.", "HHHSs...", "HHHe....", "HHH.....", ".H......"]], [4, 3, ["..ssss..", ".SlSSSS.", "sSSSSSSs", "HSSSSSs.", "HHHHHHe.", "hHHHHh..", ".hhhh..."]], [4, 3, ["..ssss..", ".SlSSSS.", "sSSSSSSs", "HSSSSSSH", "HHHHHHHH", "hHHHHHHh", ".hhhhhh."]]]
};
const PHAT = {
  straw: [[2, 2, ["....TTTTTT....", "....tttttt....", "..TTTTTTTTTTT..", " ..lTTTTTTTt..."]], [2, 2, ["....TTTTTT....", "....tttttt....", "..TTTTTTTTTTT..", "...lTTTTTTt..."]], [3, 2, ["....TTTTT...", "....ttttt...", "TTTTTTTTTTT.", "..lTTTTTt..."]], [2, 2, ["....TTTTTT....", "....tttttt....", "..TTTTTTTTTTT..", "...tTTTTTTl..."]], [2, 2, ["....TTTTTT....", "....tttttt....", "..TTTTTTTTTTT..", "...tTTTTTTt..."]]],
  cap: [[4, 2, ["..TTTT.F", ".TlTTTTF", "TTTTTTTT", "tttttttt"]], [4, 2, ["...TTTTF", ".TlTTTTF", "TTTTTTTT", "tttttttt"]], [4, 2, ["..TTTTF..", "TTlTTTTF.", "TTTTTTTTT", "tttttttt."]], [4, 2, ["F.TTTT..", "FTTTTTT.", "TTTTTTTT", "tttttttt"]], [4, 2, ["F.TTTT..", "FTTTTTT.", "TTTTTTTT", "tttttttt"]]],
  scarf: [[4, 3, ["..TTTT..", ".TlTTTT.", "TTTTTTTT", "Tt....tT"]], [4, 3, ["..TTTT..", ".TlTTTT.", "TTTTTTTT", "TTt....T"]], [3, 3, ["...TTTT..", "..TlTTTT.", "..TTTTTTT", "..TTTTt..", "TTTTTe...", ".tTT....."]], [4, 3, ["..TTTT..", ".TlTTTT.", "TTTTTTTT", "TTTTTTt.", "TTTTTt..", "..tTT..."]], [4, 3, ["..TTTT..", ".TlTTTT.", "TTTTTTTT", "TTTTTTTT", "tTTTTTTt", "..tTTt..", "...tt..."]]],
  hood: [[3, 2, ["...TTTT...", "..TlTTTT..", ".TTTTTTTT.", ".TTt..tTT.", ".TT....TT.", ".TT....TT.", "tTT....TTt", "tTTTTTTTTt"]], [3, 2, ["...TTTT...", "..TlTTTT..", ".TTTTTTTT.", ".TTTt..tT.", ".TTT....T.", ".TTT....T.", "tTTT....Tt", "tTTTTTTTTt"]], [4, 2, ["...TTTT..", "..TlTTTT.", ".TTTTTTT.", "TTTTTTt..", "TTTTTT...", "TTTTTt...", "tTTTTTTt.", "tTTTTTTt."]], [3, 2, ["...TTTT...", "..TlTTTT..", ".TTTTTTTT.", ".TTTTTTTt.", ".TTTTTTTt.", ".TTTTTTt..", "tTTTTTTTTt", "tTTTTTTTTt"]], [3, 2, ["...TTTT...", "..TlTTTT..", ".TTTTTTTT.", ".TTTTTTTT.", ".TTTTTTTT.", ".TTTTTTTT.", "tTTTTTTTTt", "tTTTTTTTTt"]]]
};
/* elmo: M metal · m sombra · n brilho · F penacho */
const PHM = [[4, 0, ["...FF...", "...FF...", "..MMMM..", ".MnnMMM.", "MMMMMMMM", "mmmmmmmm", "M..mm..M", "M......M", "M......M"]], [4, 0, ["....FF..", "....FF..", "..MMMM..", ".MnnMMM.", "MMMMMMMM", "mmmmmmmm", "MM..mm.M", "MM......", "M......."]], [5, 0, ["F.......", ".FF.....", "..MMMM..", ".MnnMMM.", "MMMMMMMM", "MMmmmmmm", "MMMm....", "MMMM....", "mMM....."]], [4, 0, ["F.......", ".FF.....", "..MMMM..", ".MnnMMM.", "MMMMMMMM", "MMMMMMmm", "MMMMMMm.", "MMMMMMm.", "mmmmmm.."]], [4, 0, ["...FF...", "...FF...", "..MFFM..", ".MnFFMM.", "MMMFFMMM", "MMMFFMMM", "MMMMMMMM", "MMMMMMMM", "mmmmmmmm"]]];
/* escudos 5 colunas: R campo · W emblema · Y aro · w madeira (verso) · b tira · P ponta */
const PSH = {
  shield: [["YYYYY", "YRWRY", "YWWWY", "YRWRY", "YRWRY", ".YRY.", "..Y.."], {
    R: '#a3262a',
    W: '#f2ede0',
    Y: '#f4c542'
  }],
  thorns: [["P.P.P", "YYYYY", "YRWRY", "PRWRP", "YRWRY", ".YRY.", "..P.."], {
    R: '#3a6a2a',
    W: '#8ad06a',
    Y: '#7a5a2a',
    P: '#e6ecf2'
  }],
  tower: [["YYYYYY", "YRRRRY", "YRWWRY", "YWWWWY", "YRWWRY", "YRRRRY", "YRRRRY", "YYYYYY"], {
    R: '#3a5aa0',
    W: '#f4c542',
    Y: '#c9d2dc'
  }]
};
export function person(g, ox, oy, d, f, p) {
  const k = d + '|' + f + '|' + JSON.stringify(p);
  let c = PSC.get(k);
  if (!c) {
    if (PSC.size > 4000) PSC.clear();
    c = psDraw(d, f, p);
    PSC.set(k, c);
  }
  g.drawImage(c, ox, oy);
}
function psDraw(d, f, p) {
  const W = 16,
    H = 24,
    B = new Int32Array(W * H),
    put = (x, y, c) => {
      if (c && x >= 0 && x < W && y >= 0 && y < H) B[y * W + x] = c;
    },
    rc = (x, y, w, h, c) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
    },
    vl = (x, y0, y1, c) => {
      for (let y = y0; y <= y1; y++) put(x, y, c);
    },
    ers = (x, y) => {
      if (x >= 0 && x < W && y >= 0 && y < H) B[y * W + x] = 0;
    };
  const vw = [0, 4, 2, 2, 1, 1, 3, 3][d],
    mir = d == 2 || d == 4 || d == 6,
    wNear = !mir;
  const u = f == 1 || f == 3 || f == 4 ? 1 : 0,
    ca = f == 1,
    cb = f == 3;
  const C = pci,
    K = C('#1c1410'),
    bd = C(p.body || '#6b4a2e'),
    bdS = ptn(bd, .8),
    bdD = ptn(bd, .62),
    bdL = ptn(bd, 1.14),
    sk = C(p.skin || '#e8b58a'),
    skS = ptn(sk, .84),
    hr = C(p.hair || '#5a3418'),
    hrS = ptn(hr, .74),
    hrL = ptn(hr, 1.22),
    bt = C(p.boot || '#3a2a1a'),
    btL = ptn(bt, 1.3),
    btD = ptn(bt, .7),
    bl = C(p.belt || '#3a2a1a'),
    blL = ptn(bl, 1.6),
    pa = p.pants ? C(p.pants) : ptn(bd, .52),
    paS = ptn(pa, .72),
    ey = plum(sk) < 70 ? C('#ff5a4a') : C('#24160e');
  const arm = p.arm,
    ap = p.apron ? C(p.apron) : p.tab ? C(p.tab) : 0,
    apS = ap && ptn(ap, .82),
    cp = p.cape ? C(p.cape) : 0,
    cpS = cp && ptn(cp, .78),
    cpD = cp && ptn(cp, .6);
  const slv = arm == 'plate' ? ptn(bd, .9) : bdS,
    slvD = ptn(slv, .75),
    hand = arm == 'plate' ? ptn(bd, .7) : sk;
  const wp = p.prop && /spear|staff|cane|hammer/.test(p.prop) ? p.prop : p.sword ? p.sword === 1 || p.sword === true ? 'sword' : p.sword : 0,
    shd = p.shield ? PSH[p.shield] ? p.shield : 'shield' : 0;
  const big = p.big ? 1 : 0,
    dress = p.dress,
    tr = p.trim ? C(p.trim) : 0;
  /* tronco com padrões de armadura */
  const torso = (x, y, w, h, base) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      let c = base;
      if (arm == 'mail' && (i + j) % 2) c = ptn(base, .84);
      put(x + i, y + j, c);
    }
  };
  /* pernas: x coluna esquerda (3 de largura) · pos 0 parada · 1 à frente · -1 atrás (pé levantado) */
  const legF = (x, pos, dark, bx, toe) => {
    const L = pos < 0 ? 1 : 0,
      c = dark ? paS : pa;
    if (!dress) {
      rc(x, 17, 3, 1, c);
      const lx = bx < x ? x : x + 1;
      rc(lx, 18, 2, 2 - L, c);
      put(lx + (bx < x ? 1 : 0), 18, paS);
    }
    const b = dark ? ptn(bt, .85) : bt;
    rc(bx, 20 - L, 3, 3, b);
    rc(bx, 20 - L, 3, 1, dark ? bt : btL);
    if (toe) put(bx + 3, 22 - L, b);
    if (pos > 0) rc(bx, 22, 3 + (toe ? 1 : 0), 1, btD);
  };
  /* cabeça: base + cabelo/chapéu/elmo */
  const head = (v, x0, y0) => {
    const hb = PHB[v],
      bx0 = x0 + (v == 2 ? 1 : 0);
    hb.forEach((r, j) => [...r].forEach((ch, i) => {
      if (ch != '.') put(bx0 + i, y0 + j, ch == 'S' || ch == 'N' ? sk : ch == 's' ? skS : ey);
    }));
    const tpl = (t, map) => {
      const [x, y, rows] = t;
      rows.forEach((r, j) => [...r].forEach((ch, i) => {
        if (ch == '.' || ch == ' ') return;
        if (ch == 'x') {
          ers(x0 - 4 + x + i, y0 - 3 + y + j);
          return;
        }
        const c = map[ch];
        if (c) put(x0 - 4 + x + i, y0 - 3 + y + j, c);
      }));
    };
    if (p.helm) {
      const M = C(p.helm);
      tpl(PHM[v], {
        M,
        m: ptn(M, .72),
        n: ptn(M, 1.35),
        F: C(p.plume || '#c0392b')
      });
      return;
    }
    if (!p.hat || p.hat == 'straw' || p.hat == 'cap') tpl((PHR[p.hs] || PHR.short)[v], {
      H: hr,
      h: hrS,
      L: hrL,
      e: skS,
      S: sk,
      s: skS,
      l: ptn(sk, 1.25)
    });
    if (p.hat) {
      const T = C(p.hatc || '#d8b860');
      tpl(PHAT[p.hat][v], {
        T,
        t: ptn(T, .75),
        l: ptn(T, 1.25),
        F: C('#f2ede0'),
        e: skS
      });
    }
    if (p.beard) {
      const b = C(p.beard),
        bS = ptn(b, .8);
      if (v == 0) {
        rc(x0 + 1, y0 + 5, 6, 2, b);
        rc(x0 + 2, y0 + 7, 4, 1, bS);
        put(x0 + 2, y0 + 5, sk);
        put(x0 + 5, y0 + 5, sk);
        put(x0 + 3, y0 + 6, ptn(sk, .6));
        put(x0 + 4, y0 + 6, ptn(sk, .6));
      } else if (v == 1) {
        rc(x0 + 2, y0 + 5, 6, 2, b);
        rc(x0 + 3, y0 + 7, 4, 1, bS);
        put(x0 + 4, y0 + 6, ptn(sk, .6));
        put(x0 + 5, y0 + 6, ptn(sk, .6));
      } else if (v == 2) {
        rc(x0 + 4, y0 + 5, 4, 2, b);
        rc(x0 + 3, y0 + 6, 1, 1, b);
        rc(x0 + 4, y0 + 7, 3, 1, bS);
        put(x0 + 7, y0 + 6, ptn(sk, .6));
      } else if (v == 3) rc(x0 + 6, y0 + 5, 1, 2, bS);
    }
    if (p.patch && (v == 0 || v == 1 || v == 2)) {
      const e = v == 0 ? x0 + 2 : v == 1 ? x0 + 3 : x0 + 5;
      put(e, y0 + 4, K);
      put(e - 1, y0 + 3, K);
      put(e + 1, y0 + 3, K);
    }
  };
  /* armas: bx coluna da lâmina · hy linha da mão · o lado de fora (-1/1) */
  const weapon = (bx, hy, o) => {
    if (!wp) return;
    const st = C('#e6ecf2'),
      stS = C('#a8b4c2'),
      gd = C('#f4c542'),
      wd = C('#7a5030'),
      wdS = C('#5a3a20');
    if (wp == 'sword' || wp == 'blade') {
      const n = wp == 'blade' ? 11 : 9,
        bc = wp == 'blade' ? C('#cfe4ff') : st;
      put(bx, hy - n, stS);
      vl(bx, hy - n + 1, hy - 2, bc);
      if (wp == 'blade') vl(bx + o, hy - n + 3, hy - 2, stS);
      rc(bx - 1 - (wp == 'blade' ? 1 : 0), hy - 1, 3 + (wp == 'blade' ? 2 : 0), 1, gd);
      put(bx, hy + 1, gd);
    } else if (wp == 'dagger') {
      put(bx, hy - 5, C('#6a6a80'));
      vl(bx, hy - 4, hy - 2, C('#9aa0b8'));
      rc(bx - 1, hy - 1, 3, 1, C('#4a3a5a'));
    } else if (wp == 'axe') {
      vl(bx, hy - 8, hy + 1, wd);
      rc(bx + o, hy - 8, 1, 4, C('#8a929c'));
      rc(bx + 2 * o, hy - 9, 1, 6, st);
      put(bx, hy - 9, wdS);
    } else if (wp == 'staff') {
      vl(bx, hy - 9, hy + 3, wd);
      put(bx, hy - 10, C('#5ad8ff'));
      put(bx - o, hy - 10, C('#b8f0ff'));
      put(bx, hy - 11, C('#b8f0ff'));
      put(bx, hy - 9, C('#c8a040'));
    } else if (wp == 'spear') {
      vl(bx, Math.max(0, hy - 14), hy + 4, wd);
      put(bx, Math.max(0, hy - 15), st);
      put(bx, Math.max(0, hy - 14), stS);
      put(bx, Math.max(1, hy - 13), C('#a3262a'));
    } else if (wp == 'hammer') {
      vl(bx, hy - 5, hy + 1, wd);
      rc(bx - 1, hy - 7, 3, 2, C('#8a929c'));
      put(bx - 1, hy - 7, st);
    } else if (wp == 'cane') {
      vl(bx, hy, 22, wd);
      put(bx - o, hy, wd);
      put(bx - o, hy - 1, wdS);
    }
  };
  const shield = (x, y, back, cut) => {
    if (!shd) return;
    const [rows, pl] = PSH[shd],
      R = {
        ...pl
      };
    if (back) {
      R.R = R.W = C('#7a5030');
      R.Y = C('#4a2f18');
      R.P = C('#8a929c');
    } else {
      for (const k in R) R[k] = C(R[k]);
    }
    rows.forEach((r, j) => [...r].forEach((ch, i) => {
      if (ch == '.' || cut < 0 && i == 0 || cut > 0 && i == r.length - 1) return;
      let c = R[ch];
      if (back && j == 2 && ch != 'Y') c = C('#3a2414');
      if (back && j == 4 && i == r.length >> 1) c = C('#8a929c');
      if (!back && ch == 'R' && i == r.length - 1) c = ptn(c, .8);
      put(x + i, y + j, c);
    }));
  };
  const backItem = v => {
    if (p.prop != 'lute' && p.prop != 'bow') return;
    const wd = C('#8a5a2e'),
      wdS = C('#5a3a20'),
      lt = C('#c8863a');
    if (p.prop == 'lute') {
      if (v == 4) {
        rc(5, 12 + u, 5, 4, lt);
        rc(6, 16 + u, 3, 1, lt);
        put(7, 13 + u, wdS);
        for (let i = 0; i < 4; i++) put(9 + i, 11 + u - i, wd);
        put(13, 7 + u, wdS);
      } else if (v < 2) {
        for (let i = 0; i < 4; i++) put(11 + i, 9 + u - i, wd);
        put(14, 5 + u, wdS);
      } else if (v == 3) {
        rc(4, 12 + u, 5, 4, lt);
        put(6, 13 + u, wdS);
        for (let i = 0; i < 3; i++) put(8 + i, 11 + u - i, wd);
      } else {
        rc(3, 12 + u, 3, 4, lt);
        for (let i = 0; i < 3; i++) put(4, 11 + u - i, wd);
      }
    } else {
      const s = C('#e8e0c8');
      if (v == 4 || v == 3) {
        for (let j = 0; j < 9; j++) put(4 + (j * .8 | 0), 8 + u + j, wd);
        rc(9, 9 + u, 2, 6, C('#6b4423'));
        put(9, 8 + u, C('#e8e0c8'));
        put(10, 8 + u, C('#c0392b'));
      } else if (v < 2) {
        put(12, 8 + u, wd);
        put(13, 7 + u, wd);
        put(10, 9 + u, C('#e8e0c8'));
      } else {
        vl(4, 9 + u, 16 + u, wd);
        put(3, 8 + u, wd);
        put(3, 17 + u, wd);
      }
    }
  };
  const hb = 15 + u;
  /* ======== frente / costas ======== */
  if (vw == 0 || vw == 4) {
    const bk = vw == 4,
      aL = ca ? -1 : cb ? 1 : 0,
      aR = -aL;
    if (cp && !bk) {
      rc(2, 11 + u, 12, 8, cpD);
      for (let x = 3; x < 13; x++) if ((x + f) % 3) put(x, 19, cpD);
    }
    if (bk) backItem(4);
    legF(5, ca ? 1 : cb ? -1 : 0, 0, ca ? 4 : cb ? 4 : 4);
    legF(8, cb ? 1 : ca ? -1 : 0, 1, 9);
    if (dress) {
      rc(4, 15 + u, 8, 5 - u, bdS);
      rc(4, 19, 8, 1, bdD);
      if (ap && !bk) rc(6, 15 + u, 4, 4 - u, apS);
      vl(11, 15 + u, 19, bdD);
    }
    torso(5 - big, 10 + u, 6 + 2 * big, 4, bd);
    vl(10 + big, 10 + u, 13 + u, bdS);
    if (arm == 'plate') {
      put(6, 11 + u, bdL);
      put(6, 12 + u, bdL);
      rc(5, 13 + u, 6, 1, bdS);
    }
    if (!bk && !p.helm && arm != 'plate') {
      put(7, 10 + u, skS);
      put(8, 10 + u, skS);
    }
    rc(5 - big, 14 + u, 6 + 2 * big, 1, bl);
    if (!bk) {
      put(7, 14 + u, blL);
      put(8, 14 + u, blL);
    }
    if (!dress) {
      rc(5 - big, 15 + u, 6 + 2 * big, 2, bdS);
      rc(5 - big, 16 + u, 6 + 2 * big, 1, bdD);
    }
    if (ap && !bk) {
      rc(6, 11 + u, 4, 5 + (dress ? 0 : 1), ap);
      vl(9, 11 + u, 16 + u, apS);
      put(6, 10 + u, ap);
      put(9, 10 + u, ap);
      if (p.tab) {
        put(7, 12 + u, C('#f4c542'));
        put(8, 12 + u, C('#f4c542'));
      }
    }
    if (ap && bk) {
      put(7, 14 + u, ap);
      put(8, 14 + u, apS);
    }
    if (bk && cp) {
      rc(4, 10 + u, 8, 10 - u, cp);
      vl(6, 12 + u, 19, cpS);
      vl(9, 12 + u, 19, cpS);
      for (let x = 4; x < 12; x++) if ((x + f) % 3 == 0) ers(x, 19);
      rc(4, 10 + u, 8, 1, cpS);
    }
    const armF = (x, sw, inner, hold) => {
      const n = 5 + sw;
      rc(x, 10 + u, 2, n, slv);
      vl(inner, 10 + u, 9 + u + n, slvD);
      rc(x + (hold | 0), 10 + u + n, 2, 1, hand);
      if (arm == 'plate') {
        rc(x - (x < 8 ? 1 : 0), 10 + u, 3, 2, ptn(bd, 1.1));
        put(x + (x < 8 ? 0 : 1), 10 + u, ptn(bd, 1.3));
      }
    };
    const yL = 15 + u + aL,
      yR = 15 + u + aR;
    armF(3 - big, aL, 4 - big, !bk && wp ? -1 : 0);
    armF(11 + big, aR, 11 + big, bk && wp ? 1 : 0);
    if (bk) {
      if (shd) shield(0, 10 + u + aL, 1);
      weapon(13, yR, 1);
    } else {
      weapon(2, yL, -1);
      if (shd) shield(10, 10 + u + aR, 0);
    }
    head(bk ? 4 : 0, 4, 3 + u);
    if (!bk) backItem(0);
    if (tr && !dress) {
      rc(5, 16 + u, 6, 1, tr);
      if (!bk && !p.helm && arm != 'plate') {
        put(6, 10 + u, tr);
        put(9, 10 + u, tr);
      }
    }
    if (p.cape && !bk) {
      put(5, 10 + u, C('#f4c542'));
      put(10, 10 + u, C('#f4c542'));
    }
  }
  /* ======== diagonais (desenhadas viradas à direita) ======== */else if (vw == 1 || vw == 3) {
    const bk = vw == 3,
      aN = ca ? 1 : cb ? -1 : 0,
      aF = -aN,
      nearW = wNear;
    if (cp && !bk) {
      rc(2, 11 + u, 3, 8, cpD);
      put(3, 19, f & 1 ? 0 : cpD);
      put(12, 12 + u, cpD);
    }
    if (bk) backItem(3);
    /* pernas: a de longe primeiro; em contato A a perna de perto vai atrás (oposta ao braço de perto) */
    if (!bk) {
      legF(8, ca ? 1 : cb ? -1 : 0, 1, ca ? 10 : cb ? 8 : 9, 1);
      legF(5, cb ? 1 : ca ? -1 : 0, 0, cb ? 6 : ca ? 4 : 5, 1);
    } else {
      legF(5, ca ? -1 : 0, 1, ca ? 5 : cb ? 3 : 4);
      legF(8, cb ? -1 : 0, 0, cb ? 9 : ca ? 7 : 8);
    }
    if (dress) {
      rc(4, 15 + u, 8, 5 - u, bdS);
      rc(4, 19, 8, 1, bdD);
      vl(bk ? 11 : 4, 15 + u, 19, bdD);
    }
    /* braço de longe (atrás do tronco) */
    const farX = bk ? 4 : 11,
      farY = 15 + u + aF;
    rc(farX, 10 + u, 1, 5 + aF, slvD);
    put(farX, 15 + u + aF, ptn(hand, .85));
    if (!nearW && wp) put(farX + (bk ? -1 : 1), 15 + u + aF, ptn(hand, .85));
    if (bk) {
      if (nearW) {
        if (shd) shield(0, 10 + u + aF, 1, 1);
      } else weapon(3, farY, -1);
    } else {
      if (nearW) {
        if (shd) shield(11, 10 + u + aF, 0, -1);
      } else weapon(12, farY, 1);
    }
    torso(5, 10 + u, 6, 4, bd);
    vl(bk ? 10 : 5, 10 + u, 13 + u, bdS);
    if (arm == 'plate') {
      put(7, 11 + u, bdL);
      put(7, 12 + u, bdL);
      rc(5, 13 + u, 6, 1, bdS);
    }
    if (!bk && !p.helm && arm != 'plate') {
      put(8, 10 + u, skS);
      put(9, 10 + u, skS);
    }
    rc(5, 14 + u, 6, 1, bl);
    if (!bk) put(9, 14 + u, blL);
    if (!dress) {
      rc(5, 15 + u, 6, 2, bdS);
      rc(5, 16 + u, 6, 1, bdD);
      vl(bk ? 10 : 5, 15 + u, 16 + u, bdD);
    }
    if (ap && !bk) {
      rc(7, 11 + u, 4, 5 + (dress ? 0 : 1), ap);
      vl(10, 11 + u, 16 + u, apS);
      put(7, 10 + u, ap);
      put(10, 10 + u, ap);
      if (p.tab) {
        put(8, 12 + u, C('#f4c542'));
        put(9, 12 + u, C('#f4c542'));
      }
    }
    if (ap && bk) put(6, 14 + u, ap);
    if (bk && cp) {
      rc(4, 10 + u, 7, 10 - u, cp);
      vl(6, 12 + u, 19, cpS);
      vl(9, 12 + u, 19, cpS);
      vl(4, 12 + u, 19, cpD);
      for (let x = 4; x < 11; x++) if ((x + f) % 3 == 0) ers(x, 19);
    }
    /* braço de perto */
    const nx = bk ? 11 : 3,
      nY = 15 + u + aN;
    rc(nx, 10 + u, 2, 5 + aN, slv);
    vl(bk ? 11 : 4, 10 + u, 14 + u + aN, slvD);
    rc(nx + (nearW && wp ? bk ? 1 : -1 : 0), nY, 2, 1, hand);
    if (arm == 'plate') {
      rc(bk ? 11 : 2, 10 + u, 3, 2, ptn(bd, 1.1));
    }
    if (bk) {
      if (nearW) weapon(13, nY, 1);else if (shd) shield(11, 10 + u + aN, 1);
    } else {
      if (nearW) weapon(2, nY, -1);else if (shd) shield(1, 10 + u + aN, 0);
    }
    if (tr && !dress) {
      rc(5, 16 + u, 6, 1, tr);
      if (!bk && !p.helm && arm != 'plate') {
        put(7, 10 + u, tr);
        put(10, 10 + u, tr);
      }
    }
    head(bk ? 3 : 1, 5, 3 + u);
    if (!bk) backItem(1);
    if (p.cape && !bk) put(6, 10 + u, C('#f4c542'));
  }
  /* ======== lado (virado à direita) ======== */else {
    const aN = ca ? -1 : cb ? 1 : 0;
    if (cp) {
      const fl = ca || cb ? 1 : 0;
      rc(4, 10 + u, 3, 9 - u, cp);
      rc(3 - fl, 14, 2, 5, cp);
      vl(3 - fl, 15, 18, cpS);
      put(2 - fl, 18, cpS);
      vl(4, 12 + u, 18, cpS);
    }
    backItem(2);
    /* pernas de lado: listas de colunas por linha (y17..19) e bota */
    const LG = (xs, bx, lift, dark) => {
      const c = dark ? paS : pa;
      if (!dress) xs.forEach((x, j) => {
        if (j < 3 - lift) rc(x, 17 + j, 2, 1, c);
      });
      const b = dark ? btD : bt;
      rc(bx, 20 - lift, 3, 3, b);
      put(bx + 3, 22 - lift, b);
      rc(bx, 20 - lift, 3, 1, dark ? bt : btL);
    };
    if (ca) {
      LG([7, 6, 5], 4, 1, 1);
      LG([8, 9, 10], 10, 0, 0);
    } else if (cb) {
      LG([7, 6, 5], 4, 1, 0);
      LG([8, 9, 10], 10, 0, 1);
    } else {
      LG([7, 7, 7], 6, 0, 1);
      LG([8, 8, 8], 8, 0, 0);
    }
    if (dress) {
      rc(5, 15 + u, 6, 5 - u, bdS);
      rc(5, 19, 6, 1, bdD);
      put(4, 19, bdD);
    }
    /* braço de longe */
    const aF = -aN;
    if (aF > 0) {
      put(11, 13 + u, slvD);
      put(11, 14 + u, ptn(hand, .85));
    } else if (aF < 0) {
      put(5, 13 + u, slvD);
      put(5, 14 + u, ptn(hand, .85));
    }
    if (!wNear) {
      weapon(13, 14 + u, 1);
    } else if (shd) {
      const sy = C(PSH[shd][1].Y);
      vl(5, 11 + u, 17 + u, sy);
      vl(4, 12 + u, 16 + u, ptn(C(PSH[shd][1].R), .7));
      put(5, 18 + u, sy);
    }
    torso(6, 10 + u, 5, 4, bd);
    vl(6, 10 + u, 13 + u, bdS);
    rc(6, 14 + u, 5, 1, bl);
    if (!dress) {
      rc(6, 15 + u, 5, 2, bdS);
      rc(6, 16 + u, 5, 1, bdD);
      put(5, 16 + u, bdD);
    }
    if (ap) {
      rc(9, 11 + u, 2, 5 + (dress ? 0 : 1), ap);
      put(10, 10 + u, ap);
    }
    if (tr && !dress) rc(5, 16 + u, 6, 1, tr);
    if (arm == 'plate') put(10, 11 + u, bdL);
    head(2, 4, 3 + u);
    if (!p.helm && arm != 'plate') put(9, 10 + u, skS);
    /* braço de perto */
    if (wNear && wp) {
      rc(8, 10 + u, 2, 2, slv);
      rc(9, 12 + u, 2, 1, slv);
      rc(10, 13 + u, 2, 1, slv);
      rc(11, 14 + u, 2, 1, hand);
      put(8, 11 + u, slvD);
      weapon(13, 14 + u, 1);
    } else {
      const xs = aN > 0 ? [8, 8, 9, 9, 10] : aN < 0 ? [8, 7, 7, 6, 6] : [8, 8, 8, 8, 8];
      xs.forEach((x, j) => {
        rc(x, 10 + u + j, 2, 1, slv);
        put(x, 10 + u + j, j > 1 ? slvD : slv);
      });
      const hx = aN > 0 ? 10 : aN < 0 ? 6 : 8;
      rc(hx, 15 + u - (aN ? 1 : 0), 2, 1, hand);
      if (arm == 'plate') rc(7, 10 + u, 3, 2, ptn(bd, 1.1));
    }
    if (!wNear && shd) shield(6, 11 + u, 0);
  }
  /* espelha e contorna */
  if (mir) for (let y = 0; y < H; y++) for (let x = 0; x < 8; x++) {
    const a = y * W + x,
      b = y * W + 15 - x,
      t = B[a];
    B[a] = B[b];
    B[b] = t;
  }
  const O = new Int32Array(B);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (B[i]) continue;
    if (x > 0 && B[i - 1] || x < W - 1 && B[i + 1] || y > 0 && B[i - W] || y < H - 1 && B[i + W]) O[i] = K;
  }
  const cv = mk(W, H),
    cg = G(cv),
    im = cg.createImageData(W, H),
    a = im.data;
  for (let i = 0; i < W * H; i++) {
    const c = O[i];
    if (!c) continue;
    a[i * 4] = c >> 16 & 255;
    a[i * 4 + 1] = c >> 8 & 255;
    a[i * 4 + 2] = c & 255;
    a[i * 4 + 3] = 255;
  }
  cg.putImageData(im, 0, 0);
  return cv;
}
/* cena */
/* NPCs */
export const sheet = p => {
  const c = mk(64, 192),
    g = G(c);
  for (let d = 0; d < 8; d++) for (let f = 0; f < 4; f++) person(g, f * 16, d * 24, d, f, p);
  const t = tx(c);
  t.repeat.set(.25, .125);
  return t;
};
export let RECU;

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  /* pessoas — figura 16x24 montada em camadas num buffer de pixels, com contorno automático da silhueta.
   direções: 0 frente · 1 costas · 2 esquerda · 3 direita · 4 frente-esq · 5 frente-dir · 6 costas-esq · 7 costas-dir
   quadros: 0 repouso/passagem · 1 contato A · 2 passagem · 3 contato B · 4 respiração (parado)
   A arma fica sempre na mão direita do personagem e o escudo no braço esquerdo: laterais e diagonais são desenhadas
   viradas para a direita e espelhadas, trocando o que vai no braço de perto e no de longe (a espada nunca muda de mão).
   Chaves opcionais de estilo: hs (cabelo: short·hero·long·bun·bald·pony·spiky), hat (straw·cap·scarf·hood), hatc, dress, arm (plate·mail),
   tab (tabardo), prop (spear·staff·cane·hammer·lute·bow), patch, pants, big. */
  PSC = new Map();
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  MCL.forEach(C => {
    const c = mk(16, 24);
    person(G(c), 0, 0, 0, 0, C.pal);
    C.u = c.toDataURL();
  });
  RECU = (() => {
    const c = mk(16, 24);
    person(G(c), 0, 0, 0, 0, RPAL);
    return c.toDataURL();
  })();
}
