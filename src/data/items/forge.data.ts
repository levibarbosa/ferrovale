/**
 * [CAMADA 1 · DADOS] Forja: melhorias +1..+3 e receitas das lojas com forja.
 * Catálogo declarativo: só dados, nenhuma lógica. Para adicionar um item, acrescente uma entrada
 * (ícone = linhas de pixels; ver PixelIcon em contracts/items.types.ts).
 */
import type { ForgeUpgrade, RecipeDef } from '../../contracts/items.types';

/** Melhorias por item: [nome, material principal, texto do bônus]. */
export const FORGE_UPGRADES: Record<string, ForgeUpgrade> = {
  staff: ['Cajado', 'tome', '+2 dano'],
  axe: ['Machado', 'bone', '+2 dano'],
  dagger: ['Adaga', 'fang', '+2 dano'],
  thorns: ['Escudo de Espinhos', 'fang', '+2 vida'],
  sword: ['Espada', 'bone', '+2 dano'],
  shield: ['Escudo', 'fang', '+2 vida'],
  armor: ['Armadura', 'wing', '+3 vida'],
  blade: ['Montante', 'bone', '+2 dano'],
  tower: ['Escudo Torre', 'fang', '+2 vida'],
  mail: ['Cota de Mithril', 'wing', '+3 vida'],
};

/** Ouro por nível de melhoria (+1, +2, +3). */
export const FORGE_GOLD = [80, 200, 450];

/** Receitas do ferreiro/armeiro: melhorar o equipado (ou o básico) e forjar relíquias. */
export const SMITH_RECIPES: RecipeDef[] = [
  { kind: 'upgrade', slot: 'w', fallback: 'sword' },
  { kind: 'upgrade', slot: 's', fallback: 'shield' },
  { kind: 'upgrade', slot: 'a', fallback: 'armor' },
  { kind: 'craft', id: 'vamp', mats: { pelt: 4, fang: 4, gem: 1 }, gold: 300 },
  { kind: 'craft', id: 'boots', mats: { silk: 4, wing: 4, gem: 1 }, gold: 320 },
];

/** Receitas da alquimista/herbalista. */
export const ALCHEMY_RECIPES: RecipeDef[] = [
  { kind: 'craft', id: 'hp2', mats: { herb: 2, goo: 2 }, gold: 15 },
  { kind: 'craft', id: 'tonic', mats: { wing: 2, bone: 1, herb: 1 }, gold: 25 },
  { kind: 'craft', id: 'bomb', mats: { goo: 2, ore: 1 }, gold: 10 },
  { kind: 'craft', id: 'speed', mats: { ecto: 1, herb: 1 }, gold: 8 },
  { kind: 'craft', id: 'hp', mats: { silk: 1, herb: 1 }, gold: 4 },
];
