// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { ri, rnd } from '../../core/Random';
import { save } from '../../core/SaveManager';
import { RCOL, RNM } from '../../data/items/rarity.data';
import { sh } from '../../presentation/EntityRenderer';
import { scene, spr } from '../../presentation/SceneManager';
import { hpkC } from '../../presentation/art/Sprites';
import { AU } from '../../presentation/audio/SynthAudioEngine';
import { FT, burst } from '../../presentation/feedback/ParticlePool';
import { cnt, own } from './InventorySystem';
import { RARE } from './ItemCatalog';
import { freeNear } from '../physics/MovementSystem';
import { inD } from '../world/Dungeon';
import { hud, toast } from '../../ui/hud/HudController';

export function rollRare(b) {
  const u = rnd() * (1 + b),
    t = u > .97 ? 3 : u > .75 ? 2 : 1,
    A = RARE.filter(i => i.r == t && (i.s || !own[i.id]));
  return A.length ? A[ri(A.length)] : null;
}
export function giveRare(it, x, z) {
  if (!it) {
    const g = 150;
    store.gold += g;
    FT(x, z, '+' + g + ' G', '#f4c542');
    return;
  }
  own[it.id] = cnt(it.id) + 1;
  FT(x, z - 1, it.n, RCOL[it.r]);
  toast(RNM[it.r] + '! ' + it.n, RCOL[it.r]);
  hud();
  save();
}
export const PK = [];
export function dropHeal(x, z) {
  const [qx, qz] = freeNear(x, z, 1);
  PK.push({
    x: qx,
    z: qz,
    t: 0,
    dg: inD,
    m: spr(hpkC, qx, qz),
    s: sh(qx, qz + .05, .6, .3, .3)
  });
}
export function pkUpd(dt) {
  for (let i = PK.length - 1; i >= 0; i--) {
    const p = PK[i];
    if (!!p.dg !== !!inD) continue;
    p.t += dt;
    p.m.position.y = .15 + .12 * Math.sin(p.t * 4);
    p.m.visible = p.t < 17 || (p.t * 8 | 0) % 2 == 0;
    let d = Math.hypot(store.playerX - p.x, store.playerZ - p.z);
    if (own.belt && d < 3 && d > .2 && store.hp < store.maxHp) {
      const k = Math.min(1, dt * 6 / d);
      p.x += (store.playerX - p.x) * k;
      p.z += (store.playerZ - p.z) * k;
      p.m.position.x = p.x;
      p.m.position.z = p.z;
      p.s.position.x = p.x;
      p.s.position.z = p.z;
      d = Math.hypot(store.playerX - p.x, store.playerZ - p.z);
    }
    if (p.t > 22 || d < 1 && store.hp < store.maxHp) {
      if (p.t <= 22) {
        AU.sfx('heal');
        const v = Math.max(3, Math.round(store.maxHp * .25));
        store.hp = Math.min(store.maxHp, store.hp + v);
        FT(store.playerX, store.playerZ, '+' + v, '#7dff7d');
        burst(p.x, .6, p.z, 12, '#ff6a8a', 1.6, 2.5, .6);
      }
      scene.remove(p.m, p.s);
      PK.splice(i, 1);
    }
  }
}
