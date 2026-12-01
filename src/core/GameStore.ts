import type { EnemyState, Facing, SavedMerc } from '../contracts/entities.types';
import type { DungeonState, Rect } from '../contracts/world.types';

/**
 * [CAMADA 1] GameStore — estado global mutável compartilhado (Single Source of Truth).
 *
 * Contém o estado que mais de um módulo lê e escreve. Estado privado de um sistema fica no
 * próprio módulo. Regras:
 * - simulação escreve aqui; apresentação/UI leem (e só escrevem campos de apresentação,
 *   marcados como tal abaixo);
 * - mudanças que a UI precisa refletir na hora são anunciadas com `bus.emit('ui:refresh', {})`;
 * - novos campos entram na interface `GameState` com comentário e valor inicial.
 *
 * Nomes legados (do script original) aparecem nos comentários para facilitar buscas no histórico.
 */

/** Ação de interação disponível perto do jogador (texto do aviso + ação de [E]). */
export interface NearAction {
  t: string;
  act: () => void;
  d?: number;
}

/** Destino do clicar-para-andar: tipo + alvo (aldeão, monstro, loja, caverna...). */
export interface MoveTarget {
  t: 'n' | 'm' | 's' | 'd' | 'a' | 'p' | 'h' | 'w' | 'c' | 'f';
  x?: number;
  z?: number;
  [legacy: string]: unknown;
}

export interface GameState {
  // ——— sementes / tempo ———
  /** semente do PRNG global (core/Random) · legado `sd` */
  rngSeed: number;
  /** tempo de jogo acumulado em segundos · `PTIME` */
  playTime: number;
  /** relógio do mundo em dias (fração = hora; .25 = meio-dia) */
  clock: number;
  /** luz do dia 0..1 (derivada do relógio; fixa em masmorras) · `day` */
  daylight: number;
  /** intensidade da noite 0..1 · `NIGHT` */
  night: number;

  // ——— jogador: posição e movimento ———
  playerX: number;
  playerZ: number;
  /** direção de sprite 0..7 (derivada de `playerFacingX/Z`) · `pd` */
  playerDir: Facing;
  /**
   * direção para onde o jogador olha no plano XZ (vetor unitário). Só muda com intenção de
   * movimento ou ataque: ao parar, guarda a última direção válida.
   */
  playerFacingX: number;
  playerFacingZ: number;
  playerAnim: number;
  /** limites onde o jogador pode andar (mundo aberto ou masmorra) · `BX0..BZ1` */
  boundX0: number;
  boundX1: number;
  boundZ0: number;
  boundZ1: number;
  /** clicar-para-andar · `ptg` / `ppath` */
  moveTarget: MoveTarget | null;
  movePath: [number, number][] | null;
  /** elixir de vigor (s) · `boost` */
  speedBoostTime: number;

  // ——— jogador: combate e progressão ———
  hp: number;
  maxHp: number;
  level: number;
  xp: number;
  gold: number;
  attrPoints: number;
  dungeonsCleared: number;
  kills: number;
  eliteKills: number;
  attackCooldown: number;
  /** invulnerabilidade após dano · `hurtT` */
  hurtInvuln: number;
  /** tônico de fúria (+50% dano) · `buffT` */
  furyTime: number;
  poisonTime: number;
  poisonTick: number;
  poisonImmuneTime: number;
  barrierShield: number;
  barrierTime: number;
  /** inimigo que acertou o jogador neste golpe (escudo de espinhos) · `HBY` */
  lastHitBy: EnemyState | null;
  /** bônus de XP por descanso (s) · `restB` */
  restBonusTime: number;

  // ——— mundo ———
  /** grupo Three.js onde os construtores adicionam objetos (cena ou chunk) · `ROOT` */
  sceneRoot: unknown;
  /** chunk em geração (chave numérica) ou '' · `CURK` */
  currentChunkKey: number | string;
  baseHouseKey: string | null;
  homeStoneCooldown: number;
  visitorTimer: number;
  eventTimer: number;
  savedMercs: SavedMerc[];
  /** masmorra ou interior ativo · `DG` */
  dungeon: DungeonState | null;
  dungeonW: number;
  dungeonH: number;
  /** hash espacial das paredes da masmorra · `DWG` */
  dungeonWallGrid: Map<number, Rect[]> | null;

