import { HUD_TEMPLATE, FADE_TEMPLATE } from './hud/HudController';
import { DIALOG_TEMPLATE } from './panels/DialogBox';
import { SHOP_TEMPLATE } from './panels/ShopPanel';
import { CHARACTER_TEMPLATE } from './panels/CharacterPanel';
import { PAUSE_TEMPLATE } from './panels/PausePanel';
import { BAG_TEMPLATE } from './inventory/BackpackGrid';
import { MAP_TEMPLATE } from './panels/MapPanel';

/**
 * Monta a marcação estática da interface dentro do container raiz, na mesma ordem
 * do documento original (a ordem define o empilhamento entre elementos de mesmo z-index).
 */
export function mountLayout(root: HTMLElement): void {
  root.insertAdjacentHTML(
    'beforeend',
    [HUD_TEMPLATE, DIALOG_TEMPLATE, SHOP_TEMPLATE, CHARACTER_TEMPLATE, PAUSE_TEMPLATE, BAG_TEMPLATE, MAP_TEMPLATE, FADE_TEMPLATE].join('\n'),
  );
}
