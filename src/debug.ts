// @ts-nocheck — ferramenta de desenvolvimento; não faz parte do jogo.
import { bus } from './core/EventBus';
import { gameLoop } from './core/GameLoop';
import { store } from './core/GameStore';
import { save } from './core/SaveManager';
import { updChunks } from './presentation/ChunkRenderer';
import { MON, mkMon } from './simulation/ai/BehaviorRunner';
import { attackFacing, kill } from './simulation/combat/CombatSystem';
import { give, own } from './simulation/inventory/InventorySystem';
import { useById } from './simulation/inventory/InventorySystem';
import { shops } from './simulation/inventory/ItemCatalog';
import { CAVES, enterDungeon, exitD, inD } from './simulation/world/Dungeon';
import { openShop } from './ui/panels/ShopPanel';

/** Expõe `window.__ferrovale` para inspeção e testes automatizados. */
export function installDebugHandle() {
  window.__ferrovale = {
    store, bus, gameLoop, own, MON, CAVES, shops,
    get inDungeon() { return !!inD; },
    teleport(x, z) { store.playerX = store.camX = x; store.playerZ = store.camZ = z; updChunks(1); },
    spawn(ty, dx = 1.5, dz = 0) { const x = store.playerX + dx, z = store.playerZ + dz; return mkMon(ty, { x, z, lv: 1, roam: 1 }, x, z); },
    attack: attackFacing, kill, give, use: useById, save, enterDungeon, exitDungeon: exitD, openShop,
  };
}
