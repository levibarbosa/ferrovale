// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
/**
 * [CAMADA 2] Movimento: entrada do jogador (delegada a `PlayerLocomotion`), clicar-para-andar,
 * bloqueio por aldeões/monstros e busca de lugar livre. A navegação (A*, linha de visão,
 * steering) vive em `Pathfinding`; a matemática isométrica pura, em `MoveMath`.
 * Os nomes antigos continuam exportados daqui para os módulos que já os importam.
 */
import { bus } from '../../core/EventBus';
import { store } from '../../core/GameStore';
import { rnd } from '../../core/Random';
import { MON } from '../ai/BehaviorRunner';
import { NP } from '../ai/NpcBehavior';
import { atk } from '../combat/CombatSystem';
import { WPN, spd } from '../combat/DamageCalculator';
import { WB } from '../world/ChunkGenerator';
import { CS, DX0, DZ0, enterDungeon, exitD, inD, openChest } from '../world/Dungeon';
import { houseOpen } from '../world/Housing';
import { hit } from '../world/SpatialGrid';
import { openW, useAlt } from '../world/WorldEvents';
import { COSY, SINY } from './MoveMath';
import { findPath, fp, los } from './Pathfinding';
import { readMoveIntent, resetPlayerVelocity, setPlayerFacing, stepPlayerLocomotion } from './PlayerLocomotion';

export { COSY, SINY, YAW, fdir } from './MoveMath';
export { findPath, fp, los, steer } from './Pathfinding';

