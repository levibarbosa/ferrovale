// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { unEq } from '../../simulation/inventory/InventorySystem';
import { $ } from '../dom';
import { bagDraw } from './BackpackGrid';


/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  $('beq').onclick = e => {
    const c = e.target.closest && e.target.closest('.bes');
    if (!c || !c.dataset.b) return;
    if (store.bagSelected == c.dataset.b) {
      unEq(c.dataset.e);
      return;
    }
    store.bagSelected = c.dataset.b;
    store.bagDiscardConfirm = null;
    bagDraw();
  };
}
