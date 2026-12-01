/**
 * [CAMADA 1 · DADOS] Consumíveis e ferramentas usáveis.
 * Catálogo declarativo: só dados, nenhuma lógica. Para adicionar um item, acrescente uma entrada
 * (ícone = linhas de pixels; ver PixelIcon em contracts/items.types.ts).
 */
import type { ItemDef } from '../../contracts/items.types';

export const CONSUMABLES: ItemDef[] = [
  {
    id: 'hp',
    n: 'Poção de Vida',
    d: 'Restaura 30% da vida',
    p: 25,
    s: 1,
    icon: { rows: ['..kbbk..', '..kwwk..', '.kwrrrk.', 'kwrrrrrk', 'krrrrrrk', 'krrrrrrk', '.kkrrkk.', '..kkkk..'] },
  },
  {
    id: 'speed',
    n: 'Elixir de Vigor',
    d: 'Tecla Q · corrida por 8s',
    p: 40,
    s: 1,
    icon: {
      rows: ['..kbbk..', '..kwwk..', '.kwrrrk.', 'kwrrrrrk', 'krrrrrrk', 'krrrrrrk', '.kkrrkk.', '..kkkk..'],
      pal: { w: '#bcd4ff', r: '#3a6ad0' },
    },
  },
  {
    id: 'herb',
    n: 'Ervas Curativas',
    d: 'Cura veneno · 10% da vida',
    p: 8,
    s: 1,
    icon: {
      rows: ['..n..n..', '.nnn.nn.', '.nnnnnn.', '..nnnn..', '...bb...', '...yy...', '...bb...'],
      pal: { n: '#4a9a3a' },
    },
  },
  {
    id: 'bomb',
    n: 'Bomba Alquímica',
    d: 'Explode em área · dano 8 + 150% do seu dano',
    p: 35,
    s: 1,
    icon: {
      rows: ['....y...', '...yk...', '..kkkk..', '.kkwkkk.', 'kkwkkkkk', 'kkkkkkkk', '.kkkkkk.', '..kkkk..'],
      pal: { k: '#4a4a5a' },
    },
  },
  {
    id: 'barrier',
    n: 'Elixir de Barreira',
    d: 'Escudo azul de 30% da vida máxima por 15s',
    p: 70,
    s: 1,
    icon: {
      rows: ['..kkk...', '...k....', '..kwk...', '.kCCCk..', 'kCCwCCk.', 'kCwCCCk.', 'kCCCCCk.', '.kkkkk..'],
      pal: { C: '#5ad8ff' },
    },
  },
  {
    id: 'antid',
    n: 'Antídoto Concentrado',
    d: 'Cura o veneno e dá imunidade a veneno por 45s',
    p: 30,
    s: 1,
    icon: {
      rows: ['..kkk...', '...k....', '..kwk...', '.kGGGk..', 'kGGwGGk.', 'kGwGGGk.', 'kGGGGGk.', '.kkkkk..'],
      pal: { G: '#9af05a' },
    },
  },
  {
    id: 'skscroll',
    n: 'Pergaminho do Esqueleto',
    d: 'Invoca um esqueleto aliado por 30s que atrai e ataca inimigos',
    p: 55,
    s: 1,
    icon: {
      rows: ['.kkkkkk.', 'kwwwwwwk', 'kwkwkwwk', 'kwwwwwwk', 'kwkkwwwk', 'kwwwwwwk', '.kkkkkk.'],
      pal: { w: '#e8e0c8' },
    },
  },
  {
    id: 'smoke',
    n: 'Bomba de Fumaça',
    d: 'Cega inimigos próximos por 4s: eles erram os ataques',
    p: 45,
    s: 1,
    icon: {
      rows: ['...ww...', '..w.w...', '...kk...', '.kGGGk..', 'kGwGGGk.', 'kGGGGGk.', 'kGGGGGk.', '.kkkkk..'],
      pal: { w: '#c8c8d0', G: '#8a8a94' },
    },
  },
  {
    id: 'bread',
    n: 'Pão Fresco',
    d: 'Restaura 15% da vida',
    p: 5,
    s: 1,
    icon: {
      rows: ['..kkkkkk..', '.kooooook.', 'kooppooook', 'kooooppook', '.kooooook.', '..kkkkkk..'],
      pal: { o: '#c8863a', p: '#e8c890' },
    },
  },
  {
    id: 'apple',
    n: 'Maçã Vermelha',
    d: 'Restaura 10% da vida',
    p: 3,
    s: 1,
    icon: {
      rows: ['...kn...', '.kkrrkk.', 'krrrrrrk', 'krwrrrrk', 'krrrrrrk', 'krrrrrrk', '.krrrrk.', '..kkkk..'],
      pal: { n: '#4a9a3a' },
    },
  },
  {
    id: 'lantern',
    n: 'Lanterna',
    d: 'Clique no ícone: liga/desliga',
    p: 45,
    icon: {
      rows: ['...kk...', '..kkkk..', '.kyyyyk.', '.kyLLyk.', '.kyLLyk.', '.kyyyyk.', '..kkkk..', '..kbbk..'],
      pal: { L: '#fff2b0' },
    },
  },
  {
    id: 'scroll',
    n: 'Pergaminho de Retorno',
    d: 'Leva você à sua casa (ou à praça)',
    p: 60,
    s: 1,
    icon: {
      rows: [
        '..kkkkkkk.',
        'kppppppppk',
        '.kpkkkkpk.',
        '.kppppppk.',
        '.kpkkkkpk.',
        '.kppppppk.',
        'kppppppppk',
        '..kkkkkkk.',
      ],
      pal: { p: '#e8d5a8' },
    },
  },
  {
    id: 'hp2',
    n: 'Poção Maior',
    d: 'Restaura 60% da vida',
    p: 40,
    s: 1,
    icon: {
      rows: ['..kbbk..', '..kwwk..', '.kwrrrk.', 'kwrrrrrk', 'krrrrrrk', 'krrrrrrk', '.kkrrkk.', '..kkkk..'],
      pal: { r: '#e0409a' },
    },
  },
  {
    id: 'tonic',
    n: 'Tônico de Fúria',
    d: '+50% de dano por 30s',
    p: 45,
    s: 1,
    icon: {
      rows: ['..kbbk..', '..kwwk..', '.kwrrrk.', 'kwrrrrrk', 'krrrrrrk', 'krrrrrrk', '.kkrrkk.', '..kkkk..'],
      pal: { r: '#e08a20' },
    },
  },
  {
    id: 'hstone',
    n: 'Pedra do Lar',
    d: 'Leva você à sua base · recarga 90s',
    p: 0,
    icon: {
      rows: ['..kkkk..', '.kBBBBk.', 'kBwBBBBk', 'kBBkkBBk', 'kBkyykBk', 'kBBkkBBk', '.kBBBBk.', '..kkkk..'],
      pal: { B: '#3a6ab0' },
    },
  },
];

/** Itens que entram sozinhos na barra rápida quando você os obtém (ordem de prioridade). */
export const HOTBAR_ELIGIBLE: string[] = [
  'hp',
  'hp2',
  'herb',
  'bread',
  'apple',
  'speed',
  'tonic',
  'bomb',
  'scroll',
  'lantern',
  'barrier',
  'antid',
  'skscroll',
  'smoke',
  'hstone',
];
