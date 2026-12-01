// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { bus } from '../../core/EventBus';
import { store } from '../../core/GameStore';
import { ri, rnd } from '../../core/Random';
import { DY, rmSp } from '../../presentation/EntityRenderer';
import { scene } from '../../presentation/SceneManager';
import { T2 } from '../../presentation/art/PixelCanvas';
import { glowC } from '../../presentation/world/Props3D';
import { ARW, MER, PT, mHit, mercHurt } from '../ai/AllySystem';
import { MON } from '../ai/BehaviorRunner';
import { MT } from '../ai/Bestiary';
import { MAXL, WPN, calcM, dmgNow, eqBlk, xpNext } from './DamageCalculator';
import { KT, eq, give, own } from '../inventory/InventorySystem';
import { INV } from '../inventory/ItemCatalog';
import { dropHeal, giveRare, rollRare } from '../inventory/LootSystem';
import { DA, YAW } from '../physics/MovementSystem';
import { setPlayerFacing } from '../physics/PlayerLocomotion';
import { bossDown, inD } from '../world/Dungeon';
import { hit } from '../world/SpatialGrid';
export function hurt(d, poi) {
  if (store.hurtInvuln > 0) return;
  const raw = d;
  d = Math.max(1, d - eqBlk());
  store.hurtInvuln = .7;
  if (eq('s') == 'thorns' && store.lastHitBy && MON.includes(store.lastHitBy)) {
    const r = Math.max(1, Math.round(raw * .25));
    const m = store.lastHitBy;
    store.lastHitBy = null;
    bus.emit('fx:burst', {
      x: m.x,
      y: .9,
      z: m.z,
      count: 6,
      color: '#7ad84a',
      speed: 1.6,
      up: 1.6,
      life: .3
    });
    mHit(PT, m, r);
  }
  if (store.barrierShield > 0) {
    const a = Math.min(store.barrierShield, d);
    store.barrierShield -= a;
    d -= a;
    bus.emit('fx:floatText', {
      x: store.playerX,
      z: store.playerZ - .3,
      text: '-' + a,
      color: '#7cc4ff'
    });
    bus.emit('fx:burst', {
      x: store.playerX,
      y: .9,
      z: store.playerZ,
      count: 5,
      color: '#7cc4ff',
      speed: 1.8,
      up: 1.8,
      life: .3
    });
  }
  if (d > 0) {
    store.hp -= d;
    store.playerHurtSquash = .14;
    bus.emit('audio:sfx', {
      id: 'hurt'
    });
    bus.emit('fx:shake', { add: .12 + d * .01, max: .5 });
    bus.emit('fx:burst', {
      x: store.playerX,
      y: .9,
      z: store.playerZ,
      count: 6,
      color: '#ff5040',
      speed: 2,
      up: 2.2,
      life: .35
    });
    bus.emit('fx:floatText', {
      x: store.playerX,
      z: store.playerZ,
      text: '-' + d,
      color: '#ff6060'
    });
  }
  if (poi) {
    if (store.poisonImmuneTime > 0) bus.emit('fx:floatText', {
      x: store.playerX,
      z: store.playerZ - .6,
      text: 'IMUNE',
      color: '#c8ffb0'
    });else {
      if (store.poisonTime <= 0) bus.emit('fx:floatText', {
        x: store.playerX,
        z: store.playerZ - .6,
        text: 'VENENO',
        color: '#9ae05a'
      });
      store.poisonTime = Math.max(store.poisonTime, 4);
    }
  }
}
export const mdg = m => m.dm || MT[m.ty].dmg + m.lv - 1;
export const rmMon = m => {
  const i = MON.indexOf(m);
  if (i >= 0) MON.splice(i, 1);
  rmSp(m);
};
export function kill(m) {
  const mi = MON.indexOf(m);
  if (mi >= 0) MON.splice(mi, 1);
  if (m.tag) {
    m.tag.remove();
    m.tag = null;
  }
  DY.push({
    m,
    t: 0,
    sy: m.bs ? m.bs.y : m.m.scale.y
  });
  bus.emit('fx:burst', {
    x: m.x,
    y: .5,
    z: m.z,
    count: 8,
    color: '#e8e0d0',
    speed: .9,
    up: 3.4,
    life: .75
  });
  bus.emit('audio:sfx', {
    id: m.el || MT[m.ty].boss ? 'bigdie' : 'die'
  });
  if (m.el || MT[m.ty].boss) bus.emit('fx:hitstop', { duration: .11 });
  const q = MT[m.ty],
    L = m.lv,
    cm = own.crown ? 1.25 : 1,
    g = m.gv || Math.round((q.gd[0] + ri(q.gd[1] - q.gd[0] + 1)) * L * cm * (m.el ? 4 : 1));
  bus.emit('fx:burst', {
    x: m.x,
    y: .6,
    z: m.z,
    count: m.el || q.boss ? 28 : 12,
    color: m.ac || (q.cv ? '#c8ffb0' : '#ffd0a0'),
    speed: 3,
    up: 3,
    life: .6
  });
  store.gold += g;
  bus.emit('fx:floatText', {
    x: m.x,
    z: m.z,
    text: '+' + g + ' G',
    color: '#f4c542'
  });
  if (rnd() < q.lc) {
    give(q.lt, 1);
    bus.emit('fx:burst', {
      x: m.x,
      y: .4,
      z: m.z,
      count: 6,
      color: '#c8ffc8',
      speed: 1,
      up: 2.4,
      life: .5
    });
    bus.emit('audio:sfx', {
      id: 'loot'
    });
    bus.emit('fx:floatText', {
      x: m.x,
      z: m.z - .5,
      text: '+' + INV.find(i => i.id == q.lt).n,
      color: '#c8ffc8'
    });
  }
  if (own.vamp && store.hp < store.maxHp) {
    const v = Math.max(2, Math.round(store.maxHp * .03));
    store.hp = Math.min(store.maxHp, store.hp + v);
    bus.emit('fx:floatText', {
      x: store.playerX,
      z: store.playerZ,
      text: '+' + v,
      color: '#ff7a9a'
    });
  }
  if (rnd() < (m.el ? .45 : q.boss ? .3 : q.rare || .004 * L) + (L > 5 ? .02 * (L - 5) : 0)) giveRare(rollRare((q.boss || m.el ? .3 : 0) + Math.max(0, L - 3) * .04), m.x, m.z);
  if (L >= 4 && rnd() < .05 * (L - 3) + (m.el ? .4 : 0)) {
    give('gem', 1);
    bus.emit('fx:floatText', {
      x: m.x,
      z: m.z - 1,
      text: '+Gema Rubra',
      color: '#ff7aa8'
    });
  }
  {
    const se = q.boss ? 1 + (rnd() < .35 ? 1 : 0) : m.el ? rnd() < .6 ? 1 : 0 : (m.ty == 13 && rnd() < .25 ? 1 : 0) + (L >= 6 && rnd() < .005 ? 1 : 0);
    if (se) {
      give('stE', se);
      bus.emit('fx:floatText', {
        x: m.x,
        z: m.z - 1.5,
        text: '+' + se + ' Pedra de Ascensão',
        color: '#c89aff'
      });
    }
    if (rnd() < (q.boss ? .05 + .015 * L : m.el ? .035 : 0)) {
      give('stL', 1);
      bus.emit('fx:floatText', {
        x: m.x,
        z: m.z - 2,
        text: 'PEDRA ASTRAL!',
        color: '#ffc850'
      });
      bus.emit('ui:banner', {
        title: 'PEDRA ASTRAL',
        subtitle: 'Uma pedra lendária caiu!'
      });
    }
  }
  if (rnd() < (m.el || q.boss ? .6 : .07)) dropHeal(m.x, m.z);
  store.kills++;
  KT[m.ty] = (KT[m.ty] | 0) + 1;
  if (m.el) {
    store.eliteKills++;
    bus.emit('ui:banner', {
      title: m.nm.toUpperCase() + ' DERROTADO',
      subtitle: 'Recompensa de elite recebida'
    });
  }
  gainXp(m.xpv || Math.round((q.xp || q.hp * 2 + q.dmg * 3) * L ** 1.15 * cm * (m.el ? 4 : 1)));
  if (q.boss) bossDown(m);
  bus.emit('ui:refresh', {});
}
function pDmg(m, ux, uz) {
  const q = MT[m.ty],
    w = eq('w'),
    cr = rnd() < (own.rune ? .2 : .05),
    dm = dmgNow() * (cr ? 2 : 1),
    kb = q.boss || q.heavy || m.el ? 1 : w == 'axe' ? 9 : w == 'staff' ? 3 : 7;
  bus.emit('fx:burst', {
    x: m.x,
    y: .9,
    z: m.z,
    count: cr ? 10 : 5,
    color: cr ? '#ffe066' : w == 'staff' ? '#8ad8ff' : '#ffffff',
    speed: cr ? 3.2 : 2.4,
    up: 2.2,
    life: .3
  });
  if (w == 'axe') bus.emit('fx:burst', {
    x: m.x,
    y: .15,
    z: m.z,
    count: 6,
    color: '#a8865a',
    speed: 1.8,
    up: 1.2,
    life: .35
  });
  m.hp -= dm;
  m.fl = .15;
  m.sq = .12;
  m.kx = ux * kb;
  m.kz = uz * kb;
  bus.emit('fx:floatText', {
    x: m.x + (rnd() - .5) * .35,
    z: m.z,
    text: (cr ? 'CRÍTICO -' : '-') + dm,
    color: cr ? '#ffe066' : w == 'staff' ? '#9ad8ff' : '#fff',
    scale: cr ? 1.45 : 1
  });
  if (cr) {
    bus.emit('fx:hitstop', { duration: .065 });
    bus.emit('fx:shake', { add: .1, max: .5 });
  } else if (w == 'axe') bus.emit('fx:hitstop', { duration: .045 });
  bus.emit('audio:sfx', {
    id: cr ? 'crit' : w == 'staff' ? 'mhit' : 'hit'
  });
  if (cr && own.brooch && store.hp < store.maxHp) {
    const v = Math.max(1, Math.round(store.maxHp * .05));
    store.hp = Math.min(store.maxHp, store.hp + v);
    bus.emit('fx:floatText', {
      x: store.playerX,
      z: store.playerZ,
      text: '+' + v,
      color: '#ff7a9a'
    });
  }
  if (m.hp <= 0) {
    kill(m);
    return;
  }
  if (w == 'axe' && !q.boss && !m.el && rnd() < .2) {
    m.stn = 1;
    bus.emit('fx:floatText', {
      x: m.x,
      z: m.z - .5,
      text: 'ATORDOADO',
      color: '#ffe066'
    });
  }
  if (w == 'dagger' && rnd() < .15) {
    if (!(m.bld > 0)) bus.emit('fx:floatText', {
      x: m.x,
      z: m.z - .5,
      text: 'SANGRANDO',
      color: '#ff4060'
    });
    m.bld = 3;
    m.bdm = Math.max(1, Math.round(dmgNow() * .25));
  }
}
const PPJ = [];
let ppM;
function ppjUpd(dt) {
  for (let i = PPJ.length - 1; i >= 0; i--) {
    const p = PPJ[i];
    p.t += dt;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    let dead = p.t > .8 || hit(p.x, p.z) || !!p.dg !== !!inD;
    if (!dead) for (const m of MON) {
      if (!!m.dg !== !!inD) continue;
      if (Math.hypot(m.x - p.x, m.z - p.z) < (MT[m.ty].boss ? 1.1 : .65)) {
        pDmg(m, p.vx / 14, p.vz / 14);
        dead = 1;
        break;
      }
    }
    if (dead) {
      bus.emit('fx:burst', {
        x: p.x,
        y: .9,
        z: p.z,
        count: 6,
        color: '#8ad8ff',
        speed: 1.8,
        up: 1.8,
        life: .3
      });
      scene.remove(p.m);
      PPJ.splice(i, 1);
    } else {
      p.m.position.set(p.x, .95, p.z);
      if (rnd() < dt * 25) bus.emit('fx:burst', {
        x: p.x,
        y: .95,
        z: p.z,
        count: 1,
        color: '#bfe8ff',
        speed: .4,
        up: .6,
        life: .25
      });
    }
  }
}
export function atk(a) {
  if (store.attackCooldown > 0 || store.openPanel) return;
  const W = WPN();
  store.attackCooldown = W.cd;
  const c = Math.cos(a),
    s = Math.sin(a);
  setPlayerFacing(c, s);
  if (W.rng) {
    bus.emit('audio:sfx', {
      id: 'cast'
    });
    store.lungeTime = .08;
    store.lungeX = c;
    store.lungeZ = s;
    bus.emit('fx:burst', {
      x: store.playerX,
      y: .9,
      z: store.playerZ,
      count: 8,
      color: '#8ad8ff',
      speed: 1.6,
      up: .6,
      life: .35
    });
    const me = new THREE.Mesh(PJG, ppM);
    me.rotation.y = YAW;
    me.renderOrder = 3;
    me.scale.setScalar(.8);
    scene.add(me);
    PPJ.push({
      x: store.playerX + c * .5,
      z: store.playerZ + s * .5,
      vx: c * 14,
      vz: s * 14,
      t: 0,
      dg: inD,
      m: me
    });
    bus.emit('fx:burst', {
      x: store.playerX + c * .6,
      y: 1,
      z: store.playerZ + s * .6,
      count: 6,
      color: '#8ad8ff',
      speed: 1.5,
      up: 1.5,
      life: .25
    });
    return;
  }
  {
    bus.emit('combat:playerSwing', { x: store.playerX + c, z: store.playerZ + s, angle: a, weapon: eq('w') || 'sword' });
    store.lungeTime = .12;
    store.lungeX = c;
    store.lungeZ = s;
    bus.emit('audio:sfx', {
      id: eq('w') == 'axe' ? 'axe' : eq('w') == 'dagger' ? 'dagger' : 'swing'
    });
  }
  for (const m of MON.slice()) {
    if (!!m.dg !== !!inD) continue;
    const dx = m.x - store.playerX,
      dz = m.z - store.playerZ,
      d = Math.hypot(dx, dz) || .01;
    if (d < 1.9 && (d < .7 || (dx * c + dz * s) / d > .35)) pDmg(m, dx / d, dz / d);
  }
}
const PJ = [];
export let PJG;
let pjM;
export function shoot(m, q, TG) {
  TG = TG || PT;
  const n = q.vol || 1;
  for (let i = 0; i < n; i++) {
    const a = Math.atan2(TG.z - m.z, TG.x - m.x) + (i - (n - 1) / 2) * .3 + (m.bl > 0 ? (rnd() - .5) * 2.4 : 0),
      me = new THREE.Mesh(PJG, pjM[q.poi ? 1 : 0]);
    me.rotation.y = YAW;
    me.renderOrder = 3;
    scene.add(me);
    PJ.push({
      x: m.x,
      z: m.z,
      vx: Math.cos(a) * q.ps,
      vz: Math.sin(a) * q.ps,
      t: 0,
      dmg: mdg(m),
      poi: q.poi,
      m: me
    });
  }
}
export function pjUpd(dt) {
  ppjUpd(dt);
  for (let i = PJ.length - 1; i >= 0; i--) {
    const p = PJ[i];
    p.t += dt;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    let dead = p.t > 3 || hit(p.x, p.z);
    if (!dead && Math.hypot(p.x - store.playerX, p.z - store.playerZ) < .55) {
      hurt(p.dmg, p.poi);
      dead = 1;
    }
    if (!dead) for (const c of MER) if (c.ko <= 0 && Math.hypot(p.x - c.x, p.z - c.z) < .55) {
      mercHurt(c, p.dmg, p.poi);
      dead = 1;
      break;
    }
    if (dead) {
      scene.remove(p.m);
      PJ.splice(i, 1);
    } else p.m.position.set(p.x, 1 + .12 * Math.sin(p.t * 20), p.z);
  }
}
export const clearPJ = () => {
  for (const p of PJ) scene.remove(p.m);
  PJ.length = 0;
  for (const p of PPJ) scene.remove(p.m);
  PPJ.length = 0;
  for (const a of ARW) scene.remove(a.m);
  ARW.length = 0;
};
export function gainXp(n) {
  if (store.level >= MAXL) return;
  n = Math.max(1, Math.round(n * (store.restBonusTime > 0 ? 1.1 : 1)));
  store.xp += n;
  bus.emit('fx:floatText', {
    x: store.playerX,
    z: store.playerZ,
    text: '+' + n + ' XP',
    color: '#9ad0ff'
  });
  while (store.level < MAXL && store.xp >= xpNext()) {
    store.xp -= xpNext();
    store.level++;
    store.attrPoints++;
    store.maxHp = calcM();
    store.hp = store.maxHp;
    bus.emit('fx:floatText', {
      x: store.playerX,
      z: store.playerZ - .8,
      text: 'NÍVEL ' + store.level + '!',
      color: '#ffe066'
    });
    bus.emit('ui:banner', {
      title: 'NÍVEL ' + store.level,
      subtitle: '+1 ponto de atributo · inimigos também ficam mais fortes'
    });
    bus.emit('fx:burst', {
      x: store.playerX,
      y: 1,
      z: store.playerZ,
      count: 30,
      color: '#ffe066',
      speed: 3.5,
      up: 4.5,
      life: 1
    });
  }
  if (store.level >= MAXL) {
    store.xp = 0;
    bus.emit('ui:banner', {
      title: 'NÍVEL MÁXIMO',
      subtitle: 'Você alcançou o nível 300'
    });
  }
  bus.emit('ui:refresh', {});
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  ppM = Object.assign(new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: 0x7cd0ff,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }), {
    _k: 1
  });
  PJG = Object.assign(new THREE.PlaneGeometry(.9, .9), {
    _k: 1
  });
  pjM = [0xb060ff, 0x80ff60].map(c => new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: c,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
}

/** Ataca na direção em que o jogador está virado. Retorna false se o golpe ainda está em recarga. */
export function attackFacing() {
  if (store.attackCooldown > 0 || store.openPanel) return false;
  atk(Math.atan2(DA[store.playerDir][1], DA[store.playerDir][0]));
  return true;
}
