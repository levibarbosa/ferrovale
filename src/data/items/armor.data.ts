/**
 * [CAMADA 1 · DADOS] Escudos, armaduras e acessórios.
 * Catálogo declarativo: só dados, nenhuma lógica. Para adicionar um item, acrescente uma entrada
 * (ícone = linhas de pixels; ver PixelIcon em contracts/items.types.ts).
 */
import type { DefenseStats, EquipSlot, ItemDef, ProsCons } from '../../contracts/items.types';

export const ARMOR: ItemDef[] = [
  {
    id: 'shield',
    n: 'Escudo do Corvo',
    d: 'Madeira e aço',
    p: 90,
    g: 1,
    icon: {
      rows: [
        'kkkkkkkkkk',
        'kyyyyyyyyk',
        'kyrrwwrryk',
        'kyrrwwrryk',
        'kywwwwwwyk',
        'kyrrwwrryk',
        '.kyrwwryk.',
        '.kyrwwryk.',
        '..kyrryk..',
        '...kyyk...',
        '....kk....',
      ],
    },
  },
  {
    id: 'thorns',
    n: 'Escudo de Espinhos',
    d: 'Devolve ao atacante 25% do dano de cada golpe corpo a corpo que você recebe',
    p: 480,
    g: 1,
    q: 1,
    icon: {
      rows: [
        'k.kkkkkk.k',
        'kkGGGGGGkk',
        'kGGwGGwGGk',
        'kGwGGGGwGk',
        'kGGGyyGGGk',
        'kGwGGGGwGk',
        '.kGGwwGGk.',
        '.kGGGGGGk.',
        '..kGGGGk..',
        '...kGGk...',
        '....kk....',
      ],
      pal: { G: '#3f7a3a' },
    },
  },
  {
    id: 'tower',
    n: 'Escudo Torre',
    d: 'Escudo pesado',
    p: 600,
    q: 1,
    icon: { tintOf: 'shield', color: '#3a5aa0', alpha: 0.5 },
  },
  {
    id: 'armor',
    n: 'Armadura de Placas',
    d: 'Aço polido',
    p: 220,
    g: 1,
    icon: {
      rows: [
        '..kk....kk..',
        '.kwwk..kwwk.',
        '.kwgkkkkgwk.',
        '.kwggggggwk.',
        '.kwggyyggwk.',
        '.kwgyyyygwk.',
        '.kwggyyggwk.',
        '.kwggggggwk.',
        '.kbbbbbbbbk.',
        '..kwggggwk..',
        '...kkkkkk...',
      ],
    },
  },
  {
    id: 'mail',
    n: 'Cota de Mithril',
    d: 'Malha leve e resistente',
    p: 900,
    q: 1,
    icon: { tintOf: 'armor', color: '#9ae0ff', alpha: 0.4 },
  },
  {
    id: 'amulet',
    n: 'Amuleto do Corvo',
    d: 'Pedra azul · +12% velocidade',
    p: 150,
    icon: {
      rows: ['.k....k.', '..k..k..', '...kk...', '..kyyk..', '.kyuuyk.', '.kyuuyk.', '..kyyk..', '...kk...'],
      pal: { u: '#5a8aff' },
    },
  },
];

export const DEFENSE_STATS: Record<string, DefenseStats> = {
  shield: { h: 3, b: 1 },
  thorns: { h: 8, b: 1 },
  tower: { h: 11, b: 2 },
  armor: { h: 6, b: 1 },
  mail: { h: 20, b: 2 },
};

export const ARMOR_PROS: Record<string, ProsCons> = {
  shield: [['barato'], ['pouca vida']],
  thorns: [['devolve 25% do dano corpo a corpo recebido'], ['bloqueio 1']],
  tower: [['muita vida e bloqueio 2'], ['sem efeito especial']],
  armor: [['bloqueio 1'], ['pouca vida']],
  mail: [['muita vida e bloqueio 2'], ['sem efeito especial']],
  amulet: [['+12% de velocidade (mais com evolução)'], []],
};

/** Espaços de equipamento: [espaço, rótulo, itens que cabem nele (ordem = ordem de troca)]. */
export const EQUIP_SLOTS: [EquipSlot, string, string[]][] = [
  ['w', 'ARMA', ['sword', 'dagger', 'staff', 'axe', 'blade']],
  ['s', 'ESCUDO', ['shield', 'thorns', 'tower']],
  ['a', 'ARMADURA', ['armor', 'mail']],
  ['c', 'ACESSÓRIO', ['amulet']],
];
