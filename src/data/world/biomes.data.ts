/**
 * [CAMADA 1 · DADOS] Biomas: nomes, paletas de terreno, água, flora e partículas ambientes.
 * O índice de cada tabela é o BiomeType (0 Campos … 9 Savana) — ver contracts/world.types.ts.
 * As regras de ruído que DECIDEM o bioma de cada ponto ficam em simulation/world/ChunkGenerator.ts.
 */
import type { AmbientParticleKind, BiomeFlora } from '../../contracts/world.types';



/** Nomes exibidos no HUD e no mapa. */
export const BIO = ['Campos', 'Floresta', 'Bosque Sombrio', 'Pedregal', 'Tundra Gelada', 'Deserto', 'Pântano', 'Terras Vulcânicas', 'Bosque das Cerejeiras', 'Savana'];
export const WCOL = {
  1: ['#2f6fa8', '#4f9fd0', '#a8d8f0'],
  6: ['#33503a', '#4a6a44', '#7a9a62'],
  2: ['#c8401a', '#ff8a2a', '#ffd060'],
  3: ['#a8d4ea', '#cbe8f6', '#ffffff']
};
export const SHC = {
  4: '#ffffff',
  5: '#ecd494',
  6: '#4a3c22',
  7: '#1c1618',
  9: '#c8b070'
};
const BPAL = [['#5a9a42', '#67ab4c', '#4f8b3b', '#74b858'], ['#457f37', '#3c7030', '#518c3f', '#5c9a48'], ['#2c4a38', '#355640', '#24402f', '#3e5e48'], ['#77775e', '#86866c', '#68684f', '#929278'], ['#e4ecf2', '#f4f8fc', '#d4e0ea', '#c8d6e2'], ['#e0c27a', '#ecd08a', '#d4b46a', '#f2dc9c'], ['#4c5a34', '#56663a', '#3e4a2a', '#5e6e40'], ['#4a4244', '#564c4e', '#3c3638', '#625858'], ['#6ab05a', '#78c066', '#5a9a4c', '#84c870'], ['#c4ac56', '#d2ba64', '#b49c48', '#dcc672']];
/* ===== terreno em 3 níveis: base (cor e identidade) · estrutura (manchas, rachaduras, tufos agrupados) · detalhe com propósito.
 Tudo com RNG próprio ou ruído por coordenada de mundo + SEED: determinístico, contínuo entre chunks e sem tocar no RNG do mundo. ===== */
