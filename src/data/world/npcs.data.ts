/**
 * [CAMADA 1 · DADOS] Aldeões, nomes, falas e mercadores viajantes.
 * Só dados: rotinas e diálogo estão em simulation/ai/NpcBehavior.ts e ui/panels/DialogBox.ts.
 */
import type { PersonPalette } from '../../contracts/entities.types';

export interface VillagerDef {
  /** "Nome, o Título" */
  name: string;
  pal: PersonPalette;
  /** falas em sequência ao conversar */
  lines: string[];
  /** ouro dado na primeira conversa completa (0 = nenhum) */
  gift: number;
  /** comentário extra se você possuir o item: o primeiro que bater vence */
  reacts?: [itemId: string, line: string][];
  /** índice da casa da vila onde mora (dorme à noite) */
  home: number;
  /** área onde trabalha de dia: [x0, z0, x1, z1] */
  work: [number, number, number, number];
  /** papel especial: guarda não dorme e leva lampião; bardo canta à tarde */
  role?: 'guard' | 'bard';
}

/** Moradores fixos de Ferrovale (a ordem importa: sorteios de posição usam o RNG global). */
export const VILLAGERS: VillagerDef[] = [
  {
    name: 'Aldrin, o Velho',
    pal: {
      body: '#6b4a2e',
      belt: '#3a2a1a',
      boot: '#3a2a1a',
      skin: '#e0b090',
      hair: '#cfcfcf',
      beard: '#cfcfcf',
      hs: 'bald',
      prop: 'cane',
    },
    lines: [
      'Ah, um jovem cavaleiro! Ferrovale já foi um forte, sabia?',
      'Dizem que o Corvo Negro forjou a primeira espada aqui mesmo.',
      'Cuide bem das suas botas, a estrada é longa.',
    ],
    gift: 0,
    reacts: [['lantern', 'Uma lanterna! Ótima para as noites em Ferrovale.']],
    home: 0,
    work: [-6, -3.5, -2, 0.5],
  },
  {
    name: 'Lyra, a Padeira',
    pal: {
      body: '#b3562d',
      belt: '#3a2a1a',
      boot: '#4a3020',
      skin: '#e8b58a',
      hair: '#3a2418',
      apron: '#f0e0b8',
      hs: 'bun',
      dress: 1,
      hat: 'scarf',
      hatc: '#f4ecd8',
    },
    lines: ['Bom dia! Acordo antes do sol para assar o pão.', 'O Tobias vende o meu pão, mas cobra caro demais!'],
    gift: 10,
    reacts: [['bread', 'Comprou pão? Espero que seja o meu, hein!']],
    home: 4,
    work: [3, 9.4, 8, 10.5],
  },
  {
    name: 'Corvin, o Guarda',
    pal: {
      body: '#8a96a6',
      belt: '#3a2a1a',
      boot: '#3a3a46',
      skin: '#e8b58a',
      hair: '#5a3418',
      helm: '#b4bfcb',
      plume: '#3a6ab0',
      cape: '#3a5a90',
      sword: 1,
      arm: 'mail',
      tab: '#3a5a90',
      prop: 'spear',
    },
    lines: ['Mantenho a paz na vila. Nada de confusão, entendeu?', 'Se ouvir lobos ao norte, me avise.'],
    gift: 0,
    reacts: [['armor', 'Essa armadura é digna da guarda!'], ['sword', 'Bela espada. Use com sabedoria.']],
    home: 6,
    work: [-19, 1.5, 19, 3.8],
    role: 'guard',
  },
  {
    name: 'Mira',
    pal: { body: '#3a8a5a', belt: '#2a3a1a', boot: '#4a3020', skin: '#e8b58a', hair: '#c8642a', hs: 'long', dress: 1 },
    lines: ['A Mirta faz poções incríveis, mas o cheiro...', 'Achei estas moedas no mercado. Fique com elas!'],
    gift: 25,
    reacts: [['hp', 'Uma poção de vida? Sábio da sua parte.']],
    home: 5,
    work: [-3, -3.5, 4, 0.5],
  },
  {
    name: 'Tomás, o Fazendeiro',
    pal: {
      body: '#a08a3a',
      belt: '#4a2f18',
      boot: '#4a3020',
      skin: '#e8b58a',
      hair: '#c8a040',
      hat: 'straw',
      hatc: '#e0c070',
    },
    lines: ['As colheitas foram boas este ano.', 'Traga maçãs do Tobias e faremos uma torta!'],
    gift: 0,
    reacts: [['apple', 'Essas maçãs parecem ótimas!']],
    home: 6,
    work: [-1, 5, 1, 16],
  },
  {
    name: 'Finn, o Bardo',
    pal: {
      body: '#7a3a8a',
      belt: '#2a1a0e',
      boot: '#2a1a0e',
      skin: '#e8b58a',
      hair: '#2a1a0e',
      hat: 'cap',
      hatc: '#c0392b',
      prop: 'lute',
    },
    lines: ['Lá lá lá... um herói entre nós!', 'Vou compor uma canção sobre você.'],
    gift: 15,
    home: 0,
    work: [-4, -3.5, 4, 0.5],
    role: 'bard',
  },
];

