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
     {id,name,week:[日..土 0/1],shifts:[[開始分,終了分]..],jp:祝日を休む,ny:年末年始を休む,ex:[{f,t,name,on}]} */
  const calCache = new Map();
  function makeCal(c, vac) {
    const key = JSON.stringify([c.week, c.shifts, !!c.jp, !!c.ny, c.ex || [], vac || []]);
    let k = calCache.get(key); if (k) return k;
    const sh = c.shifts, per = sh.reduce((a, s) => a + s[1] - s[0], 0);
    const on = new Uint8Array(NDAYS), cum = new Int32Array(NDAYS + 1);
    for (let d = 0; d < NDAYS; d++) on[d] = c.week[(d + 6) % 7] ? 1 : 0; // 2000-01-01 は土曜
    if (c.jp) for (let y = 2000; y < 2070; y++) for (const d in holidays(y)) if (+d >= 0 && +d < NDAYS) on[d] = 0;
    if (c.ny) for (let y = 2000; y < 2070; y++) { for (const x of [[1, 1], [1, 2], [1, 3], [12, 29], [12, 30], [12, 31]]) on[ymd(y, x[0], x[1])] = 0; }
    const put = (e, v) => { for (let d = Math.max(0, e.f); d <= Math.min(NDAYS - 1, e.t); d++) on[d] = v; };
    for (const e of c.ex || []) put(e, e.on ? 1 : 0);
    for (const e of vac || []) put(e, 0);
    for (let d = 0; d < NDAYS; d++) cum[d + 1] = cum[d] + (on[d] ? per : 0);
    const total = cum[NDAYS];
    const part = m => { let a = 0; for (const s of sh) { if (m <= s[0]) break; a += Math.min(m, s[1]) - s[0]; } return a; };
    const find = w => { let lo = 0, hi = NDAYS; while (lo < hi) { const x = (lo + hi) >> 1; if (cum[x + 1] < w) lo = x + 1; else hi = x; } return lo; }; // cum[d+1]>=w となる最初の日
    const worked = t => { let d = dayOf(t); if (d < 0) return 0; if (d >= NDAYS) return total; return cum[d] + (on[d] ? part(t - d * DAY) : 0); };
    const atEnd = w => {
      if (w <= 0) return 0; if (w > total) w = total;
      const d = find(w); let r = w - cum[d];
      for (const s of sh) { const l = s[1] - s[0]; if (r <= l) return d * DAY + s[0] + r; r -= l; }
      return d * DAY + sh[sh.length - 1][1];
    };
    const atStart = w => {
      if (w < 0) w = 0; if (w >= total) return atEnd(total);
      const d = find(w + 1e-6); let r = w - cum[d];
      for (const s of sh) { const l = s[1] - s[0]; if (r < l) return d * DAY + s[0] + r; r -= l; }
      return d * DAY + sh[0][0];
    };
    k = {
      on, per, worked,
      add: (t, m) => m === 0 ? t : m > 0 ? atEnd(worked(t) + m) : atStart(worked(t) + m),
      sub: (t, m) => m === 0 ? t : atStart(worked(t) - m),
      next: t => atStart(worked(t)), prev: t => atEnd(worked(t)),
      between: (a, b) => worked(b) - worked(a),
      isOn: d => d >= 0 && d < NDAYS && !!on[d], open: sh[0][0], close: sh[sh.length - 1][1]
    };
    if (calCache.size > 300) calCache.clear();
    calCache.set(key, k); return k;
  }
  const STD = { id: 'std', name: '標準（土日祝休み）', week: [0, 1, 1, 1, 1, 1, 0], shifts: [[480, 720], [780, 1020]], jp: true, ny: true, ex: [] };
  const SAT = { id: 'sat', name: '土曜も稼働（日祝休み）', week: [0, 1, 1, 1, 1, 1, 1], shifts: [[480, 720], [780, 1020]], jp: true, ny: true, ex: [] };
  const H24 = { id: '24h', name: '24時間・無休', week: [1, 1, 1, 1, 1, 1, 1], shifts: [[0, 1440]], jp: false, ny: false, ex: [] };

  /* ---------- データの形 ---------- */
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  function newProject(name, startDay) {
    return {
      v: 1, id: uid(), name: name || '新しいプロジェクト', manager: '', start: startDay, finish: null, from: 'start', status: null,
      cal: 'std', cals: JSON.parse(JSON.stringify([STD, SAT, H24])), tasks: [], res: [], fields: [], blDates: {}, bl: 0, critSlack: 0, nextId: 1, yen: '¥'
    };
  }
  function newTask(p, o) {
    return Object.assign({ id: p.nextId++, name: '', lv: 0, dur: 480, preds: [], asg: [], pct: 0, prio: 500, con: 'ASAP', cd: null, type: 'units', eff: false }, o || {});
  }
  const newRes = o => Object.assign({ id: uid(), name: '', kind: 'work', max: 1, rate: 0, use: 0, cal: null, vac: [], group: '', unit: '' }, o || {});

  /* ---------- 期間・先行タスクの読み書き ---------- */
  const z2h = s => String(s).replace(/[０-９Ａ-Ｚａ-ｚ＋－％．，：]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/　/g, ' ').replace(/[−ー]/g, '-');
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
    const calsOf = t => {
      if (t.el) return [h24]; if (t.cal && calBy.get(t.cal)) return [makeCal(calBy.get(t.cal))];
      const s = new Set(); for (const a of t.asg) { const r = resBy.get(a.r); if (r && r.kind === 'work') s.add(resCal(r)); }
      return s.size ? [...s] : [pc];
    };
    const mx = (cs, f) => { let v = -Infinity; for (const c of cs) v = Math.max(v, f(c)); return v; };
    const mn = (cs, f) => { let v = Infinity; for (const c of cs) v = Math.min(v, f(c)); return v; };
    const leaves = i => { const o = [], s = [i]; while (s.length) { const x = s.pop(); if (kids[x].length) for (const k of kids[x]) s.push(k); else o.push(x); } return o; };
    const off = i => { for (let x = i; x >= 0; x = par[x]) if (ts[x].off) return true; return false; };
    const lagc = l => l.el ? h24 : pc;
    const span = ts.map(t => t.dur + (t.splits || []).reduce((a, s) => a + (s[0] > 0 && s[0] < t.dur ? s[1] : 0), 0));
    const cals = ts.map(calsOf), offs = ts.map((t, i) => off(i));
    const add = (i, t) => span[i] === 0 ? t : mx(cals[i], c => c.add(t, span[i]));
    const sub = (i, t) => span[i] === 0 ? t : mn(cals[i], c => c.sub(t, span[i]));
    const next = (i, t) => span[i] === 0 ? t : mn(cals[i], c => c.next(t));
    const prev = (i, t) => span[i] === 0 ? t : mx(cals[i], c => c.prev(t));
    const linkList = ts.map((t, i) => { // 自分と上位サマリーにかかる先行
      const o = []; for (let x = i; x >= 0; x = par[x]) for (const l of ts[x].preds) { const q = idx.get(l.id); if (q != null && !offs[q]) o.push({ q, l }); } return o;
    });
    const leafCache = new Map(), lv = i => { let v = leafCache.get(i); if (!v) leafCache.set(i, v = leaves(i)); return v; };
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
    function calc(i, ps) {
      const t = ts[i], o = R[i]; let es = ps, why = { k: 'proj' }, need = -Infinity;
      for (const { q, l } of linkList[i]) {
        let pS = Infinity, pF = -Infinity; for (const x of lv(q)) if (ES[x] != null && !offs[x]) { pS = Math.min(pS, ES[x]); pF = Math.max(pF, EF[x]); }
        if (pF === -Infinity) continue;
        const base = l.t[0] === 'F' ? pF : pS; let c = lagc(l).add(base, l.lag);
        if (l.t[1] === 'F') c = sub(i, c); else if (span[i] > 0) c = next(i, c);
        need = Math.max(need, c); if (c > es || (why.k === 'proj' && c === es)) { es = c; why = { k: 'link', id: ts[q].id, t: l.t, lag: l.lag }; }
      }
      const cd = t.cd;
      if (cd != null) {
        const put = (v, hard) => { if (hard || v > es) { es = v; why = { k: 'con' }; } };
        if (t.con === 'SNET') put(cd); else if (t.con === 'FNET') put(sub(i, cd));
        else if (t.con === 'MSO') put(cd, 1); else if (t.con === 'MFO') put(sub(i, cd), 1);
        else if (t.con === 'SNLT' && es > cd) put(cd, 1); else if (t.con === 'FNLT' && es > sub(i, cd)) put(sub(i, cd), 1);
      }
      es = next(i, es);
      if (t.lvl) { es = next(i, mx(cals[i], c => c.add(es, t.lvl))); why = { k: 'level' }; }
      if (t.manual && t.ms != null) { es = t.ms; why = { k: 'manual' }; }
      if (t.as != null) { es = t.as; why = { k: 'actual' }; }
      let ef = add(i, es);
      if (t.af != null && t.pct >= 100) ef = Math.max(es, t.af);
      ES[i] = es; EF[i] = ef; o.why = why; o.conf = need > es && why.k !== 'actual' && pc.between(es, need) > 0;
    }
    let LS, LF, edges;
    function backward(pf) {
      LS = new Array(n); LF = new Array(n); edges = ts.map(() => []);
      for (let s = 0; s < n; s++) if (!kids[s].length && !offs[s]) for (const { q, l } of linkList[s]) {
        let ps = lv(q).filter(x => !offs[x]);
        if (l.t[0] === 'S' && ps.length > 1) ps = [ps.reduce((a, b) => ES[b] < ES[a] ? b : a)];
        for (const x of ps) edges[x].push({ s, l });
      }
      for (let k = order.length - 1; k >= 0; k--) {
        const i = order[k], t = ts[i]; let lf = pf;
        for (const { s, l } of edges[i]) {
          if (LS[s] == null) continue;
          const b = l.t[1] === 'S' ? LS[s] : LF[s], c = lagc(l).add(b, -l.lag);
          lf = Math.min(lf, l.t[0] === 'F' ? c : add(i, c));
        }
        if (t.dl != null) lf = Math.min(lf, t.dl);
        if (t.cd != null) { if (t.con === 'MSO') lf = add(i, t.cd); else if (t.con === 'MFO') lf = t.cd; else if (t.con === 'SNLT') lf = Math.min(lf, add(i, t.cd)); else if (t.con === 'FNLT') lf = Math.min(lf, t.cd); }
        lf = prev(i, lf); LF[i] = lf; LS[i] = sub(i, lf);
        if (LF[i] >= EF[i] && LS[i] < ES[i]) LS[i] = ES[i];
      }
    }
    const live = () => order.filter(i => !offs[i]);
    const ps0 = pc.next((p.start == null ? 0 : p.start) * DAY), S = new Array(n), F = new Array(n);
    let pf;
    if (p.from === 'finish' && p.finish != null) {
      const target = pc.prev(p.finish * DAY + DAY); forward(pc.next(0)); 
      EF = EF.map(() => -Infinity); backward(target);
      const ls = LS.slice(); let a = Infinity; for (const i of live()) a = Math.min(a, ts[i].as != null ? ts[i].as : ls[i]); if (a === Infinity) a = target;
      forward(pc.next(a)); backward(target); pf = target;
      for (const i of order) { const fix = ts[i].as != null || ts[i].manual; S[i] = fix ? ES[i] : Math.max(ls[i], ES[i]); F[i] = fix ? EF[i] : add(i, S[i]); R[i].why = fix ? R[i].why : { k: 'back' }; }
    } else {
      forward(ps0); pf = -Infinity; for (const i of live()) pf = Math.max(pf, EF[i]); if (pf === -Infinity) pf = ps0;
      backward(pf); for (const i of order) { S[i] = ES[i]; F[i] = EF[i]; }
      for (let k = order.length - 1; k >= 0; k--) { // できるだけ遅く
        const i = order[k], t = ts[i]; if (t.con !== 'ALAP' || t.as != null || t.manual || offs[i]) continue;
        let lf = pf; for (const { s, l } of edges[i]) { const c = lagc(l).add(l.t[1] === 'S' ? S[s] : F[s], -l.lag); lf = Math.min(lf, l.t[0] === 'F' ? c : add(i, c)); }
        if (t.dl != null) lf = Math.min(lf, t.dl);
        const s = sub(i, prev(i, lf)); if (s > S[i]) { S[i] = s; F[i] = add(i, s); R[i].why = { k: 'alap' }; }
      }
    }

    /* 結果のまとめ */
    const early = p.from === 'finish' && p.finish != null ? ES : S;
    for (const i of order) {
      const t = ts[i], o = R[i]; o.s = S[i]; o.f = F[i]; o.ls = LS[i]; o.lf = LF[i]; o.off = offs[i]; o.dur = t.dur; o.ms = t.dur === 0 || !!t.mile; o.pct = t.pct;
      o.slack = Math.round(pc.between(early[i], o.ls));
      let fs = pc.between(o.f, pf); for (const { s, l } of edges[i]) { const c = lagc(l).add(l.t[1] === 'S' ? S[s] : F[s], -l.lag); fs = Math.min(fs, pc.between(l.t[0] === 'F' ? o.f : o.s, c)); }
      o.free = Math.max(0, Math.round(fs));
      if (t.pct >= 100) { o.slack = 0; o.free = 0; }
      o.crit = !offs[i] && t.pct < 100 && o.slack <= (p.critSlack || 0) * per;
      let w = 0, c = t.fix || 0;
      for (const a of t.asg) { const r = resBy.get(a.r); if (!r) continue; if (r.kind === 'work') { const x = t.dur * a.u; w += x; c += x * (r.rate || 0) / 60 + (r.use || 0) * a.u; } else if (r.kind === 'mat') c += a.u * (r.rate || 0) + (r.use || 0); else c += a.u; }
      if (offs[i]) { w = 0; c = 0; }
      o.work = w; o.cost = c; o.aw = w * t.pct / 100; o.ac = offs[i] ? 0 : t.ac != null ? t.ac : c * t.pct / 100;
      o.late = !offs[i] && t.dl != null && o.f > t.dl;
      if (o.conf) o.warn.push('制約または手動の日付が、先行タスクより早くなっています');
      if (o.late) o.warn.push('期限を過ぎる予定です');
      if (o.slack < 0) o.warn.push('余裕がマイナスです（日程が足りません）');
    }
    for (const [a, b] of cyc) { R[a].warn.push('依存関係が循環しています'); R[b].warn.push('依存関係が循環しています'); }
    for (let i = n - 1; i >= 0; i--) if (kids[i].length) {
      const o = R[i]; o.off = offs[i]; let s = Infinity, f = -Infinity, w = 0, c = offs[i] ? 0 : ts[i].fix || 0, aw = 0, ac = 0, dd = 0, dp = 0, cr = false, sl = Infinity, sp = 0, cn = 0;
      const act = kids[i].filter(k => !offs[k]), use = act.length ? act : kids[i];
      for (const k of use) { const x = R[k]; s = Math.min(s, x.s); f = Math.max(f, x.f); w += x.work; c += x.cost; aw += x.aw; ac += x.ac; const d = x.sum ? x.dd : x.dur; dd += d; dp += x.sum ? x.dp : d * x.pct; sp += x.pct; cn++; cr = cr || x.crit; sl = Math.min(sl, x.slack); }
      Object.assign(o, { s, f, work: w, cost: c, aw, dd, dp, crit: cr, slack: sl, free: 0, ms: false }); o.dur = pc.between(s, f); o.pct = dd ? dp / dd : sp / cn; o.ac = ac + (offs[i] ? 0 : (ts[i].fix || 0) * o.pct / 100);
      const dl = ts[i].dl; o.late = dl != null && f > dl; if (o.late) o.warn.push('期限を過ぎる予定です');
    }
    const top = R.filter((o, i) => par[i] < 0 && !o.off), tot = { s: ps0, f: pf, work: 0, aw: 0, cost: 0, ac: 0, dd: 0, dp: 0, pct: 0 };
    if (top.length) { tot.s = Math.min(...top.map(o => o.s)); tot.f = Math.max(...top.map(o => o.f)); }
    for (const o of top) { tot.work += o.work; tot.aw += o.aw; tot.cost += o.cost; tot.ac += o.ac; const d = o.sum ? o.dd : o.dur; tot.dd += d; tot.dp += o.sum ? o.dp : d * o.pct; }
    tot.pct = tot.dd ? tot.dp / tot.dd : top.length ? top.reduce((a, o) => a + o.pct, 0) / top.length : 0; tot.dur = pc.between(tot.s, tot.f);
    return { add, next, edges, R, tot, idx, resBy, per, pc, par, kids, wbs, order, cyc, cals, calBy, resCal, leaves: lv, p };
  }

  /* 分割も考えた稼働区間 [開始,終了] の並び */
  function segments(sc, i) {
    const t = sc.p.tasks[i], o = sc.R[i], sp = (t.splits || []).filter(s => s[0] > 0 && s[0] < t.dur).sort((a, b) => a[0] - b[0]);
    if (o.sum || !sp.length || t.af != null) return [[o.s, o.f]];
    const c = sc.cals[i][0], out = []; let cur = o.s, done = 0;
    for (const s of sp) { if (s[0] <= done) continue; const e = c.add(cur, s[0] - done); out.push([cur, e]); cur = c.next(c.add(e, s[1])); done = s[0]; }
    out.push([cur, o.f]); return out;
  }
  const segDays = (cal, a, b, f) => { for (let d = dayOf(a), e = dayOf(b); d <= e; d++) { const m = cal.between(Math.max(a, d * DAY), Math.min(b, d * DAY + DAY)); if (m > 0) f(d, m); } };
  /* 資源ごと・日ごとの作業（分）。over=上限超えの日 */
  function loads(sc) {
    const L = new Map(); for (const r of sc.p.res) if (r.kind === 'work') L.set(r.id, { day: new Map(), by: new Map(), over: new Set(), work: 0, cost: 0, tasks: new Set() });
    sc.p.tasks.forEach((t, i) => {
      const o = sc.R[i]; if (o.sum || o.off) return;
      for (const a of t.asg) {
        const l = L.get(a.r); if (!l) continue; const r = sc.resBy.get(a.r); l.tasks.add(i); l.work += t.dur * a.u; l.cost += t.dur * a.u * (r.rate || 0) / 60 + (r.use || 0) * a.u;
        const m = new Map();
        allocDays(sc, i, a, (d, x) => { m.set(d, (m.get(d) || 0) + x); l.day.set(d, (l.day.get(d) || 0) + x); });
        l.by.set(i, m);
      }
    });
    for (const [id, l] of L) { const r = sc.resBy.get(id), cap = sc.resCal(r).per * (r.max || 0); l.cap = cap; for (const [d, m] of l.day) if (m > cap + 0.5) l.over.add(d); }
    return L;
  }

  /* タスク i の割り当て a が日ごとに使う時間 */
  function allocDays(sc, i, a, f) {
    const t = sc.p.tasks[i], r = sc.resBy.get(a.r), c = t.el || t.cal ? sc.cals[i][0] : sc.resCal(r); let left = t.dur * a.u;
    for (const s of segments(sc, i)) segDays(c, s[0], s[1], (d, x) => { x = Math.min(x * a.u, left); if (x <= 0) return; left -= x; f(d, x); });
  }
  /* 負荷の平準化：先行が決まったタスクから優先度・余裕の順に置き、上限を超えるなら空く時刻まで遅らせる */
  function level(p, opt) {
    opt = opt || {}; for (const t of p.tasks) delete t.lvl;
    const sc0 = schedule(p), end0 = sc0.tot.f, n = p.tasks.length, use = new Map(), ends = new Map(), key = (r, d) => r + '|' + d; let sc = sc0, moved = 0;
    const preds = p.tasks.map(() => 0); sc0.edges.forEach(e => e.forEach(x => preds[x.s]++));
    const works = p.tasks.map(t => workRes(p, t)), cap = new Map(p.res.map(r => [r.id, r.kind === 'work' ? sc0.resCal(r).per * (r.max || 0) + 0.5 : 0]));
    const fixed = i => { const t = p.tasks[i]; return t.pct > 0 || t.as != null || !!t.manual || t.con === 'MSO' || t.con === 'MFO'; };
    const put = i => { for (const a of works[i]) allocDays(sc, i, a, (d, x) => { const k = key(a.r, d); use.set(k, (use.get(k) || 0) + x); if (dayOf(sc.R[i].f) === d) { if (!ends.has(k)) ends.set(k, []); ends.get(k).push(sc.R[i].f); } }); };
    const hit = i => { const own = new Map(); let bad = null; for (const a of works[i]) allocDays(sc, i, a, (d, x) => { const k = key(a.r, d); own.set(k, (own.get(k) || 0) + x); const u = use.get(k) || 0; if (u > 0 && u + own.get(k) > cap.get(a.r) && (!bad || d < bad.d)) bad = { d, k }; }); return bad; };
    const live = sc0.order.filter(i => !sc0.R[i].off), done = new Set(), ready = [], open = i => { ready.push(i); };
    for (const i of live) if (fixed(i) && works[i].length) { put(i); done.add(i); }
    for (const i of live) if (!preds[i]) open(i);
    const better = (a, b) => p.tasks[b].prio - p.tasks[a].prio || sc0.R[a].ls - sc0.R[b].ls || sc0.R[a].s - sc0.R[b].s || a - b;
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
          if (x > s0) { const dl = sc.cals[i][0].between(s0, x); if (dl > 0 && !(opt.slack && x > sc0.R[i].ls)) { t.lvl = dl; moved++; sc = schedule(p); } }
        }
        put(i); done.add(i);
      }
      for (const e of sc0.edges[i]) if (--preds[e.s] === 0) open(e.s);
    }
    sc = schedule(p); let left = 0; for (const l of loads(sc).values()) left += l.over.size;
    return { moved, left, delay: sc.pc.between(end0, sc.tot.f) };
  }

  /* ---------- 基準計画と出来高 ---------- */
  function setBaseline(p, sc, k, day, only) {
    p.tasks.forEach((t, i) => { if (only && !only.has(t.id)) return; const o = sc.R[i]; (t.bl = t.bl || {})[k] = { s: o.s, f: o.f, d: o.dur, w: o.work, c: o.cost }; }); p.blDates[k] = day;
  }
  const clearBaseline = (p, k) => { for (const t of p.tasks) if (t.bl) delete t.bl[k]; delete p.blDates[k]; };
  const hasBL = p => p.blDates[p.bl] != null;
  function plannedPct(sc, i, at, b) { const c = sc.pc; if (at >= b.f) return 1; if (at <= b.s) return 0; const w = c.between(b.s, b.f); return w > 0 ? c.between(b.s, at) / w : 0; }
  function evm(sc, at) {
    const p = sc.p, bl = hasBL(p), n = p.tasks.length, E = new Array(n), z = () => ({ bac: 0, pv: 0, ev: 0, ac: 0 });
    const tot = z(), wt = z();
    for (let i = n - 1; i >= 0; i--) {
      const t = p.tasks[i], o = sc.R[i], e = E[i] || (E[i] = z());
      const b = bl ? t.bl && t.bl[p.bl] : { s: o.s, f: o.f, c: o.cost, w: o.work, d: o.dur };
      if (!o.sum && !o.off) {
        if (b) { const q = plannedPct(sc, i, at, b); e.bac += b.c; e.pv += b.c * q; e.ev += b.c * o.pct / 100; wt.bac += b.d; wt.pv += b.d * q; wt.ev += b.d * o.pct / 100; }
        e.ac += o.ac;
      } else if (o.sum && !o.off && t.fix) { const fb = bl ? 0 : t.fix; const kidsC = b ? sc.kids[i].reduce((a, k) => a + ((bl ? p.tasks[k].bl && p.tasks[k].bl[p.bl] && p.tasks[k].bl[p.bl].c : sc.R[k].cost) || 0), 0) : 0, own = bl ? Math.max(0, (b ? b.c : 0) - kidsC) : fb; if (b) { const q = plannedPct(sc, i, at, b); e.bac += own; e.pv += own * q; e.ev += own * o.pct / 100; } e.ac += t.fix * o.pct / 100; }
      const q = sc.par[i], T = q >= 0 ? (E[q] || (E[q] = z())) : tot; T.bac += e.bac; T.pv += e.pv; T.ev += e.ev; T.ac += e.ac;
    }
    const fin = e => { e.sv = e.ev - e.pv; e.cv = e.ev - e.ac; e.spi = e.pv ? e.ev / e.pv : null; e.cpi = e.ac ? e.ev / e.ac : null; e.eac = e.cpi ? e.ac + (e.bac - e.ev) / e.cpi : e.bac; e.vac = e.bac - e.eac; e.tcpi = e.bac - e.ac > 0 ? (e.bac - e.ev) / (e.bac - e.ac) : null; return e; };
    E.forEach(fin); fin(tot); return { E, tot, time: { plan: wt.bac ? wt.pv / wt.bac * 100 : 0, act: wt.bac ? wt.ev / wt.bac * 100 : 0 }, bl };
  }
  /* 計画の累計コスト（PV）を日ごとに返す */
  function pvCurve(sc, days) {
    const p = sc.p, bl = hasBL(p); return days.map(d => evmPV(sc, d * DAY + DAY, bl));
  }
  /* 出来高と実績費用の推移。各タスクの実績期間に均等に積み上がったものとして推定し、報告日で実数と一致させる */
  function actualCurve(sc, ev, days, at) {
    const p = sc.p, raw = days.map(() => ({ ev: 0, ac: 0 }));
    p.tasks.forEach((t, i) => { const o = sc.R[i]; if (o.sum || o.off || (!t.pct && !t.ac)) return; const s = o.s, f = t.af != null ? t.af : Math.max(s, Math.min(at, o.f)); days.forEach((d, k) => { const x = d * DAY + DAY, w = sc.pc.between(s, f), q = x >= f ? 1 : x <= s || !w ? 0 : sc.pc.between(s, x) / w; raw[k].ev += ev.E[i].ev * q; raw[k].ac += o.ac * q; }); });
    const l = raw[raw.length - 1], ke = l.ev ? ev.tot.ev / l.ev : 1, ka = l.ac ? ev.tot.ac / l.ac : 1; return days.map((d, k) => ({ d, ev: raw[k].ev * ke, ac: raw[k].ac * ka }));
  }
  function evmPV(sc, at, bl) { let v = 0; sc.p.tasks.forEach((t, i) => { const o = sc.R[i]; if (o.sum || o.off) return; const b = bl ? t.bl && t.bl[sc.p.bl] : { s: o.s, f: o.f, c: o.cost }; if (b) v += b.c * plannedPct(sc, i, at, b); }); return v; }

  /* ---------- 編集の規則 ---------- */
  const workRes = (p, t) => t.asg.filter(a => { const r = p.res.find(x => x.id === a.r); return r && r.kind === 'work'; });
  function setDur(p, t, m) { // 固定作業のときだけ単位数を直す
    m = Math.max(0, Math.round(m)); const w = workRes(p, t);
    if (t.type === 'work' && m > 0 && t.dur > 0) for (const a of w) a.u = a.u * t.dur / m;
    t.dur = m; if (t.af != null) delete t.af;
  }
  function setWork(p, t, m) {
    const w = workRes(p, t), u = w.reduce((a, x) => a + x.u, 0); if (!u) return false;
    if (t.type === 'dur') { if (!t.dur) return false; const k = m / (t.dur * u); for (const a of w) a.u *= k; } else t.dur = Math.max(1, Math.round(m / u)); return true;
  }
  function setUnits(p, t, a, u) {
    const before = workRes(p, t).reduce((s, x) => s + x.u, 0) * t.dur, isW = workRes(p, t).includes(a); a.u = u;
    if (isW && t.type !== 'dur') { const s = workRes(p, t).reduce((q, x) => q + x.u, 0); if (s > 0 && before > 0) t.dur = Math.max(1, Math.round(before / s)); }
  }
  function assign(p, t, rid, u) {
    if (t.asg.some(a => a.r === rid)) return; const r = p.res.find(x => x.id === rid), had = workRes(p, t).reduce((s, x) => s + x.u, 0);
    t.asg.push({ r: rid, u }); if (r && r.kind === 'work' && had && t.type !== 'dur' && (t.eff || t.type === 'work')) t.dur = Math.max(1, Math.round(t.dur * had / (had + u)));
  }
  function unassign(p, t, rid) {
    const w = workRes(p, t), had = w.reduce((s, x) => s + x.u, 0), a = w.find(x => x.r === rid); t.asg = t.asg.filter(x => x.r !== rid);
    if (a && had > a.u && t.type !== 'dur' && (t.eff || t.type === 'work')) t.dur = Math.max(1, Math.round(t.dur * had / (had - a.u)));
  }
  function setPct(t, o, v) {
    v = Math.max(0, Math.min(100, Math.round(v))); t.pct = v;
    if (v > 0 && t.as == null) t.as = o.s; if (v === 0) { delete t.as; delete t.af; }
    if (v >= 100) { if (t.af == null) t.af = o.f; } else delete t.af;
  }
  /* 依存を足すと循環するか */
  function wouldCycle(p, predId, succId) {
    const sc = tree(p), idx = new Map(p.tasks.map((t, i) => [t.id, i])), a = idx.get(predId), b = idx.get(succId);
    if (a == null || b == null || a === b) return true;
    const anc = (x, y) => { for (let k = sc.par[y]; k >= 0; k = sc.par[k]) if (k === x) return true; return false; }; if (anc(a, b) || anc(b, a)) return true;
    const q = JSON.parse(JSON.stringify(p)); q.tasks[b].preds.push({ id: predId, t: 'FS', lag: 0 }); return schedule(q).cyc.length > 0;
  }
  /* 状況報告日より前に残っている作業を、報告日以降へ送る */
  function reschedule(p, sc, at) {
    let k = 0; const from = sc.pc.next(at);
    p.tasks.forEach((t, i) => {
      const o = sc.R[i]; if (o.sum || o.off || t.pct >= 100 || t.manual) return;
      if (!t.pct) { if (o.s < from && t.con !== 'MSO' && t.con !== 'MFO') { t.con = 'SNET'; t.cd = from; delete t.as; k++; } return; }
      const done = Math.round(t.dur * t.pct / 100), c = sc.cals[i][0], keep = (t.splits || []).filter(s => s[0] < done); let el = done + keep.reduce((a, s) => a + s[1], 0);
      const e = c.add(o.s, el), g = c.between(e, from); if (g > 0 && done > 0 && done < t.dur) { t.splits = keep.concat([[done, g]]); k++; }
    }); return k;
  }
  /* 予定どおり進んだものとして達成率を入れる */
  function asPlanned(p, sc, at, only) {
    p.tasks.forEach((t, i) => { const o = sc.R[i]; if (o.sum || o.off || (only && !only.has(t.id))) return; let v; if (at >= o.f) v = 100; else if (at <= o.s) v = 0; else v = 100 * Math.min(1, sc.cals[i][0].between(o.s, at) / Math.max(1, sc.cals[i][0].between(o.s, o.f))); setPct(t, o, v); });
  }

  /* ---------- Microsoft Project の XML ---------- */
  const X = s => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const pt = m => { m = Math.round(m); return 'PT' + Math.floor(m / 60) + 'H' + (m % 60) + 'M0S'; };
  const unpt = s => { const m = String(s || '').match(/P(?:(\d+)D)?T?(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?/); return m ? (+m[1] || 0) * DAY + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
  const CON = ['ASAP', 'ALAP', 'MSO', 'MFO', 'SNET', 'SNLT', 'FNET', 'FNLT'], LNK = ['FF', 'FS', 'SF', 'SS'], TYP = ['units', 'dur', 'work'], RK = ['mat', 'work', 'cost'];
  function toXML(p) {
    const sc = schedule(p), e = (k, v) => v == null || v === '' ? '' : '<' + k + '>' + X(v) + '</' + k + '>', o = [], per = sc.per, c100 = v => Math.round(v * 100);
    const hm = m => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60) + ':00';
    const exc = (a, name) => '<Exception>' + e('EnteredByOccurrences', 0) + '<TimePeriod>' + e('FromDate', dayISO(a.f) + 'T00:00:00') + e('ToDate', dayISO(a.t) + 'T23:59:00') + '</TimePeriod>' + e('Occurrences', a.t - a.f + 1) + e('Name', a.name || name) + e('Type', 1) + e('DayWorking', a.on ? 1 : 0) + (a.sh || '') + '</Exception>';
    const y0 = dayParts(dayOf(sc.tot.s)).y - 1, y1 = dayParts(dayOf(sc.tot.f)).y + 2;
    o.push('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Project xmlns="http://schemas.microsoft.com/project">', e('SaveVersion', 14), e('Name', p.name + '.xml'), e('Title', p.name), e('Manager', p.manager), e('ScheduleFromStart', p.from === 'finish' ? 0 : 1), e('StartDate', iso(p.from === 'finish' ? sc.tot.s : sc.pc.next(p.start * DAY))), e('FinishDate', iso(p.from === 'finish' ? sc.pc.prev(p.finish * DAY + DAY) : sc.tot.f)), e('CriticalSlackLimit', p.critSlack || 0), e('CurrencyDigits', 0), e('CurrencySymbol', '¥'), e('CurrencyCode', 'JPY'));
    const cid = new Map(p.cals.map((c, i) => [c.id, i + 1]));
    o.push(e('CalendarUID', cid.get(p.cal)), e('DefaultStartTime', hm(sc.pc.open)), e('DefaultFinishTime', hm(sc.pc.close)), e('MinutesPerDay', per), e('MinutesPerWeek', per * 5), e('DaysPerMonth', 20), e('StatusDate', p.status != null ? iso(p.status * DAY + sc.pc.close) : null), '<Calendars>');
    for (const c of p.cals) {
      const wt = '<WorkingTimes>' + c.shifts.map(s => '<WorkingTime>' + e('FromTime', hm(s[0])) + e('ToTime', hm(s[1])) + '</WorkingTime>').join('') + '</WorkingTimes>';
      o.push('<Calendar>', e('UID', cid.get(c.id)), e('Name', c.name), e('IsBaseCalendar', 1), e('BaseCalendarUID', -1), '<WeekDays>' + c.week.map((w, i) => '<WeekDay>' + e('DayType', i + 1) + e('DayWorking', w ? 1 : 0) + (w ? wt : '') + '</WeekDay>').join('') + '</WeekDays>');
      const days = {}; for (let y = y0; y <= y1; y++) { if (c.ny) for (const x of [[1, 1], [1, 2], [1, 3], [12, 29], [12, 30], [12, 31]]) days[ymd(y, x[0], x[1])] = '年末年始'; if (c.jp) Object.assign(days, holidays(y)); }
      for (const x of c.ex || []) for (let d = x.f; d <= x.t; d++) delete days[d];
      const xs = Object.keys(days).map(Number).sort((a, b) => a - b).filter(d => c.week[(d + 6) % 7]).map(d => exc({ f: d, t: d, name: days[d] })).concat((c.ex || []).map(x => exc(Object.assign({ sh: x.on ? wt : '' }, x), '例外')));
      if (xs.length) o.push('<Exceptions>' + xs.join('') + '</Exceptions>'); o.push('</Calendar>');
    }
    let cn = p.cals.length + 1; const rcal = new Map();
    for (const r of p.res) if (r.kind === 'work') { rcal.set(r.id, cn); o.push('<Calendar>', e('UID', cn++), e('Name', r.name), e('IsBaseCalendar', 0), e('BaseCalendarUID', cid.get(r.cal) || cid.get(p.cal)), (r.vac || []).length ? '<Exceptions>' + r.vac.map(v => exc(v, '休み')).join('') + '</Exceptions>' : '', '</Calendar>'); }
    o.push('</Calendars><Tasks>');
    p.tasks.forEach((t, i) => {
      const r = sc.R[i], own = p.cals.find(c => c.id === t.cal);
      o.push('<Task>', e('UID', t.id), e('ID', i + 1), e('Name', t.name), e('Active', t.off ? 0 : 1), e('Manual', t.manual ? 1 : 0), e('Type', TYP.indexOf(t.type)), e('IsNull', 0), e('WBS', r.wbs), e('OutlineNumber', r.wbs), e('OutlineLevel', t.lv + 1), e('Priority', t.prio), e('Start', iso(r.s)), e('Finish', iso(r.f)), e('Duration', pt(r.dur)));
      if (t.manual) o.push(e('ManualStart', iso(r.s)), e('ManualFinish', iso(r.f)), e('ManualDuration', pt(r.dur)));
      o.push(e('DurationFormat', t.el ? 8 : 7), e('Work', pt(r.work)), e('EffortDriven', t.eff ? 1 : 0), e('Milestone', r.ms ? 1 : 0), e('Summary', r.sum ? 1 : 0), e('Critical', r.crit ? 1 : 0), e('FixedCost', c100(t.fix || 0)), e('FixedCostAccrual', 3), e('PercentComplete', Math.round(r.pct)), e('Cost', c100(r.cost)));
      if (!r.sum) o.push(e('ActualStart', t.as != null ? iso(t.as) : null), e('ActualFinish', t.af != null ? iso(t.af) : null), e('ActualDuration', pt(t.dur * t.pct / 100)), e('RemainingDuration', pt(t.dur * (1 - t.pct / 100))));
      o.push(e('ConstraintType', CON.indexOf(t.con)), e('CalendarUID', own ? cid.get(own.id) : -1), e('ConstraintDate', t.cd != null && t.con !== 'ASAP' && t.con !== 'ALAP' ? iso(t.cd) : null), e('Deadline', t.dl != null ? iso(t.dl) : null), e('LevelingDelay', t.lvl ? t.lvl * 10 : 0), e('LevelingDelayFormat', 7), e('IgnoreResourceCalendar', own ? 1 : 0), e('Notes', t.note));
      for (const l of t.preds) if (sc.idx.has(l.id)) o.push('<PredecessorLink>', e('PredecessorUID', l.id), e('Type', LNK.indexOf(l.t)), e('CrossProject', 0), e('LinkLag', l.lag * 10), e('LagFormat', l.el ? 8 : 7), '</PredecessorLink>');
      for (const k in t.bl || {}) { const b = t.bl[k]; o.push('<Baseline>', e('Number', k), e('Start', iso(b.s)), e('Finish', iso(b.f)), e('Duration', pt(b.d)), e('DurationFormat', 7), e('Work', pt(b.w)), e('Cost', c100(b.c)), '</Baseline>'); }
      o.push('</Task>');
    });
    const ru = new Map(p.res.map((r, i) => [r.id, i + 1])); o.push('</Tasks><Resources>');
    p.res.forEach((r, i) => o.push('<Resource>', e('UID', i + 1), e('ID', i + 1), e('Name', r.name), e('Type', RK.indexOf(r.kind)), e('IsNull', 0), e('MaterialLabel', r.kind === 'mat' ? r.unit : null), e('Group', r.group), r.kind === 'work' ? e('MaxUnits', r.max) : '', r.kind === 'cost' ? '' : e('StandardRate', r.rate || 0) + e('StandardRateFormat', r.kind === 'mat' ? 8 : 2) + e('CostPerUse', c100(r.use || 0)), e('CalendarUID', rcal.get(r.id) || -1), e('IsCostResource', r.kind === 'cost' ? 1 : 0), '</Resource>'));
    o.push('</Resources><Assignments>'); let an = 1;
    p.tasks.forEach((t, i) => { const r = sc.R[i]; if (r.sum) return; for (const a of t.asg) { const q = sc.resBy.get(a.r); if (!q) continue; const w = q.kind === 'work' ? t.dur * a.u : q.kind === 'mat' ? a.u * 60 : 0; o.push('<Assignment>', e('UID', an++), e('TaskUID', t.id), e('ResourceUID', ru.get(a.r)), e('PercentWorkComplete', t.pct), q.kind === 'cost' ? e('Cost', c100(a.u)) : '', e('Finish', iso(r.f)), e('Start', iso(r.s)), e('Units', q.kind === 'cost' ? 0 : a.u), e('Work', pt(w)), '</Assignment>'); } });
    o.push('</Assignments></Project>'); return o.join('');
  }
  /* root: DOMParser で読んだ <Project> 要素 */
  function fromXML(root) {
    const ch = (n, k) => { const o = []; if (n) for (let c = n.firstElementChild; c; c = c.nextElementSibling) if (c.localName === k) o.push(c); return o; };
    const tx = (n, k) => { const c = ch(n, k)[0]; return c ? c.textContent.trim() : null; }, nu = (n, k, d) => { const v = tx(n, k); return v == null || v === '' || isNaN(+v) ? d : +v; };
    if (!root || root.localName !== 'Project') throw new Error('Microsoft Project の XML ではありません');
    const sd = fromISO(tx(root, 'StartDate')), p = newProject(tx(root, 'Title') || (tx(root, 'Name') || '').replace(/\.(xml|mpp)$/i, '') || '読み込んだプロジェクト', sd == null ? 0 : dayOf(sd));
    p.manager = tx(root, 'Manager') || ''; p.critSlack = nu(root, 'CriticalSlackLimit', 0);
    if (tx(root, 'ScheduleFromStart') === '0') { p.from = 'finish'; p.finish = dayOf(fromISO(tx(root, 'FinishDate'))); }
    const st = fromISO(tx(root, 'StatusDate')); if (st != null) p.status = dayOf(st);
    const mins = s => { const a = String(s).split(':'); return +a[0] * 60 + +a[1]; }, vacs = new Map(), calMap = new Map(); p.cals = [];
    const readEx = (c, on) => { const o = []; for (const x of ch(ch(c, 'Exceptions')[0], 'Exception')) { const tp = ch(x, 'TimePeriod')[0], f = parseDay(tx(tp, 'FromDate')), t = parseDay(tx(tp, 'ToDate')); if (f != null && t != null && t - f < 4000 && (nu(x, 'Type', 1) === 1 || t - f < 60)) o.push({ f, t, name: tx(x, 'Name') || '', on: tx(x, 'DayWorking') === '1' }); }
      if (!o.length) for (const w of ch(ch(c, 'WeekDays')[0], 'WeekDay')) if (tx(w, 'DayType') === '0') { const tp = ch(w, 'TimePeriod')[0], f = parseDay(tx(tp, 'FromDate')), t = parseDay(tx(tp, 'ToDate')); if (f != null && t != null) o.push({ f, t, name: '', on: tx(w, 'DayWorking') === '1' }); } return o; };
    for (const c of ch(ch(root, 'Calendars')[0], 'Calendar')) {
      const u = tx(c, 'UID'); if (tx(c, 'IsBaseCalendar') !== '1') { vacs.set(u, { base: tx(c, 'BaseCalendarUID'), ex: readEx(c).filter(x => !x.on) }); continue; }
      const week = [0, 1, 1, 1, 1, 1, 0]; let sh = null;
      for (const w of ch(ch(c, 'WeekDays')[0], 'WeekDay')) { const d = nu(w, 'DayType', 0); if (d < 1 || d > 7) continue; week[d - 1] = tx(w, 'DayWorking') === '1' ? 1 : 0; const q = ch(ch(w, 'WorkingTimes')[0], 'WorkingTime').map(x => [mins(tx(x, 'FromTime')), mins(tx(x, 'ToTime')) || 1440]).filter(x => x[1] > x[0]).sort((a, b) => a[0] - b[0]); if (q.length && (!sh || d === 2)) sh = q; }
      const id = 'c' + u; calMap.set(u, id); p.cals.push({ id, name: tx(c, 'Name') || 'カレンダー', week, shifts: sh || [[480, 720], [780, 1020]], jp: false, ny: false, ex: readEx(c) });
    }
    if (!p.cals.length) p.cals = JSON.parse(JSON.stringify([STD, SAT, H24])); p.cal = calMap.get(tx(root, 'CalendarUID')) || p.cals[0].id;
    if (!p.cals.some(c => c.week.some(Boolean))) p.cals[0].week = [0, 1, 1, 1, 1, 1, 0];
    const rm = new Map();
    for (const r of ch(ch(root, 'Resources')[0], 'Resource')) {
      const name = tx(r, 'Name'); if (!name || tx(r, 'IsNull') === '1') continue; const kind = tx(r, 'IsCostResource') === '1' ? 'cost' : RK[nu(r, 'Type', 1)] || 'work', v = vacs.get(tx(r, 'CalendarUID')), per = { 1: 1 / 60, 2: 1, 3: 8, 4: 40, 5: 160, 7: 2080 };
      const q = newRes({ name, kind, max: nu(r, 'MaxUnits', 1), rate: nu(r, 'StandardRate', 0), use: nu(r, 'CostPerUse', 0) / 100, group: tx(r, 'Group') || '', unit: tx(r, 'MaterialLabel') || '' }); void per;
      if (v) { q.vac = v.ex; const b = calMap.get(v.base); if (b && b !== p.cal) q.cal = b; } rm.set(tx(r, 'UID'), q); p.res.push(q);
    }
    const tm = new Map();
    for (const x of ch(ch(root, 'Tasks')[0], 'Task')) {
      if (tx(x, 'IsNull') === '1' || nu(x, 'OutlineLevel', 1) === 0 || (tx(x, 'UID') === '0' && !p.tasks.length)) continue;
      const t = newTask(p, { name: tx(x, 'Name') || '', lv: nu(x, 'OutlineLevel', 1) - 1 }); tm.set(tx(x, 'UID'), t); t._x = x; const df = nu(x, 'DurationFormat', 7);
      t.dur = Math.round(unpt(tx(x, 'Duration'))); if ([4, 6, 8, 10, 12, 36, 38, 40, 42, 44].includes(df)) t.el = true;
      if (tx(x, 'Milestone') === '1' && t.dur > 0) t.mile = true; if (tx(x, 'Active') === '0') t.off = true;
      t.type = TYP[nu(x, 'Type', 0)] || 'units'; t.eff = tx(x, 'EffortDriven') === '1'; t.prio = nu(x, 'Priority', 500); t.note = tx(x, 'Notes') || ''; t.fix = nu(x, 'FixedCost', 0) / 100 || undefined;
      const sum = tx(x, 'Summary') === '1'; if (sum) { t.dur = 480; delete t.mile; }
      if (!sum) { t.pct = nu(x, 'PercentComplete', 0); const as = fromISO(tx(x, 'ActualStart')), af = fromISO(tx(x, 'ActualFinish')); if (t.pct > 0) t.as = as != null ? as : fromISO(tx(x, 'Start')); if (t.pct >= 100) t.af = af != null ? af : fromISO(tx(x, 'Finish')); if (tx(x, 'Manual') === '1') { t.manual = true; t.ms = fromISO(tx(x, 'Start')); } t.con = CON[nu(x, 'ConstraintType', 0)] || 'ASAP'; if (t.con !== 'ASAP' && t.con !== 'ALAP') t.cd = fromISO(tx(x, 'ConstraintDate')); const ld = nu(x, 'LevelingDelay', 0) / 10; if (ld) t.lvl = ld; }
      const dl = fromISO(tx(x, 'Deadline')); if (dl != null) t.dl = dl; const c = calMap.get(tx(x, 'CalendarUID')); if (c) t.cal = c;
      for (const b of ch(x, 'Baseline')) { const s = fromISO(tx(b, 'Start')), f = fromISO(tx(b, 'Finish')), k = nu(b, 'Number', 0); if (s != null && f != null) { (t.bl = t.bl || {})[k] = { s, f, d: unpt(tx(b, 'Duration')), w: unpt(tx(b, 'Work')), c: nu(b, 'Cost', 0) / 100 }; if (p.blDates[k] == null) p.blDates[k] = p.start; } }
      p.tasks.push(t);
    }
    for (const t of p.tasks) { for (const l of ch(t._x, 'PredecessorLink')) { const q = tm.get(tx(l, 'PredecessorUID')); if (!q) continue; const lf = nu(l, 'LagFormat', 7), o = { id: q.id, t: LNK[nu(l, 'Type', 1)] || 'FS', lag: Math.round(nu(l, 'LinkLag', 0) / 10) }; if ([4, 6, 8, 10, 12].includes(lf)) o.el = true; if (lf === 19 || lf === 20) o.lag = Math.round(q.dur * nu(l, 'LinkLag', 0) / 100); t.preds.push(o); } delete t._x; }
    for (const a of ch(ch(root, 'Assignments')[0], 'Assignment')) { const t = tm.get(tx(a, 'TaskUID')), r = rm.get(tx(a, 'ResourceUID')); if (!t || !r || t.asg.some(q => q.r === r.id)) continue; let u = nu(a, 'Units', 1); if (r.kind === 'cost') u = nu(a, 'Cost', 0) / 100; else if (r.kind === 'work' && t.dur > 0 && !t.el) { const w = unpt(tx(a, 'Work')); if (w > 0) u = Math.round(w / t.dur * 1e4) / 1e4; } t.asg.push({ r: r.id, u }); }
    tree(p); return p;
  }

  /* ---------- CSV ---------- */
  function parseCSV(s) {
    s = s.replace(/^\ufeff/, ''); const sep = (s.split('\n')[0].match(/\t/g) || []).length ? '\t' : ',', rows = []; let r = [], c = '', q = false;
    for (let i = 0; i < s.length; i++) { const x = s[i]; if (q) { if (x === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"' && c === '') q = true; else if (x === sep) { r.push(c); c = ''; } else if (x === '\n') { r.push(c.replace(/\r$/, '')); rows.push(r); r = []; c = ''; } else c += x; }
    if (c || r.length) { r.push(c.replace(/\r$/, '')); rows.push(r); } return rows.filter(x => x.some(y => y.trim()));
  }
  function fromCSV(text, name, startDay) {
    const rows = parseCSV(text); if (rows.length < 1) throw new Error('中身がありません');
    const H = { no: /^(no\.?|id|番号|行)$/i, wbs: /^wbs/i, lv: /(階層|レベル|outline)/i, name: /(タスク|作業|名|name|title|項目|工程)/i, dur: /(期間|日数|duration)/i, s: /(開始|start)/i, f: /(終了|完了日|finish|end)/i, pred: /(先行|predecessor|依存)/i, pct: /(進捗|達成|%|％|complete)/i, res: /(担当|リソース|資源|resource|assignee)/i, note: /(メモ|備考|note)/i };
    const hd = rows[0].map(x => x.trim()), col = {}; hd.forEach((h, i) => { for (const k in H) if (col[k] == null && H[k].test(h)) { col[k] = i; break; } });
    if (col.name == null) throw new Error('1行目に「タスク名」の見出しが必要です');
    const p = newProject(name, startDay), pc = makeCal(STD), get = (r, k) => col[k] == null ? '' : (r[col[k]] || '').trim(), recs = rows.slice(1).filter(r => get(r, 'name')), warns = []; let first = null;
    recs.forEach((r, i) => {
      const w = get(r, 'wbs'), raw = r[col.name] || '', t = newTask(p, { name: raw.trim() }); t.lv = get(r, 'lv') ? Math.max(0, parseInt(get(r, 'lv'), 10) - 1) || 0 : /^\d+(\.\d+)*$/.test(w) ? w.split('.').length - 1 : Math.floor((raw.match(/^[ 　]*/)[0].replace(/　/g, '  ').length) / 2);
      const s = parseDay(get(r, 's')), f = parseDay(get(r, 'f')), d = get(r, 'dur') ? parseDur(get(r, 'dur'), 480) : null; if (s != null) { t.con = 'SNET'; t.cd = s * DAY + 480; first = first == null ? s : Math.min(first, s); }
      if (d) { t.dur = d.m; if (d.el) t.el = true; } else if (s != null && f != null) t.dur = Math.max(0, pc.between(s * DAY, f * DAY + DAY)); t.note = get(r, 'note'); t._pct = parseFloat(get(r, 'pct')) || 0;
      for (const q of get(r, 'res').split(/[,;、/]/)) { const m = q.trim().match(/^(.+?)(?:[\[［(](\d+(?:\.\d+)?)%[\]］)])?$/); if (!m) continue; let x = p.res.find(z => z.name === m[1]); if (!x) p.res.push(x = newRes({ name: m[1] })); if (!t.asg.some(a => a.r === x.id)) t.asg.push({ r: x.id, u: m[2] ? +m[2] / 100 : 1 }); }
      p.tasks.push(t);
    });
    const byNo = new Map(); recs.forEach((r, i) => byNo.set(col.no != null && +get(r, 'no') ? +get(r, 'no') : i + 1, p.tasks[i].id));
    recs.forEach((r, i) => { const q = parsePreds(get(r, 'pred'), k => byNo.get(k), 480); if (q.ok) p.tasks[i].preds = q.list.filter(l => l.id !== p.tasks[i].id); else warns.push(p.tasks[i].name + '：' + q.err); });
    if (first != null) p.start = first; const tr = tree(p); p.tasks.forEach((t, i) => { if (tr.kids[i].length) { t.con = 'ASAP'; t.cd = null; t.asg = []; delete t._pct; } });
    const sc = schedule(p); p.tasks.forEach((t, i) => { if (t._pct) setPct(t, sc.R[i], t._pct <= 1 && /\./.test(String(t._pct)) ? t._pct * 100 : t._pct); delete t._pct; }); return { p, warns };
  }

  /* ひな形：「字下げ 名前 | 期間 | 先行(行番号) | 担当」 */
  function fromLines(p, text, resDefs) {
    for (const r of resDefs || []) p.res.push(newRes(r)); const L = text.split('\n').filter(x => x.trim()), base = p.tasks.length;
    for (const l of L) { const c = l.split('|').map(x => x.trim()), t = newTask(p, { name: c[0], lv: Math.floor(l.match(/^ */)[0].length / 2) }); if (c[1]) { const d = parseDur(c[1], 480); t.dur = d.m; if (d.el) t.el = true; } p.tasks.push(t); t._c = c; }
    for (const t of p.tasks.slice(base)) { const c = t._c; delete t._c; if (c[2]) t.preds = parsePreds(c[2], k => p.tasks[base + k - 1] && p.tasks[base + k - 1].id, 480).list || []; if (c[3]) for (const q of c[3].split(',')) { const m = q.trim().match(/^(.+?)(?:\*(\d+(?:\.\d+)?))?$/), r = p.res.find(x => x.name === m[1]); if (r) t.asg.push({ r: r.id, u: m[2] ? +m[2] : 1 }); } }
    return p;
  }

  return { DAY, ymd, dayParts, dayISO, parseDay, dayOf, iso, fromISO, holidays, makeCal, STD, SAT, H24, uid, newProject, newTask, newRes, z2h, parseDur, fmtDur, parsePreds, fmtPreds, tree, schedule, segments, loads, level, setBaseline, clearBaseline, hasBL, evm, pvCurve, actualCurve, workRes, setDur, setWork, setUnits, assign, unassign, setPct, wouldCycle, reschedule, asPlanned, toXML, fromXML, parseCSV, fromCSV, fromLines, CON };
})();
if (typeof module !== 'undefined') module.exports = PE;
