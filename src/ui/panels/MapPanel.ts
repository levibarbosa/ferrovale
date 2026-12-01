// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { keys } from '../../core/InputManager';
import { CFG, cfgSave } from '../../core/SaveManager';
import { BIO } from '../../data/world/biomes.data';
import { THN } from '../../data/world/dungeons.data';
import { G } from '../../presentation/art/PixelCanvas';
import { AU } from '../../presentation/audio/SynthAudioEngine';
import { stop } from '../../simulation/physics/MovementSystem';
import { biome, danger } from '../../simulation/world/ChunkGenerator';
import { inD } from '../../simulation/world/Dungeon';
import { HST } from '../../simulation/world/Housing';
import { $ } from '../dom';
import { drawMM, drawMap } from '../hud/Minimap';

export const MZ = [1.5, 2, 3, 4.5];
let bmc;
let bmg;
const arrowTo = (x, z) => {
  const dx = x - store.playerX,
    dz = z - store.playerZ,
    a = (dx - dz) * .7071,
    b = (dx + dz) * .7071,
    i = Math.round(Math.atan2(b, a) / (Math.PI / 4));
  return ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'][(i + 8) % 8];
};
function mapLeg() {
  const sw = (c, t) => '<div class="lg"><i style="background:' + c + '"></i>' + t + '</div>';
  let loc = '';
  if (inD) loc = store.dungeon.ho ? '<b>' + store.dungeon.nm + '</b> · interior' : '<b>' + THN[store.dungeon.th] + '</b> · Nv ' + store.dungeon.lv + (store.dungeon.boss ? ' · chefe vivo' : ' · chefe derrotado');else {
    const vil = Math.abs(store.playerX) < 31 && store.playerZ > -17 && store.playerZ < 24,
      dv = Math.round(Math.hypot(store.playerX, store.playerZ + 1.2));
    loc = (vil ? '<b>Ferrovale</b> · vila' : '<b>' + BIO[biome(store.playerX, store.playerZ)] + '</b> · Perigo ' + danger(store.playerX, store.playerZ)) + (vil ? '' : '<br>Ferrovale: ' + dv + ' passos ' + arrowTo(0, -1.2));
    const B = store.baseHouseKey && HST[store.baseHouseKey];
    if (B && !vil) loc += '<br>Sua base: ' + Math.round(Math.hypot(B.x - store.playerX, B.z - store.playerZ)) + ' passos ' + arrowTo(B.x, B.z);
  }
  $('mleg').innerHTML = '<div class="ml">' + loc + '</div>' + (inD ? [['#7dd8ff', 'Você (seta = direção)'], ['#8fd0ff', 'Entrada'], ['#c8f0ff', 'Portal de retorno'], ['#f4c542', 'Baú'], ['#ff3355', 'Chefe'], ['#ff8a8a', 'Monstro'], ['#9ad85a', 'Mercenário']] : [['#7dd8ff', 'Você (seta = direção)'], ['#fff1b0', 'Ferrovale (na borda quando longe)'], ['#ff6a5a', 'Sua base'], ['#7dd8ff', 'Outra casa sua'], ['#f4c542', 'Loja / posto'], ['#ffd84a', 'Comerciante'], ['#a066ff', 'Caverna (cor = nível)'], ['#7a7480', 'Caverna já limpa'], ['#5ad8ff', 'Santuário'], ['#ff9a40', 'Baú perdido'], ['#ff6a6a', 'Monstro'], ['#ff5040', 'Elite'], ['#9ad85a', 'Mercenário']]).map(([c, t]) => sw(c, t)).join('') + '<div class="ml" style="opacity:.75">Mostra a região carregada ao redor. Marcadores fora do alcance ficam presos à borda.</div>';
}
export function mapDraw() {
  $('mzv').textContent = Math.round(MZ[store.mapZoomIdx] / 3 * 100) + '%';
  drawMap(bmc, bmg, MZ[store.mapZoomIdx], 1);
  mapLeg();
}
export function mapOpen() {
  if (store.openPanel) return;
  AU.sfx('ui');
  store.openPanel = 7;
  for (const k in keys) keys[k] = 0;
  stop();
  $('map').style.display = 'grid';
  $('prompt').style.display = 'none';
  mapDraw();
}
export function mapClose() {
  store.openPanel = 0;
  $('map').style.display = 'none';
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  bmc = $('bmc');
  bmg = G(bmc);
  $('mcl').onclick = mapClose;
  $('mapz').onclick = e => {
    const b = e.target.closest && e.target.closest('[data-z]');
    if (b) {
      store.mapZoomIdx = Math.max(0, Math.min(MZ.length - 1, store.mapZoomIdx + +b.dataset.z));
      mapDraw();
    }
  };
  bmc.addEventListener('wheel', e => {
    e.preventDefault();
    store.mapZoomIdx = Math.max(0, Math.min(MZ.length - 1, store.mapZoomIdx + (e.deltaY < 0 ? 1 : -1)));
    mapDraw();
  }, {
    passive: false
  });
  $('mmw').addEventListener('click', () => {
    if (!store.openPanel) mapOpen();
  });
  $('mmw').addEventListener('wheel', e => {
    e.preventDefault();
    CFG.mmz = Math.max(0, Math.min(2, (CFG.mmz | 0) + (e.deltaY < 0 ? 1 : -1)));
    cfgSave();
    drawMM();
  }, {
    passive: false
  });
}

/** Marcação estática deste componente (montada por ui/layout.ts). */
export const MAP_TEMPLATE = `<div id="map"><div class="px"><div class="bhd"><h1>MAPA</h1><span id="mapz"><button data-z="-1" tabindex="-1" aria-label="Afastar mapa">−</button><b id="mzv"></b><button data-z="1" tabindex="-1" aria-label="Aproximar mapa">+</button></span><button id="mcl" tabindex="-1">FECHAR (M)</button></div><div class="mwrap"><canvas id="bmc" width="288" height="288"></canvas><div id="mleg"></div></div></div></div>`;
