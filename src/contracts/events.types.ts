/**
 * [CAMADA 0] Mapa tipado de todos os eventos do jogo.
 *
 * Regra de ouro: a simulação NUNCA chama a apresentação/UI diretamente para efeitos colaterais
 * (partículas, sons, textos flutuantes, toasts). Ela emite um evento aqui descrito e quem
 * desenha/toca se inscreve. A emissão é síncrona, então a ordem dos efeitos é preservada.
 */

/** Partículas pontuais (faíscas, sangue, poeira...). Coordenadas em unidades de mundo. */
export interface BurstPayload {
  x: number;
  y: number;
  z: number;
  count: number;
  color: string;
  /** velocidade horizontal máxima */
  speed: number;
  /** impulso vertical */
  up: number;
  /** vida em segundos */
  life: number;
}

/** Número/texto flutuante acima de um ponto do mundo (dano, cura, ouro, avisos). */
export interface FloatTextPayload {
  x: number;
  z: number;
  text: string;
  color: string;
  /** escala do texto (1 = normal; críticos usam ~1.45) */
  scale?: number;
}

/** Tremor de câmera: `add` soma ao tremor atual até `max`; `set` substitui. */
export type ShakePayload = { add: number; max: number } | { set: number };

export interface EventMap {
  // ——— feedback visual / "juice" (consumidos por presentation/feedback) ———
  'fx:burst': BurstPayload;
  'fx:floatText': FloatTextPayload;
  /** congela a simulação por alguns milissegundos (impacto) */
  'fx:hitstop': { duration: number };
  'fx:shake': ShakePayload;
  // ——— áudio ———
  'audio:sfx': { id: SfxId };
  // ——— interface ———
  'ui:toast': { text: string; color?: string };
  'ui:banner': { title: string; subtitle?: string };
  /** HUD (ouro, nível, barra rápida) precisa ser redesenhado */
  'ui:refresh': Record<string, never>;
  /** um painel aberto precisa ser redesenhado (estado mudou por trás dele) */
  'ui:panelRefresh': { panel: 'character' | 'bag' | 'shop' };
  /** fala do vendedor no painel de loja aberto */
  'ui:shopSay': { text: string };
  /** transição de tela (fade para preto e volta) */
  'ui:fade': Record<string, never>;
  // ——— domínio (informativos: qualquer sistema pode ouvir) ———
  /** equipamento mudou: o sprite do jogador precisa ser redesenhado */
  'player:appearanceChanged': Record<string, never>;
  /** posse/base das casas mudou: placas À VENDA / bandeiras precisam ser atualizadas */
  'world:housesChanged': Record<string, never>;
  /** o jogador mudou de lugar sem andar (morte, pergaminho, viagem, saída de masmorra) */
  'world:playerTeleported': Record<string, never>;
  /** chegou ao alvo do clicar-para-andar: abrir loja / conversar (objetos legados) */
  'ui:openShop': { shop: unknown };
  'ui:talk': { npc: unknown };
  /** golpe corpo a corpo do jogador (arco de corte desenhado na apresentação) */
  'combat:playerSwing': { x: number; z: number; angle: number; weapon: string };
  'player:hurt': { amount: number; x: number; z: number };
  'player:levelUp': { level: number };
  'combat:enemyHit': { x: number; z: number; damage: number; critical: boolean };
  'combat:enemyKilled': { x: number; z: number; boss: boolean; elite: boolean };
}

/** Identificadores de efeitos sonoros sintetizados (ver presentation/audio/SynthAudioEngine). */
export type SfxId =
  | 'ui' | 'step' | 'swing' | 'axe' | 'dagger' | 'cast' | 'hit' | 'mhit' | 'crit' | 'hurt' | 'die' | 'bigdie'
  | 'loot' | 'chest' | 'talk' | 'buy' | 'forge' | 'level' | 'boom' | 'shield' | 'smoke' | 'summon' | 'heal'
  | 'buff' | 'warp' | 'door' | 'warn' | 'slam' | 'faint' | 'sting';

export type EventName = keyof EventMap;
