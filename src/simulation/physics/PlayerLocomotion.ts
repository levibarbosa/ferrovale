/**
 * [CAMADA 2] Locomoção do jogador por teclado/joystick: intenção → velocidade suavizada →
 * deslocamento com colisão por eixo.
 *
 * 1. Normalização: a direção de entrada tem sempre comprimento 1 (sem boost diagonal); a
 *    intensidade (joystick parcialmente inclinado) vem de `MoveAxis.scale`, limitada a 1.
 * 2. Projeção isométrica: tela → mundo com rotação de -45° (`MoveMath.screenToWorldInto`).
 * 3. Inércia: a velocidade persegue a velocidade-alvo com amortecimento exponencial (taxa de
 *    aceleração e de frenagem separadas), independente de FPS.
 * 4. Direção: `playerFacingX/Z` e `playerDir` só mudam com intenção de movimento.
 *
 * 100% headless e sem alocação por quadro: todo vetor de trabalho é estado do módulo.
 */
import type { Transform2D } from '../../contracts/entities.types';
import { store } from '../../core/GameStore';
import { readMoveAxis } from '../../core/InputManager';
import { spd } from '../combat/DamageCalculator';
import { hit } from '../world/SpatialGrid';
import { VEC_EPS, dampFactor, fdir, normalizeInto, screenToWorldInto } from './MoveMath';

/** Parâmetros de sensação do movimento (unidades de mundo e segundos). */
export const LOCOMOTION = {
  /** teto do passo de tempo: queda de quadros não vira salto */
  maxDt: 0.05,
  /** aceleração: ~83% da velocidade máxima em 100 ms */
  accelRate: 18,
  /** frenagem um pouco mais firme: parada sem "patinar no gelo" */
  decelRate: 22,
  /** magnitude mínima de entrada considerada intenção de andar */
  intentEps: 0.01,
  /** abaixo desta velocidade (u/s), sem intenção, o jogador para de vez */
  stopSpeed: 0.05,
  /** multiplicador do elixir de vigor */
  boostMul: 1.6,
} as const;

/** Colisão extra além do terreno (aldeões, monstros). Verdadeiro = bloqueado. */
export type MoveBlocker = (x: number, z: number) => unknown;

/** velocidade atual do jogador no mundo (u/s) */
const vel: Transform2D = { x: 0, z: 0 };
/** direção de intenção no mundo (unitária ou nula), preenchida por `readMoveIntent` */
const intentDir: Transform2D = { x: 0, z: 0 };

/** Zera a inércia (teleporte, painel aberto, clicar-para-andar assumiu o controle). */
export function resetPlayerVelocity(): void {
  vel.x = 0;
  vel.z = 0;
}

/** Velocidade escalar atual do jogador (u/s). */
export function playerSpeed(): number {
  return Math.hypot(vel.x, vel.z);
}

/** Vira o jogador para a direção de mundo `(x, z)`; vetor nulo preserva a última direção. */
export function setPlayerFacing(x: number, z: number): void {
  const l = Math.hypot(x, z);
  if (l <= VEC_EPS) return;
  store.playerFacingX = x / l;
  store.playerFacingZ = z / l;
  store.playerDir = fdir(x, z);
}

/**
 * Lê a entrada de movimento, normaliza e projeta no mundo (guardado no módulo).
 * Retorna a intensidade 0..1 (0 = sem intenção, ou painel aberto).
 */
export function readMoveIntent(): number {
  if (store.openPanel) {
    intentDir.x = intentDir.z = 0;
    return 0;
  }
  const axis = readMoveAxis();
  const mag = normalizeInto(axis.x, axis.y, intentDir);
  if (mag <= LOCOMOTION.intentEps) {
    intentDir.x = intentDir.z = 0;
    return 0;
  }
  screenToWorldInto(intentDir.x, intentDir.z, intentDir);
  return Math.max(0, Math.min(1, axis.scale));
}

/**
 * Avança a locomoção um quadro. `intent` vem de `readMoveIntent` (0 = desacelerar até parar).
 * Retorna true enquanto o jogador anda ou ainda desliza na inércia.
 */
export function stepPlayerLocomotion(rawDt: number, intent: number, blocked: MoveBlocker): boolean {
  const dt = Math.min(rawDt, LOCOMOTION.maxDt);
  const wants = intent > 0;
  if (wants) setPlayerFacing(intentDir.x, intentDir.z);
  if (dt <= 0) return wants || vel.x !== 0 || vel.z !== 0; // pausa/hitstop: preserva a inércia

  const top = wants ? intent * spd() * (store.speedBoostTime > 0 ? LOCOMOTION.boostMul : 1) : 0;
  const k = dampFactor(wants ? LOCOMOTION.accelRate : LOCOMOTION.decelRate, dt);
  vel.x += (intentDir.x * top - vel.x) * k;
  vel.z += (intentDir.z * top - vel.z) * k;
  if (!wants && vel.x * vel.x + vel.z * vel.z < LOCOMOTION.stopSpeed * LOCOMOTION.stopSpeed) {
    resetPlayerVelocity();
    return false;
  }

  // colisão eixo a eixo: o eixo livre continua (desliza na parede); o bloqueado perde a velocidade
  const nx = Math.max(store.boundX0, Math.min(store.boundX1, store.playerX + vel.x * dt));
  if (nx !== store.playerX) {
    if (!hit(nx, store.playerZ) && !blocked(nx, store.playerZ)) store.playerX = nx;
    else vel.x = 0;
  }
  const nz = Math.max(store.boundZ0, Math.min(store.boundZ1, store.playerZ + vel.z * dt));
  if (nz !== store.playerZ) {
    if (!hit(store.playerX, nz) && !blocked(store.playerX, nz)) store.playerZ = nz;
    else vel.z = 0;
  }
  store.playerAnim += dt;
  return true;
}
