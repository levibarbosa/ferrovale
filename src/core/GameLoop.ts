/**
 * [CAMADA 1] Loop principal com deltaTime limitado, pausa e hitstop.
 *
 * - `rdt` (tempo real) é limitado a MAX_DT para que uma aba que volta do segundo plano não
 *   "teleporte" a simulação.
 * - `dt` (tempo de simulação) é 0 enquanto o jogo está pausado (painel aberto) ou em hitstop.
 *   A interface/HUD usa `rdt`; tudo que é mundo usa `dt`.
 * - `simTimeMs` acumula apenas tempo de simulação: animações cosméticas que devem congelar na
 *   pausa leem daqui.
 */
export interface LoopHooks {
  /** true quando a simulação deve congelar (ex.: painel modal aberto) */
  isPaused(): boolean;
  update(dt: number, rdt: number): void;
  render(): void;
}

export class GameLoop {
  static readonly MAX_DT = 0.05;

  /** tempo de simulação acumulado, em milissegundos */
  simTimeMs = 0;
  private last = 0;
  private hitstopLeft = 0;
  private hooks: LoopHooks | null = null;
  private rafId = 0;

  start(hooks: LoopHooks): void {
    this.hooks = hooks;
    this.rafId = requestAnimationFrame(this.frame);
  }

  stop(): void {
    cancelAnimationFrame(this.rafId);
    this.hooks = null;
  }

  /** Congela a simulação por `seconds` (o maior pedido pendente vence; não acumula). */
  addHitstop(seconds: number): void {
    this.hitstopLeft = Math.max(this.hitstopLeft, seconds);
  }

  get inHitstop(): boolean {
    return this.hitstopLeft > 0;
  }

  /** Reinicia a referência de tempo (ex.: ao voltar de uma aba oculta). */
  resetClock(now = performance.now()): void {
    this.last = now;
  }

  private frame = (t: number): void => {
    const hooks = this.hooks;
    if (!hooks) return;
    this.rafId = requestAnimationFrame(this.frame);
    const rdt = Math.max(0, Math.min(GameLoop.MAX_DT, (t - this.last) / 1000 || 0));
    this.last = t;
    const dt = hooks.isPaused() || this.hitstopLeft > 0 ? 0 : rdt;
    this.hitstopLeft = Math.max(0, this.hitstopLeft - rdt);
    this.simTimeMs += dt * 1000;
    hooks.update(dt, rdt);
    hooks.render();
  };
}

export const gameLoop = new GameLoop();
