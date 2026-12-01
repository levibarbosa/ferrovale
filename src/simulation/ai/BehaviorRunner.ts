// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import * as THREE from 'three';
import { ri, rnd } from '../../core/Random';
import { CFG } from '../../core/SaveManager';
import { MT, POOL, RPOOL } from '../../data/enemies/forest-mobs.data';
import { THA } from '../../data/world/dungeons.data';
import { WNU, WTU, altM, updChunks } from '../../presentation/ChunkRenderer';
import { DY, SHM, mkm, pl, rmSp, sh } from '../../presentation/EntityRenderer';
import { COSY, FLM, SINY, SMAT, SPC, SWU, VPH, VPW, amb, cam, litAt, qp, scene, spr, sun, v3, vv } from '../../presentation/SceneManager';
import { sheet } from '../../presentation/art/CharacterSprites';
import { rep } from '../../presentation/art/PixelCanvas';
import { AU } from '../../presentation/audio/SynthAudioEngine';
import { bmsh, monVis, sw } from '../../presentation/feedback/HitFeedbackSystem';
import { FL, FT, ambUpd, burst, pfxUpd, smokeUpd } from '../../presentation/feedback/ParticlePool';
import { LPM, WGM } from '../../presentation/world/Buildings';
import { cgm } from '../../presentation/world/Caves';
import { NP } from '../../presentation/world/Village';
import { MER, mTgt, mercHurt, mercTp, mercUpd, sumHurt, sumUpd } from './AllySystem';
import { clearPJ, hurt, kill, mdg, pjUpd, rmMon, shoot } from '../combat/CombatSystem';
import { MAXL, calcM, lvB, xpNext } from '../combat/DamageCalculator';
import { SEEN, own } from '../inventory/InventorySystem';
import { pkUpd } from '../inventory/LootSystem';
import { fdir, findPath, fp, los, nhit, sdir, spotNear, steer, stop } from '../physics/MovementSystem';
import { biome, danger } from '../world/ChunkGenerator';
import { CAVES, caveClr, exitD, inD } from '../world/Dungeon';
import { baseSpot } from '../world/Housing';
import { hit } from '../world/SpatialGrid';
import { WCH, spawnVisitors, startEv } from '../world/WorldEvents';
import { $ } from '../../ui/dom';
import { fade, hud, toast, uiUpd } from '../../ui/hud/HudController';
import { drawMM } from '../../ui/hud/Minimap';
import { cur } from '../../ui/panels/ShopPanel';

