// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { bus } from '../../core/EventBus';
import { store } from '../../core/GameStore';
import { ri, rnd } from '../../core/Random';
import { save } from '../../core/SaveManager';
import { RARITY_COLORS, RARITY_NAMES } from '../../data/items/rarity.data';
import { sh } from '../../presentation/EntityRenderer';
import { scene, spr } from '../../presentation/SceneManager';
import { hpkC } from '../../presentation/art/Sprites';
import { cnt, own } from './InventorySystem';
import { RARE } from './ItemCatalog';
import { freeNear } from '../physics/MovementSystem';
import { inD } from '../world/Dungeon';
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
    bus.emit('fx:floatText', {
      x: x,
      z: z,
      text: '+' + g + ' G',
      color: '#f4c542'
    });
    return;
  }
  own[it.id] = cnt(it.id) + 1;
  bus.emit('fx:floatText', {
    x: x,
    z: z - 1,
    text: it.n,
    color: RARITY_COLORS[it.r]
  });
  bus.emit('ui:toast', {
    text: RARITY_NAMES[it.r] + '! ' + it.n,
    color: RARITY_COLORS[it.r]
  });
  bus.emit('ui:refresh', {});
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
        bus.emit('audio:sfx', {
          id: 'heal'
        });
        const v = Math.max(3, Math.round(store.maxHp * .25));
        store.hp = Math.min(store.maxHp, store.hp + v);
        bus.emit('fx:floatText', {
          x: store.playerX,
          z: store.playerZ,
          text: '+' + v,
          color: '#7dff7d'
        });
        bus.emit('fx:burst', {
          x: p.x,
          y: .6,
          z: p.z,
          count: 12,
          color: '#ff6a8a',
          speed: 1.6,
          up: 2.5,
          life: .6
        });
      }
      scene.remove(p.m, p.s);
      PK.splice(i, 1);
    }
  }
}
