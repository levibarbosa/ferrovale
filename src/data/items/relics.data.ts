/**
 * [CAMADA 1 · DADOS] Relíquias: efeitos passivos, basta carregá-las.
 * Catálogo declarativo: só dados, nenhuma lógica. Para adicionar um item, acrescente uma entrada
 * (ícone = linhas de pixels; ver PixelIcon em contracts/items.types.ts).
 */
import type { ItemDef } from '../../contracts/items.types';

export const RELICS: ItemDef[] = [
  {
    id: 'belt',
    n: 'Cinto do Colecionador',
    d: 'Raro · +2 espaços na barra e atrai itens caídos de longe',
    p: 520,
    r: 1,
    icon: { rows: ['kkkkkkkkkk', 'kbbbbbbbbk', 'kbyyybbbbk', 'kbykybbbbk', 'kbyyybbbbk', 'kbbbbbbbbk', 'kkkkkkkkkk'] },
  },
  {
    id: 'hglass',
    n: 'Ampulheta Arcana',
    d: 'Épico · recarga da Pedra do Lar cai de 90s para 45s e mercenários caídos voltam em 20s (em vez de 25s)',
    p: 980,
    r: 2,
    icon: {
      rows: ['kkkkkkk', 'kbbbbbk', '.kyyyk.', '..kyk..', '...k...', '..kwk..', '.kwywk.', 'kbbbbbk', 'kkkkkkk'],
      pal: { w: '#9ad0ff' },
    },
  },
  {
    id: 'brooch',
    n: 'Broche do Vampiro Ancião',
    d: 'Lendário · cada acerto crítico restaura 5% da vida máxima',
    p: 1600,
    r: 3,
    icon: {
      rows: ['..kkkk..', '.kyyyyk.', 'kyRRRRyk', 'kyRwRRyk', 'kyRRRRyk', '.kyyyyk.', '..kRRk..', '...kk...'],
      pal: { R: '#a0102a' },
    },
  },
  {
    id: 'vamp',
    n: 'Anel Vampírico',
    d: 'Raro · cada abate cura 3% da vida máxima (mínimo 2)',
    p: 420,
    r: 1,
    icon: {
      rows: ['...RR...', '..RwRR..', '..kRRk..', '.yk..ky.', 'y......y', 'y......y', '.y....y.', '..yyyy..'],
      pal: { R: '#d0203a' },
    },
  },
  {
    id: 'boots',
    n: 'Botas Aladas',
    d: 'Raro · +15% de velocidade',
    p: 460,
    r: 1,
    icon: {
      rows: ['..kkk...', '..kbbk..', '..kbbk.W', '..kbbkWW', '.kkbbkkW', '.kbbbbbk', 'kwbbbbbk', 'kkkkkkkk'],
      pal: { W: '#eef2f6' },
    },
  },
  {
    id: 'heart',
    n: 'Coração de Golem',
    d: 'Épico · +10% de vida máxima (mínimo +10)',
    p: 900,
    r: 2,
    icon: {
      rows: ['.kk..kk.', 'kHHkkHHk', 'kHwHHHHk', 'kHHHHHHk', '.kHHHHk.', '..kHHk..', '...kk...'],
      pal: { H: '#40d8ff' },
    },
  },
  {
    id: 'rune',
    n: 'Lâmina Rúnica',
    d: 'Épico · +3 de dano e chance de crítico de 5% para 20%',
    p: 1050,
    r: 2,
    icon: {
      rows: [
        '...kk...',
        '..kwgk..',
        '..kwgk..',
        '..kwgk..',
        '..kwgk..',
        '..kwgk..',
        '..kwgk..',
        '.kkwgkk.',
        '.kyyyyk.',
        '..kbbk..',
        '..kbbk..',
        '..kyyk..',
        '...kk...',
      ],
      pal: { w: '#e4c8ff', g: '#8a40e0' },
    },
  },
  {
    id: 'phoenix',
    n: 'Pena de Fênix',
    d: 'Lendário · revive uma vez ao cair',
    p: 1400,
    r: 3,
    s: 1,
    icon: {
      rows: ['......kF', '....kFFk', '...kFOk.', '..kFOk..', '.kFOk...', '.kOk....', 'kOk.....', 'kk......'],
      pal: { F: '#ff7020', O: '#ffd040' },
    },
  },
  {
    id: 'crown',
    n: 'Coroa do Rei Caído',
    d: 'Lendário · +25% de ouro e XP',
    p: 2000,
    r: 3,
    icon: {
      rows: ['y...y...y', 'yy.yyy.yy', 'yyyyyyyyy', 'yRyyGyyRy', 'yyyyyyyyy', 'kkkkkkkkk'],
      pal: { R: '#d0203a', G: '#40c060' },
    },
  },
];
