#!/usr/bin/env python3
"""src/ を1つの index.html にまとめ、sw.js のキャッシュ名を版番号に合わせる。版番号は src/app.js の VERSION。"""
import re, pathlib
R = pathlib.Path(__file__).parent; S = R / 'src'; rd = lambda n: (S / n).read_text('utf-8')
import subprocess
for _n in ('engine', 'xlsx', 'store', 'app', 'mpp'): subprocess.run(['node', '--check', str(S / (_n + '.js'))], check=True)
app = rd('app.js'); ver = re.search(r"VERSION = '([\d.]+)'", app).group(1)
h = rd('index.template.html')
for k, v in (('/*STYLE*/', rd('style.css')), ('/*ENGINE*/', rd('engine.js')), ('/*XLSX*/', rd('xlsx.js')), ('/*STORE*/', rd('store.js')), ('/*APP*/', app)):
    assert h.count(k) == 1 and '</script' not in v; h = h.replace(k, v)
import hashlib; (R / 'mpp.js').write_text(rd('mpp.js'), 'utf-8'); bid = hashlib.sha256(h.encode()).hexdigest()[:8]; h = h.replace('/*BUILD*/', bid); (R / 'index.html').write_text(h, 'utf-8')
(R / 'sw.js').write_text("""const CACHE='project-planner-v%s';
const SHELL=['./','./index.html','./mpp.js?v=%s','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).catch(()=>{}));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('project-planner-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(ca=>ca.put(e.request,c));}return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
""" % (ver, ver), 'utf-8')
print('v' + ver, bid, len(h) // 1024, 'KB')
