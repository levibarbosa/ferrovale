// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import * as THREE from 'three';
import { bus } from '../../core/EventBus';
import { store } from '../../core/GameStore';
import { ri, rnd } from '../../core/Random';
import { save } from '../../core/SaveManager';
import { MT } from '../../data/enemies/forest-mobs.data';
import { MCL } from '../../data/world/mercenaries.data';
import { rmSp, sh } from '../../presentation/EntityRenderer';
import { YAW, scene, spr } from '../../presentation/SceneManager';
import { sheet } from '../../presentation/art/CharacterSprites';
import { T2 } from '../../presentation/art/PixelCanvas';
import { glowC } from '../../presentation/world/Props3D';
import { MON } from './BehaviorRunner';
import { PJG, kill } from '../combat/CombatSystem';
import { dmgNow, spd } from '../combat/DamageCalculator';
import { has, own } from '../inventory/InventorySystem';
import { DA, fdir, findPath, fp, freeNear, los, mvTo, sdir, steer } from '../physics/MovementSystem';
import { inD } from '../world/Dungeon';
import { hit } from '../world/SpatialGrid';
import { $ } from '../../ui/dom';
export const SUM = [];
export function summonSk() {
  const [x, z] = freeNear(store.playerX + (rnd() - .5) * 2, store.playerZ + 1, 2),
    t = sheet(MT[3].pal),
    S = {
      sm: 1,
      x,
      z,
      t2: t,
      an: 0,
      cd: .5,
      t: 30,
      dg: inD,
      ko: 0,
      mhp: Math.round(store.maxHp * .6 + store.level * 4),
      dm: Math.max(2, Math.round(dmgNow() * .5)),
      m: spr({
        width: 16,
        height: 24
      }, x, z, t),
      s: sh(x, z, 1.1, .55)
    };
  S.hp = S.mhp;
  SUM.push(S);
  bus.emit('fx:burst', {
    x: x,
    y: .6,
    z: z,
    count: 22,
    color: '#b070ff',
    speed: 2,
    up: 2.6,
    life: .7
  });
  bus.emit('fx:floatText', {
    x: x,
    z: z,
    text: 'ESQUELETO!',
    color: '#d8d0ff'
  });
  bus.emit('ui:toast', {
    text: 'Um esqueleto aliado se ergue por 30s',
    color: '#d8d0ff'
  });
}
export function sumHurt(S, v) {
  if (S.ko) return;
  S.hp -= v;
  bus.emit('fx:floatText', {
    x: S.x,
    z: S.z,
    text: '-' + v,
    color: '#d8d0c8'
  });
}
export function sumUpd(dt) {
  for (let i = SUM.length - 1; i >= 0; i--) {
    const S = SUM[i];
    S.t -= dt;
    if (S.t <= 0 || S.hp <= 0 || !!S.dg !== !!inD) {
      S.ko = 1;
      bus.emit('fx:burst', {
        x: S.x,
        y: .8,
        z: S.z,
        count: 14,
        color: '#d8d8c8',
        speed: 2,
        up: 2.5,
        life: .6
      });
      rmSp(S);
      SUM.splice(i, 1);
      continue;
    }
    S.cd -= dt;
    let tg = null,
      b = 8;
    for (const m of MON) {
      if (!!m.dg !== !!inD) continue;
      const e = Math.hypot(m.x - S.x, m.z - S.z);
      if (e < b) {
        b = e;
        tg = m;
      }
    }
    let mv = 0,
      fx = store.playerX - S.x,
      fz = store.playerZ - S.z;
    if (tg) {
      fx = tg.x - S.x;
      fz = tg.z - S.z;
      if (b > .9) mv = mvTo(S, fx, fz, 3.4 * dt);else if (S.cd <= 0) {
        S.cd = .9;
        mHit(S, tg, S.dm);
      }
    } else if (Math.hypot(fx, fz) > 2.2) mv = mvTo(S, fx, fz, 4.2 * dt);
    if (Math.hypot(store.playerX - S.x, store.playerZ - S.z) > 20) {
      [S.x, S.z] = freeNear(store.playerX, store.playerZ, 2);
    }
    S.an += dt;
    S.m.position.set(S.x, 0, S.z);
    S.s.position.set(S.x, .03, S.z);
    S.t2.offset.set(mv ? (S.an / .15 | 0) % 4 * .25 : 0, 1 - (sdir(S, fdir(fx, fz), dt) + 1) * .125);
    S.m.visible = S.t > 3 || (S.t * 6 | 0) % 2 == 0;
  }
}
export const MER = [];
export const ARW = [];
export const PT = {
  get x() {
    return store.playerX;
  },
  get z() {
    return store.playerZ;
  }
};
let arM;
export const hireCost = C => Math.round(C.base * (1 + (store.level - 1) * .3));
export const wage = C => Math.round(hireCost(C) * .08);
export const mMhp = c => Math.round((12 + store.level * 2.2) * MCL[c.ci].hp * (1 + .2 * c.a));
export const mDmg = c => Math.max(1, Math.round((2 + store.level * .6) * MCL[c.ci].dm * (1 + .18 * c.w)));
export const mBlk = c => Math.floor(c.a / 3);
export const mercPow = () => MER.reduce((a, c) => a + (c.ko > 0 ? 0 : mDmg(c) / MCL[c.ci].cd), 0);
export function upCostM(c, s2) {
  const t = c[s2];
  if (t >= 10) return null;
  const n = t + 1,
    m = {
      ore: n,
      [s2 == 'w' ? 'bone' : 'pelt']: Math.ceil(n / 2)
    };
  if (n >= 5 && n <= 7) m.stE = 1;else if (n >= 8 && n <= 9) m.stE = 2;else if (n == 10) m.stL = 1;
  return {
    g: Math.round(90 * n ** 1.7 * (1 + store.level * .05)),
    m
  };
}
export function mkMerc(ci, name, w, a) {
  const C = MCL[ci],
    [x, z] = freeNear(store.playerX + (rnd() - .5) * 2, store.playerZ + 1, 2),
    t = sheet(C.pal),
    c = {
      ci,
      n: name,
      w: w | 0,
      a: a | 0,
      x,
      z,
      t,
      dir: 0,
      anim: 0,
      cd: 1,
      hc: 2,
      rt: 0,
      ko: 0,
      path: 0,
      sd: 1,
      m: spr({
        width: 16,
        height: 24
      }, x, z, t),
      s: sh(x, z, 1.1, .55)
    };
  c.mhp = mMhp(c);
  c.hp = c.mhp;
  MER.push(c);
  return c;
}
export function mercTp() {
  MER.forEach((c, i) => {
    if (c.ko > 0) return;
    const [a, b] = freeNear(store.playerX + (i - 1) * .9, store.playerZ + 1, 2);
    c.x = a;
    c.z = b;
    c.path = 0;
    c.tg = null;
  });
}
export function mercHurt(c, d, poi) {
  if (c.ko > 0) return;
  d = Math.max(1, Math.round(d) - mBlk(c));
  c.hp -= d;
  bus.emit('fx:floatText', {
    x: c.x,
    z: c.z,
    text: '-' + d,
    color: '#ffa080'
  });
  if (c.hp <= 0) {
    c.hp = 0;
    c.ko = own.hglass ? 20 : 25;
    c.tg = null;
    c.m.visible = c.s.visible = false;
    bus.emit('fx:burst', {
      x: c.x,
      y: .8,
      z: c.z,
      count: 14,
      color: '#c8c8c8',
      speed: 2,
      up: 2.5,
      life: .6
    });
    bus.emit('ui:toast', {
      text: c.n + ' caiu! Volta em ' + c.ko + 's',
      color: '#ffb0a0'
    });
  }
}
export function mTgt(m, dt) {
  m.tr = (m.tr || 0) - dt;
  if (m.tr <= 0) {
    m.tr = .6;
    let b = Math.hypot(store.playerX - m.x, store.playerZ - m.z),
      t = null;
    for (const c of MER) {
      if (c.ko > 0) continue;
      let e = Math.hypot(c.x - m.x, c.z - m.z);
      if (MCL[c.ci].k == 'tank' && e < 5) e *= .4;
      if (e < b) {
        b = e;
        t = c;
      }
    }
    for (const S of SUM) {
      if (S.ko || !!S.dg !== !!m.dg) continue;
      const e = Math.hypot(S.x - m.x, S.z - m.z) * .35;
      if (e < b && e < 4) {
        b = e;
        t = S;
      }
    }
    m.tgm = t;
  }
  if (m.tgm && m.tgm.ko > 0) m.tgm = null;
  return m.tgm || PT;
}
export function mHit(c, m, dm) {
  c = c || m;
  const q = MT[m.ty],
    dx = m.x - c.x + .01,
    dz = m.z - c.z,
    d = Math.hypot(dx, dz) || 1,
    kb = q.boss || q.heavy || m.el ? 0 : 2.5;
  m.hp -= dm;
  m.fl = .15;
  m.sq = .1;
  m.kx = dx / d * kb;
  m.kz = dz / d * kb;
  bus.emit('fx:floatText', {
    x: m.x,
    z: m.z,
    text: '-' + dm,
    color: '#ffd8a0'
  });
  bus.emit('fx:burst', {
    x: m.x,
    y: .9,
    z: m.z,
    count: 3,
    color: '#ffe0a0',
    speed: 1.6,
    up: 1.6,
    life: .25
  });
  if (m.hp <= 0 && MON.includes(m)) kill(m);
}
export function hireMerc(i) {
  const C = MCL[i];
  if (!C) return;
  if (MER.length >= 3) {
    bus.emit('ui:shopSay', {
      text: 'Você já tem 3 mercenários. Dispense um na ficha.'
    });
    return;
  }
  const cost = hireCost(C);
  if (store.gold < cost) {
    bus.emit('ui:shopSay', {
      text: 'Faltam moedas. Volte com ' + cost + ' G.'
    });
    bus.emit('ui:toast', {
      text: 'Ouro insuficiente!'
    });
    return;
  }
  const used = MER.map(c => c.n),
    fr = C.nm.filter(n => !used.includes(n)),
    nm = fr[ri(fr.length)] || C.nm[0];
  store.gold -= cost;
  mkMerc(i, nm, 0, 0);
  bus.emit('ui:shopSay', {
    text: 'Contrato fechado! ' + nm + ' agora segue você.'
  });
  bus.emit('ui:banner', {
    title: 'NOVO ALIADO',
    subtitle: nm + ' · ' + C.n
  });
  bus.emit('ui:refresh', {});
  bus.emit('ui:panelRefresh', {
    panel: 'shop'
  });
  save();
}
export function upMerc(i, s2) {
  const c = MER[i];
  if (!c) return;
  const u = upCostM(c, s2);
  if (!u || !has(u.m) || store.gold < u.g) {
    bus.emit('ui:toast', {
      text: 'Faltam materiais ou ouro'
    });
    return;
  }
  for (const [k, v] of Object.entries(u.m)) {
    own[k] -= v;
    if (!own[k]) delete own[k];
  }
  store.gold -= u.g;
  c[s2]++;
  const o = c.mhp;
  c.mhp = mMhp(c);
  c.hp += Math.max(0, c.mhp - o);
  bus.emit('fx:burst', {
    x: c.x,
    y: 1,
    z: c.z,
    count: 18,
    color: '#c89aff',
    speed: 2,
    up: 3,
    life: .7
  });
  bus.emit('fx:floatText', {
    x: c.x,
    z: c.z,
    text: 'MELHORADO',
    color: '#ffe066'
  });
  bus.emit('ui:refresh', {});
  bus.emit('ui:panelRefresh', {
    panel: 'character'
  });
  save();
}
export function dismissAsk(i) {
  const c = MER[i];
  if (!c) return;
  if (!c.cf) {
    c.cf = 1;
    bus.emit('ui:panelRefresh', {
      panel: 'character'
    });
    return;
  }
  rmSp(c);
  MER.splice(i, 1);
  bus.emit('ui:toast', {
    text: c.n + ' foi dispensado',
    color: '#f4c542'
  });
  bus.emit('ui:refresh', {});
  bus.emit('ui:panelRefresh', {
    panel: 'character'
  });
  save();
}
let lastDN;
let pT = 0;
let lParty = '';
function payWages() {
  if (!MER.length) return;
  let tot = 0;
  for (const c of MER.slice()) {
    const w = wage(MCL[c.ci]);
    if (store.gold >= w) {
      store.gold -= w;
      tot += w;
    } else {
      rmSp(c);
      MER.splice(MER.indexOf(c), 1);
      bus.emit('ui:toast', {
        text: c.n + ' foi embora: salário atrasado',
        color: '#ff8a8a'
      });
    }
  }
  if (tot) bus.emit('ui:toast', {
    text: 'Salários pagos: -' + tot + ' G',
    color: '#f4c542'
  });
  bus.emit('ui:refresh', {});
  save();
}
export function mercUpd(dt) {
  const fx = DA[store.playerDir][0],
    fz = DA[store.playerDir][1];
  if (Math.floor(store.clock) > lastDN) {
    lastDN = Math.floor(store.clock);
    payWages();
  }
  MER.forEach((c, i) => {
    const C = MCL[c.ci];
    c.mhp = mMhp(c);
    if (inD && store.dungeon && store.dungeon.ho) {
      if (c.ko > 0) {
        c.ko -= dt;
        if (c.ko <= 0) {
          c.ko = 0;
          c.hp = Math.round(c.mhp * .4);
          c.m.visible = c.s.visible = true;
        }
      }
      return;
    }
    if (c.ko > 0) {
      c.ko -= dt;
      if (c.ko <= 0) {
        const [a, b] = freeNear(store.playerX - fx, store.playerZ - fz, 2);
        c.x = a;
        c.z = b;
        c.hp = Math.round(c.mhp * .4);
        c.path = 0;
        c.m.visible = c.s.visible = true;
        bus.emit('fx:floatText', {
          x: c.x,
          z: c.z,
          text: 'DE PÉ!',
          color: '#9ad0ff'
        });
      }
      return;
    }
    c.hp = Math.min(c.hp, c.mhp);
    c.cd -= dt;
    c.hc -= dt;
    const dp = Math.hypot(store.playerX - c.x, store.playerZ - c.z);
    if (dp > 22) {
      const [a, b] = freeNear(store.playerX - fx, store.playerZ - fz, 2);
      c.x = a;
      c.z = b;
      c.path = 0;
      c.tg = null;
    }
    if (C.heal && c.hc <= 0) {
      let tg = null,
        wr = .7;
      if (store.hp > 0 && store.hp / store.maxHp < wr && dp < 8) {
        tg = PT;
        wr = store.hp / store.maxHp;
      }
      for (const o of MER) if (o.ko <= 0 && o.hp / o.mhp < wr && Math.hypot(o.x - c.x, o.z - c.z) < 8) {
        tg = o;
        wr = o.hp / o.mhp;
      }
      if (tg) {
        c.hc = 5;
        const f = .14 + .012 * c.w;
        if (tg === PT) {
          const v = Math.round(store.maxHp * f);
          store.hp = Math.min(store.maxHp, store.hp + v);
          bus.emit('fx:floatText', {
            x: store.playerX,
            z: store.playerZ,
            text: '+' + v,
            color: '#7dff7d'
          });
        } else {
          const v = Math.round(tg.mhp * f);
          tg.hp = Math.min(tg.mhp, tg.hp + v);
          bus.emit('fx:floatText', {
            x: tg.x,
            z: tg.z,
            text: '+' + v,
            color: '#7dff7d'
          });
        }
        bus.emit('fx:burst', {
          x: tg.x,
          y: 1,
          z: tg.z,
          count: 10,
          color: '#9aff9a',
          speed: 1.2,
          up: 2.5,
          life: .6
        });
      }
    }
    if ((c.rt -= dt) <= 0) {
      c.rt = .4;
      c.tg = null;
      let b = C.rng ? 8 : 6.5;
      for (const m of MON) {
        if (!!m.dg !== !!inD) continue;
        const e = Math.hypot(m.x - c.x, m.z - c.z);
        if (e < b && Math.hypot(m.x - store.playerX, m.z - store.playerZ) < 8) {
          b = e;
          c.tg = m;
        }
      }
    }
    if (c.tg && !MON.includes(c.tg)) c.tg = null;
    const ox = c.x,
      oz = c.z,
      go = (x, z, sp) => {
        if (los(c.x, c.z, x, z)) return steer(c, x - c.x, z - c.z, sp);
        if ((c.rp = (c.rp || 0) - dt) <= 0 || !c.path) {
          c.rp = .6;
          c.path = findPath(c.x, c.z, x, z) || [];
        }
        return fp(c, sp);
      };
    let mv = 0;
    c.face = null;
    if (c.tg) {
      const m = c.tg,
        dx = m.x - c.x,
        dz = m.z - c.z,
        d = Math.hypot(dx, dz) || .01,
        L3 = los(c.x, c.z, m.x, m.z);
      c.face = [dx, dz];
      if (C.rng) {
        if (d > C.rng || !L3) mv = go(m.x, m.z, 3.4 * dt);else if (d < 2.2) mv = steer(c, -dx, -dz, 3 * dt);
        if (c.cd <= 0 && d <= C.rng + .6 && L3) {
          c.cd = C.cd;
          const me = new THREE.Mesh(PJG, arM);
          me.rotation.y = YAW;
          me.scale.setScalar(.6);
          me.renderOrder = 3;
          scene.add(me);
          ARW.push({
            x: c.x,
            z: c.z,
            m: me,
            tg: m,
            dm: mDmg(c),
            t: 0
          });
        }
      } else if (d > 1.05) mv = go(m.x, m.z, 3.6 * dt);else if (c.cd <= 0) {
        c.cd = C.cd;
        mHit(c, m, mDmg(c));
      }
    } else if (dp > 2.4) {
      const o = i - 1,
        tx2 = store.playerX - fx * 1.6 - fz * o * 1.3,
        tz2 = store.playerZ - fz * 1.6 + fx * o * 1.3;
      mv = go(tx2, tz2, (dp > 5 ? spd() * 1.05 : 3.4) * dt);
    }
    for (const o of MER) if (o !== c && o.ko <= 0) {
      const ex = c.x - o.x,
        ez = c.z - o.z,
        ed = Math.hypot(ex, ez) || .01;
      if (ed < .6 && !hit(c.x + ex / ed * dt, c.z + ez / ed * dt)) {
        c.x += ex / ed * dt;
        c.z += ez / ed * dt;
      }
    }
    if (mv) c.anim += dt;
    const fd = c.face ? fdir(c.face[0], c.face[1]) : Math.hypot(c.x - ox, c.z - oz) > 1e-4 ? fdir(c.x - ox, c.z - oz) : c.dir;
    sdir(c, fd, dt);
    c.t.offset.set((mv ? (c.anim / .15 | 0) % 4 : 0) * .25, 1 - (c.dir + 1) * .125);
    c.m.position.set(c.x, 0, c.z);
    c.s.position.set(c.x, .03, c.z);
  });
  for (let i = ARW.length - 1; i >= 0; i--) {
    const a = ARW[i],
      m = a.tg;
    a.t += dt;
    if (!MON.includes(m) || a.t > 1.6) {
      scene.remove(a.m);
      ARW.splice(i, 1);
      continue;
    }
    const dx = m.x - a.x,
      dz = m.z - a.z,
      d = Math.hypot(dx, dz);
    if (d < .5) {
      mHit(null, m, a.dm);
      scene.remove(a.m);
      ARW.splice(i, 1);
      continue;
    }
    a.x += dx / d * 13 * dt;
    a.z += dz / d * 13 * dt;
    a.m.position.set(a.x, .9, a.z);
    if (rnd() < dt * 20) bus.emit('fx:burst', {
      x: a.x,
      y: .9,
      z: a.z,
      count: 1,
      color: '#ffe066',
      speed: .2,
      up: .3,
      life: .25
    });
  }
  if ((pT -= dt) <= 0) {
    pT = .25;
    const h = MER.map(c => `<div class="pm${c.ko > 0 ? ' ko' : ''}"><span>${c.n}</span>${c.ko > 0 ? `<span>K.O. ${Math.ceil(c.ko)}s</span>` : `<div class="bar"><i style="width:${Math.max(0, c.hp / c.mhp * 100)}%"></i></div>`}</div>`).join('');
    if (h !== lParty) {
      lParty = h;
      $('party').innerHTML = h;
    }
  }
}
/* ===== áudio =====
   Sem arquivos no projeto: trilhas e efeitos são SINTETIZADOS em tempo real (Web Audio), não são gravações.
   Para usar arquivos próprios, preencha AUDIO_ASSETS com caminhos relativos (ex.: 'audio/vila.ogg'); se o arquivo
   carregar, ele substitui o som sintetizado daquele slot; se falhar, o sintetizado continua sendo usado. */

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  arM = Object.assign(new THREE.MeshBasicMaterial({
    map: T2(glowC),
    color: 0xffe066,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }), {
    _k: 1
  });
  lastDN = Math.floor(store.clock);
}
