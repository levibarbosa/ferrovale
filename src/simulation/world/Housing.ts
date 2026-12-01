// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { bus } from '../../core/EventBus';
import { store } from '../../core/GameStore';
import { save } from '../../core/SaveManager';
import { HCAP, HUP } from '../../data/world/housing.data';
import { updChunks } from '../../presentation/ChunkRenderer';
import { bflagC, flagC, hpkC, saleC } from '../../presentation/art/Sprites';
import { PREFN } from '../../presentation/world/Village';
import { MER, mMhp, mercTp } from '../ai/AllySystem';
import { clearPJ } from '../combat/CombatSystem';
import { BAGN, PEND, bagFits, eqOnGet, give, has, isRel, mt, own } from '../inventory/InventorySystem';
import { INV, RARE } from '../inventory/ItemCatalog';
import { stop } from '../physics/MovementSystem';
import { enterInterior, exitD, inD } from './Dungeon';
import { $ } from '../../ui/dom';
import { close, openShop } from '../../ui/panels/ShopPanel';
export const HOUSES = [];
export const HST = {};
export const CLRC = {};
export function baseSpot() {
  const b = store.baseHouseKey && HST[store.baseHouseKey];
  return b ? [b.x, b.z] : [0, -1.2];
}
export function travelTo(H, cost) {
  if (cost && store.gold < cost) {
    bus.emit('ui:shopSay', {
      text: 'Faltam moedas para a viagem.'
    });
    return;
  }
  store.gold -= cost || 0;
  if (store.openPanel) close();
  if (inD) exitD();
  bus.emit('ui:fade', {});
  clearPJ();
  stop();
  store.playerX = H.x;
  store.playerZ = H.z;
  store.camX = store.playerX;
  store.camZ = store.playerZ;
  store.camPrevX = store.playerX;
  store.camPrevZ = store.playerZ;
  store.camLookX = store.camLookZ = 0;
  updChunks(1);
  mercTp();
  bus.emit('ui:toast', {
    text: 'Você chegou a ' + H.n,
    color: '#f4c542'
  });
  bus.emit('ui:refresh', {});
  save();
}
const trCost = H => Math.round(15 + Math.hypot(H.x - store.playerX, H.z - store.playerZ) * .35);
function buyHouse(h) {
  if (HST[h.k]) return;
  if (store.gold < h.price) {
    bus.emit('ui:shopSay', {
      text: 'Faltam ' + (h.price - store.gold) + ' G para esta casa.'
    });
    bus.emit('ui:toast', {
      text: 'Ouro insuficiente!'
    });
    return;
  }
  store.gold -= h.price;
  HST[h.k] = {
    n: h.n,
    x: h.dx,
    z: h.dz,
    lv: 1,
    st: {},
    g: store.playTime
  };
  if (!store.baseHouseKey) store.baseHouseKey = h.k;
  bus.emit('world:housesChanged', {});
  close();
  bus.emit('ui:banner', {
    title: 'CASA COMPRADA',
    subtitle: h.n + (store.baseHouseKey == h.k ? ' · agora é sua base' : '')
  });
  bus.emit('fx:burst', {
    x: h.dx,
    y: 1,
    z: h.dz,
    count: 30,
    color: '#f4c542',
    speed: 3,
    up: 4,
    life: 1
  });
  bus.emit('ui:refresh', {});
  save();
}
let hmode = 0;
function harvest(H) {
  if (H.lv < 2) return;
  const days = Math.min(7, Math.floor((store.playTime - H.g) / 200));
  if (days <= 0) return;
  H.g = days >= 7 ? store.playTime : H.g + days * 200;
  const add = {
    herb: 2 * days,
    apple: days
  };
  if (H.lv >= 3) add.hp2 = days;
  let t = [];
  for (const k in add) {
    H.st[k] = (H.st[k] | 0) + add[k];
    t.push(add[k] + ' ' + INV.find(i => i.id == k).n);
  }
  bus.emit('ui:toast', {
    text: 'Horta: ' + t.join(', ') + ' no baú',
    color: '#9ae05a'
  });
}
export function houseOpen(h) {
  if (inD) return;
  if (h.pub) {
    enterInterior({
      kind: 'pref',
      nm: 'Prefeitura',
      door: [h.dx, h.dz]
    });
    return;
  }
  if (!HST[h.k]) {
    openShop({
      name: h.n.toUpperCase(),
      who: '',
      hi: 'À venda. Uma casa vira sua base: você renasce aqui e ganha um baú para guardar itens.',
      cust: {
        hdr: () => 'Seu ouro: ' + store.gold + ' G',
        btn: 'COMPRAR (ENTER)',
        rows: () => [{
          n: 'Comprar ' + h.n,
          d: 'Base, ponto de renascimento e baú com 36 espaços. Melhorias liberam horta e a Pedra do Lar.',
          u: saleC.toDataURL(),
          p: h.price + ' G',
          ok: store.gold >= h.price,
          no: 'Faltam ' + Math.max(0, h.price - store.gold) + ' G.',
          act: () => buyHouse(h)
        }]
      }
    });
    return;
  }
  const H = HST[h.k];
  H.x = h.dx;
  H.z = h.dz;
  harvest(H);
  enterInterior({
    kind: 'casa',
    k: h.k,
    nm: h.n,
    v: [...h.k].reduce((a, c) => a + c.charCodeAt(0), 0) % 3,
    lv: H.lv,
    door: [h.dx, h.dz]
  });
}
export function houseMenu(k, m) {
  const H = HST[k];
  if (!H) return;
  hmode = m;
  openShop({
    name: H.n.toUpperCase() + ' · NV ' + H.lv,
    who: '',
    hi: store.baseHouseKey == k ? 'Lar, doce lar. Esta é sua base.' : 'Uma das suas casas.',
    cust: houseCust(k)
  });
}
export function doRest(H) {
  store.hp = store.maxHp;
  store.poisonTime = 0;
  MER.forEach(c => {
    c.ko = 0;
    c.hp = c.mhp = mMhp(c);
    c.m.visible = c.s.visible = true;
  });
  store.clock = Math.floor(store.clock) + 1.12;
  if (H && H.lv >= 2) store.restBonusTime = 300;
  bus.emit('ui:fade', {});
  bus.emit('ui:toast', {
    text: 'Você dormiu e acordou de manhã',
    color: '#9ad0ff'
  });
  bus.emit('ui:refresh', {});
  save();
}
function houseCust(k) {
  const H = HST[k],
    stN = () => Object.keys(H.st).filter(i => H.st[i] > 0).length;
  return {
    btn: 'CONFIRMAR (ENTER)',
    tab() {
      hmode = (hmode + 1) % 3;
    },
    hdr: () => ['Casa', 'Guardar no baú', 'Retirar do baú'][hmode] + ' · Baú ' + stN() + '/' + HCAP[H.lv] + ' · ' + store.gold + ' G',
    rows() {
      $('mode').textContent = ['GUARDAR (TAB)', 'RETIRAR (TAB)', 'CASA (TAB)'][hmode];
      if (hmode == 1) return INV.filter(i => own[i.id] > 0 && !RARE.includes(i) && i.id != 'hstone').map(i => ({
        n: i.n,
        d: 'Você tem ×' + own[i.id] + (H.st[i.id] ? ' · no baú ×' + H.st[i.id] : ''),
        u: i.u,
        p: 'GUARDAR',
        ok: !!H.st[i.id] || stN() < HCAP[H.lv],
        no: 'Baú cheio.',
        act() {
          const q = own[i.id];
          H.st[i.id] = (H.st[i.id] | 0) + q;
          delete own[i.id];
          bus.emit('player:appearanceChanged', {});
          bus.emit('ui:shopSay', {
            text: i.n + ' guardado.'
          });
        }
      }));
      if (hmode == 2) return Object.keys(H.st).filter(id => H.st[id] > 0).map(id => {
        const i = INV.find(x => x.id == id),
          full = !isRel(id) && !bagFits({
            [id]: H.st[id]
          }, null, 1);
        return {
          n: i.n,
          d: 'No baú ×' + H.st[id],
          u: i.u,
          p: 'RETIRAR',
          ok: !full,
          no: 'Bolsa cheia (' + BAGN + '/' + BAGN + '). Libere um espaço.',
          act() {
            own[id] = (own[id] | 0) + H.st[id];
            delete H.st[id];
            eqOnGet(id);
            bus.emit('player:appearanceChanged', {});
            bus.emit('ui:shopSay', {
              text: i.n + ' retirado.'
            });
          }
        };
      });
      const R = [{
        n: 'Descansar',
        d: 'Cura tudo, remove veneno e reergue os mercenários. Avança para a manhã' + (H.lv >= 2 ? ' e dá +10% de XP por 5 min.' : '.'),
        u: hpkC.toDataURL(),
        p: '',
        act() {
          close();
          doRest(H);
        }
      }, {
        n: store.baseHouseKey == k ? 'Esta é sua base' : 'Definir como base',
        d: 'Você renasce aqui e o Pergaminho de Retorno traz você para cá.',
        u: bflagC.toDataURL(),
        p: store.baseHouseKey == k ? '✔' : '',
        act() {
          store.baseHouseKey = k;
          bus.emit('world:housesChanged', {});
          bus.emit('ui:shopSay', {
            text: 'Agora esta é sua base.'
          });
        }
      }];
      const u = HUP[H.lv];
      if (u) R.push({
        n: 'Melhorar casa → Nv ' + (H.lv + 1),
        d: (H.lv == 1 ? 'Baú com 72 espaços, horta diária (ervas e maçãs) e descanso que dá +10% de XP' : 'Baú com 120 espaços, horta com Poção Maior e a Pedra do Lar') + ' · ' + mt(u.m),
        u: flagC.toDataURL(),
        p: u.g + ' G',
        ok: has(u.m) && store.gold >= u.g,
        no: 'Faltam materiais ou ouro.',
        act() {
          for (const [a, v] of Object.entries(u.m)) {
            own[a] -= v;
            if (!own[a]) delete own[a];
          }
          store.gold -= u.g;
          H.lv++;
          H.g = store.playTime;
          if (H.lv >= 3 && !own.hstone && !PEND.hstone) give('hstone', 1);
          $('sn').textContent = H.n.toUpperCase() + ' · NV ' + H.lv;
          if (inD && store.dungeon && store.dungeon.ho && store.dungeon.k == k) store.dungeon.lvUp = 1;
          bus.emit('ui:banner', {
            title: 'CASA MELHORADA',
            subtitle: H.n + ' · Nv ' + H.lv
          });
        }
      });
      for (const k2 in HST) if (k2 != k) {
        const O = HST[k2],
          c = trCost(O);
        R.push({
          n: 'Viajar: ' + O.n,
          d: Math.round(Math.hypot(O.x - store.playerX, O.z - store.playerZ)) + ' passos de distância',
          u: flagC.toDataURL(),
          p: c + ' G',
          ok: store.gold >= c,
          no: 'Faltam moedas.',
          act() {
            travelTo(O, c);
          }
        });
      }
      return R;
    }
  };
}
const PREFC = {
  btn: 'CONFIRMAR (ENTER)',
  hdr: () => 'Você possui ' + Object.keys(HST).length + ' casa(s) · ' + store.gold + ' G',
  rows() {
    const R = [];
    for (const h of HOUSES.filter(h => h.k[0] == 'v')) R.push(HST[h.k] ? {
      n: h.n + ' · sua',
      d: 'Em Ferrovale' + (store.baseHouseKey == h.k ? ' · base' : ''),
      u: (store.baseHouseKey == h.k ? bflagC : flagC).toDataURL(),
      p: '✔',
      act() {
        bus.emit('ui:shopSay', {
          text: 'Esta casa já é sua.'
        });
      }
    } : {
      n: 'Comprar ' + h.n,
      d: 'Em Ferrovale. Base, renascimento e baú.',
      u: saleC.toDataURL(),
      p: h.price + ' G',
      ok: store.gold >= h.price,
      no: 'Faltam ' + Math.max(0, h.price - store.gold) + ' G.',
      act() {
        buyHouse(h);
      }
    });
    for (const k in HST) if (k[0] != 'v') {
      const O = HST[k],
        c = trCost(O);
      R.push({
        n: 'Viajar: ' + O.n,
        d: Math.round(Math.hypot(O.x - store.playerX, O.z - store.playerZ)) + ' passos' + (store.baseHouseKey == k ? ' · base' : ''),
        u: (store.baseHouseKey == k ? bflagC : flagC).toDataURL(),
        p: c + ' G',
        ok: store.gold >= c,
        no: 'Faltam moedas.',
        act() {
          travelTo(O, c);
        }
      });
    }
    R.push({
      n: 'Próxima caravana em ' + Math.ceil(store.visitorTimer) + 's',
      d: 'Mercadores viajantes param na praça e perto da sua base. Ficam cerca de 3 minutos.',
      u: hpkC.toDataURL(),
      p: '',
      act() {
        bus.emit('ui:shopSay', {
          text: 'Fique de olho no radar: o ponto amarelo é o mercador.'
        });
      }
    });
    R.push({
      n: 'Casas pelo mundo',
      d: 'Procure placas de À VENDA nos postos distantes. Elas viram bases avançadas.',
      u: saleC.toDataURL(),
      p: '',
      act() {
        bus.emit('ui:shopSay', {
          text: 'Quanto mais longe, mais cara a casa.'
        });
      }
    });
    return R;
  }
};

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  PREFN.shop.cust = PREFC;
}