  // ——— inventário / interface ———
  /** painel modal aberto (0 nenhum · 1 loja · 2 diálogo · 4 ficha · 5 pausa · 6 bolsa · 7 mapa) */
  openPanel: number;
  nearAction: NearAction | null | 0;
  hotbarDisplay: (string | null)[];
  ownedSnapshot: Set<string> | null;
  bagSelected: string | null;
  bagHover: string | null;
  bagDiscardConfirm: string | null;
  bagFilter: number;
  shopSel: number;
  shopMode: number;
  toastTimer: ReturnType<typeof setTimeout> | undefined;
  pauseTab: number;
  mapZoomIdx: number;
  minimapTimer: number;
  autosaveTimer: number;

  // ——— apresentação (escritos só por presentation/ e ui/) ———
  camX: number;
  camZ: number;
  camPrevX: number;
  camPrevZ: number;
  camLookX: number;
  camLookZ: number;
  shake: number;
  swingTime: number;
  swingDuration: number;
  swingFlip: number;
  bombFlash: number;
  footstepTimer: number;
  lungeTime: number;
  lungeX: number;
  lungeZ: number;
  playerHurtSquash: number;
  clickMarkerTime: number;
  shopRoofOpacity: number;
  guideArrowTimer: number;
  guideArrowGoal: [number, number] | null;
}

export const store: GameState = {
  rngSeed: 11,
  playTime: 0,
  clock: 0.25,
  daylight: 1,
  night: 0,

  playerX: 0,
  playerZ: -1.2,
  playerDir: 0,
  playerFacingX: Math.SQRT1_2, // direção 0 (frente) = para baixo na tela
  playerFacingZ: Math.SQRT1_2,
  playerAnim: 0,
  boundX0: 0,
  boundX1: 0,
  boundZ0: 0,
  boundZ1: 0,
  moveTarget: null,
  movePath: null,
  speedBoostTime: 0,

  hp: 10,
  maxHp: 10,
  level: 1,
  xp: 0,
  gold: 300,
  attrPoints: 0,
  dungeonsCleared: 0,
  kills: 0,
  eliteKills: 0,
  attackCooldown: 0,
  hurtInvuln: 0,
  furyTime: 0,
  poisonTime: 0,
  poisonTick: 0,
  poisonImmuneTime: 0,
  barrierShield: 0,
  barrierTime: 0,
  lastHitBy: null,
  restBonusTime: 0,

  sceneRoot: null,
  currentChunkKey: '',
  baseHouseKey: null,
  homeStoneCooldown: 0,
  visitorTimer: 50,
  eventTimer: 45,
  savedMercs: [],
  dungeon: null,
  dungeonW: 22,
  dungeonH: 18,
  dungeonWallGrid: null,

  openPanel: 0,
  nearAction: 0,
  hotbarDisplay: [],
  ownedSnapshot: null,
  bagSelected: null,
  bagHover: null,
  bagDiscardConfirm: null,
  bagFilter: 0,
  shopSel: 0,
  shopMode: 0,
  toastTimer: undefined,
  pauseTab: 6,
  mapZoomIdx: 2,
  minimapTimer: 0,
  autosaveTimer: 5,

  camX: 0,
  camZ: -1.2,
  camPrevX: 0,
  camPrevZ: -1.2,
  camLookX: 0,
  camLookZ: 0,
  shake: 0,
  swingTime: 0,
  swingDuration: 0.18,
  swingFlip: 1,
  bombFlash: 0,
  footstepTimer: 0,
  lungeTime: 0,
  lungeX: 0,
  lungeZ: 0,
  playerHurtSquash: 0,
  clickMarkerTime: 0,
  shopRoofOpacity: 0,
  guideArrowTimer: 0,
  guideArrowGoal: null,
};
