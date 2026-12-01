/**
 * Ponto de entrada (composition root).
 *
 * 1. monta a interface estática (UI) no container raiz;
 * 2. executa a sequência de boot (Core → Data → Simulation → Presentation → UI, na ordem exata
 *    do jogo original — o mundo gerado por uma seed depende dela);
 * 3. inicia o GameLoop com a ordem de atualização de cada quadro.
 */
import './ui/ui.css';
import { gameLoop } from './core/GameLoop';
import { store } from './core/GameStore';
import { consumeBuffered, tickInputBuffer } from './core/InputManager';
import { runBootSequence } from './main.boot';
import { installChunkListeners, updChunks } from './presentation/ChunkRenderer';
import { syncMonsters, syncNpcs, syncPlayer, tintPlayer } from './presentation/EntityRenderer';
import { render, updateCamera, updateLighting } from './presentation/SceneManager';
import { installFeedbackListeners, updateWorldFx } from './presentation/feedback/HitFeedbackSystem';
import { pfxUpd, smokeUpd, updateFloatingTexts } from './presentation/feedback/ParticlePool';
import { updateGuideArrow } from './presentation/world/DungeonBuilder';
import { updateVillage } from './presentation/world/Village';
import { worldUpd } from './simulation/ai/BehaviorRunner';
import { attackFacing } from './simulation/combat/CombatSystem';
import { updatePlayerMovement } from './simulation/physics/MovementSystem';
import { installHudListeners, updateHud, updateInteractionPrompt } from './ui/hud/HudController';
import { mountLayout } from './ui/layout';

mountLayout(document.getElementById('app')!);
installFeedbackListeners();
installChunkListeners();
installHudListeners();
runBootSequence();

/** Um quadro de jogo. `dt` = tempo de simulação (0 na pausa/hitstop) · `rdt` = tempo real. */
function frame(dt: number, rdt: number): void {
  tickInputBuffer(rdt);
  if (consumeBuffered('attack', () => !store.openPanel && store.attackCooldown <= 0)) attackFacing();
  const moving = updatePlayerMovement(dt); // simulação: entrada → movimento do jogador
  updChunks(0); //                             apresentação: carrega/descarta chunks ao redor
  worldUpd(dt, rdt); //                        simulação: relógio, timers, spawns, IA, combate, morte
  smokeUpd(dt); //                             apresentação: fumaça das chaminés
  updateLighting(dt); //                       luz do dia/noite, água, vento, partículas ambientais
  updateWorldFx(dt);
  pfxUpd(dt);
  syncMonsters(dt); //                         sprites dos monstros + flash de impacto
  tintPlayer();
  updateHud(dt, rdt); //                       UI: status, chefe, minimapa, barras
  updateFloatingTexts(rdt);
  const [sx, sz] = syncPlayer(dt, moving); //  apresentação: sprite do jogador
  updateGuideArrow(dt, sx, sz);
  updateCamera(dt);
  syncNpcs(dt);
  updateInteractionPrompt(); //                UI: aviso [E] mais próximo
  updateVillage(dt);
}

gameLoop.start({ isPaused: () => !!store.openPanel, update: frame, render });

// Handle de depuração/automação (testes end-to-end e agentes): ative com `?debug` na URL ou no `npm run dev`.
if (import.meta.env.DEV || new URLSearchParams(location.search).has('debug')) {
  void import('./debug').then(m => m.installDebugHandle());
}
