// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { CFG } from '../../core/SaveManager';
import { MT } from '../../data/enemies/forest-mobs.data';
import { BIO } from '../../data/world/biomes.data';
import { THN } from '../../data/world/dungeons.data';
import { CHK } from '../../presentation/ChunkRenderer';
import { G } from '../../presentation/art/PixelCanvas';
import { LVS } from '../../presentation/world/Caves';
import { NP } from '../../presentation/world/Village';
import { MER } from '../../simulation/ai/AllySystem';
import { MON } from '../../simulation/ai/BehaviorRunner';
import { shops } from '../../simulation/inventory/ItemCatalog';
import { DA } from '../../simulation/physics/MovementSystem';
import { CH, biome, danger } from '../../simulation/world/ChunkGenerator';
import { CAVES, CS, DX0, DZ0, caveClr, inD } from '../../simulation/world/Dungeon';
import { HST } from '../../simulation/world/Housing';
import { ALT, WCH } from '../../simulation/world/WorldEvents';
import { $ } from '../dom';

let mm;
let mg;
let lLoc = '';
export function drawMap(cv, mg, zk, big) {
  const W = cv.width,
    H = cv.height,
    k = (inD ? 1.4 : 1) * zk,
    RR = W / 2 - (big ? 6 : 4),
    S = big ? 1.7 : 1;
  mg.setTransform(1, 0, 0, 1, 0, 0);
  mg.imageSmoothingEnabled = false;
  mg.fillStyle = '#14121a';
  mg.fillRect(0, 0, W, H);
  const TO = (x, z) => {
      const dx = (x - store.playerX) * k,
        dz = (z - store.playerZ) * k;
      return [W / 2 + (dx - dz) * .7071, H / 2 + (dx + dz) * .7071];
    },
    dot = (x, z, c, s, edge) => {
      s = Math.round(s * S);
      let [a, b] = TO(x, z);
      const ex = a - W / 2,
        ey = b - H / 2,
        d = Math.hypot(ex, ey);
      if (d > RR) {
        if (!edge) return;
        a = W / 2 + ex / d * RR;
        b = H / 2 + ey / d * RR;
        s = Math.max(2, s - 1);
      }
      mg.fillStyle = '#1c1410';
      mg.fillRect(a - s / 2 - 1, b - s / 2 - 1, s + 2, s + 2);
      mg.fillStyle = c;
      mg.fillRect(a - s / 2, b - s / 2, s, s);
    };
  mg.save();
  mg.translate(W / 2, H / 2);
  mg.rotate(Math.PI / 4);
  mg.scale(k, k);
  if (inD) {
    const D = store.dungeon,
      mc = G(D.mini);
    mc.clearRect(0, 0, D.W, D.H);
    for (let y = 0; y < D.H; y++) for (let x = 0; x < D.W; x++) if (D.seen[y * D.W + x]) {
      mc.fillStyle = D.g[y][x] ? '#6e6880' : '#2c2836';
      mc.fillRect(x, y, 1, 1);
    }
    mg.scale(CS, CS);
    mg.translate(-(store.playerX - DX0) / CS, -(store.playerZ - DZ0) / CS);
    mg.drawImage(D.mini, 0, 0);
  } else {
    mg.translate(-store.playerX, -store.playerZ);
    for (const c of CHK.values()) mg.drawImage(c.mini, c.x0, c.z0, CH, CH);
  }
  mg.restore();
  if (inD) {
    const D = store.dungeon,
      sn = (x, z) => {
        const a = Math.floor((x - DX0) / CS),
          b = Math.floor((z - DZ0) / CS);
        return a >= 0 && b >= 0 && a < D.W && b < D.H && D.seen[b * D.W + a];
      };
    dot(D.ex, D.ez, '#8fd0ff', 4, 1);
    if (D.exitP) dot(D.exitP[0], D.exitP[1], '#c8f0ff', 5, 1);
    for (const c of D.chests) if (!c.open && sn(c.x, c.z)) dot(c.x, c.z, '#f4c542', 3);
    for (const m of MON) if (m.dg && sn(m.x, m.z)) dot(m.x, m.z, MT[m.ty].boss ? '#ff3355' : '#ff8a8a', MT[m.ty].boss ? 5 : 2);
  } else {
    for (const m of MON) if (!m.dg) dot(m.x, m.z, '#ff6a6a', 2);
    for (const a of ALT) if (!a.used) dot(a.x, a.z, '#5ad8ff', 3, 1);
    for (const s of shops) dot(s.cx, s.cz == null ? -7 : s.cz, '#f4c542', 3, 1);
    for (const c of CAVES) dot(c.x, c.z, caveClr(c) ? '#7a7480' : LVS[Math.min(c.lv, 6) - 1], 4, 1);
    for (const k in HST) dot(HST[k].x, HST[k].z, k == store.baseHouseKey ? '#ff6a5a' : '#7dd8ff', 4, 1);
    for (const n of NP) if (n.shop) dot(n.x, n.z, '#ffd84a', 4, 1);
    for (const c of WCH) dot(c.x, c.z, (store.clock * 40 | 0) % 2 ? '#ffe066' : '#ff9a40', 4, 1);
    for (const m of MON) if (m.el && !m.dg) dot(m.x, m.z, m.ac, 5, 1);
  }
  for (const c of MER) if (c.ko <= 0) dot(c.x, c.z, '#9ad85a', 3);
  if (!inD && !(Math.abs(store.playerX) < 31 && store.playerZ > -17 && store.playerZ < 24)) dot(0, -1.2, '#fff1b0', 5, 1);
  {
    const P = Math.round(3 * S),
      f = DA[store.playerDir],
      fx = (f[0] - f[1]) * .7071,
      fy = (f[0] + f[1]) * .7071,
      nx = Math.round(W / 2 + fx * (P + 2)),
      ny = Math.round(H / 2 + fy * (P + 2)),
      q = Math.max(2, Math.round(2 * S));
    mg.fillStyle = '#1c1410';
    mg.fillRect(W / 2 - P, H / 2 - P, P * 2, P * 2);
    mg.fillRect(nx - q / 2 - 1, ny - q / 2 - 1, q + 2, q + 2);
    mg.fillStyle = (store.clock * 30 | 0) % 2 ? '#ffffff' : '#7dd8ff';
    mg.fillRect(W / 2 - P + 1, H / 2 - P + 1, P * 2 - 2, P * 2 - 2);
    mg.fillStyle = '#ffe066';
    mg.fillRect(nx - q / 2, ny - q / 2, q, q);
  }
  if (big) mapLabels(mg, W, H, TO);
}
export function drawMM() {
  drawMap(mm, mg, [.7, 1, 1.5][CFG.mmz | 0], 0);
  const vil = Math.abs(store.playerX) < 31 && store.playerZ > -17 && store.playerZ < 24,
    lc = inD ? store.dungeon.ho ? `<b>${store.dungeon.nm}</b> · interior` : `<b>${THN[store.dungeon.th]}</b> · Nv ${store.dungeon.lv}` : vil ? '<b>Ferrovale</b> · vila' : `<b>${BIO[biome(store.playerX, store.playerZ)]}</b> · Perigo ${danger(store.playerX, store.playerZ)}`;
  if (lc !== lLoc) {
    lLoc = lc;
    $('loc').innerHTML = lc;
  }
}
function mapLabels(g, W, H, TO) {
  if (inD) return;
  const B = {};
  for (const c of CHK.values()) {
    const b = biome(c.x0 + CH / 2, c.z0 + CH / 2);
    (B[b] = B[b] || []).push([c.x0 + CH / 2, c.z0 + CH / 2]);
  }
  g.font = '8px "Press Start 2P",monospace';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const b in B) {
    let L = B[b],
      x = L.reduce((a, p) => a + p[0], 0) / L.length,
      z = L.reduce((a, p) => a + p[1], 0) / L.length,
      [a, c] = TO(x, z);
    if (Math.hypot(a - W / 2, c - H / 2) > W / 2 - 20) continue;
    if (Math.hypot(a - W / 2, c - H / 2) < 30) c = H / 2 + 30;
    const t = BIO[b].toUpperCase();
    g.fillStyle = 'rgba(20,14,10,.7)';
    const w = g.measureText(t).width + 6;
    g.fillRect(a - w / 2, c - 7, w, 13);
    g.fillStyle = '#f0e0b8';
    g.fillText(t, a, c + 1);
  }
}

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  mm = $('mm');
  mg = G(mm);
}
