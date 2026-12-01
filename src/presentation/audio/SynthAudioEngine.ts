// @ts-nocheck — módulo migrado do script monolítico; tipagem incremental pendente (ver AGENTS.md).
import { store } from '../../core/GameStore';
import { CFG } from '../../core/SaveManager';
import { MON } from '../../simulation/ai/BehaviorRunner';
import { MT } from '../../simulation/ai/Bestiary';
import { biome } from '../../simulation/world/ChunkGenerator';
import { inD } from '../../simulation/world/Dungeon';

/** Variação aleatória de pitch dos efeitos sonoros (fração: .1 = ±10%). */
export const PITCH_VARIATION = .1;
/** Efeitos de interface/jingles que mantêm o pitch exato (melodias e cliques consistentes). */
const PITCH_FIXED = new Set(['ui', 'level', 'sting', 'loot', 'chest', 'heal', 'buy', 'talk']);

/* ===== áudio =====
   Sem arquivos no projeto: trilhas e efeitos são SINTETIZADOS em tempo real (Web Audio), não são gravações.
   Para usar arquivos próprios, preencha AUDIO_ASSETS com caminhos relativos (ex.: 'audio/vila.ogg'); se o arquivo
   carregar, ele substitui o som sintetizado daquele slot; se falhar, o sintetizado continua sendo usado. */
const AUDIO_ASSETS = {
  music: {
    vila: '',
    exploracao: '',
    floresta: '',
    masmorra: '',
    combate: '',
    chefe: '',
    evento: ''
  },
  sfx: {
    step: '',
    swing: '',
    axe: '',
    dagger: '',
    cast: '',
    hit: '',
    mhit: '',
    crit: '',
    hurt: '',
    die: '',
    bigdie: '',
    loot: '',
    chest: '',
    talk: '',
    buy: '',
    forge: '',
    level: '',
    boom: '',
    shield: '',
    smoke: '',
    summon: '',
    heal: '',
    buff: '',
    warp: '',
    door: '',
    warn: '',
    slam: '',
    faint: '',
    sting: '',
    ui: ''
  }
};
export let AU;