export const nhit = (x, z) => NP.some(n => !n.inside && Math.hypot(x - n.x, z - n.z) < .75) || MON.some(m => Math.hypot(x - m.x, z - m.z) < .6);
export const pblk = (x, z) => {
  if (!inD) for (const n of NP) {
    if (n.inside) continue;
    const d = Math.hypot(x - n.x, z - n.z);
    if (d < .75 && d < Math.hypot(store.playerX - n.x, store.playerZ - n.z)) return 1;
  }
  for (const m of MON) {
    if (!!m.dg !== !!inD) continue;
    const d = Math.hypot(x - m.x, z - m.z);
    if (d < .6 && d < Math.hypot(store.playerX - m.x, store.playerZ - m.z)) return 1;
  }
  return 0;
};
export let DA;
export const sdir = (o, d, dt) => {
  o.dtm = (o.dtm || 0) + dt;
  if (o.dir === undefined || d !== o.dir && o.dtm > .15) {
    o.dir = d;
    o.dtm = 0;
  }
  return o.dir;
};
const okSpot = (x, z) => !hit(x, z) && !(inD && store.dungeon && store.dungeon.g && !dgFloor(x, z));
const dgFloor = (x, z) => {
  const a = Math.floor((x - DX0) / CS),
    b = Math.floor((z - DZ0) / CS);
  return !!(store.dungeon.g[b] && store.dungeon.g[b][a] === 1);
};
export const freeNear = (x, z, r) => {
  if (okSpot(x, z)) return [x, z];
  for (let i = 0; i < 50; i++) {
    const a = rnd() * 6.28,
      d = .5 + rnd() * r,
      xx = x + Math.cos(a) * d,
      zz = z + Math.sin(a) * d;
    if (okSpot(xx, zz) && (!inD || i > 30 || los(x, z, xx, zz))) return [xx, zz];
  }
  return [x, z];
};
export const spotNear = (x, z, r) => {
  for (let i = 0; i < 50; i++) {
    const a = rnd() * 6.28,
      d = .9 + rnd() * r,
      xx = x + Math.cos(a) * d,
      zz = z + Math.sin(a) * d;
    if (okSpot(xx, zz) && los(x, z, xx, zz)) return [xx, zz];
  }
  return freeNear(x, z, r);
};
export const mvTo = (o, dx, dz, sp) => {
  const d = Math.hypot(dx, dz) || 1,
    nx = o.x + dx / d * sp,
    nz = o.z + dz / d * sp;
  let mv = 0;
  if (!hit(nx, o.z)) {
    o.x = nx;
    mv = 1;
  }
  if (!hit(o.x, nz)) {
    o.z = nz;
    mv = 1;
  }
  return mv;
};
let psd = 1;
let rpT = 0;
/** Cancela o clicar-para-andar e a inércia (teleportes, painéis, chegada ao destino). */
export const stop = () => {
  store.moveTarget = store.movePath = null;
  resetPlayerVelocity();
};
export function goTo(x, z, tg) {
  store.moveTarget = tg;
  x = Math.max(store.boundX0, Math.min(store.boundX1, x));
  z = Math.max(store.boundZ0, Math.min(store.boundZ1, z));
  store.movePath = findPath(store.playerX, store.playerZ, x, z) || [[x, z]];
  rpT = .5;
}
export function clickMove(dt) {
  if (store.openPanel) {
    stop();
    return 0;
  }
  if (!store.moveTarget && !store.movePath) return 0;
  const tg = store.moveTarget;
  if (tg && (tg.t == 'n' || tg.t == 'm')) {
    const o = tg.o,
      dx = o.x - store.playerX,
      dz = o.z - store.playerZ,
      d = Math.hypot(dx, dz);
    if (tg.t == 'm' && !MON.includes(o)) {
      stop();
      return 0;
    }
    if (tg.t == 'n' && d < 1.7) {
      stop();
      bus.emit('ui:talk', { npc: o });
      return 0;
    }
    if (tg.t == 'm' && (d < 1.4 || WPN().rng && d < 9 && los(store.playerX, store.playerZ, o.x, o.z))) {
      setPlayerFacing(dx, dz);
      store.movePath = null;
      atk(Math.atan2(dz, dx));
      return 0;
    }
    if ((rpT -= dt) <= 0) {
      rpT = .5;
      store.movePath = findPath(store.playerX, store.playerZ, o.x, o.z);
    }
  } else if (tg && tg.t == 's' && Math.hypot(tg.x - store.playerX, tg.z - store.playerZ) < .7) {
    stop();
    bus.emit('ui:openShop', { shop: tg.s });
    return 0;
  } else if (tg && tg.t == 'd' && Math.hypot(tg.x - store.playerX, tg.z - store.playerZ) < .7) {
    stop();
    enterDungeon(tg.c);
    return 0;
  } else if (tg && tg.t == 'a' && Math.hypot(tg.x - store.playerX, tg.z - store.playerZ) < .7) {
    stop();
    useAlt(tg.a);
    return 0;
  } else if (tg && tg.t == 'p' && Math.hypot(tg.x - store.playerX, tg.z - store.playerZ) < .8) {
    stop();
    exitD();
    return 0;
  } else if (tg && tg.t == 'h' && Math.hypot(tg.x - store.playerX, tg.z - store.playerZ) < .8) {
    stop();
    houseOpen(tg.h);
    return 0;
  } else if (tg && tg.t == 'w' && Math.hypot(tg.o.x - store.playerX, tg.o.z - store.playerZ) < 1.5) {
    stop();
    openW(tg.o);
    return 0;
  } else if (tg && tg.t == 'c' && Math.hypot(tg.o.x - store.playerX, tg.o.z - store.playerZ) < 1.5) {
    stop();
    openChest(tg.o);
    return 0;
  } else if (tg && tg.t == 'f' && Math.hypot(tg.o.x - store.playerX, tg.o.z - store.playerZ) < tg.o.r - .1) {
    stop();
    tg.o.act();
    return 0;
  }
  const o = {
      x: store.playerX,
      z: store.playerZ,
      path: store.movePath,
      sd: psd
    },
    ok = fp(o, spd() * (store.speedBoostTime > 0 ? 1.6 : 1) * dt, pblk),
    mx = o.x - store.playerX,
    mz = o.z - store.playerZ;
  store.playerX = o.x;
  store.playerZ = o.z;
  store.movePath = o.path;
  psd = o.sd;
  if (ok) {
    setPlayerFacing(mx, mz);
    store.playerAnim += dt;
    return 1;
  }
  if (!store.movePath || !store.movePath.length) {
    if (tg && tg.t == 's' && Math.hypot(tg.x - store.playerX, tg.z - store.playerZ) < 1.6) bus.emit('ui:openShop', { shop: tg.s });
    if (!tg || tg.t != 'n' && tg.t != 'm') stop();
  }
  return 0;
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot1() {
  DA = [[0, 1], [0, -1], [-1, 0], [1, 0], [-.7071, .7071], [.7071, .7071], [-.7071, -.7071], [.7071, -.7071]].map(([a, b]) => [a * COSY + b * SINY, -a * SINY + b * COSY]);
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot2() {
  store.boundX0 = -WB;
  store.boundX1 = WB;
  store.boundZ0 = -WB;
  store.boundZ1 = WB;
}

/**
 * Movimento do jogador por teclado/joystick (com inércia, ver `PlayerLocomotion`) ou por clique.
 * Retorna true enquanto o jogador anda (inclui o deslize final da frenagem).
 */
export function updatePlayerMovement(dt) {
  const intent = readMoveIntent();
  let moving;
  if (intent > 0) {
    store.movePath = store.moveTarget = null;
    moving = stepPlayerLocomotion(dt, intent, pblk);
  } else if (store.openPanel || store.movePath || store.moveTarget) {
    resetPlayerVelocity(); // o caminho do clique dita a velocidade; painel aberto congela
    moving = !!clickMove(dt);
  } else {
    moving = stepPlayerLocomotion(dt, 0, pblk); // sem entrada: frena até parar
    if (!moving) store.playerAnim = 0;
  }
  store.speedBoostTime = Math.max(0, store.speedBoostTime - dt);
  return moving;
}
