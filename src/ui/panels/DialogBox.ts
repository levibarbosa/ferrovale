// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { keys } from '../../core/InputManager';
import { AU } from '../../presentation/audio/SynthAudioEngine';
import { $ } from '../dom';
import { hud, toast } from '../hud/HudController';
import { openShop } from './ShopPanel';

let dl = null;
/* diálogo */
export function talk(n) {
  AU.sfx('talk');
  if (n.shop) {
    openShop(n.shop);
    return;
  }
  store.openPanel = 2;
  for (const k in keys) keys[k] = 0;
  n.talking = 1;
  const r = n.react && n.react();
  dl = {
    n,
    i: 0,
    ls: (r ? [r] : []).concat(n.lines)
  };
  showDl();
}
function showDl() {
  $('dn').textContent = dl.n.name;
  $('dt').textContent = dl.ls[dl.i];
  $('dlg').style.display = 'block';
  $('prompt').style.display = 'none';
}
export function closeDl() {
  dl.n.talking = 0;
  dl = null;
  store.openPanel = 0;
  $('dlg').style.display = 'none';
}
export function nextDl() {
  if (!dl) return;
  if (++dl.i >= dl.ls.length) {
    const n = dl.n;
    if (n.gift && !n.given) {
      n.given = 1;
      store.gold += n.gift;
      hud();
      toast('+' + n.gift + ' G', '#f4c542');
    }
    closeDl();
  } else showDl();
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  $('dlg').onclick = nextDl;
}

/** Marcação estática deste componente (montada por ui/layout.ts). */
export const DIALOG_TEMPLATE = `<div id="dlg" class="px"><div id="dn"></div><div id="dt"></div><small>[E] continuar</small></div>`;
