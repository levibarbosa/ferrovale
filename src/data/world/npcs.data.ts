// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).


export const zones = [[-6, -3.5, 6, .5], [-19, 1.5, 19, 3.8], [-1, 5, 1, 16], [-8, 9.4, -3, 10.5], [3, 9.4, 8, 10.5]];
export const sk = {
  skin: '#e8b58a'
};
export const RPAL = {
  body: '#4a3a2a',
  belt: '#c8a040',
  boot: '#2a1a0e',
  skin: '#c88a60',
  hair: '#2a1a0e',
  beard: '#3a2a1a',
  cape: '#3a5a8a',
  patch: 1,
  big: 1
};
export const SOCIAL = [-5, -3.5, 5, .5];
export const NMS = ['Brum', 'Orla', 'Tavo', 'Nilda', 'Garr', 'Sela', 'Doran', 'Pip', 'Hilda', 'Korvo', 'Mara', 'Teo', 'Ilsa', 'Bram', 'Vena', 'Otto'];
export const TIT = ['o Viajante', 'a Caçadora', 'o Lenhador', 'a Curandeira', 'o Peregrino', 'a Mineira', 'o Eremita'];
export const KINDS = [['EMPÓRIO', 'o Mercador', 'Bem-vindo, viajante! Veja o que tenho.'], ['ERVAS', 'a Herbalista', 'Ervas e poções frescas, chegue mais perto.'], ['ARMAS', 'o Armeiro', 'Aço bom para quem enfrenta cavernas.'], ['FEIRA', 'o Feirante', 'Tudo fresquinho, vai querer o quê?'], ['TROCAS', 'o Cambista', 'Compro e vendo de tudo, sem perguntas.'], ['RELÍQUIAS', 'o Antiquário', 'Relíquias de eras esquecidas. Nada aqui é barato.']];
export let PALS;
export const COLS = [['#b3262d', '#f0e0b8'], ['#2f6fa0', '#e8e4d8'], ['#3a8a4a', '#f0e0b8'], ['#c8862a', '#6b4423']];
export const LINES = ['Esta região é perigosa depois do anoitecer.', 'Quanto mais longe da vila, mais fortes ficam os monstros.', 'Aqui vendemos o que a vila não tem.', 'Cuidado com os brutos: eles quase nunca saem sozinhos.', 'Se estiver ferido, o pergaminho de retorno leva você de volta à praça.', 'No Bosque Sombrio as criaturas saem à noite... e nunca estão sozinhas.', 'Dizem que os santuários antigos abençoam quem os toca.', 'Nunca confie num baú que sorri. Mímicos!', 'Lobos caçam em bando nas florestas. Não corra em linha reta.', 'Os antiquários vendem relíquias lendárias, se você tiver ouro.'];
export const VK = [{
  t: 'ARMEIRO',
  ids: ['blade', 'tower', 'mail', 'stE'],
  m: 1.3
}, {
  t: 'ALQUIMISTA',
  ids: ['hp', 'hp2', 'tonic', 'speed', 'bomb', 'herb'],
  m: .9
}, {
  t: 'ANTIQUÁRIO',
  ids: [],
  m: 1.15
}, {
  t: 'MASCATE',
  ids: ['ore', 'pelt', 'silk', 'bone', 'gem', 'scroll'],
  m: 1
}];

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  PALS = [{
    body: '#6a3f8a',
    apron: '#c9a8e0',
    hair: '#8a3a2a',
    skin: '#e8b58a',
    hs: 'long',
    dress: 1
  }, {
    body: '#5a7a3a',
    apron: '#f0e0b8',
    hair: '#5a3418',
    skin: '#dba077',
    beard: '#5a3418'
  }, {
    body: '#8a5a2e',
    apron: '#d8c8a0',
    hair: '#9a9a9a',
    skin: '#e0b090',
    beard: '#9a9a9a',
    hs: 'bald'
  }, {
    body: '#3a6a8a',
    apron: '#e8e4d8',
    hair: '#2a1a0e',
    skin: '#c88a60',
    hs: 'bun',
    dress: 1
  }].map(p => ({
    belt: '#2a1a0e',
    boot: '#3a2a1a',
    ...p
  }));
}
