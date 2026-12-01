/**
 * [CAMADA 1] Estado bruto de entrada (teclado, joystick virtual) + input buffering.
 *
 * Este módulo não conhece regras do jogo: o mapeamento tecla → comando vive em
 * `ui/InputBindings.ts`, que lê daqui e despacha para simulação/UI.
 */

/** Teclas pressionadas por `KeyboardEvent.code` (1 = pressionada). */
export const keys: Record<string, number> = {};

/** Estado do joystick virtual (telas de toque). `x`/`y` normalizados em [-1, 1]. */
export const JOY: { a: number; x: number; y: number; id: number | null } = { a: 0, x: 0, y: 0, id: null };

/** Dispositivo com toque (decide controles exibidos e opções do menu). */
export const TOUCH: boolean = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);

/** Solta todas as teclas (ao abrir painéis, perder o foco etc.). */
export function clearKeys(): void {
  for (const k in keys) keys[k] = 0;
}

/** Zona morta do joystick e faixa útil até a velocidade total. */
const JOY_DEAD = 0.18;
const JOY_RANGE = 0.6;

export interface MoveAxis {
  /** eixo horizontal de tela (-1 esquerda · 1 direita) */
  x: number;
  /** eixo vertical de tela (-1 cima · 1 baixo) */
  y: number;
  /** multiplicador de velocidade (joystick parcialmente inclinado anda mais devagar) */
  scale: number;
}

/** Resultado reutilizado de `readMoveAxis` (sem alocação por quadro). */
const AXIS: MoveAxis = { x: 0, y: 0, scale: 1 };

/**
 * Direção de movimento em espaço de tela. Teclado tem prioridade sobre o joystick.
 * Devolve sempre o mesmo objeto: copie os valores se precisar guardá-los.
 */
export function readMoveAxis(): Readonly<MoveAxis> {
  let x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  let y = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  let scale = 1;
  if (!x && !y && JOY.a) {
    const m = Math.hypot(JOY.x, JOY.y);
    if (m > JOY_DEAD) {
      x = JOY.x;
      y = JOY.y;
      scale = Math.min(1, (m - JOY_DEAD) / JOY_RANGE);
    }
  }
  AXIS.x = x;
  AXIS.y = y;
  AXIS.scale = scale;
  return AXIS;
}

// ——— input buffering ———
// Um comando pedido um pouco antes de estar disponível (ex.: atacar ainda em recarga)
// fica guardado por alguns milissegundos e é executado assim que possível.

export type BufferedAction = 'attack';

const buffered = new Map<BufferedAction, number>();

/** Guarda `action` por `ttl` segundos. */
export function bufferAction(action: BufferedAction, ttl: number): void {
  buffered.set(action, Math.max(buffered.get(action) ?? 0, ttl));
}

/** Se `action` está no buffer e `ready()` é verdadeiro, consome e retorna true. */
export function consumeBuffered(action: BufferedAction, ready: () => boolean): boolean {
  if (!buffered.has(action) || !ready()) return false;
  buffered.delete(action);
  return true;
}

/** Envelhece o buffer (chamar uma vez por quadro com o tempo real). */
export function tickInputBuffer(rdt: number): void {
  for (const [a, t] of buffered) {
    const left = t - rdt;
    if (left <= 0) buffered.delete(a);
    else buffered.set(a, left);
  }
}

export function clearInputBuffer(): void {
  buffered.clear();
}
