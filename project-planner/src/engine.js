/* 工程プランナー 計算エンジン（画面に依存しない）
   時刻 t は 2000-01-01 00:00 からの分。期間・作業量も分（稼働時間）で持つ。 */
var PE = (function () {
  'use strict';
  const DAY = 1440, EPOCH = Date.UTC(2000, 0, 1), NDAYS = 25567; // 2000〜2069年
  const pad = n => String(n).padStart(2, '0');

  /* ---------- 日付 ---------- */
  const ymd = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - EPOCH) / 864e5);
  const dayParts = d => { const x = new Date(EPOCH + d * 864e5); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), w: x.getUTCDay() }; };
  const dayISO = d => { const p = dayParts(d); return p.y + '-' + pad(p.m) + '-' + pad(p.d); };
  const parseDay = s => {
    if (s == null) return null;
    const m = String(s).trim().match(/^(\d{2,4})[-\/.年](\d{1,2})[-\/.月](\d{1,2})/);
    if (!m) return null;
    let y = +m[1]; if (y < 100) y += 2000;
    const d = ymd(y, +m[2], +m[3]), p = dayParts(d);
    return p.m === +m[2] && p.d === +m[3] && d >= 0 && d < NDAYS ? d : null;
  };
  const dayOf = t => Math.floor(t / DAY);
  const iso = t => { const d = dayOf(t), m = Math.round(t - d * DAY); return dayISO(d) + 'T' + pad(Math.floor(m / 60)) + ':' + pad(m % 60) + ':00'; };
  const fromISO = s => {
    const d = parseDay(s); if (d == null) return null;
    const m = String(s).match(/[T ](\d{1,2}):(\d{2})/);
    return d * DAY + (m ? +m[1] * 60 + +m[2] : 0);
  };

  /* ---------- 日本の祝日（2022年以降の法律にもとづく。2020・2021年の特例も反映） ---------- */
  const holCache = {};
  function holidays(y) {
    if (holCache[y]) return holCache[y];
    const h = {}, add = (m, d, n) => { h[ymd(y, m, d)] = n; };
    const mon = (m, k) => { const w = dayParts(ymd(y, m, 1)).w; return 1 + ((8 - w) % 7) + (k - 1) * 7; };
    add(1, 1, '元日'); add(1, mon(1, 2), '成人の日'); add(2, 11, '建国記念の日');
    if (y >= 2020) add(2, 23, '天皇誕生日');
    add(3, Math.floor(20.8431 + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4)), '春分の日');
    add(4, 29, '昭和の日'); add(5, 3, '憲法記念日'); add(5, 4, 'みどりの日'); add(5, 5, 'こどもの日');
    if (y === 2020) { add(7, 23, '海の日'); add(7, 24, 'スポーツの日'); add(8, 10, '山の日'); }
    else if (y === 2021) { add(7, 22, '海の日'); add(7, 23, 'スポーツの日'); add(8, 8, '山の日'); }
    else { add(7, mon(7, 3), '海の日'); add(8, 11, '山の日'); add(10, mon(10, 2), 'スポーツの日'); }
    add(9, mon(9, 3), '敬老の日');
    add(9, Math.floor(23.2488 + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4)), '秋分の日');
    add(11, 3, '文化の日'); add(11, 23, '勤労感謝の日');
    const base = Object.keys(h).map(Number).sort((a, b) => a - b);
    for (const d of base) if (h[d + 2] && !h[d + 1] && dayParts(d + 1).w !== 0) h[d + 1] = '国民の休日';
    for (const d of base) if (dayParts(d).w === 0) { let e = d + 1; while (h[e]) e++; h[e] = '振替休日'; }
    return holCache[y] = h;
  }

  /* ---------- カレンダー ----------
     {id,name,week:[日..土 0/1],shifts:[[開始分,終了分]..],ws:{曜日:時間帯},jp:祝日を休む,ny:年末年始を休む,ex:[{f,t,name,on,sh}]} */
  const calCache = new Map(), keep = (key, k) => { if (calCache.size > 400) calCache.clear(); calCache.set(key, k); k.key = key; return k; };
  /* 日ごとの時間帯の配列（休みは null）から、稼働時間の計算器を作る */
  function kernel(days, std) {
    const len = new Map([[null, 0]]), cum = new Int32Array(NDAYS + 1), L = sh => { let v = len.get(sh); if (v == null) len.set(sh, v = sh.reduce((a, s) => a + s[1] - s[0], 0)); return v; };
    for (let d = 0; d < NDAYS; d++) cum[d + 1] = cum[d] + L(days[d]);
    const total = cum[NDAYS], part = (sh, m) => { let a = 0; for (const s of sh) { if (m <= s[0]) break; a += Math.min(m, s[1]) - s[0]; } return a; };
    const find = w => { let lo = 0, hi = NDAYS - 1; while (lo < hi) { const x = (lo + hi) >> 1; if (cum[x + 1] < w) lo = x + 1; else hi = x; } return lo; }; // cum[d+1]>=w となる最初の日
    const worked = t => { const d = dayOf(t); if (d < 0) return 0; if (d >= NDAYS) return total; return cum[d] + (days[d] ? part(days[d], t - d * DAY) : 0); };
    const atEnd = w => { if (w <= 0) return 0; if (w > total) w = total; const d = find(w); let r = w - cum[d]; for (const s of days[d]) { const l = s[1] - s[0]; if (r <= l + 1e-9) return d * DAY + s[0] + r; r -= l; } return d * DAY + days[d][days[d].length - 1][1]; };
    const atStart = w => { if (w < 0) w = 0; if (w >= total) return atEnd(total); const d = find(w + 1e-6); let r = w - cum[d]; for (const s of days[d]) { const l = s[1] - s[0]; if (r < l - 1e-9) return d * DAY + s[0] + r; r -= l; } return d * DAY + days[d][0][0]; };
    return {
      days, worked, total, per: std.reduce((a, s) => a + s[1] - s[0], 0), open: std[0][0], close: std[std.length - 1][1],
      add: (t, m) => m === 0 ? t : m > 0 ? atEnd(worked(t) + m) : atStart(worked(t) + m), sub: (t, m) => m === 0 ? t : atStart(worked(t) - m),
      next: t => atStart(worked(t)), prev: t => atEnd(worked(t)), between: (a, b) => worked(b) - worked(a), isOn: d => d >= 0 && d < NDAYS && !!days[d],
      /* [a,b] の中の稼働区間を順に渡す */
      spans(a, b, f) { for (let d = Math.max(0, dayOf(a)), e = Math.min(NDAYS - 1, dayOf(b)); d <= e; d++) if (days[d]) for (const s of days[d]) { const x = Math.max(a, d * DAY + s[0]), y = Math.min(b, d * DAY + s[1]); if (y > x) f(d, x, y); } }
    };
  }
  function makeCal(c, vac) {
    const key = JSON.stringify([c.week, c.shifts, c.ws || 0, !!c.jp, !!c.ny, c.ex || [], vac || []]), hit = calCache.get(key); if (hit) return hit;
    const days = new Array(NDAYS), wk = [0, 1, 2, 3, 4, 5, 6].map(w => c.week[w] ? (c.ws && c.ws[w]) || c.shifts : null);
    for (let d = 0; d < NDAYS; d++) days[d] = wk[(d + 6) % 7]; // 2000-01-01 は土曜
    if (c.jp) for (let y = 2000; y < 2070; y++) for (const d in holidays(y)) if (+d >= 0 && +d < NDAYS) days[d] = null;
    if (c.ny) for (let y = 2000; y < 2070; y++) for (const x of [[1, 1], [1, 2], [1, 3], [12, 29], [12, 30], [12, 31]]) { const d = ymd(y, x[0], x[1]); if (d < NDAYS) days[d] = null; }
    const put = (e, v) => { for (let d = Math.max(0, e.f); d <= Math.min(NDAYS - 1, e.t); d++) days[d] = v; };
    for (const e of c.ex || []) put(e, e.on ? e.sh || c.shifts : null);
    for (const e of vac || []) put(e, null);
    return keep(key, kernel(days, c.shifts));
  }
  /* 2つのカレンダーが両方とも稼働している時間だけのカレンダー */
  function both(a, b) {
    if (a === b) return a; const key = a.key + '&' + b.key, hit = calCache.get(key); if (hit) return hit; const memo = new Map(), days = new Array(NDAYS);
    for (let d = 0; d < NDAYS; d++) { const x = a.days[d], y = b.days[d]; if (!x || !y) { days[d] = null; continue; } if (x === y) { days[d] = x; continue; } let m = memo.get(x); if (!m) memo.set(x, m = new Map()); let v = m.get(y); if (v === undefined) { const o = []; for (const p of x) for (const q of y) { const f = Math.max(p[0], q[0]), t = Math.min(p[1], q[1]); if (t > f) o.push([f, t]); } m.set(y, v = o.length ? o : null); } days[d] = v; }
    return keep(key, kernel(days, [[a.open, a.open + a.per]]));
  }
  const STD = { id: 'std', name: '標準（土日祝休み）', week: [0, 1, 1, 1, 1, 1, 0], shifts: [[480, 720], [780, 1020]], jp: true, ny: true, ex: [] };
  const SAT = { id: 'sat', name: '土曜も稼働（日祝休み）', week: [0, 1, 1, 1, 1, 1, 1], shifts: [[480, 720], [780, 1020]], jp: true, ny: true, ex: [] };
  const H24 = { id: '24h', name: '24時間・無休', week: [1, 1, 1, 1, 1, 1, 1], shifts: [[0, 1440]], jp: false, ny: false, ex: [] };

  /* ---------- データの形 ---------- */
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  function newProject(name, startDay) {
    return {
      v: 3, id: uid(), name: name || '新しいプロジェクト', manager: '', start: startDay, finish: null, from: 'start', status: null,
      cal: 'std', cals: JSON.parse(JSON.stringify([STD, SAT, H24])), tasks: [], res: [], fields: [], blDates: {}, bl: 0, critSlack: 0, nextId: 1, yen: '¥'
    };
  }
  function newTask(p, o) {
    return Object.assign({ id: p.nextId++, name: '', lv: 0, dur: 480, preds: [], asg: [], pct: 0, prio: 500, con: 'ASAP', cd: null, type: 'units', eff: false }, o || {});
  }
  const newRes = o => Object.assign({ id: uid(), name: '', kind: 'work', max: 1, rate: 0, ot: null, rates: [], use: 0, cal: null, vac: [], group: '', unit: '' }, o || {});

  /* ---------- 期間・先行タスクの読み書き ---------- */
  /* 数字を読む。文字がまじるなど、全体を数字と読めなければ NaN。suf=付いていてよい単位 */
  function numS(v, suf) { const m = new RegExp('^([-+]?(?:\\d+\\.?\\d*|\\.\\d+))(億|万|千)?(?:' + (suf || '円') + ')?$', 'i').exec((q => { q = z2h(v).trim().replace(/^[¥\\]\s*/, '').replace(/，/g, ','); if (/\d\s+\d/.test(q) || (/,/.test(q) && !/^[-+]?\d{1,3}(,\d{3})+(?![\d,])/.test(q))) return '×'; return q.replace(/[,\s]/g, ''); })()); return m ? parseFloat(m[1]) * ({ 億: 1e8, 万: 1e4, 千: 1e3 }[m[2]] || 1) : NaN; }
  const z2h = s => String(s).replace(/[０-９Ａ-Ｚａ-ｚ＋－％．，：]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/　/g, ' ').replace(/−/g, '-').replace(/ー(?=\s*\d)/g, (m, i, a) => i && /[ァ-ヶー]/.test(a[i - 1]) ? m : '-');
  const num = n => String(Math.round(n * 100) / 100);
  function parseDur(s, per) {
    s = z2h(s).trim().toLowerCase().replace(/\?$/, '');
    const m = s.match(/^([+-]?\d+(?:\.\d+)?)\s*(経過)?\s*(emo|ed|eh|ew|mo|months?|min|m|h|hours?|hrs?|d|days?|w|weeks?|wks?|日|時間|分|週間?|[かヶケカ]月)?$/);
    if (!m) return null;
    let u = m[3] || 'd', el = !!m[2]; if (u[0] === 'e') { el = true; u = u.slice(1); }
    const n = +m[1], D = el ? DAY : per;
    const k = /^(mo|month|.月)/.test(u) ? (el ? 30 : 20) * D : /^(w|週)/.test(u) ? (el ? 7 : 5) * D : /^(h|時)/.test(u) ? 60 : /^(m|分)/.test(u) ? 1 : D;
    return { m: Math.round(n * k), el };
  }
  function fmtDur(m, per, el) {
    if (m == null) return ''; const a = Math.abs(m);
    if (el) return a % DAY === 0 || a > DAY ? num(m / DAY) + '経過日' : num(m / 60) + '経過時間';
    return a > 0 && a < per / 4 ? num(m / 60) + '時間' : num(m / per) + '日';
  }
  /* "3", "3FS+2日", "4SS-1d" を行番号で解釈 */
  function parsePreds(s, idByRow, per) {
    s = z2h(s).trim(); if (!s) return { ok: true, list: [] };
    const list = [], seen = {};
    for (const x of s.split(/[,;、]/)) {
      const q = x.trim(); if (!q) continue;
      const m = q.match(/^(\d+)\s*(FS|SS|FF|SF)?\s*(?:([+-])\s*(.+))?$/i); if (!m) return { ok: false, err: '「' + q + '」を読み取れません（例：3FS+2日）' };
      const id = idByRow(+m[1]); if (id == null) return { ok: false, err: m[1] + '行目のタスクがありません' };
      let lag = 0, el = false;
      if (m[4]) { const d = parseDur(m[4], per); if (!d) return { ok: false, err: '「' + m[4] + '」を期間として読み取れません' }; lag = d.m * (m[3] === '-' ? -1 : 1); el = d.el; }
      if (seen[id]) continue; seen[id] = 1;
      const l = { id, t: (m[2] || 'FS').toUpperCase(), lag }; if (el) l.el = true; list.push(l);
    }
    return { ok: true, list };
  }
  const fmtPreds = (t, rowOf, per) => t.preds.map(l => {
    const r = rowOf(l.id); if (!r) return null;
    return r + (l.t !== 'FS' || l.lag ? l.t : '') + (l.lag ? (l.lag > 0 ? '+' : '-') + fmtDur(Math.abs(l.lag), per, l.el) : '');
  }).filter(Boolean).join(',');

  /* ---------- 階層 ---------- */
  function tree(p) {
    const ts = p.tasks, par = [], kids = ts.map(() => []), st = [], wbs = [], cnt = [];
    for (let i = 0; i < ts.length; i++) {
      const max = i ? ts[i - 1].lv + 1 : 0; if (ts[i].lv > max) ts[i].lv = max; if (ts[i].lv < 0) ts[i].lv = 0;
      const lv = ts[i].lv; st.length = lv; cnt.length = Math.min(cnt.length, lv + 1); while (cnt.length <= lv) cnt.push(0); cnt[lv]++;
      par[i] = lv ? st[lv - 1] : -1; if (lv) kids[par[i]].push(i); st[lv] = i; wbs[i] = cnt.slice(0, lv + 1).join('.');
    }
    return { par, kids, wbs };
  }

  /* ---------- 日程計算 ---------- */
  function schedule(p) {
    const ts = p.tasks, n = ts.length, tr = tree(p), { par, kids, wbs } = tr;
    const idx = new Map(ts.map((t, i) => [t.id, i])), calBy = new Map(p.cals.map(c => [c.id, c])), resBy = new Map(p.res.map(r => [r.id, r]));
    const baseDef = calBy.get(p.cal) || p.cals[0] || STD, pc = makeCal(baseDef), h24 = makeCal(H24), per = pc.per;
    const R = ts.map((t, i) => ({ sum: kids[i].length > 0, wbs: wbs[i], par: par[i], warn: [] }));
    const resCal = r => makeCal(calBy.get(r.cal) || baseDef, r.vac);
    const noTime = new Set(), calOf = (t, r) => { // 担当 r がタスク t を行える時間
      if (t.el) return h24; const tc = t.cal && calBy.get(t.cal) ? makeCal(calBy.get(t.cal)) : null; if (tc && (t.ign || !r)) return tc; if (!r) return pc;
      const c = tc ? both(tc, resCal(r)) : resCal(r); if (c.total > 0) return c; noTime.add(t.id); return tc || pc;
    };
    const wa = t => t.asg.filter(a => { const r = resBy.get(a.r); return r && r.kind === 'work'; }), late = (t, a) => a.e == null && a.o > 0 && t.dur - a.o >= 1;
    const rno = new Map(p.res.map((r, i) => [r.id, i])), calsOf = t => { const s = new Set(); if (!t.el && !(t.cal && t.ign)) { let l = wa(t).filter(a => !(a.o > 0) && a.e == null); if (!l.length) l = wa(t).filter(a => !(a.o > 0)); for (const a of l.slice().sort((x, y) => rno.get(x.r) - rno.get(y.r))) s.add(calOf(t, resBy.get(a.r))); } return s.size ? [...s] : [calOf(t, null)]; };
    const mx = (cs, f) => { let v = -Infinity; for (const c of cs) v = Math.max(v, f(c)); return v; };
    const mn = (cs, f) => { let v = Infinity; for (const c of cs) v = Math.min(v, f(c)); return v; };
    const leaves = i => { const o = [], s = [i]; while (s.length) { const x = s.pop(); if (kids[x].length) for (const k of kids[x]) s.push(k); else o.push(x); } return o; };
    const off = i => { for (let x = i; x >= 0; x = par[x]) if (ts[x].off) return true; return false; };
    const lagc = l => l.el ? h24 : pc;
    const XS = new Map(), sp_ = i => XS.get(i) || ts[i].splits || [], spanOf = i => ts[i].dur + sp_(i).reduce((a, s) => a + (s[0] > 0 && s[0] < ts[i].dur ? s[1] : 0), 0); // XS=つながりのために計算で入れた中断
    const span = ts.map(t => t.dur + (t.splits || []).reduce((a, s) => a + (s[0] > 0 && s[0] < t.dur ? s[1] : 0), 0));
    const cals = ts.map(calsOf), offs = ts.map((t, i) => off(i));
    const gaps = (t, f) => sp_(idx.get(t.id)).reduce((a, s) => a + (s[0] > 0 && s[0] < t.dur && f(s[0]) ? s[1] : 0), 0), joins = ts.map(t => t.el || (t.cal && t.ign) ? [] : t.asg.filter(a => late(t, a) && (resBy.get(a.r) || {}).kind === 'work'));
    /* 作業を o 分終えて、中断も明けた時刻（途中参加の始まり） */
    const joinAt = (i, s, o) => { const c = cals[i][0]; return c.next(c.add(s, o + gaps(ts[i], x => x <= o))); };
    const add = (i, t) => {
      if (span[i] === 0) return t; const J = joins[i], own = !J.length || wa(ts[i]).some(a => a.e == null && !(a.o > 0)); let f = own ? mx(cals[i], c => c.add(t, span[i])) : t;
      for (const a of J) { const c = calOf(ts[i], resBy.get(a.r)); f = Math.max(f, c.add(c.next(joinAt(i, t, a.o)), ts[i].dur - a.o + gaps(ts[i], x => x > a.o))); } return f;
    };
    const sub0 = (i, t) => span[i] === 0 ? t : mn(cals[i], c => c.sub(t, span[i])), many = i => span[i] > 0 && (joins[i].length || cals[i].length > 1);
    const sub = (i, t) => { let x = sub0(i, t); if (!many(i) || !isFinite(x) || add(i, x) <= t) return x; const c = cals[i][0]; let k = 1, lo = c.sub(x, 60); for (; k < 40 && add(i, lo) > t; k++) lo = c.sub(x, 60 * Math.pow(2, k)); if (add(i, lo) > t) return x; let a = 0, b = Math.round(c.between(lo, x)); while (b - a > 1) { const m = (a + b) >> 1; if (add(i, next(i, c.add(lo, m))) <= t) a = m; else b = m; } return next(i, c.add(lo, a)); };
    const next = (i, t) => span[i] === 0 ? (cals[i].some(c => c.next(t) === t || c.prev(t) === t) ? t : mn(cals[i], c => c.next(t))) : mn(cals[i], c => c.next(t));
    const prev = (i, t) => span[i] === 0 ? t : mx(cals[i], c => c.prev(t));
    const linkList = ts.map((t, i) => { // 自分と上位サマリーにかかる先行
      const o = []; for (let x = i; x >= 0; x = par[x]) for (const l of ts[x].preds) { const q = idx.get(l.id); if (q != null && !offs[q]) o.push({ q, l }); } return o;
    });
    const leafCache = new Map(), lv = i => { let v = leafCache.get(i); if (!v) leafCache.set(i, v = leaves(i)); return v; };
    /* 終了が goal 以後になる、いちばん早い開始 */
    const finStart = (i, goal) => { let c = next(i, sub(i, goal)); for (let g = 0; g < 400 && add(i, c) < goal; g++) c = next(i, (dayOf(c) + 1) * DAY); return c; };
    const goalOf = (i, l, c) => { const k = cals[i][0]; return !l.el && !(ts[idx.get(l.id)] || {}).el && span[i] > 0 && k.next(c) === c ? Math.min(c, Math.max(k.prev(c), pc.next(c) === c ? pc.prev(c) : -Infinity)) : c; }; // 担当の休みをまたいで前へ戻したり、経過日の作業の終わりより前に戻したりはしない // 稼働日で数える待ちでは、朝の始まりと前日の終わりを同じ時点とみなす
    const linkStart = (i, l, base) => { const c = lagc(l).add(base, l.lag); return l.t[1] === 'F' ? finStart(i, goalOf(i, l, c)) : next(i, c); };
    let ES, EF, order, cyc = [];

    function forward(ps) {
      ES = new Array(n); EF = new Array(n); order = []; cyc = [];
      const state = new Uint8Array(n);
      const deps = i => { const o = []; for (const { q } of linkList[i]) for (const x of lv(q)) o.push(x); return o; };
      for (let r = 0; r < n; r++) {
        if (kids[r].length || state[r]) continue;
        const st = [[r, deps(r), 0]]; state[r] = 1;
        while (st.length) {
          const f = st[st.length - 1];
          if (f[2] < f[1].length) { const x = f[1][f[2]++]; if (state[x] === 0) { state[x] = 1; st.push([x, deps(x), 0]); } else if (state[x] === 1) cyc.push([f[0], x]); }
          else { st.pop(); state[f[0]] = 2; calc(f[0], ps); order.push(f[0]); }
        }
      }
    }
    const HS = new Map(), rsOf = i => Math.max(ts[i].rs == null ? -Infinity : ts[i].rs, HS.has(i) ? HS.get(i) : -Infinity), held = t => t.as != null && !t.pct && (t.rs != null || HS.has(idx.get(t.id))); // HS=つながりのために計算で決めた再開時刻
    /* 始まった作業の終わりが守る時刻（FF・SF と「指定日以後・指定日に終了」） */
    const goalAt = i => { const t = ts[i]; let g = (t.con === 'FNET' || t.con === 'MFO') && t.cd != null ? t.cd : -Infinity; for (const { q, l } of linkList[i]) { if (l.t[1] !== 'F') continue; let pS = Infinity, pF = -Infinity; for (const x of lv(q)) if (ES[x] != null && !offs[x]) { pS = Math.min(pS, ES[x]); pF = Math.max(pF, EF[x]); } if (pF === -Infinity) continue; g = Math.max(g, goalOf(i, l, lagc(l).add(l.t[0] === 'F' ? pF : pS, l.lag))); } return g; };
    // // 始めたが進みがなく、残り全部を先へ送ったもの
    function calc(i, ps) {
      const t = ts[i], o = R[i]; let es = linkList[i].length || (t.cd != null && !kids[i].length && (t.con === 'SNET' || t.con === 'FNET')) ? -Infinity : ps, why = { k: 'proj' }, need = -Infinity; // 先行があるタスクは、重ね（マイナスの待ち）で開始日より前にもなる（Microsoft Project と同じ）
      for (const { q, l } of linkList[i]) {
        let pS = Infinity, pF = -Infinity; for (const x of lv(q)) if (ES[x] != null && !offs[x]) { pS = Math.min(pS, ES[x]); pF = Math.max(pF, EF[x]); }
        if (pF === -Infinity) continue;
        const base = l.t[0] === 'F' ? pF : pS; let c = linkStart(i, l, base); if (l.t === 'FF' && l.lag >= 0 && c < ps) c = ps;
        need = Math.max(need, c); if (c > es || (why.k === 'proj' && c === es)) { es = c; why = { k: 'link', id: ts[q].id, t: l.t, lag: l.lag }; }
      }
      if (es === -Infinity && !(t.cd != null && !kids[i].length && (t.con === 'SNET' || t.con === 'FNET'))) { es = ps; why = { k: 'proj' }; } // 開始日より前の「指定日以後」は、その日から始まる（Microsoft Project と同じ）
      const cd = t.cd;
      if (cd != null) {
        const put = (v, hard) => { if (hard || v > es) { es = v; why = { k: 'con' }; } };
        if (t.con === 'SNET') put(cd); else if (t.con === 'FNET') put(finStart(i, cd));
        else if (t.con === 'MSO') put(cd, 1); else if (t.con === 'MFO') put(sub(i, cd), 1);
        else if (t.con === 'SNLT' && es > cd) put(cd, 1); else if (t.con === 'FNLT' && es > sub(i, cd)) put(sub(i, cd), 1);
      }
      es = next(i, es); const es0 = es;
      if (t.lvl) { es = next(i, es + t.lvl); why = { k: 'level' }; }
      if (t.rs != null && t.rs > es && t.as == null) { es = next(i, t.rs); why = { k: 'resume' }; }
      o.pd = es - es0;
      if (t.manual && t.ms != null) { es = t.ms; why = { k: 'manual' }; }
      if (t.as != null) { es = t.as; why = { k: 'actual' }; }
      if (XS.has(i)) { XS.delete(i); span[i] = spanOf(i); }
      if (t.as != null && t.pct > 0 && t.pct < 100 && !t.manual) { // 始まっていても、残りは FF・SF の条件を守る位置まで後ろへ送る
        const g = goalAt(i);
        if (g > add(i, es)) { const c = cals[i][0], d = t.dur * t.pct / 100, B = sp_(i).filter(s => s[0] < d - 1e-6), H = sp_(i).filter(s => Math.abs(s[0] - d) <= 1e-6).reduce((a, s) => a + s[1], 0), A = sp_(i).filter(s => s[0] > d + 1e-6), stop = c.add(es, d + B.reduce((a, s) => a + s[1], 0)), rest = t.dur - d + A.reduce((a, s) => a + (s[0] < t.dur ? s[1] : 0), 0); let st = c.next(c.sub(g, rest)); for (let k = 0; k < 400 && c.add(st, rest) < g; k++) st = c.next((dayOf(st) + 1) * DAY); const gap = c.between(stop, st); if (gap > H) { XS.set(i, B.concat([[d, gap]], A)); span[i] = spanOf(i); } }
      }
      let ef = add(i, es); if (t.manual && t.mf && t.mf[1] === es && t.mf[2] === t.dur && t.mf[0] >= es) ef = t.mf[0]; HS.delete(i); if (held(t) && t.rs > es) ef = add(i, next(i, t.rs));
      if (t.as != null && !t.pct && !t.manual && t.dur > 0) { const g = goalAt(i); if (g > ef) { const x = finStart(i, g); if (x > es) { HS.set(i, x); ef = add(i, x); } } }
      if (t.af != null && t.pct >= 100) ef = Math.max(es, t.af);
      ES[i] = es; EF[i] = ef; o.why = why; 
    }
    /* 時刻 c までに始められる、いちばん遅い稼働開始 */
    const lastStart = (i, c) => { let x = next(i, c); for (let g = 0; x > c && g < 400; g++) x = next(i, (dayOf(c) - g) * DAY); return Math.min(x, c); };
    const own = i => { const t = ts[i]; return t.dl != null || t.manual || t.as != null || (t.cd != null && t.con !== 'SNET' && t.con !== 'FNET') || (p.from === 'finish' && p.finish != null && EF[i] > p.finish * DAY + DAY); }; // 期限などがなければ、余裕がマイナスになることはない
    let LS, LF, edges;
    function backward(pf) {
      LS = new Array(n); LF = new Array(n); const tg = new Uint8Array(n); edges = ts.map(() => []);
      for (let s = 0; s < n; s++) if (!kids[s].length && !offs[s]) for (const { q, l } of linkList[s]) {
        let ps = lv(q).filter(x => !offs[x]);
        if (l.t[0] === 'S' && ps.length > 1) ps = [ps.reduce((a, b) => ES[b] < ES[a] ? b : a)];
        for (const x of ps) edges[x].push({ s, l });
      }
      for (let k = order.length - 1; k >= 0; k--) {
        const i = order[k], t = ts[i]; let lf = pf, st = Infinity; tg[i] = own(i) ? 1 : 0;
        for (const { s, l } of edges[i]) {
          if (tg[s]) tg[i] = 1;
          if (LS[s] == null) continue;
          const b = l.t[1] === 'S' ? LS[s] : LF[s]; let c = lagc(l).add(b, -l.lag); if (l.lag < 0) for (let g = 0; g < 60; g++) { const z = lagc(l).add(c, l.lag); if (l.t[1] === 'S' ? next(s, z) <= b : goalOf(s, l, z) <= b) break; c = l.t[0] === 'F' ? prev(i, dayOf(c - 1) * DAY) : lastStart(i, dayOf(c - 1) * DAY); }
          if (l.t[0] === 'F') lf = Math.min(lf, c); else { const x = lastStart(i, c); st = Math.min(st, x); lf = Math.min(lf, add(i, x)); }
        }
        if (t.dl != null) lf = Math.min(lf, t.dl);
        if (t.cd != null) { if (t.con === 'MSO') lf = add(i, t.cd); else if (t.con === 'MFO') lf = t.cd; else if (t.con === 'SNLT') lf = Math.min(lf, add(i, t.cd)); else if (t.con === 'FNLT') lf = Math.min(lf, t.cd); }
        lf = prev(i, lf); LF[i] = lf; LS[i] = sub(i, lf); if (LS[i] > st) LS[i] = st; /* 開始の側の条件（SS・SF）は、開始そのもので守る */ { const fe = add(i, LS[i]); if (span[i] > 0 && fe < lf && pc.between(fe, lf) > 0) LF[i] = fe; } // 担当ごとに休みが違うと、最遅の開始から始めた終わりは lf より早いことがある。先行（SF・FF）には実際の終わりを伝える
        if ((LF[i] >= EF[i] || (!tg[i] && EF[i] > 0)) && LS[i] < ES[i]) { LS[i] = ES[i]; LF[i] = Math.max(LF[i], EF[i]); }
      }
    }
    const live = () => order.filter(i => !offs[i]);
    const ps0 = pc.next((p.start == null ? 0 : p.start) * DAY + (p.st || 0)), S = new Array(n), F = new Array(n);
    let pf;
    if (p.from === 'finish' && p.finish != null) {
      const target = pc.prev(p.finish * DAY + DAY); forward(pc.next(0)); 
      EF = EF.map(() => -Infinity); backward(target);
      const ls = LS.slice(); let a = Infinity; for (const i of live()) a = Math.min(a, ts[i].as != null ? ts[i].as : ls[i]); if (a === Infinity) a = target;
      forward(a); backward(target); pf = target;
      for (const i of order) { const fix = ts[i].as != null || ts[i].manual; S[i] = fix ? ES[i] : ls[i]; F[i] = fix ? EF[i] : add(i, S[i]); R[i].why = fix ? R[i].why : { k: 'back' }; }
      for (let k = order.length - 1; k >= 0; k--) { const i = order[k]; if (ts[i].as != null || ts[i].manual) continue; for (const { q, l } of linkList[i]) for (const x of lv(q)) { if (offs[x] || ts[x].as != null || ts[x].manual || x === i) continue; const good = () => { const c = lagc(l).add(l.t[0] === 'F' ? F[x] : S[x], l.lag); return l.t[1] === 'S' ? next(i, c) <= S[i] || pc.between(S[i], c) <= 0 && !cals[i].some(z => z.between(S[i], c) > 0) : goalOf(i, l, c) <= F[i]; }; for (let g = 0, d = dayOf(S[x]); g < 400 && !good(); g++) { d--; const z = next(x, d * DAY); if (z < S[x]) { S[x] = z; F[x] = add(x, z); LS[x] = Math.min(LS[x], z); } } } }
      /* 逆算で決まった日時を先行として、始まった作業の残りと、その後ろをもう一度たしかめる */
      if (live().some(i => ts[i].as != null && ts[i].pct < 100)) { const e0 = ES, f0 = EF; ES = new Array(n); EF = new Array(n); for (const i of order) { const why = R[i].why, pd = R[i].pd, fix = ts[i].as != null || ts[i].manual; calc(i, a); if (fix) { S[i] = ES[i]; F[i] = EF[i]; } else if (ES[i] > S[i] && cals[i][0].between(S[i], ES[i]) > 0 && linkList[i].length) { S[i] = ES[i]; F[i] = EF[i]; continue; } ES[i] = S[i]; EF[i] = F[i]; R[i].why = why; R[i].pd = pd; } ES = e0; EF = f0; }
    } else {
      forward(ps0); pf = -Infinity; for (const i of live()) pf = Math.max(pf, EF[i]); if (pf === -Infinity) pf = ps0;
      backward(pf); for (const i of order) { S[i] = ES[i]; F[i] = EF[i]; }
      for (let k = order.length - 1; k >= 0; k--) { // できるだけ遅く
        const i = order[k], t = ts[i]; if (t.con !== 'ALAP' || t.as != null || t.manual || offs[i]) continue;
        let lf = pf; for (const { s, l } of edges[i]) { const c = lagc(l).add(l.t[1] === 'S' ? S[s] : F[s], -l.lag); lf = Math.min(lf, l.t[0] === 'F' ? c : add(i, lastStart(i, c))); }
        if (t.dl != null) lf = Math.min(lf, t.dl);
        const s = sub(i, prev(i, lf)); if (s > S[i]) { S[i] = s; F[i] = add(i, s); R[i].why = { k: 'alap' }; }
      }
    }

    /* 先行関係と制約を、決まった日時でもう一度たしかめる */
    function days_(m) { return m > 0 && m < per ? num(m / 60) + '時間' : num(m / per) + '日'; }
    function check(i) {
      const t = ts[i], o = R[i]; if (t.pct < 100) for (const { q, l } of linkList[i]) {
        if (t.as != null && l.t[1] === 'S') { const L = lv(q).filter(x => !offs[x] && S[x] != null), late_ = L; if (late_.length) { const b = l.t[0] === 'F' ? Math.max(...L.map(x => F[x])) : Math.min(...L.map(x => S[x])), c = lagc(l).add(b, l.lag), x = pc.between(t.as, c); if (c > t.as && (x > 0 || dayOf(c) > dayOf(t.as))) { o.early = Math.max(1, x); o.warn.push('先行「' + ts[q].name + '」の条件（' + l.t + '）を満たす前に始めています'); } } continue; } // 始まった作業でも、終わりの側の条件（FF・SF）はまだ守る必要がある
        let pS = Infinity, pF = -Infinity; for (const x of lv(q)) if (S[x] != null && !offs[x]) { pS = Math.min(pS, S[x]); pF = Math.max(pF, F[x]); } if (pF === -Infinity) continue;
        const c1 = lagc(l).add(l.t[0] === 'F' ? pF : pS, l.lag), c = l.t[1] === 'F' ? goalOf(i, l, c1) : c1, at = l.t[1] === 'S' ? o.s : o.f, sh = pc.between(at, c); if (at < c && (sh > 0 || l.t[1] === 'F' || cals[i][0].between(at, c) > 0)) { o.conf = true; o.warn.push('先行「' + ts[q].name + '」の条件（' + l.t + '）を満たしていません' + (sh > 0 ? '（' + days_(sh) + '不足）' : '')); }
      }
      if (t.as != null && t.cd != null && t.pct < 100 && (t.con === 'SNET' || t.con === 'MSO') && dayOf(t.as) < dayOf(t.cd)) { o.cbad = Math.max(1, pc.between(t.as, t.cd)); o.warn.push('実績の開始が、制約「' + (t.con === 'SNET' ? '指定日以後に開始' : '指定日に開始') + '」の日より前です'); if (t.con === 'MSO') return; }
      if (t.cd == null) return; const bad = (at, lim, what) => { const x = Math.max(pc.between(lim, at), cals[i][0].between(lim, at)), n = dayOf(at - 1) - dayOf(lim - 1); if (at > lim && (x > 0 || n > 0)) o.cbad = Math.max(x, 1), o.warn.push('制約「' + what + '」を' + (x > 0 ? days_(x) : '') + (n > 0 ? '（暦で' + n + '日）' : '') + '超えます'); };
      if (t.con === 'SNLT') bad(o.s, t.cd, '指定日までに開始'); else if (t.con === 'FNLT') bad(o.f, t.cd, '指定日までに終了'); else if (t.con === 'FNET' && t.pct < 100 && o.f < cals[i][0].prev(t.cd)) o.conf = true, o.warn.push('制約「指定日以後に終了」を満たしていません'); else if (t.con === 'MSO' && dayOf(o.s) !== dayOf(t.cd)) o.cbad = Math.max(1, pc.between(t.cd, o.s)), o.warn.push('「指定日に開始」の日に始められません（休みの日など）'); else if (t.con === 'MFO' && dayOf(o.f) !== dayOf(t.cd)) o.cbad = Math.max(1, pc.between(t.cd, o.f)), o.warn.push('「指定日に終了」の日に終えられません（休みの日など）');
    }
    /* 作業時間と費用。総費用＝実績＋残り */
    function costs(i) {
      const t = ts[i], done = t.dur * t.pct / 100, q = t.pct / 100; let w = 0, aw = 0, lc = 0, la = 0, uc = 0, ua = 0, oc = (t.fix || 0), oa = (t.fix || 0) * fr({ q0: t.q0, qf: t.qf }, q);
      for (const a of t.asg) {
        const r = resBy.get(a.r); if (!r) continue; if (r.kind !== 'work') { const qa = a.e != null ? 1 : fr(a, q), c = (r.kind === 'mat' ? a.u * rateAt(r, dayOf(R[i].s)) + (r.use || 0) : a.u) * (a.q1 == null ? 1 : a.q1); oc += c; oa += c * qa; continue; } // 外した材料は、使った分だけを実績として残す
        const g = asgW(t, a), x = g.w(g.len), y = g.w(doneA(t, a, g)), ot = a.ot || 0, qo = froT(t, a, q); w += x + ot; aw += y + ot * qo;
        let std = (r.rate || 0) / 60, stA = std; if (r.rates && r.rates.length && x > 0) { let sum = 0, act = 0, k = 0; allocDays({ p, R, cals, resBy, resCal, calOf, joinAt, held, rsOf }, i, a, (d, m) => { const v = m * rateAt(r, d) / 60, b = Math.max(0, Math.min(m, y - k)); sum += v; act += v * b / m; k += m; }); std = k ? sum / k : std; stA = y ? act / y : std; }
        const use = useOf(r, a), so = (r.ot != null && r.ot !== '' ? +r.ot : (r.rate || 0)) / 60 * ot; const uq = use * (a.dn ? 1 : frU(t, a, q)); uc += use; ua += uq; lc += x * std + use + so; la += y * stA + uq + so * qo;
      }
      const rem = w - aw, remC = lc + oc - la - oa; if (t.hw != null) { la = ua + (aw > 0 ? (la - ua) * t.hw / aw : t.hw * (w ? (lc - uc) / w : 0)); aw = t.hw; }
      const ac = t.ac != null ? t.ac : la + oa; return { w: aw + rem, aw, ac, c: ac + remC };
    }

    /* 結果のまとめ */
    const early = p.from === 'finish' && p.finish != null ? ES : S;
    for (const i of order) {
      const t = ts[i], o = R[i]; if (XS.has(i)) o.xs = XS.get(i); if (HS.has(i)) o.hs = HS.get(i); Object.defineProperty(o, 'cal', { value: cals[i][0], enumerable: false, configurable: true }); o.s = S[i]; o.f = F[i]; o.ls = LS[i]; o.lf = LF[i]; o.off = offs[i]; o.dur = t.dur; o.ms = t.dur === 0 || !!t.mile; o.pct = t.pct;
      o.slack = Math.round(pc.between(p.from === 'finish' && t.dl == null && (t.con === 'ASAP' || t.con === 'ALAP') ? Math.min(early[i], o.s) : early[i], o.ls));
      { const e0 = p.from === 'finish' && t.dl == null && (t.con === 'ASAP' || t.con === 'ALAP') ? Math.min(early[i], o.s) : early[i]; if (!o.slack && o.ls > e0) o.slack = Math.round(cals[i][0].between(e0, o.ls)); } // 案件の休日だけに動ける作業は、その作業の稼働日で数える
      if (held(t)) o.slack = Math.round(pc.between(o.f, o.lf)); // 止めている作業の余裕は、終わりの側で数える
      o.room = p.from === 'finish' && t.pct < 100 ? Math.min(o.slack, Math.round(pc.between(o.f, o.lf))) : o.slack; // 逆算の工程では、総余裕（早めに始めた場合との差）と、今の日程から後ろへ動かせる分が違う
      let fs = pc.between(o.f, pf); for (const { s, l } of edges[i]) { const c = lagc(l).add(l.t[1] === 'S' ? S[s] : F[s], -l.lag); fs = Math.min(fs, pc.between(l.t[0] === 'F' ? o.f : o.s, c)); }
      o.free = Math.max(0, Math.round(fs));
      if (t.pct >= 100) { o.slack = 0; o.room = 0; o.free = 0; } o.left = offs[i] || t.pct >= 100 ? 0 : 1;
      if (t.el) o.real = t.pct >= 100 ? 0 : Math.round(o.ls - early[i]); // 経過日のタスクは、実際の時間でどれだけ動かせるかも持つ
      o.crit = !offs[i] && t.pct < 100 && o.slack <= (p.critSlack || 0) * per && !(t.el && o.real >= DAY);
      const co = offs[i] ? { w: 0, c: 0, aw: 0, ac: 0 } : costs(i); o.work = co.w; o.cost = co.c; o.aw = co.aw; o.ac = co.ac;
      o.late = !offs[i] && t.dl != null && o.f > t.dl;
      if (noTime.has(t.id)) o.warn.push('タスクと担当の稼働時間が重ならないため、担当のカレンダーを使えません');
      if (!offs[i]) check(i); if (p.from !== 'finish' && !offs[i] && o.s < ps0 && t.as == null) o.warn.push('プロジェクトの開始日より前に始まります');
      if (p.from === 'finish' && p.finish != null && !offs[i] && t.pct < 100) { const x = o.f > pf ? pc.between(pf, o.f) : 0; if (o.f > pf && dayOf(o.f) > p.finish) { o.over = Math.max(1, Math.round(x)); o.slack = Math.min(o.slack, -o.over); o.room = Math.min(o.room, o.slack); o.crit = true; o.warn.push('終了の目標日を' + (x >= 1 ? days_(x) + '（暦で' + (dayOf(o.f) - p.finish) + '日）' : '暦で' + (dayOf(o.f) - p.finish) + '日') + '過ぎます'); } }
      if (o.late) { const x = Math.max(pc.between(t.dl, o.f), cals[i][0].between(t.dl, o.f)), n = dayOf(o.f - 1) - dayOf(t.dl - 1); o.lateBy = Math.max(1, x); o.warn.push('期限を' + (x > 0 ? days_(x) : '') + (n > 0 ? '（暦で' + n + '日）' : '') + '過ぎる予定です'); }
      if (o.slack < 0) o.warn.push('余裕が' + days_(-o.slack) + '不足しています');
    }
    for (const [a, b] of cyc) { R[a].warn.push('依存関係が循環しています'); R[b].warn.push('依存関係が循環しています'); }
    for (let i = n - 1; i >= 0; i--) if (kids[i].length) {
      const o = R[i]; o.off = offs[i]; let s = Infinity, f = -Infinity, w = 0, c = offs[i] ? 0 : ts[i].fix || 0, aw = 0, ac = 0, dd = 0, dp = 0, lf_ = 0, cr = false, sl = Infinity, sp = 0, cn = 0;
      const act = kids[i].filter(k => !offs[k]), use = act.length ? act : kids[i];
      for (const k of use) { const x = R[k]; lf_ += x.left; s = Math.min(s, x.s); f = Math.max(f, x.f); w += x.work; c += x.cost; aw += x.aw; ac += x.ac; const d = x.sum ? x.dd : x.dur; dd += d; dp += x.sum ? x.dp : d * x.pct; sp += x.pct; cn++; cr = cr || x.crit; sl = Math.min(sl, x.slack); }
      Object.assign(o, { s, f, work: w, cost: c, aw, dd, dp, crit: cr, slack: sl, free: 0, ms: false, left: lf_ }); o.dur = pc.between(s, f); o.pct = dd ? dp / dd : sp / cn; o.ac = ac + (offs[i] ? 0 : (ts[i].fix || 0) * o.pct / 100);
      const dl = ts[i].dl; o.late = dl != null && f > dl; if (o.late) { o.lateBy = Math.max(1, pc.between(dl, f), ...lv(i).filter(x => !offs[x] && !ts[x].el && F[x] > dl).map(x => cals[x][0].between(dl, F[x]))); o.warn.push('期限を過ぎる予定です'); }
    }
    const top = R.filter((o, i) => par[i] < 0 && !o.off), tot = { s: ps0, f: pf, work: 0, aw: 0, cost: 0, ac: 0, dd: 0, dp: 0, pct: 0, left: 0 };
    if (top.length) { tot.s = Math.min(...top.map(o => o.s)); tot.f = Math.max(...top.map(o => o.f)); }
    for (const o of top) { tot.left += o.left; tot.work += o.work; tot.aw += o.aw; tot.cost += o.cost; tot.ac += o.ac; const d = o.sum ? o.dd : o.dur; tot.dd += d; tot.dp += o.sum ? o.dp : d * o.pct; }
    tot.pct = tot.dd ? tot.dp / tot.dd : top.length ? top.reduce((a, o) => a + o.pct, 0) / top.length : 0; tot.dur = pc.between(tot.s, tot.f);
    /* 後続の日程を実際に決めている線だけを true にする */
    const drives = (l, i) => { const q = idx.get(l.id); if (q == null || ts[i].as != null || ts[i].manual) return false; const base = l.t[0] === 'F' ? R[q].f : R[q].s; if (!kids[i].length) return linkStart(i, l, base) >= R[i].s; const c = lagc(l).add(base, l.lag); return pc.between(c, l.t[1] === 'S' ? R[i].s : R[i].f) <= 0; };
    return { add, next, joinAt, held, rsOf, edges, drives, calOf, span, R, tot, idx, resBy, per, pc, par, kids, wbs, order, cyc, cals, calBy, resCal, leaves: lv, p };
  }

  /* 日付に応じた単価（円/時間または円/単位） */
  function rateAt(r, d) { let v = r.rate || 0, f = -1; for (const x of r.rates || []) if (x.f <= d && x.f > f) { v = x.rate; f = x.f; } return v; }

  /* 作業配分の形（Microsoft Project と同じ10区間の比。番号も同じ） */
  const CT = [null, [10, 15, 25, 50, 50, 75, 75, 100, 100, 100], [100, 100, 100, 75, 75, 50, 50, 25, 15, 10], [25, 50, 100, 50, 25, 25, 50, 100, 50, 25], [25, 50, 100, 100, 75, 50, 50, 25, 15, 10], [10, 15, 25, 50, 50, 75, 100, 100, 50, 25], [10, 20, 40, 80, 100, 100, 80, 40, 20, 10], [25, 50, 75, 100, 100, 100, 100, 75, 50, 25]], CTN = ['均等', '後ろ倒し', '前倒し', '二山', '早めに山', '遅めに山', '釣り鐘', '台形'];
  /* 期間の割合 x までに終わる作業の割合 */
  const cumW = (k, x) => { const w = CT[k || 0]; x = Math.max(0, Math.min(1, x)); if (!w) return x; const tot = w.reduce((a, b) => a + b, 0), i = Math.min(9, Math.floor(x * 10)); let v = 0; for (let j = 0; j < i; j++) v += w[j]; return (v + w[i] * (x * 10 - i)) / tot; };

  /* 割り当て1件が受け持つ作業。配分形は、途中で分けても元の形の続きになるよう、形のどこからどこまでか（cs〜ce）を持つ */
  const segC = a => [a.cs || 0, a.ce == null ? 1 : a.ce], asgW = (t, a) => { const o0 = a.o || 0, o1 = a.e == null ? t.dur : Math.min(a.e, t.dur), len = Math.max(0, o1 - o0), [c0, c1] = segC(a), k = a.ct && c1 > c0 ? 1 / (c1 - c0) : 1; return { o0, o1, len, w: x => { x = Math.max(0, Math.min(len, x)); return !len ? 0 : a.ct ? a.u * len * k * (cumW(a.ct, c0 + (c1 - c0) * x / len) - cumW(a.ct, c0)) : a.u * x; } }; };
  /* 使った割合。期間や率を変えて達成率の数字が動いても、使った分は動かないよう、変えた時点の達成率 q0 と割合 qf を持つ */
  const fr = (h, q) => !h.q0 ? q : q >= 1 ? 1 : q >= h.q0 ? (h.qf || 0) + (1 - (h.qf || 0)) * (q - h.q0) / (1 - h.q0) : (h.qf || 0) * q / h.q0;
  const fro = (a, q) => a.dn ? 1 : fr({ q0: a.oq, qf: a.of }, q); // 残業の使った割合は、使うたびの費用とは別に持つ
  /* 担当 a が終えた分数。担当ごとの休みが違う作業では、報告の時刻までに予定されていた分を担当ごとに持つ（pd=[達成率, 分, 時刻]） */
  const pdOK = (t, a) => !!a.pd && a.pd[0] === t.pct && t.pct > 0 && t.pct < 100, doneA = (t, a, g) => pdOK(t, a) ? Math.min(a.pd[1], g.len) : t.dur * t.pct / 100 - g.o0;
  /* 残業と使うたびの費用の、使った割合。途中から参加する担当は、参加してからの割合 */
  const partQ = (t, a, q) => { if (!(q > 0 && q < 1)) return q; if (pdOK(t, a)) { const g = asgW(t, a); return g.len ? Math.min(1, a.pd[1] / g.len) : q; } if (!(a.o > 0) || a.nu) return q; const d = t.dur * t.pct / 100, D = d / q; return D > a.o ? Math.max(0, Math.min(1, (d - a.o) / (D - a.o))) : 0; };
  const froT = (t, a, q) => a.dn || a.oq ? fro(a, q) : partQ(t, a, q), frU = (t, a, q) => a.q0 ? fr(a, q) : partQ(t, a, q);
  const useOf = (r, a) => a.nu ? 0 : (r.use || 0) * a.u * (a.uf == null ? 1 : a.uf); // 使うたびの費用は、1つの割り当てを内部で分けても1回だけ
  const rateOf = a => { if (!a.ct) return a.u; const [c0, c1] = segC(a); return c1 > c0 ? a.u * (cumW(a.ct, c1) - cumW(a.ct, c0)) / (c1 - c0) : a.u; }; // 平均の率

  /* 分割も考えた稼働区間 [開始,終了] の並び */
  function segments(sc, i) {
    const t = sc.p.tasks[i], o = sc.R[i], sp = (o.xs || t.splits || []).filter(s => s[0] > 0 && s[0] < t.dur).sort((a, b) => a[0] - b[0]);
    const c = sc.cals[i][0], out = [], hold = !o.sum && sc.held(t) && sc.rsOf(i) > o.s; let cur = hold ? c.next(sc.rsOf(i)) : o.s, done = 0; if (hold) out.push([o.s, o.s]);
    if (o.sum || !sp.length) return out.concat([[cur, o.f]]);
    for (const s of sp) { if (s[0] <= done) continue; const e = c.add(cur, s[0] - done), nx = c.next(c.add(e, s[1])); if (nx >= o.f) break; out.push([cur, e]); cur = nx; done = s[0]; }
    out.push([cur, o.f]); return out;
  }
  const segMin = (c, sg) => sg.reduce((a, s) => a + c.between(s[0], s[1]), 0);
  /* タスク i の割り当て a が使う時間を、日と時間帯ごとに渡す f(日, 分, [[開始,終了]..], 率) */
  function allocDays(sc, i, a, f) {
    const t = sc.p.tasks[i], r = sc.resBy.get(a.r), c = sc.calOf(t, t.cal && t.ign ? null : r), from = a.o || 0, to = a.e == null ? t.dur : Math.min(a.e, t.dur); if (to <= from) return;
    const G = asgW(t, a), J = a.o > 0 ? sc.joinAt(i, sc.R[i].s, a.o) : -Infinity; let skip = 0, left = to - from; for (const s of segments(sc, i)) c.spans(Math.max(s[0], J), s[1], (d, x, y) => { if (left <= 0) return; let m = y - x; if (skip >= m) { skip -= m; return; } x += skip; m -= skip; skip = 0; if (m > left) { y = x + left; m = left; } const q0 = G.len - left; left -= m; const u = a.ct ? (G.w(q0 + m) - G.w(q0)) / m : a.u; f(d, m * u, [[x, y]], u); });
  }
  /* 同じ日の時間帯の重なりから、最大の割当率を求める */
  function peak(list) { if (list.length < 2) return list.length ? list[0][2] : 0; const ev = []; for (const x of list) ev.push([x[0], x[2]], [x[1], -x[2]]); ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let v = 0, m = 0; for (const e of ev) { v += e[1]; if (v > m) m = v; } return m; }
  /* 資源ごと・日ごとの作業（分）。over=上限超え・休みの日の割当 */
  function loads(sc) {
    const L = new Map(); for (const r of sc.p.res) if (r.kind === 'work') L.set(r.id, { day: new Map(), by: new Map(), over: new Set(), off: new Set(), iv: new Map(), pk: new Map(), work: 0, cost: 0, aw: 0, tasks: new Set() });
    sc.p.tasks.forEach((t, i) => {
      const o = sc.R[i]; if (o.sum || o.off) return;
      { const dn = t.dur * t.pct / 100, W = t.asg.filter(a => L.has(a.r)).map(a => { const g = asgW(t, a); return [a, g.w(doneA(t, a, g)) + (a.ot || 0) * froT(t, a, t.pct / 100)]; }), S = W.reduce((x, y) => x + y[1], 0); for (const [a, w] of W) { const l = L.get(a.r), k = S > 0 ? w / S : 1 / W.length; l.aw += o.aw * k; } }
      for (const a of t.asg) {
        const l = L.get(a.r); if (!l) continue; const r = sc.resBy.get(a.r); l.tasks.add(i); const m = l.by.get(i) || new Map(); let w = 0, k = 0;
        allocDays(sc, i, a, (d, x, iv, u) => { m.set(d, (m.get(d) || 0) + x); l.day.set(d, (l.day.get(d) || 0) + x); w += x; k += x * rateAt(r, d) / 60; if (!l.iv.has(d)) l.iv.set(d, []); for (const z of iv) l.iv.get(d).push([z[0], z[1], u]); }); l.by.set(i, m);
        l.work += w + (a.ot || 0); l.cost += k + useOf(r, a) + (a.ot || 0) * (r.ot != null && r.ot !== '' ? +r.ot : r.rate || 0) / 60;
      }
    });
    for (const [id, l] of L) { const r = sc.resBy.get(id), c = sc.resCal(r); l.cap = c.per * (r.max || 0); for (const [d, m] of l.day) { const cap = c.between(d * DAY, d * DAY + DAY) * (r.max || 0), pk = peak(l.iv.get(d)); l.pk.set(d, pk); if (m > 0.5 && cap <= 0) l.off.add(d); if (m > cap + 0.5 || pk > (r.max || 0) + 1e-6) l.over.add(d); } }
    return L;
  }

  /* 負荷の平準化：先行が決まったタスクから優先度・余裕の順に置き、上限を超えるなら空く時刻まで遅らせる */
  function level(p, opt) { // 置く順番を2通り試し、残る超過が少ないほうを採る（重要な作業の前にある準備を、同じ重さで先に置くかどうか）
    const run = inh => { const q = copy(p); return { q, r: levelBy(q, opt, inh) }; }, a = run(false); if (a.r.left || a.r.delay > 0) { const b = run(true); if (b.r.left < a.r.left || (b.r.left === a.r.left && b.r.delay < a.r.delay)) Object.assign(a, b); if (a.r.left && !(opt || {}).bySlack) { const q = copy(p), x = levelBy(q, Object.assign({}, opt, { bySlack: true }), false); if (x.left < a.r.left) a.r.alt = x.left; } } p.tasks.forEach((t, i) => { if (a.q.tasks[i].lvl) t.lvl = a.q.tasks[i].lvl; else delete t.lvl; }); return a.r; // alt=優先度より余裕を先に見た場合に残る日数（今より少ないときだけ）
  }
  function levelBy(p, opt, inh) {
    opt = opt || {}; for (const t of p.tasks) delete t.lvl;
    const sc0 = schedule(p), end0 = sc0.tot.f, n = p.tasks.length, use = new Map(), ends = new Map(), key = (r, d) => r + '|' + d; let sc = sc0, moved = 0;
    const preds = p.tasks.map(() => 0); sc0.edges.forEach(e => e.forEach(x => preds[x.s]++));
    const works = p.tasks.map(t => workRes(p, t)), cap = (r, d) => { const x = sc0.resBy.get(r); return sc0.resCal(x).between(d * DAY, d * DAY + DAY) * (x.max || 0) + 0.5; };
    const fixed = i => { const t = p.tasks[i]; return t.pct > 0 || t.as != null || !!t.manual || t.con === 'MSO' || t.con === 'MFO'; };
    const all_ = p.tasks.map(t => t.asg.filter(a => isW(p, a))), put = i => { for (const a of all_[i]) allocDays(sc, i, a, (d, x, iv, u) => { const k = key(a.r, d), z = use.get(k) || { m: 0, iv: [] }; z.m += x; for (const q of iv) z.iv.push([q[0], q[1], u]); use.set(k, z); if (dayOf(sc.R[i].f) === d) { if (!ends.has(k)) ends.set(k, []); ends.get(k).push(sc.R[i].f); } }); };
    const hit = i => { const own = new Map(); let bad = null; for (const a of works[i]) allocDays(sc, i, a, (d, x, iv, u) => { const k = key(a.r, d), z = use.get(k); own.set(k, (own.get(k) || 0) + x); if (z && (z.m + own.get(k) > cap(a.r, d) || peak(z.iv.concat(iv.map(q => [q[0], q[1], u]))) > (sc0.resBy.get(a.r).max || 0) + 1e-6) && (!bad || d < bad.d)) bad = { d, k }; }); return bad; };
    const live = sc0.order.filter(i => !sc0.R[i].off), done = new Set(), ready = [], open = i => { ready.push(i); };
    for (const i of live) if (fixed(i) && all_[i].length) { put(i); done.add(i); }
    for (const i of live) if (!preds[i]) open(i);
    const pr = p.tasks.map(t => opt.bySlack ? (t.prio >= 1000 ? 1000 : 500) : t.prio); if (inh) for (let k = live.length - 1; k >= 0; k--) for (const e of sc0.edges[live[k]]) pr[live[k]] = Math.max(pr[live[k]], pr[e.s]);
    const better = (a, b) => pr[b] - pr[a] || sc0.R[a].ls - sc0.R[b].ls || sc0.R[a].s - sc0.R[b].s || a - b;
    while (ready.length) {
      let q = 0; for (let k = 1; k < ready.length; k++) if (better(ready[k], ready[q]) < 0) q = k;
      const i = ready.splice(q, 1)[0], t = p.tasks[i], o = sc.R[i];
      if (!done.has(i)) {
        if (works[i].length && t.dur > 0 && t.prio < 1000) {
          const s0 = o.s, f0 = o.f; let x = s0, h, g = 0;
          while ((h = hit(i)) && g++ < 5000) { // 同じ日の終わりを待てば足りるか、だめなら翌日
            const w = (ends.get(h.k) || []).filter(e => e > x && dayOf(e) === dayOf(x) && h.d === dayOf(x)).sort((a, b) => a - b)[0]; x = sc.next(i, w != null && sc.next(i, w) > x ? w : (h.d + 1) * DAY); o.s = x; o.f = sc.add(i, x);
          }
          o.s = s0; o.f = f0;
          if (x > s0) { t.lvl = x - s0; const z = schedule(p); if (opt.slack && z.tot.f > end0) { delete t.lvl; sc = schedule(p); } else { moved++; sc = z; } }
        }
        put(i); done.add(i);
      }
      for (const e of sc0.edges[i]) if (--preds[e.s] === 0) open(e.s);
    }
    sc = schedule(p); let left = 0; const why = {}; for (const [id, l] of loads(sc)) for (const d of l.over) { left++; const own = [...l.by].filter(x => x[1].get(d)).map(x => x[0]), nm = (sc.resBy.get(id) || {}).name, k = nm + '：' + (l.off.has(d) ? '休みの日に固定されている' : own.length < 2 ? '1つのタスクだけで上限を超えている' : own.every(fixed) ? '始まっている・日付が固定のタスク同士が重なっている' : own.some(i => p.tasks[i].prio >= 1000) ? '優先度1000のタスクが重なっている' : '完了日を延ばさずには動かせない'); why[k] = (why[k] || 0) + 1; }
    return { moved, left, why: Object.keys(why).map(k => k + '（' + why[k] + '日）'), delay: sc.pc.between(end0, sc.tot.f) };
  }

  /* ---------- 基準計画と出来高 ---------- */
  /* 日ごとの予定（分と費用）を [日, 続く日数, 分, 費用] の並びにして固定する。あとで暦や担当を変えても、過去の計画値は変わらない */
  function daily(sc, i, segs) {
    const t = sc.p.tasks[i], o = sc.R[i], c = o.sum ? sc.pc : sc.cals[i][0], M = new Map(); for (const g of segs || (o.sum ? [[o.s, o.f]] : segments(sc, i))) c.spans(g[0], g[1], (d, x, y) => { const z = M.get(d) || [0, 0, 0]; z[0] += y - x; M.set(d, z); }); const tot = [...M.values()].reduce((a, z) => a + z[0], 0); let wc = 0;
    if (!o.sum && !segs) for (const a of t.asg) { const r = sc.resBy.get(a.r); if (!r || r.kind !== 'work') continue; allocDays(sc, i, a, (d, m) => { const v = m * rateAt(r, d) / 60; wc += v; if (!M.has(d)) M.set(d, [0, 0, 0]); M.get(d)[1] += v; M.get(d)[2] += m; }); }
    const rest = Math.max(0, (o.sum ? 0 : o.cost) - wc), out = []; for (const d of [...M.keys()].sort((a, b) => a - b)) { const z = M.get(d), m = Math.round(z[0]), v = Math.round((segs || o.sum ? z[0] : z[1] + (tot ? rest * z[0] / tot : 0)) * 100) / 100, w = segs || o.sum ? m : Math.round(z[2] * 100) / 100, l = out[out.length - 1]; if (l && l[0] + l[1] === d && l[2] === m && Math.abs(l[3] - v) < 0.02 && Math.abs(l[4] - w) < 0.02) l[1]++; else out.push([d, 1, m, v, w]); } return out;
  }
  function dailyAsg(sc, i) {
    const t = sc.p.tasks[i], o = sc.R[i], L = new Map(), put = (r, d, w, c) => { if (!L.has(r)) L.set(r, new Map()); const m = L.get(r), z = m.get(d) || [0, 0]; z[0] += w; z[1] += c; m.set(d, z); }; let W = 0, C = 0, other = t.fix || 0;
    for (const a of t.asg) { const r = sc.resBy.get(a.r); if (!r) continue; if (r.kind !== 'work') { const c = (r.kind === 'mat' ? a.u * rateAt(r, dayOf(o.s)) + (r.use || 0) : a.u) * (a.q1 == null ? 1 : a.q1); other += c; if (c) { const c0 = sc.cals[i][0], M = new Map(); for (const g of segments(sc, i)) c0.spans(g[0], g[1], (d, x, y) => M.set(d, (M.get(d) || 0) + y - x)); const tot = [...M.values()].reduce((x, y) => x + y, 0); if (tot) for (const [d, m] of M) put(a.r, d, 0, c * m / tot); else put(a.r, dayOf(o.s), 0, c); } continue; }
      const D = []; allocDays(sc, i, a, (d, m) => D.push([d, m])); const w = D.reduce((x, y) => x + y[1], 0), ot = a.ot || 0, or = (r.ot != null && r.ot !== '' ? +r.ot : r.rate || 0) / 60, use = useOf(r, a); D.forEach(([d, m]) => { const k = w ? m / w : 0, c = m * rateAt(r, d) / 60 + (ot * or + use) * k; put(a.r, d, m + ot * k, c); W += m + ot * k; C += c; }); }
    const kw = W > 0 ? o.work / W : 1, kc = C > 0 ? Math.max(0, o.cost - other) / C : 1, out = []; for (const [r, m] of L) { const wk = sc.resBy.get(r).kind === 'work', q = []; for (const d of [...m.keys()].sort((x, y) => x - y)) { const z = m.get(d), w = Math.round(z[0] * (wk ? kw : 1) * 100) / 100, c = Math.round(z[1] * (wk ? kc : 1) * 100) / 100, l = q[q.length - 1]; if (l && l[0] + l[1] === d && Math.abs(l[2] - w) < 0.02 && Math.abs(l[3] - c) < 0.02) l[1]++; else q.push([d, 1, w, c]); } out.push({ r, q }); } return out;
  }
  function setBaseline(p, sc, k, day, only) {
    p.tasks.forEach((t, i) => { if (only && !only.has(t.id)) return; const o = sc.R[i], b = { s: o.s, f: o.f, d: o.dur, w: o.work, c: o.cost, x: o.sum ? t.fix || 0 : 0, q: daily(sc, i) }; if (!o.sum && (o.xs || t.splits || []).length) { const g = segments(sc, i); if (g.length > 1) b.g = g; } if (!o.sum) { b.a = dailyAsg(sc, i); if (b.a.length && b.q.length) { const M = new Map(); for (const x of b.q) for (let n = 0; n < x[1]; n++) M.set(x[0] + n, [x[2], 0, 0]); for (const x of b.a) for (const z of x.q) for (let n = 0; n < z[1]; n++) { if (!M.has(z[0] + n)) M.set(z[0] + n, [0, 0, 0]); const y = M.get(z[0] + n); y[1] += z[3]; y[2] += z[2]; } const V = [...M.values()], rest = Math.max(0, b.c - V.reduce((s, y) => s + y[1], 0)), tm = V.reduce((s, y) => s + y[0], 0) || 1; b.q = []; for (const d of [...M.keys()].sort((x, y) => x - y)) { const y = M.get(d), v = Math.round((y[1] + rest * y[0] / tm) * 100) / 100, w = Math.round(y[2] * 100) / 100, l = b.q[b.q.length - 1]; if (l && l[0] + l[1] === d && l[2] === y[0] && Math.abs(l[3] - v) < 0.02 && Math.abs(l[4] - w) < 0.02) l[1]++; else b.q.push([d, 1, y[0], v, w]); } } } (t.bl = t.bl || {})[k] = b; }); p.blDates[k] = day;
  }
  const clearBaseline = (p, k) => { for (const t of p.tasks) if (t.bl) delete t.bl[k]; delete p.blDates[k]; };
  const hasBL = p => p.blDates[p.bl] != null;
  /* 基準の期間のうち、時刻 at までに終わっているはずの割合（中断期間は進まない） */
  function plannedPct(sc, i, at, b, cost) {
    if (at >= b.f) return 1; if (at <= b.s) return 0; if (b.q && b.q.length) { const k = cost === 'w' ? (b.q[0][4] != null && b.q.some(x => x[4] > 0) ? 4 : 2) : cost ? 3 : 2, D_ = dayOf(at), part = sc.pc.isOn(D_) ? sc.pc.between(D_ * DAY, at) / sc.pc.between(D_ * DAY, D_ * DAY + DAY) : 0; let a = 0, z = 0; for (const x of b.q) { a += x[1] * x[k]; const n = Math.max(0, Math.min(x[1], D_ - x[0])); z += n * x[k]; if (D_ >= x[0] && D_ < x[0] + x[1]) z += x[k] * part; } if (a > 0) return z / a; }
    const c = sc.R[i].sum ? sc.pc : sc.cals[i][0], g = b.g || [[b.s, b.f]], all = segMin(c, g); return all > 0 ? g.reduce((a, s) => a + (at > s[0] ? c.between(s[0], Math.min(at, s[1])) : 0), 0) / all : 0; }
  /* 出来高の計算に使う単位。末端タスクと、まとめタスク自身の固定費 */
  function doneBy(sc, i, b, work) { // 基準のうち、終わった分の割合。担当ごとに進みが違うときだけ
    const t = sc.p.tasks[i], k = work ? 2 : 3, A = t.asg.filter(a => (sc.resBy.get(a.r) || {}).kind === 'work'); if (!b || !b.a || !b.a.length || !(t.pct > 0 && t.pct < 100) || !A.some(a => pdOK(t, a) || (a.o > 0 && !a.nu))) return null;
    let v = 0, all = 0; for (const x of b.a) { const mine = A.filter(a => a.r === x.r), W = mine.reduce((s, a) => s + asgW(t, a).w(1e12), 0), D = mine.reduce((s, a) => s + asgW(t, a).w(doneA(t, a, asgW(t, a))), 0), f = W > 0 ? Math.min(1, D / W) : t.pct / 100, tot = x.q.reduce((s, z) => s + z[1] * z[2], 0); let left = f * tot; for (const z of x.q) { const m = z[1] * z[k]; all += m; const w = z[1] * z[2]; if (!tot) { v += m * f; continue; } const g = w > 0 ? Math.max(0, Math.min(1, left / w)) : 0; v += m * g; left -= w; } }
    const base = work ? b.w : b.c; return base > 0 ? (v + Math.max(0, base - all) * t.pct / 100) / base : null;
  }
  function evItems(sc) {
    const p = sc.p, bl = hasBL(p), work = p.evb === 'work' || (p.evb !== 'cost' && !sc.tot.cost && sc.tot.work > 0), out = [];
    p.tasks.forEach((t, i) => {
      const o = sc.R[i]; if (o.off) return; const b = bl ? t.bl && t.bl[p.bl] : { s: o.s, f: o.f, c: o.cost, w: o.work, d: o.dur, g: o.sum ? null : segments(sc, i), q: daily(sc, i), x: o.sum ? t.fix || 0 : 0 };
      if (!o.sum) out.push({ i, b, v: b ? (work ? b.w : b.c) : 0, q: t.phy != null ? t.phy / 100 : ((q) => q == null ? o.pct / 100 : q)(t.hw == null ? doneBy(sc, i, bl ? b : null, work) : null), ac: work ? o.aw : o.ac });
      else if (!work) { const x = b ? (b.x != null ? b.x : Math.max(0, b.c - sc.kids[i].reduce((a, k) => a + ((p.tasks[k].bl && p.tasks[k].bl[p.bl] || {}).c || 0), 0))) : 0; if (x || t.fix) out.push({ i, b, v: x, q: o.pct / 100, ac: (t.fix || 0) * o.pct / 100 }); }
    }); return { list: out, work, bl };
  }
  function evm(sc, at) {
    const p = sc.p, n = p.tasks.length, z = () => ({ bac: 0, pv: 0, ev: 0, ac: 0 }), E = p.tasks.map(z), tot = z(), wt = z(), I = evItems(sc);
    for (const x of I.list) { const e = E[x.i], q = x.b ? plannedPct(sc, x.i, at, x.b) : 0; e.bac += x.v; e.pv += x.v * (x.b ? plannedPct(sc, x.i, at, x.b, I.work ? 'w' : true) : 0); e.ev += x.v * x.q; e.ac += x.ac; if (x.b && !sc.R[x.i].sum) { wt.bac += x.b.d; wt.pv += x.b.d * q; wt.ev += x.b.d * sc.R[x.i].pct / 100; } }
    for (let i = n - 1; i >= 0; i--) { const e = E[i], T = sc.par[i] >= 0 ? E[sc.par[i]] : tot; for (const k in T) T[k] += e[k]; }
    const fin = e => { e.sv = e.ev - e.pv; e.cv = e.ev - e.ac; e.spi = e.pv ? e.ev / e.pv : null; e.cpi = e.ac ? e.ev / e.ac : null; e.eac = e.cpi ? e.ac + (e.bac - e.ev) / e.cpi : e.ac + e.bac - e.ev; e.vac = e.bac - e.eac; e.tcpi = e.bac - e.ac > 0 ? (e.bac - e.ev) / (e.bac - e.ac) : null; return e; };
    E.forEach(fin); fin(tot); return { E, tot, time: { plan: wt.bac ? wt.pv / wt.bac * 100 : 0, act: wt.bac ? wt.ev / wt.bac * 100 : 0 }, bl: I.bl, work: I.work };
  }
  /* 計画の累計（PV）を日ごとに返す */
  function pvCurve(sc, days) { const I = evItems(sc), L = I.list; return days.map(d => L.reduce((a, x) => a + (x.b ? x.v * plannedPct(sc, x.i, d * DAY + DAY, x.b, I.work ? 'w' : true) : 0), 0)); }
  /* 出来高と実績費用の推移。各タスクの実績期間に均等に積み上がったものとして推定し、報告日で実数と一致させる */
  function actualCurve(sc, ev, days, at) {
    const raw = days.map(() => ({ ev: 0, ac: 0 }));
    for (const x of evItems(sc).list) { const o = sc.R[x.i], t = sc.p.tasks[x.i]; if (!x.q && !x.ac) continue; const s = Math.min(o.s, at), f = Math.max(s, t.af != null ? t.af : Math.min(at, o.f)), c = sc.pc, w = c.between(s, f); days.forEach((d, k) => { const y = d * DAY + DAY, q = y >= f || y >= at ? 1 : y <= s || !w ? 0 : c.between(s, y) / w; raw[k].ev += x.v * x.q * q; raw[k].ac += x.ac * q; }); }
    return days.map((d, k) => ({ d, ev: raw[k].ev, ac: raw[k].ac }));
  }
  const copy = p => JSON.parse(JSON.stringify(p));
  /* 終わっていない分をすべて報告日の後に組み直したときの日程 */
  function outlook(sc, at, only) { const q = copy(sc.p); reschedule(q, sc, at, only); return schedule(q); }
  /* タスク1件の見通し：f=見込み終了、late=基準からの遅れ、hit=この1件だけで全体の完了が延びる分、why=理由 */
  function forecast(sc, i, at, quick) { // quick=全体を組み直した日程。完了日に響かないと分かっている作業は、1件だけの組み直しを省く
    const p = sc.p, t = p.tasks[i], o = sc.R[i], b = t.bl && t.bl[p.bl], z = quick || (t.pct < 100 && !o.off ? outlook(sc, at, new Set([t.id])) : sc), f = z.R[i].f, slip = quick && o.s >= at ? 0 : f > o.f + 1 ? Math.max(1, sc.pc.between(o.f, f)) : 0, hit = quick ? 0 : z.tot.f > sc.tot.f + 1 ? Math.max(1, sc.pc.between(sc.tot.f, z.tot.f)) : 0, late = b ? sc.pc.between(b.f, f) : slip, why = [];
    if (b) { const w = o.why || {}; if (o.s > b.s && sc.pc.between(b.s, o.s) > 0) why.push(w.k === 'link' ? '先行「' + (p.tasks[sc.idx.get(w.id)] || {}).name + '」の遅れ' : w.k === 'level' ? '負荷の平準化' : w.k === 'resume' ? '再開日の設定' : '開始の遅れ'); if (t.dur > b.d) why.push('期間が基準より' + num((t.dur - b.d) / sc.per) + '日長い'); if ((t.splits || []).length && !b.g) why.push('作業の中断'); }
    if (slip > 0) why.push(t.pct > 0 ? '進みが予定に届いていない' : t.as != null ? '始めたが進みが0%のまま' : '予定日を過ぎて未着手'); return { f, late, hit, slip, why };
  }

  /* 基準からの完了日の遅れのうち、この作業自身のずれ（期間・開始・中断・終了）が生んだ分 */
  function cause(sc, i) {
    const o = sc.R[i], t0 = sc.p.tasks[i], b = t0.bl && t0.bl[sc.p.bl]; if (!b || o.sum || o.off || o.f <= b.f) return 0; const q = copy(sc.p), t = q.tasks[i], k = (o.why || {}).k; let dev = false;
    if (t.dur > b.d) { t.dur = b.d; dev = true; } if ((t.splits || []).length && !b.g) { delete t.splits; dev = true; } if (t.af != null) { delete t.af; dev = true; } if (t.lvl) { delete t.lvl; dev = true; } if (t.rs != null) { delete t.rs; dev = true; }
    if (t.cd != null && t.cd > b.f && (t.con === 'FNET' || t.con === 'MFO')) { t.con = 'ASAP'; t.cd = null; dev = true; }
    if (o.s > b.s && k !== 'link') { if (t.manual) t.ms = b.s; else { t.con = 'SNET'; t.cd = b.s; } if (t.as != null) { delete t.as; t.pct = 0; } delete t.mf; dev = true; }
    if (!dev) return 0; const z = schedule(q); return z.tot.f < sc.tot.f - 1 ? Math.max(1, sc.pc.between(z.tot.f, sc.tot.f)) : 0;
  }
  /* 達成率や実績の欄を触っていないのに、終わった分の作業時間か費用が動いたタスク。direct=実績の日付を自分で入れた */
  const byRes = (sc, i) => { const t = sc.p.tasks[i], M = new Map(), o = sc.R[i]; let s = 0; for (const a of t.asg) { const r = sc.resBy.get(a.r); if (!r || r.kind !== 'work') continue; const w = asgW(t, a).w(doneA(t, a, asgW(t, a))) + (a.ot || 0) * froT(t, a, t.pct / 100); M.set(a.r, (M.get(a.r) || 0) + w); s += w; } if (s > 0) for (const [k, w] of M) M.set(k, w * o.aw / s); else if (o.aw > 0) { let q = 0; const N = new Map(); for (const a of t.asg) if (M.has(a.r)) { const w = asgW(t, a).w(1e12); N.set(a.r, (N.get(a.r) || 0) + w); q += w; } for (const [k, w] of N) M.set(k, q ? w * o.aw / q : 0); } return M; };
  function actMoved(a, b, direct) {
    const has = t => t.pct > 0 || t.hw != null || t.ac != null; if (!a.tasks.some(has)) return null; const za = schedule(a), zb = schedule(b), M = { names: [], w0: 0, w1: 0, c0: 0, c1: 0 }, own = ['pct', 'hw', 'ac', 'phy', 'off'].concat(direct ? ['as', 'af'] : []);
    b.tasks.forEach((t, i) => { const k = za.idx.get(t.id); if (k == null) return; const o = a.tasks[k], x = za.R[k], y = zb.R[i]; if (x.sum || y.sum || !has(o)) return; const keep = o.pct === t.pct || Math.abs(o.pct * o.dur - t.pct * t.dur) < 1; if (!keep || own.some(f => f !== 'pct' && t[f] != null && o[f] !== t[f]) || ['hw', 'ac', 'phy'].some(f => o[f] != null && t[f] == null)) return; if (Math.abs(x.aw - y.aw) > 3 || Math.abs(x.ac - y.ac) > 5 || (() => { const p = byRes(za, k), q = byRes(zb, i); return [...new Set([...p.keys(), ...q.keys()])].some(z => Math.abs((p.get(z) || 0) - (q.get(z) || 0)) > 3) && (M.split = true); })()) { M.names.push(o.name || '（名前なし）'); M.w0 += x.aw; M.w1 += y.aw; M.c0 += x.ac; M.c1 += y.ac; } });
    return M.names.length ? M : null;
  }
  /* 終わった作業の実績終了日が空なら、計算した終わりを入れる */
  function fillEnd(p) { if (p.tasks.some(t => t.pct >= 100 && t.af == null && t.as != null)) { const z = schedule(p); p.tasks.forEach((t, i) => { if (t.pct >= 100 && t.af == null && t.as != null && !z.R[i].sum) t.af = z.R[i].f; }); } }

  /* ---------- 編集の規則 ---------- */
  const isW = (p, a) => { const r = p.res.find(x => x.id === a.r); return !!r && r.kind === 'work'; }, live = a => a.e == null;
  const workRes = (p, t) => t.asg.filter(a => live(a) && isW(p, a));
  const doneOf = t => t.pct > 0 && t.pct < 100 ? t.dur * t.pct / 100 : 0, sumU = w => w.reduce((s, x) => s + rateOf(x), 0);
  /* 割り当てを、終わった分とこれからの分に分ける。終わった分の作業と費用は、このあと何を変えても動かない */
  function cutAt(t, a, d) { const n = Object.assign({}, a, { o: d, nu: 1 }); for (const k of ['ot', 'q0', 'qf', 'oq', 'of', 'pd']) delete n[k]; delete a.pd; if (a.ct) { const [c0, c1] = segC(a), o0 = a.o || 0, c = c0 + (c1 - c0) * (d - o0) / (t.dur - o0); a.ce = c; n.cs = c; } a.e = d; t.asg.splice(t.asg.indexOf(a) + 1, 0, n); return n; }
  function seal(t) { const d = doneOf(t); if (d) for (const a of t.asg.slice()) if (a.ct && live(a) && (a.o || 0) < d - 1e-6) cutAt(t, a, d); } // 配分形は期間を変えると過去の量まで変わるので、先に分ける
  /* 期間を変えて達成率の数字が動いても、材料・残業・固定費の使った分は変えない */
  function rebase(p, t, q) { const z = t.pct / 100; if (!(q > 0 && q < 1) || Math.abs(z - q) < 1e-12) return; const go = h => { const f = fr(h, q); h.q0 = z; h.qf = f; }; if (t.fix) go(t); for (const a of t.asg) { if (a.dn) continue; const r = p.res.find(x => x.id === a.r); if (!r) continue; if (r.kind !== 'work') { if (live(a)) go(a); } else if (r.use && !a.nu) { const f = frU(t, a, q); a.q0 = z; a.qf = f; } if (a.ot) { const f = froT(t, a, q); a.oq = z; a.of = f; } } }
  /* これからの作業時間。途中から参加する担当は、参加してからの分だけを数える */
  const remW = (p, t, dur, L) => { const d = doneOf(t); return (L || workRes(p, t)).reduce((s, a) => s + rateOf(a) * Math.max(0, dur - Math.max(a.o || 0, d)), 0); };
  /* これからの作業時間が rem になる残り期間 */
  function daysFor(p, t, rem) { const L = workRes(p, t), d = doneOf(t); let lo = d, hi = d + 1; if (!sumU(L)) return null; while (remW(p, t, hi, L) < rem && hi < 1e8) hi *= 2; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (remW(p, t, m, L) < rem) lo = m; else hi = m; } return Math.round((hi - d) * 1e6) / 1e6; }
  /* 終わった分はそのままに、残りの期間だけを変える */
  function setRem(p, t, rem) { seal(t); const d = doneOf(t), q = t.pct / 100; t.dur = Math.max(1, Math.round(d + rem)); if (d) { const pd = t.asg.filter(a => pdOK(t, a)); t.pct = d / t.dur * 100; for (const a of pd) a.pd = [t.pct, a.pd[1], a.pd[2]]; rebase(p, t, q); } }
  function setDur(p, t, m) { // 固定作業のときだけ単位数を直す。担当が参加する前に終わる期間なら、何も変えずに 0 を返す
    { const q = Math.max(0, Math.round(m)), d = doneOf(t); if (q > d && t.pct < 100 && remW(p, t, t.dur) > 0.5 && remW(p, t, q) < 0.5 && workRes(p, t).some(a => a.o > d)) return 0; if (t.type === 'work' && d && q <= d && remW(p, t, t.dur) > 0.5) return 0; } // 作業時間固定で、残りの作業を入れる期間がない
    seal(t); m = Math.max(0, Math.round(m)); const d = doneOf(t), q = t.pct / 100; if (d && m < d) m = Math.ceil(d); const w = workRes(p, t);
    if (t.type === 'work' && m > d && t.dur > d) { const k = remW(p, t, t.dur, w) / remW(p, t, m, w); if (isFinite(k) && k > 0) for (const a of w.slice()) reUnit(t, a, a.u * k); }
    if (d && m > 0) { const pd = t.asg.filter(a => pdOK(t, a)); t.pct = Math.min(99.99, d / m * 100); for (const a of pd) a.pd = [t.pct, a.pd[1], a.pd[2]]; } t.dur = m; if (d) rebase(p, t, q); if (t.af != null) delete t.af; if (t.splits) t.splits = t.splits.filter(s => s[0] < m);
  }
  /* 着手後に率を変えると、終わった分は元の率のまま残し、残りだけ新しい率にする */
  function reUnit(t, a, u) { const d = doneOf(t); if (!d || (a.o || 0) >= d - 1e-6) a.u = u; else cutAt(t, a, d).u = u; }
  /* 作業時間を決める。担当がいなければ false、終わった分より少なければ 0 を返して何も変えない */
  function setWork(p, t, m) {
    const d0 = doneOf(t), W = t.asg.filter(a => isW(p, a)), q = t.pct / 100, was = W.reduce((s, a) => { const g = asgW(t, a); return s + g.w(d0 - g.o0); }, 0); if (!sumU(workRes(p, t))) return false;
    const ot = W.reduce((s, a) => s + (a.ot || 0), 0), od = W.reduce((s, a) => s + (a.ot || 0) * froT(t, a, q), 0), past = t.pct < 100 && t.hw != null ? t.hw : was + od, rem = m - past - (ot - od); if (t.pct >= 100 && t.hw != null) return 0; /* 終わった作業の手入力の実績は、実績の欄からだけ直す */ if (rem < -0.5 || ((d0 || t.hw != null) && rem < 1)) return 0;
    seal(t); const w = workRes(p, t), u = sumU(w), d = doneOf(t);
    if (t.type === 'dur') { const W1 = remW(p, t, t.dur, w); if (!(W1 > 0)) return false; const k = rem / W1; for (const a of w.slice()) reUnit(t, a, a.u * k); } else setRem(p, t, daysFor(p, t, rem)); return true;
  }
  /* 量を変えても、使った分は変えない（使った量より少なくはできない） */
  function reAmount(h, q, was, now) { if (!(q > 0 && q < 1) || !was) return true; const f = fr(h, q) * was / now; if (!(f <= 1 + 1e-9)) return false; h.q0 = q; h.qf = Math.min(1, f); return true; }
  function setUnits(p, t, a, u) {
    const w = isW(p, a); if (!w) { const r = p.res.find(x => x.id === a.r), v = x => r && r.kind === 'mat' ? x * (r.rate || 0) + (r.use || 0) || x : x; if (!reAmount(a, t.pct / 100, v(a.u), v(u))) return 0; a.u = u; return true; } if (t.pct >= 100) { a.u = u; return true; } seal(t); if (!live(a) || !t.asg.includes(a)) a = t.asg.find(x => x.r === a.r && live(x)); if (!a) return false; const before = remW(p, t, t.dur); reUnit(t, a, u);
    if (t.type !== 'dur' && t.pct < 100) { const s = sumU(workRes(p, t)); if (s > 0 && before > 0) setRem(p, t, daysFor(p, t, before)); } return true;
  }
  /* 残業は担当ごとの合計で持つ。v はその合計（分） */
  const otOf = (t, a) => t.asg.reduce((s, x) => s + (x.r === a.r && !x.dn ? x.ot || 0 : 0), 0);
  function setOT(t, a, v) { const q = t.pct / 100, L = t.asg.filter(x => x.r === a.r && !x.dn), act = doneOf(t) ? L.reduce((s, x) => s + (x.ot || 0) * froT(t, x, q), 0) : 0; if (v < act - 0.5) return 0; for (const x of L) { delete x.ot; delete x.oq; delete x.of; } if (!v) return true; const on = L[0] || a; on.ot = v; if (doneOf(t)) { on.oq = q; on.of = Math.min(1, act / v); } return true; }
  function setFix(t, v) { if (v && !t.fix && doneOf(t)) { t.q0 = t.pct / 100; t.qf = 0; } if (!v && t.fix && doneOf(t) && fr(t, t.pct / 100) > 0) return 0; if (v && t.fix && !reAmount(t, t.pct / 100, t.fix, v)) return 0; if (v) t.fix = v; else delete t.fix; return true; }
  /* 配分の形を変える。始まっている作業では、残りの分だけに使う */
  function setCT(t, a, k) { const d = doneOf(t), v = d ? rateOf(a.ct && (a.o || 0) < d - 1e-6 ? Object.assign({}, a, { cs: segC(a)[0] + (segC(a)[1] - segC(a)[0]) * (d - (a.o || 0)) / (t.dur - (a.o || 0)) }) : a) : a.u; if (d && (a.o || 0) < d - 1e-6) a = cutAt(t, a, d); if (k) a.ct = k; else delete a.ct; delete a.cs; delete a.ce; a.u = v; } // 残りの作業時間の合計は変えない
  const settle = (a, q, t) => { if (a.dn) return; const f = frU(t, a, q), g = froT(t, a, q); a.dn = 1; a.uf = f; if (a.ot) { a.ot0 = a.ot; a.ot *= g; } }, unsettle = (a, q) => { if (!a.dn) return; if (q > 0 && q < 1) { a.q0 = q; a.qf = a.uf; if (a.ot0) { a.oq = q; a.of = a.ot / a.ot0; } } delete a.dn; delete a.uf; if (a.ot0) { a.ot = a.ot0; delete a.ot0; } };
  /* 担当を足す。外したばかりの担当を戻すときは元の割り当てに戻し、終わった作業には past を付けたときだけ実績を足す。何も変えなければ false */
  function assign(p, t, rid, u, past) {
    if (t.asg.some(a => a.r === rid && live(a))) return false; seal(t); const r = p.res.find(x => x.id === rid), wk = r && r.kind === 'work', had = sumU(workRes(p, t)), hadW = remW(p, t, t.dur), full = t.pct >= 100, d = full ? t.dur : doneOf(t);
    const old = d ? t.asg.find(a => a.r === rid && a.e != null && Math.abs(a.e - d) < 1e-6 && (full || (wk ? Math.abs(a.u - u) < 1e-9 && !a.ct : a.u === u || !u))) : null; let a; const back = !full && d && wk ? t.asg.find(x => x.r === rid && x.un && Math.abs(x.un.u - u) < 1e-9 && Math.abs(x.e - d) < 1e-6) : null;
    if (back) { a = Object.assign({ r: rid, o: d, nu: 1 }, back.un); if (a.ce == null) delete a.ce; delete back.un; for (const x of t.asg) if (x.r === rid) unsettle(x, t.pct / 100); t.asg.splice(t.asg.indexOf(back) + 1, 0, a); }
    else if (old) { a = old; if (!wk && a.q1 != null && !full) { a.q0 = t.pct / 100; a.qf = a.q1; } delete a.e; delete a.q1; for (const x of t.asg) if (x.r === rid) unsettle(x, t.pct / 100); if (full && !a.cs) delete a.ce; } else { if (full && !past) return false; a = { r: rid, u }; if (!full && d) { if (wk) a.o = d; a.q0 = t.pct / 100; a.qf = 0; } t.asg.push(a); }
    if (wk && had && !full && t.type !== 'dur' && (t.eff || t.type === 'work')) setRem(p, t, daysFor(p, t, hadW)); return true;
  }
  function unassign(p, t, a) {
    if (typeof a === 'string') a = t.asg.find(x => x.r === a && live(x)); if (!a) return; seal(t); if (!live(a)) a = t.asg.find(x => x.r === a.r && live(x)) || a; const w = workRes(p, t), had = sumU(w), hadW = remW(p, t, t.dur, w), full = t.pct >= 100, d = full ? t.dur : doneOf(t), was = w.includes(a), rt = rateOf(a), q = t.pct / 100; // 完了後に外しても実績は残す
    if (was && d) for (const x of t.asg) if (x.r === a.r && (x !== a || (a.o || 0) < d - 1e-6)) { settle(x, q, t); if (x !== a && a.ct && x.e != null && Math.abs(x.e - (a.o || 0)) < 1e-6 && Math.abs(x.e - d) < 1e-6) x.un = { u: a.u, ct: a.ct, cs: a.cs, ce: a.ce }; }
    if (was && d && (a.o || 0) < d - 1e-6) a.e = d; else if (!was && d && live(a) && fr(a, q) > 0) { const f = fr(a, q); a.e = d; if (f < 1) a.q1 = f; } else t.asg = t.asg.filter(x => x !== a);
    if (was && had > rt && !full && t.type !== 'dur' && (t.eff || t.type === 'work')) setRem(p, t, daysFor(p, t, hadW));
  }
  /* at=状況報告の時刻。つながりのために空けた期間は、at までに明けていて、その後の作業が進んだものだけを実績にする。これからの分は計算し直せるように残す */
  function setPct(t, o, v, at) {
    v = Math.max(0, Math.min(100, Math.round(v * 100) / 100)); return setPctX(t, o, v, at);
  }
  function setPctX(t, o, v, at) {
    if (!v && !t.pct && t.as == null && t.af == null) { t.pct = 0; return; } // 未着手のままなら、途中からの参加などの計画に触れない
    const old = t.pct, full = v >= 100, d1 = full ? Infinity : t.dur * v / 100, c = o.cal; let planned = false; if (v > 0 && v >= old && t.as != null) {
      if (old > 0 && o.xs) { let sum = 0; const own = t.splits || [], keep = []; for (const s of o.xs) { if (s[0] >= d1 - 1e-6) continue; const gone = full || at == null || !c || c.next(c.add(o.s, s[0] + sum + s[1])) < at; sum += s[1]; if (gone) keep.push(s.slice()); else keep.push(...own.filter(x => Math.abs(x[0] - s[0]) < 1e-6)); } t.splits = keep.concat(own.filter(s => s[0] >= d1 - 1e-6)); if (!t.splits.length) delete t.splits; }
      if (!old && o.hs && !(t.rs > o.hs) && (at == null || full || at > o.hs)) t.rs = o.hs, planned = true; else if (!old && t.rs != null && at != null && at > t.rs) planned = true; }
    if (v !== t.pct) for (const a of t.asg) delete a.pd; t.pct = v;
    if (v > 0 && t.rs != null) { // 始めてから止めていた作業：再開日を過ぎていれば全部を再開日から、まだなら終わった分を実績の開始から置く
      if (t.as != null && c && t.rs > t.as && t.dur > 1) { const d = full || planned ? 0.01 : t.dur * v / 100, b = (t.splits || []).filter(s => s[0] < d), g = c.between(c.add(t.as, d + b.reduce((q, s) => q + s[1], 0)), t.rs); if (g > 0 && d < t.dur) t.splits = b.concat([[d, g]], (t.splits || []).filter(s => s[0] > d)); } delete t.rs; }
    if (v > 0 && t.as == null) t.as = o.s; if (v === 0) { delete t.as; delete t.af; const join = new Map(); for (const a of t.asg) if (!join.has(a.r)) join.set(a.r, a.o && !a.nu && a.q0 == null ? a.o : 0); t.asg = t.asg.filter(live); delete t.q0; delete t.qf; for (const a of t.asg) for (const k of ['o', 'cs', 'ce', 'q0', 'qf', 'nu', 'un', 'dn', 'uf', 'ot0', 'oq', 'of', 'pd']) delete a[k]; for (const a of t.asg) if (join.get(a.r)) a.o = join.get(a.r); }
    if (v >= 100) { if (t.af == null) t.af = o.f; } else delete t.af;
  }
  /* 実績の開始・終了から、実際にかかった期間を求めて反映する */
  function fitActual(t, c) { if (t.as == null || t.af == null || !t.dur) return; let tot = c.between(t.as, t.af), g = 0; for (const s of t.splits || []) if (s[0] < tot - g) g += s[1]; const n = tot - g; if (n > 0) t.dur = Math.round(n); if (t.splits) t.splits = t.splits.filter(s => s[0] < t.dur); }
  /* 開始日を動かす。締切側の制約は残し、「この日より前に始めない」だけを足す */
  function moveStart(t, x) { delete t.lvl; if (t.manual) { t.ms = x; return; } if (t.con === 'ASAP' || t.con === 'ALAP' || t.con === 'SNET') { t.con = 'SNET'; t.cd = x; delete t.rs; } else if (t.con === 'MSO') { t.cd = x; delete t.rs; } else t.rs = x; }
  /* 終了日を動かしたときの期間。中断は残す */
  function durTo(t, c, s, f) { const tot = c.between(s, f); let g = 0; for (const x of (t.splits || []).slice().sort((a, b) => a[0] - b[0])) if (x[0] < tot - g - x[1]) g += x[1]; return Math.max(0, tot - g); }
  /* 依存を足すと循環するか */
  function wouldCycle(p, predId, succId) {
    const sc = tree(p), idx = new Map(p.tasks.map((t, i) => [t.id, i])), a = idx.get(predId), b = idx.get(succId);
    if (a == null || b == null || a === b) return true;
    const anc = (x, y) => { for (let k = sc.par[y]; k >= 0; k = sc.par[k]) if (k === x) return true; return false; }; if (anc(a, b) || anc(b, a)) return true;
    const q = JSON.parse(JSON.stringify(p)); q.tasks[b].preds.push({ id: predId, t: 'FS', lag: 0 }); return schedule(q).cyc.length > 0;
  }
  /* 状況報告日より前に残っている作業を、報告日以降へ送る */
  function reschedule(p, sc, at, only) {
    let k = 0;
    p.tasks.forEach((t, i) => {
      const o = sc.R[i]; if (o.sum || o.off || t.pct >= 100 || t.manual || (only && !only.has(t.id))) return; const from = Math.min(...sc.cals[i].map(c => c.next(at))); // 再開できる時刻は、その作業の稼働日で決める
      if (!t.pct) { if (o.s < from && (t.as == null || !(t.rs >= from))) { t.rs = from; k++; } return; } // もとの制約は残し、再開日だけを別に持つ
      const done = Math.round(t.dur * t.pct / 100), c = sc.cals[i][0], sp = t.splits || [], before = sp.filter(s => s[0] < done), here = sp.filter(s => s[0] === done), later = sp.filter(s => s[0] > done);
      const pd = t.asg.filter(a => pdOK(t, a)).map(a => a.pd[2])[0], e = pd != null ? pd : c.add(o.s, done + before.reduce((a, s) => a + s[1], 0)); if (pd != null && c.next(pd) >= from) return; const g = c.between(e, from), old = here.reduce((a, s) => a + s[1], 0); if (g > old && done > 0 && done < t.dur) { t.splits = before.concat([[done, g]], later); k++; }
    }); return k;
  }
  /* 予定どおり進んだものとして達成率を入れる */
  function asPlanned(p, sc, at, only) {
    p.tasks.forEach((t, i) => { const o = sc.R[i]; if (o.sum || o.off || (only && !only.has(t.id)) || (t.as != null && !t.pct && at <= o.s)) return; let v; if (at >= o.f) v = 100; else if (at <= o.s) v = 0; else v = -1; if (!v && t.as != null) return; if (v >= 0) return setPct(t, o, v, at); if (t.dur < 2) return;
      const c0 = sc.cals[i][0], W = t.asg.filter(a => (sc.resBy.get(a.r) || {}).kind === 'work'); if (!t.el && !(t.cal && t.ign) && (sc.cals[i].length > 1 || W.some(a => sc.calOf(t, sc.resBy.get(a.r)) !== c0))) { let all = 0, now = 0; const D = W.map(a => { let m = 0; const g = asgW(t, a); allocDays(sc, i, a, (d, x, iv) => { for (const z of iv) m += Math.max(0, Math.min(z[1], at) - z[0]); }); all += g.w(g.len); now += g.w(m); return [a, m]; }); if (all > 0) { if (now < 0.5) return; setPctX(t, o, Math.max(0.01, Math.min(99.99, now / all * 100)), at); for (const [a, m] of D) if (t.asg.includes(a)) a.pd = [t.pct, m, at]; return; } } // 担当ごとに休みが違う作業は、担当ごとの予定を報告の時刻まで積み上げる
      const m = Math.min(t.dur - 1, Math.round(t.dur * plannedPct(sc, i, at, { s: o.s, f: o.f, g: segments(sc, i) }))); if (m < 1) return; setPctX(t, o, m / t.dur * 100, at); }); // 達成率は丸めず、終わった分数どおりに持つ
  }

  /* ---------- 計算式の列 ----------
     [列名]、数字、"文字"、+ - * / &、= <> < <= > >=、IF ROUND ABS MIN MAX が使える。eval は使わない */
  function formula(src) {
    const tk = [], re = /\s*(?:(\d+(?:\.\d+)?)|"([^"]*)"|\[([^\]]+)\]|([A-Za-z]+)|(<>|<=|>=|[-+*\/&=<>(),]))/y; let i = 0; src = z2h(src).trim().replace(/^=/, ''); while (i < src.length) { re.lastIndex = i; const m = re.exec(src); if (!m) throw new Error('「' + src.slice(i, i + 8) + '」を読み取れません'); i = re.lastIndex; tk.push(m[1] != null ? ['n', +m[1]] : m[2] != null ? ['s', m[2]] : m[3] != null ? ['f', m[3].trim()] : m[4] ? ['w', m[4].toUpperCase()] : ['o', m[5]]); if (!src.slice(i).trim()) break; }
    let k = 0; const at = v => tk[k] && tk[k][0] === 'o' && tk[k][1] === v, need = v => { if (!at(v)) throw new Error('「' + v + '」が足りません'); k++; }, N = v => typeof v === 'number' ? v : v === '' || v == null ? 0 : isNaN(+v) ? NaN : +v, refs = [];
    const FN = { IF: [3, (g, a) => a[0](g) ? a[1](g) : a[2](g)], ROUND: [2, (g, a) => { const p = Math.pow(10, N(a[1](g))); return Math.round(N(a[0](g)) * p) / p; }], ABS: [1, (g, a) => Math.abs(N(a[0](g)))], MIN: [0, (g, a) => Math.min(...a.map(f => N(f(g))))], MAX: [0, (g, a) => Math.max(...a.map(f => N(f(g))))] };
    const atom = () => { const t = tk[k++]; if (!t) throw new Error('式が途中で終わっています'); if (t[0] === 'n' || t[0] === 's') return () => t[1]; if (t[0] === 'f') { refs.push(t[1]); return g => g(t[1]); } if (t[0] === 'w') { const f = FN[t[1]]; if (!f) throw new Error(t[1] + ' は使えません'); need('('); const a = []; if (!at(')')) do a.push(cmp()); while (at(',') && ++k); need(')'); if ((f[0] && a.length !== f[0]) || !a.length) throw new Error(t[1] + ' の中身の数が違います'); return g => f[1](g, a); } if (t[1] === '(') { const e = cmp(); need(')'); return e; } if (t[1] === '-') { const e = atom(); return g => -N(e(g)); } throw new Error('「' + t[1] + '」の位置が違います'); };
    const bin = (next, ops) => () => { let l = next(); while (tk[k] && tk[k][0] === 'o' && ops[tk[k][1]]) { const f = ops[tk[k++][1]], a = l, b = next(); l = g => f(a(g), b(g)); } return l; };
    const mul = bin(atom, { '*': (a, b) => N(a) * N(b), '/': (a, b) => N(b) ? N(a) / N(b) : '' }), add = bin(mul, { '+': (a, b) => N(a) + N(b), '-': (a, b) => N(a) - N(b), '&': (a, b) => String(a) + String(b) }), two = f => (a, b) => typeof a === 'string' && typeof b === 'string' ? f(a, b) : f(N(a), N(b)), cmp = bin(add, { '=': two((a, b) => a === b), '<>': two((a, b) => a !== b), '<': two((a, b) => a < b), '<=': two((a, b) => a <= b), '>': two((a, b) => a > b), '>=': two((a, b) => a >= b) });
    const e = cmp(); if (k < tk.length) throw new Error('「' + tk[k][1] + '」の位置が違います'); return { refs, run: g => { const v = e(g); return v === true ? 'はい' : v === false ? 'いいえ' : typeof v === 'number' && !isFinite(v) ? '' : v; } };
  }

  /* ---------- 同時に変えた2つの内容を合わせる ----------
     base=最後に保存した共通の内容。タスク・資源の単位で、片方だけが変えたものは両方採る。同じものを両方が変えていたら clash に入れる */
  function merge(base, mine, theirs) {
    const J = JSON.stringify, out = JSON.parse(J(theirs)), clash = [], order = p => J(p.tasks.map(t => [t.id, t.lv])), B = new Map(base.tasks.map(t => [t.id, t])), M = new Map(mine.tasks.map(t => [t.id, t])), T = new Map(theirs.tasks.map(t => [t.id, t]));
    if (order(base) !== order(mine) && order(base) !== order(theirs)) return { clash: ['タスクの追加・削除・並べ替えを両方で行っています'] };
    if (order(base) !== order(mine)) out.tasks = JSON.parse(J(mine.tasks)); // 並びは変えた側に合わせる
    for (const t of out.tasks) { const b = B.get(t.id), m = M.get(t.id), h = T.get(t.id); if (!b || !m || !h) continue; for (const k of new Set([...Object.keys(m), ...Object.keys(h), ...Object.keys(b)])) { const x = J(b[k]), y = J(m[k]), z = J(h[k]), v = y === x ? h[k] : z === x || z === y ? m[k] : undefined; if (y !== x && z !== x && y !== z) { if (k !== 'cl') clash.push(h.name + '（' + k + '）'); continue; } if (v === undefined) delete t[k]; else t[k] = JSON.parse(J(v)); } }
    for (const id of B.keys()) if ((!M.has(id) && T.has(id) && J(B.get(id)) !== J(T.get(id))) || (!T.has(id) && M.has(id) && J(B.get(id)) !== J(M.get(id)))) clash.push(B.get(id).name + '（片方で削除、片方で変更）');
    for (const k of new Set([...Object.keys(mine), ...Object.keys(theirs)])) { if (k === 'tasks' || k === 'saved') continue; const x = J(base[k]), y = J(mine[k]), z = J(theirs[k]); if (k === 'nextId') { out.nextId = Math.max(mine.nextId, theirs.nextId); continue; } if (y !== x && z !== x && y !== z) clash.push({ res: '資源', cals: 'カレンダー', name: 'プロジェクト名', fields: '自作の項目' }[k] || '設定（' + k + '）'); else if (y !== x) out[k] = JSON.parse(J(mine[k])); } if (!clash.length) { // 合わせた結果が工程として成り立つかを確かめる
      const cy = q => { const z = schedule(q); return z.cyc.map(([a, b]) => q.tasks[b].name + ' → ' + q.tasks[a].name); }, rel = q => { const z = tree(q), ix = new Map(q.tasks.map((t, i) => [t.id, i])), o = []; q.tasks.forEach((t, i) => { for (const l of t.preds) { const a = ix.get(l.id); if (a == null) { o.push(t.name + 'の先行が見つからない'); continue; } for (let k = z.par[i]; k >= 0; k = z.par[k]) if (k === a) o.push('親子の「' + q.tasks[a].name + '」と「' + t.name + '」がつながる'); for (let k = z.par[a]; k >= 0; k = z.par[k]) if (k === i) o.push('親子の「' + t.name + '」と「' + q.tasks[a].name + '」がつながる'); } if (t.asg.some(a => !q.res.some(r => r.id === a.r))) o.push(t.name + 'の担当が資源の一覧にない'); if (t.as != null && t.af != null && t.as > t.af) o.push(t.name + 'の実績の開始が終了より後'); if (z.kids[i].length && t.asg.length) o.push('まとめ「' + t.name + '」に担当が残る'); }); return o; };
      const had = new Set([...rel(mine), ...rel(theirs)]), bad = rel(out).filter(x => !had.has(x)); if (!bad.length && cy(out).length && !cy(mine).length && !cy(theirs).length) bad.push('先行関係が循環する（' + cy(out).slice(0, 2).join('、') + '）'); if (bad.length) return { clash: bad.map(x => '合わせると' + x), p: null };
    } return { clash, p: clash.length ? null : out };
  }

  /* ---------- Microsoft Project の XML ---------- */
  const X = s => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const pt = m => { const s = Math.round(m * 60); return 'PT' + Math.floor(s / 3600) + 'H' + Math.floor(s % 3600 / 60) + 'M' + s % 60 + 'S'; };
  const unpt = s => { const m = String(s || '').match(/P(?:(\d+)D)?T?(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?/); return m ? (+m[1] || 0) * DAY + (+m[2] || 0) * 60 + (+m[3] || 0) + (+m[4] || 0) / 60 : 0; };
  const CON = ['ASAP', 'ALAP', 'MSO', 'MFO', 'SNET', 'SNLT', 'FNET', 'FNLT'], CONN = { ASAP: 'できるだけ早く', ALAP: 'できるだけ遅く', MSO: '指定日に開始', MFO: '指定日に終了', SNET: '指定日以後に開始', SNLT: '指定日までに開始', FNET: '指定日以後に終了', FNLT: '指定日までに終了' }, LNK = ['FF', 'FS', 'SF', 'SS'], TYP = ['units', 'dur', 'work'], RK = ['mat', 'work', 'cost'];
  /* ユーザー設定フィールドの番号（文字列1〜30、数値1〜20、日付1〜10） */
  const XF = { text: [51, 54, 57, 60, 63, 66, 67, 68, 69, 70, 317, 318, 319, 320, 321, 322, 323, 324, 325, 326, 327, 328, 329, 330, 331, 332, 333, 334, 335, 336], num: [87, 88, 89, 90, 91, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314, 315, 316], date: [265, 266, 267, 268, 269, 270, 271, 272, 273, 274] }, XB = 188743680, XN = { text: 'Text', num: 'Number', date: 'Date' };
  /* 日ごとの作業。type 1=残り 2=実績 4=基準 */
  const phased = (e, uid, type, list) => list.map(x => '<TimephasedData>' + e('Type', type) + e('UID', uid) + e('Start', iso(x[0])) + e('Finish', iso(x[1])) + e('Unit', 2) + e('Value', pt(x[2])) + '</TimephasedData>').join('');
  /* 整数にするとき、終わっていないものを100%に、始まったものを0%にしない */
  const pct0 = v => v >= 100 ? 100 : v > 0 ? Math.max(1, Math.min(99, Math.round(v))) : 0;
  function toXML(p) {
    const sc = schedule(p), e = (k, v) => v == null || v === '' ? '' : '<' + k + '>' + X(v) + '</' + k + '>', o = [], per = sc.per, c100 = v => Math.round(v * 100);
    const hm = m => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60) + ':00';
    const exc = (a, name) => '<Exception>' + e('EnteredByOccurrences', 0) + '<TimePeriod>' + e('FromDate', dayISO(a.f) + 'T00:00:00') + e('ToDate', dayISO(a.t) + 'T23:59:00') + '</TimePeriod>' + e('Occurrences', a.t - a.f + 1) + e('Name', a.name || name) + e('Type', 1) + e('DayWorking', a.on ? 1 : 0) + (a.sh || '') + '</Exception>';
    const y0 = dayParts(dayOf(sc.tot.s)).y - 1, y1 = dayParts(dayOf(sc.tot.f)).y + 2;
    o.push('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Project xmlns="http://schemas.microsoft.com/project">', e('SaveVersion', 14), e('Name', p.name + '.xml'), e('Title', p.name), e('Manager', p.manager), e('ScheduleFromStart', p.from === 'finish' ? 0 : 1), e('StartDate', iso(p.from === 'finish' ? sc.tot.s : sc.pc.next(p.start * DAY + (p.st || 0)))), e('FinishDate', iso(p.from === 'finish' ? sc.pc.prev(p.finish * DAY + DAY) : sc.tot.f)), e('CriticalSlackLimit', p.critSlack || 0), e('CurrencyDigits', 0), e('CurrencySymbol', p.yen || '¥'), e('CurrencyCode', 'JPY'));
    const cid = new Map(p.cals.map((c, i) => [c.id, i + 1]));
    o.push(e('CalendarUID', cid.get(p.cal)), e('DefaultStartTime', hm(sc.pc.open)), e('DefaultFinishTime', hm(sc.pc.close)), e('MinutesPerDay', per), e('MinutesPerWeek', per * 5), e('DaysPerMonth', 20), e('StatusDate', p.status != null ? iso(p.status * DAY + sc.pc.close) : null), '');
    const fx = []; { const k = { text: 0, num: 0, date: 0 }; for (const f of p.fields) { if (!XF[f.type]) continue; const n = XF[f.type][k[f.type]++]; if (n) fx.push([f, String(XB + n), XN[f.type] + k[f.type]]); } }
    if (fx.length) o.push('<ExtendedAttributes>' + fx.map(x => '<ExtendedAttribute>' + e('FieldID', x[1]) + e('FieldName', x[2]) + e('Alias', x[0].name) + '</ExtendedAttribute>').join('') + '</ExtendedAttributes>'); o.push('<Calendars>');
    for (const c of p.cals) {
      const wts = sh => '<WorkingTimes>' + sh.map(s => '<WorkingTime>' + e('FromTime', hm(s[0])) + e('ToTime', hm(s[1])) + '</WorkingTime>').join('') + '</WorkingTimes>';
      o.push('<Calendar>', e('UID', cid.get(c.id)), e('Name', c.name), e('IsBaseCalendar', 1), e('BaseCalendarUID', -1), '<WeekDays>' + c.week.map((w, i) => '<WeekDay>' + e('DayType', i + 1) + e('DayWorking', w ? 1 : 0) + (w ? wts((c.ws && c.ws[i]) || c.shifts) : '') + '</WeekDay>').join('') + '</WeekDays>');
      const days = {}; for (let y = y0; y <= y1; y++) { if (c.ny) for (const x of [[1, 1], [1, 2], [1, 3], [12, 29], [12, 30], [12, 31]]) days[ymd(y, x[0], x[1])] = '年末年始'; if (c.jp) Object.assign(days, holidays(y)); }
      for (const x of c.ex || []) for (let d = x.f; d <= x.t; d++) delete days[d];
      const xs = Object.keys(days).map(Number).sort((a, b) => a - b).filter(d => c.week[(d + 6) % 7]).map(d => exc({ f: d, t: d, name: days[d] })).concat((c.ex || []).map(x => exc(Object.assign({}, x, { sh: x.on ? wts(x.sh || c.shifts) : '' }), '例外')));
      if (xs.length) o.push('<Exceptions>' + xs.join('') + '</Exceptions>'); o.push('</Calendar>');
    }
    let cn = p.cals.length + 1; const rcal = new Map();
    for (const r of p.res) if (r.kind === 'work') { rcal.set(r.id, cn); o.push('<Calendar>', e('UID', cn++), e('Name', r.name), e('IsBaseCalendar', 0), e('BaseCalendarUID', cid.get(r.cal) || cid.get(p.cal)), (r.vac || []).length ? '<Exceptions>' + r.vac.map(v => exc(v, '休み')).join('') + '</Exceptions>' : '', '</Calendar>'); }
    o.push('</Calendars><Tasks>');
    const doneM = t => t.dur * t.pct / 100, stopAt = i => { let d = doneM(p.tasks[i]); const c = sc.cals[i][0]; for (const g of segments(sc, i)) { const m = c.between(g[0], g[1]); if (d <= m + 1e-6) return c.add(g[0], d); d -= m; } return sc.R[i].f; }, resumeAt = i => { const x = stopAt(i); for (const g of segments(sc, i)) if (g[1] > x) return Math.max(g[0], x); return x; };
    p.tasks.forEach((t, i) => {
      const r = sc.R[i], own = p.cals.find(c => c.id === t.cal);
      o.push('<Task>', e('UID', t.id), e('ID', i + 1), e('Name', t.name), e('Active', t.off ? 0 : 1), e('Manual', t.manual ? 1 : 0), e('Type', TYP.indexOf(t.type)), e('IsNull', 0), e('WBS', r.wbs), e('OutlineNumber', r.wbs), e('OutlineLevel', t.lv + 1), e('Priority', t.prio), e('Start', iso(r.s)), e('Finish', iso(r.f)), e('Duration', pt(r.dur)));
      if (t.manual) o.push(e('ManualStart', iso(r.s)), e('ManualFinish', iso(r.f)), e('ManualDuration', pt(r.dur)));
      o.push(e('DurationFormat', t.el ? 8 : 7), e('Work', pt(r.work)), !r.sum && t.pct > 0 && t.pct < 100 ? e('Stop', iso(stopAt(i))) + e('Resume', iso(sc.cals[i][0].next(resumeAt(i)))) : '', e('EffortDriven', t.eff ? 1 : 0), e('Milestone', r.ms ? 1 : 0), e('Summary', r.sum ? 1 : 0), e('Critical', r.crit ? 1 : 0), e('FixedCost', c100(t.fix || 0)), e('FixedCostAccrual', 3), e('PercentComplete', pct0(r.pct)), e('PercentWorkComplete', pct0(r.work > 0 ? r.aw / r.work * 100 : r.pct)), e('Cost', c100(r.cost)));
      if (r.sum) o.push(e('ActualCost', c100(r.ac)), e('ActualWork', pt(r.aw)), e('RemainingCost', c100(r.cost - r.ac)), e('RemainingWork', pt(Math.max(0, r.work - r.aw))));
      if (!r.sum) o.push(e('ActualStart', t.as != null ? iso(t.as) : null), e('ActualFinish', t.af != null ? iso(t.af) : null), e('ActualDuration', pt(t.dur * t.pct / 100)), e('ActualCost', c100(r.ac)), e('ActualWork', pt(r.aw)), e('RemainingDuration', pt(t.dur * (1 - t.pct / 100))), e('RemainingCost', c100(r.cost - r.ac)), e('RemainingWork', pt(Math.max(0, r.work - r.aw))));
      o.push(e('ConstraintType', CON.indexOf(t.con)), e('CalendarUID', own ? cid.get(own.id) : -1), e('ConstraintDate', t.cd != null && t.con !== 'ASAP' && t.con !== 'ALAP' ? iso(t.cd) : null), e('Deadline', t.dl != null ? iso(t.dl) : null), e('LevelingDelay', Math.round((r.pd || 0) * 10)), e('LevelingDelayFormat', 8), e('IgnoreResourceCalendar', own && t.ign ? 1 : 0), e('Notes', t.note), t.phy != null ? e('PhysicalPercentComplete', Math.round(t.phy)) + e('EarnedValueMethod', 1) : '');
      for (const l of t.preds) if (sc.idx.has(l.id)) o.push('<PredecessorLink>', e('PredecessorUID', l.id), e('Type', LNK.indexOf(l.t)), e('CrossProject', 0), e('LinkLag', l.lag * 10), e('LagFormat', l.el ? 8 : 7), '</PredecessorLink>');
      for (const x of fx) { const v = (t.cf || {})[x[0].id]; if (v != null && v !== '') o.push('<ExtendedAttribute>', e('FieldID', x[1]), e('Value', x[0].type === 'date' ? dayISO(v) + 'T08:00:00' : v), '</ExtendedAttribute>'); }
      for (const k in t.bl || {}) { const b = t.bl[k]; o.push('<Baseline>', e('Number', k), e('Start', iso(b.s)), e('Finish', iso(b.f)), e('Duration', pt(b.d)), e('DurationFormat', 7), e('Work', pt(b.w)), e('Cost', c100(b.c)), '</Baseline>'); }
      o.push('</Task>');
    });
    const ru = new Map(), used = new Set(); for (const r of p.res) if (r.xu > 0 && !used.has(r.xu)) { ru.set(r.id, r.xu); used.add(r.xu); } { let k = 1; for (const r of p.res) if (!ru.has(r.id)) { while (used.has(k)) k++; ru.set(r.id, k); used.add(k); } } o.push('</Tasks><Resources>');
    p.res.forEach((r, i) => o.push('<Resource>', e('UID', ru.get(r.id)), e('ID', i + 1), e('Name', r.name), e('Type', RK.indexOf(r.kind)), e('IsNull', 0), e('MaterialLabel', r.kind === 'mat' ? r.unit : null), e('Group', r.group), r.kind === 'work' ? e('MaxUnits', r.max) : '', r.kind === 'cost' ? '' : e('StandardRate', r.rate || 0) + e('StandardRateFormat', r.kind === 'mat' ? 8 : 2) + (r.kind === 'work' ? e('OvertimeRate', r.ot != null && r.ot !== '' ? r.ot : r.rate || 0) + e('OvertimeRateFormat', 2) : '') + e('CostPerUse', c100(r.use || 0)), e('CalendarUID', rcal.get(r.id) || -1), e('IsCostResource', r.kind === 'cost' ? 1 : 0), (r.rates || []).length ? '<Rates>' + [{ f: 0, rate: r.rate || 0 }].concat(r.rates.slice().sort((a, b) => a.f - b.f)).map((x, k, l) => '<Rate>' + e('RatesFrom', k ? dayISO(x.f) + 'T00:00:00' : '1984-01-01T00:00:00') + e('RatesTo', l[k + 1] ? dayISO(l[k + 1].f) + 'T00:00:00' : '2049-12-31T23:59:00') + e('RateTable', 0) + e('StandardRate', x.rate) + e('StandardRateFormat', r.kind === 'mat' ? 8 : 2) + e('OvertimeRate', r.ot || 0) + e('OvertimeRateFormat', 2) + e('CostPerUse', c100(r.use || 0)) + '</Rate>').join('') + '</Rates>' : '', '</Resource>'));
    o.push('</Resources><Assignments>'); let an = 1;
    p.tasks.forEach((t, i) => {
      const r = sc.R[i]; if (r.sum) return; const done = doneM(t), cut_ = t.pct > 0 && t.pct < 100 ? stopAt(i) : t.pct >= 100 ? Infinity : -Infinity, c0 = sc.cals[i][0], split = (r.xs || t.splits || []).length > 0 || sc.held(t), bg = t.bl && t.bl[0] && t.bl[0].q && t.bl[0].q.length ? t.bl[0].q : null, by = new Map(), au = t.asg.reduce((x, a) => { const q = sc.resBy.get(a.r); if (!q || q.kind !== 'work') return x; const g = asgW(t, a); return x + g.w(g.len) + (a.ot || 0); }, 0);
      for (const a of t.asg) { if (!by.has(a.r)) by.set(a.r, []); by.get(a.r).push(a); }
      const days = (c, a, b, u) => { const m = new Map(); c.spans(a, b, (d, x, y) => { const z = m.get(d); if (z) { z[1] = y; z[2] += (y - x) * u; } else m.set(d, [x, y, (y - x) * u]); }); return [...m.values()]; };
      const naive = t.asg.reduce((x, a) => { const q = sc.resBy.get(a.r); if (!q || q.kind !== 'work') return x; const g = asgW(t, a); return x + g.w(doneA(t, a, g)) + (a.ot || 0) * froT(t, a, t.pct / 100); }, 0), hk = t.hw != null && naive > 0 ? t.hw / naive : 1; // 手で直した実績は、担当と日ごとの実績にも同じ割合で配る
      /* 担当ごとの基準（合計と日別） */
      const baseTp = (b0, rid, uid_) => { const x = b0.a.find(z => z.r === rid); if (!x) return ['', '']; const l = [], c = []; let w = 0, m = 0; for (const z of x.q) for (let n = 0; n < z[1]; n++) { const d = (z[0] + n) * DAY, x0 = Math.max(d, b0.s), x1 = Math.max(d + 1, Math.min(d + DAY, b0.f)); if (z[2] > 0) l.push([x0, x1, z[2]]); if (z[3] > 0) c.push([x0, x1, z[3]]); w += z[2]; m += z[3]; } return ['<Baseline>' + e('Number', 0) + e('Start', iso(b0.s)) + e('Finish', iso(b0.f)) + e('Work', pt(w)) + e('Cost', c100(m)) + '</Baseline>', phased(e, uid_, 4, l) + c.map(y => '<TimephasedData>' + e('Type', 5) + e('UID', uid_) + e('Start', iso(y[0])) + e('Finish', iso(y[1])) + e('Unit', 2) + e('Value', Math.round(y[2] * 1e4) / 100) + '</TimephasedData>').join('')]; };
      const row = (rid, q, as) => {
        const uid_ = an++, wk_ = !q || q.kind === 'work', us = as.filter(a => a.e == null), u = (us.length && wk_ ? us : as).reduce((s, a) => s + a.u * (a.q1 == null ? 1 : a.q1), 0); let w = 0, aw = 0, ot = 0, ota = 0, tp = '';
        if (!q || q.kind === 'work') { for (const a of as) { const g = asgW(t, a); w += g.w(g.len) + (a.ot || 0); const oa = (a.ot || 0) * froT(t, a, t.pct / 100); aw += g.w(doneA(t, a, g)) + oa; ota += oa; ot += a.ot || 0; }
          if (split || as.length > 1 || as.some(a => a.o || a.e != null || a.ct || pdOK(t, a))) { const A = [], R_ = []; for (const a of as) { const g = []; if (q) allocDays(sc, i, a, (d, m, iv) => { for (const z of iv) g.push([z[0], z[1], m]); }); else for (const z of segments(sc, i)) c0.spans(z[0], z[1], (d, x, y) => g.push([x, y, y - x])); const cu = pdOK(t, a) ? a.pd[2] : cut_; for (const z of g) { if (z[1] <= cu) A.push(z); else if (z[0] >= cu) R_.push(z); else { const k = (cu - z[0]) / (z[1] - z[0]); A.push([z[0], cu, z[2] * k]); R_.push([cu, z[1], z[2] * (1 - k)]); } } } const S_ = l => l.sort((x, y) => x[0] - y[0]); if (hk !== 1) for (const z of A) z[2] *= hk; tp = phased(e, uid_, 1, S_(R_)) + phased(e, uid_, 2, S_(A)); }
          const wb = w; if (t.hw != null && !(naive > 0) && au > 0) { const x = t.hw * w / au; w += x; aw += x; } else if (hk !== 1) { w += aw * (hk - 1); aw *= hk; }
          if (bg && (!t.bl[0].a || !q)) { const l = [], c = [], k = au > 0 ? wb / au : 1; for (const z of bg) for (let n = 0; n < z[1]; n++) { const d = (z[0] + n) * DAY, x0 = Math.max(d, t.bl[0].s), x1 = Math.max(d + 1, Math.min(d + DAY, t.bl[0].f)), v = z[4] > 0 ? z[4] * k : z[2] * u; if (v > 0) l.push([x0, x1, v]); if (z[3] > 0) c.push([x0, x1, z[3] * k]); } tp += phased(e, uid_, 4, l) + c.map(x => '<TimephasedData>' + e('Type', 5) + e('UID', uid_) + e('Start', iso(x[0])) + e('Finish', iso(x[1])) + e('Unit', 2) + e('Value', Math.round(x[2] * 1e4) / 100) + '</TimephasedData>').join(''); } }
        const bx = q && t.bl && t.bl[0] && t.bl[0].a ? baseTp(t.bl[0], rid, uid_) : ['', '']; tp = bx[0] + tp + bx[1];
        const as_ = { s: r.s, f: r.f }; if (as.some(a => a.o || a.e != null)) { let x0 = Infinity, x1 = -Infinity; for (const a of as) allocDays(sc, i, a, (d, m, iv) => { x0 = Math.min(x0, iv[0][0]); x1 = Math.max(x1, iv[0][1]); }); if (x1 > x0) { as_.s = x0; as_.f = x1; } }
        const mat = q && q.kind === 'mat', cost = q && q.kind === 'cost'; const fz = q && q.kind !== 'work' ? as.reduce((x, a) => x + a.u * (a.q1 == null ? 1 : a.q1) * (a.e != null ? 1 : fr(a, t.pct / 100)), 0) : 0; if (mat) { w = u * 60; aw = fz * 60; }
        o.push('<Assignment>', e('UID', uid_), e('TaskUID', t.id), e('ResourceUID', q ? ru.get(rid) : -65535), e('PercentWorkComplete', q && q.kind === 'cost' ? pct0(t.pct) : pct0(w > 0 ? aw / w * 100 : t.pct)), e('ActualWork', pt(aw)), cost ? e('ActualCost', c100(fz)) + e('Cost', c100(u)) : '', ot && ota ? e('ActualOvertimeWork', pt(ota)) : '', e('Finish', iso(as_.f)), ot ? e('OvertimeWork', pt(ot)) : '', e('RemainingWork', pt(Math.max(0, w - aw))), e('Start', iso(as_.s)), e('Units', cost ? 0 : us.length === 1 && us[0].ct ? Math.round(u * 1000 / CT[us[0].ct].reduce((x, y) => x + y, 0) * 1e4) / 1e4 : u), e('Work', pt(w)), us.length === 1 && us[0].ct ? e('WorkContour', us[0].ct) : '', tp, '</Assignment>');
      };
      for (const [rid, as] of by) { const q = sc.resBy.get(rid); if (q) row(rid, q, as); } if (![...by.keys()].some(k => (sc.resBy.get(k) || {}).kind === 'work') && (split || bg) && !r.ms) row(null, null, [{ u: 1 }]);
      for (const z of t.bl && t.bl[0] && t.bl[0].a || []) if (!by.has(z.r) && sc.resBy.has(z.r)) { const u_ = an++, x = baseTp(t.bl[0], z.r, u_); o.push('<Assignment>', e('UID', u_), e('TaskUID', t.id), e('ResourceUID', ru.get(z.r)), e('Finish', iso(r.f)), e('Start', iso(r.s)), e('Units', 0), e('Work', pt(0)), x[0], x[1], '</Assignment>'); } // 基準のあとで外した担当
    });
    o.push('</Assignments></Project>'); return stampXML(o.join(''), p);
  }
  /* root: DOMParser で読んだ <Project> 要素 */
  function fromXML(root, rep) {
    { const p = root && root.localName === 'Project' && unstampXML(root); if (p) { rep = rep || {}; Object.assign(rep, { lost: [], diff: [], near: [], n: p.tasks.length, exact: true }); return p; } }
    rep = rep || {}; const lost = {}, miss = k => { lost[k] = (lost[k] || 0) + 1; };
    const ch = (n, k) => { const o = []; if (n) for (let c = n.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && c.localName === k) o.push(c); return o; };
    const tx = (n, k) => { const c = ch(n, k)[0]; return c ? c.textContent.trim() : null; }, nu = (n, k, d) => { const v = tx(n, k); return v == null || v === '' || isNaN(+v) ? d : +v; };
    if (!root || root.localName !== 'Project') throw new Error('Microsoft Project の XML ではありません');
    const sd = fromISO(tx(root, 'StartDate')), p = newProject(tx(root, 'Title') || (tx(root, 'Name') || '').replace(/\.(xml|mpp)$/i, '') || '読み込んだプロジェクト', sd == null ? 0 : dayOf(sd));
    if (sd != null && p.from !== 'finish' && sd % DAY) p.st = sd % DAY; p.manager = tx(root, 'Manager') || ''; p.yen = tx(root, 'CurrencySymbol') || '¥'; p.critSlack = nu(root, 'CriticalSlackLimit', 0);
    if (tx(root, 'ScheduleFromStart') === '0') { p.from = 'finish'; p.finish = dayOf(fromISO(tx(root, 'FinishDate'))); }
    const st = fromISO(tx(root, 'StatusDate')); if (st != null) p.status = dayOf(st);
    const mins = s => { const a = String(s).split(':'); return +a[0] * 60 + +a[1]; }, vacs = new Map(), calMap = new Map(); p.cals = [];
    const times = n => ch(ch(n, 'WorkingTimes')[0], 'WorkingTime').map(x => [mins(tx(x, 'FromTime') || '0:0'), mins(tx(x, 'ToTime') || '0:0') || 1440]).filter(x => x[1] > x[0]).sort((a, b) => a[0] - b[0]);
    const readEx = c => {
      const o = [], add = (f, t, x, tag) => { const on = tx(x, 'DayWorking') === '1', q = { f, t, name: tx(x, 'Name') || tag || '', on }; if (on) { const z = times(x); if (z.length) q.sh = z; } o.push(q); };
      for (const x of ch(ch(c, 'Exceptions')[0], 'Exception')) {
        const tp = ch(x, 'TimePeriod')[0], f = parseDay(tx(tp, 'FromDate')), t = parseDay(tx(tp, 'ToDate')), ty = nu(x, 'Type', 1); if (f == null || t == null) continue;
        if (ty === 1 || t - f < 1) add(f, t, x); else if (ty === 2) { const m = nu(x, 'Month', 0) + 1, d = nu(x, 'MonthDay', 1); for (let y = dayParts(f).y; y <= dayParts(t).y; y++) { const k = parseDay(y + '-' + m + '-' + d); if (k != null && k >= f && k <= t) add(k, k, x); } }
        else if (ty === 6) { const mask = nu(x, 'DaysOfWeek', 0), per = Math.max(1, nu(x, 'Period', 1)), w0 = f - dayParts(f).w; for (let d = f; d <= Math.min(t, f + 9000); d++) if (mask & (1 << dayParts(d).w) && Math.floor((d - w0) / 7) % per === 0) add(d, d, x); }
        else if (ty === 7) { const per = Math.max(1, nu(x, 'Period', 1)); for (let d = f; d <= Math.min(t, f + 9000); d += per) add(d, d, x); }
        else if (ty >= 3 && ty <= 5) { // 毎年・毎月の「第2月曜」「15日」など
          const it = nu(x, 'MonthItem', 3), ps = nu(x, 'MonthPosition', 0), per = ty === 3 ? 12 : Math.max(1, nu(x, 'Period', 1)), a0 = dayParts(f), hit = w => it === 0 || (it === 1 ? w > 0 && w < 6 : it === 2 ? w === 0 || w === 6 : w === it - 3);
          for (let k = ty === 3 ? a0.y * 12 + nu(x, 'Month', 0) : a0.y * 12 + a0.m - 1; ; k += per) { const y = Math.floor(k / 12), m = k % 12 + 1, d0 = parseDay(y + '-' + m + '-1'); if (d0 == null || d0 > t) break; const d1 = parseDay(m === 12 ? (y + 1) + '-1-1' : y + '-' + (m + 1) + '-1'); if (ty === 4) { const d = d0 + nu(x, 'MonthDay', 1) - 1; if (d1 == null || d < d1) { if (d >= f && d <= t) add(d, d, x); } continue; } const l = []; for (let d = d0; d < d1; d++) if (hit(dayParts(d).w)) l.push(d); const d = ps >= 4 ? l[l.length - 1] : l[ps]; if (d != null && d >= f && d <= t) add(d, d, x); }
        }
        else { add(f, f, x); miss('カレンダーの特殊な繰り返し例外（初回だけ読み込み）'); }
      }
      if (!o.length) for (const w of ch(ch(c, 'WeekDays')[0], 'WeekDay')) if (tx(w, 'DayType') === '0') { const tp = ch(w, 'TimePeriod')[0], f = parseDay(tx(tp, 'FromDate')), t = parseDay(tx(tp, 'ToDate')); if (f != null && t != null) add(f, t, w); } return o; };
    for (const c of ch(ch(root, 'Calendars')[0], 'Calendar')) {
      const u = tx(c, 'UID'); if (tx(c, 'IsBaseCalendar') !== '1') { vacs.set(u, { base: tx(c, 'BaseCalendarUID'), ex: readEx(c) }); continue; }
      const week = [0, 1, 1, 1, 1, 1, 0], by = {}; let sh = null;
      for (const w of ch(ch(c, 'WeekDays')[0], 'WeekDay')) { const d = nu(w, 'DayType', 0); if (d < 1 || d > 7) continue; week[d - 1] = tx(w, 'DayWorking') === '1' ? 1 : 0; const q = times(w); if (q.length && week[d - 1]) { by[d - 1] = q; if (!sh || d === 2) sh = q; } }
      const id = 'c' + u, ws = {}; sh = sh || [[480, 720], [780, 1020]]; for (const d in by) if (JSON.stringify(by[d]) !== JSON.stringify(sh)) ws[d] = by[d]; if (ch(c, 'WorkWeeks').length) miss('期間を区切った稼働週（既定の週だけ読み込み）');
      calMap.set(u, id); const cal = { id, name: tx(c, 'Name') || 'カレンダー', week, shifts: sh, jp: false, ny: false, ex: readEx(c) }; if (Object.keys(ws).length) cal.ws = ws; p.cals.push(cal);
    }
    if (!p.cals.length) p.cals = JSON.parse(JSON.stringify([STD, SAT, H24])); p.cal = calMap.get(tx(root, 'CalendarUID')) || p.cals[0].id;
    if (!p.cals.some(c => c.week.some(Boolean))) p.cals[0].week = [0, 1, 1, 1, 1, 1, 0];
    const rm = new Map();
    for (const r of ch(ch(root, 'Resources')[0], 'Resource')) {
      const name = tx(r, 'Name'); if (!name || tx(r, 'IsNull') === '1') continue; const kind = tx(r, 'IsCostResource') === '1' ? 'cost' : RK[nu(r, 'Type', 1)] || 'work', v = vacs.get(tx(r, 'CalendarUID'));
      const q = newRes({ name, kind, max: nu(r, 'MaxUnits', 1), rate: nu(r, 'StandardRate', 0), use: nu(r, 'CostPerUse', 0) / 100, group: tx(r, 'Group') || '', unit: tx(r, 'MaterialLabel') || '', xu: nu(r, 'UID', 0) }); const otr = nu(r, 'OvertimeRate', 0); if (kind === 'work' && otr && otr !== q.rate) q.ot = otr;
      const tb = ch(ch(r, 'Rates')[0], 'Rate'); if (tb.some(x => nu(x, 'RateTable', 0) > 0 && nu(x, 'StandardRate', 0))) miss('単価表 B〜E（Aだけ読み込み）'); const ta = tb.filter(x => nu(x, 'RateTable', 0) === 0).map(x => ({ f: parseDay(tx(x, 'RatesFrom')), rate: nu(x, 'StandardRate', 0) })); if (ta.length > 1) { q.rate = (ta.find(x => x.f == null) || ta[0]).rate; q.rates = ta.filter(x => x.f != null && x.f > 0); }
      if (v) { q.vac = v.ex.filter(x => !x.on); const b = calMap.get(v.base); if (b && b !== p.cal) q.cal = b; } rm.set(tx(r, 'UID'), q); p.res.push(q);
    }
    const tm = new Map(), xf = new Map(), T0 = { 51: 'text' }; for (const k in XF) for (const v of XF[k]) T0[v] = k;
    for (const x of ch(ch(root, 'ExtendedAttributes')[0], 'ExtendedAttribute')) { const id = nu(x, 'FieldID', 0), k = T0[id - XB]; if (!k) { if (id >= XB && id < XB + 65536) miss('ユーザー設定フィールド「' + (tx(x, 'Alias') || tx(x, 'FieldName') || id) + '」'); continue; } if (tx(x, 'Formula')) miss('計算式（値だけ読み込み）'); const f = { id: 'x' + id, name: tx(x, 'Alias') || tx(x, 'FieldName') || '項目', type: k }; xf.set(id, f); p.fields.push(f); }
    let mxu = 0; for (const x of ch(ch(root, 'Tasks')[0], 'Task')) {
      if (tx(x, 'IsNull') === '1' || nu(x, 'OutlineLevel', 1) === 0 || (tx(x, 'UID') === '0' && !p.tasks.length)) continue;
      const t = newTask(p, { name: tx(x, 'Name') || '', lv: nu(x, 'OutlineLevel', 1) - 1 }); tm.set(tx(x, 'UID'), t); t._x = x; const xu = nu(x, 'UID', 0); if (xu > 0) { t.id = xu; mxu = Math.max(mxu, xu); } else t.id = -1; if (tx(x, 'IsSubproject') === '1') miss('外部のサブプロジェクト');
      for (const a of ch(x, 'ExtendedAttribute')) { const f = xf.get(nu(a, 'FieldID', 0)), v = tx(a, 'Value'); if (f && v != null && v !== '') (t.cf = t.cf || {})[f.id] = f.type === 'num' ? +v : f.type === 'date' ? parseDay(v) : v; }
      if (tx(x, 'EarnedValueMethod') === '1') t.phy = nu(x, 'PhysicalPercentComplete', 0); const df = nu(x, 'DurationFormat', 7);
      t.dur = Math.round(unpt(tx(x, 'Duration'))); if ([4, 6, 8, 10, 12, 36, 38, 40, 42, 44].includes(df)) t.el = true;
      if (tx(x, 'Milestone') === '1' && t.dur > 0) t.mile = true; if (tx(x, 'Active') === '0') t.off = true;
      t.type = TYP[nu(x, 'Type', 0)] || 'units'; t.eff = tx(x, 'EffortDriven') === '1'; t.prio = nu(x, 'Priority', 500); t.note = tx(x, 'Notes') || ''; t.fix = nu(x, 'FixedCost', 0) / 100 || undefined;
      const sum = tx(x, 'Summary') === '1'; if (sum) { t.dur = 480; delete t.mile; }
      if (!sum) { t.pct = nu(x, 'PercentComplete', 0); if (t.pct > 0 && t.pct < 100 && t.dur > 0 && tx(x, 'ActualDuration') != null) { const q = unpt(tx(x, 'ActualDuration')) / t.dur * 100; if (Math.abs(q - t.pct) < 1.01 && q > 0 && q < 100) t.pct = Math.round(q * 1e4) / 1e4; } const as = fromISO(tx(x, 'ActualStart')), af = fromISO(tx(x, 'ActualFinish')); if (t.pct > 0 || as != null) t.as = as != null ? as : fromISO(tx(x, 'Start')); if (t.pct >= 100) t.af = af != null ? af : fromISO(tx(x, 'Finish')); if (tx(x, 'Manual') === '1') { t.manual = true; t.ms = fromISO(tx(x, 'Start')); const mf = fromISO(tx(x, 'Finish')); if (mf != null && t.ms != null && mf >= t.ms) t.mf = [mf, t.ms, t.dur]; } t.con = CON[nu(x, 'ConstraintType', 0)] || 'ASAP'; if (t.con !== 'ASAP' && t.con !== 'ALAP') t.cd = fromISO(tx(x, 'ConstraintDate')); const ld = nu(x, 'LevelingDelay', 0) / 10; if (ld) t.lvl = ld; }
      const dl = fromISO(tx(x, 'Deadline')); if (dl != null) t.dl = dl; const c = calMap.get(tx(x, 'CalendarUID')); if (c) t.cal = c;
      for (const b of ch(x, 'Baseline')) { const s = fromISO(tx(b, 'Start')), f = fromISO(tx(b, 'Finish')), k = nu(b, 'Number', 0); if (s == null || f == null) { if (s != null || f != null || unpt(tx(b, 'Duration')) || unpt(tx(b, 'Work')) || nu(b, 'Cost', 0)) miss('開始か終了のない基準計画'); } else { (t.bl = t.bl || {})[k] = { s, f, d: unpt(tx(b, 'Duration')), w: unpt(tx(b, 'Work')), c: nu(b, 'Cost', 0) / 100 }; if (p.blDates[k] == null) p.blDates[k] = p.start; } }
      if (tx(x, 'IgnoreResourceCalendar') === '1' && t.cal) t.ign = true;
      if (!sum && tx(x, 'PlannerSplits')) { const q = tx(x, 'PlannerSplits').split(' ').map(v => v.split(',').map(Number)).filter(v => v[0] > 0 && v[0] < t.dur && v[1] > 0); if (q.length) t.splits = q; }
      p.tasks.push(t);
    }
    p.nextId = mxu + 1; for (const t of p.tasks) if (t.id < 0) t.id = p.nextId++;
    const info = new Map(); for (const t of p.tasks) { const x = t._x; info.set(t.id, { sp: fromISO(tx(x, 'Stop')), rs: fromISO(tx(x, 'Resume')), s: fromISO(tx(x, 'Start')), f: fromISO(tx(x, 'Finish')), ac: tx(x, 'ActualCost') == null ? null : nu(x, 'ActualCost', 0) / 100, aw: tx(x, 'ActualWork') == null ? null : unpt(tx(x, 'ActualWork')), w: tx(x, 'Work') == null ? null : unpt(tx(x, 'Work')), c: tx(x, 'Cost') == null ? null : nu(x, 'Cost', 0) / 100 }); }
    for (const t of p.tasks) { for (const l of ch(t._x, 'PredecessorLink')) { const q = tm.get(tx(l, 'PredecessorUID')); if (!q) { miss('外部プロジェクトへのつながり'); continue; } const lf = nu(l, 'LagFormat', 7), o = { id: q.id, t: LNK[nu(l, 'Type', 1)] || 'FS', lag: Math.round(nu(l, 'LinkLag', 0) / 10) }; if ([4, 6, 8, 10, 12].includes(lf)) o.el = true; if (lf === 19 || lf === 20) miss('％で指定した待ち時間（日数に換算）'); if (lf === 19 || lf === 20) o.lag = Math.round(q.dur * nu(l, 'LinkLag', 0) / 100); t.preds.push(o); } delete t._x; }
    const acts = [], dly = [], parts = [], ba = new Map(), bc = new Map(), phase = new Map(), summ = tree(p), at = new Map(p.tasks.map((t, i) => [t.id, i]));
    for (const a of ch(ch(root, 'Assignments')[0], 'Assignment')) {
      const t = tm.get(tx(a, 'TaskUID')), r = rm.get(tx(a, 'ResourceUID')); if (!t) continue; const tp = ch(a, 'TimephasedData');
      for (const x of tp) { const ty = nu(x, 'Type', 0), v = unpt(tx(x, 'Value')), s = fromISO(tx(x, 'Start')), f = fromISO(tx(x, 'Finish')); if (ty === 5 && s != null && +tx(x, 'Value') > 0) { if (!bc.has(t.id)) bc.set(t.id, new Map()); const m = bc.get(t.id); m.set(dayOf(s), (m.get(dayOf(s)) || 0) + +tx(x, 'Value') / 100); } if (v > 0 && s != null && f != null && (ty === 1 || ty === 2 || ty === 4)) { const k = t.id + (ty === 4 ? 'b' : ''); if (!phase.has(k)) phase.set(k, []); phase.get(k).push([s, f, v]); } }
      if (r && tp.some(x => /^[45]$/.test(tx(x, 'Type')))) { const m = new Map(); for (const x of tp) { const ty = nu(x, 'Type', 0), s = fromISO(tx(x, 'Start')), f = fromISO(tx(x, 'Finish')); if ((ty !== 4 && ty !== 5) || s == null || f == null || f - s > DAY) continue; const z = m.get(dayOf(s)) || [0, 0]; if (ty === 4) z[0] += unpt(tx(x, 'Value')); else z[1] += +tx(x, 'Value') / 100; m.set(dayOf(s), z); } if (m.size) { const q = []; for (const d of [...m.keys()].sort((x, y) => x - y)) { const z = m.get(d).map(v => Math.round(v * 100) / 100), l = q[q.length - 1]; if (l && l[0] + l[1] === d && l[2] === z[0] && l[3] === z[1]) l[1]++; else if (z[0] || z[1]) q.push([d, 1, z[0], z[1]]); } if (!ba.has(t.id)) ba.set(t.id, []); ba.get(t.id).push({ r: r.id, q }); } if (nu(a, 'Units', 1) === 0 && !unpt(tx(a, 'Work')) && r.kind === 'work') continue; }
      const wc = nu(a, 'WorkContour', 0); if (wc === 8) miss('日ごとに手で直した作業配分（均等として計算）'); if (nu(a, 'Delay', 0) > 0) dly.push([t, nu(a, 'Delay', 0) / 10]);
      if (!r) continue; if (summ.kids[at.get(t.id)].length) { miss('まとめタスクへの割り当て'); continue; } if (t.asg.some(q => q.r === r.id)) continue; let u = nu(a, 'Units', 1); const ot = unpt(tx(a, 'OvertimeWork'));
      if (r.kind === 'cost') u = nu(a, 'Cost', 0) / 100; else if (r.kind === 'work' && t.dur > 0 && !t.el) { let w = unpt(tx(a, 'Work')) - ot; const a0 = t.pct ? 0 : unpt(tx(a, 'ActualWork')), un = nu(a, 'Units', 1); if (a0 > 0 && Math.abs((w - a0) / t.dur - un) < Math.abs(w / t.dur - un)) w -= a0; /* 0%で手入力の実績だけがある */ if (t.pct > 0 && t.pct < 100) { const q = (w + ot - unpt(tx(a, 'ActualWork'))) / (t.dur * (1 - t.pct / 100)); if (!ot && q > 0 && Math.abs(q - un) < 0.006 && Math.abs(w / t.dur - un) > 0.006) w = un * t.dur; } /* 進行中で、実績だけを手で直したもの */ if (w > 0) u = Math.round(w / t.dur * 1e4) / 1e4; } const n = { r: r.id, u }; if (ot) n.ot = ot; { const q = t.pct / 100, f = r.kind === 'work' ? (ot ? unpt(tx(a, 'ActualOvertimeWork')) / ot : q) : r.kind === 'mat' ? (unpt(tx(a, 'Work')) ? unpt(tx(a, 'ActualWork')) / unpt(tx(a, 'Work')) : q) : (nu(a, 'Cost', 0) && tx(a, 'ActualCost') != null ? nu(a, 'ActualCost', 0) / nu(a, 'Cost', 0) : q); if (q > 0 && q < 1 && f >= 0 && f <= 1 && Math.abs(f - q) > 0.006) { if (r.kind === 'work') { n.oq = q; n.of = f; } else { n.q0 = q; n.qf = f; } } } if (r.kind === 'work' && CT[wc]) n.ct = wc; if (r.kind === 'work' && n.ct && t.pct > 0 && t.pct < 100) { const g = asgW(t, n), aw = unpt(tx(a, 'ActualWork')) - unpt(tx(a, 'ActualOvertimeWork')); if (Math.abs(g.w(t.dur * t.pct / 100) - aw) > Math.max(2, g.w(t.dur) * 0.0005) && tp.length) delete n.ct; } // 途中で率や形を変えた割り当ては、日ごとの作業から読む
      if (r.kind === 'work' && !n.ct && t.pct > 0) { const l = tp.filter(x => /^[12]$/.test(tx(x, 'Type'))).map(x => [fromISO(tx(x, 'Start')), fromISO(tx(x, 'Finish')), unpt(tx(x, 'Value'))]).filter(x => x[2] > 0 && x[1] > x[0]); const all = l.reduce((q, y) => q + y[2], 0), wk = unpt(tx(a, 'Work')) - ot; if (l.length && Math.abs(all - wk) <= Math.max(6, wk * 0.02)) parts.push([t, n, l]); } if (r.kind === 'work' && !n.ct && t.pct > 0 && t.pct < 100 && n.u > 0 && tx(a, 'ActualWork') != null) { const l = tp.filter(x => tx(x, 'Type') === '2' && unpt(tx(x, 'Value')) > 0).map(x => fromISO(tx(x, 'Finish'))); acts.push([t, n, (unpt(tx(a, 'ActualWork')) - unpt(tx(a, 'ActualOvertimeWork'))) / n.u, l.length ? Math.max(...l) : null]); } t.asg.push(n);
    }
    for (const t of p.tasks) if (ba.has(t.id) && t.bl && t.bl[0]) t.bl[0].a = ba.get(t.id);
    for (const [t, m] of dly) { if (t.asg.filter(a => (p.res.find(r => r.id === a.r) || {}).kind === 'work').length === 1 && !t.manual && !t.splits && t.dur > 1) t.splits = [[0.01, m]]; else miss('割り当てごとの遅延'); } // 担当が1人なら、始まりの直後の空きと同じ
    /* 日ごとの作業の切れ目から、中断を読み取る */
    { const sc = schedule(p); for (const [k, l] of phase) { const b = /b$/.test(k), t = p.tasks[at.get(parseInt(k, 10))], i = at.get(t.id), c = sc.cals[i][0]; l.sort((x, y) => x[0] - y[0]); if (b) { if (t.bl && t.bl[0]) { const M = new Map(); for (const x of l) M.set(dayOf(x[0]), (M.get(dayOf(x[0])) || 0) + x[2]); { const C = bc.get(t.id), sum = C ? [...C.values()].reduce((x, y) => x + y, 0) : 0, rest = t.bl[0].c - sum, dm = new Map([...M].map(([d, w]) => [d, c.between(Math.max(d * DAY, t.bl[0].s), Math.min(d * DAY + DAY, t.bl[0].f)) || w])), tw = [...dm.values()].reduce((x, y) => x + y, 0); if (C && rest > 1 && tw) for (const [d, w] of dm) C.set(d, (C.get(d) || 0) + rest * w / tw); } /* 固定費など、担当に付かない分 */ if (l.every(x => x[1] - x[0] <= DAY)) { const q = [], b0 = t.bl[0], C = bc.get(t.id), tw = [...M.values()].reduce((x, y) => x + y, 0), one = t.asg.filter(a => (p.res.find(r => r.id === a.r) || {}).kind === 'work').length; for (const d of new Set([...M.keys(), ...(C ? C.keys() : [])].sort((x, y) => x - y))) { const w = Math.round((M.get(d) || 0) * 100) / 100, v = Math.round((C ? C.get(d) || 0 : tw ? b0.c * w / tw : 0) * 100) / 100, m = Math.round(c.between(Math.max(d * DAY, b0.s), Math.min(d * DAY + DAY, b0.f))) || w, z = q[q.length - 1]; if (z && z[0] + z[1] === d && z[2] === m && z[3] === v && z[4] === w) z[1]++; else q.push([d, 1, m, v, one ? w : 0]); } t.bl[0].q = q; } } continue; }
      const g = []; for (const x of l) { const z = g[g.length - 1]; if (z && c.between(z[1], x[0]) < 1) z[1] = Math.max(z[1], x[1]); else g.push(x.slice()); } if (t.as != null && !t.pct && g.length && c.between(t.as, g[0][0]) > 0) { t.rs = g[0][0]; } if (g.length < 2) continue; const f9 = (info.get(t.id) || {}).f, zl = g[g.length - 1][1]; if (Math.abs(g.reduce((v, z) => v + c.between(z[0], z[1]), 0) + (f9 > zl ? c.between(zl, f9) : 0) - t.dur) > Math.max(6, t.dur * 0.02)) continue; // 間があいていても、合計が期間に足りなければ、中断ではなく担当がいなかった期間
      let acc = 0; t.splits = []; for (let q = 0; q < g.length - 1; q++) { acc += c.between(g[q][0], g[q][1]); t.splits.push([Math.round(acc), Math.round(c.between(g[q][1], g[q + 1][0]))]); } t.splits = t.splits.filter(x => x[0] < t.dur); if (!t.splits.length) delete t.splits; } }
    { let sc; for (const t of p.tasks) { const f = info.get(t.id); if (t.splits || t.manual || !(t.pct > 0 && t.pct < 100) || f.sp == null || f.rs == null) continue; sc = sc || schedule(p); if (f.rs <= f.sp) { const c = sc.cals[at.get(t.id)][0], d = t.dur * t.pct / 100, g = t.as == null ? 0 : Math.round(c.between(t.as, f.sp) - d); if (g > 1 && d > 2 && !t.asg.some(a => a.o || a.e != null) && f.f != null && Math.abs(c.between(t.as, f.f) - t.dur - g) < 3) t.splits = [[d - 1, g]]; continue; } /* 終わった分の途中に空きがある（いつかは記録がないので、最後に置く） */ const g = Math.round(sc.cals[at.get(t.id)][0].between(f.sp, f.rs)), d = t.dur * t.pct / 100; if (g > 1 && d > 0) t.splits = [[d, g]]; } } // 止めた日と再開の日があくもの
    /* 途中の増員・交代・率の変更：日ごとの作業から、割り当てを期間と率に分ける */
    if (parts.length) { const sc = schedule(p); for (const [t, n, l] of parts) {
      const i = at.get(t.id), c0 = sc.cals[i][0], r = sc.resBy.get(n.r), c = sc.calOf(t, t.cal && t.ign ? null : r), seg = segments(sc, i), pos = x => { let a = 0; for (const g of seg) { if (x <= g[0]) break; a += c0.between(g[0], Math.min(x, g[1])); } return Math.min(t.dur, a); }, run = []; l.sort((x, y) => x[0] - y[0]);
      for (const x of l) { const m = c.between(x[0], x[1]); if (m <= 0) continue; const u = Math.round(x[2] / m * 1e4) / 1e4, z = run[run.length - 1]; if (z && (Math.abs(z.u - u) < 0.006 || m < 3)) { z.m += m; z.w += x[2]; z.f = x[1]; } else run.push({ u, s: x[0], f: x[1], m, w: x[2] }); }
      for (const z of run) z.u = Math.round(z.w / z.m * 1e5) / 1e5;
      if (!run.length) continue; const z1 = run[run.length - 1], done = t.dur * t.pct / 100, o0 = pos(run[0].s), end = pos(run[run.length - 1].f), near = (a, b) => Math.abs(a - b) <= Math.max(6, t.dur * 0.011); const st0 = c.next(sc.R[i].s), lateS = run[0].s > st0 + 1 && c.between(st0, run[0].s) >= 6, earlyE = end < t.dur - 6 && z1.f < sc.R[i].f - 1; if (run.length === 1 && !lateS && !earlyE) continue; if (run.length > 60 || run.filter(z => pos(z.f) > done + 6).length > 1) { // これからの分に率の違う日が並ぶときは、終わった分と残りの合計を守って、残りを平均の率にする
        const A = [0, 0], B = [0, 0]; for (const x of l) { const m = c.between(x[0], x[1]); if (m <= 0) continue; const q = pos((x[0] + x[1]) / 2) < done ? A : B; q[0] += x[2]; q[1] += m; } miss('日ごとに率が変わる割り当て（終わった分と残りの合計は同じで、残りの日ごとの配分は平均）'); if (!(t.pct < 100) || done <= 0) continue; const o = [], z0 = o0 > 6 && lateS ? o0 : 0; if (A[0] > 0 && done - z0 > 0) o.push(Object.assign({}, n, { u: A[0] / (done - z0), e: done }, z0 ? { o: z0 } : {})); if (B[0] > 0) { const y = Object.assign({}, n, { u: B[0] / (t.dur - Math.max(done, z0)), o: Math.max(done, z0) }); if (o.length) { delete y.ot; y.nu = 1; } o.push(y); } if (o.length) t.asg.splice(t.asg.indexOf(n), 1, ...o); continue; }
      const out = []; run.forEach((z, k) => { const a = Object.assign({}, n, { u: z.u }); if (k) { delete a.ot; a.nu = 1; } let o = k ? pos(z.s) : o0, e_ = pos(z.f); if (near(o, done)) o = done; if (near(e_, done)) e_ = done; if (o > 6) a.o = o; if (k < run.length - 1 || (e_ < t.dur - 6 && z.f < sc.R[i].f - 1)) a.e = e_; out.push(a); }); t.asg.splice(t.asg.indexOf(n), 1, ...out);
    } }
    { const by = new Map(); for (const x of acts) { if (!by.has(x[0])) by.set(x[0], []); by.get(x[0]).push(x); } for (const [t, L] of by) { const d = t.dur * t.pct / 100, A = t.asg.filter(a => (p.res.find(r => r.id === a.r) || {}).kind === 'work'); if (A.length !== L.length || A.length < 2 || L.some(x => !t.asg.includes(x[1]) || x[1].o || x[1].e != null || x[2] < -1 || x[2] > t.dur + 1)) continue; const sp = L.map(x => x[2]); if (Math.max(...sp) - Math.min(...sp) <= Math.max(6, t.dur * 0.011)) continue; const at_ = Math.max(...L.map(x => x[3] || 0)) || (info.get(t.id) || {}).sp; if (at_ == null) continue; for (const x of L) x[1].pd = [t.pct, Math.max(0, Math.min(t.dur, x[2])), at_]; } } // 担当ごとに進みが違うもの
    tree(p); let sc = schedule(p); p.tasks.forEach((t, i) => { if (t.bl && t.bl[0] && !t.bl[0].a && !t.bl[0].w && !t.bl[0].c) t.bl[0].a = []; for (const k in t.bl || {}) if (!t.bl[k].q) t.bl[k].q = daily(sc, i, [[t.bl[k].s, t.bl[k].f]]); });
    /* 手入力の実績（計算と違うときだけ残す） */
    p.tasks.forEach((t, i) => { const x = info.get(t.id), o = sc.R[i]; if (o.sum) return; if (x.aw != null && Math.abs(x.aw - o.aw) > 6) t.hw = x.aw; }); sc = schedule(p);
    p.tasks.forEach((t, i) => { const x = info.get(t.id), o = sc.R[i]; if (!o.sum && x.ac != null && Math.abs(x.ac - o.ac) > 1) t.ac = x.ac; }); sc = schedule(p);
    p.tasks.forEach((t, i) => { const x = info.get(t.id), o = sc.R[i], q = t.pct / 100; if (o.sum || x.c == null || !t.fix || !(q > 0 && q < 1) || Math.abs(x.c - o.cost) < 1) return; const rem = t.fix * (1 - q) + x.c - o.cost; { t.q0 = q; t.qf = 1 - Math.max(0, Math.min(1, rem / t.fix)); } }); sc = schedule(p); // 固定費の使った割合が達成率と違うもの
    p.tasks.forEach((t, i) => { const x = info.get(t.id), o = sc.R[i], q = t.pct / 100; if (o.sum || x.c == null || !(q > 0 && q < 1) || Math.abs(x.c - o.cost) < 1) return; const L = t.asg.filter(a => { const r = sc.resBy.get(a.r); return r && r.kind === 'work' && r.use && !a.nu; }), U = L.reduce((v, a) => v + useOf(sc.resBy.get(a.r), a), 0); if (!U) return; const rem = L.reduce((v, a) => v + useOf(sc.resBy.get(a.r), a) * (1 - fr(a, q)), 0) + x.c - o.cost; if (rem < -1) return; for (const a of L) { if (rem > U) { a.uf = (a.uf == null ? 1 : a.uf) * rem / U; a.q0 = q; a.qf = 0; } else { a.q0 = q; a.qf = 1 - Math.max(0, rem) / U; } } }); sc = schedule(p); // 使うたびの費用の、まだかかっていない分
    p.tasks.forEach((t, i) => { const x = info.get(t.id), o = sc.R[i]; if (!o.sum && x.ac != null && Math.abs(x.ac - o.ac) > 1) t.ac = x.ac; }); sc = schedule(p);
    rep.vals = []; p.tasks.forEach((t, i) => { const x = info.get(t.id), o = sc.R[i]; if (o.sum || o.off || !t.asg.length) return; const dw = x.w == null ? 0 : Math.abs(x.w - o.work), dc = x.c == null ? 0 : Math.abs(x.c - o.cost); if (dw > Math.max(12, o.work * 0.004) || dc > Math.max(100, o.cost * 0.006)) rep.vals.push({ no: i + 1, name: t.name, w: x.w, w2: o.work, c: x.c, c2: o.cost }); }); if (rep.vals.length) lost['作業時間か費用が元のファイルと合わないタスク（' + rep.vals.slice(0, 5).map(v => v.no + '. ' + v.name).join('、') + (rep.vals.length > 5 ? ' ほか' : '') + '）'] = rep.vals.length;
    rep.lost = Object.keys(lost).map(k => k + (lost[k] > 1 ? '：' + lost[k] + '件' : '')); rep.diff = []; rep.near = []; rep.n = p.tasks.length;
    p.tasks.forEach((t, i) => { const x = info.get(t.id), o = sc.R[i]; if (o.off || x.s == null || x.f == null) return; const same = (a, b) => Math.abs(a - b) < 1 || sc.pc.between(Math.min(a, b), Math.max(a, b)) < 1; if (same(o.s, x.s) && same(o.f, x.f) && (Math.abs(o.s - x.s) > 1 || Math.abs(o.f - x.f) > 1)) rep.near.push({ no: i + 1, name: t.name, s: x.s, f: x.f, s2: o.s, f2: o.f }); if (!same(o.s, x.s) || !same(o.f, x.f)) rep.diff.push({ id: t.id, no: i + 1, name: t.name, s: x.s, f: x.f, s2: o.s, f2: o.f, sum: o.sum }); });
    return p;
  }

  /* ---------- CSV ---------- */
  function parseCSV(s) {
    s = s.replace(/^\ufeff/, ''); const sep = (s.split('\n')[0].match(/\t/g) || []).length ? '\t' : ',', rows = []; let r = [], c = '', q = false;
    for (let i = 0; i < s.length; i++) { const x = s[i]; if (q) { if (x === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"' && c === '') q = true; else if (x === sep) { r.push(c); c = ''; } else if (x === '\n') { r.push(c.replace(/\r$/, '')); rows.push(r); r = []; c = ''; } else c += x; }
    if (c || r.length) { r.push(c.replace(/\r$/, '')); rows.push(r); } return rows.filter(x => x.some(y => y.trim()));
  }
  function fromCSV(text, name, startDay) { return fromRows(parseCSV(text), name, startDay); }
  /* 表から読み込む。rows=文字列の2次元配列、resRows=資源の表（あれば） */
  function fromRows(rows, name, startDay, resRows, asgRows, ex) {
    ex = ex || {}; const body = q => (ex[q] || []).slice(1), num_ = x => { const v = numS(String(x == null ? '' : x)); return isFinite(v) ? v : 0; };
    if (!rows.length) throw new Error('中身がありません');
    const H = { no: /^(no\.?|id|番号|行)$/i, wbs: /^wbs/i, lv: /(階層|レベル|outline)/i, name: /^(タスク名|作業名|名前|名称|項目|工程|件名|task ?name|name|title)$/i, dur: /(^期間|日数|duration)/i, s: /^(開始日?|開始予定日?|start)$/i, f: /^(終了日?|完了日|終了予定日?|finish|end)$/i, pred: /(先行|predecessor|依存)/i, pct: /(進捗|達成|complete|^%|^％)/i, res: /(担当|リソース|資源|resource|assignee)/i, con: /^制約$/, cd: /^制約日/, dl: /^期限/, prio: /^優先度/, fix: /^固定費/, ac: /^実績費用/, note: /(メモ|備考|note)/i };
    const hd = rows[0].map(x => String(x).trim()), col = {}; for (const k in H) { const i = hd.findIndex((h, j) => H[k].test(h) && !Object.values(col).includes(j)); if (i >= 0) col[k] = i; } if (col.name == null) { const i = hd.findIndex(h => /(タスク|作業|名)/.test(h) && !/時間|費/.test(h)); if (i >= 0) col.name = i; }
    if (col.name == null) throw new Error('1行目に「タスク名」の見出しが必要です');
    const p = newProject(name, startDay), pc = makeCal(STD), NOF = '（計算結果のない数式）', get = (r, k) => col[k] == null ? '' : String(r[col[k]] == null || r[col[k]] === NOF ? '' : r[col[k]]).trim(), recs = rows.slice(1).filter(r => get(r, 'name')), warns = [], money = v => numS(v); let first = null, noCost = false;
    const day = v => { if (/^\d{5}(\.\d+)?$/.test(v)) return Math.floor(+v) - 36526; return parseDay(v); }; // Excel の日付番号にも対応
    if (resRows && resRows.length) { const h = resRows[0].map(String), ix = q => h.findIndex(x => q.test(x)), c = { n: ix(/^名前/), k: ix(/^種類/), m: ix(/^上限/), r: ix(/^単価/), o: ix(/^残業/), u: ix(/^使用ごと/), t: ix(/^単位/), g: ix(/^グループ/) }, v = (r, i) => i < 0 || r[i] == null ? '' : String(r[i]).trim(); for (const r of resRows.slice(1)) if (v(r, c.n)) p.res.push(newRes({ name: v(r, c.n), kind: { 材料: 'mat', 費用: 'cost' }[v(r, c.k)] || 'work', max: v(r, c.m) ? parseFloat(v(r, c.m)) / (/%/.test(v(r, c.m)) || parseFloat(v(r, c.m)) > 10 ? 100 : 1) : 1, rate: money(v(r, c.r)) || 0, ot: v(r, c.o) ? money(v(r, c.o)) : null, use: money(v(r, c.u)) || 0, unit: v(r, c.t), group: v(r, c.g) })); }
    const pcts = recs.map(r => get(r, 'pct')).filter(Boolean), frac = pcts.length > 0 && pcts.every(v => !/[%％]/.test(v) && +v <= 1) && pcts.some(v => /\./.test(v) || +v === 1);
    recs.forEach(r => {
      const w = get(r, 'wbs'), raw = String(r[col.name] || ''), t = newTask(p, { name: raw.trim() }); t.lv = get(r, 'lv') ? Math.max(0, parseInt(get(r, 'lv'), 10) - 1) || 0 : /^\d+(\.\d+)*$/.test(w) ? w.split('.').length - 1 : Math.floor((raw.match(/^[ 　]*/)[0].replace(/　/g, '  ').length) / 2);
      const s = day(get(r, 's')), f = day(get(r, 'f')), ds = get(r, 'dur'), d = ds ? parseDur(ds, 480) : null, cn = get(r, 'con').replace(/以降/g, '以後').replace(/\s/g, ''), k = Object.keys(CONN).find(x => CONN[x] === cn || x === cn), cd = day(get(r, 'cd')); if (s != null) first = first == null ? s : Math.min(first, s); if (ds && !d) warns.push(t.name + '：期間「' + ds + '」を読めません');
      if (k) { t.con = k; if (cd != null) t.cd = cd * DAY + (/^(MFO|FN)/.test(k) ? 1020 : 480); else if (k !== 'ALAP') t.con = 'ASAP'; } else if (s != null && !get(r, 'pred')) { t.con = 'SNET'; t.cd = s * DAY + 480; }
      if (d) { t.dur = d.m; if (d.el) t.el = true; } else if (s != null && f != null) t.dur = Math.max(0, pc.between(s * DAY, f * DAY + DAY)); t.note = get(r, 'note'); const pv = numS(get(r, 'pct'), '%'); t._pct = isNaN(pv) ? 0 : frac ? pv * 100 : pv;
      const dl = day(get(r, 'dl')); if (dl != null) t.dl = dl * DAY + 1020; if (get(r, 'prio')) { const q = parseInt(get(r, 'prio'), 10); if (!isNaN(q)) t.prio = q; } const fx = money(get(r, 'fix')); if (fx) t.fix = fx; if (get(r, 'fix') && isNaN(fx)) warns.push(t.name + '：固定費「' + get(r, 'fix') + '」を読めません'); if (get(r, 'pct') && isNaN(numS(get(r, 'pct'), '%'))) warns.push(t.name + '：進捗「' + get(r, 'pct') + '」を読めないため、0%にしました'); t._ac = get(r, 'ac') ? money(get(r, 'ac')) : null;
      for (const q of get(r, 'res').split(/[,;、](?![^\[]*\])/)) { const m = q.replace(/[［（]/g, '[').replace(/[］）]/g, ']').trim().match(/^(.+?)(?:[\[(]\s*([\d０-９.,．]+)\s*([^\])]*)[\])])?$/); if (m && m[2]) { m[2] = z2h(m[2]); m[3] = m[3].replace('％', '%'); } if (!m) continue; const nm = m[1].trim(), un = (m[3] || '').trim(), v = m[2] ? parseFloat(m[2].replace(/,/g, '')) : null, kind = v == null || un === '%' ? 'work' : un === '円' ? 'cost' : 'mat'; let x = p.res.find(z => z.name === nm) || p.res.find(z => z2h(z.name) === z2h(nm)); if (!x) { p.res.push(x = newRes({ name: nm, kind, unit: kind === 'mat' ? un : '' })); noCost = true; } if (!t.asg.some(a => a.r === x.id)) t.asg.push({ r: x.id, u: v == null ? (x.kind === 'cost' ? 0 : 1) : x.kind === 'work' ? v / 100 : v }); }
      p.tasks.push(t);
    });
    const byNo = new Map(); recs.forEach((r, i) => byNo.set(col.no != null && +get(r, 'no') ? +get(r, 'no') : i + 1, p.tasks[i].id));
    recs.forEach((r, i) => { const q = parsePreds(get(r, 'pred'), k => byNo.get(k), 480); if (q.ok) p.tasks[i].preds = q.list.filter(l => l.id !== p.tasks[i].id); else warns.push(p.tasks[i].name + '：' + q.err); });
    /* 「割当」の表があり、担当の列を書き換えていなければ、途中参加・残業・配分まで戻す */
    if (asgRows && asgRows.length > 1) { const by = new Map(), v = (r, i) => String(r[i] == null ? '' : r[i]).trim(), nn = x => parseFloat(z2h(x).replace(/[,%]/g, '')) || 0; for (const r of asgRows.slice(1)) { const id = byNo.get(+v(r, 0)), x = p.res.find(q => q.name === v(r, 1)); if (id == null || !x) continue; const a = { r: x.id, u: /%/.test(v(r, 2)) ? nn(v(r, 2)) / 100 : nn(v(r, 2)) }; if (nn(v(r, 3))) a.o = Math.round(nn(v(r, 3)) * 480 * 1e3) / 1e3; if (v(r, 4) !== '') a.e = Math.round(nn(v(r, 4)) * 480 * 1e3) / 1e3; if (nn(v(r, 5))) a.ot = Math.round(nn(v(r, 5)) * 60); const c = CTN.indexOf(v(r, 6)); if (c > 0) a.ct = c; if (nn(v(r, 7))) a.cs = nn(v(r, 7)); if (v(r, 8) !== '') a.ce = nn(v(r, 8)); if (!by.has(id)) by.set(id, []); by.get(id).push(a); }
      const sig = l => l.filter(a => a.e == null).map(a => a.r + ':' + Math.round(a.u * 1000)).sort().join(); for (const t of p.tasks) { const l = by.get(t.id); if (l && sig(l) === sig(t.asg)) t.asg = l; else if (l && l.some(a => a.o || a.e != null || a.ot || a.ct)) warns.push(t.name + '：担当の列が書き換えられているため、途中参加や残業の内訳は使いませんでした'); } }
    for (const q of body('単価の改定')) { const x = p.res.find(z => z.name === String(q[0]).trim()), d = day(String(q[1]).trim()); if (x && d != null) (x.rates = x.rates || []).push({ f: d, rate: num_(q[2]) }); }
    for (const q of body('中断')) { const t = p.tasks.find(z => z.id === byNo.get(num_(q[0]))); if (t && num_(q[1]) > 0 && num_(q[2]) > 0) (t.splits = t.splits || []).push([num_(q[1]), num_(q[2])]); }
    if (first != null) p.start = first; const tr = tree(p); p.tasks.forEach((t, i) => { if (tr.kids[i].length) { t.con = 'ASAP'; t.cd = null; t.asg = []; delete t._pct; delete t._ac; } });
    let sc = schedule(p); p.tasks.forEach((t, i) => { if (t._pct) { setPct(t, sc.R[i], t._pct); if (t._pct > 0.01 && t._pct < 99.99) t.pct = t._pct; } delete t._pct; }); sc = schedule(p); if (!noCost) p.tasks.forEach((t, i) => { if (t._ac != null && !isNaN(t._ac) && Math.abs(t._ac - sc.R[i].ac) > 1) t.ac = t._ac; }); for (const t of p.tasks) delete t._ac;
    const diff = []; sc = schedule(p); recs.forEach((r, i) => { const s = day(get(r, 's')), f = day(get(r, 'f')), o = sc.R[i]; if (s != null && f != null && (dayOf(o.s) !== s || dayOf(o.f) !== f)) diff.push({ id: p.tasks[i].id, no: i + 1, name: p.tasks[i].name, s: s * DAY + 480, f: f * DAY + 1020, s2: o.s, f2: o.f, sum: o.sum }); });
    if (body('基準計画').length) { for (const q of body('基準計画')) { const t = p.tasks.find(z => z.id === byNo.get(num_(q[0]))), s_ = fromISO(q[1]), f_ = fromISO(q[2]); if (t && s_ != null && f_ != null) { (t.bl = t.bl || {})[0] = { s: s_, f: f_, d: num_(q[3]), w: num_(q[4]), c: num_(q[5]), q: [] }; const d = day(String(q[6]).trim()); p.blDates[0] = d == null ? p.start : d; } } for (const q of body('基準の日別')) { const t = p.tasks.find(z => z.id === byNo.get(num_(q[0]))), d = day(String(q[1]).trim()); if (t && t.bl && d != null) t.bl[0].q.push([d, num_(q[2]), num_(q[3]), num_(q[4]), num_(q[5])]); } p.bl = 0; const z = schedule(p); p.tasks.forEach((t, i) => { if (t.bl && !t.bl[0].q.length) t.bl[0].q = daily(z, i, [[t.bl[0].s, t.bl[0].f]]); }); }
    const lost = []; if (noCost && p.res.length) lost.push('資源の単価（この表には入っていないため、人と材料の費用は0円です）'); if (hd.some(x => /^基準/.test(x)) && !body('基準計画').length) lost.push('基準計画、作業の中断、単価の改定'); return { p, warns, lost, diff };
  }
  /* 読み込んだ日付とずれるタスクを、元の日付に固定する */
  function pin(p, diff) { for (const d of diff) { const t = p.tasks.find(x => x.id === d.id); if (!t || d.sum) continue; t.manual = true; t.ms = d.s; if (t.as != null) t.as = d.s; if (t.af != null) t.af = d.f; if (d.f >= d.s) t.mf = [d.f, d.s, t.dur]; } } // 期間・中断・割当には触れないので、作業時間と費用は変わらない

  /* ---------- 書き出したファイルに入れる、復元用の控え ----------
     XML と Excel では表せないもの（配分の途中の分け方、使った割合、休みなど）を、読み込み直したときに元へ戻す。
     XML は、書き出したままの内容のときだけ使う。ほかのソフトで保存し直したら、ふつうに読み取る */
  const B6 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const b64 = t => { const b = unescape(encodeURIComponent(t.replace(/[\ud800-\udbff](?![\udc00-\udfff])|(^|[^\ud800-\udbff])[\udc00-\udfff]/g, '$1'))), o = []; for (let i = 0; i < b.length; i += 3) { const x = b.charCodeAt(i) << 16 | (b.charCodeAt(i + 1) || 0) << 8 | (b.charCodeAt(i + 2) || 0); o.push(B6[x >> 18] + B6[x >> 12 & 63] + (i + 1 < b.length ? B6[x >> 6 & 63] : '=') + (i + 2 < b.length ? B6[x & 63] : '=')); } return o.join(''); };
  const unb64 = t => { const o = []; for (let i = 0; i < t.length; i += 4) { const a = B6.indexOf(t[i]), b = B6.indexOf(t[i + 1]), c = B6.indexOf(t[i + 2]), d = B6.indexOf(t[i + 3]), x = a << 18 | b << 12 | (c < 0 ? 0 : c) << 6 | (d < 0 ? 0 : d); o.push(String.fromCharCode(x >> 16) + (c < 0 ? '' : String.fromCharCode(x >> 8 & 255)) + (d < 0 ? '' : String.fromCharCode(x & 255))); } return decodeURIComponent(escape(o.join(''))); };
  const unx = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'), nl = t => t.replace(/\r\n?/g, '\n');
  function leafHash(x) { let t = ''; if (typeof x === 'string') x.replace(/<([A-Za-z]+)>([^<]*)<\/\1>/g, (m, k, v) => { t += k + '=' + unx(v) + '\n'; return m; }); else (function go(n) { let kid = false; for (let c = n.firstChild; c; c = c.nextSibling) if (c.nodeType === 1) { kid = true; go(c); } if (!kid) t += n.localName + '=' + n.textContent + '\n'; })(x); return hash(nl(t)); }
  const stampXML = (x, p) => { const h = leafHash(x), d = JSON.stringify(p); return x.replace(/<\/Project>$/, '<!--project-planner ' + h + ' ' + hash(d) + ' ' + b64(d) + '--></Project>'); };
  function unstampXML(root) { for (let c = root.lastChild; c; c = c.previousSibling) if (c.nodeType === 8) { const m = /^project-planner (\w+) (\w+) ([A-Za-z0-9+/=]+)$/.exec(c.data); if (!m) continue; try { const d = unb64(m[3]); if (hash(d) !== m[2] || leafHash(root) !== m[1]) return null; const p = validate(JSON.parse(d)); p.id = uid(); return p; } catch (e) { return null; } } return null; }
  const REST = '復元用';
  /* sheets=文字列にした表（{名前: 行}）。復元用の表の中身を作る */
  function stampRows(p, sheets) { const d = b64(JSON.stringify({ p, s: sheets })), o = [['この表は、読み込み直したときに休み・勤務時間・配分などを元へ戻すためのものです。消しても読み込めますが、一部は失われます。'], [hash(d)]]; for (let i = 0; i < d.length; i += 30000) o.push([d.slice(i, i + 30000)]); return o; }
  /* 控えと、いまの表を比べる。表を直していなければ控えをそのまま、直していれば直した項目だけを控えに重ねる */
  function unstampRows(S, name, startDay) {
    const r = S[REST]; if (!r || r.length < 3) return null; let j; try { const d = r.slice(2).map(x => String(x[0] || '')).join(''); if (hash(d) !== String(r[1][0])) return null; j = JSON.parse(unb64(d)); } catch (e) { return null; }
    const norm = q => JSON.stringify((q || []).map(x => { const y = x.map(v => String(v == null ? '' : v).trim()); while (y.length && !y[y.length - 1]) y.pop(); return y; }).filter(x => x.length)), names = [...new Set([...Object.keys(j.s), ...Object.keys(S)])].filter(k => k !== REST), full = validate(j.p); full.id = uid(); if (names.every(k => norm(S[k]) === norm(j.s[k]))) return { p: full, warns: [], lost: [], diff: [], exact: true };
    const rd = q => fromRows(q['タスク'], name, startDay, q['資源'], q['割当'], q), cell = v => String(v == null ? '' : v).trim(), T0 = j.s['タスク'], ttl = r => (r[2] == null ? '' : String(r[2]).trim()); let T1 = S['タスク']; if (!T0 || !T1) return null; const h0 = T0[0].map(cell), h1 = T1[0].map(cell), extra = []; if (JSON.stringify(h0) !== JSON.stringify(h1)) { if (!h1.includes('番号') || !h1.includes('タスク名')) return null; const old = new Map(T0.slice(1).map(x => [cell(x[0]), x])), no = h1.indexOf('番号'), at = h0.map(h => h1.indexOf(h)); extra.push(...h1.filter(h => h && !h0.includes(h))); T1 = [T0[0]].concat(T1.slice(1).map(x => { const o = old.get(cell(x[no])); return at.map((k, i) => k >= 0 ? x[k] == null ? '' : x[k] : o ? o[i] : ''); })); S = Object.assign({}, S, { 'タスク': T1 }); }
    const newP = [], chk = [], p = full, before_ = copy(full), log = [], warns = extra.length ? ['足した列（' + extra.join('、') + '）は使いませんでした'] : [], H = T1[0].map(cell), rows0 = T0.slice(1).filter(ttl), rows1 = T1.slice(1).filter(ttl); if (rows0.length !== p.tasks.length) return null; const b = rd(S), per = schedule(p).per, money = v => numS(v) || 0, day = v => /^\d{5}(\.\d+)?$/.test(v) ? Math.floor(+v) - 36526 : parseDay(v); let cnt = 0; const calc = new Set();
    /* 資源の表 */
    const R0 = j.s['資源'] || [], R1 = S['資源'] || [], rn = new Map(R0.slice(1).map(x => [cell(x[0]), x])), bn = new Map(b.p.res.map(x => [x.name, x])), rk = { 1: ['kind'], 2: ['group'], 3: ['max'], 4: ['rate'], 5: ['ot'], 6: ['use'], 7: ['unit'] }; for (const x of R1.slice(1)) { const nm = cell(x[0]); if (!nm) continue; const o = rn.get(nm), q = p.res.find(z => z.name === nm), y = bn.get(nm); if (!q) { if (y) { p.res.push(y); cnt++; log.push('資源「' + nm + '」を追加'); } continue; } if (o && y) for (const k in rk) if (cell(x[k]) !== cell(o[k])) { if ((k === '3' || k === '4' || k === '5' || k === '6') && cell(x[k]) && !(numS(cell(x[k]), '円|%') >= 0) || (k === '1' && !['人・機械', '材料', '費用'].includes(cell(x[k])))) { warns.push('資源「' + nm + '」（セル ' + String.fromCharCode(65 + +k) + (R1.indexOf(x) + 1) + '）：' + cell(R0[0][k]) + '「' + cell(x[k]) + '」を読めないため、元のままにしました'); continue; } for (const f of rk[k]) q[f] = y[f]; cnt++; log.push('資源「' + nm + '」の' + cell(R0[0][k]) + '：' + (cell(o[k]) || '空欄') + ' → ' + (cell(x[k]) || '空欄')); } }
    /* 行の対応。番号で見て、なければ新しい行 */
    const at = new Map(rows0.map((x, i) => [cell(x[0]), i])), used = new Set(), src = rows1.map(x => { const k = at.get(cell(x[0])); if (k == null || used.has(k)) return null; used.add(k); return k; }), olds = p.tasks.slice(); let nx = p.nextId; const tasks = rows1.map((x, i) => { if (src[i] != null) return olds[src[i]]; const t = JSON.parse(JSON.stringify(b.p.tasks[i])); t.id = nx++;  t.preds = []; t._new = 1; { const f = newTask({ nextId: 0 }, {}); for (const k of ['dur', 'con', 'cd', 'pct', 'prio', 'type', 'eff']) t[k] = f[k]; t.asg = []; for (const k of ['fix', 'dl', 'as', 'af', 'ac', 'el', 'q0', 'qf']) delete t[k]; } t.dur = per; cnt++; log.push('行を追加：' + (t.name || '（名前なし）')); return t; });
    if (used.size < olds.length) { cnt += olds.length - used.size; warns.push('表から消した' + (olds.length - used.size) + '件のタスクを外しました'); } p.tasks = tasks; p.nextId = nx; const live_ = new Set(tasks.map(t => t.id)); for (const t of tasks) t.preds = t.preds.filter(l => live_.has(l.id)); const byNo = new Map(rows1.map((x, i) => [+cell(x[0]) || i + 1, tasks[i].id])), later = [];
    const setRes = (t, v) => { const want = []; for (const q of v.split(/[,;、](?![^\[]*\])/)) { const m = q.trim().match(/^(.+?)(?:\[\s*([\d.,]+)\s*([^\]]*)\])?$/); if (!m || !m[1].trim()) continue; const un = (m[3] || '').trim(), n = m[2] ? parseFloat(m[2].replace(/,/g, '')) : null; let r = p.res.find(z => z.name === m[1].trim()); if (!r) { r = newRes({ name: m[1].trim(), kind: n == null || un === '%' ? 'work' : un === '円' ? 'cost' : 'mat', unit: un && un !== '%' && un !== '円' ? un : '' }); p.res.push(r); warns.push('「' + r.name + '」を資源に加えました（単価は0円です）'); } want.push([r, n == null ? (r.kind === 'cost' ? 0 : 1) : r.kind === 'work' ? n / 100 : n]); } for (const a of t.asg.slice()) if (live(a) && !want.some(w => w[0].id === a.r)) unassign(p, t, a); for (const [r, u] of want) { const a = t.asg.find(x => x.r === r.id && live(x)); if (!a) assign(p, t, r.id, u, true); else if (Math.abs(a.u - u) > 5e-4 && setUnits(p, t, a, u) === 0) warns.push(t.name + '：' + r.name + 'は、使った分より少なくできません'); } };
    const preds_ = []; rows1.forEach((x, i) => { const t = tasks[i], p0_ = t.preds.slice(), o = src[i] != null ? rows0[src[i]] : null; H.forEach((h_, k) => { const v = cell(x[k]), has_ = n => cell(x[H.indexOf(n)]) !== ''; if (o && v === cell(o[k])) return; if (!o && (v === '' || ['番号', 'WBS', 'タスク名', '備考', '総費用', '基準開始', '基準終了', '総余裕(日)', 'クリティカル'].includes(h_) || (h_ === '制約日' && has_('制約')) || (h_ === '開始' && (has_('先行') || has_('制約'))) || (h_ === '終了' && has_('期間')))) return; if (!o && h_ === '作業時間' && !isNaN(numS(v, '時間|h'))) { const m = numS(v, '時間|h') * 60, ty = t.type; if (cell(x[H.indexOf('期間')])) t.type = 'dur'; const z = setWork(p, t, m); t.type = ty; if (z !== true) warns.push((t.name || '（名前なし）') + '：作業時間「' + v + '」は使えませんでした（担当がいません）'); return; } cnt++; const ln = log.push((t.name || '（名前なし）') + '：' + h_ + '　' + (o ? cell(o[k]) || '空欄' : '') + (o ? ' → ' : '') + (v || '空欄')) - 1, cellAt = String.fromCharCode(65 + Math.floor(k / 26) - 1).replace('@', '') + String.fromCharCode(65 + k % 26) + (T1.indexOf(x) + 1), no = m => { warns.push((t.name || '（名前なし）') + '（セル ' + cellAt + '）：' + m); log[ln] = null; cnt--; }, isN = q => q === '' || !isNaN(numS(q, '円|時間|h')), numC = { '作業時間': 1, '固定費': 1, '実績費用': 1, '優先度': 1 }; if (numC[h_] && !isN(v)) return no(h_ + '「' + v + '」を読めないため、元のままにしました'); if (!o) log[ln] = null; else chk.push([ln, i, h_, v]);
      if (h_ === '番号') { cnt--; log[ln] = null; } else if (h_ === 'タスク名') t.name = v; else if (h_ === 'WBS') { if (/^\d+(\.\d+)*$/.test(v)) t.lv = v.split('.').length - 1; } else if (h_ === '期間') { const d = parseDur(v, per); if (!d) no('期間「' + v + '」を読めません'); else { if (d.el) t.el = true; else delete t.el; if (setDur(p, t, d.m) === 0) no('期間「' + v + '」では、残りの作業を入れられないため（担当の参加前か、終わった分だけの長さ）、元のままにしました'); } }
      else if (h_ === '先行') preds_.push(() => { const q = parsePreds(v, n => byNo.get(n), per); if (!q.ok) return no(q.err); const l1 = q.list.filter(l => l.id !== t.id); if (l1.length || !q.list.length) t.preds = l1; if (l1.length < q.list.length) { if (l1.length) warns.push((t.name || '（名前なし）') + '：自分自身は先行にできないため外しました'); else return no('自分自身は先行にできません'); } }, () => { t.preds = p0_.map(l => Object.assign({}, l)).filter(l => live_.has(l.id)); no('先行「' + v + '」にすると循環するため、元の先行のままにしました'); }); else if (h_ === '担当') setRes(t, v); else if (h_ === '進捗') later.push(() => { const n = numS(v, '%'); if (isNaN(n) || n < 0 || n > 100) return no('進捗「' + v + '」を読めないため、元のままにしました'); const z = schedule(p); setPct(t, z.R[i], n); });
      else if (h_ === '作業時間') { if (setWork(p, t, (numS(v, '時間|h') || 0) * 60) !== true) no('作業時間を変えられません（担当がいないか、終わった分より少ない）'); } else if (h_ === '固定費') { if (setFix(t, money(v)) === 0) no('終わった分の固定費より少なくできません'); } else if (h_ === '実績費用') { if (v === '') delete t.ac; else t.ac = money(v); }
      else if (h_ === '期限') { const d = day(v); if (v === '') delete t.dl; else if (d == null) no('期限「' + v + '」を読めないため、元のままにしました'); else t.dl = d * DAY + schedule(p).pc.close; } else if (h_ === '制約' || h_ === '制約日') { const g = q => cell(x[H.indexOf(q)]), cn_ = g('制約').replace(/以降/g, '以後').replace(/\s/g, ''), c = !cn_ ? 'ASAP' : Object.keys(CONN).find(z => CONN[z] === cn_ || z === cn_), d = day(g('制約日')); if (!c) no('制約「' + g('制約') + '」を読めないため、元のままにしました'); else if (g('制約日') && d == null) no('制約日「' + g('制約日') + '」を読めないため、元のままにしました'); else if (c === 'ASAP' || c === 'ALAP') { t.con = c; t.cd = null; } else if (d != null) { t.con = c; t.cd = d * DAY + (/^(MFO|FN)/.test(c) ? schedule(p).pc.close : schedule(p).pc.open); } else no('制約「' + g('制約') + '」には制約日が必要です'); } else if (h_ === '優先度') { const n = Math.round(numS(v)); if (!isNaN(n)) t.prio = Math.max(0, Math.min(1000, n)); } else if (h_ === '備考') t.note = v;
      else if (h_ === '開始') later.push(() => { const d = day(v); if (d == null) return no('開始「' + v + '」を読めません'); if (t.as != null) return no('始まっているため、開始は変えませんでした'); moveStart(t, d * DAY + 480); }); else if (h_ === '終了') later.push(() => { const d = day(v), z = schedule(p), q = z.R[i]; if (d == null || d < dayOf(q.s)) return no('終了「' + v + '」を使えません'); if (dayOf(q.f) !== d) setDur(p, t, durTo(t, z.cals[i][0], q.s, d * DAY + DAY)); });
      else { const f = p.fields.find(q => q.name === h_ && q.type !== 'calc'); if (f) { t.cf = t.cf || {}; if (v === '') delete t.cf[f.id]; else t.cf[f.id] = f.type === 'num' ? parseFloat(z2h(v)) || 0 : f.type === 'date' ? day(v) : v; } else { calc.add(h_); cnt--; log[ln] = null; } } }); if (t._new) delete t._new; });
    /* 割当の表：率・量の変更 */
    { const grp = l => { const m = new Map(); for (const x of l) { if (!cell(x[1])) continue; const k = cell(x[0]) + '/' + cell(x[1]); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; }, G0 = grp((j.s['割当'] || []).slice(1)), G1 = grp((S['割当'] || []).slice(1)), pair = new Map(), gone = [], hd = (j.s['割当'] || [[]])[0].map(cell); // 同じ担当が何行かあるときは、中身が最も近い行、次に並び順で対にする
      for (const [k, l0] of G0) { const l1 = (G1.get(k) || []).slice(), rest = []; for (const x of l0) { const n = l1.findIndex(y => [3, 4].every(z => cell(x[z]) === cell(y[z]))); if (n >= 0) pair.set(l1.splice(n, 1)[0], x); else rest.push(x); } for (const x of rest) { if (l1.length) pair.set(l1.shift(), x); else gone.push(x); } }
      for (const x of [].concat(...G1.values())) { const o = pair.get(x), t = p.tasks.find(z => z.id === byNo.get(+cell(x[0]))), r = p.res.find(z => z.name === cell(x[1])), lab = '割当の表の「' + cell(x[1]) + '」（' + cell(x[0]) + '番）', get = () => t && r && t.asg.find(z => z.r === r.id && live(z)), ch = k => !o || cell(o[k]) !== cell(x[k]), put = (k, f, ng) => { if (f() === 0) warns.push(t.name + '：' + ng); else { cnt++; log.push(t.name + '：' + r.name + 'の' + hd[k] + '　' + (o ? (cell(o[k]) || '空欄') + ' → ' : '') + (cell(x[k]) || '空欄')); } };
        if (o && ![2, 3, 4, 5, 6].some(ch)) continue; if (!t || !r) { warns.push(lab + 'は、タスクか資源が見つからないため使えませんでした'); continue; } const n = numS(cell(x[2]), '%|円'), u = r.kind === 'work' ? n / 100 : n;
        if (!o && !get()) { if (!(n >= 0) || cell(x[4]) !== '') { warns.push(lab + 'は使えませんでした'); continue; } put(2, () => assign(p, t, r.id, u, true) ? true : 0, r.name + 'を割り当てられませんでした'); }
        else if (!o && ch(2) && n >= 0 && Math.abs(get().u - u) > 5e-4) put(2, () => setUnits(p, t, get(), u), r.name + 'は、使った分より少なくできません'); else if (o && !get()) { warns.push(lab + 'の変更は使えませんでした（すでに外した担当です）'); continue; } else if (o && ch(4)) { warns.push(lab + 'の「終わり（日）」の変更は使いませんでした'); if (cell(x[4]) !== '') continue; }
        if (get() && (o ? ch(3) : cell(x[3]) !== '')) { const v = cell(x[3]) === '' ? 0 : Math.round(numS(cell(x[3]), '日') * per), a = get(); if (isNaN(v)) warns.push(lab + 'の参加（日）「' + cell(x[3]) + '」を読めないため、元のままにしました'); else if (r.kind !== 'work' || t.pct > 0 || v < 0 || v >= t.dur) warns.push(lab + 'の「参加（日）」は使えませんでした（' + (t.pct > 0 ? '始まっている作業です' : '期間の中の日数を入れてください') + '）'); else put(3, () => { if (v) a.o = v; else delete a.o; return true; }, ''); }
        if (o && get() && ch(2)) { if (n >= 0) put(2, () => setUnits(p, t, get(), u), r.name + 'は、使った分より少なくできません'); else warns.push(lab + 'の割当「' + cell(x[2]) + '」を読めません'); }
        if (get() && r.kind === 'work' && ch(5) && (o || cell(x[5]))) { const v = cell(x[5]) === '' ? 0 : numS(cell(x[5]), '時間|h'); if (!(v >= 0)) warns.push(lab + 'の残業「' + cell(x[5]) + '」を読めないため、元のままにしました'); else put(5, () => setOT(t, get(), Math.round(v * 60)), '終わった分の残業より少なくできません'); } if (get() && r.kind === 'work' && ch(6) && (o || cell(x[6]))) { const v = cell(x[6]) === '' ? 0 : CTN.indexOf(cell(x[6])); if (v < 0) warns.push(lab + 'の配分「' + cell(x[6]) + '」を読めないため、元のままにしました'); else put(6, () => setCT(t, get(), v), ''); } }
      for (const x of gone) if (cell(x[4]) === '') { const t = olds[at.get(cell(x[0]))], r = p.res.find(z => z.name === cell(x[1])), a = t && r && p.tasks.includes(t) && t.asg.find(z => z.r === r.id && live(z)); if (a) { unassign(p, t, a); cnt++; log.push(t.name + '：' + r.name + 'の割り当てを外す'); } } }
    /* 単価の改定と中断。ほかの表は、変えても使わないことを知らせる */
    const diffS = k => norm(S[k]) !== norm(j.s[k]); if (diffS('単価の改定')) { const by = new Map(), bad_ = new Set(); for (const q of (S['単価の改定'] || []).slice(1)) { const d = day(cell(q[1])), n = money(cell(q[2])); if (!cell(q[0])) continue; if (!p.res.some(z => z.name === cell(q[0])) || d == null || !(numS(cell(q[2])) >= 0)) { bad_.add(cell(q[0])); warns.push('単価の改定「' + cell(q[0]) + ' ' + cell(q[1]) + '」を読めないため、' + cell(q[0]) + 'の改定は元のままにしました'); continue; } if (!by.has(cell(q[0]))) by.set(cell(q[0]), []); by.get(cell(q[0])).push({ f: d, rate: n }); } for (const x of p.res) { if (bad_.has(x.name)) continue; const l = (by.get(x.name) || []).sort((a, b) => a.f - b.f); if (JSON.stringify(l) === JSON.stringify((x.rates || []).map(q => ({ f: q.f, rate: q.rate })))) continue; if (l.length) x.rates = l; else delete x.rates; cnt++; log.push('資源「' + x.name + '」の単価の改定：' + (l.map(q => dayISO(q.f) + ' から ' + q.rate + '円').join('、') || 'なし')); } }
    if (diffS('中断')) { const by = new Map(), bad_ = new Set(); for (const q of (S['中断'] || []).slice(1)) { const id = byNo.get(+cell(q[0])), a = numS(cell(q[1]), '分'), b = numS(cell(q[2]), '分'); if (id != null && a > 0 && b > 0) { if (!by.has(id)) by.set(id, []); by.get(id).push([a, b]); } else if (cell(q[0])) { warns.push('中断の表の' + cell(q[0]) + '番「' + cell(q[1]) + '・' + cell(q[2]) + '」を読めないため、その作業の中断は元のままにしました'); if (id != null) bad_.add(id); else for (const t of p.tasks) bad_.add(t.id); } } for (const t of p.tasks) { if (bad_.has(t.id)) continue; const l = by.get(t.id) || []; if (JSON.stringify(l) === JSON.stringify(t.splits || [])) continue; if (l.length) t.splits = l; else delete t.splits; cnt++; log.push(t.name + '：中断を変更'); } }
    for (const k of names) if (!['タスク', '資源', '割当', '単価の改定', '中断'].includes(k) && diffS(k)) warns.push('「' + k + '」の表の変更は使いませんでした');
    for (let k = 0; k < preds_.length; k += 2) preds_[k](); for (let k = preds_.length - 1; k > 0 && schedule(p).cyc.length; k -= 2) preds_[k](); // 全部の行を直してから、循環を確かめる
    for (const f of later) f(); for (const [t, q] of newP) { const z = schedule(p); setPct(t, z.R[p.tasks.indexOf(t)], q); } if (calc.size) warns.push('計算で出る列（' + [...calc].join('、') + '）の変更は使いませんでした'); { const tr = tree(p); p.tasks.forEach((t, i) => { if (tr.kids[i].length && t.asg.length) { t.asg = []; warns.push(t.name + '：まとめになったため担当を外しました'); } }); }
    fillEnd(p); { const z = schedule(p), cur = { '期間': (t, o) => fmtDur(t.dur, per, t.el), '作業時間': (t, o) => String(Math.round(o.work / 6) / 10), '進捗': (t, o) => Math.round(o.pct * 1e4) / 1e4 + '%', '固定費': t => String(t.fix || ''), '先行': t => fmtPreds(t, id => z.idx.get(id) + 1, per), '優先度': t => String(t.prio) }, eqv = (h, a, b) => a === b || (h === '期間' ? ((x, y) => x && y && x.m === y.m)(parseDur(a, per), parseDur(b, per)) : h === '先行' ? a.replace(/\s|FS(?=,|$)/g, '') === b.replace(/\s|FS(?=,|$)/g, '') : Math.abs((parseFloat(z2h(a).replace(/[,¥円]/g, '')) || 0) - (parseFloat(b) || 0)) < 0.06); for (const [n, i, h, v] of chk) if (log[n] && cur[h] && !z.R[i].sum) { const w = cur[h](tasks[i], z.R[i]); if (!eqv(h, v, w)) { log[n] += '（ほかの変更と合わせた結果は ' + (w || '空欄') + '）'; } } }
    const mv = actMoved(before_, p); if (mv) warns.unshift('終わった分の実績が変わりました（' + mv.names.slice(0, 5).map(x => '「' + x + '」').join('') + (mv.names.length > 5 ? 'ほか' + (mv.names.length - 5) + '件' : '') + '）。作業時間 ' + num(mv.w0 / 60) + '時間 → ' + num(mv.w1 / 60) + '時間、費用 ' + Math.round(mv.c0).toLocaleString() + '円 → ' + Math.round(mv.c1).toLocaleString() + '円');
    return { p: validate(p), warns, lost: [], diff: [], edited: true, cnt, log: log.filter(Boolean) };
  }

  /* ---------- 控えファイルの検査 ---------- */
  function hash(s) { let a = 0x811c9dc5, b = 0x1b873593; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 2246822519) + a | 0; } return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0'); }
  const pack = p => { const data = JSON.stringify(p); return JSON.stringify({ app: 'project-planner', format: 2, at: new Date().toISOString(), tasks: p.tasks.length, sum: hash(data), data: p }); };
  function unpack(text) {
    let j; try { j = JSON.parse(text); } catch (e) { throw new Error('ファイルが途中で切れているか、壊れています'); } const notes = []; let p = j;
    if (j && j.app === 'project-planner') { if (j.format > 2) throw new Error('新しい版で作られた控えです。アプリを更新してください'); p = j.data; if (!p || hash(JSON.stringify(p)) !== j.sum) throw new Error('控えの内容が保存した時と違います（壊れているか、書き換えられています）'); }
    return { p: validate(p, notes), notes };
  }
  /* 形を確かめ、使えない値を直す。直せないものは例外にする */
  function validate(p, notes) {
    notes = notes || []; const say = m => { if (!notes.includes(m)) notes.push(m); }; if (!p || typeof p !== 'object' || !Array.isArray(p.tasks) || !Array.isArray(p.cals) || !Array.isArray(p.res)) throw new Error('このアプリの控えファイルではありません'); if (p.tasks.length > 20000) throw new Error('タスクが多すぎます（2万件まで）');
    p = Object.assign(newProject('', 0), p); const fin = v => typeof v === 'number' && isFinite(v), T9 = NDAYS * DAY, tOK = v => fin(v) && v >= 0 && v < T9; if (!fin(p.start) || p.start < 0 || p.start >= NDAYS) { p.start = 0; say('開始日を直しました'); } if (p.st != null && !(fin(p.st) && p.st >= 0 && p.st < DAY)) delete p.st; p.name = String(p.name || '名前なし');
    p.cals = p.cals.filter(c => c && c.id && Array.isArray(c.week) && c.week.length === 7 && c.week.some(Boolean) && Array.isArray(c.shifts) && c.shifts.length && c.shifts.every(s => Array.isArray(s) && fin(s[0]) && fin(s[1]) && s[1] > s[0] && s[0] >= 0 && s[1] <= 1440)); if (!p.cals.length) { p.cals = JSON.parse(JSON.stringify([STD, SAT, H24])); say('カレンダーを標準に戻しました'); } if (!p.cals.some(c => c.id === p.cal)) p.cal = p.cals[0].id;
    const ids = new Set(), rid = new Set(); p.res = p.res.filter(r => r && r.id && !rid.has(r.id) && rid.add(r.id)).map(r => { r = newRes(r); r.name = String(r.name); if (!['work', 'mat', 'cost'].includes(r.kind)) r.kind = 'work'; for (const k of ['max', 'rate', 'use']) if (!fin(r[k]) || r[k] < 0) r[k] = k === 'max' ? 1 : 0; return r; }); let mx = 0;
    p.tasks = p.tasks.filter(t => t && typeof t === 'object').map(t => { const df = { name: '', lv: 0, dur: 480, preds: [], asg: [], pct: 0, prio: 500, con: 'ASAP', cd: null, type: 'units', eff: false }; for (const k in df) if (t[k] === undefined || (Array.isArray(df[k]) && !Array.isArray(t[k]))) t[k] = df[k]; t.name = String(t.name); if (!Number.isInteger(t.id) || t.id <= 0 || ids.has(t.id)) { t.id = 0; say('番号の重なったタスクを直しました'); } else { ids.add(t.id); mx = Math.max(mx, t.id); } if (!fin(t.dur) || t.dur < 0 || t.dur > T9) { t.dur = 480; say('期間を直しました'); } if (!fin(t.pct)) t.pct = 0; t.pct = Math.max(0, Math.min(100, t.pct)); if (!fin(t.lv)) t.lv = 0; if (!fin(t.prio)) t.prio = 500; if (!CON.includes(t.con)) t.con = 'ASAP'; if (t.cd != null && !tOK(t.cd)) { t.cd = null; t.con = 'ASAP'; say('制約の日付を直しました'); } for (const k of ['as', 'af', 'dl', 'ms', 'rs']) if (t[k] != null && !tOK(t[k])) { delete t[k]; say('日付を直しました'); } if (t.mf && !(Array.isArray(t.mf) && t.mf.length === 3 && t.mf.every(tOK))) delete t.mf; if (t.splits) t.splits = Array.isArray(t.splits) ? t.splits.filter(s => Array.isArray(s) && fin(s[0]) && fin(s[1]) && s[0] > 0 && s[1] > 0) : []; return t; });
    for (const t of p.tasks) if (!t.id) t.id = ++mx; p.nextId = Math.max(+p.nextId || 1, mx + 1); const all = new Set(p.tasks.map(t => t.id)); for (const t of p.tasks) { const n = t.preds.length + t.asg.length; t.preds = t.preds.filter(l => l && all.has(l.id) && l.id !== t.id && ['FS', 'SS', 'FF', 'SF'].includes(l.t)).map(l => { if (!fin(l.lag)) l.lag = 0; return l; }); t.asg = t.asg.filter(a => a && rid.has(a.r) && fin(a.u) && a.u >= 0); if (n !== t.preds.length + t.asg.length) say('相手のないつながりや割り当てを外しました'); }
    if (!(p.v >= 3)) { if (!(p.v >= 2)) for (const t of p.tasks) delete t.lvl; p.v = 3; } delete p.hist; p.fields = Array.isArray(p.fields) ? p.fields.filter(f => f && f.id && ['text', 'num', 'date', 'calc'].includes(f.type)) : []; if (!p.blDates || typeof p.blDates !== 'object') p.blDates = {}; tree(p); const sc = schedule(p);
    /* 前の版の基準計画には中断の区間がない。日程が今と同じなら補う */
    p.tasks.forEach((t, i) => { const o = sc.R[i]; if (o.sum || !(t.splits || []).length) return; for (const k in t.bl || {}) { const b = t.bl[k]; if (!b.g && Math.abs(b.s - o.s) < 1 && Math.abs(b.f - o.f) < 1) { const g = segments(sc, i); if (g.length > 1) b.g = g; } } });
    p.tasks.forEach((t, i) => { for (const k in t.bl || {}) { const b = t.bl[k]; if (!Array.isArray(b.q)) { b.q = daily(sc, i, b.g || [[b.s, b.f]]); say('前の版の基準計画に、日ごとの内訳を今のカレンダーで補いました'); } } }); return p;
  }

  /* ひな形：「字下げ 名前 | 期間 | 先行(行番号) | 担当」 */
  function fromLines(p, text, resDefs) {
    for (const r of resDefs || []) p.res.push(newRes(r)); const L = text.split('\n').filter(x => x.trim()), base = p.tasks.length;
    for (const l of L) { const c = l.split('|').map(x => x.trim()), t = newTask(p, { name: c[0], lv: Math.floor(l.match(/^ */)[0].length / 2) }); if (c[1]) { const d = parseDur(c[1], 480); t.dur = d.m; if (d.el) t.el = true; } p.tasks.push(t); t._c = c; }
    for (const t of p.tasks.slice(base)) { const c = t._c; delete t._c; if (c[2]) t.preds = parsePreds(c[2], k => p.tasks[base + k - 1] && p.tasks[base + k - 1].id, 480).list || []; if (c[3]) for (const q of c[3].split(',')) { const m = q.trim().match(/^(.+?)(?:\*(\d+(?:\.\d+)?))?$/), r = p.res.find(x => x.name === m[1]); if (r) t.asg.push({ r: r.id, u: m[2] ? +m[2] : 1 }); } }
    return p;
  }

  return { DAY, ymd, dayParts, dayISO, parseDay, dayOf, iso, fromISO, holidays, makeCal, STD, SAT, H24, uid, newProject, newTask, newRes, z2h, numS, parseDur, fmtDur, parsePreds, fmtPreds, tree, schedule, segments, loads, level, setBaseline, clearBaseline, hasBL, evm, asgW, fr, fro, otOf, setOT, setFix, setCT, stampRows, unstampRows, REST, pvCurve, actualCurve, forecast, outlook, daily, rateAt, both, plannedPct, workRes, fitActual, moveStart, durTo, isW, setDur, setWork, setUnits, assign, unassign, setPct, wouldCycle, reschedule, asPlanned, setPctX, dailyAsg, cause, actMoved, fillEnd, toXML, fromXML, parseCSV, fromCSV, fromRows, fromLines, pin, hash, pack, unpack, validate, merge, formula, CTN, CON, CONN };
})();
if (typeof module !== 'undefined') module.exports = PE;
