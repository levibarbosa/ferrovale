// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';

export function PH() {
  const f = (store.clock % 1 + 1) % 1;
  return f >= .56 && f < .94 ? 2 : f >= .44 && f < .56 ? 1 : 0;
}
