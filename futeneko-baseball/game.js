'use strict';
/* フテ猫ベースボール v1.0 : 絵に触らない試合の計算（テストでも使う） */
(function (root) {
  var VERSION = 'v1.01';
  var BD = 18;                                  // 塁と塁のあいだ
  var H2 = BD * Math.SQRT1_2;
  var BASES = [[0, 0], [H2, H2], [0, H2 * 2], [-H2, H2]];
  var MOUND = 12, ZX = 0.42, ZLO = 0.2, ZHI = 1.0, ZC = 0.6;
  var G = 9.8, DT = 1 / 60, RUN = 6.2, THROW = 26;
  var LV = {
    easy: { k: 1.38, batK: 0.92, err: 0.205, chase: 0.34, look: 0.30, tp: 1.24, def: 4.0, mydef: 5.5, react: 0.55, fork: 0.06, steer: 0.35, hint: 0.25, pow: 0.90 },
    normal: { k: 1.14, batK: 1.0, err: 0.180, chase: 0.24, look: 0.20, tp: 1.06, def: 4.5, mydef: 5.0, react: 0.42, fork: 0.14, steer: 0.60, hint: 0.55, pow: 1.0 },
    hard: { k: 0.98, batK: 1.0, err: 0.150, chase: 0.14, look: 0.13, tp: 0.90, def: 5.0, mydef: 4.9, react: 0.30, fork: 0.20, steer: 0.85, hint: 2, pow: 1.05 }
  };
  var POW = [0.97, 0.97, 1.02, 1.08, 1.05, 1.0, 0.97, 0.95, 0.93];
  var POSN = [[0, 12], [0, -1.2], [11, 15.5], [6.5, 24], [-11, 15.5], [-6.5, 24], [-27, 43], [0, 52], [27, 43]]; // P C 1 2 3 S L C R
  var rnd = Math.random;
  function setRandom(f) { rnd = f; }
  function gauss() { var u = 0; for (var i = 0; i < 6; i++) u += rnd(); return (u - 3) / 0.7071; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(a, b, c, d) { return Math.hypot(a - c, b - d); }
  function fenceR(x, y) { var t = Math.atan2(x, y); return 62 + 12 * Math.cos(2 * t); }
  function basePos(p) {
    p = clamp(p, 0, 4); var i = Math.floor(p), f = p - i; if (i >= 4) return [0, 0];
    var a = BASES[i], b = BASES[(i + 1) % 4]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }
  function baseAt(b) { return BASES[b % 4]; }

  function Game(opt) {
    var g = this;
    g.opt = opt; g.lv = LV[opt.level]; g.max = opt.innings;
    g.inning = 1; g.half = 0;                   // 0 = 表（プレイヤーの こうげき）
    g.score = [0, 0]; g.hits = [0, 0]; g.line = [[], []];
    g.order = [0, 0]; g.stam = [100, 100]; g.magic = [3, 3];
    g.outs = 0; g.balls = 0; g.strikes = 0; g.on = [null, null, null];
    g.events = []; g.state = 'start'; g.t = 0; g.over = false; g.hr = [0, 0];
    g.line[0].push(0);
    g.nextBatter(true);
  }
  var P = Game.prototype;
  P.ev = function (n, d) { this.events.push({ n: n, d: d }); };
  P.userBats = function () { return this.half === 0; };
  P.batTeam = function () { return this.half; };
  P.nextBatter = function (first) {
    var g = this; g.balls = 0; g.strikes = 0;
    if (!first) g.order[g.half] = (g.order[g.half] + 1) % 9;
    g.lefty = g.userBats() ? !!g.opt.lefty : (g.order[1] % 3 === 1);
    g.sx = 0; g.sz = ZC; g.ready();
  };
  P.ready = function () {
    var g = this; g.state = 'ready'; g.t = 0; g.swing = null; g.bunt = false; g.pit = null; g.px = 0; g.cpuWait = 0.9 + rnd() * 0.6;
    g.armed = false; g.cpuAim = null;
  };

  /* ---------- なげる ---------- */
  P.pitch = function (kind, aimx) {
    var g = this, L = g.lv, team = 1 - g.half, s = g.stam[team];
    if (kind === 'magic') { if (g.magic[team] <= 0) kind = 'normal'; else g.magic[team]--; }
    var T = { fast: 0.98, normal: 1.20, slow: 1.66, fork: 1.16, magic: 1.38 }[kind] * L.tp;
    if (!g.userBats()) T = { fast: 0.92, normal: 1.12, slow: 1.6, fork: 1.1, magic: 1.3 }[kind];
    T *= 1 + (1 - s / 100) * 0.22;
    g.stam[team] = Math.max(0, s - { fast: 1.5, normal: 0.9, slow: 0.8, fork: 1.5, magic: 5 }[kind]);
    g.pit = { kind: kind, T: T, p: -1, x: 0, z: 1, tx: clamp(aimx, -1.15, 1.15), tz: kind === 'fast' ? 0.66 : ZC, steer: 0, bend: 0, team: team, hide: false };
    g.state = 'wind'; g.t = 0;
    if (g.userBats()) {                         // コンピュータの なげる 計画
      var plan = g.pit, a = (rnd() < 0.5 ? -1 : 1);
      plan.ai = { dir: a, amt: rnd() < L.steer ? 0.25 + rnd() * 0.55 : 0, from: 0.2 + rnd() * 0.3 };
      plan.tz = clamp(ZC + gauss() * 0.19, 0.16, 1.06);
      if (plan.ai.amt) plan.tx = clamp(plan.tx - a * plan.ai.amt * 0.75, -0.95, 0.95);
    } else g.cpuAim = null;
  };
  P.pitchPos = function (q, p) {
    var hx = -0.36, x = hx * (1 - p) + q.tx * p, lob = q.kind === 'slow' ? 0.75 : q.kind === 'fast' ? 0.10 : 0.25;
    var z = 1.0 * (1 - p) + q.tz * p + lob * Math.sin(Math.PI * p);
    if (q.kind === 'fork' && p > 0.52) { var f = (p - 0.52) / 0.48; z -= 0.52 * f * f; }
    if (q.kind === 'magic' && q.team === 0) { x += 0.34 * Math.sin(p * 17) * Math.sin(Math.PI * p); z += 0.16 * Math.sin(p * 23) * Math.sin(Math.PI * p); }
    return [x, z];
  };
  P.stepPitch = function (inp) {
    var g = this, q = g.pit, L = g.lv;
    if (g.state === 'wind') {
      if (g.t >= 1.03) { g.state = 'fly'; g.t = 0; q.p = 0; g.ev('throw'); if (!g.userBats()) g.planCpuBat(); }
      return;
    }
    q.p = g.t / q.T;
    var st = 0, sv = 0;
    if (g.userBats()) { if (q.ai.amt && q.p > q.ai.from) { st = q.ai.dir * Math.min(1, q.ai.amt * 1.6); q.ai.amt -= DT * 0.85; if (q.ai.amt < 0) q.ai.amt = 0; } }
    else { st = inp.x; sv = inp.y; }
    if (q.p < 0.93) { q.tx = clamp(q.tx + st * DT * 1.05, -1.3, 1.3); q.bend += Math.abs(st) * DT; if (!g.userBats()) q.tz = clamp(q.tz - sv * DT * 0.28, 0.1, 1.15); }
    var xz = g.pitchPos(q, Math.min(q.p, 1.14)); q.x = xz[0]; q.z = xz[1];
    q.hide = q.kind === 'magic' && q.team === 1 ? (q.p > 0.34 && q.p < 0.74) : false;
    if (!g.userBats()) g.cpuBat();
    // スイング：はやめに Aを おしておけば、ボールが くる ときに ちょうど ふる
    if (g.armed && !g.swing && g.t >= q.T - 0.18) { g.swing = { t: 0, late: Math.max(0, g.t - (q.T - 0.18)) }; g.ev('swing'); }
    if (!q.judged && q.p >= 1 && !(g.swing && g.t < q.T + Math.min(g.swing.late, 0.13))) {
      if (g.swing || g.bunt) { q.judged = true; if (g.contact()) return; }
      else if (q.p >= 1.09) { q.judged = true; g.take(); }
    }
  };

  /* ---------- コンピュータの バッター ---------- */
  P.planCpuBat = function () {
    var g = this, L = g.lv, q = g.pit;
    g.cpuB = { ex: gauss() * L.err, ez: gauss() * L.err * 0.95, dec: rnd(), seen: false, go: false };
  };
  P.cpuBat = function () {
    var g = this, b = g.cpuB, q = g.pit, L = g.lv, end = g.pitchPos(q, 1);
    var hard = 1 + q.bend * 0.75 + (q.kind === 'fork' ? 0.35 : 0) + (q.kind === 'magic' ? 0.9 : 0) + (q.kind === 'fast' ? 0.18 : 0) + (q.kind === 'slow' ? 0.22 : 0);
    var seeX = end[0], seeZ = q.kind === 'fork' && q.p < 0.72 ? q.tz : end[1];
    var gx = clamp(seeX + b.ex * hard, -0.75, 0.75), gz = clamp(seeZ + b.ez * hard, 0.1, 1.15), v = 1.5 * DT;
    if (q.p > 0.18) { g.sx += clamp(gx - g.sx, -v, v); g.sz += clamp(gz - g.sz, -v, v); }
    if (!b.seen && g.t > q.T - 0.3) {
      b.seen = true; var ox = Math.max(0, Math.abs(end[0]) - ZX), oz = Math.max(0, ZLO - seeZ, seeZ - ZHI), out = Math.hypot(ox, oz);
      var pr = out <= 0.02 ? 0.80 : Math.max(0, L.chase * 2.1 - out * 1.5) * (g.strikes === 2 ? 1.3 : 1);
      if (out <= 0.02 && g.strikes === 2) pr = 0.93; if (g.balls === 3 && g.strikes < 2) pr *= 0.6;
      if (b.dec < pr) g.armed = true;
    }
  };

  /* ---------- みおくり・ボール・ストライク ---------- */
  P.take = function () {
    var g = this, q = g.pit, ok = Math.abs(q.x) <= ZX + 0.04 && q.z >= ZLO - 0.04 && q.z <= ZHI + 0.04;
    if (!ok) {
      var side = g.lefty ? 1 : -1;
      if (q.x * side > 1.02) { g.ev('call', 'デッドボール'); return g.walk(); }
      g.balls++; if (g.balls >= 4) { g.ev('call', 'フォアボール'); return g.walk(); } g.ev('ball'); g.pause(0.85);
    } else g.strike(false);
  };
  P.strike = function (swung) {
    var g = this; g.strikes++;
    if (g.strikes >= 3) { g.outs++; g.ev('out', swung ? 'からぶり さんしん！' : 'みのがし さんしん！'); g.pause(1.4, 'batter'); }
    else { g.ev('strike', swung ? 'からぶり！' : 'ストライク！'); g.pause(0.85); }
  };
  P.pause = function (t, next) { this.state = 'after'; this.t = 0; this.wait = t; this.next = next || 'pitch'; };
  P.addRun = function (n) { var g = this; g.score[g.half] += n; g.line[g.half][g.inning - 1] += n; };
  P.walk = function () {
    var g = this, o = g.on, b = { id: g.order[g.half] };
    if (o[0]) { if (o[1]) { if (o[2]) { g.addRun(1); g.ev('run', 1); } o[2] = o[1]; } o[1] = o[0]; } o[0] = b; g.pause(1.3, 'batter');
  };

  /* ---------- バットと ボールが あたる ---------- */
  P.contact = function () {
    var g = this, q = g.pit, me = g.userBats(), L = g.lv, k = me ? L.k : L.batK, end = g.pitchPos(q, 1);
    var hx = 0.46 * k, hz = 0.25 * k, dx = end[0] - g.sx, dz = end[1] - g.sz, a = Math.abs(dx) / hx, b = Math.abs(dz) / hz;
    if (a > 1 || b > 1) { if (!g.swing) { q.judged = false; if (q.p >= 1.09) { q.judged = true; g.take(); return true; } return false; } g.miss = [dx, dz]; g.strike(true); return true; }
    var late = g.swing ? g.swing.late : 0;
    if (g.bunt && !g.swing) {
      if (b > 0.8 && rnd() < 0.5) { g.foul(); return true; }
      g.launch(clamp(dx / hx * 46 + gauss() * 8, -60, 60), -22, 7 + rnd() * 3); return true;
    }
    var Q = 1 - 0.62 * a * a - 0.50 * b * b - late * 2.2; g.q = Q;
    if (Q < 0.28 && rnd() < 0.55) { g.foul(); return true; }
    var ang = dx / hx * 38 + gauss() * 5 + late * 60 * (g.lefty ? -1 : 1);
    var la = 12 + dz / hz * 52 + gauss() * 3, v = (13 + 17.6 * Math.max(0, Q)) * POW[g.order[g.half]] * (me ? 1 : L.pow) + gauss() * 0.5;
    g.launch(ang, la, v); return true;
  };
  P.foul = function () { var g = this; if (g.strikes < 2) g.strikes++; g.ev('foul'); g.pause(0.95); };

  /* ---------- うったあと：まもりと そうるい ---------- */
  P.launch = function (ang, la, v) {
    var g = this, r = ang * Math.PI / 180, e = la * Math.PI / 180;
    g.ev('hit', { v: v, la: la }); g.state = 'field'; g.t = 0;
    var b = g.ball = { x: 0, y: 0.3, z: 0.7, vx: Math.sin(r) * Math.cos(e) * v, vy: Math.cos(r) * Math.cos(e) * v, vz: Math.sin(e) * v, bounced: false, roll: false };
    var me = g.userBats(), L = g.lv, spd = me ? L.def : L.mydef;
    g.fs = POSN.map(function (p, i) { return { i: i, x: p[0], y: p[1], dir: 0, run: 0, moving: false, spd: i === 1 ? spd * 0.85 : spd, act: null, at: 0 }; });
    g.holder = -1; g.thr = null; g.flyOut = false; g.hold = 0; g.idle = 9; g.pend = []; g.voided = false; g.dead = false; g.msgT = 0; g.still = 0; g.best = null;
    g.foulBall = Math.abs(ang) > 45; g.homer = false; g.safe1 = false; g.playOuts = 0; g.thinkT = 0; g.la = la;
    g.predict();
    // ランナー
    g.rs = []; var air = la > 15 && g.hang > 0.9, two = g.outs === 2;
    for (var i = 2; i >= 0; i--) if (g.on[i]) {
      var f = g.forcedFrom(i + 1), o = { id: g.on[i].id, orig: i + 1, pos: i + 1, to: i + 1, out: false, done: false, lead: false, force: f };
      if (two || !air) { if (f || two || Math.abs(g.chT) > 1.9) o.to = i + 2; } else o.lead = true;
      g.rs.push(o);
    }
    g.rs.push({ id: g.order[g.half], orig: 0, pos: 0, to: 1, out: false, done: false, force: true, batter: true, delay: 0.25 });
    g.fixTargets();
  };
  P.forcedFrom = function (b) { for (var k = b - 1; k >= 1; k--) if (!this.on[k - 1]) return false; return true; };
  P.simBall = function (b, dt) {
    if (!b.roll) {
      b.vz -= G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (b.z <= 0) { b.z = 0; b.bounced = true; b.vz = -b.vz * 0.46; b.vx *= 0.76; b.vy *= 0.76; if (b.vz < 1.3) { b.vz = 0; b.roll = true; } b.hop = true; }
    } else {
      var s = Math.hypot(b.vx, b.vy), n = Math.max(0, s - 3.4 * dt); if (s > 0) { b.vx *= n / s; b.vy *= n / s; } b.x += b.vx * dt; b.y += b.vy * dt;
    }
    var d = Math.hypot(b.x, b.y), R = b.y > 0 ? fenceR(b.x, b.y) : 70;
    if (d > R) {
      if (b.z > 2.6 && !b.bounced) { b.over = true; return; }
      if (!b.over) { var nx = b.x / d, ny = b.y / d, vn = b.vx * nx + b.vy * ny; if (vn > 0) { b.vx -= 1.45 * vn * nx; b.vy -= 1.45 * vn * ny; } b.x = nx * (R - 0.1); b.y = ny * (R - 0.1); b.wall = true; }
    }
  };
  P.predict = function () {
    var g = this, b = {}; for (var k in g.ball) b[k] = g.ball[k];
    var L = g.lv, react = g.userBats() ? L.react : 0.25, best = null, land = null, t = 0, last = null;
    for (var n = 0; n < 420; n++) {
      g.simBall(b, 1 / 30); t += 1 / 30; if (b.over) { land = [b.x, b.y, t]; break; }
      if (!land && b.bounced) land = [b.x, b.y, t];
      last = [b.x, b.y, t];
      if (b.z < 1.75 && !best) for (var i = 0; i < 9; i++) { var f = g.fs[i], d = Math.max(0, dist(f.x, f.y, b.x, b.y) - 0.7), e = d / f.spd + react; if (e <= t && (!best || e < best[3])) best = [i, b.x, b.y, e, t]; }
      if (best && land) break;
    }
    if (!land) land = last;
    if (!best) { var m = 1e9, j = 0; for (i = 0; i < 9; i++) { d = dist(g.fs[i].x, g.fs[i].y, last[0], last[1]); if (d < m) { m = d; j = i; } } best = [j, last[0], last[1], m / g.fs[j].spd + react, m / g.fs[j].spd + react]; }
    g.ch = best[0]; g.tx = best[1]; g.ty = best[2]; g.chT = best[4]; g.land = land; g.hang = land[2];
  };
  P.covers = function () {
    var g = this, c = g.ch, h = g.holder, busy = function (i) { return i === c || i === h; };
    return [busy(1) ? 0 : 1, busy(2) ? (busy(0) ? 3 : 0) : 2, busy(3) ? 5 : (g.tx > 0 && !busy(5) ? 5 : 3), busy(4) ? (busy(5) ? 0 : 5) : 4];
  };
  P.fixTargets = function () {                  // 前の ランナーを おいこさない
    var rs = this.rs.filter(function (r) { return !r.out && !r.done; }).sort(function (a, b) { return b.pos - a.pos; }), cap = 9;
    rs.forEach(function (r) { if (r.to >= cap && cap < 5 && cap !== 4) r.to = Math.max(Math.ceil(r.pos - 0.001), cap - 1); if (r.to > 4) r.to = 4; cap = r.to === 4 ? 9 : r.to; });
    for (var i = rs.length - 1; i > 0; i--) if (rs[i].to >= rs[i - 1].to && rs[i].to < 4) rs[i - 1].to = rs[i].to + 1;   // うしろが くるなら おされる
  };
  P.isForced = function (r) {
    var g = this; if (r.batter) return r.pos < 1; if (!r.force || r.pos >= r.orig + 1) return false;
    for (var i = 0; i < g.rs.length; i++) { var o = g.rs[i]; if ((o.batter || o.orig < r.orig) && o.out) return false; } return true;
  };
  P.outRunner = function (r, txt) {
    var g = this; if (r.out || r.done) return; var f = g.isForced(r) || r.batter && r.pos < 1; r.out = true; r.outT = 0; g.outs++; g.playOuts++; g.ev('out', txt || 'アウト！');
    if (g.playOuts === 2) g.ev('call', 'ダブルプレー！');
    if (g.outs >= 3) { g.dead = true; g.endT = 1.1; if (f || g.flyOut) g.voided = true; }
  };
  P.defTime = function (b) {                    // いま その塁へ ボールが つくまで
    var g = this, p = baseAt(b);
    if (g.thr) return g.thr.b === b ? g.thr.T - g.thr.t : (g.thr.T - g.thr.t) + 0.45 + dist(baseAt(g.thr.b)[0], baseAt(g.thr.b)[1], p[0], p[1]) / THROW;
    if (g.holder >= 0) { var h = g.fs[g.holder]; return 0.4 + dist(h.x, h.y, p[0], p[1]) / THROW; }
    var f = g.fs[g.ch]; return Math.max(g.chT - g.t, dist(f.x, f.y, g.ball.x, g.ball.y) / f.spd) + 0.55 + dist(g.tx, g.ty, p[0], p[1]) / THROW;
  };
  P.runAI = function () {
    var g = this; if (g.dead) return;
    g.rs.forEach(function (r) {
      if (r.out || r.done || r.to >= 4 || r.lead || r.back) return;
      var eta = (r.to + 1 - r.pos) * BD / RUN; if (r.to - r.pos > 0.28) return;
      var m = g.userBats() ? 0.42 : 0.22; if (eta + m < g.defTime(r.to + 1)) r.to++;
    });
    g.fixTargets();
  };
  P.command = function (d) {                    // すすめ・もどれ
    var g = this; if (g.state !== 'field' || g.dead) return;
    g.rs.forEach(function (r) { if (r.out || r.done) return;
      if (d > 0) { if (r.lead) { r.lead = false; r.to = Math.min(4, r.orig + 1); } else if (!r.back && r.to < 4 && r.to - r.pos < 0.75) r.to++; }
      else if (r.to > r.pos && !g.isForced(r)) r.to = Math.max(Math.floor(r.pos + 1e-6), r.batter ? 1 : r.orig); });
    g.fixTargets(); g.ev('cmd', d);
  };
  P.stepRunners = function () {
    var g = this, v = RUN / BD * DT;
    g.rs.forEach(function (r) {
      if (r.out) { r.outT += DT; return; } if (r.done) return; if (r.delay > 0) { r.delay -= DT; return; }
      var tgt = r.lead ? Math.min(r.orig + 0.22, r.orig + 1) : r.to, s = r.lead ? v * 0.6 : g.homer ? v * 1.5 : v;
      r.mv = Math.abs(tgt - r.pos) > 1e-4; r.dirv = tgt >= r.pos ? 1 : -1;
      if (r.mv) { if (Math.abs(tgt - r.pos) <= s) r.pos = tgt; else r.pos += s * r.dirv; }
      if (r.back && r.pos <= r.orig + 1e-4) { r.back = false; r.touch = true; r.to = r.orig; }
      if (r.batter && r.pos >= 1) g.safe1 = true;
      if (r.pos >= 4) { r.done = true; g.pend.push(r); g.ev('run', 1); }
    });
  };
  P.caught = function (i) {
    var g = this, b = g.ball, f = g.fs[i]; g.holder = i; g.hold = 0; g.chaseDone = true; f.act = 'catch'; f.at = 0; g.ev('catch');
    if (!b.bounced && !g.flyOut) {
      g.flyOut = true; var bt = g.rs[g.rs.length - 1]; bt.out = true; bt.outT = 0; g.outs++; g.playOuts++; g.ev('out', g.la > 62 ? 'ポップフライ アウト！' : g.la < 20 ? 'ライナー アウト！' : 'フライ アウト！');
      if (g.outs >= 3) { g.dead = true; g.voided = true; g.endT = 1.1; return; }
      if (g.foulBall) { g.dead = true; g.endT = 1.1; return; }
      g.rs.forEach(function (r) { if (r.out || r.done) return; r.force = false; r.lead = false; r.back = true; r.to = r.orig; });
      var d = Math.hypot(f.x, f.y); g.rs.forEach(function (r) { if (!r.out && !r.done && r.orig === 3 && d > 38) r.tag = true; });
    } else g.rs.forEach(function (r) { if (r.lead) { r.lead = false; r.to = g.isForced(r) ? r.orig + 1 : r.orig; } });
    g.fixTargets();
  };
  P.throwTo = function (b) {
    var g = this; if (g.holder < 0 || g.dead) return; var h = g.fs[g.holder], c = g.covers()[b], p = baseAt(b), f = g.fs[c];
    if (dist(h.x, h.y, p[0], p[1]) < 1.3) return;
    if (c === g.holder) return;
    var T = Math.max(0.16 + dist(h.x, h.y, p[0], p[1]) / THROW, (dist(f.x, f.y, p[0], p[1]) - 0.5) / f.spd);
    g.thr = { b: b, to: c, x0: h.x, y0: h.y, t: 0, T: T }; h.act = 'throw'; h.at = 0; h.face = Math.atan2(p[0] - h.x, p[1] - h.y); g.holder = -1; g.hold = 0; g.ev('toss');
  };
  P.bestThrow = function () {
    var g = this, h = g.fs[g.holder], best = null;
    g.rs.forEach(function (r) {
      if (r.out || r.done) return; var tgt = r.back ? r.orig : r.to; if (Math.abs(r.pos - tgt) < 1e-3) return;
      var p = baseAt(tgt), eta = Math.abs(tgt - r.pos) * BD / RUN, d = dist(h.x, h.y, p[0], p[1]), tb = d < 3.2 ? d / h.spd : 0.2 + d / THROW, sl = eta - tb; if (sl < 0.04) return;
      var sc = (g.outs === 2 ? sl * 2 : tgt * 1.2 + Math.min(sl, 0.6)) + (g.isForced(r) ? 0.9 : 0) + (tgt === 4 ? 2 : 0);
      if (!best || sc > best.sc) best = { sc: sc, b: tgt % 4, run: d < 3.2 };
    });
    return best;
  };
  P.stepField = function (inp) {
    var g = this, b = g.ball, me = !g.userBats(), i, f;
    if (g.dead) { g.endT -= DT; if (g.holder < 0 && !g.thr) g.simBall(b, DT); g.stepRunners(); g.moveFs(inp, true); if (g.endT <= 0) g.finish(); return; }
    if (g.homer) { g.simBall(b, DT); g.stepRunners(); if (g.rs.every(function (r) { return r.done; }) && g.t > 3.2) g.finish(); return; }
    // ボール
    if (g.thr) {
      var th = g.thr, p = baseAt(th.b); th.t += DT; var u = clamp(th.t / th.T, 0, 1);
      b.x = th.x0 + (p[0] - th.x0) * u; b.y = th.y0 + (p[1] - th.y0) * u; b.z = 0.9 + Math.sin(Math.PI * u) * Math.min(2.6, th.T * 1.9);
      if (th.t >= th.T) { g.holder = th.to; g.thr = null; g.hold = 0; f = g.fs[th.to]; f.x = p[0]; f.y = p[1]; f.act = 'catch'; f.at = 0; g.ev('catch'); }
    } else if (g.holder >= 0) { f = g.fs[g.holder]; b.x = f.x; b.y = f.y; b.z = 0.8; g.hold += DT; }
    else {
      g.simBall(b, DT); if (b.hop) { b.hop = false; g.ev('hop'); if (g.foulBall) { g.dead = true; g.endT = 0.7; g.foulEnd = true; g.ev('foul'); return; }
        g.rs.forEach(function (r) { if (r.lead) { r.lead = false; r.to = r.orig + (g.isForced(r) || g.chT > g.hang + 0.25 ? 1 : 0); } }); g.fixTargets(); }
      if (b.over) {
        if (g.foulBall || Math.abs(b.x) > b.y) { g.dead = true; g.endT = 0.9; g.foulEnd = true; g.ev('foul'); return; }
        g.homer = true; g.hr[g.half]++; g.rs.forEach(function (r) { r.to = 4; r.lead = false; r.back = false; }); g.ev('homer', g.rs.length); return;
      }
      if (g.t > 0.12) for (i = 0; i < 9; i++) { f = g.fs[i]; if (b.z < 2.0 && dist(f.x, f.y, b.x, b.y) < (i === g.ch ? 1.15 : 0.8) && !(i === 1 && g.t < 0.5) && !(i === 0 && g.t < 0.35)) { g.caught(i); break; } }
      if (g.dead) return;
    }
    g.moveFs(inp, false);
    g.stepRunners();
    g.rs.forEach(function (r) { if (r.tag && r.touch && !r.out) { r.tag = false; if (BD / RUN + 0.1 < g.defTime(4) || g.userBats() === false && rnd() < 0.3) r.to = 4; } });
    // アウトの 判定
    if (g.holder >= 0) { f = g.fs[g.holder];
      for (i = 0; i < g.rs.length && !g.dead; i++) { var r = g.rs[i]; if (r.out || r.done) continue; var tgt = r.back ? r.orig : r.to, bp = baseAt(tgt), onb = Math.abs(r.pos - Math.round(r.pos)) < 1e-3 && !(r.back) && r.pos >= 1 && !(r.to > r.pos && g.isForced(r));
        if (onb) continue; var at = dist(f.x, f.y, bp[0], bp[1]) < 1.15;
        if (at && (g.isForced(r) && tgt === r.orig + 1 || r.batter && r.pos < 1 && tgt === 1 || r.back)) { g.outRunner(r); continue; }
        var rp = basePos(r.pos); if (dist(f.x, f.y, rp[0], rp[1]) < 1.25 && r.pos > 0.05) g.outRunner(r, 'タッチ アウト！'); }
    }
    if (g.dead) return;
    g.thinkT -= DT; if (g.thinkT <= 0) { g.thinkT = 0.15; g.runAI(); }
    // なげる
    if (g.holder >= 0) {
      if (me && inp.aP) { var d = Math.hypot(inp.x, inp.y) > 0.4 ? (Math.abs(inp.x) > Math.abs(inp.y) ? (inp.x > 0 ? 1 : 3) : (inp.y < 0 ? 2 : 0)) : -1; if (d < 0) { var z = g.bestThrow(); d = z ? z.b : (Math.hypot(f.x, f.y) > 26 ? 2 : -1); } if (d >= 0) g.throwTo(d); }
      else if (!me || g.opt.auto || g.hold > 2.6) {
        var w = me ? 0.55 : 0.22 + g.lv.react * 0.6; if (g.hold > w && !(me && g.idle < 0.3)) { var bt = g.bestThrow(); g.runTo = bt && bt.run ? bt.b : -1; if (bt && !bt.run) g.throwTo(bt.b); else if (!bt && Math.hypot(g.fs[g.holder].x, g.fs[g.holder].y) > 27) g.throwTo(2); }
      }
    } else g.runTo = -1;
    // おわり
    var calm = g.holder >= 0 && g.rs.every(function (r) { return r.out || r.done || (!r.back && Math.abs(r.pos - r.to) < 1e-3); });
    g.still = calm ? g.still + DT : 0;
    if (g.still > (Math.hypot(b.x, b.y) > 27 ? 1.6 : 0.6) || g.t > 24) g.finish();
  };
  P.moveFs = function (inp, freeze) {
    var g = this, me = !g.userBats(), cov = g.covers(), b = g.ball, L = g.lv, ctl = g.holder >= 0 ? g.holder : g.thr ? -1 : g.ch;
    g.ctl = me ? ctl : -1; var stick = Math.hypot(inp.x, inp.y); if (me && stick > 0.25) g.idle = 0; else g.idle += DT;
    g.fs.forEach(function (f, i) {
      f.at += DT; if (f.act && f.at > 0.34) f.act = null; f.moving = false; if (freeze) return;
      if (f.act === 'throw') return; var tx, ty, sp = f.spd;
      if (me && i === ctl && stick > 0.25) { tx = f.x + inp.x * 5; ty = f.y - inp.y * 5; }
      else if (i === ctl && g.holder < 0) {
        if (g.t < (me ? 0.25 : L.react)) return; if (me && !g.opt.auto && g.idle > 0.3 && g.idle < 9) return;
        tx = g.tx; ty = g.ty; if (g.t > g.chT + 0.15 || me && g.idle < 9) { tx = b.x; ty = b.y; if (g.ball.z > 2 && g.land && !b.bounced) { tx = g.land[0]; ty = g.land[1]; } }
      } else if (i === g.holder) { if (g.runTo >= 0) { var q = baseAt(g.runTo); tx = q[0]; ty = q[1]; } else return; }
      else { var k = cov.indexOf(i); if (g.thr && g.thr.to === i) k = g.thr.b; if (k >= 0) { tx = baseAt(k)[0]; ty = baseAt(k)[1]; } else if (i >= 6 && g.t > 0.5) { tx = f.x + (g.tx - f.x) * 0.5; ty = f.y + (g.ty - f.y) * 0.5; sp *= 0.55; if (dist(f.x, f.y, b.x, b.y) < 6) return; } else return; }
      var d = dist(f.x, f.y, tx, ty); if (d < 0.08) return; var s = Math.min(d, sp * DT); f.x += (tx - f.x) / d * s; f.y += (ty - f.y) / d * s; f.moving = true; f.run += s; f.face = Math.atan2(tx - f.x, ty - f.y);
    });
  };
  P.finish = function () {
    var g = this;
    if (g.foulEnd) { g.foulEnd = false; if (!g.flyOut) { if (g.strikes < 2) g.strikes++; g.pause(0.35); return; } }
    var n = g.voided ? 0 : g.pend.length, bt = g.rs[g.rs.length - 1]; if (n) g.addRun(n);
    if (bt && !bt.out && g.playOuts === 0) { g.hits[g.half]++; if (!g.homer) g.ev('call', bt.pos >= 3 ? 'スリーベース ヒット！' : bt.pos >= 2 ? 'ツーベース ヒット！' : 'ヒット！'); }
    g.on = [null, null, null]; g.rs.forEach(function (r) { if (r.out || r.done) return; var p = clamp(Math.round(r.pos), 1, 3); while (p > 1 && g.on[p - 1]) p--; while (p < 3 && g.on[p - 1]) p++; g.on[p - 1] = { id: r.id }; });
    g.ball = null; g.pause(g.homer ? 0.9 : 1.15, 'batter');
  };

  /* ---------- すすめる ---------- */
  P.afterPause = function () {
    var g = this;
    if (g.next === 'change') { g.half ^= 1; if (g.half === 0) g.inning++; g.line[g.half][g.inning - 1] = 0; g.outs = 0; g.on = [null, null, null]; g.stam[1 - g.half] = Math.min(100, g.stam[1 - g.half] + 12); g.nextBatter(); g.ev('change'); return; }
    if (g.next === 'end') { g.state = 'over'; g.over = true; g.ev('over'); return; }
    var last = g.inning >= g.max, s = g.score;
    if (g.half === 1 && last && s[1] > s[0]) { g.ev('call', 'サヨナラ！'); return g.pause(1.6, 'end'); }
    if (g.outs >= 3) {
      if (g.half === 0 && last && s[1] > s[0] || g.half === 1 && last && s[0] !== s[1] || g.half === 1 && g.inning >= g.max + 2 || g.half === 1 && Math.abs(s[0] - s[1]) >= 10) { g.ev('call', 'ゲームセット！'); return g.pause(1.6, 'end'); }
      g.ev('call', 'チェンジ！'); return g.pause(1.5, 'change');
    }
    if (g.next === 'batter') g.nextBatter(); else g.ready();
  };
  P.step = function (inp) {
    var g = this; if (g.over) return; g.t += DT; var q = g.pit;
    if (g.swing) g.swing.t += DT;
    if (g.state === 'ready' || g.state === 'wind' || g.state === 'fly') {
      if (g.userBats()) {                       // バットを うごかす
        if (inp.dx || inp.dz) { g.sx += inp.dx; g.sz += inp.dz; } g.sx = clamp(g.sx + inp.x * 1.35 * DT, -0.85, 0.85); g.sz = clamp(g.sz - inp.y * 1.15 * DT, 0.08, 1.15);
        if (g.state === 'fly') { if (inp.aP && !g.swing) g.armed = true; } if (!g.swing) g.bunt = !!inp.b && g.state !== 'ready';
      }
    }
    if (g.state === 'ready') {
      if (g.userBats()) { if (g.t > g.cpuWait) { var L = g.lv, r = rnd(), k = r < L.fork ? 'fork' : r < L.fork + 0.26 ? 'fast' : r < L.fork + 0.48 ? 'slow' : 'normal'; if (g.magic[1] > 0 && g.strikes === 2 && rnd() < 0.16) k = 'magic'; g.pitch(k, clamp(gauss() * 0.30, -0.85, 0.85)); } }
      else {
        g.px = clamp(g.px + inp.x * 1.1 * DT, -0.7, 0.7);
        if (inp.aP) g.pitch(inp.y > 0.4 ? 'fast' : inp.y < -0.4 ? 'slow' : 'normal', g.px); else if (inp.bP) g.pitch('fork', g.px); else if (inp.cP && g.magic[0] > 0) g.pitch('magic', g.px);
      }
    } else if (g.state === 'wind' || g.state === 'fly') g.stepPitch(inp);
    else if (g.state === 'field') { if (g.userBats()) { if (inp.bP) g.command(1); if (inp.aP) g.command(-1); } g.stepField(inp); }
    else if (g.state === 'after') { if (g.pit && g.pit.p >= 0 && g.pit.p < 1.14 && !g.ball) { g.pit.p += DT / g.pit.T; } if (g.t >= g.wait) g.afterPause(); }
  };
  root.FB = { VERSION: VERSION, Game: Game, LV: LV, BASES: BASES, BD: BD, MOUND: MOUND, ZX: ZX, ZLO: ZLO, ZHI: ZHI, ZC: ZC, DT: DT, fenceR: fenceR, basePos: basePos, clamp: clamp, setRandom: setRandom };
})(typeof window !== 'undefined' ? window : globalThis);
