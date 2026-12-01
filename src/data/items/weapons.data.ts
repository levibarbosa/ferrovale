// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).


/* progressão, dungeons e chefes */
export const EQB = {
  sword: {
    d: 4,
    cd: .5
  },
  dagger: {
    d: 3,
    cd: .5
  },
  staff: {
    d: 5,
    cd: .6,
    rng: 1
  },
  axe: {
    d: 9,
    cd: .68
  },
  blade: {
    d: 9,
    cd: .55
  },
  shield: {
    h: 3,
    b: 1
  },
  thorns: {
    h: 8,
    b: 1
  },
  tower: {
    h: 11,
    b: 2
  },
  armor: {
    h: 6,
    b: 1
  },
  mail: {
    h: 20,
    b: 2
  }
};
/* vantagens e limitações reais de cada equipamento (tiradas de EQB, pDmg, ataque corpo a corpo e projétil do cajado) */
export const WPRO = {
  sword: [['equilibrada, 2 golpes/s'], ['sem efeito especial']],
  dagger: [['15% de chance de sangramento (rende em lutas longas)'], ['menor dano por golpe']],
  staff: [['ataca à distância'], ['acerta um alvo por vez', 'empurra pouco']],
  axe: [['maior dano por golpe', '20% de chance de atordoar monstros comuns', 'empurra forte'], ['o golpe mais lento']],
  blade: [['dano alto com boa velocidade'], ['sem efeito especial']],
  shield: [['barato'], ['pouca vida']],
  thorns: [['devolve 25% do dano corpo a corpo recebido'], ['bloqueio 1']],
  tower: [['muita vida e bloqueio 2'], ['sem efeito especial']],
  armor: [['bloqueio 1'], ['pouca vida']],
  mail: [['muita vida e bloqueio 2'], ['sem efeito especial']],
  amulet: [['+12% de velocidade (mais com evolução)'], []]
};
