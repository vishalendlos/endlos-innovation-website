/* Bin It For Six — game engine
 * Photo-real build: the stadium, batsman, bowler, bins and waste items are
 * pre-rendered in Blender (see /blender). This file projects the game world
 * through the exact same camera as the renders, so every sprite lines up.
 */
window.BIFS = window.BIFS || {};
(function (B) {
  'use strict';
  const A = window.BIFS_ASSETS;
  const BASE = 'assets/game/';

  /* ---------- World (metres). x = across, h = height, z = down the pitch from the batting crease ---------- */
  const BIN_Z = 50;
  const SWEET_Z = 1.0;     // perfect contact point
  const END_Z = -2.6;      // ball is past the batsman
  const BAT_Z = 0.35;      // batsman depth (for draw order)
  const REL = (A && A.release) || { x: 0.66, h: 2.25, z: 19.9 };   // bowler's release (from the Blender rig)
  const BIN_H = 4.65, BIN_W = 2.7;  // giant boundary bins (4.6x real 240 L bins)

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ---------- Shared scoring rule (mirrors supabase/schema.sql) ---------- */
  B.calcScore = function (results) {
    let total = 0, streak = 0, multLeft = 0;
    for (const r of results) {
      const m = multLeft > 0 ? 2 : 1;
      if (multLeft > 0) multLeft--;
      if (r > 0) total += r * m;
      if (r === 6) { streak++; if (streak % 3 === 0) multLeft = 2; } else streak = 0;
    }
    return total;
  };

  /* ---------- Camera (identical to the Blender GameCam) ---------- */
  const FW = A.frame[0], FH = A.frame[1];
  const CAM = A.cam, PITCH = CAM.pitch_deg * Math.PI / 180;
  const CP = Math.cos(PITCH), SP = Math.sin(PITCH);
  const FOC = (FH / 2) / Math.tan(CAM.vfov_deg * Math.PI / 360);
  /* world -> render-frame pixels */
  function plate(x, h, z) {
    const vx = x - CAM.x, vy = z - CAM.z, vz = h - CAM.h;
    const depth = vy * CP - vz * SP, ycam = vy * SP + vz * CP;
    return { x: FW / 2 + vx * FOC / depth, y: FH / 2 - ycam * FOC / depth, k: FOC / depth, depth };
  }

  /* ---------- Sound (WebAudio, no files) ---------- */
  class Sfx {
    constructor() { this.ctx = null; this.muted = false; try { this.muted = localStorage.getItem('bifs_muted') === '1'; } catch (e) { } }
    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = .55; this.master.connect(this.ctx.destination);
        const len = this.ctx.sampleRate * 2; this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    }
    setMuted(m) { this.muted = m; try { localStorage.setItem('bifs_muted', m ? '1' : '0'); } catch (e) { } }
    get ok() { return this.ctx && !this.muted; }
    tone(f, dur, type = 'sine', vol = .3, f2 = null, delay = 0) {
      if (!this.ok) return; const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + .05);
    }
    noise(dur, vol, freq, type = 'bandpass', q = 1, attack = .005, f2 = null) {
      if (!this.ok) return; const t = this.ctx.currentTime;
      const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
      const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
      if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur);
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      s.connect(f).connect(g).connect(this.master); s.start(t); s.stop(t + dur + .05);
    }
    whoosh() { this.noise(.22, .18, 500, 'bandpass', .8, .04, 2400); }
    hit(grade) { this.noise(.09, grade === 'perfect' ? .9 : .6, 2200, 'highpass', .7); this.tone(grade === 'perfect' ? 240 : 180, .09, 'triangle', .35, 90); }
    bin() { this.tone(160, .18, 'sine', .4, 70); this.noise(.12, .25, 900, 'lowpass'); }
    clank() { this.tone(980, .12, 'square', .08); this.tone(1420, .1, 'square', .05, null, .02); }
    thud() { this.tone(130, .14, 'sine', .3, 60); }
    cheer(big) { this.noise(big ? 1.8 : 1.1, big ? .35 : .22, 1100, 'bandpass', .45, .25); if (big) [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .22, 'triangle', .16, null, i * .08)); }
    out() { this.tone(330, .32, 'sawtooth', .12, 160); this.tone(247, .45, 'sawtooth', .1, 110, .18); this.noise(.9, .15, 400, 'lowpass', .5, .2); }
    tick() { this.tone(880, .06, 'sine', .12); }
    start() { [392, 523, 659].forEach((f, i) => this.tone(f, .16, 'triangle', .16, null, i * .1)); }
  }

  /* ---------- Asset loading ---------- */
  const GA = { ready: false };
  B.GA = GA;
  B.loadGameAssets = function (onProgress) {
    if (GA.promise) { if (GA.ready && onProgress) onProgress(1); return GA.promise; }
    const jobs = []; let done = 0;
    const load = (src) => { const im = new Image(); im.decoding = 'async'; const p = new Promise(res => { im.onload = im.onerror = () => { done++; onProgress && onProgress(done / jobs.length); res(); }; }); jobs.push(p); im.src = src; return im; };
    const small = Math.min(window.innerWidth, window.innerHeight) * (window.devicePixelRatio || 1) < 900;
    GA.plate = load(BASE + (small ? 'plate-sm.webp' : 'plate.webp')); GA.plateScale = small ? 0.5 : 1;
    GA.bat = {}; for (const s in A.bat.sets) GA.bat[s] = A.bat.sets[s].map(f => load(BASE + f));
    GA.bowl = {}; for (const s of ['run', 'deliver']) GA.bowl[s] = A.bowl[s].frames.map(f => load(BASE + f));
    GA.bins = {}; for (const k in A.bins.sets) GA.bins[k] = A.bins.sets[k].frames.map(f => load(BASE + f));
    GA.items = {}; B.ITEMS.forEach(it => { GA.items[it.id] = load('assets/items/' + it.id + '.webp'); });
    GA.promise = Promise.all(jobs).then(() => { GA.ready = true; });
    return GA.promise;
  };

  /* ---------- Innings builder ---------- */
  function buildInnings() {
    const used = new Set();
    const take = pool => { const p = shuffle(pool.filter(i => !used.has(i.id))); const it = p[0] || shuffle(B.ITEMS.filter(i => !used.has(i.id)))[0]; used.add(it.id); return it; };
    const by = (bin, lvl) => B.ITEMS.filter(i => i.bin === bin && (lvl == null || i.level === lvl));
    const L1 = B.ITEMS.filter(i => i.level === 1), L2 = B.ITEMS.filter(i => i.level === 2);
    const first = take(L1.filter(i => i.bin !== 'haz'));
    const o1rest = shuffle([take(by('dry', 1)), take(by('wet', 1)), take(by('haz', 1)), take(L2), take(L2)]);
    const o2 = shuffle([take(by('dry', 2)), take(by('wet', 2)), take(by('haz', 2)), take(L2), take(B.ITEMS), take(B.ITEMS)]);
    const order1 = shuffle(B.BIN_KEYS);
    let order2; do { order2 = shuffle(B.BIN_KEYS); } while (order2.some((k, i) => k === order1[i]));
    return { balls: [first, ...o1rest, ...o2], orders: [order1, order2] };
  }

  /* ---------- Copy ---------- */
  const COACH = {
    six: ['Shabaash! Right bin!', 'What a shot, champ!', 'Clean hit, clean bin!', 'That\'s how we segregate!'],
    streak: ['Master Blaster mode! 2X runs!'],
    four: ['Right call! Now time it.', 'So close! Great choice.'],
    out: ['Oops, that bin was wrong!', 'Check the bin, champ!'],
    wrong: ['Wrong bin, read it again!'],
    early: ['Wait for it…', 'Watch the ring!'],
    late: ['Swing a touch earlier!'],
    left: ['Every item needs a bin!']
  };
  const SWING_SET = { '-1': 'L', '0': 'C', '1': 'R' };

  /* ==========================================================
     GAME
     ========================================================== */
  class Game {
    constructor(canvas, ui) {
      this.cv = canvas; this.ctx = canvas.getContext('2d'); this.ui = ui;
      this.sfx = new Sfx(); this.running = false; this.particles = []; this.flashes = [];
      this._loop = this._loop.bind(this);
      this._bindInput();
      this._ro = new ResizeObserver(() => this.resize()); this._ro.observe(canvas);
      this.resize();
    }

    /* ----- layout: fit the rendered stadium to any screen ----- */
    resize() {
      const r = this.cv.getBoundingClientRect(); if (!r.width || !r.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.W = r.width; this.H = r.height; this.dpr = dpr;
      this.cv.width = Math.round(r.width * dpr); this.cv.height = Math.round(r.height * dpr);
      const W = this.W, H = this.H;
      this.sc = Math.max(W / FW, H / FH);                       // "cover"
      const vw = W / this.sc;                                   // visible width in render pixels
      // on narrow (portrait) screens shift the view so the batsman stays in frame
      this.cx = vw >= 1700 ? FW / 2 : Math.min(FW / 2, 1060 + vw / 2);
      this.ox = W / 2 - this.cx * this.sc;
      const ph = FH * this.sc; this.oy = (H - ph) * 0.85;
      // bins sit evenly across the visible part of the boundary
      const pb = plate(0, 0, BIN_Z);
      this.XC = (this.cx - FW / 2) / pb.k;
      const halfWorld = (vw / 2) / pb.k;
      this.L = clamp(0.6 * halfWorld, 4.6, 16);
      this.minDim = Math.min(W, H);
    }
    /* world -> canvas (css px); s = px per metre */
    P(x, h, z) { const p = plate(x, h, z); return { x: this.ox + p.x * this.sc, y: this.oy + p.y * this.sc, s: p.k * this.sc, depth: p.depth }; }
    R(px, py) { return { x: this.ox + px * this.sc, y: this.oy + py * this.sc }; }
    laneX(l) { return this.XC + l * this.L; }

    /* ----- input ----- */
    _bindInput() {
      const el = this.cv;
      el.addEventListener('pointerdown', e => {
        if (!this.running) return; e.preventDefault(); this.sfx.unlock();
        this.gesture = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), id: e.pointerId, done: false };
        try { el.setPointerCapture(e.pointerId); } catch (err) { }
      });
      el.addEventListener('pointermove', e => {
        const g = this.gesture; if (!g || g.done || g.id !== e.pointerId) return;
        g.lx = e.clientX; g.ly = e.clientY;
        const dx = g.lx - g.x, dy = g.ly - g.y;
        if (Math.hypot(dx, dy) > 24) { g.done = true; this.swing(this._lane(dx, dy), g.t); }
      });
      const up = e => {
        const g = this.gesture; if (!g || g.id !== e.pointerId) return;
        if (!g.done) { const dx = e.clientX - g.x, dy = e.clientY - g.y; g.done = true; this.swing(Math.hypot(dx, dy) > 12 ? this._lane(dx, dy) : 0, g.t); }
        this.gesture = null;
      };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', () => { this.gesture = null; });
      this._onKey = e => {
        if (!this.running) return;
        const map = { ArrowLeft: -1, a: -1, A: -1, ArrowUp: 0, w: 0, W: 0, ' ': 0, ArrowRight: 1, d: 1, D: 1 };
        if (e.key in map) { e.preventDefault(); if (e.repeat) return; this.sfx.unlock(); this.swing(map[e.key], performance.now()); }
      };
      window.addEventListener('keydown', this._onKey);
    }
    _lane(dx, dy) {
      if (dy > 0 && Math.abs(dx) < dy) return 0;
      const deg = Math.atan2(dx, -dy) * 180 / Math.PI;
      return deg < -16 ? -1 : deg > 16 ? 1 : 0;
    }

    /* ----- lifecycle ----- */
    start(player) {
      this.player = player || { name: 'You' };
      const inn = buildInnings();
      this.queue = inn.balls; this.orders = inn.orders;
      this.order = this.orders[0];
      this.binLane = {}; this.order.forEach((k, i) => { this.binLane[k] = { from: i - 1, to: i - 1, t0: 0 }; });
      this.binFx = {};
      this.ballIdx = 0; this.runs = 0; this.wkts = 0; this.streak = 0; this.multLeft = 0;
      this.results = []; this.log = []; this.overResults = [];
      this.particles = []; this.flashes = []; this.ball = null; this.batSwing = null; this.shake = 0; this.hitFlash = null;
      this.running = true; this.ended = false;
      this.ui.onHud(this._hud());
      this._setPhase('overIntro');
      this.ui.onOverBanner({ title: 'OVER 1', sub: 'Read the waste. Swipe to the right bin.' });
      this.sfx.unlock(); this.sfx.start();
      this.last = performance.now();
      cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(this._loop);
    }
    stop() { this.running = false; cancelAnimationFrame(this.raf); this.gesture = null; }
    destroy() { this.stop(); window.removeEventListener('keydown', this._onKey); this._ro.disconnect(); }
    _setPhase(p) { this.phase = p; this.phaseT = performance.now(); }
    _runupMs() { return this.ballIdx < 6 ? 750 : 620; }   // unchanged pace from the original game

    _hud() {
      const inOver = this.ballIdx % 6, overNo = Math.floor(this.ballIdx / 6);
      return {
        runs: this.runs, wkts: this.wkts,
        over: this.ballIdx >= 12 ? '2.0' : `${overNo}.${inOver}`,
        balls: this.overResults.slice(), current: this.phase === 'done' ? -1 : this.overResults.length,
        mult: this.multLeft > 0
      };
    }

    _nextBall() {
      if (this.ballIdx >= 12 || this.wkts >= 3) return this._end();
      if (this.ballIdx === 6 && this.order === this.orders[0]) {
        const prev = this.order; this.order = this.orders[1]; this.overResults = [];
        const now = performance.now();
        this.order.forEach((k, i) => { this.binLane[k] = { from: prev.indexOf(k) - 1, to: i - 1, t0: now + 300 }; });
        this.ui.onHud(this._hud());
        this.ui.onOverBanner({ title: 'OVER 2', sub: 'Bins shuffled! Faster balls, trickier waste.' });
        this.sfx.tick();
        return this._setPhase('overIntro');
      }
      const item = this.queue[this.ballIdx];
      const over = Math.floor(this.ballIdx / 6), k = this.ballIdx % 6;
      const T = over === 0 ? 1450 - k * 30 : 1150 - k * 30;      // ms from release to contact point
      const Wms = over === 0 ? 240 - k * 4 : 200 - k * 4;         // timing window (ms)
      this.ball = {
        item, T, W: Wms, lineX: rand(-0.05, 0.35), bounceZ: rand(4, 8),
        x: REL.x, y: REL.h, z: REL.z, rot: rand(0, 6), spin: rand(-6, 6), swung: false, contact: null, missReason: null, visible: false
      };
      this.batSwing = null;
      this.ui.onIncoming(item);
      if (this.ballIdx < 2) this.ui.onHint(this.ballIdx === 0 ? 'Swipe ↖ ↑ ↗ towards the matching bin as the ball hits the ring' : 'Tip: keyboard works too: ← ↑ →'); else this.ui.onHint(null);
      this._setPhase('runup');
    }

    swing(lane, tDown) {
      const b = this.ball;
      if (!b || b.swung) return;
      if (this.phase !== 'runup' && this.phase !== 'delivery') return;
      b.swung = true;
      this.batSwing = { t0: performance.now(), lane };
      this.sfx.whoosh();
      if (this.phase === 'runup') { b.missReason = 'early'; return; }
      const e = tDown - (b.tStart + b.T), ae = Math.abs(e), W = b.W;
      const grade = ae <= 0.42 * W ? 'perfect' : ae <= 0.72 * W ? 'good' : ae <= W ? 'edge' : null;
      if (!grade) { b.missReason = e < 0 ? 'early' : 'late'; return; }
      this._contact(b, lane, grade);
    }

    _contact(b, lane, grade) {
      const correctLane = this.order.indexOf(b.item.bin) - 1;
      const right = lane === correctLane;
      const binKey = this.order[lane + 1];
      let runs, kind;
      if (grade === 'perfect') { runs = right ? 6 : -1; kind = right ? 'six' : 'out'; }
      else if (grade === 'good') { runs = right ? 4 : 0; kind = right ? 'four' : 'rimWrong'; }
      else { runs = right ? 2 : 0; kind = right ? 'short' : 'shortWrong'; }
      b.contact = { lane, grade, right, runs, kind, binKey };
      const from = { x: b.x, y: Math.max(b.y, 0.5), z: Math.max(b.z, -0.5) };
      const bx = this.laneX(lane);
      let f;
      if (kind === 'six' || kind === 'out') f = { to: { x: bx, y: BIN_H * 0.97, z: BIN_Z }, apex: rand(14, 18), dur: 1150, end: 'in' };
      else if (kind === 'four' || kind === 'rimWrong') { const side = Math.random() < .5 ? -1 : 1; f = { to: { x: bx + side * BIN_W * 0.5, y: BIN_H * 0.92, z: BIN_Z - 0.4 }, apex: rand(12, 15), dur: 1100, end: 'rim', side }; }
      else { const dist = rand(24, 34); f = { to: { x: bx * dist / BIN_Z, y: 0, z: dist }, apex: rand(6, 9), dur: 950, end: 'ground' }; }
      b.flight = Object.assign({ from, t0: performance.now(), stage: 0 }, f);
      const sp = this.P(b.x, b.y, b.z);
      this.hitFlash = { t0: performance.now(), x: sp.x, y: sp.y, grade };
      this.sfx.hit(grade);
      this.ui.onIncoming(null); this.ui.onHint(null);
      this._setPhase('flight');
    }

    _finishBall(kind, runs) {
      const b = this.ball, item = b.item;
      const m = this.multLeft > 0 ? 2 : 1;
      if (this.multLeft > 0) this.multLeft--;
      const add = runs > 0 ? runs * m : 0;
      this.runs += add;
      let streakTriggered = false;
      if (runs === 6) { this.streak++; if (this.streak % 3 === 0) { this.multLeft = 2; streakTriggered = true; } } else this.streak = 0;
      if (runs === -1) this.wkts++;
      this.results.push(runs);
      this.overResults.push(runs === -1 ? 'W' : String(runs));
      const c = b.contact;
      this.log.push({ id: item.id, bin: item.bin, chosen: c ? c.binKey : null, kind, runs, right: c ? c.right : false });
      this.ballIdx++;

      const binName = B.BINS[item.bin].label;
      const mtxt = m > 1 && add > 0 ? ` · 2X = ${add}` : '';
      const C = {
        six: ['SIX!', `Into the ${binName} bin ✓${mtxt}`, 'great'],
        four: ['FOUR!', `Right bin, off the rim${mtxt}`, 'good'],
        short: ['2 RUNS', `Right bin, fell short${mtxt}`, 'good'],
        out: ['OUT!', `Contaminated! ${item.name} goes in ${binName}.`, 'bad'],
        rimWrong: ['WRONG BIN', `${item.name} goes in ${binName}.`, 'bad'],
        shortWrong: ['WRONG BIN', `${item.name} goes in ${binName}.`, 'bad'],
        early: ['TOO EARLY', 'Swing as the ball reaches the ring', 'neutral'],
        late: ['TOO LATE', 'Swing a touch earlier', 'neutral'],
        left: ['DOT BALL', `Swing! ${item.name} goes in ${binName}.`, 'neutral']
      }[kind];
      this.ui.onCallout({ title: C[0], sub: C[1], tone: C[2] });

      let line = null;
      if (streakTriggered) line = COACH.streak[0];
      else if (kind === 'six') line = Math.random() < .6 ? pick(COACH.six) : null;
      else if (kind === 'out') line = pick(COACH.out);
      else if (kind === 'rimWrong' || kind === 'shortWrong') line = pick(COACH.wrong);
      else if (kind === 'four') line = Math.random() < .5 ? pick(COACH.four) : null;
      else if (kind === 'early' || kind === 'late' || kind === 'left') line = Math.random() < .5 ? pick(COACH[kind]) : null;
      if (line) this.ui.onCoach(line);

      if (kind === 'six') this.sfx.cheer(true); else if (kind === 'four') this.sfx.cheer(false);
      else if (kind === 'out') this.sfx.out();
      this.ui.onHud(this._hud());
      this._setPhase('afterBall');
    }

    _end() {
      if (this.ended) return; this.ended = true;
      this._setPhase('done'); this.ui.onIncoming(null); this.ui.onHint(null);
      const sixes = this.results.filter(r => r === 6).length, fours = this.results.filter(r => r === 4).length;
      const correct = this.log.filter(l => l.right).length;
      const balls = this.results.length;
      const iq = correct >= 11 ? 'Master Blaster' : correct >= 9 ? 'Pro' : correct >= 6 ? 'Club Player' : 'Rookie';
      const wrong = this.log.filter(l => !l.right).map(l => ({ item: B.itemById(l.id), chosen: l.chosen, kind: l.kind }));
      const summary = { runs: this.runs, wkts: this.wkts, sixes, fours, correct, balls, results: this.results.slice(), iq, wrong, log: this.log.slice() };
      setTimeout(() => { this.stop(); this.ui.onEnd(summary); }, 1100);
    }

    /* ----- main loop ----- */
    _loop(now) {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
      this._update(now, dt);
      this._draw(now);
      this.raf = requestAnimationFrame(this._loop);
    }

    _update(now, dt) {
      const pt = now - this.phaseT;
      const b = this.ball;
      if (this.phase === 'overIntro') {
        if (pt > 1900) { this.ui.onOverBanner(null); this._nextBall(); }
      } else if (this.phase === 'runup') {
        if (pt >= this._runupMs()) { b.tStart = now; b.visible = true; this._setPhase('delivery'); }
      } else if (this.phase === 'delivery') {
        const el = now - b.tStart;
        const z = REL.z - (REL.z - SWEET_Z) * el / b.T;
        b.z = z;
        const prog = (REL.z - z) / (REL.z - SWEET_Z);
        b.x = lerp(REL.x, b.lineX, prog);
        if (z > b.bounceZ) { const u = (REL.z - z) / (REL.z - b.bounceZ); b.y = REL.h * (1 - u * u); }
        else { const v = (b.bounceZ - z) / (b.bounceZ - SWEET_Z); b.y = Math.max(0.15, 0.85 * v + 0.9 * v * (1 - v)); if (!b.bounced) { b.bounced = true; this._dust(b); } }
        b.rot += b.spin * dt;
        if (z < END_Z) {
          const g = this.gesture;
          if (g && !g.done && !b.swung) { g.done = true; const dx = g.lx - g.x, dy = g.ly - g.y; this.swing(Math.hypot(dx, dy) > 12 ? this._lane(dx, dy) : 0, g.t); if (b.contact) return; }
          b.visible = false;
          this.sfx.thud();
          this._finishBall(b.missReason || 'left', 0);
        }
      } else if (this.phase === 'flight') {
        const f = b.flight; const u = clamp((now - f.t0) / f.dur, 0, 1);
        b.x = lerp(f.from.x, f.to.x, u); b.z = lerp(f.from.z, f.to.z, u);
        b.y = lerp(f.from.y, f.to.y, u) + f.apex * 4 * u * (1 - u);
        b.rot += b.spin * 2 * dt;
        if (u >= 1) {
          if (f.stage === 0) {
            const c = b.contact;
            if (f.end === 'in') {
              b.visible = false;
              this.binFx[c.binKey] = { t0: now, bad: c.kind === 'out' };
              const bp = this._binScreen(c.binKey, now);
              this.sfx.bin();
              if (c.kind === 'six') { this._confetti(bp.x, bp.top, 60, [B.BINS[c.binKey].color, '#FFFFFF', '#1DC797', '#005DFF', '#C8D8FF']); this._crowdFlash(); }
              else { this._confetti(bp.x, bp.top, 26, ['#FF5A5F', '#0A0B10', '#FFFFFF']); this.shake = now + 380; }
              this._finishBall(c.kind, c.runs);
            } else if (f.end === 'rim') {
              this.sfx.clank(); this.binFx[c.binKey] = { t0: now, rim: true };
              b.flight = { from: { x: b.x, y: b.y, z: b.z }, to: { x: b.x + f.side * 4, y: 0, z: BIN_Z - 3 }, apex: 2.5, dur: 520, t0: now, stage: 1, end: 'done' };
              this._finishBall(c.kind, c.runs);
              this._setPhase('flight');
            } else {
              this.sfx.thud();
              b.flight = { from: { x: b.x, y: 0, z: b.z }, to: { x: b.x * 1.15, y: 0, z: b.z + 7 }, apex: 1.6, dur: 520, t0: now, stage: 1, end: 'done' };
              this._dust(b);
              this._finishBall(c.kind, c.runs);
              this._setPhase('flight');
            }
          } else {
            b.visible = false;
            this._setPhase('afterBall'); this.phaseT = now - 400;
          }
        }
      } else if (this.phase === 'afterBall') {
        if (pt > 1250) { this.ui.onCallout(null); this.ball = null; this._nextBall(); }
      }

      const g = 1400;
      this.particles = this.particles.filter(p => (p.life -= dt) > 0);
      for (const p of this.particles) { p.vy += (p.g ?? g) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.vx *= (1 - 0.8 * dt); }
      this.flashes = this.flashes.filter(f => now - f.t0 < f.d);
    }

    /* ----- bins ----- */
    _binLaneNow(key, now) {
      const bl = this.binLane[key];
      let lane = bl.to, hop = 0;
      if (now < bl.t0) lane = bl.from;
      else if (now < bl.t0 + 1000) { const u = easeInOut((now - bl.t0) / 1000); lane = lerp(bl.from, bl.to, u); hop = Math.sin(u * Math.PI) * 3.0; }
      return { lane, hop };
    }
    _binScreen(key, now) {
      const { lane, hop } = this._binLaneNow(key, now);
      const x = this.laneX(lane);
      const base = this.P(x, 0, BIN_Z), top = this.P(x, BIN_H + hop, BIN_Z);
      return { x: base.x, y: base.y - hop * base.s, top: top.y, w: BIN_W * base.s, s: base.s, lane, hop, wx: x };
    }

    /* ----- effects ----- */
    _confetti(x, y, n, colors) {
      for (let i = 0; i < n; i++) {
        const a = rand(-Math.PI * 0.95, -Math.PI * 0.05), sp = rand(220, 620) * (this.minDim / 700);
        this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(.8, 1.6), color: pick(colors), size: rand(4, 9) * (this.minDim / 700), rot: rand(0, 6), vr: rand(-10, 10), shape: Math.random() < .5 ? 'rect' : 'circle' });
      }
    }
    _dust(b) {
      const p = this.P(b.x, 0, Math.max(b.z, -1));
      for (let i = 0; i < 8; i++) this.particles.push({ x: p.x, y: p.y, vx: rand(-60, 60), vy: rand(-70, -15), g: 200, life: rand(.3, .6), color: 'rgba(214,196,150,.85)', size: rand(2, 5) * Math.max(0.6, p.s / 60), rot: 0, vr: 0, shape: 'circle' });
    }
    _crowdFlash() {
      const now = performance.now();
      const top = this.R(0, 120).y, bot = this.R(0, 470).y;
      for (let i = 0; i < 46; i++) this.flashes.push({ x: rand(0, this.W), y: rand(top, bot), t0: now + rand(0, 700), d: 160 });
    }

    /* ----- drawing ----- */
    _img(im, rx, ry, rw, rh) { if (im && im.complete && im.naturalWidth) this.ctx.drawImage(im, rx, ry, rw, rh); }

    _draw(now) {
      const c = this.ctx, W = this.W, H = this.H;
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      c.save();
      if (now < this.shake) c.translate(rand(-6, 6), rand(-4, 4));
      c.fillStyle = '#3d7a2c'; c.fillRect(0, 0, W, H);
      this._img(GA.plate, this.ox, this.oy, FW * this.sc, FH * this.sc);

      for (const f of this.flashes) { if (now < f.t0) continue; const a = 1 - (now - f.t0) / f.d; c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.arc(f.x, f.y, 2 + 2.5 * a, 0, Math.PI * 2); c.fill(); }

      const b = this.ball;
      const ballFar = b && b.visible && b.z > BIN_Z - 1;
      if (ballFar) this._drawBall(b);
      B.BIN_KEYS.slice().sort((a, d) => Math.abs(this._binLaneNow(d, now).lane) - Math.abs(this._binLaneNow(a, now).lane)).forEach(k => this._drawBin(k, now));

      if ((this.phase === 'runup' || this.phase === 'delivery') && this.ballIdx < 2) this._drawGuides(now);
      this._drawBowler(now);
      if (b && b.visible && !ballFar && b.z >= BAT_Z) this._drawBall(b);
      if (b && (this.phase === 'delivery' || this.phase === 'runup') && !b.contact) this._drawRing(now, b);
      this._drawBatsman(now);
      if (b && b.visible && !ballFar && b.z < BAT_Z) this._drawBall(b);

      if (this.hitFlash && now - this.hitFlash.t0 < 260) {
        const u = (now - this.hitFlash.t0) / 260, r = this.minDim * (0.035 + 0.1 * u);
        c.strokeStyle = `rgba(255,255,255,${1 - u})`; c.lineWidth = 5 * (1 - u) + 1;
        c.beginPath(); c.arc(this.hitFlash.x, this.hitFlash.y, r, 0, Math.PI * 2); c.stroke();
      }
      for (const p of this.particles) {
        c.globalAlpha = clamp(p.life * 1.6, 0, 1); c.fillStyle = p.color;
        if (p.shape === 'rect') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); c.restore(); }
        else { c.beginPath(); c.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2); c.fill(); }
      }
      c.globalAlpha = 1;
      if (now < this.shake) { c.fillStyle = 'rgba(255,90,95,.12)'; c.fillRect(0, 0, W, H); }
      c.restore();
    }

    _drawBin(key, now) {
      const c = this.ctx, meta = A.bins.sets[key], frames = GA.bins[key], info = B.BINS[key];
      const bs = this._binScreen(key, now);
      const anchor = plate(A.bins.world.x, 0, A.bins.world.y);
      const target = plate(bs.wx, bs.hop, BIN_Z);
      const fx = this.binFx[key]; const fu = fx ? (now - fx.t0) / 700 : 1;
      let fi = 0;
      if (fx && fu < 1) fi = Math.round((fx.rim ? 1 : 3) * Math.sin(fu * Math.PI));
      let sq = 1; if (fx && fu < 1) sq = 1 + Math.sin(fu * Math.PI * 3) * 0.04 * (1 - fu);
      const [cx, cy, cw, ch] = meta.crop;
      const p = this.R(cx + (target.x - anchor.x), cy + (target.y - anchor.y));
      const w = cw * this.sc, h = ch * this.sc;
      if (fx && fu < 1 && !fx.rim) {
        c.save(); c.globalAlpha = 0.55 * (1 - fu);
        const gl = c.createRadialGradient(bs.x, bs.top, 0, bs.x, bs.top, bs.w * 1.4);
        gl.addColorStop(0, fx.bad ? '#FF5A5F' : '#FFFFFF'); gl.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = gl; c.fillRect(bs.x - bs.w * 2, bs.top - bs.w * 2, bs.w * 4, bs.w * 4); c.restore();
      }
      c.save(); c.translate(p.x + w / 2, p.y + h); c.scale(2 - sq, sq);
      this._img(frames[fi], -w / 2, -h, w, h); c.restore();
      // name tag above the bin
      const tagH = Math.max(15, bs.w * 0.2), tagW = Math.max(bs.w * 1.0, 58), ty = bs.top - tagH - bs.w * 0.2;
      c.fillStyle = 'rgba(255,255,255,.95)'; this._rr(bs.x - tagW / 2, ty, tagW, tagH, tagH / 2); c.fill();
      c.fillStyle = info.color === '#1DC797' ? '#12A27A' : info.color; c.font = `800 ${tagH * 0.5}px Poppins, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(key === 'haz' ? 'HAZARDOUS' : info.label + ' WASTE', bs.x, ty + tagH / 2 + 1);
    }

    _drawGuides(now) {
      const c = this.ctx; const from = this.P(this.ball ? this.ball.lineX : 0.15, 0.85, SWEET_Z);
      c.save(); c.setLineDash([6, 8]); c.lineDashOffset = -now / 30; c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.6)';
      [-1, 0, 1].forEach(l => { const bs = this._binScreen(this.order[l + 1], now); c.beginPath(); c.moveTo(from.x, from.y - 20); c.quadraticCurveTo((from.x + bs.x) / 2, (from.y + bs.top) / 2 - this.H * 0.1, bs.x, bs.top - bs.w * 0.35); c.stroke(); });
      c.restore();
    }

    _drawRing(now, b) {
      const c = this.ctx; const sp = this.P(b.lineX, 0.85, SWEET_Z);
      const r0 = this.minDim * 0.05;
      const rem = this.phase === 'delivery' ? (b.tStart + b.T - now) / b.T : 1.3;
      const inWin = this.phase === 'delivery' && Math.abs(b.tStart + b.T - now) <= b.W * 0.42;
      c.save();
      c.lineWidth = 4; c.strokeStyle = inWin ? '#1DC797' : 'rgba(255,255,255,.85)';
      c.fillStyle = inWin ? 'rgba(29,199,151,.25)' : 'rgba(255,255,255,.1)';
      c.beginPath(); c.arc(sp.x, sp.y, r0, 0, Math.PI * 2); c.fill(); c.stroke();
      if (rem > -0.2) {
        const r = r0 * (1 + Math.max(0, rem) * 2.6);
        c.lineWidth = 3; c.strokeStyle = rem < 0.12 ? '#1DC797' : '#005DFF'; c.globalAlpha = clamp(1.3 - rem * 0.6, 0.2, 1);
        c.beginPath(); c.arc(sp.x, sp.y, r, 0, Math.PI * 2); c.stroke();
      }
      c.restore();
    }

    _drawBall(b) {
      const c = this.ctx; const p = this.P(b.x, b.y, b.z), sh = this.P(b.x, 0, b.z);
      const size = clamp(p.s * 0.42, this.minDim * 0.042, this.minDim * 0.12);
      if (b.y < 30) { c.fillStyle = `rgba(0,25,10,${clamp(0.32 - b.y * 0.02, 0.05, 0.32)})`; c.beginPath(); c.ellipse(sh.x, sh.y, size * 0.42, size * 0.11, 0, 0, Math.PI * 2); c.fill(); }
      const im = GA.items[b.item.id];
      c.save(); c.translate(p.x, p.y); c.rotate(b.rot);
      c.shadowColor = 'rgba(255,255,255,.85)'; c.shadowBlur = Math.max(6, size * 0.18);
      this._img(im, -size / 2, -size / 2, size, size);
      c.restore();
    }

    _drawBowler(now) {
      const fr = GA.bowl, bw = A.bowl;
      let set = 'run', idx = 0, z = 27;
      if (this.phase === 'runup') {
        const u = clamp((now - this.phaseT) / this._runupMs(), 0, 1);
        if (u < 0.62) { set = 'run'; idx = Math.floor(now / 85) % fr.run.length; z = lerp(27.5, 21.3, u / 0.62); }
        else { set = 'deliver'; idx = Math.min(4, Math.floor((u - 0.62) / 0.38 * 5)); }
      } else if (this.phase === 'delivery') {
        set = 'deliver'; idx = Math.min(7, 5 + Math.floor((now - this.ball.tStart) / 90));
      } else if (this.phase === 'flight' || this.phase === 'afterBall' || this.phase === 'done') { set = 'deliver'; idx = 7; }
      else { set = 'run'; idx = 0; z = 27.5; }
      if (set === 'deliver') {
        const [cx, cy, cw, ch] = bw.deliver.crop; const p = this.R(cx, cy);
        this._img(fr.deliver[idx], p.x, p.y, cw * this.sc, ch * this.sc);
      } else {
        const [cx, cy, cw, ch] = bw.run.crop; const aw = bw.run.anchor_world;
        const a = plate(aw[0], aw[1], aw[2]), t = plate(aw[0], 0, z), k = t.k / a.k;
        const p = this.R(t.x + (cx - a.x) * k, t.y + (cy - a.y) * k);
        this._img(fr.run[idx], p.x, p.y, cw * k * this.sc, ch * k * this.sc);
      }
    }

    _batFrame(now) {
      const L = GA.bat.lift;
      const sw = this.batSwing;
      if (sw) {
        const set = GA.bat[SWING_SET[String(sw.lane)]]; const t = now - sw.t0;
        if (t < 240) return set[Math.min(7, Math.floor(t / 30))];
        if (t < 700) return set[7];
        if (t < 940) return set[Math.max(0, 7 - Math.floor((t - 700) / 30))];
        if (t < 1090) return L[Math.max(0, 4 - Math.floor((t - 940) / 30))];
        return L[0];
      }
      if (this.phase === 'delivery' && this.ball) {
        const prog = (now - this.ball.tStart) / this.ball.T;
        return L[clamp(Math.floor((prog - 0.15) / 0.55 * 5), 0, 4)];
      }
      return L[0];
    }
    _drawBatsman(now) {
      const [cx, cy, cw, ch] = A.bat.crop; const p = this.R(cx, cy);
      this._img(this._batFrame(now), p.x, p.y, cw * this.sc, ch * this.sc);
    }

    _rr(x, y, w, h, r) { const c = this.ctx; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  }

  B.Game = Game;
})(window.BIFS);
