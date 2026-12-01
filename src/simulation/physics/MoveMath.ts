/**
 * [CAMADA 2] Matemática 2D pura do movimento: projeção isométrica, normalização, direção de
 * sprite e amortecimento exponencial.
 *
 * Sem estado, sem alocação: as funções `...Into` escrevem num vetor de saída fornecido pelo
 * chamador (que o reutiliza entre quadros). Convenções em `contracts/entities.types.ts`.
 */
import type { Facing, Transform2D } from '../../contracts/entities.types';

/** Rotação da câmera isométrica (45°): base para converter direções de tela em direções de mundo. */
export const YAW = Math.PI / 4;
export const SINY = Math.sin(YAW);
export const COSY = Math.cos(YAW);

/**
 * Rotação tela → mundo (-45°). Com a câmera atual, tela (0, -1) [W] vira mundo (-√½, -√½) e
 * tela (1, 0) [D] vira mundo (√½, -√½); `fdir` faz a volta e confirma costas (1) e direita (3).
 */
const ISO_COS = Math.cos(-YAW);
const ISO_SIN = Math.sin(-YAW);

/** Abaixo deste comprimento um vetor é tratado como nulo (sem direção definida). */
export const VEC_EPS = 1e-6;

/** Octante de tela (0 = direita, sentido horário em Y para baixo) → direção de sprite. */
const FACING_BY_OCTANT: readonly Facing[] = [3, 5, 0, 4, 2, 6, 1, 7];

/** Direção de sprite (0..7) para um deslocamento no mundo. */
export const fdir = (dx: number, dz: number): Facing => {
  const a = dx * COSY - dz * SINY,
    b = dx * SINY + dz * COSY;
  return FACING_BY_OCTANT[Math.round(Math.atan2(b, a) / 0.7854) & 7];
};

/**
 * Normaliza `(x, y)` em `out` (comprimento 1) e retorna a magnitude original. Vetor quase nulo
 * vira (0, 0). Cobre os dois casos do fim do "boost diagonal": WASD diagonal (|v| = √2) e
 * analógico (direção unitária; a intensidade vem à parte, já com zona morta aplicada).
 */
export function normalizeInto(x: number, y: number, out: Transform2D): number {
  const mag = Math.hypot(x, y);
  if (mag <= VEC_EPS) {
    out.x = 0;
    out.z = 0;
    return 0;
  }
  out.x = x / mag;
  out.z = y / mag;
  return mag;
}

/**
 * Projeta uma direção de tela (`sx` direita, `sy` baixo) no plano XZ do mundo isométrico,
 * girando -45°. Aceita `out` igual à origem dos valores (lê tudo antes de escrever).
 */
export function screenToWorldInto(sx: number, sy: number, out: Transform2D): void {
  const wx = sx * ISO_COS - sy * ISO_SIN;
  const wz = sx * ISO_SIN + sy * ISO_COS;
  out.x = wx;
  out.z = wz;
}

/**
 * Fator de interpolação exponencial independente de FPS: `lerp(a, b, dampFactor(rate, dt))`
 * converge na mesma curva a 30, 60 ou 144 quadros por segundo. Resta `e^(-rate·t)` da diferença.
 */
export function dampFactor(rate: number, dt: number): number {
  return 1 - Math.exp(-rate * dt);
}
