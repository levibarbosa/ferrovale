/**
 * [CAMADA 0] Itens, equipamento, inventário e tabelas de saque. Só tipos.
 */

/** Espaços de equipamento: arma, escudo, armadura, acessório. */
export type EquipSlot = 'w' | 's' | 'a' | 'c';

/** Raridade: 0 comum · 1 raro · 2 épico · 3 lendário. */
export type Rarity = 0 | 1 | 2 | 3;

/**
 * Ícone em pixel art declarativo: cada string é uma linha, cada caractere um pixel.
 * Os caracteres são resolvidos pela paleta base (`k` contorno, `w` branco, `g` cinza, `y` ouro,
 * `b` madeira, `r` vermelho) mesclada com `pal`. `.` é transparente.
 */
export interface PixelIcon {
  rows: string[];
  pal?: Record<string, string>;
}

/** Ícone gerado a partir de outro item, tingido (ex.: Montante = Espada tingida de azul). */
export interface TintedIcon {
  tintOf: string;
  color: string;
  alpha: number;
}

export interface ItemDef {
  id: string;
  /** nome exibido */
  n: string;
  /** descrição curta */
  d: string;
  /** preço base em ouro */
  p: number;
  icon: PixelIcon | TintedIcon;
  /** empilhável/consumível */
  s?: 0 | 1;
  /** equipamento vendido na forja (aparece no compêndio como equipamento) */
  g?: 0 | 1;
  /** qualidade incomum (borda verde) */
  q?: 0 | 1;
  r?: Rarity;
}

/** Atributos de combate de armas (`d`, `cd`) e de defesas (`h`, `b`). */
export interface WeaponStats {
  /** dano base */
  d: number;
  /** recarga do golpe em segundos */
  cd: number;
  /** ataque à distância */
  rng?: 0 | 1;
}
export interface DefenseStats {
  /** vida base */
  h: number;
  /** bloqueio (dano reduzido por golpe recebido) */
  b: number;
}
export type EquipStats = WeaponStats | DefenseStats;

/** Prós e contras exibidos no painel de detalhes. */
export type ProsCons = [pros: string[], cons: string[]];

/** Melhoria de forja (+1..+3): [nome curto, material da receita, texto do bônus]. */
export type ForgeUpgrade = [name: string, material: string, bonus: string];

/** Receita exibida numa loja com forja. */
export type RecipeDef =
  | { kind: 'upgrade'; slot: EquipSlot; fallback: string }
  | { kind: 'craft'; id: string; mats: Record<string, number>; gold: number };

/** Linha de uma loja/forja/menu já calculada para a UI. */
export interface ShopRow {
  id?: string;
  n: string;
  d: string;
  u?: string;
  price?: number;
  ok?: boolean | 0 | 1;
  r?: Rarity;
}

/** Quantidade possuída por id. Equipados e relíquias também ficam aqui. */
export type Owned = Record<string, number>;

export interface InventoryState {
  own: Owned;
  /** equipado por espaço ('-' = desequipado de propósito) */
  eq: Partial<Record<EquipSlot, string>>;
  /** nível de forja por item */
  up: Record<string, number>;
  /** evolução por item (0..5) */
  ev: Record<string, number>;
  /** barra rápida (10 posições) */
  hotbar: (string | null)[];
  /** recompensas que chegaram com a bolsa cheia */
  pending: Record<string, number>;
}

/** Entrada ponderada de tabela de saque/spawn: [id, nível mínimo, peso]. */
export type WeightedEntry = [id: number, minLevel: number, weight: number];
export type LootTable = WeightedEntry[];