/** Áreas onde aldeões sem rotina passeiam: [x0, z0, x1, z1]. */
export const zones = [[-6, -3.5, 6, .5], [-19, 1.5, 19, 3.8], [-1, 5, 1, 16], [-8, 9.4, -3, 10.5], [3, 9.4, 8, 10.5]];

/** Praça onde todos se encontram à tarde. */
export const SOCIAL = [-5, -3.5, 5, .5];

/** Visual do Recrutador da Guilda dos Mercenários. */
export const RPAL = {
  body: '#4a3a2a',
  belt: '#c8a040',
  boot: '#2a1a0e',
  skin: '#c88a60',
  hair: '#2a1a0e',
  beard: '#3a2a1a',
  cape: '#3a5a8a',
  patch: 1,
  big: 1
};

/** Nomes e títulos sorteados para viajantes e comerciantes de postos. */
export const NMS = [
  'Brum',
  'Orla',
  'Tavo',
  'Nilda',
  'Garr',
  'Sela',
  'Doran',
  'Pip',
  'Hilda',
  'Korvo',
  'Mara',
  'Teo',
  'Ilsa',
  'Bram',
  'Vena',
  'Otto',
];
export const TIT = ['o Viajante', 'a Caçadora', 'o Lenhador', 'a Curandeira', 'o Peregrino', 'a Mineira', 'o Eremita'];

/** Tipos de posto comercial: [faixa, quem atende, saudação]. */
export const KINDS: [string, string, string][] = [
  ['EMPÓRIO', 'o Mercador', 'Bem-vindo, viajante! Veja o que tenho.'],
  ['ERVAS', 'a Herbalista', 'Ervas e poções frescas, chegue mais perto.'],
  ['ARMAS', 'o Armeiro', 'Aço bom para quem enfrenta cavernas.'],
  ['FEIRA', 'o Feirante', 'Tudo fresquinho, vai querer o quê?'],
  ['TROCAS', 'o Cambista', 'Compro e vendo de tudo, sem perguntas.'],
  ['RELÍQUIAS', 'o Antiquário', 'Relíquias de eras esquecidas. Nada aqui é barato.'],
];

/** Visuais de comerciantes de postos. */
export const PALS: PersonPalette[] = [
  {
    belt: '#2a1a0e',
    boot: '#3a2a1a',
    body: '#6a3f8a',
    apron: '#c9a8e0',
    hair: '#8a3a2a',
    skin: '#e8b58a',
    hs: 'long',
    dress: 1,
  },
  {
    belt: '#2a1a0e',
    boot: '#3a2a1a',
    body: '#5a7a3a',
    apron: '#f0e0b8',
    hair: '#5a3418',
    skin: '#dba077',
    beard: '#5a3418',
  },
  {
    belt: '#2a1a0e',
    boot: '#3a2a1a',
    body: '#8a5a2e',
    apron: '#d8c8a0',
    hair: '#9a9a9a',
    skin: '#e0b090',
    beard: '#9a9a9a',
    hs: 'bald',
  },
  {
    belt: '#2a1a0e',
    boot: '#3a2a1a',
    body: '#3a6a8a',
    apron: '#e8e4d8',
    hair: '#2a1a0e',
    skin: '#c88a60',
    hs: 'bun',
    dress: 1,
  },
];

/** Cores das faixas de barracas: [primária, secundária]. */
export const COLS: [string, string][] = [['#b3262d', '#f0e0b8'], ['#2f6fa0', '#e8e4d8'], ['#3a8a4a', '#f0e0b8'], ['#c8862a', '#6b4423']];

/** Dicas ditas por viajantes. */
export const LINES = [
  'Esta região é perigosa depois do anoitecer.',
  'Quanto mais longe da vila, mais fortes ficam os monstros.',
  'Aqui vendemos o que a vila não tem.',
  'Cuidado com os brutos: eles quase nunca saem sozinhos.',
  'Se estiver ferido, o pergaminho de retorno leva você de volta à praça.',
  'No Bosque Sombrio as criaturas saem à noite... e nunca estão sozinhas.',
  'Dizem que os santuários antigos abençoam quem os toca.',
  'Nunca confie num baú que sorri. Mímicos!',
  'Lobos caçam em bando nas florestas. Não corra em linha reta.',
  'Os antiquários vendem relíquias lendárias, se você tiver ouro.',
];

/** Mercadores viajantes (caravanas): faixa, itens fixos e multiplicador de preço. */
export const VK = [
  { t: 'ARMEIRO', ids: ['blade', 'tower', 'mail', 'stE'], m: 1.3 },
  { t: 'ALQUIMISTA', ids: ['hp', 'hp2', 'tonic', 'speed', 'bomb', 'herb'], m: 0.9 },
  { t: 'ANTIQUÁRIO', ids: [], m: 1.15 },
  { t: 'MASCATE', ids: ['ore', 'pelt', 'silk', 'bone', 'gem', 'scroll'], m: 1 },
];
