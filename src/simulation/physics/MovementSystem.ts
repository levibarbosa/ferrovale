// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { bus } from '../../core/EventBus';
import { store } from '../../core/GameStore';
import { readMoveAxis } from '../../core/InputManager';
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


/** Rotação da câmera isométrica (45°): base para converter direções de tela em direções de mundo. */
export const YAW = Math.PI / 4;
export const SINY = Math.sin(YAW);
export const COSY = Math.cos(YAW);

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
export function steer(o, ex, ez, sp, ck) {
  const l = Math.hypot(ex, ez) || 1;
  const sd = o.sd || 1;
  for (const a0 of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9]) {
    const a = a0 * sd;
    const c = Math.cos(a),
      s = Math.sin(a),
      dx = (ex * c - ez * s) / l * sp,
      dz = (ex * s + ez * c) / l * sp;
    if (!hit(o.x + dx, o.z + dz) && !(ck && ck(o.x + dx, o.z + dz))) {
      o.x += dx;
      o.z += dz;
      if (a) o.sd = a > 0 ? 1 : -1;
      return 1;
    }
  }
  return 0;
}
export const fdir = (dx, dz) => {
  const a = dx * COSY - dz * SINY,
    b = dx * SINY + dz * COSY;
  return [3, 5, 0, 4, 2, 6, 1, 7][Math.round(Math.atan2(b, a) / .7854) & 7];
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
const PGS = .5;
let PB = null;
let PN = 0;
export function los(x0, z0, x1, z1) {
  const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .25);
  for (let i = 1; i < n; i++) if (hit(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)) return 0;
  return 1;
}
export function findPath(x0, z0, x1, z1) {
  const CAP = 34,
    M = 8,
    ax = Math.max(Math.min(x0, x1) - M, x0 - CAP),
    az = Math.max(Math.min(z0, z1) - M, z0 - CAP),
    bx = Math.min(Math.max(x0, x1) + M, x0 + CAP),
    bz = Math.min(Math.max(z0, z1) + M, z0 + CAP);
  x1 = Math.max(ax + .3, Math.min(bx - .3, x1));
  z1 = Math.max(az + .3, Math.min(bz - .3, z1));
  const GW = Math.ceil((bx - ax) / PGS),
    GH = Math.ceil((bz - az) / PGS),
    N = GW * GH;
  if (N > PN) {
    PN = N;
    PB = {
      g: new Float32Array(N),
      f: new Int32Array(N),
      c: new Uint8Array(N),
      b: new Uint8Array(N)
    };
  }
  const g = PB.g,
    from = PB.f,
    cd = PB.c,
    blk = PB.b;
  g.fill(1e9, 0, N);
  cd.fill(0, 0, N);
  blk.fill(0, 0, N);
  const okc = (a, b) => {
    if (a < 0 || b < 0 || a >= GW || b >= GH) return 0;
    const k = b * GW + a;
    let v = blk[k];
    if (!v) v = blk[k] = hit(ax + (a + .5) * PGS, az + (b + .5) * PGS) ? 2 : 1;
    return v == 1;
  };
  const cl = (x, z) => [Math.max(0, Math.min(GW - 1, Math.floor((x - ax) / PGS))), Math.max(0, Math.min(GH - 1, Math.floor((z - az) / PGS)))];
  let [sa, sb] = cl(x0, z0),
    [ga, gb] = cl(x1, z1);
  if (!okc(ga, gb)) {
    let bs = null,
      bd = 1e9;
    for (let r = 1; r <= 8 && !bs; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) == r && okc(ga + a, gb + b) && a * a + b * b < bd) {
      bd = a * a + b * b;
      bs = [ga + a, gb + b];
    }
    if (!bs) return null;
    [ga, gb] = bs;
  }
  const S = sb * GW + sa,
    Gl = gb * GW + ga,
    h = (a, b) => {
      const dx = Math.abs(a - ga),
        dz = Math.abs(b - gb);
      return dx + dz - .586 * Math.min(dx, dz);
    },
    hk = [],
    hf = [];
  const push = (k, f) => {
    let i = hk.length;
    hk.push(k);
    hf.push(f);
    while (i > 0) {
      const p = i - 1 >> 1;
      if (hf[p] <= f) break;
      hk[i] = hk[p];
      hf[i] = hf[p];
      i = p;
    }
    hk[i] = k;
    hf[i] = f;
  };
  const pop = () => {
    const k = hk[0],
      lk = hk.pop(),
      lf = hf.pop();
    if (hk.length) {
      let i = 0;
      const n = hk.length;
      for (;;) {
        const l = 2 * i + 1,
          r = l + 1;
        let m = i,
          mf = lf;
        if (l < n && hf[l] < mf) {
          m = l;
          mf = hf[l];
        }
        if (r < n && hf[r] < mf) m = r;
        if (m == i) break;
        hk[i] = hk[m];
        hf[i] = hf[m];
        i = m;
      }
      hk[i] = lk;
      hf[i] = lf;
    }
    return k;
  };
  g[S] = 0;
  push(S, h(sa, sb));
  let ex = 0;
  while (hk.length && ex++ < 12000) {
    const k = pop();
    if (cd[k]) continue;
    cd[k] = 1;
    if (k == Gl) break;
    const a = k % GW,
      b = k / GW | 0;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const na = a + dx,
        nb = b + dz;
      if (!okc(na, nb) || dx && dz && (!okc(a + dx, b) || !okc(a, b + dz))) continue;
      const nk = nb * GW + na,
        c = g[k] + (dx && dz ? 1.414 : 1);
      if (c < g[nk]) {
        g[nk] = c;
        from[nk] = k;
        push(nk, c + h(na, nb));
      }
    }
  }
  if (!cd[Gl]) return null;
  const pts = [];
  for (let k = Gl; k != S; k = from[k]) pts.push([ax + (k % GW + .5) * PGS, az + ((k / GW | 0) + .5) * PGS]);
  pts.reverse();
  const la = pts.length ? pts[pts.length - 1] : [x0, z0];
  if (!hit(x1, z1) && Math.hypot(la[0] - x1, la[1] - z1) < .8) pts.push([x1, z1]);
  const out = [];
  let c = [x0, z0],
    i = 0;
  while (i < pts.length) {
    let j = pts.length - 1;
    while (j > i && !los(c[0], c[1], pts[j][0], pts[j][1])) j--;
    out.push(pts[j]);
    c = pts[j];
    i = j + 1;
  }
  return out;
}
export function fp(o, sp, ck) {
  const w = o.path && o.path[0];
  if (!w) return 0;
  if (Math.hypot(w[0] - o.x, w[1] - o.z) < .2) {
    o.path.shift();
    return fp(o, sp, ck);
  }
  return steer(o, w[0] - o.x, w[1] - o.z, sp, ck);
}
export const stop = () => {
  store.moveTarget = store.movePath = null;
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
      store.playerDir = fdir(dx, dz);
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
    store.playerDir = fdir(mx, mz);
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

/** Movimento do jogador por teclado/joystick (ou clique). Retorna true se o jogador se moveu. */
export function updatePlayerMovement(dt) {
  let mx = 0,
    mz = 0,
    jm = 1;
  if (!store.openPanel) {
    const axis = readMoveAxis();
    mx = axis.x;
    mz = axis.y;
    jm = axis.scale;
  }
  if (mx || mz) {
    const a = mx * COSY + mz * SINY;
    mz = mz * COSY - mx * SINY;
    mx = a;
  }
  const mv = mx || mz;
  if (mv) {
    store.movePath = store.moveTarget = null;
    const l = Math.hypot(mx, mz),
      sp = spd() * (store.speedBoostTime > 0 ? 1.6 : 1) * dt * jm,
      nx = Math.max(store.boundX0, Math.min(store.boundX1, store.playerX + mx / l * sp));
    if (!hit(nx, store.playerZ) && !pblk(nx, store.playerZ)) store.playerX = nx;
    const nz = Math.max(store.boundZ0, Math.min(store.boundZ1, store.playerZ + mz / l * sp));
    if (!hit(store.playerX, nz) && !pblk(store.playerX, nz)) store.playerZ = nz;
    store.playerDir = fdir(mx, mz);
    store.playerAnim += dt;
  } else if (!store.movePath && !store.moveTarget) store.playerAnim = 0;
  const cm = mv ? 0 : clickMove(dt);
  store.speedBoostTime = Math.max(0, store.speedBoostTime - dt);
  return !!(mv || cm);
}
