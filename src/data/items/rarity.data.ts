/**
 * [CAMADA 1 · DADOS] Raridade: rótulos e cores por nível (índice = Rarity).
 * Catálogo declarativo: só dados, nenhuma lógica. Para adicionar um item, acrescente uma entrada
 * (ícone = linhas de pixels; ver PixelIcon em contracts/items.types.ts).
 */
export const RARITY_NAMES = ['', 'RARO', 'ÉPICO', 'LENDÁRIO'] as const;
export const RARITY_COLORS = ['', '#7cc0ff', '#c89aff', '#ffc850'] as const;
