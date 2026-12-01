/**
 * [CAMADA 1 · DADOS] Classes de mercenários contratáveis na Guilda: vida/dano relativos, recarga, preço base, visual e nomes.
 */
export const MCL = [{
  k: 'tank',
  n: 'Escudeiro',
  d: 'Muita vida · atrai os inimigos',
  hp: 1.8,
  dm: .6,
  cd: 1.1,
  base: 500,
  pal: {
    body: '#8a96a6',
    belt: '#3a2a1a',
    boot: '#3a3a46',
    skin: '#e0b090',
    hair: '#5a3418',
    helm: '#b4bfcb',
    plume: '#f4c542',
    cape: '#3a5a8a',
    sword: 1,
    shield: 1,
    arm: 'plate'
  },
  nm: ['Bram', 'Torvin', 'Gareth', 'Ulf', 'Hask']
}, {
  k: 'arch',
  n: 'Arqueira',
  d: 'Ataca de longe · dano alto',
  hp: 1,
  dm: 1,
  cd: 1.35,
  rng: 5.5,
  base: 650,
  pal: {
    body: '#3a6a3a',
    belt: '#6b4423',
    boot: '#4a3020',
    skin: '#e8b58a',
    hair: '#c8642a',
    apron: '#5a8a4a',
    cape: '#2a4a2a',
    hs: 'pony',
    prop: 'bow'
  },
  nm: ['Lia', 'Sera', 'Nim', 'Ayla', 'Wren']
}, {
  k: 'heal',
  n: 'Clériga',
  d: 'Cura você e o grupo · dano baixo',
  hp: 1.15,
  dm: .45,
  cd: 1.2,
  heal: 1,
  base: 800,
  pal: {
    body: '#e8e4d8',
    belt: '#c8a040',
    boot: '#6b4423',
    skin: '#dba077',
    hair: '#3a2418',
    apron: '#f4c542',
    hs: 'long',
    dress: 1,
    prop: 'staff'
  },
  nm: ['Ilsa', 'Maren', 'Odile', 'Theda', 'Rhea']
}];
