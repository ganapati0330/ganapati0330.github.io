/* 保存。IndexedDB を使い、版番号で別の画面との衝突を見つける。使えないときは localStorage、それも無理なら失敗を知らせる */
var ST = (function () {
  'use strict';
  let db = null, mode = 'none'; const REV = new Map(), L = 'pp2:';
  const rq = r => new Promise((ok, ng) => { r.onsuccess = () => ok(r.result); r.onerror = () => ng(r.error); });
  const done = t => new Promise((ok, ng) => { t.oncomplete = () => ok(); t.onabort = t.onerror = () => ng(t.error || new Error('保存が中断されました')); });
  async function open() {
    try { db = await new Promise((ok, ng) => { const r = indexedDB.open('project-planner', 1), tm = setTimeout(() => ng(new Error('timeout')), 4000); r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('p', { keyPath: 'id' }); d.createObjectStore('snap', { keyPath: 'k', autoIncrement: true }).createIndex('pid', 'pid'); d.createObjectStore('meta'); }; r.onsuccess = () => { clearTimeout(tm); ok(r.result); }; r.onerror = () => { clearTimeout(tm); ng(r.error); }; }); mode = 'idb'; db.onversionchange = () => db.close(); }
    catch (e) { try { localStorage.setItem(L + 't', '1'); localStorage.removeItem(L + 't'); mode = 'ls'; } catch (e2) { mode = 'none'; } } return mode;
  }
  const lsAll = () => { const o = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(L + 'p:')) { try { o.push(JSON.parse(localStorage.getItem(k))); } catch (e) { /* 壊れた1件は飛ばす */ } } } return o; };
  async function all() { if (mode === 'idb') return rq(db.transaction('p').objectStore('p').getAll()); return mode === 'ls' ? lsAll() : []; }
  async function get(id) { const r = mode === 'idb' ? await rq(db.transaction('p').objectStore('p').get(id)) : mode === 'ls' ? JSON.parse(localStorage.getItem(L + 'p:' + id) || 'null') : null; return r; } // 版の番号は、編集のために開いたときだけ呼び出し側が覚える
  /* 書き込み。ほかの画面が先に保存していたら {conflict} を返し、何も書かない */
  const put = (rec, force) => mode === 'ls' && navigator.locks ? navigator.locks.request('project-planner:' + rec.id, () => put1(rec, force)) : put1(rec, force); // 代わりの保存先でも、比べて書くまでをほかの画面と重ねない
  async function put1(rec, force) {
    const base = REV.get(rec.id) || 0; if (mode === 'none') throw new Error('このブラウザでは保存できません');
    if (mode === 'ls') { const c = JSON.parse(localStorage.getItem(L + 'p:' + rec.id) || 'null'); if (c && c.rev !== base && !force) return { conflict: c }; rec.rev = Math.max(base, c ? c.rev : 0) + 1; const v = JSON.stringify(rec); localStorage.setItem(L + 'p:' + rec.id, v); if (localStorage.getItem(L + 'p:' + rec.id) !== v) throw new Error('書き込みを確認できません'); REV.set(rec.id, rec.rev); return { rev: rec.rev }; }
    const t = db.transaction('p', 'readwrite'), fin = done(t), s = t.objectStore('p'), c = await rq(s.get(rec.id)); if (c && c.rev !== base && !force) { fin.catch(() => {}); return { conflict: c }; } rec.rev = Math.max(base, c ? c.rev : 0) + 1; s.put(rec); await fin; REV.set(rec.id, rec.rev); return { rev: rec.rev };
  }
  /* 中身には触れず、最新の保存に印だけを付ける（ごみ箱など） */
  async function mark(id, fn) { if (mode === 'ls') { const go = () => { const c = JSON.parse(localStorage.getItem(L + 'p:' + id) || 'null'); if (!c) return; fn(c); c.rev++; localStorage.setItem(L + 'p:' + id, JSON.stringify(c)); }; return navigator.locks ? navigator.locks.request('project-planner:' + id, go) : go(); } const t = db.transaction('p', 'readwrite'), f = done(t), o = t.objectStore('p'), c = await rq(o.get(id)); if (c) { fn(c); c.rev++; o.put(c); } await f; }
  /* 完全に消す。rev を渡したときは、その版のままごみ箱にある場合だけ消す（別の画面で戻されていたら消さない） */
  async function del(id, rev) { const same = c => rev === undefined || (c && c.del && c.rev === rev); if (mode === 'idb') { const t = db.transaction(['p', 'snap'], 'readwrite'), f = done(t); if (!same(await rq(t.objectStore('p').get(id)))) { await f; return false; } t.objectStore('p').delete(id); for (const k of await rq(t.objectStore('snap').index('pid').getAllKeys(id))) t.objectStore('snap').delete(k); await f; } else if (mode === 'ls') { if (!same(JSON.parse(localStorage.getItem(L + 'p:' + id) || 'null'))) return false; localStorage.removeItem(L + 'p:' + id); localStorage.removeItem(L + 's:' + id); } REV.delete(id); return true; }
  async function snaps(pid) { if (mode === 'ls') { try { return (JSON.parse(localStorage.getItem(L + 's:' + pid)) || []).map((x, i) => Object.assign(x, { k: i })); } catch (e) { return []; } } return mode === 'idb' ? (await rq(db.transaction('snap').objectStore('snap').index('pid').getAll(pid))).sort((a, b) => b.at - a.at) : []; }
  /* 履歴を足し、新しい12件と、それより前は1日1件・14日分だけ残す */
  async function snap(s) { if (mode === 'ls') { const l = (await snaps(s.pid)).filter(x => x.data !== s.data); l.unshift(s); for (let n = 5; n > 0; n--) { try { localStorage.setItem(L + 's:' + s.pid, JSON.stringify(l.slice(0, n))); return; } catch (e) { /* 容量が足りなければ古いものから減らす */ } } return; } if (mode !== 'idb') return; const l = await snaps(s.pid); const t = db.transaction('snap', 'readwrite'), f = done(t), o = t.objectStore('snap'); if (l[0] && l[0].data === s.data) { o.put(Object.assign(l[0], { at: s.at, why: s.why })); return f; } o.add(s); const days = new Set(); l.forEach((x, i) => { if (i < 11) return; const d = new Date(x.at).toDateString(); if (days.has(d) || days.size >= 14) o.delete(x.k); else days.add(d); }); await f; }
  async function meta(k, v) { if (mode !== 'idb') { if (v === undefined) { try { return JSON.parse(localStorage.getItem(L + 'm:' + k)); } catch (e) { return null; } } try { localStorage.setItem(L + 'm:' + k, JSON.stringify(v)); } catch (e) { /* 控えの日付だけなので無視 */ } return v; } if (v === undefined) return rq(db.transaction('meta').objectStore('meta').get(k)); const t = db.transaction('meta', 'readwrite'), f = done(t); t.objectStore('meta').put(v, k); await f; return v; }
  return { open, all, get, put, mark, del, snaps, snap, meta, REV, get mode() { return mode; } };
})();
