/**
 * [CAMADA 1 · DADOS] Lojas fixas de Ferrovale. A ordem dos itens define a ordem do catálogo geral.
 * `rec`: receitas de forja oferecidas (ver data/items/forge.data.ts).
 */
import type { PersonPalette } from '../../contracts/entities.types';

export interface ShopDef {
  name: string;
  tag?: string;
  who: string;
  buyM: number;
  sellM: number;
  cx: number;
  cz?: number;
  fz?: number;
  hw: number;
  hi: string;
  pal?: PersonPalette;
  cols?: [string, string];
  items: string[];
  rec?: 'smith' | 'alchemy';
}

export const VILLAGE_SHOPS: ShopDef[] = [
  {
    name: 'FORJA DO CORVO NEGRO',
    who: 'o Ferreiro',
    buyM: 1,
    sellM: 0.5,
    cx: 0,
    fz: -5.8,
    hw: 4.1,
    hi: 'Bem-vindo, cavaleiro! Aço forjado no fogo do Corvo Negro.',
    items: ['sword', 'shield', 'armor', 'staff', 'axe', 'dagger', 'thorns'],
    rec: 'smith',
  },
  {
    name: 'POÇÕES DA MIRTA',
    tag: 'POÇÕES',
    who: 'a Alquimista',
    buyM: 1.2,
    sellM: 0.4,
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
      hatc: '#4a2a6a',
    },
    cols: ['#7a3fa0', '#e8d0f0'],
    items: ['hp', 'speed', 'herb', 'amulet', 'bomb', 'barrier', 'antid', 'skscroll', 'smoke'],
    rec: 'alchemy',
  },
  {
    name: 'MERCEARIA DO TOBIAS',
    tag: 'MERCEARIA',
    who: 'o Tobias',
    buyM: 0.85,
    sellM: 0.6,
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
      hs: 'short',
    },
    cols: ['#b3262d', '#f0e0b8'],
    items: ['bread', 'apple', 'lantern', 'scroll'],
  },
];
