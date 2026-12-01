/**
 * [CAMADA 1 · DADOS] Armas: espadas, adaga, cajado, machado.
 * Catálogo declarativo: só dados, nenhuma lógica. Para adicionar um item, acrescente uma entrada
 * (ícone = linhas de pixels; ver PixelIcon em contracts/items.types.ts).
 */
import type { ItemDef, ProsCons, WeaponStats } from '../../contracts/items.types';

export const WEAPONS: ItemDef[] = [
  {
    id: 'sword',
    n: 'Espada de Ferro',
    d: 'Lâmina afiada',
    p: 120,
    g: 1,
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
    },
  },
  {
    id: 'dagger',
    n: 'Adaga Sombria',
    d: 'Arma leve · 15% de chance de sangramento (3s, 25% do seu dano a cada 0.5s)',
    p: 300,
    g: 1,
    q: 1,
    icon: { rows: ['....k', '...kw', '..kwg', '.kwgk', 'kygk.', 'kyk..', 'bk...', 'kk...'] },
  },
  {
    id: 'staff',
    n: 'Cajado de Centelha',
    d: 'Arma à distância · dispara um projétil mágico de longo alcance',
    p: 380,
    g: 1,
    q: 1,
    icon: {
      rows: [
        '....kkk.',
        '...kEwEk',
        '...kEEEk',
        '....kkk.',
        '....kb..',
        '...kbk..',
        '...kbk..',
        '..kbk...',
        '..kbk...',
        '.kbk....',
        '.kbk....',
        'kbk.....',
        'kk......',
      ],
      pal: { E: '#5ab8ff' },
    },
  },
  {
    id: 'axe',
    n: 'Machado do Carrasco',
    d: 'Arma pesada · dano alto, golpe lento · 20% de chance de atordoar (1s) monstros comuns',
    p: 520,
    g: 1,
    q: 1,
    icon: {
      rows: [
        '..kkk...',
        '.kgwgk..',
        'kgwwggk.',
        'kgwggbk.',
        'kggggbk.',
        '.kkk.bk.',
        '.....bk.',
        '.....bk.',
        '.....bk.',
        '.....bk.',
        '.....yk.',
        '.....kk.',
      ],
    },
  },
  {
    id: 'blade',
    n: 'Montante de Aço',
    d: 'Arma pesada',
    p: 650,
    q: 1,
    icon: { tintOf: 'sword', color: '#6ab8ff', alpha: 0.4 },
  },
];

/** Atributos de combate (fonte única: usados no combate, na ficha e nas comparações). */
export const WEAPON_STATS: Record<string, WeaponStats> = {
  sword: { d: 4, cd: 0.5 },
  dagger: { d: 3, cd: 0.5 },
  staff: { d: 5, cd: 0.6, rng: 1 },
  axe: { d: 9, cd: 0.68 },
  blade: { d: 9, cd: 0.55 },
};

/** Vantagens e limitações reais exibidas no painel de detalhes. */
export const WEAPON_PROS: Record<string, ProsCons> = {
  sword: [['equilibrada, 2 golpes/s'], ['sem efeito especial']],
  dagger: [['15% de chance de sangramento (rende em lutas longas)'], ['menor dano por golpe']],
  staff: [['ataca à distância'], ['acerta um alvo por vez', 'empurra pouco']],
  axe: [
    ['maior dano por golpe', '20% de chance de atordoar monstros comuns', 'empurra forte'],
    ['o golpe mais lento'],
  ],
  blade: [['dano alto com boa velocidade'], ['sem efeito especial']],
};
