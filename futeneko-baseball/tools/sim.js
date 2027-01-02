require('../game.js');
var FB = globalThis.FB;
// 子どもの うでまえを まねた自動プレイで、バランスと こわれないことを見る
function play(level, skill, n, innings, auto) {
  var st = { w: 0, l: 0, d: 0, my: 0, op: 0, hits: [0, 0], hr: [0, 0], k: [0, 0], bb: [0, 0], so: 0, time: 0, stuck: 0, err: 0, dp: 0, maxPlay: 0 };
  for (var m = 0; m < n; m++) {
    var g = new FB.Game({ level: level, innings: innings || 3, me: m % 2 ? 'kuro' : 'fute', auto: auto !== false, lefty: m % 3 === 0 }), t = 0, err = [0, 0], kind = 0, press = 0, prev = '', lag = [], steer = 0, runs = [0, 0];
    while (!g.over && t < 60 * 60 * 40) {
      var inp = { x: 0, y: 0, a: 0, b: 0, c: 0, aP: 0, bP: 0, cP: 0, dx: 0, dz: 0 };
      if (g.state !== prev) { if (g.state === 'fly') { err = [(Math.random() + Math.random() - 1) * skill, (Math.random() + Math.random() - 1) * skill]; steer = (Math.random() - 0.5) * 2.4; press = Math.random(); lag = []; } prev = g.state; }
      if (g.userBats()) {
        if (g.state === 'fly') {
          var e = g.pitchPos(g.pit, Math.min(1, Math.max(g.pit.p, 0.05))); lag.push([g.pit.tx, g.pit.kind === 'fork' && g.pit.p < 0.75 ? g.pit.tz : g.pitchPos(g.pit, 1)[1]]); var s = lag[Math.max(0, lag.length - 15)];
          var ex = s[0] + err[0] - g.sx, ez = s[1] + err[1] - g.sz; inp.x = FB.clamp(ex * 8, -1, 1); inp.y = FB.clamp(-ez * 8, -1, 1);
          if (g.pit.p > 0.55 && !g.armed) { var out = Math.max(Math.abs(s[0]) - FB.ZX, FB.ZLO - s[1], s[1] - FB.ZHI); if (out < 0.06 + press * 0.2) inp.aP = 1; }
        }
      } else {
        if (g.state === 'ready' && g.t > 0.5) { kind = Math.random(); inp.y = kind < 0.3 ? 1 : kind < 0.45 ? -1 : 0; if (kind > 0.85) inp.bP = 1; else inp.aP = 1; g.px = (Math.random() - 0.5) * 0.9; }
        if (g.state === 'fly') inp.x = Math.abs(g.pit.tx + steer * 0.1) < 0.5 ? FB.clamp(steer, -1, 1) : 0;
        if (g.state === 'field' && !auto && auto !== undefined) { if (g.holder >= 0 && g.hold > 0.5) inp.aP = 1; else if (g.holder < 0 && !g.thr) { var f = g.fs[g.ch]; var dx = (g.ball.z > 2 ? g.land[0] : g.ball.x) - f.x, dy = (g.ball.z > 2 ? g.land[1] : g.ball.y) - f.y, d = Math.hypot(dx, dy) || 1; inp.x = dx / d; inp.y = -dy / d; } }
      }
      g.step(inp); t++;
      if (g.state === 'field') st.maxPlay = Math.max(st.maxPlay, g.t);
      if (g.outs > 3) { st.err++; }
      g.events.forEach(function (v) { if (v.n === 'out' && /さんしん/.test(v.d)) st.k[g.half]++; if (v.n === 'call' && v.d === 'フォアボール') st.bb[g.half]++; if (v.n === 'call' && /ダブル/.test(v.d)) st.dp++; });
      g.events.length = 0;
      if (!(isFinite(g.sx) && isFinite(g.score[0]))) throw new Error('NaN');
    }
    if (!g.over) st.stuck++;
    var sum = [0, 1].map(function (i) { return g.line[i].reduce(function (a, b) { return a + b; }, 0); }); if (sum[0] !== g.score[0] || sum[1] !== g.score[1]) st.err++;
    st.my += g.score[0]; st.op += g.score[1]; for (var i = 0; i < 2; i++) { st.hits[i] += g.hits[i]; st.hr[i] += g.hr[i]; } st.time += t / 3600;
    if (g.score[0] > g.score[1]) st.w++; else if (g.score[0] < g.score[1]) st.l++; else st.d++;
  }
  var q = function (v) { return Math.round(v / n * 10) / 10; };
  console.log(level, 'skill', skill, auto === false ? 'じぶん' : 'おまかせ', 'W/L/D', st.w, st.l, st.d, '得点', q(st.my), '-', q(st.op), '安打', st.hits.map(q), 'HR', st.hr.map(q), 'K', st.k.map(q), 'BB', st.bb.map(q), 'DP', q(st.dp), '分', q(st.time), '最長プレー', st.maxPlay.toFixed(1), 'stuck', st.stuck, 'err', st.err);
}
var n = +process.argv[2] || 60;
[['easy', 0.45], ['easy', 0.25], ['normal', 0.45], ['normal', 0.25], ['hard', 0.3], ['hard', 0.15]].forEach(function (a) { play(a[0], a[1], n); });
play('normal', 0.25, n, 9); play('normal', 0.25, n, 3, false);
