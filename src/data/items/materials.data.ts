/**
 * [CAMADA 1 · DADOS] Materiais de monstros, gemas e pedras de evolução.
 * Catálogo declarativo: só dados, nenhuma lógica. Para adicionar um item, acrescente uma entrada
 * (ícone = linhas de pixels; ver PixelIcon em contracts/items.types.ts).
 */
import type { ItemDef } from '../../contracts/items.types';

export const MATERIALS: ItemDef[] = [
  {
    id: 'gem',
    n: 'Gema Rubra',
    d: 'Rara · usada na forja final',
    p: 60,
    s: 1,
    icon: {
      rows: ['...kk...', '..kRRk..', '.kRwRRk.', 'kRRRRRRk', '.kRRRRk.', '..kRRk..', '...kk...'],
      pal: { R: '#e0407a' },
    },
  },
  {
    id: 'wing',
    n: 'Asa de Morcego',
    d: 'Drop de morcego',
    p: 10,
    s: 1,
    icon: { rows: ['kk....kk', 'kpkkkkpk', '.kppppk.', '..kppk..', '...kk...'], pal: { p: '#7a5a9a' } },
  },
  {
    id: 'bone',
    n: 'Osso Antigo',
    d: 'Drop de esqueleto',
    p: 14,
    s: 1,
    icon: { rows: ['kk....kk', 'kwk..kwk', '.kwkkwk.', '..kwwk..', '.kwkkwk.', 'kwk..kwk', 'kk....kk'] },
  },
  {
    id: 'ore',
    n: 'Minério Bruto',
    d: 'Drop de bruto',
    p: 35,
    s: 1,
    icon: { rows: ['..kkk...', '.kgggk..', 'kgwggnk.', 'kggggnk.', '.kknnk..'], pal: { n: '#5a6470' } },
  },
  {
    id: 'goo',
    n: 'Gosma Viscosa',
    d: 'Drop de slime',
    p: 8,
    s: 1,
    icon: {
      rows: ['..kkkk..', '.kgggnk.', 'kgggggnk', 'kgwgggnk', 'kgggggnk', '.kkkkkk.'],
      pal: { g: '#5fc95a', n: '#2d7a3a' },
    },
  },
  {
    id: 'fang',
    n: 'Presa de Goblin',
    d: 'Drop de goblin',
    p: 16,
    s: 1,
    icon: { rows: ['..kk..', 'kwwwk.', 'kwwwk.', '.kwwk.', '.kwwk.', '..kwk.', '..kk..'] },
  },
  {
    id: 'silk',
    n: 'Seda de Aranha',
    d: 'Drop de aranha',
    p: 12,
    s: 1,
    icon: {
      rows: ['..kkkk..', '.kwwwwk.', 'kwgwwgwk', 'kwwggwwk', 'kwgwwgwk', '.kwwwwk.', '..kkkk..'],
      pal: { w: '#eef2f6', g: '#b8c2cc' },
    },
  },
  {
    id: 'pelt',
    n: 'Pele de Lobo',
    d: 'Drop de lobo',
    p: 18,
    s: 1,
    icon: {
      rows: ['.kk..kk.', 'kBBkkBBk', 'kBLBBBBk', 'kBBBBLBk', '.kBBBBk.', '..kBBk..', '...kk...'],
      pal: { B: '#7a7a86', L: '#a8a8b4' },
    },
  },
  {
    id: 'tome',
    n: 'Tomo Profano',
    d: 'Drop de cultista',
    p: 30,
    s: 1,
    icon: {
      rows: ['kkkkkkkk', 'kPPPPPPk', 'kPyPPyPk', 'kPPrrPPk', 'kPPrrPPk', 'kPyPPyPk', 'kPPPPPPk', 'kkkkkkkk'],
      pal: { P: '#3a2050' },
    },
  },
  {
    id: 'ecto',
    n: 'Ectoplasma',
    d: 'Drop de fantasma',
    p: 20,
    s: 1,
    icon: {
      rows: ['...kk...', '..kEEk..', '.kEwEEk.', 'kEEEEEEk', 'kEEwEEEk', '.kEEEEk.', '..kkkk..'],
      pal: { E: '#9ae0ff' },
    },
  },
  {
    id: 'stE',
    n: 'Pedra de Ascensão',
    d: 'Épica · evolui equipamentos (Ev 1 a 3)',
    p: 250,
    s: 1,
    r: 2,
    icon: {
      rows: ['..kkkk..', '.kPPwPk.', 'kPPwPPPk', 'kPPPPPPk', 'kPPPPPPk', '.kPPPPk.', '..kkkk..'],
      pal: { w: '#f0d8ff', P: '#a050e0' },
    },
  },
  {
    id: 'stL',
    n: 'Pedra Astral',
    d: 'Lendária · evolução máxima (Ev 4 e 5)',
    p: 900,
    s: 1,
    r: 3,
    icon: {
      rows: ['...kk...', '..kPPk..', '.kPwPPk.', 'kPwPPPPk', '.kPPPPk.', '..kPPk..', '...kk...'],
      pal: { w: '#fff6c0', P: '#f0b020' },
    },
  },
];

/** Nomes curtos usados em receitas ("Minério 2/4"). */
export const MATERIAL_SHORT_NAMES: Record<string, string> = {
  ore: 'Minério',
  bone: 'Osso',
  fang: 'Presa',
  wing: 'Asa',
  goo: 'Gosma',
  gem: 'Gema',
  herb: 'Erva',
  silk: 'Seda',
  pelt: 'Pele',
  tome: 'Tomo',
  ecto: 'Ecto',
  stE: 'Ascensão',
  stL: 'Astral',
};
