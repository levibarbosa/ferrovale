/**
 * [CAMADA 1 · DADOS] Onde cada item é obtido (texto do compêndio).
 * Catálogo declarativo: só dados, nenhuma lógica. Para adicionar um item, acrescente uma entrada
 * (ícone = linhas de pixels; ver PixelIcon em contracts/items.types.ts).
 */
export const ITEM_SOURCES: Record<string, string> = {
  stE: 'Elites, Cavaleiros Negros, chefes e mímicos',
  stL: 'Chefes e elites (muito rara)',
  sword: 'Forja do Corvo Negro (vila)',
  shield: 'Forja do Corvo Negro (vila)',
  armor: 'Forja do Corvo Negro (vila)',
  hp: 'Poções da Mirta · forja de poções',
  speed: 'Poções da Mirta · forja de poções',
  herb: 'Poções da Mirta',
  amulet: 'Poções da Mirta',
  bomb: 'Poções da Mirta · forja',
  bread: 'Mercearia do Tobias',
  apple: 'Mercearia do Tobias',
  lantern: 'Mercearia do Tobias',
  scroll: 'Mercearia do Tobias · caravanas',
  gem: 'Baús, chefes, elites e monstros fortes',
  hp2: 'Forja de poções · caravanas',
  tonic: 'Forja de poções · caravanas',
  blade: 'Postos distantes · caravanas',
  tower: 'Postos distantes · caravanas',
  mail: 'Postos distantes · caravanas',
  vamp: 'Chefes, baús, antiquários · forjável',
  boots: 'Chefes, baús, antiquários · forjável',
  heart: 'Chefes, baús, mímicos, antiquários',
  rune: 'Chefes, baús, mímicos, antiquários',
  phoenix: 'Chefes, baús, mímicos, antiquários',
  crown: 'Chefes, baús, mímicos, antiquários',
};
