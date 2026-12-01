/**
 * [CAMADA 1] Persistência: armazenamento seguro, configurações e save versionado.
 *
 * O SaveManager não conhece o conteúdo do jogo. Quem conhece é o *provider* registrado pela
 * simulação (`simulation/persistence/SaveGame.ts`), que sabe tirar e aplicar um snapshot.
 * Aqui ficam: chaves de armazenamento, versão do esquema e migrações.
 */

export const STORAGE_KEYS = {
  /** o nome mantém o sufixo v1 para continuar lendo os saves já existentes nos navegadores */
  save: 'ferrovale_save_v1',
  settings: 'ferrovale_cfg',
  zoom: 'ferrovale_zoom',
  fullscreen: 'ferrovale_fs',
} as const;

/** Versão atual do esquema do save. Incremente e adicione uma migração ao mudar o formato. */
export const SAVE_SCHEMA_VERSION = 2;

/** localStorage com try/catch (modo privado, cota cheia, iframes sem armazenamento...). */
export const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* sem armazenamento: o jogo continua, só não persiste */
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      /* idem */
    }
  },
  getJSON<T>(key: string): T | null {
    const raw = this.get(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
};

// ——— configurações ———

/** q = qualidade gráfica (0 baixa · 1 média · 2 alta) · mv/sv = volume de música/efeitos · mm/sm = mudo */
export interface Settings {
  q: number;
  mv: number;
  sv: number;
  mm: number;
  sm: number;
  /** zoom do minimapa (índice) */
  mmz: number;
  /** escala da interface (índice em UI_SCALES) */
  uiz: number;
  /** joystick virtual ligado */
  joy: number;
}

const coarse = () => typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches;

/** Configurações vigentes (objeto mutável compartilhado; salve com `saveSettings`). */
export const CFG: Settings = { q: 2, mv: 0.5, sv: 0.7, mm: 0, sm: 0, mmz: 1, uiz: 1, joy: 0 };

export function loadSettings(): Settings {
  Object.assign(CFG, { q: coarse() ? 1 : 2, mv: 0.5, sv: 0.7, mm: 0, sm: 0, mmz: 1, uiz: 1, joy: coarse() ? 1 : 0 });
  const saved = storage.getJSON<Partial<Settings>>(STORAGE_KEYS.settings);
  if (saved) for (const k of Object.keys(CFG) as (keyof Settings)[]) if (typeof saved[k] == 'number') CFG[k] = saved[k]!;
  CFG.q = Math.max(0, Math.min(2, CFG.q | 0));
  return CFG;
}

export function saveSettings(): void {
  storage.set(STORAGE_KEYS.settings, JSON.stringify(CFG));
}

/** @deprecated nome legado; use `saveSettings`. */
export const cfgSave = saveSettings;

// ——— save do jogo ———

/** Tudo que um save precisa ter para ser reconhecido; o resto é do provider. */
export interface SaveEnvelope {
  /** versão do esquema (ausente nos saves v1) */
  sv?: number;
  [field: string]: unknown;
}

export interface SaveProvider<T extends SaveEnvelope = SaveEnvelope> {
  snapshot(): T;
  restore(data: T): void;
}

/** Migrações em ordem: a de índice i leva da versão i+1 para i+2. */
const MIGRATIONS: ((d: SaveEnvelope) => SaveEnvelope)[] = [
  // v1 → v2: mesmo conteúdo; passa a registrar a versão do esquema.
  (d) => ({ ...d, sv: 2 }),
];

export function migrate(data: SaveEnvelope): SaveEnvelope {
  let d = data;
  for (let v = d.sv ?? 1; v < SAVE_SCHEMA_VERSION; v++) d = MIGRATIONS[v - 1](d);
  return d;
}

let provider: SaveProvider<any> | null = null;
/** bloqueia gravações (ex.: depois de "novo jogo", até recarregar a página) */
let locked = false;

export function registerSaveProvider<T extends SaveEnvelope>(p: SaveProvider<T>): void {
  provider = p;
}

/** Lê o save bruto (já migrado) sem aplicá-lo — usado cedo no boot para a seed do mundo. */
export function readSave<T extends SaveEnvelope = SaveEnvelope>(): T | null {
  const d = storage.getJSON<SaveEnvelope>(STORAGE_KEYS.save);
  return d && typeof d == 'object' ? (migrate(d) as T) : null;
}

/** Grava o estado atual do jogo. Erros do provider não derrubam o jogo. */
export function save(): void {
  if (!provider || locked) return;
  try {
    storage.set(STORAGE_KEYS.save, JSON.stringify({ ...provider.snapshot(), sv: SAVE_SCHEMA_VERSION }));
  } catch (err) {
    console.warn('[SaveManager] falha ao salvar', err);
  }
}

/** Aplica o save existente, se houver. Retorna true se algo foi carregado. */
export function loadGame(): boolean {
  if (!provider) return false;
  const d = readSave();
  if (!d) return false;
  try {
    provider.restore(d);
    return true;
  } catch (err) {
    console.warn('[SaveManager] save inválido ignorado', err);
    return false;
  }
}

/** Apaga o save e impede novas gravações nesta sessão (usado por "novo jogo" antes do reload). */
export function wipeSave(): void {
  storage.remove(STORAGE_KEYS.save);
  locked = true;
}
