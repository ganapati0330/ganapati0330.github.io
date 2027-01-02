'use strict';
(function () {
  var $ = function (i) { return document.getElementById(i); }, FB = window.FB, clamp = FB.clamp;
  var W = 480, H = 540, cv = $('cv'), cx = cv.getContext('2d'), DPR = 1;
  var NAME = { fute: 'フテねこ', kuro: 'クロネコ' }, SHORT = { fute: 'フテ', kuro: 'クロ' };
  var opt = { me: 'fute', level: 'easy', innings: 3, lefty: false, auto: true, sound: true };
  try { var sv = JSON.parse(localStorage.getItem('fbb_opt') || '{}'); for (var k0 in opt) if (k0 in sv) opt[k0] = sv[k0]; } catch (e) { }
  function saveOpt() { try { localStorage.setItem('fbb_opt', JSON.stringify(opt)); } catch (e) { } }
  var rec = { w: 0, l: 0, d: 0, hr: 0 }; try { rec = Object.assign(rec, JSON.parse(localStorage.getItem('fbb_rec') || '{}')); } catch (e) { }

  /* ---------- え ---------- */
  var IM = {}, need = [];
  ['fute', 'kuro'].forEach(function (c) { ['batR_back', 'batL_back', 'pitch', 'field', 'emo', 'catch'].forEach(function (k) { need.push(c + '_' + k); }); });
  function load(n, tries) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { IM[n] = im; ok(); }; im.onerror = function () { if (tries > 0) setTimeout(function () { load(n, tries - 1).then(ok); }, 700); else ok(); }; im.src = 'img/' + n + '.webp?v=1'; }); }
  var loaded = Promise.all(need.map(function (n) { return load(n, 4); }).concat([document.fonts && document.fonts.load ? document.fonts.load('20px Dot', 'あ') : 0]));

  /* ---------- おと（ファミコンふうの 電子音を その場で 作る） ---------- */
  var AC = null, master, bgmOn = null, bgmPos = 0, bgmT = 0;
  function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.5; master.connect(AC.destination); } catch (e) { return; } } if (AC.state !== 'running') AC.resume(); }
  function tone(f, t, d, v, type, slide) { if (!AC || !opt.sound) return; var o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02); }
  var nbuf = null;
  function noise(t, d, v, hp) { if (!AC || !opt.sound) return; if (!nbuf) { nbuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); var a = nbuf.getChannelData(0), x = 0; for (var i = 0; i < a.length; i++) { if (i % 3 === 0) x = Math.random() * 2 - 1; a[i] = x; } } var s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); s.buffer = nbuf; s.loop = true; f.type = 'highpass'; f.frequency.value = hp || 800; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02); }
  function N(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  function seq(a, sp, v, type) { if (!AC) return; var t = AC.currentTime + 0.02; a.forEach(function (n) { if (n) tone(N(n), t, sp * 0.95, v || 0.13, type); t += sp; }); }
  var SFX = {
    throw: function () { var t = AC.currentTime; tone(900, t, 0.16, 0.06, 'triangle', 300); }, swing: function () { noise(AC.currentTime, 0.12, 0.13, 2200); },
    hit: function (d) { var t = AC.currentTime; noise(t, 0.05, 0.4, 1500); tone(d && d.v > 24 ? 1500 : 950, t, 0.09, 0.22, 'square', 420); },
    strike: function () { noise(AC.currentTime, 0.09, 0.25, 500); seq([0, 69, 64], 0.08, 0.1); }, ball: function () { noise(AC.currentTime, 0.07, 0.18, 500); seq([0, 72], 0.07, 0.07); },
    foul: function () { seq([67, 67], 0.07, 0.09); }, out: function () { seq([67, 64, 60, 55], 0.09, 0.13); }, catch: function () { noise(AC.currentTime, 0.06, 0.22, 400); }, hop: function () { tone(170, AC.currentTime, 0.05, 0.10, 'triangle', 90); },
    toss: function () { tone(500, AC.currentTime, 0.10, 0.05, 'triangle', 800); }, run: function () { seq([72, 76, 79, 84], 0.08, 0.12); }, cmd: function () { seq([76], 0.05, 0.07); },
    homer: function () { seq([67, 67, 67, 72, 0, 67, 72, 76, 0, 72, 76, 79, 84, 84, 0, 84], 0.11, 0.15); }, change: function () { seq([72, 71, 69, 67], 0.1, 0.09); }, btn: function () { seq([81], 0.04, 0.07); },
    win: function () { seq([72, 72, 72, 76, 79, 79, 76, 79, 84, 0, 84, 84], 0.13, 0.15); }, lose: function () { seq([67, 66, 65, 64, 0, 60], 0.18, 0.12); }
  };
  function sfx(n, d) { if (AC && opt.sound && SFX[n]) SFX[n](d); }
  // オリジナルの みじかい くりかえし曲（よみ：MIDIの 音の番号、0は 休み）
  var SONG = {
    title: { sp: 0.125, m: [72, 0, 76, 79, 0, 79, 81, 79, 76, 0, 72, 74, 76, 0, 0, 0, 74, 0, 77, 81, 0, 81, 83, 81, 77, 0, 74, 76, 77, 0, 0, 0, 79, 0, 79, 84, 0, 83, 81, 79, 77, 0, 81, 79, 77, 76, 74, 0, 72, 76, 79, 76, 74, 77, 71, 74, 72, 0, 72, 72, 72, 0, 0, 0], b: [48, 55, 52, 55, 48, 55, 52, 55, 50, 57, 53, 57, 50, 57, 53, 57, 52, 55, 48, 55, 53, 57, 50, 57, 48, 52, 43, 47, 48, 43, 48, 0], v: 0.075 },
    play: { sp: 0.15, m: [0, 0, 67, 0, 69, 0, 67, 0, 64, 0, 0, 0, 0, 0, 0, 0, 0, 0, 65, 0, 67, 0, 65, 0, 62, 0, 0, 0, 0, 0, 0, 0], b: [48, 0, 55, 0, 52, 0, 55, 0, 48, 0, 55, 0, 52, 55, 50, 0], v: 0.032 }
  };
  function bgm(n) { bgmOn = n; bgmPos = 0; bgmT = 0; }
  setInterval(function () { if (!AC || AC.state !== 'running' || !bgmOn || !opt.sound || document.hidden) { bgmT = 0; return; } var s = SONG[bgmOn]; if (!bgmT) bgmT = AC.currentTime + 0.06; while (bgmT < AC.currentTime + 0.22) { var i = bgmPos++, m = s.m[i % s.m.length]; if (m) tone(N(m), bgmT, s.sp * 0.9, s.v); if (i % 2 === 0) { var b = s.b[(i / 2) % s.b.length]; if (b) tone(N(b), bgmT, s.sp * 1.7, s.v * 1.5, 'triangle'); } if (bgmOn === 'title') noise(bgmT, i % 4 === 2 ? 0.07 : 0.02, i % 4 === 2 ? 0.05 : 0.018, 4000); bgmT += s.sp; } }, 60);

  /* ---------- そうさ ---------- */
  var keys = {}, held = { a: false, b: false, c: false }, edge = { a: false, b: false, c: false }, pad = { x: 0, y: 0 }, drag = { dx: 0, dz: 0 }, ptr = {};
  function press(n) { if (!held[n]) edge[n] = true; held[n] = true; $('b' + n.toUpperCase()).classList.add('on'); } function release(n) { held[n] = false; $('b' + n.toUpperCase()).classList.remove('on'); }
  var KM = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyZ: 'a', Enter: 'a', Space: 'a', KeyX: 'b', KeyC: 'c' };
  addEventListener('keydown', function (e) { if (!game) return; var k = KM[e.code]; if (e.code === 'KeyP' || e.code === 'Escape') { if (!game.over) pause(!paused); return; } if (!k || paused || game.over) return; e.preventDefault(); if (e.repeat) return; audio(); if (k.length === 1 && 'abc'.indexOf(k) >= 0) press(k); else keys[k] = 1; });
  addEventListener('keyup', function (e) { var k = KM[e.code]; if (!k) return; if ('abc'.indexOf(k) >= 0) release(k); else keys[k] = 0; });
  function padMove(e) { var r = $('pad').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, m = Math.hypot(x, y); if (m < 0.2) { pad.x = pad.y = 0; } else { var a = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * Math.PI / 4, s = clamp((m - 0.1) / 0.5, 0.35, 1); pad.x = Math.round(Math.cos(a) * 100) / 100 * s; pad.y = Math.round(Math.sin(a) * 100) / 100 * s; } padShow(); }
  function padShow() { $('knob').style.transform = 'translate(' + pad.x * 9 + 'px,' + pad.y * 9 + 'px)'; }
  $('pad').addEventListener('pointerdown', function (e) { e.preventDefault(); audio(); ptr[e.pointerId] = { k: 'pad' }; padMove(e); });
  ['a', 'b', 'c'].forEach(function (n) { $('b' + n.toUpperCase()).addEventListener('pointerdown', function (e) { e.preventDefault(); audio(); ptr[e.pointerId] = { k: n }; press(n); }); });
  cv.addEventListener('pointerdown', function (e) { e.preventDefault(); audio(); ptr[e.pointerId] = { k: 'cv', x: e.clientX, y: e.clientY }; });
  addEventListener('pointermove', function (e) { var p = ptr[e.pointerId]; if (!p) return; if (p.k === 'pad') padMove(e); else if (p.k === 'cv') { var s = W / cv.getBoundingClientRect().width / 127 * 1.15; drag.dx += (e.clientX - p.x) * s; drag.dz -= (e.clientY - p.y) * s; p.x = e.clientX; p.y = e.clientY; } });
  function up(e) { var p = ptr[e.pointerId]; if (!p) return; delete ptr[e.pointerId]; if (p.k === 'pad') { pad.x = pad.y = 0; padShow(); } else if (p.k !== 'cv') release(p.k); }
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  function clearInput() { ptr = {}; keys = {}; pad.x = pad.y = 0; padShow(); ['a', 'b', 'c'].forEach(release); edge = { a: false, b: false, c: false }; }
  ['touchmove', 'gesturestart', 'dblclick'].forEach(function (n) { document.addEventListener(n, function (e) { if (!e.target.closest || !e.target.closest('.scroll')) e.preventDefault(); }, { passive: false }); });
  addEventListener('contextmenu', function (e) { e.preventDefault(); });
  function input(first) { var x = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) || pad.x, y = (keys.d ? 1 : 0) - (keys.u ? 1 : 0) || pad.y, i = { x: x, y: y, a: held.a, b: held.b, c: held.c, aP: first && edge.a, bP: first && edge.b, cP: first && edge.c, dx: first ? drag.dx : 0, dz: first ? drag.dz : 0 }; if (first) { edge = { a: false, b: false, c: false }; drag.dx = drag.dz = 0; } return i; }

  /* ---------- なげる・うつ 画面 ---------- */
  var F = 1013, CAMZ = 2.53, HOR = 150;
  function pj(x, y, z) { var d = Math.max(y + 8, 0.8); return [240 + F * x / d, HOR + F * (CAMZ - (z || 0)) / d, F / d]; }
  function poly(c, pts, col) { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = col; c.fill(); }
  function mk(w, h, s) { var c = document.createElement('canvas'); c.width = w * s; c.height = h * s; var x = c.getContext('2d'); x.scale(s, s); return [c, x]; }
  var CROWD = ['#f4b942', '#e2694a', '#f7ead0', '#5f9fd6', '#8a6cc0', '#f08fa0'], bgP = null, bgF = null, FX = 60, FY0 = -16, FY1 = 92;
  function sr(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function buildBG() {
    var a = mk(W, H, 2), c = a[1], r = sr(77), i, j;
    c.fillStyle = '#172a55'; c.fillRect(0, 0, W, 70); c.fillStyle = '#21407a'; c.fillRect(0, 40, W, 30);
    for (i = 0; i < 26; i++) { c.fillStyle = '#dfe9ff'; c.fillRect(Math.floor(r() * W / 3) * 3, Math.floor(r() * 18) * 3, 2, 2); }
    [46, 434].forEach(function (x) { c.fillStyle = '#4a5f8f'; c.fillRect(x - 3, 20, 6, 60); c.fillStyle = '#cfd9f2'; c.fillRect(x - 26, 6, 52, 22); c.fillStyle = '#fff8cf'; for (i = 0; i < 4; i++) for (j = 0; j < 2; j++) c.fillRect(x - 23 + i * 12, 9 + j * 9, 9, 7); });
    c.fillStyle = '#2c3766'; c.fillRect(0, 62, W, 80);
    for (j = 0; j < 10; j++) for (i = 0; i < 80; i++) if (r() < 0.86) { c.fillStyle = CROWD[Math.floor(r() * 6)]; c.fillRect(i * 6 + (j % 2) * 3, 65 + j * 7, 4, 5); c.fillStyle = 'rgba(20,25,60,.35)'; c.fillRect(i * 6 + (j % 2) * 3, 69 + j * 7, 4, 2); }
    var fr = [], ft = []; for (i = -45; i <= 45; i += 5) { var t = i * Math.PI / 180, R = FB.fenceR(Math.sin(t), Math.cos(t)); fr.push(pj(Math.sin(t) * R, Math.cos(t) * R, 0)); ft.push(pj(Math.sin(t) * R, Math.cos(t) * R, 2.9)); }
    c.fillStyle = '#3f9f4b'; c.fillRect(0, 178, W, H);
    poly(c, [[0, 128]].concat(ft, [[W, 128], [W, 190]], fr.slice().reverse(), [[0, 190]]), '#12644a'); c.strokeStyle = '#f4d35e'; c.lineWidth = 3; c.beginPath(); ft.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke();
    for (i = 0; i < 10; i++) { var y0 = 66 - i * 5.2, y1 = y0 - 2.6; if (y1 < 6) break; var A = pj(0, y0), B = pj(0, y1); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(0, A[1], W, B[1] - A[1]); }
    c.fillStyle = '#fff3d6'; c.font = '13px Dot'; c.textAlign = 'center'; c.fillText('フテねこスタジアム', 240, 158);
    // 内野の 土
    var d = []; for (i = 0; i <= 40; i++) { t = i / 40 * Math.PI * 2; d.push(pj(Math.cos(t) * 21, 12.7 + Math.sin(t) * 17, 0)); } var base = FB.BASES;
    c.save(); c.beginPath(); d.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.clip(); c.fillStyle = '#c98a4b'; c.fillRect(0, 150, W, H); c.restore();
    poly(c, [pj(0, 2.6), pj(10.2, 12.7), pj(0, 22.8), pj(-10.2, 12.7)], '#48ab54');
    var el = function (x, y, rx, ry, col) { var q = []; for (var i = 0; i < 40; i++) { var t = i / 20 * Math.PI; q.push(pj(x + Math.cos(t) * rx, Math.max(-7, y + Math.sin(t) * ry), 0)); } poly(c, q, col); };
    c.fillStyle = '#c98a4b'; poly(c, [[0, 420], [W, 420], [W, H], [0, H]], '#c98a4b'); el(0, 0, 4.2, 4.0, '#c98a4b'); el(0, 12, 2.1, 1.9, '#d79a5b'); el(0, 12.1, 1.4, 1.0, '#e0a868');
    c.strokeStyle = '#fff'; c.lineWidth = 3; [[0.35, 0.5, 44, 44], [-0.35, 0.5, -44, 44]].forEach(function (l) { var p = pj(l[0], l[1]), q = pj(l[2], l[3]); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); });
    c.lineWidth = 4; [-1, 1].forEach(function (s) { var q = [pj(s * 0.66, 1.15), pj(s * 1.95, 1.15), pj(s * 1.95, -1.0), pj(s * 0.66, -1.0)]; c.beginPath(); q.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.stroke(); });
    poly(c, [pj(-0.42, 0.4), pj(0.42, 0.4), pj(0.42, 0), pj(0, -0.4), pj(-0.42, 0)], '#fffdf3');
    [1, 2, 3].forEach(function (b) { var q = base[b], s = 0.5; poly(c, [pj(q[0] - s, q[1]), pj(q[0], q[1] + s), pj(q[0] + s, q[1]), pj(q[0], q[1] - s)], '#fff'); });
    bgP = a[0];
    // 上から見た 球場
    var w = FX * 2 * 11, h = (FY1 - FY0) * 8.6, b2 = mk(w, h, 1.5); c = b2[1]; var q = function (x, y) { return [(x + FX) * 11, (FY1 - y) * 8.6]; };
    c.fillStyle = '#2c3766'; c.fillRect(0, 0, w, h); r = sr(5); for (j = 0; j < h / 9; j++) for (i = 0; i < w / 9; i++) if (r() < 0.85) { c.fillStyle = CROWD[Math.floor(r() * 6)]; c.fillRect(i * 9 + (j % 2) * 4, j * 9, 6, 6); }
    c.fillStyle = 'rgba(23,30,70,.35)'; c.fillRect(0, 0, w, h);
    var g = []; for (i = -45; i <= 45; i += 3) { t = i * Math.PI / 180; R = FB.fenceR(Math.sin(t), Math.cos(t)); g.push([Math.sin(t) * R, Math.cos(t) * R]); }
    var out = [[-56, 40], [-50, 41]].concat(g, [[50, 41], [56, 40], [14, -9], [-14, -9]]);
    poly(c, out.map(function (p) { return q(p[0], p[1]); }), '#3f9f4b'); c.save(); c.beginPath(); out.forEach(function (p, i) { var z = q(p[0], p[1]); i ? c.lineTo(z[0], z[1]) : c.moveTo(z[0], z[1]); }); c.closePath(); c.clip();
    for (i = -2; i < 16; i += 2) { var z = q(0, i * 6); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(0, z[1], w, 6 * 8.6); }
    var E = function (x, y, rx, ry, col) { var z = q(x, y); c.beginPath(); c.ellipse(z[0], z[1], rx * 11, ry * 8.6, 0, 0, 7); c.fillStyle = col; c.fill(); };
    E(0, 13, 22, 19, '#c98a4b'); poly(c, [q(0, 2.6), q(10.2, 12.7), q(0, 22.8), q(-10.2, 12.7)], '#48ab54'); E(0, 0, 4.4, 4.4, '#c98a4b'); E(0, 12, 2.2, 2, '#dba063'); base.slice(1).forEach(function (p) { E(p[0], p[1], 1.9, 1.9, '#c98a4b'); });
    c.strokeStyle = '#fff'; c.lineWidth = 3; [-44.5, 44.5].forEach(function (x) { var a = q(0, 0), b = q(x, 44.5); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); });
    base.forEach(function (p, i) { var s = 0.75, x = p[0], y = p[1]; poly(c, [q(x - s, y), q(x, y + s), q(x + s, y), q(x, y - s)], '#fffdf3'); }); c.restore();
    c.lineWidth = 9; c.strokeStyle = '#12644a'; c.beginPath(); g.forEach(function (p, i) { var z = q(p[0], p[1]); i ? c.lineTo(z[0], z[1]) : c.moveTo(z[0], z[1]); }); c.stroke(); c.lineWidth = 3; c.strokeStyle = '#f4d35e'; c.beginPath(); g.forEach(function (p, i) { var z = q(p[0], p[1]); i ? c.lineTo(z[0], z[1] - 5) : c.moveTo(z[0], z[1] - 5); }); c.stroke();
    bgF = b2[0];
  }
  var BT = [0, 20, 36, 44, 50, 54, 57, 59, 61, 63, 66, 70, 75, 82, 92, 110], PT = [0, 18, 34, 46, 55, 64, 72, 80, 85, 88, 91, 93, 96, 101, 110, 125];
  function idx(T, t) { var i = 0; while (i < 15 && T[i + 1] <= t) i++; return i; }
  function cell(n, i, cols, cw, ch, x, y, w, h) { var im = IM[n]; if (im) cx.drawImage(im, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch, x, y, w, h); }
  function who(team) { return team === 0 ? opt.me : opt.me === 'fute' ? 'kuro' : 'fute'; }
  function shadow(x, y, rx, ry, a) { cx.fillStyle = 'rgba(20,30,20,' + (a || 0.28) + ')'; cx.beginPath(); cx.ellipse(x, y, rx, ry, 0, 0, 7); cx.fill(); }
  function ballAt(x, y, r) { cx.fillStyle = '#2a1c14'; cx.beginPath(); cx.arc(x, y, r + 1.6, 0, 7); cx.fill(); cx.fillStyle = '#fffdf3'; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); if (r > 5) { cx.strokeStyle = '#d94f3a'; cx.lineWidth = 1.3; cx.beginPath(); cx.arc(x - r * 0.95, y, r * 0.75, -0.8, 0.8); cx.stroke(); cx.beginPath(); cx.arc(x + r * 0.95, y, r * 0.75, 2.34, 3.94); cx.stroke(); } }
  var trail = [];
  function drawPitch(g, T) {
    cx.drawImage(bgP, 0, 0, W, H); var i, p, df = who(1 - g.half), of = who(g.half), q = g.pit;
    [[0, 52, 7], [-27, 43, 6], [27, 43, 8], [-6.5, 24, 5], [6.5, 24, 3], [-11, 15.5, 4], [11, 15.5, 2]].forEach(function (f) { p = pj(f[0], f[1]); var s = 1519.5 * 1.5 / (f[1] + 8) * (f[1] > 30 ? 1.35 : 1); shadow(p[0], p[1], s * 0.2, s * 0.06); cell(df + '_field', 6, 10, 96, 96, p[0] - s / 2, p[1] - s * 0.79, s, s); });
    g.on.forEach(function (r, k) { if (!r) return; var b = FB.BASES[k + 1]; p = pj(b[0] + (k === 0 ? -1 : k === 2 ? 1 : 1.6), b[1] + (k === 1 ? -0.5 : 1.2)); var s = 2280 / (b[1] + 8); shadow(p[0], p[1], s * 0.2, s * 0.06); cell(of + '_field', 6 + (k === 0 ? 70 : k === 1 ? 70 : 10), 10, 96, 96, p[0] - s / 2, p[1] - s * 0.79, s, s); });
    // ピッチャー
    var t = g.state === 'wind' ? g.t * 90 : g.state === 'fly' ? 93 + g.t * 70 : (g.state === 'after' || hitT > 0) && q && q.p >= 0 ? 125 : 0, mx = g.state === 'ready' && !g.userBats() ? g.px * 0.9 : q && g.state !== 'ready' ? (q.px0 === undefined ? (q.px0 = g.userBats() ? q.tx * 0.5 : g.px * 0.9) : q.px0) : 0;
    p = pj(mx, 12); shadow(p[0], p[1] + 1, 26, 7); cell(df + '_pitch', idx(PT, t), 8, 256, 256, p[0] - 74, p[1] - 148 * 0.885, 148, 148);
    // ねらい・ストライクゾーン
    var z0 = pj(-FB.ZX, 0, FB.ZHI), z1 = pj(FB.ZX, 0, FB.ZLO), me = g.userBats(), live = g.state === 'ready' || g.state === 'wind' || g.state === 'fly';
    cx.strokeStyle = 'rgba(255,255,255,.75)'; cx.lineWidth = 2.5; [[z0[0], z0[1], 1, 1], [z1[0], z0[1], -1, 1], [z0[0], z1[1], 1, -1], [z1[0], z1[1], -1, -1]].forEach(function (c) { cx.beginPath(); cx.moveTo(c[0] + 16 * c[2], c[1]); cx.lineTo(c[0], c[1]); cx.lineTo(c[0], c[1] + 16 * c[3]); cx.stroke(); });
    // バッター
    var sh = of + (g.lefty ? '_batL_back' : '_batR_back'), s = pj(g.sx, 0, g.sz), off = (of === 'fute' ? 0.390 : 0.364) * (g.lefty ? -1 : 1) * 192, bx = s[0] - off - (g.lefty ? -22 : 22), sz0 = of === 'fute' ? 0.39 : 0.60, by = clamp((sz0 - g.sz) * 76, -24, 24);
    var bt = g.swing ? 50 + g.swing.t * 60 + (hitT > 0 ? (0.34 - hitT) * 90 : 0) : g.bunt ? 61 : g.state === 'fly' ? clamp((q.p - 0.35) * 90, 0, 44) : 0; if (g.state === 'ready' && !g.swing) bt = 0;
    shadow(bx, 472, 46, 10); cell(sh, idx(BT, bt), 8, 256, 256, bx - 163, 472 - 289 + by, 326, 326);
    if (me && live && !(g.swing && g.swing.t > 0.18)) {
      var hw = 0.46 * g.lv.k * 127, dir = g.lefty ? 1 : -1; cx.save(); cx.translate(s[0], s[1]); cx.globalAlpha = 0.92; cx.lineCap = 'round';
      cx.strokeStyle = '#3a2414'; cx.lineWidth = 19; cx.beginPath(); cx.moveTo(-hw, 0); cx.lineTo(hw, 0); cx.stroke(); cx.strokeStyle = g.armed ? '#ffd23e' : '#f0b36a'; cx.lineWidth = 13; cx.beginPath(); cx.moveTo(-hw, 0); cx.lineTo(hw, 0); cx.stroke();
      cx.fillStyle = '#e2442f'; cx.beginPath(); cx.arc(0, 0, 8, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(0, 0, 3, 0, 7); cx.fill(); cx.restore();
    }
    if (!me && live && g.state !== 'fly') { p = pj(g.state === 'ready' ? g.px : q.tx, 0, FB.ZC); cx.strokeStyle = '#ffd23e'; cx.lineWidth = 3; cx.beginPath(); cx.arc(p[0], p[1], 12 + Math.sin(T * 6) * 2, 0, 7); cx.moveTo(p[0] - 18, p[1]); cx.lineTo(p[0] + 18, p[1]); cx.moveTo(p[0], p[1] - 18); cx.lineTo(p[0], p[1] + 18); cx.stroke(); }
    // ボール
    if (q && q.p >= 0 && (g.state === 'fly' || g.state === 'after' && q.p < 1.13)) {
      var xz = g.pitchPos(q, Math.min(q.p, 1.14)), y = 11.3 * (1 - q.p); p = pj(xz[0], y, xz[1]); var r = 0.078 * p[2], gr = pj(xz[0], y, 0);
      if (me && g.state === 'fly' && q.p > g.lv.hint && q.p < 1 && !q.hide) { var e = g.pitchPos(q, 1), h = pj(e[0], 0, e[1]); cx.strokeStyle = 'rgba(255,210,62,.95)'; cx.lineWidth = 3; cx.setLineDash([6, 5]); cx.beginPath(); cx.arc(h[0], h[1], 11 + 26 * (1 - q.p), 0, 7); cx.stroke(); cx.setLineDash([]); }
      if (!q.hide) { shadow(gr[0], gr[1], r * 1.1, r * 0.4, 0.35); trail.push([p[0], p[1], r]); if (trail.length > 7) trail.shift(); trail.forEach(function (t, i) { cx.fillStyle = 'rgba(255,253,243,' + (i * 0.06) + ')'; cx.beginPath(); cx.arc(t[0], t[1], t[2] * 0.9, 0, 7); cx.fill(); }); ballAt(p[0], p[1], r); } else trail.length = 0;
    } else trail.length = 0;
    if (hitT > 0 && q) { var hp = pj(q.x, 0, q.z), u = 1 - hitT / 0.34, n = 10; cx.save(); cx.translate(hp[0], hp[1]); cx.fillStyle = '#fff'; cx.beginPath(); for (i = 0; i < n * 2; i++) { var a = i * Math.PI / n + 0.2, R = (i % 2 ? 16 : 52) * (1 - u * 0.75); cx.lineTo(Math.cos(a) * R, Math.sin(a) * R); } cx.closePath(); cx.fill(); cx.lineWidth = 4; cx.strokeStyle = '#ffd23e'; cx.stroke(); cx.restore(); }
    // キャッチャー（ぼうし だけ）
    cell(df + '_catch', q && q.p > 0.86 && g.state !== 'ready' ? 2 : 0, 4, 256, 256, 240 + (q && g.state === 'fly' ? clamp(q.tx, -0.5, 0.5) * 50 : 0) - 170, H - 148, 340, 340);
  }
  /* ---------- まもり・そうるいの 画面 ---------- */
  var cam = { x: 0, y: 23 };
  function wp(x, y, z) { return [240 + (x - cam.x) * 11, 300 - (y - cam.y) * 8.6 - (z || 0) * 8]; }
  function man(ch, x, y, face, fr, size) { var d = ((Math.round((Math.PI - face) / (Math.PI / 4)) % 8) + 8) % 8, p = wp(x, y), s = size || 100; shadow(p[0], p[1], s * 0.19, s * 0.075); cell(ch + '_field', d * 10 + fr, 10, 96, 96, p[0] - s / 2, p[1] - s * 0.79, s, s); }
  function drawField(g, T) {
    var b = g.ball, tx = clamp(b.x, -27, 27), ty = clamp(b.y + 2, 23, 52); cam.x += (tx - cam.x) * 0.10; cam.y += (ty - cam.y) * 0.10;
    cx.fillStyle = '#2c3766'; cx.fillRect(0, 0, W, H); var o = wp(-FX, FY1); cx.drawImage(bgF, o[0], o[1], FX * 22, (FY1 - FY0) * 8.6);
    var df = who(1 - g.half), of = who(g.half), L = [], me = g.userBats();
    if (!b.bounced && g.holder < 0 && !g.thr && !g.homer && g.land && b.z > 1) { var lp = wp(g.land[0], g.land[1]); cx.strokeStyle = '#ffd23e'; cx.lineWidth = 3; var rr = 12 + 5 * Math.sin(T * 9); cx.beginPath(); cx.ellipse(lp[0], lp[1], rr, rr * 0.75, 0, 0, 7); cx.stroke(); }
    if (g.ctl >= 0) { var f = g.fs[g.ctl], p = wp(f.x, f.y); cx.fillStyle = 'rgba(255,210,62,.85)'; cx.beginPath(); cx.ellipse(p[0], p[1], 24, 10, 0, 0, 7); cx.fill(); }
    g.fs.forEach(function (f, i) { L.push([f.y, function () { var face = f.face === undefined ? (i === 1 ? 0 : Math.PI) : f.moving || f.act === 'throw' ? f.face : Math.atan2(b.x - f.x, b.y - f.y); if (g.holder === i && !f.moving) face = f.face || Math.PI; var fr = f.act === 'throw' ? (f.at < 0.1 ? 7 : 8) : f.act === 'catch' && f.at < 0.25 ? 9 : f.moving ? Math.floor(f.run * 1.9) % 6 : 6; man(df, f.x, f.y, face, fr); }]); });
    g.rs.forEach(function (r) { if (r.done && !g.homer) return; if (r.done) return; var q = FB.basePos(r.pos), n = FB.basePos(Math.min(4, r.pos + 0.02)), a = FB.basePos(Math.max(0, r.pos - 0.02)), face = Math.atan2(n[0] - a[0], n[1] - a[1]); if (r.dirv < 0) face += Math.PI;
      if (r.out) { if (r.outT > 0.75) return; L.push([q[1], function () { cx.globalAlpha = clamp(1.2 - r.outT * 1.5, 0, 1); man(of, q[0], q[1], Math.PI, 6); cx.globalAlpha = 1; }]); return; }
      L.push([q[1] - 0.01, function () { man(of, q[0], q[1], r.mv ? face : Math.PI, r.mv ? Math.floor(r.pos * 34) % 6 : 6); }]); });
    L.sort(function (a, c) { return c[0] - a[0]; }).forEach(function (l) { l[1](); });
    if (!(b.over && Math.hypot(b.x, b.y) > 84)) { var s = wp(b.x, b.y), q = wp(b.x, b.y, b.z); shadow(s[0], s[1], 6, 4, 0.45); ballAt(q[0], q[1], 5 + clamp(b.z * 0.28, 0, 5)); }
    // ちいさい 地図
    cx.save(); cx.translate(W - 50, 88); cx.fillStyle = 'rgba(16,24,48,.82)'; cx.fillRect(-42, -42, 84, 84); cx.strokeStyle = '#fff3d6'; cx.lineWidth = 2; cx.strokeRect(-42, -42, 84, 84); var m = function (x, y) { return [x * 1.95, 26 - y * 1.95]; }; cx.beginPath(); FB.BASES.forEach(function (p, i) { var z = m(p[0], p[1]); i ? cx.lineTo(z[0], z[1]) : cx.moveTo(z[0], z[1]); }); cx.closePath(); cx.strokeStyle = '#c98a4b'; cx.lineWidth = 3; cx.stroke(); FB.BASES.forEach(function (p) { var z = m(p[0], p[1]); cx.fillStyle = '#fff'; cx.fillRect(z[0] - 3, z[1] - 3, 6, 6); });
    g.rs.forEach(function (r) { if (r.out || r.done) return; var p = FB.basePos(r.pos), z = m(p[0], p[1]); cx.fillStyle = me ? '#ffd23e' : '#ff7a5c'; cx.beginPath(); cx.arc(z[0], z[1], 5, 0, 7); cx.fill(); }); cx.restore();
  }
  /* ---------- 上の ひょうじ ---------- */
  function txt(s, x, y, size, col, al, ol) { cx.font = size + 'px Dot'; cx.textAlign = al || 'left'; if (ol) { cx.lineJoin = 'round'; cx.lineWidth = ol; cx.strokeStyle = '#1b1426'; cx.strokeText(s, x, y); } cx.fillStyle = col; cx.fillText(s, x, y); }
  function hud(g) {
    cx.fillStyle = '#101830'; cx.fillRect(0, 0, W, 40); cx.fillStyle = '#fff3d6'; cx.fillRect(0, 38, W, 2);
    var t = [who(0), who(1)]; t.forEach(function (c, i) { var x = 8 + i * 84; if (g.half === i) { cx.fillStyle = '#2f4684'; cx.fillRect(x - 4, 4, 80, 30); } txt(SHORT[c], x, 27, 18, c === 'fute' ? '#ffb347' : '#b9a6ff'); txt(String(g.score[i]), x + 68, 28, 22, '#fff', 'right'); });
    txt(g.inning + 'かい' + (g.half ? 'うら' : 'おもて'), 182, 26, 15, '#fff3d6');
    [['B', g.balls, 3, '#6fdc7a'], ['S', g.strikes, 2, '#ffd23e'], ['O', g.outs, 2, '#ff6a50']].forEach(function (r, k) { var x = 274 + [0, 62, 109][k]; txt(r[0], x, 26, 15, '#fff3d6'); for (var i = 0; i < r[2]; i++) { cx.beginPath(); cx.arc(x + 17 + i * 14, 20, 5, 0, 7); cx.fillStyle = i < r[1] ? r[3] : '#3b4874'; cx.fill(); } });
    cx.save(); cx.translate(455, 22); [[11, 0], [0, -11], [-11, 0]].forEach(function (p, i) { cx.save(); cx.translate(p[0], p[1]); cx.rotate(Math.PI / 4); cx.fillStyle = g.on[i] ? '#ffd23e' : '#3b4874'; cx.fillRect(-5, -5, 10, 10); cx.restore(); }); cx.restore();
  }
  var msg = null, party = [], tip = null;
  function say(s, col, big) { msg = { s: s, t: 0, col: col || '#fff', big: big }; }
  function drawMsg(dt) {
    if (msg) { msg.t += dt; var a = clamp(msg.t / 0.1, 0, 1), s = (msg.big ? 50 : 38) * (1.35 - 0.35 * a), y = msg.big ? 250 : 262; cx.font = s + 'px Dot'; var w = cx.measureText(msg.s).width; if (w > W - 26) s *= (W - 26) / w; txt(msg.s, 240, y, s, msg.col, 'center', 9); if (msg.t > (msg.big ? 2.0 : 1.25)) msg = null; }
    party = party.filter(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; cx.fillStyle = p.c; cx.fillRect(p.x, p.y, 7, 7); return p.y < H + 10; });
  }
  function emo(g, c, happy, x, y, s, T) { var i = happy ? 3 + [0, 1, 2, 1][Math.floor(T * 5) % 4] : 6 + Math.floor(T * 1.5) % 2; cell(c + '_emo', i, 8, 256, 256, x - s / 2, y - s + (happy ? -Math.abs(Math.sin(T * 7)) * 16 : 0), s, s); }

  /* ---------- しあいの すすみ ---------- */
  var game = null, paused = false, T = 0, last = 0, acc = 0, homT = 0, cap = '', hitT = 0;
  function events(g) {
    g.events.forEach(function (e) {
      var mine = g.userBats(); sfx(e.n, e.d); if (e.n === 'hit') hitT = 0.34;
      if (e.n === 'strike') say(e.d, '#ffd23e'); else if (e.n === 'ball') say('ボール', '#8ef09a'); else if (e.n === 'foul') say('ファウル', '#fff'); else if (e.n === 'out') say(e.d, mine ? '#ff9a86' : '#ffd23e'); else if (e.n === 'call') { say(e.d, '#fff3a8', /ゲーム|サヨナラ|チェンジ/.test(e.d)); }
      else if (e.n === 'homer') { say(e.d >= 4 ? 'まんるい ホームラン！！' : 'ホームラン！！', '#ffd23e', true); homT = 3; if (mine) { rec.hr++; saveRec(); } for (var i = 0; i < 70; i++) party.push({ x: 240 + (Math.random() - 0.5) * 300, y: 180, vx: (Math.random() - 0.5) * 420, vy: -Math.random() * 380 - 40, c: CROWD[i % 6] }); }
      else if (e.n === 'run' && !g.homer) say('１てん！', '#ffd23e'); else if (e.n === 'cmd') say(e.d > 0 ? 'すすめ！' : 'もどれ！', '#aee3ff'); else if (e.n === 'throw') { if (g.pit.kind === 'magic') say(g.pit.team === 0 ? 'ゆらゆら まきゅう！' : 'きえる まきゅう！', '#d9b3ff'); } else if (e.n === 'over') finish(g);
    }); g.events.length = 0;
  }
  function saveRec() { try { localStorage.setItem('fbb_rec', JSON.stringify(rec)); } catch (e) { } }
  function caps(g) {
    var a, b, c = ''; if (g.state === 'field') { if (g.userBats()) { a = 'もどれ'; b = 'すすめ'; } else { a = 'なげる'; b = ''; } } else if (g.userBats()) { a = 'ふる'; b = 'バント'; } else { a = 'なげる'; b = 'フォーク'; c = g.magic[0] > 0 ? 'まきゅう' + g.magic[0] : ''; }
    var s = a + '|' + b + '|' + c; if (s === cap) return; cap = s; $('cA').textContent = a; $('cB').textContent = b; $('cC').textContent = c; $('bB').classList.toggle('dim', !b); $('wC').style.visibility = c ? 'visible' : 'hidden';
  }
  var TIPS = { bat: ['じゅうじで あかい しんを ボールに あわせる', 'Ａは はやめに おして OK！ ボールが きたら ふるよ'], pit: ['ねらって Ａ（した＋Ａ はやい・うえ＋Ａ おそい）', 'なげた あとも じゅうじで まがる！'], def: ['Ａで なげる（おまかせなら じどう）', 'みぎ１るい・うえ２るい・ひだり３るい・したホーム'], run: ['Ｂで ランナー すすめ！ Ａで もどれ！', ''] }, seen = {};
  function guide(g) { var k = g.state === 'field' ? (g.userBats() ? 'run' : 'def') : g.userBats() ? 'bat' : 'pit'; if (tip && tip.k === k) return; tip = { k: k }; seen[k] = (seen[k] || 0) + 1; $('tip').innerHTML = TIPS[k][0] + '<br>' + TIPS[k][1]; }
  function frame(ts) {
    requestAnimationFrame(frame); var dt = Math.min(0.1, (ts - last) / 1000 || 0); last = ts; T += dt; if (!game) return;
    if (hitT > 0 && !paused) { hitT -= dt; edge = { a: false, b: false, c: false }; drag.dx = drag.dz = 0; } else if (!paused) { acc += dt; var first = true, n = 0; while (acc >= FB.DT && n < 6) { var pv = game.state; game.step(input(first)); if (pv !== 'field' && game.state === 'field') { cam.x = 0; cam.y = 23; } first = false; acc -= FB.DT; n++; events(game); if (!game) return; if (hitT > 0) { acc = 0; break; } } if (n >= 6) acc = 0; }
    cx.setTransform(DPR, 0, 0, DPR, 0, 0); var g = game;
    if (g.ball && g.rs && hitT <= 0) drawField(g, T); else drawPitch(g, T);
    if (g.homer && g.ball) { homT -= dt; emo(g, who(g.half), true, 120, H - 8, 200, T); emo(g, who(1 - g.half), false, 372, H - 8, 170, T); }
    hud(g); drawMsg(paused ? 0 : dt); if (!paused) { caps(g); guide(g); }
  }
  function fit() { var r = $('stage').getBoundingClientRect(), s = Math.min(r.width / W, r.height / H); cv.style.width = Math.floor(W * s) + 'px'; cv.style.height = Math.floor(H * s) + 'px'; DPR = Math.min(2.5, Math.max(1, s * (devicePixelRatio || 1))); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); }
  addEventListener('resize', fit); addEventListener('orientationchange', function () { setTimeout(fit, 250); });
  function show(id) { ['title', 'howto', 'pause', 'result'].forEach(function (k) { $(k).classList.toggle('show', k === id); }); document.body.classList.toggle('playing', !!game); }
  function pause(v) { if (!game || game.over) return; paused = v; clearInput(); show(v ? 'pause' : ''); }
  function start() { audio(); sfx('btn'); loaded.then(function () { if (!bgP) buildBG(); game = new FB.Game(opt); game.cpuWait = 2.4; window.__g = game; paused = false; msg = null; tip = null; cap = ''; party = []; clearInput(); show(''); fit(); bgm('play'); say('プレイボール！', '#fff3a8', true); acc = 0; }); }
  function table(g) { var n = Math.max(g.max, g.line[0].length), h = '<tr><th></th>'; for (var i = 1; i <= n; i++) h += '<th>' + i + '</th>'; h += '<th>計</th><th>安</th></tr>'; [0, 1].forEach(function (t) { h += '<tr><th>' + SHORT[who(t)] + '</th>'; for (var i = 0; i < n; i++) h += '<td>' + (g.line[t][i] === undefined ? (t === 1 && i === g.line[0].length - 1 ? '×' : '') : g.line[t][i]) + '</td>'; h += '<td class="sum">' + g.score[t] + '</td><td>' + g.hits[t] + '</td></tr>'; }); return h; }
  function finish(g) {
    var w = g.score[0] > g.score[1], d = g.score[0] === g.score[1]; if (w) rec.w++; else if (d) rec.d++; else rec.l++; saveRec(); bgm(null); sfx(w ? 'win' : d ? 'change' : 'lose');
    $('rTitle').textContent = w ? 'かった！！' : d ? 'ひきわけ！' : 'まけちゃった…'; $('rTitle').className = w ? 'win' : ''; $('rTable').innerHTML = table(g); $('rRec').textContent = 'これまで ' + rec.w + 'しょう ' + rec.l + 'はい ' + rec.d + 'わけ　ホームラン ' + rec.hr + 'ほん';
    var c = $('rCv'), x = c.getContext('2d'), t0 = T; clearInput(); (function an() { if (!$('result').classList.contains('show') && T - t0 > 1) return; x.clearRect(0, 0, 520, 240); var t = T; [[0, w || d, 150], [1, !w, 370]].forEach(function (k) { var im = IM[who(k[0]) + '_emo'], i = k[1] ? 3 + [0, 1, 2, 1][Math.floor(t * 5) % 4] : 6 + Math.floor(t * 1.5) % 2; if (im) x.drawImage(im, i * 256, 0, 256, 256, k[2] - 120, k[1] ? -Math.abs(Math.sin(t * 6)) * 14 : 0, 240, 240); }); requestAnimationFrame(an); })();
    setTimeout(function () { show('result'); }, 500);
  }
  /* ---------- メニュー ---------- */
  function sync() { document.querySelectorAll('[data-o]').forEach(function (b) { b.classList.toggle('sel', String(opt[b.dataset.o]) === b.dataset.v); b.setAttribute('aria-pressed', String(opt[b.dataset.o]) === b.dataset.v); }); ['tSnd', 'pSnd'].forEach(function (i) { $(i).textContent = opt.sound ? 'おと あり' : 'おと なし'; }); $('tRec').textContent = rec.w + rec.l + rec.d ? rec.w + 'しょう ' + rec.l + 'はい ' + rec.d + 'わけ　ホームラン ' + rec.hr + 'ほん' : ''; }
  document.querySelectorAll('[data-o]').forEach(function (b) { b.addEventListener('click', function () { var v = b.dataset.v; opt[b.dataset.o] = v === 'true' ? true : v === 'false' ? false : isNaN(+v) ? v : +v; saveOpt(); sync(); audio(); sfx('btn'); if (!bgmOn) bgm('title'); }); });
  function snd() { opt.sound = !opt.sound; saveOpt(); sync(); audio(); if (opt.sound) sfx('btn'); }
  $('tSnd').onclick = snd; $('pSnd').onclick = snd; $('go').onclick = start; $('rAgain').onclick = start; $('how').onclick = function () { audio(); sfx('btn'); show('howto'); }; $('hBack').onclick = function () { show(paused ? 'pause' : 'title'); }; $('pHow').onclick = function () { show('howto'); };
  $('pBack').onclick = function () { pause(false); }; $('bP').addEventListener('pointerdown', function (e) { e.preventDefault(); audio(); pause(true); });
  function home() { game = null; window.__g = null; paused = false; bgm('title'); sync(); show('title'); } $('pHome').onclick = home; $('rHome').onclick = home;
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (game && !game.over) pause(true); } else if (AC) AC.resume(); });
  addEventListener('pointerdown', function () { if (AC) { if (AC.state !== 'running') AC.resume(); } }, true); addEventListener('pointerup', function () { audio(); if (!game && !bgmOn) bgm('title'); }, true);
  $('ver').textContent = FB.VERSION; sync(); show('title'); fit(); requestAnimationFrame(frame);
  loaded.then(function () { $('go').textContent = 'プレイボール！'; $('go').disabled = false; });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
