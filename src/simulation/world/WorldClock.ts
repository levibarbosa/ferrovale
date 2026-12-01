import { store } from '../../core/GameStore';

/** Fase do dia: 0 manhã/dia · 1 tarde (praça) · 2 noite (aldeões dormem). */
export type DayPhase = 0 | 1 | 2;

/** Fase do dia atual, derivada de `store.clock` (fração do dia; .25 = meio-dia). */
export function PH(): DayPhase {
  const f = ((store.clock % 1) + 1) % 1;
  return f >= 0.56 && f < 0.94 ? 2 : f >= 0.44 && f < 0.56 ? 1 : 0;
}
