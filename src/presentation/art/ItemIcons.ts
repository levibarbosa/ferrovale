// @ts-nocheck — canvases anexados a objetos de item legados.
import type { PixelIcon, TintedIcon } from '../../contracts/items.types';
import { ITEM_DEFS } from '../../data/items/index';
import { art, tint } from './PixelCanvas';
import { INV, ITEMS } from '../../simulation/inventory/ItemCatalog';

/**
 * Ícones de itens: desenha a pixel art declarada em data/items e anexa ao objeto do item
 * `c` (canvas, usado em sprites 3D) e `u` (data URL, usado em <img> da interface).
 */

/** Paleta base dos ícones: k contorno · w branco · g cinza · y ouro · b madeira · r vermelho. */
export const P = {
  k: '#1c1410',
  w: '#e6ecf2',
  g: '#9aa6b4',
  y: '#f4c542',
  b: '#6b4423',
  r: '#b3262d',
};

const cache = new Map<string, HTMLCanvasElement>();

/** Canvas do ícone de um item (desenhado uma vez e reaproveitado). */
export function iconOf(id: string): HTMLCanvasElement {
  let c = cache.get(id);
  if (c) return c;
  const icon = ITEM_DEFS[id].icon;
  if ('tintOf' in icon) {
    const t = icon as TintedIcon;
    c = tint(iconOf(t.tintOf), t.color, t.alpha);
  } else {
    const px = icon as PixelIcon;
    c = art(px.rows, px.pal ? { ...P, ...px.pal } : P);
  }
  cache.set(id, c);
  return c;
}

/** Anexa canvas e data URL a todos os itens do catálogo (chamar após buildCatalog). */
export function decorateItemIcons() {
  for (const i of INV) {
    i.c = iconOf(i.id);
    i.u = i.c.toDataURL();
  }
  for (const id in ITEMS) if (!ITEMS[id].u) {
    ITEMS[id].c = iconOf(id);
    ITEMS[id].u = ITEMS[id].c.toDataURL();
  }
}
