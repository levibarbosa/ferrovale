/**
 * [CAMADA 0] Entidades vivas do jogo (jogador, inimigos, aliados, aldeões).
 * Só tipos: nenhuma lógica, nenhum import de runtime.
 *
 * Convenções de coordenadas: o mundo é o plano XZ (Y para cima). Uma unidade = 16 pixels de arte.
 * Direções de sprite (0..7): 0 frente · 1 costas · 2 esquerda · 3 direita · 4 frente-esq ·
 * 5 frente-dir · 6 costas-esq · 7 costas-dir.
 */

/** Posição no plano do mundo. */
export interface Transform2D {
  x: number;
  z: number;
}

export type Facing = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Atributos distribuíveis por pontos ao subir de nível. */
export interface Stats {
  /** Vitalidade: +3 de vida máxima por ponto */
  vit: number;
  /** Força: +1 de dano por ponto */
  str: number;
  /** Agilidade: +4% de velocidade por ponto (máx. 20) */
  agi: number;
}

/** Totais derivados do personagem (o que aparece na ficha e nas comparações de equipamento). */
export interface DerivedStats {
  dmg: number;
  /** dano por segundo médio (inclui crítico esperado e sangramento da adaga) */
  dps: number;
  hp: number;
  blk: number;
  spd: number;
}

/** Estado do jogador espalhado no GameStore + inventário, reunido para leitura tipada. */
export interface PlayerState extends Transform2D {
  hp: number;
  maxHp: number;
  level: number;
  xp: number;
  gold: number;
  attrPoints: number;
  stats: Stats;
  dir: Facing;
}

/** Paleta de um humanoide desenhado por `person()` (presentation/art/CharacterSprites). */
export interface PersonPalette {
  body?: string;
  belt?: string;
  boot?: string;
  skin?: string;
  hair?: string;
  beard?: string;
  apron?: string;
  tab?: string;
  cape?: string;
  trim?: string;
  pants?: string;
  helm?: string;
  plume?: string;
  /** penteado */
  hs?: 'short' | 'hero' | 'long' | 'bun' | 'bald' | 'pony' | 'spiky';
  hat?: 'straw' | 'cap' | 'scarf' | 'hood';
  hatc?: string;
  dress?: 0 | 1;
  arm?: 'plate' | 'mail';
  prop?: 'spear' | 'staff' | 'cane' | 'hammer' | 'lute' | 'bow';
  /** arma na mão: 1 = espada, ou o id visual (`dagger`, `axe`...) */
  sword?: 1 | true | string | null;
  shield?: 1 | true | string | null;
  patch?: 0 | 1;
  big?: 0 | 1;
}

/** Folha de sprite de inimigo: nome de uma folha base ou versão tingida de outra. */
export type EnemySheet = string | { tintOf: string; color: string; alpha: number };

/**
 * Definição de um tipo de inimigo (catálogo em data/enemies). O id é o índice persistido em
 * saves (bestiário/abates): NUNCA reordene nem reutilize — só acrescente no fim.
 */
export interface EnemyDef {
  /** índice estável do tipo */
  id: number;
  /** nome no bestiário (vazio para chefes, que usam `name`) */
  label: string;
  /** onde encontrar (texto do bestiário) */
  habitat: string;
  /** nome de chefe/elite exibido na barra superior */
  name?: string;
  hp: number;
  /** velocidade (unidades/s) */
  sp: number;
  dmg: number;
  /** faixa de ouro por nível [mín, máx] */
  gd: number[];
  /** id do material que pode cair */
  lt: string;
  /** chance de queda do material (0..1) */
  lc: number;
  /** tamanho do sprite em pixels */
  w: number;
  h: number;
  /** visual: folha de sprite OU paleta de humanoide */
  sheet?: EnemySheet;
  pal?: PersonPalette;
  /** escala do sprite */
  sc?: number;
  /** alcance de aggro */
  r?: number;
  /** distância de ataque / disparo */
  rng?: number;
  /** quadros por segundo da animação (folhas de sprite) */
  fps?: number;
  /** recarga do ataque (s) */
  acd?: number;
  /** opacidade (fantasmas) */
  al?: number;
  /** XP fixo (chefes) */
  xp?: number;
  boss?: number;
  /** tipo dos lacaios invocados ao enfurecer (chefes) */
  mn?: number;
  fly?: number;
  poi?: number;
  /** não é empurrado */
  heavy?: number;
  /** espelha o sprite conforme a direção */
  flip?: number;
  /** atirador: distância que tenta manter, cadência e velocidade do projétil, rajada */
  shoot?: number;
  keep?: number;
  rate?: number;
  ps?: number;
  vol?: number;
  /** investida (Cavaleiro Negro) */
  knight?: number;
  /** chance de relíquia ao morrer */
  rare?: number;
}

/** Instância viva de inimigo (campos curtos herdados do código original). */
export interface EnemyState extends Transform2D {
  /** id do tipo em EnemyDef */
  ty: number;
  lv: number;
  hp: number;
  mhp: number;
  /** recarga do ataque */
  cd: number;
  /** flash de impacto restante (s) */
  fl: number;
  /** squash de impacto restante (s) */
  sq?: number;
  /** empurrão (knockback) */
  kx: number;
  kz: number;
  /** elite */
  el?: 0 | 1;
  /** está dentro da masmorra */
  dg?: 0 | 1;
  /** sangramento / cegueira / atordoamento restantes */
  bld?: number;
  bl?: number;
  stn?: number;
  /** telegrafando um golpe (chefes) */
  tel?: boolean | 0 | 1;
  [legacy: string]: unknown;
}

/** Mercenário salvo no save (o resto é reconstruído). */
export interface SavedMerc {
  /** índice da classe em data/world/mercenaries */
  ci: number;
  n: string;
  /** melhorias de arma / armadura (0..10) */
  w: number;
  a: number;
}