export const TPL = [['#3f7a30', '#4f8b3b', '#5a9a42', '#67ab4c', '#7cc060'], ['#2f5e28', '#3c7030', '#457f37', '#518c3f', '#5c9a48'], ['#1a3024', '#24402f', '#2c4a38', '#355640', '#3e5e48'], ['#55553f', '#68684f', '#77775e', '#86866c', '#929278'], ['#b8cad8', '#d4e0ea', '#e4ecf2', '#f4f8fc', '#ffffff'], ['#c8a85e', '#d4b46a', '#e0c27a', '#ecd08a', '#f2dc9c'], ['#323c22', '#3e4a2a', '#4c5a34', '#56663a', '#5e6e40'], ['#2c2628', '#3c3638', '#4a4244', '#564c4e', '#625858'], ['#4e8a42', '#5a9a4c', '#6ab05a', '#78c066', '#84c870'], ['#a88e40', '#b49c48', '#c4ac56', '#d2ba64', '#dcc672']];
/* manchas por zona dentro de cada bioma: [baixa, alta] (4 tons escuro→claro) e limiares — ex.: campo com terra exposta / capim denso, floresta com solo de folhas / musgo */
export const ZPL = [[['#5e4a2c', '#6e5834', '#7e663e', '#8e7448'], ['#3a7030', '#457f37', '#4f8b3b', '#5a9a42'], .22, .76], [['#4e4426', '#5c5030', '#6a5c38', '#786842'], ['#2f6428', '#3a7a30', '#468a38', '#56a040'], .3, .7], [['#1e2a22', '#2a3428', '#34402e', '#3e4a36'], ['#20403c', '#2a5048', '#346054', '#3e7060'], .32, .7], [['#7a7a70', '#8e8e84', '#a2a298', '#b4b4aa'], ['#5a6a3e', '#667848', '#728652', '#7e925c'], .32, .72], [['#9ab4c8', '#aac4d6', '#bcd4e2', '#cce0ec'], ['#e8f0f6', '#f4f8fc', '#ffffff', '#ffffff'], .27, .74], [['#b89858', '#c8a868', '#d4b474', '#dcc080'], ['#e8cc88', '#f0d898', '#f6e2a8', '#fcecbc'], .28, .72], [['#2e3222', '#3a3e2a', '#464a32', '#52563a'], ['#2e4a22', '#3a5a2a', '#466a32', '#527a3a'], .32, .68], [['#5a5456', '#6a6466', '#7a7476', '#8a8486'], ['#1e1a1c', '#2a2426', '#342e30', '#3e3638'], .3, .74], [['#6a5030', '#7a5e38', '#8a6c42', '#9a7a4c'], ['#d890b0', '#e8a8c0', '#f0b8cc', '#f8c8d8'], .26, .76], [['#8a5a30', '#9a6838', '#aa7640', '#b8844a'], ['#a88a30', '#b89a38', '#c8aa44', '#d8ba54'], .28, .72]];
/** Partículas ambientes por tipo. */
export const AK: Record<string, AmbientParticleKind> = {
  leaf: {
    c: ['#c87a2a', '#d8a040', '#7a9a30', '#a85a20'],
    n: [0, 10, 20],
    vy: [-.55, -.3],
    vx: .35,
    w: 1.1,
    y: [3, 6]
  },
  dleaf: {
    c: ['#6a4a8a', '#4a5a78', '#3a2a4a'],
    n: [0, 9, 18],
    vy: [-.5, -.25],
    vx: .25,
    w: 1,
    y: [3, 6]
  },
  pollen: {
    c: ['#fff6c0', '#eaf4c8'],
    n: [0, 6, 12],
    vy: [-.05, .08],
    vx: .4,
    w: .6,
    y: [.4, 2.4]
  },
  petal: {
    c: ['#ffc0d8', '#f090b8', '#ffffff'],
    n: [0, 12, 24],
    vy: [-.5, -.3],
    vx: .5,
    w: 1.2,
    y: [3, 6]
  },
  snow: {
    c: ['#ffffff', '#e8f0f8'],
    n: [0, 18, 36],
    vy: [-1.4, -.9],
    vx: .25,
    w: .5,
    y: [4, 7]
  },
  ash: {
    c: ['#8a8288', '#6a6266', '#ff7a2a', '#ffb040'],
    n: [0, 14, 28],
    vy: [-.4, -.2],
    vx: .3,
    w: .7,
    y: [3, 6],
    em: 1
  },
  swamp: {
    c: ['#b8d890', '#d8f0b0'],
    n: [0, 8, 16],
    vy: [.12, .25],
    vx: .08,
    w: .4,
    y: [0, .4]
  },
  sand: {
    c: ['#f2dc9c', '#d4b46a'],
    n: [0, 8, 16],
    vy: [-.05, .05],
    vx: 2.6,
    w: .3,
    y: [.2, 1.3]
  },
  dust: {
    c: ['#fff0c8', '#e8d8b0'],
    n: [0, 10, 18],
    vy: [-.06, .06],
    vx: .08,
    w: .35,
    y: [.5, 2.6],
    in: 1
  }
};
/** Tipo de partícula ambiente de cada bioma. */
export const AKB = ['pollen', 'leaf', 'dleaf', 'sand', 'snow', 'sand', 'swamp', 'ash', 'petal', 'sand'];

/**
 * Densidade de vegetação por bioma (amostrada numa grade de 3.2 unidades):
 * chance de árvore = base + noise × ruído(0..1); chance extra de objeto secundário (rocha,
 * arbusto, cogumelo, cacto...) = secondary.
 */
export const BIOME_FLORA: BiomeFlora[] = [
  { base: .06, noise: .16, secondary: .1 }, //  0 Campos
  { base: .3, noise: .6, secondary: .08 }, //   1 Floresta
  { base: .25, noise: .5, secondary: .07 }, //  2 Bosque Sombrio
  { base: .07, noise: 0, secondary: .16 }, //   3 Pedregal
  { base: .14, noise: .24, secondary: .1 }, //  4 Tundra Gelada
  { base: .035, noise: 0, secondary: .1 }, //   5 Deserto
  { base: .2, noise: .3, secondary: .12 }, //   6 Pântano
  { base: .09, noise: 0, secondary: .15 }, //   7 Terras Vulcânicas
  { base: .28, noise: .4, secondary: .1 }, //   8 Bosque das Cerejeiras
  { base: .045, noise: .04, secondary: .12 }, // 9 Savana
];