/** Fase de inicialização (ordem global definida em main.ts). */
export function boot() {
  AU = (() => {
    let C = null,
      MG = null,
      SG = null,
      NB = null,
      duck = 1,
      cur = '',
      ctxT = 0,
      cbT = 0;
    const SB = {},
      LT = {},
      TS = {},
      mf = n => 440 * Math.pow(2, (n - 69) / 12);
    const env = (g, t, a, d, v) => {
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + a);
      g.gain.exponentialRampToValueAtTime(.0006, t + a + d);
    };
    /** variação de pitch do efeito em execução (1 = original); a música sempre usa 1 */
    let pitch = 1;
    const tone = (dst, ty, f, t, a, d, v, f2, det) => {
      f *= pitch;
      if (f2) f2 *= pitch;
      const o = C.createOscillator(),
        g = C.createGain();
      o.type = ty;
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
      if (det) o.detune.value = det;
      env(g, t, a, d, v);
      o.connect(g);
      g.connect(dst);
      o.start(t);
      o.stop(t + a + d + .05);
    };
    const nz = (dst, t, a, d, v, ft, f, f2, q) => {
      f *= pitch;
      if (f2) f2 *= pitch;
      const s = C.createBufferSource(),
        fl = C.createBiquadFilter(),
        g = C.createGain();
      s.buffer = NB;
      fl.type = ft;
      fl.frequency.setValueAtTime(f, t);
      if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + a + d);
      fl.Q.value = q || .8;
      env(g, t, a, d, v);
      s.connect(fl);
      fl.connect(g);
      g.connect(dst);
      s.start(t, Math.random() * .3);
      s.stop(t + a + d + .05);
    };
    const arp = (D, t, ns, gap, ty, v, d) => ns.forEach((n, i) => tone(D, ty, mf(n), t + i * gap, .005, d || .22, v));
    const SFX = {
        ui: (D, t) => tone(D, 'square', 660, t, .004, .05, .05),
        step: (D, t) => nz(D, t, .004, .06, .05, 'lowpass', 260 + Math.random() * 220),
        swing: (D, t) => nz(D, t, .01, .13, .16, 'bandpass', 1900, 700),
        dagger: (D, t) => nz(D, t, .004, .07, .13, 'bandpass', 3200, 1500),
        axe: (D, t) => {
          nz(D, t, .02, .2, .2, 'bandpass', 900, 280);
          tone(D, 'sine', 95, t + .05, .005, .16, .16, 50);
        },
        cast: (D, t) => {
          tone(D, 'sine', 520, t, .01, .2, .1, 1040);
          tone(D, 'triangle', 780, t + .02, .01, .16, .05, 1560);
        },
        hit: (D, t) => {
          nz(D, t, .002, .06, .18, 'lowpass', 1300);
          tone(D, 'sine', 150, t, .002, .08, .2, 70);
        },
        mhit: (D, t) => {
          tone(D, 'sine', 880, t, .002, .12, .1, 660);
          tone(D, 'triangle', 1320, t, .002, .08, .04);
        },
        crit: (D, t) => {
          nz(D, t, .002, .08, .2, 'lowpass', 2200);
          tone(D, 'sine', 160, t, .002, .1, .22, 70);
          tone(D, 'square', 1250, t + .01, .002, .12, .05, 1900);
        },
        hurt: (D, t) => {
          tone(D, 'square', 230, t, .005, .15, .08, 110);
          nz(D, t, .002, .07, .1, 'lowpass', 700);
        },
        die: (D, t) => {
          tone(D, 'triangle', 320, t, .005, .24, .12, 80);
          nz(D, t, .01, .22, .08, 'bandpass', 900, 220);
        },
        bigdie: (D, t) => {
          tone(D, 'sawtooth', 180, t, .01, .7, .1, 40);
          nz(D, t, .02, .8, .18, 'lowpass', 600, 90);
        },
        loot: (D, t) => arp(D, t, [81, 88], .07, 'triangle', .07, .14),
        chest: (D, t) => {
          nz(D, t, .03, .18, .1, 'bandpass', 420, 240, 3);
          arp(D, t + .16, [76, 79, 84], .08, 'triangle', .08, .3);
        },
        talk: (D, t) => arp(D, t, [72, 74], .06, 'triangle', .05, .06),
        buy: (D, t) => arp(D, t, [91, 96], .05, 'square', .04, .09),
        forge: (D, t) => {
          nz(D, t, .002, .1, .1, 'highpass', 3000);
          tone(D, 'square', 880, t, .002, .2, .04, 440);
          tone(D, 'triangle', 1760, t, .002, .45, .05);
        },
        level: (D, t) => arp(D, t, [72, 76, 79, 84], .08, 'triangle', .08, .35),
        boom: (D, t) => {
          nz(D, t, .01, .6, .3, 'lowpass', 900, 90);
          tone(D, 'sine', 80, t, .01, .5, .28, 30);
        },
        shield: (D, t) => {
          tone(D, 'sine', 440, t, .05, .4, .07, 880);
          tone(D, 'sine', 660, t, .05, .4, .04, 1320);
        },
        smoke: (D, t) => nz(D, t, .1, .55, .1, 'highpass', 1600, 500),
        summon: (D, t) => {
          tone(D, 'sawtooth', 110, t, .1, .5, .05, 220);
          nz(D, t, .1, .45, .05, 'bandpass', 600);
        },
        heal: (D, t) => arp(D, t, [79, 83, 86], .06, 'sine', .07, .28),
        buff: (D, t) => tone(D, 'triangle', 440, t, .02, .25, .07, 880),
        warp: (D, t) => {
          tone(D, 'sine', 300, t, .05, .5, .07, 1200);
          nz(D, t, .05, .45, .04, 'bandpass', 2000, 4000);
        },
        door: (D, t) => nz(D, t, .03, .25, .1, 'bandpass', 360, 220, 4),
        warn: (D, t) => {
          tone(D, 'square', 880, t, .004, .08, .06);
          tone(D, 'square', 660, t + .12, .004, .1, .06);
        },
        slam: (D, t) => {
          nz(D, t, .004, .5, .28, 'lowpass', 650, 80);
          tone(D, 'sine', 72, t, .004, .45, .28, 34);
        },
        faint: (D, t) => tone(D, 'triangle', 440, t, .02, .9, .08, 110),
        sting: (D, t) => arp(D, t, [67, 72, 76, 79], .09, 'triangle', .07, .4)
      },
      GAP = {
        step: .09,
        hit: .03,
        mhit: .03,
        die: .04,
        loot: .05,
        ui: .03
      };
    /* trilhas procedurais: escala modal + progressão + melodia semeada (sempre a mesma por trilha), crossfade suave */
    const TR = {
      vila: {
        bpm: 92,
        r: 62,
        m: [0, 2, 3, 5, 7, 9, 10],
        p: [0, 3, 4, 0],
        ld: 'flute',
        bs: 1,
        ar: 1,
        dr: 0,
        dn: .5,
        v: .9
      },
      exploracao: {
        bpm: 84,
        r: 57,
        m: [0, 2, 3, 5, 7, 8, 10],
        p: [0, 5, 3, 4],
        ld: 'lute',
        bs: 1,
        ar: 1,
        dr: 0,
        dn: .42,
        v: .85
      },
      floresta: {
        bpm: 72,
        r: 64,
        m: [0, 2, 3, 5, 7, 9, 10],
        p: [0, 6, 3, 0],
        ld: 'flute',
        bs: 0,
        dro: 1,
        ar: 1,
        dn: .32,
        v: .85
      },
      masmorra: {
        bpm: 58,
        r: 50,
        m: [0, 1, 3, 5, 7, 8, 10],
        p: [0, 1, 0, 6],
        ld: 'bell',
        bs: 0,
        dro: 1,
        ar: 0,
        dn: .22,
        v: .9
      },
      combate: {
        bpm: 132,
        r: 57,
        m: [0, 2, 3, 5, 7, 8, 11],
        p: [0, 5, 6, 4],
        ld: 'lute',
        bs: 2,
        ar: 1,
        dr: 1,
        dn: .55,
        v: .75
      },
      chefe: {
        bpm: 140,
        r: 50,
        m: [0, 1, 3, 5, 7, 8, 11],
        p: [0, 1, 5, 4],
        ld: 'saw',
        bs: 2,
        dro: 1,
        dr: 2,
        dn: .5,
        v: .75
      },
      evento: {
        bpm: 120,
        r: 62,
        m: [0, 2, 4, 5, 7, 9, 11],
        p: [0, 4, 5, 3],
        ld: 'lute',
        bs: 2,
        ar: 1,
        dr: 1,
        dn: .5,
        v: .75
      }
    };
    const nt = (K, deg, oct) => {
      const L = K.m.length,
        o = Math.floor(deg / L);
      return K.r + K.m[(deg % L + L) % L] + 12 * (o + (oct || 0));
    };
    const inst = (D, ty, n, t, dur, v) => {
      const f = mf(n);
      if (ty == 'flute') {
        const o = C.createOscillator(),
          lf = C.createOscillator(),
          lg = C.createGain(),
          g = C.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        lf.frequency.value = 5.2;
        lg.gain.value = f * .006;
        lf.connect(lg);
        lg.connect(o.frequency);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v, t + .05);
        g.gain.setValueAtTime(v * .8, t + dur * .7);
        g.gain.linearRampToValueAtTime(0, t + dur);
        o.connect(g);
        g.connect(D);
        o.start(t);
        lf.start(t);
        o.stop(t + dur + .05);
        lf.stop(t + dur + .05);
      } else if (ty == 'bell') {
        tone(D, 'sine', f, t, .005, 1.4, v);
        tone(D, 'sine', f * 2.76, t, .005, .5, v * .25);
      } else if (ty == 'saw') {
        const o = C.createOscillator(),
          fl = C.createBiquadFilter(),
          g = C.createGain();
        o.type = 'sawtooth';
        o.frequency.value = f;
        fl.type = 'lowpass';
        fl.frequency.value = 1400;
        env(g, t, .01, dur, v * .6);
        o.connect(fl);
        fl.connect(g);
        g.connect(D);
        o.start(t);
        o.stop(t + dur + .05);
      } else {
        tone(D, 'triangle', f, t, .004, dur * .9 + .15, v);
        tone(D, 'square', f, t, .004, .09, v * .18, 0, 4);
      }
    };
    function mkTrack(k) {
      const K = TR[k],
        g = C.createGain();
      g.gain.value = 0;
      g.connect(MG);
      let s = [...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483646, 7) + 1;
      const r = () => (s = s * 16807 % 2147483647) / 2147483647,
        mel = [];
      let d = 4;
      for (let i = 0; i < 64; i++) {
        if (r() < K.dn) {
          d += [-2, -1, -1, 1, 1, 2, 0][r() * 7 | 0];
          d = Math.max(0, Math.min(11, d));
          mel.push(d);
        } else mel.push(null);
      }
      const S = {
        K,
        g,
        mel,
        step: 0,
        next: 0,
        on: 0,
        off: 0
      };
      if (AUDIO_ASSETS.music[k]) {
        try {
          const a = new Audio(AUDIO_ASSETS.music[k]);
          a.loop = true;
          a.addEventListener('error', () => {
            S.el = null;
          });
          C.createMediaElementSource(a).connect(g);
          S.el = a;
        } catch (e) {}
      }
      return LT[k] = S;
    }
    function sched(S, t1) {
      const K = S.K,
        sp = 60 / K.bpm / 4;
      while (S.next < t1) {
        const st = S.step % 64,
          bar = st / 16 | 0,
          b16 = st % 16,
          ch = K.p[bar],
          t = S.next,
          D = S.g;
        if (K.dro && b16 == 0) {
          tone(D, 'sine', mf(nt(K, ch, -2)), t, .6, sp * 16, .12);
          tone(D, 'sine', mf(nt(K, ch + 4, -2)), t, .6, sp * 16, .06);
        }
        if (K.bs && b16 % (K.bs == 2 ? 4 : 8) == 0) inst(D, 'lute', nt(K, ch, -1), t, sp * (K.bs == 2 ? 3 : 7), .11);
        if (K.ar && b16 % 2 == 0) {
          const tri = [ch, ch + 2, ch + 4, ch + 7][b16 / 2 % 4];
          inst(D, 'lute', nt(K, tri, 0), t, sp * 2, .045);
        }
        const m = S.mel[st];
        if (m !== null && (K.ld != 'bell' || b16 % 4 == 0)) inst(D, K.ld, nt(K, m + ch, 1), t, sp * (K.ld == 'flute' ? 3 : 2), K.ld == 'flute' ? .06 : .055);
        if (K.dr) {
          if (b16 == 0 || b16 == 8 || K.dr == 2 && b16 == 10) tone(D, 'sine', 120, t, .002, .18, .22, 40);
          if (b16 % 4 == 2) nz(D, t, .001, .04, .03, 'highpass', 6000);
          if (K.dr == 2 && (b16 == 4 || b16 == 12)) nz(D, t, .002, .12, .08, 'bandpass', 1800);
        }
        S.next += sp;
        S.step++;
      }
    }
    function mtick() {
      if (!C || C.state != 'running') return;
      const now = C.currentTime;
      for (const k in LT) {
        const S = LT[k];
        if (!S.on && now > S.off + 5) continue;
        if (S.el) {
          if (S.on && S.el.paused) S.el.play().catch(() => {});
          if (!S.on && now > S.off + 3 && !S.el.paused) S.el.pause();
          continue;
        }
        if (S.next < now) S.next = now + .05;
        sched(S, now + .4);
      }
    }
    function play(k) {
      if (!C || cur === k) return;
      const now = C.currentTime;
      if (cur && LT[cur]) {
        const o = LT[cur];
        o.on = 0;
        o.off = now;
        o.g.gain.setTargetAtTime(0, now, .7);
      }
      cur = k;
      const S = LT[k] || mkTrack(k);
      S.on = 1;
      if (S.next < now) {
        S.next = now + .08;
        S.step = 0;
      }
      S.g.gain.setTargetAtTime(S.K.v, now + .2, .9);
    }
    function apply() {
      if (!C) return;
      const t = C.currentTime;
      MG.gain.setTargetAtTime(CFG.mm ? 0 : CFG.mv * .5 * duck, t, .1);
      SG.gain.setTargetAtTime(CFG.sm ? 0 : CFG.sv * .85, t, .03);
    }
    function loadAssets() {
      for (const k in AUDIO_ASSETS.sfx) {
        const u = AUDIO_ASSETS.sfx[k];
        if (!u) continue;
        fetch(u).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => C.decodeAudioData(b)).then(b => {
          SB[k] = b;
        }).catch(() => console.warn('Ferrovale: som não carregado, usando sintetizado:', u));
      }
    }
    function init() {
      if (C) {
        if (C.state == 'suspended' && !document.hidden) C.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        C = new AC();
      } catch (e) {
        return;
      }
      MG = C.createGain();
      SG = C.createGain();
      const cp = C.createDynamicsCompressor();
      MG.connect(cp);
      SG.connect(cp);
      cp.connect(C.destination);
      NB = C.createBuffer(1, C.sampleRate * .6 | 0, C.sampleRate);
      const d = NB.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      apply();
      loadAssets();
      setInterval(mtick, 110);
    }
    addEventListener('pointerdown', init, true);
    addEventListener('keydown', init, true);
    document.addEventListener('visibilitychange', () => {
      if (!C) return;
      if (document.hidden) C.suspend();else C.resume();
    });
    return {
      get ok() {
        return !!C && C.state == 'running';
      },
      get track() {
        return cur;
      },
      apply,
      sfx(id) {
        if (!C || C.state != 'running' || CFG.sm || !CFG.sv) return;
        const t = C.currentTime;
        if (t - (TS[id] || -9) < (GAP[id] || .02)) return;
        TS[id] = t;
        if (SB[id]) {
          const s = C.createBufferSource();
          s.buffer = SB[id];
          s.playbackRate.value = PITCH_FIXED.has(id) ? 1 : 1 + (Math.random() * 2 - 1) * PITCH_VARIATION;
          s.connect(SG);
          s.start();
          return;
        }
        const f = SFX[id];
        if (!f) return;
        // ±10% de pitch a cada disparo: golpes e passos repetidos não soam mecânicos
        pitch = PITCH_FIXED.has(id) ? 1 : 1 + (Math.random() * 2 - 1) * PITCH_VARIATION;
        try {
          f(SG, t + .005);
        } finally {
          pitch = 1;
        }
      },
      ctx(B, dt) {
        if (!C) return;
        ctxT -= dt;
        if (ctxT > 0) return;
        ctxT = .5;
        let near = 0;
        for (const m of MON) if (!!m.dg === !!inD && !MT[m.ty].boss && Math.hypot(m.x - store.playerX, m.z - store.playerZ) < 8.5) {
          near = 1;
          break;
        }
        if (near) cbT = 4;else cbT -= .5;
        const k = B && MT[B.ty].boss ? 'chefe' : B ? 'evento' : cbT > 0 ? 'combate' : inD ? store.dungeon && store.dungeon.ho ? 'vila' : 'masmorra' : Math.abs(store.playerX) < 31 && store.playerZ > -17 && store.playerZ < 24 ? 'vila' : [1, 2, 6, 8].includes(biome(store.playerX, store.playerZ)) ? 'floresta' : 'exploracao';
        play(k);
        const dk = store.openPanel == 5 ? .45 : 1;
        if (dk !== duck) {
          duck = dk;
          apply();
        }
      }
    };
  })();
}
