/**
 * GameStore — estado global mutável compartilhado (Single Source of Truth).
 * Gerado a partir das variáveis que eram reatribuídas por mais de um módulo no script legado.
 * Leia/escreva via `store.campo`. Mudanças relevantes para a UI devem emitir eventos no EventBus.
 */
export const store = {
  // — origem: core/Random
  rngSeed: 11 as any, // legado: sd
  // — origem: presentation/SceneManager
  sceneRoot: undefined as any, // legado: ROOT
  camX: undefined as any, // legado: cx
  camZ: undefined as any, // legado: cz
  night: 0 as any, // legado: NIGHT
  camPrevX: undefined as any, // legado: lpx
  camPrevZ: undefined as any, // legado: lpz
  camLookX: 0 as any, // legado: lax
  camLookZ: 0 as any, // legado: laz
  // — origem: simulation/world/Housing
  baseHouseKey: null as any, // legado: BASE
  playTime: 0 as any, // legado: PTIME
  restBonusTime: 0 as any, // legado: restB
  homeStoneCooldown: 0 as any, // legado: hsCd
  visitorTimer: 50 as any, // legado: visT
  // — origem: presentation/world/Buildings
  currentChunkKey: '' as any, // legado: CURK
  // — origem: simulation/ai/AllySystem
  savedMercs: [] as any, // legado: SVM
  // — origem: simulation/inventory/InventorySystem
  gold: 300 as any,
  level: 1 as any, // legado: lvl
  xp: 0 as any,
  attrPoints: 0 as any, // legado: pts
  dungeonsCleared: 0 as any, // legado: clr
  furyTime: 0 as any, // legado: buffT
  kills: 0 as any,
  eliteKills: 0 as any, // legado: elk
  hotbarDisplay: [] as any, // legado: HBD
  ownedSnapshot: null as any, // legado: OWNS
  // — origem: ui/inventory/BackpackGrid
  bagSelected: null as any, // legado: bsel
  bagHover: null as any, // legado: bhov
  bagDiscardConfirm: null as any, // legado: bdis
  bagFilter: 0 as any, // legado: bflt
  // — origem: simulation/physics/MovementSystem
  playerX: 0 as any, // legado: px
  playerZ: -1.2 as any, // legado: pz
  playerDir: 0 as any, // legado: dir
  playerAnim: 0 as any, // legado: anim
  speedBoostTime: 0 as any, // legado: boost
  boundX0: undefined as any, // legado: BX0
  boundX1: undefined as any, // legado: BX1
  boundZ0: undefined as any, // legado: BZ0
  boundZ1: undefined as any, // legado: BZ1
  moveTarget: null as any, // legado: ptg
  movePath: null as any, // legado: ppath
  // — origem: presentation/world/Village
  shopRoofOpacity: 0 as any, // legado: ro
  // — origem: ui/hud/HudController
  openPanel: 0 as any, // legado: open
  nearAction: 0 as any, // legado: near
  // — origem: ui/panels/ShopPanel
  shopSel: 0 as any, // legado: sel
  shopMode: 0 as any, // legado: mode
  toastTimer: undefined as any, // legado: tt
  // — origem: core/GameLoop
  lastFrameTime: 0 as any, // legado: last
  hitstop: 0 as any, // legado: HSTOP
  simTimeMs: 0 as any, // legado: STIME
  // — origem: simulation/world/Dungeon
  dungeon: null as any, // legado: DG
  dungeonW: 22 as any, // legado: DW
  dungeonH: 18 as any, // legado: DH
  dungeonWallGrid: null as any, // legado: DWG
  // — origem: simulation/combat/CombatSystem
  hp: 10 as any,
  maxHp: 10 as any, // legado: mhp
  attackCooldown: 0 as any, // legado: atkT
  hurtInvuln: 0 as any, // legado: hurtT
  swingTime: 0 as any, // legado: swing
  poisonTime: 0 as any, // legado: poisT
  poisonTick: 0 as any, // legado: poisA
  barrierShield: 0 as any, // legado: SHD
  barrierTime: 0 as any, // legado: SHT
  poisonImmuneTime: 0 as any, // legado: pimT
  lastHitBy: null as any, // legado: HBY
  // — origem: simulation/world/WorldClock
  clock: .25 as any,
  daylight: 1 as any, // legado: day
  // — origem: simulation/world/WorldEvents
  eventTimer: 45 as any, // legado: evT
  // — origem: presentation/feedback/HitFeedbackSystem
  shake: 0 as any, // legado: shk
  swingDuration: .18 as any, // legado: SWD
  swingFlip: 1 as any, // legado: SWF
  bombFlash: 0 as any, // legado: boom
  // — origem: presentation/EntityRenderer
  footstepTimer: 0 as any, // legado: ftT
  lungeTime: 0 as any, // legado: LNG
  lungeX: 0 as any, // legado: LNX
  lungeZ: 0 as any, // legado: LNZ
  playerHurtSquash: 0 as any, // legado: PHT
  clickMarkerTime: 0 as any, // legado: mkT
  // — origem: ui/hud/Minimap
  minimapTimer: 0 as any, // legado: mmT
  // — origem: ui/panels/MapPanel
  mapZoomIdx: 2 as any, // legado: BMZ
  // — origem: ui/panels/PausePanel
  pauseTab: 6 as any, // legado: ptab
  // — origem: core/SaveManager
  autosaveTimer: 5 as any, // legado: svT
  // — origem: presentation/world/DungeonBuilder
  guideArrowTimer: 0 as any, // legado: arT
  guideArrowGoal: null as any, // legado: arG
};

export type GameStoreState = typeof store;
