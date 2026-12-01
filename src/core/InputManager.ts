// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).


export let TOUCH;
export const keys = {};
/* joystick virtual (telas de toque, opcional) */
export const JOY = {
  a: 0,
  x: 0,
  y: 0,
  id: null
};

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  /* configurações: q = qualidade gráfica (0 baixa · 1 média · 2 alta) · mv/sv = volume de música/efeitos · mm/sm = mudo */
  TOUCH = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}
