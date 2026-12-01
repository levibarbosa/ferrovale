// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from './GameStore';

export const rnd = () => (store.rngSeed = store.rngSeed * 16807 % 2147483647) / 2147483647;
export const ri = n => rnd() * n | 0;
/* ===== detalhes de terreno (RNG próprio: não altera a geração do mundo nem os saves) ===== */
export const drng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
