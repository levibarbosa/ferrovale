/**
 * [CAMADA 0] Mundo: biomas, chunks, terreno, props e masmorras. Só tipos.
 */

/**
 * Biomas (o índice é usado em tabelas de dados e na geração — não reordene).
 * 0 Campos · 1 Floresta · 2 Bosque Sombrio · 3 Pedregal · 4 Tundra Gelada · 5 Deserto ·
 * 6 Pântano · 7 Terras Vulcânicas · 8 Bosque das Cerejeiras · 9 Savana
 */
export type BiomeType = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/** Tipo de célula de água: 0 nada · 1 água · 2 lava · 3 gelo (anda) · 4 ponte (anda). */
export type WaterCell = 0 | 1 | 2 | 3 | 4;

/** Coordenada de chunk (cada chunk tem CHUNK_SIZE × CHUNK_SIZE unidades). */
export interface ChunkCoord {
  a: number;
  b: number;
}

/** Retângulo de colisão alinhado aos eixos: [x0, z0, x1, z1]. */
export type Rect = [x0: number, z0: number, x1: number, z1: number];

/** Dados de terreno amostrados numa célula (0.5 unidade). */
export interface TileData {
  biome: BiomeType;
  water: WaterCell;
  road: boolean;
}

/** Objeto decorativo/colidível posicionado no mundo. */
export interface PropInstance {
  x: number;
  z: number;
  /** chave do visual (canvas/sprite) */
  kind: string;
  /** meia-largura de colisão (0 = sem colisão) */
  hw: number;
}

/** Tema de masmorra/interior. */
export type DungeonTheme = 'gruta' | 'cripta' | 'mina' | 'casa' | 'pref';

export interface DungeonRoom {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  /** já visitada */
  sn?: 0 | 1;
}

/** Masmorra/interior ativo (campos curtos herdados do código original). */
export interface DungeonState {
  th: DungeonTheme;
  lv: number;
  rooms: DungeonRoom[];
  /** entrada/saída */
  ex: number;
  ez: number;
  /** é interior de casa/prefeitura */
  ho?: 0 | 1;
  boss: unknown;
  exitP?: [number, number];
  [legacy: string]: unknown;
}

/** Faixas de densidade de vegetação de um bioma: densidade = base + coef × ruído. */
export interface BiomeFlora {
  base: number;
  noise: number;
  /** probabilidade adicional de objeto secundário (rocha, arbusto, cogumelo...) */
  secondary: number;
}

/** Tipo de partícula ambiente (folhas, neve, cinzas...). */
export interface AmbientParticleKind {
  /** cores possíveis */
  c: string[];
  /** quantidade por qualidade gráfica [baixa, média, alta] */
  n: [number, number, number];
  /** faixa de velocidade vertical */
  vy: [number, number];
  /** deriva horizontal */
  vx: number;
  /** ondulação */
  w: number;
  /** faixa de altura de nascimento */
  y: [number, number];
  /** brasas (algumas partículas sobem e brilham) */
  em?: 0 | 1;
  /** só em interiores, perto da câmera */
  in?: 0 | 1;
}
