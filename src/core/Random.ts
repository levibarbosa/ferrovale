import { store } from './GameStore';

/**
 * [CAMADA 1] Geradores pseudoaleatórios determinísticos (Park–Miller / MINSTD).
 *
 * `rnd` usa a semente global `store.rngSeed`: a geração do mundo, a arte procedural e a IA
 * consomem a MESMA sequência. Por isso a ordem de inicialização (main.boot.ts) importa:
 * mudar a ordem de chamadas que usam `rnd` muda o mundo gerado para uma mesma seed.
 * Para efeitos que não podem alterar o mundo, use `drng(semente)` (fluxo independente).
 */
export const rnd = (): number => (store.rngSeed = (store.rngSeed * 16807) % 2147483647) / 2147483647;

/** Inteiro em [0, n). */
export const ri = (n: number): number => (rnd() * n) | 0;

/** Cria um gerador independente a partir de `seed` (não toca na semente global). */
export const drng = (seed: number) => (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** Executa `fn` preservando a semente global (o que for sorteado dentro não afeta o mundo). */
export function withIsolatedSeed<T>(fn: () => T): T {
  const saved = store.rngSeed;
  try {
    return fn();
  } finally {
    store.rngSeed = saved;
  }
}