let spT = 2;
let rmT = 3;
export const MON = [];
export const pickW = (A, lv) => {
  const F = A.filter(p => p[1] <= lv),
    t = F.reduce((a, p) => a + p[2], 0);
  let r = rnd() * t;
  for (const p of F) if ((r -= p[2]) < 0) return p[0];
  return F[0][0];
};
export const pickT = (th, lv) => pickW(POOL[th] || POOL.gruta, lv);
function spawnM(c) {
  for (let i = 0; i < 25; i++) {
    const a = rnd() * 6.28,
      r = 2 + rnd() * 6,
      x = c.x + Math.cos(a) * r,
      z = c.z + 1 + Math.abs(Math.sin(a)) * r;
    if (x > c.x - 5 && x < c.x + 5 && z < c.z + 9 && !hit(x, z) && !nhit(x, z)) {
      let ty = pickT(c.th, c.lv);
      if (ty == 4 && MON.some(m => m.ty == 4 && m.cv === c)) ty = 0;
      mkMon(ty, c, x, z);
      return;
    }
  }
}
export function mkMon(ty, c, x, z) {
  const L = c.lv + lvB(),
    q = MT[ty],
    t = q.cv ? rep(q.cv, .5, 1) : sheet(q.pal),
    k = q.sc || 1,
    m = {
      ty,
      lv: L,
      hp: Math.round(q.hp * (1 + (L - 1) * .85)),
      x,
      z,
      gx: x,
      gz: z,
      t,
      f: 0,
      anim: rnd() * 2,
      cd: 1,
      fl: 0,
      kx: 0,
      kz: 0,
      rp: 0,
      path: 0,
      cv: c,
      m: spr({
        width: q.w,
        height: q.h
      }, x, z, t),
      s: sh(x, z, 1.1 * k, .55 * k)
    };
  m.mhp = m.hp;
  if (m.m.material._k) {
    m.m.material = m.m.material.clone();
    SMAT.push(m.m.material);
  }
  m.bc = new THREE.Color(1, 1, 1);
  if (q.sc) m.m.scale.multiplyScalar(q.sc);
  if (q.al) {
    m.m.material.transparent = true;
    m.m.material.opacity = q.al;
  }
  MON.push(m);
  return m;
}
function bossUpd(m, dt, d) {
  const q = MT[m.ty],
    R2 = q.heavy ? 3.8 : 3;
  if (!m.ph && m.hp < m.mhp / 2) {
    m.ph = 1;
    m.fl = .4;
    FT(m.x, m.z, 'ENFURECIDO!', '#ff6060');
    for (let i = 0; i < 3; i++) {
      const [x, z] = spotNear(m.x, m.z, 3);
      mkMon(q.mn, m.cv, x, z).dg = 1;
      burst(x, .6, z, 10, '#b070ff', 1.5, 2, .5);
    }
  }
  m.sl = (m.sl === undefined ? 3 : m.sl) - dt;
  if (m.sl < .9 && m.sl >= 0 && !m.tel) {
    FT(m.x, m.z - .8, '!', '#ffb040', 1.7);
    AU.sfx('warn');
  }
  if (m.sl < 0) {
    AU.sfx('slam');
    m.sl = m.ph ? 3.2 : 5;
    if (Math.hypot(store.playerX - m.x, store.playerZ - m.z) < R2) hurt(mdg(m) + 2, q.poi);
    for (const c of MER) if (c.ko <= 0 && Math.hypot(c.x - m.x, c.z - m.z) < R2) mercHurt(c, mdg(m) + 2, q.poi);
    burst(m.x, .2, m.z, 24, '#ff6040', R2 * 1.6, 1, .5);
    FT(m.x, m.z, '!!', '#ff6060');
    m.tel = 0;
  } else m.tel = m.sl < .9;
}
/* dt = tempo de simulação (0 com qualquer interface bloqueante aberta) · rdt = tempo real, só para HUD/interface */
export function worldUpd(dt, rdt) {
  store.playTime += dt;
  smokeUpd(dt);
  store.restBonusTime -= dt;
  store.homeStoneCooldown -= dt;
  if (!inD && (store.visitorTimer -= dt) <= 0) {
    store.visitorTimer = 240;
    spawnVisitors();
  }
  if (!store.openPanel) mercUpd(dt);
  uiUpd(rdt, dt);
  if ((store.minimapTimer -= rdt) <= 0) {
    store.minimapTimer = .25;
    drawMM();
  }
  store.clock += dt / 200;
  store.daylight = inD ? .28 : (Math.sin(store.clock * 6.2832) + 1) / 2;
  const dk = inD ? 0 : Math.max(0, 1 - Math.abs(store.daylight - .38) / .16),
    LK = litAt(store.clock);
  amb.intensity = LK.ai;
  amb.color.setRGB(LK.A[0], LK.A[1], LK.A[2]);
  sun.color.setRGB(LK.C[0], LK.C[1], LK.C[2]);
  if (inD && store.dungeon) {
    const a = THA[store.dungeon.th];
    amb.color.setRGB(a[0], a[1], a[2]);
    sun.color.setHex(0xffe9c0);
  }
  sun.intensity = inD ? .3 : LK.si;
  if (inD) amb.intensity = store.dungeon && store.dungeon.ho ? .92 : .62;
  store.night = inD ? 0 : Math.min(1, Math.max(0, .52 - store.daylight) * 2.3);
  WGM.opacity = Math.min(.9, store.night) * (CFG.q ? .92 + .08 * Math.sin(store.simTimeMs * .011) * Math.sin(store.simTimeMs * .0037) : 1);
  LPM.opacity = store.night * .42 * (CFG.q ? .9 + .1 * Math.sin(store.simTimeMs * .013) + .05 * Math.sin(store.simTimeMs * .041) : 1);
  scene.background.setRGB(inD ? .02 : LK.B[0], inD ? .02 : LK.B[1], inD ? .04 : LK.B[2]);
  {
    const sf = inD ? .8 : .62 + .38 * Math.min(1, LK.si / .5);
    for (const k in SHM) SHM[k].opacity = +k * sf;
  }
  const dl = inD ? store.dungeon && store.dungeon.ho ? .95 : .62 : store.daylight;
  if (inD) SPC.setRGB(.45 + .5 * dl, .55 + .4 * dl, .85 + .1 * dl);else SPC.setRGB(LK.S[0], LK.S[1], LK.S[2]);
  WNU.value = Math.min(1, (SPC.r + SPC.g + SPC.b) / 2.85);
  SWU.value = WTU.value = store.simTimeMs / 1000;
  ambUpd(dt);
  for (let i = FLM.length - 1; i >= 0; i--) {
    const f = FLM[i];
    if (!f.parent || !f.parent.parent) {
      FLM.splice(i, 1);
      continue;
    }
    if (dt) f.scale.set(1, 1 + .2 * Math.sin(store.simTimeMs * .018 + i * 1.7) + .08 * Math.sin(store.simTimeMs * .047 + i), 1);
  }
  SMAT.forEach(m => m.color.copy(SPC));
  store.maxHp = calcM();
  store.hp = Math.min(store.hp, store.maxHp);
  store.attackCooldown -= dt;
  store.furyTime -= dt;
  store.hurtInvuln -= dt;
  if (store.barrierTime > 0) {
    store.barrierTime -= dt;
    if (store.barrierTime <= 0) store.barrierShield = 0;
  }
  store.poisonImmuneTime -= dt;
  if (store.barrierShield <= 0) store.barrierTime = Math.min(store.barrierTime, 0);
  store.swingTime -= dt;
  if (store.poisonTime > 0 && !store.openPanel) {
    store.poisonTime -= dt;
    store.poisonTick += dt;
    if (store.poisonTick >= 1.2) {
      store.poisonTick = 0;
      store.hp -= 1;
      FT(store.playerX, store.playerZ, '-1', '#9ae05a');
    }
  }
  altM.opacity = .35 + .18 * Math.sin(store.clock * 500);
  sw.visible = store.swingTime > 0;
  sw.material.opacity = Math.max(0, store.swingTime / store.swingDuration) * .9;
  for (const c of CAVES) c.gl.material.opacity = caveClr(c) ? .05 : .3 + .1 * Math.sin(store.clock * 300 + c.x);
  cgm.opacity = .42 + .1 * Math.sin(store.clock * 700) + .05 * Math.sin(store.clock * 1900);
  if ((spT -= dt) <= 0) {
    spT = 4;
    if (!inD && MON.length < 40) for (const c of CAVES) if (Math.hypot(c.x - store.playerX, c.z - store.playerZ) < 50 && !caveClr(c) && MON.filter(m => m.cv === c).length < c.max) spawnM(c);
  }
  if (!inD && (rmT -= dt) <= 0) {
    rmT = 4;
    const d0 = Math.hypot(store.playerX, store.playerZ),
      cap = d0 < 40 ? 0 : Math.min(6, 2 + Math.floor(d0 / 70)) + (store.daylight < .35 ? 2 : 0);
    if (cap && MON.length < 40 && MON.filter(m => m.cv.roam).length < cap) for (let i = 0; i < 10; i++) {
      const a = rnd() * 6.28,
        r = 17 + rnd() * 6,
        x = store.playerX + Math.cos(a) * r,
        z = store.playerZ + Math.sin(a) * r;
      if (Math.hypot(x, z) < 38 || hit(x, z) || nhit(x, z)) continue;
      const lv = danger(x, z),
        ty = pickW(RPOOL[biome(x, z)].concat(store.daylight < .35 ? [[11, 1, 3]] : []), lv),
        pk = ty == 9 || ty == 18 || ty == 25 ? 1 + ri(3) : 1;
      for (let j = 0; j < pk; j++) {
        const xx = x + (rnd() - .5) * 2.5,
          zz = z + (rnd() - .5) * 2.5;
        if (!hit(xx, zz)) mkMon(ty, {
          x: xx,
          z: zz,
          lv,
          roam: 1
        }, xx, zz);
      }
      break;
    }
  }
  if (!store.openPanel) {
    pjUpd(dt);
    pkUpd(dt);
    sumUpd(dt);
  }
  pfxUpd(dt);
  if (!inD && !store.openPanel && (store.eventTimer -= dt) <= 0) {
    store.eventTimer = 60 + rnd() * 60;
    if (Math.hypot(store.playerX, store.playerZ) > 40) startEv();
  }
  for (let i = WCH.length - 1; i >= 0; i--) if (Math.hypot(WCH[i].x - store.playerX, WCH[i].z - store.playerZ) > 90) {
    rmSp(WCH[i]);
    WCH.splice(i, 1);
  }
  for (let i = NP.length - 1; i >= 0; i--) {
    const n = NP[i];
    if (n.ttl !== undefined && (n.ttl -= dt) <= 0 && !(store.openPanel && cur === n.shop) && Math.hypot(n.x - store.playerX, n.z - store.playerZ) > 5) {
      NP.splice(i, 1);
      rmSp(n);
      n.bb.remove();
      if (n.ex) n.ex.forEach(o => scene.remove(o));
    }
  }
  store.bombFlash -= dt;
  bmsh.visible = store.bombFlash > 0;
  if (store.bombFlash > 0) {
    bmsh.position.set(store.playerX, .8, store.playerZ + .2);
    bmsh.material.opacity = store.bombFlash / .35;
  }
  store.clickMarkerTime -= dt;
  mkm.visible = store.clickMarkerTime > 0;
  mkm.material.opacity = Math.max(0, store.clickMarkerTime / .6);
  for (const m of MON.slice()) {
    if (!!m.dg !== !!inD) continue;
    const dP = Math.hypot(store.playerX - m.x, store.playerZ - m.z),
      q = MT[m.ty],
      hd = Math.hypot(m.x - m.cv.x, m.z - m.cv.z),
      lea = m.cv.roam ? 16 : 11;
    if (m.cv.roam && dP > 60) {
      rmMon(m);
      continue;
    }
    if (dP > 45 || store.openPanel) continue;
    if (dP < 14) SEEN.add(m.ty);
    const TG = mTgt(m, dt),
      dx = TG.x - m.x,
      dz = TG.z - m.z,
      d = Math.hypot(dx, dz),
      HT = (v, p) => {
        if (m.bl > 0) {
          FT(m.x, m.z, 'ERROU', '#c8c8d0');
          return;
        }
        if (TG.sm) return sumHurt(TG, v);
        if (TG.ci === undefined) {
          store.lastHitBy = m;
          hurt(v, p);
          store.lastHitBy = null;
        } else mercHurt(TG, v, p);
      };
    if (q.boss) bossUpd(m, dt, dP);
    m.cd -= dt;
    let mv = 0;
    if (m.bld > 0) {
      m.bld -= dt;
      m.bt = (m.bt || 0) - dt;
      if (m.bt <= 0) {
        m.bt = .5;
        m.hp -= m.bdm;
        m.fl = .1;
        FT(m.x, m.z, '-' + m.bdm, '#ff4060');
        burst(m.x, .7, m.z, 3, '#c01030', 1, 1, .4);
        if (m.hp <= 0) {
          kill(m);
          continue;
        }
      }
    }
    if (m.bl > 0) {
      m.bl -= dt;
      if (rnd() < dt * 5) burst(m.x, 1.4, m.z, 1, '#b8b8c4', .4, .4, .6);
    }
    if (m.stn > 0) {
      m.stn -= dt;
      if (rnd() < dt * 8) burst(m.x, 1.5, m.z, 1, '#ffe066', .7, .3, .4);
    } else if (m.kx || m.kz) {
      if (m.dash > 0) {
        m.dash -= dt;
        if (d < 1.2 && m.cd <= 0) {
          m.cd = .9;
          HT(mdg(m) + 1);
        }
        if (rnd() < dt * 30) burst(m.x, .3, m.z, 1, '#c080ff', .5, 1, .4);
      }
      const nx = m.x + m.kx * dt,
        nz = m.z + m.kz * dt;
      if (!hit(nx, m.z)) m.x = nx;
      if (!hit(m.x, nz)) m.z = nz;
      m.kx *= .85;
      m.kz *= .85;
      if (Math.abs(m.kx) + Math.abs(m.kz) < .3) m.kx = m.kz = 0;
    } else if (d < (q.r || 7) && hd < lea) {
      if (q.knight) {
        m.dc = (m.dc === undefined ? 2 : m.dc) - dt;
        if (m.dc <= 0 && d > 2 && d < 7 && los(m.x, m.z, TG.x, TG.z)) {
          m.dc = 4.5;
          m.kx = dx / d * 11;
          m.kz = dz / d * 11;
          m.dash = .45;
          FT(m.x, m.z, 'INVESTIDA!', '#c080ff');
        }
      }
      const sp = q.sp * dt,
        L2 = los(m.x, m.z, TG.x, TG.z),
        chase = () => {
          if (L2) return steer(m, dx, dz, sp);
          if ((m.rp -= dt) <= 0 || !m.path) {
            m.rp = .6;
            m.path = findPath(m.x, m.z, TG.x, TG.z) || [];
          }
          return fp(m, sp);
        };
      if (q.shoot) {
        m.sc2 = (m.sc2 === undefined ? .8 + rnd() : m.sc2) - dt;
        if (d < q.keep && L2) mv = steer(m, -dx, -dz, sp * .8);else if (d > q.rng || !L2) mv = chase();
        if (m.sc2 <= 0 && d <= q.rng + 1 && L2) {
          m.sc2 = q.rate;
          shoot(m, q, TG);
        }
        if (d < .9 && m.cd <= 0) {
          m.cd = 1.2;
          HT(mdg(m), q.poi);
        }
      } else if (d > (q.rng || .85)) {
        if (q.fly) {
          const a = Math.atan2(dz, dx) + Math.sin(m.anim * 6) * .9,
            nx = m.x + Math.cos(a) * sp,
            nz = m.z + Math.sin(a) * sp;
          if (!inD || !hit(nx, nz)) {
            m.x = nx;
            m.z = nz;
            mv = 1;
          } else mv = chase();
        } else mv = chase();
      } else if (m.cd <= 0) {
        m.cd = q.acd || 1.1;
        HT(mdg(m), q.poi);
      }
    } else {
      if (Math.hypot(m.gx - m.x, m.gz - m.z) < .3 || rnd() < dt * .2) {
        const a = rnd() * 6.28,
          r = rnd() * (m.dg ? 3.5 : 6),
          gx = m.cv.x + Math.cos(a) * r,
          gz = m.cv.z + (m.dg ? 1 + Math.sin(a) * r : 2 + Math.abs(Math.sin(a)) * r);
        if (!hit(gx, gz)) {
          m.gx = gx;
          m.gz = gz;
        } else {
          m.gx = m.x;
          m.gz = m.z;
        }
      }
      mv = steer(m, m.gx - m.x, m.gz - m.z, q.sp * dt * .5);
    }
    for (const o of MON) if (o !== m && !!o.dg === !!m.dg) {
      const ox = m.x - o.x,
        oz = m.z - o.z,
        od = Math.hypot(ox, oz) || .01;
      if (od < .6) {
        const ax = m.x + ox / od * dt,
          az = m.z + oz / od * dt;
        if (!hit(ax, az)) {
          m.x = ax;
          m.z = az;
        }
      }
    }
    m.anim += dt;
    const [x, z] = qp(m.x, m.z);
    m.m.position.set(x, q.fly ? .9 + .15 * Math.sin(m.anim * 8) : 0, z);
    m.s.position.set(x, .03, z);
    if (q.cv) {
      const fr = (m.anim * (q.fly ? 9 : q.fps || 3) | 0) % 2 * .5;
      if (q.flip) {
        const sx2 = (m.x - (m.lx ?? m.x)) * COSY - (m.z - (m.lz ?? m.z)) * SINY;
        if (Math.abs(sx2) > .0005) m.fl2 = sx2 < 0;
        m.t.repeat.x = m.fl2 ? -.5 : .5;
        m.t.offset.set(fr + (m.fl2 ? .5 : 0), 0);
      } else m.t.offset.set(fr, 0);
    } else m.t.offset.set(mv ? (m.anim / .15 | 0) % 4 * .25 : 0, 1 - (sdir(m, fdir(dx, dz), dt) + 1) * .125);
    m.lx = m.x;
    m.lz = m.z;
    if (m.aura) {
      m.aura.position.set(x, .04, z);
      m.aura.material.opacity = .38 + .15 * Math.sin(m.anim * 6);
      if (rnd() < dt * 8) burst(m.x, .3, m.z, 1, m.ac, .5, 2, .6);
    }
    if (m.tag) {
      vv.set(m.x, (m.m.scale.y + .35) / .866, m.z).project(cam);
      m.tag.style.left = (vv.x * .5 + .5) * VPW() + 'px';
      m.tag.style.top = (-vv.y * .5 + .5) * VPH() + 'px';
      m.tag.style.display = d < 28 && !store.openPanel ? 'block' : 'none';
    }
  }
  for (const m of MON) {
    if (m.fl > 0) m.fl = Math.max(0, m.fl - dt);
    if (m.sq > 0) m.sq = Math.max(0, m.sq - dt);
    monVis(m);
  }
  for (let i = DY.length - 1; i >= 0; i--) {
    const o = DY[i];
    o.t += dt;
    const f = Math.min(1, 1 - o.t / .3);
    if (f <= 0) {
      rmSp(o.m);
      DY.splice(i, 1);
    } else {
      o.m.m.scale.y = o.sy * f;
      if (o.m.m.material) o.m.m.material.color.setRGB(1, 1, 1);
    }
  }
  if (store.hurtInvuln > 0 && (store.hurtInvuln * 20 | 0) % 2) pl.material.color.setRGB(1, .3, .3);else if (store.poisonTime > 0) pl.material.color.setRGB(.62, 1, .5);
  $('hpf').style.width = Math.max(0, store.hp / store.maxHp * 100) + '%';
  $('shf').style.width = Math.min(100, store.barrierShield / store.maxHp * 100) + '%';
  $('hpt').textContent = Math.max(0, Math.ceil(store.hp)) + '/' + store.maxHp;
  $('xpf').style.width = (store.level >= MAXL ? 100 : Math.min(100, store.xp / xpNext() * 100)) + '%';
  for (let i = FL.length - 1; i >= 0; i--) {
    const f = FL[i];
    f.a += rdt;
    v3.set(f.x, 2.4 + f.a * 1.2, f.z).project(cam);
    f.e.style.left = (v3.x * .5 + .5) * VPW() + 'px';
    f.e.style.top = (-v3.y * .5 + .5) * VPH() + 'px';
    f.e.style.display = 'block';
    f.e.style.opacity = 1 - f.a / .9;
    f.e.style.transform = 'translate(-50%,-100%) scale(' + f.k * (1 + Math.max(0, .18 - f.a) * (f.k > 1 ? 4.5 : 3)) + ')';
    if (f.a > .9) {
      f.e.remove();
      FL.splice(i, 1);
    }
  }
  if (store.hp <= 0) {
    if (own.phoenix > 0) {
      own.phoenix--;
      if (!own.phoenix) delete own.phoenix;
      store.hp = store.maxHp;
      store.poisonTime = 0;
      store.hurtInvuln = 2;
      FT(store.playerX, store.playerZ, 'RENASCIDO!', '#ffb020');
      toast('A Pena de Fênix queimou e você renasceu!', '#ffc850');
      hud();
    } else {
      fade();
      AU.sfx('faint');
      if (inD) exitD();
      store.gold = Math.floor(store.gold * .75);
      store.hp = store.maxHp;
      store.poisonTime = 0;
      [store.playerX, store.playerZ] = baseSpot();
      store.camX = store.playerX;
      store.camZ = store.playerZ;
      MON.forEach(m => m.kx = m.kz = 0);
      clearPJ();
      stop();
      updChunks(1);
      mercTp();
      hud();
      toast(store.baseHouseKey ? 'Você desmaiou e acordou em casa, sem parte do ouro' : 'Você desmaiou e perdeu parte do ouro...');
    }
  }
}
/* interiores e fumaça */
