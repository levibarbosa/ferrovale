// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { ri, rnd } from '../../core/Random';
import { SOCIAL, zones } from '../../data/world/npcs.data';
import { own } from '../inventory/InventorySystem';
import { fdir, findPath, fp, sdir } from '../physics/MovementSystem';
import { hit } from '../world/SpatialGrid';
import { PH } from '../world/WorldClock';


/** Todos os NPCs vivos: aldeões, comerciantes de postos, mercadores viajantes. */
export const NP = [];

export const pick = () => {
  for (let i = 0; i < 30; i++) {
    const z = zones[ri(zones.length)],
      x = z[0] + rnd() * (z[2] - z[0]),
      y = z[1] + rnd() * (z[3] - z[1]);
    if (!hit(x, y)) return [x, y];
  }
  return [0, 2.5];
};
function pickN(n) {
  if (!n.zone) return pick();
  for (let i = 0; i < 20; i++) {
    const x = n.zone[0] + rnd() * (n.zone[2] - n.zone[0]),
      z = n.zone[1] + rnd() * (n.zone[3] - n.zone[1]);
    if (!hit(x, z)) return [x, z];
  }
  return [n.x, n.z];
}
function goInside(n) {
  n.inside = 1;
  n.gh = 0;
  n.x = n.home[0];
  n.z = n.home[1];
  n.path = 0;
  n.m.visible = n.s.visible = false;
  n.bb.style.display = 'none';
  if (n.lp) n.lp.visible = false;
}
function npcRoutine(n) {
  if (!n.home || n.talking) return 0;
  const ph = PH(),
    sleep = ph == 2 && n.role != 'guard';
  if (sleep) {
    if (n.inside) return 1;
    if (!n.gh) {
      n.gh = 1;
      n.gx = n.home[0];
      n.gz = n.home[1];
      n.path = 0;
      n.wait = 0;
    }
    if (Math.hypot(store.playerX - n.x, store.playerZ - n.z) > 50 || Math.hypot(n.x - n.home[0], n.z - n.home[1]) < .9) {
      goInside(n);
      return 1;
    }
    return 0;
  }
  if (n.inside) {
    n.inside = 0;
    n.x = n.home[0];
    n.z = n.home[1];
    n.m.visible = n.s.visible = true;
    n.path = 0;
    n.wait = .5 + rnd() * 2;
  }
  n.gh = 0;
  const z = ph == 1 && n.role != 'guard' ? n.work[2] - n.work[0] < 20 && Math.hypot(n.work[0], n.work[1]) < 40 ? SOCIAL : n.work : n.work;
  if (n.zone !== z) {
    n.zone = z;
    n.path = 0;
    [n.gx, n.gz] = pickN(n);
  }
  return 0;
}
export function npcUpd(n, dt) {
  if (npcRoutine(n)) return;
  const dx = store.playerX - n.x,
    dz = store.playerZ - n.z,
    d = Math.hypot(dx, dz);
  n.f = 0;
  if (d > 50) return;
  if (n.talking || d < 1.8 && !n.gh) {
    n.dir = fdir(dx, dz);
    return;
  }
  if (n.wait > 0) {
    n.wait -= dt;
    return;
  }
  if (!n.gh) for (const o of NP) if (o !== n && !o.inside) {
    const ox = n.x - o.x,
      oz = n.z - o.z,
      od = Math.hypot(ox, oz) || .01;
    if (od < .75) {
      const ax = n.x + ox / od * dt * 1.5,
        az = n.z + oz / od * dt * 1.5;
      if (!hit(ax, az)) {
        n.x = ax;
        n.z = az;
      }
    } else if (od < 1.4 && n.bt <= 0 && o.bt <= 0 && rnd() < dt * .5) {
      n.wait = o.wait = 2.5;
      n.dir = fdir(-ox, -oz);
      o.dir = fdir(ox, oz);
      n.bb.textContent = PH() == 1 ? 'Boa tarde!' : 'Olá!';
      o.bb.textContent = PH() == 1 ? 'Que dia!' : 'Salve!';
      n.bt = o.bt = 2.2;
      return;
    }
  }
  if (!n.path) {
    n.path = findPath(n.x, n.z, n.gx, n.gz);
    if (!n.path) {
      if (n.gh) {
        goInside(n);
        return;
      }
      [n.gx, n.gz] = pickN(n);
      return;
    }
  }
  const ox = n.x,
    oz = n.z,
    ok = fp(n, 1.5 * dt);
  if (ok) {
    sdir(n, fdir(n.x - ox, n.z - oz), dt);
    n.anim += dt;
    n.f = (n.anim / .2 | 0) % 4;
    n.stuck = 0;
  } else if (!n.path.length) {
    if (n.gh) {
      goInside(n);
      return;
    }
    n.path = 0;
    n.wait = 1 + rnd() * 3;
    [n.gx, n.gz] = pickN(n);
  } else if ((n.stuck += dt) > .4) {
    if (n.gh) {
      goInside(n);
      return;
    }
    n.stuck = 0;
    n.path = 0;
    [n.gx, n.gz] = pickN(n);
  }
}
/* diálogo */

/** Comentário condicional de um aldeão (data/world/npcs.data.ts → reacts): primeiro item possuído vence. */
export const villagerReact = v => v.reacts ? () => {
  for (const [id, line] of v.reacts) if (own[id]) return line;
  return 0;
} : 0;
