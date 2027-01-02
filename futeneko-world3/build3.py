#!/usr/bin/env python3
"""第二章の index.html から 第三章の index.html を作る。第二章は変えない。
物語は story3.js に書き、起動（BOOT）の直前に読みこむ。"""
import re, sys
VER = sys.argv[1] if len(sys.argv) > 1 else '3.01'
SRC = '/home/claude/site/futeneko-world2/index.html'
DST = '/home/claude/site/futeneko-world3/index.html'
s = open(SRC, encoding='utf8').read()

def r(a, b, n=1):
    global s
    c = s.count(a)
    assert c >= 1 and (n is None or c == n), (c, a[:80])
    s = s.replace(a, b)

# スマホの直しは story3.js にも入っているので、第二章の分は外す
s = re.sub(r'<script id="touchfix">.*?</script>\n', '', s, flags=re.S)
s, n = re.subn(r"const VERSION='[^']+'", "const VERSION='" + VER + "'", s); assert n == 1, n
r("<title>フテ猫ワールド だい2しょう</title>", "<title>フテ猫ワールド だい3しょう</title>")
r('content="フテ猫ワールド">', 'content="フテ猫ワールド3">')
r("const SKEY=n=>'futeworld2_slot'+n;", "const SKEY=n=>'futeworld3_slot'+n;")
r("base:'futeneko-world/g0330/w2/'", "base:'futeneko-world/g0330/w3/'")
r('url(/futeneko-world2/title2.webp?v=1) center center/cover', 'url(/futeneko-world3/img/title3.webp?v=1) center center/cover')
r('aria-label="フテ猫ワールド だい2しょう まおうぐんの さいけん"', 'aria-label="フテ猫ワールド だい3しょう まおうの こと ゆうしゃの ゆめ"')
r('フテ猫ワールド だい２しょう<small>〜 まおうぐんの さいけん 〜</small>', 'フテ猫ワールド だい３しょう<small>〜 まおうの こと ゆうしゃの ゆめ 〜</small>')
r('⭐ だい2しょうの しゅじんこう ⭐', '⭐ だい3しょうの しゅじんこう ⭐')
r('まおうが いなくなった あとの せかい。ふぶきの なかで たおれて いた フテ猫は、やさしい <b>おじいさん</b>に たすけられた。<br>しんぶんの かぶとの したに かくした <b>ひみつ</b>を むねに、まちで はたらき、なかまを あつめ、<b>あたらしい まち</b>を つくる ぼうけんが はじまる！',
  'まおうの こ、フテ猫。こんどは <b>よっつの くに</b>を めぐる たびに でる。<br>ライバルの <b>クロネコ</b>と きそいながら、こまって いる ひとを たすけ、<b>じぶんの くに</b>を そだてよう。<br>まおうの こは、<b>ゆうしゃに なれる</b>の？')
r("ようこそ フテ猫ワールド だい2しょうへ！", "ようこそ フテ猫ワールド だい3しょうへ！")
r("mk2('🎒 だい1しょうの キャラで あそぶ',()=>openCh1Pick())", "mk2('🎒 だい2しょうの つづきから あそぶ',()=>w3PickOpen())")
r("/* ================= BOOT ================= */", "</script>\n<script src=\"/futeneko-world3/story3_m.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_2.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_3.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_4.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_5.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_6.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_e.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_f.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_g.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_h.js?v=" + VER + "\"></script>\n<script>\n'use strict';\n/* ================= BOOT ================= */")
r('url(/futeneko-world2/ev/dawn.webp?v=1) center/cover', 'url(/futeneko-world3/img/spring.webp?v=1) center/cover')
r('#charsel .cs-snow{', '#charsel .cs-snow{display:none;')

# ---- 第2話：北の国の分だけ、地図を北へ200マス広げる ----
r("OY=192, MW=680, MH=480,", "OY=392, MW=680, MH=680,")
r("base:'futeneko-world/g0330/w3/'", "base:'futeneko-world/g0330/w3n/'")
# まえからの土地の 木や岩の ならびを 変えないよう、もとの範囲を 先に ちらす
r("  for(let y=Y0+1;y<Y1-1;y++)for(let x=X0+1;x<X1-1;x++){if(inOld(x,y))continue;const i=idx(x,y);const t=tiles[i];if(inRect(x,y,{x:PORT.x-2",
  "  const W3YS=[];for(let y=-191;y<Y1-1;y++)W3YS.push(y);for(let y=Y0+1;y<-191;y++)W3YS.push(y);\n  for(const y of W3YS)for(let x=X0+1;x<X1-1;x++){if(inOld(x,y))continue;const i=idx(x,y);const t=tiles[i];if(inRect(x,y,{x:PORT.x-2")
r("let f;if(m.hideT>0)f=4;", "let f;if(m.w3f!=null)f=m.w3f;else if(m.hideT>0)f=4;")
r("G.cam.y=clamp(fy-G.vh/2,", "G.cam.y=clamp(fy-G.vh/2-(typeof n3CamY==='function'?n3CamY():0),")
r("if(!G.kj){c.strokeText(S.name,p.x,p.y-62);c.fillText(S.name,p.x,p.y-62);}", "if(!G.kj&&!G.n6ride){const nm=G.n6ku?'クロネコ':S.name;c.strokeText(nm,p.x,p.y-62);c.fillText(nm,p.x,p.y-62);}")
r("c.globalAlpha=0.38;drawAvatar0(c,S.ch,p.x", "c.globalAlpha=0.38;drawAvatar0(c,G.n6ku?'kuro':S.ch,p.x")
r("if(!G.kj&&!p.boat&&!G.dead&&!p.car&&!G.riding){c.save();c.globalAlpha=0.38;", "if(!G.kj&&!p.boat&&!G.dead&&!p.car&&!G.riding&&!G.n6ride){c.save();c.globalAlpha=0.38;")
r("const sp=p.boat?170:", "const sp=G.w3sled?(G.w3sledS>0?150:300):p.boat?(G.w3fast?270:170):")
r("['#b48aff','#8ad8ff','#d8c0ff'][(tx+ty)%3]", "['#b48aff','#8ad8ff','#d8c0ff'][Math.abs(tx+ty)%3]") # ddd8ff
r("(DIY.some(r=>r[1][d.drop[0][0]])?", "(!/^w3/.test(type)&&DIY.some(r=>r[1][d.drop[0][0]])?")
r("let t=tiles[idx(x,y)];const px=x*TS,py=y*TS;const lakeSand", "let t=w3GT(x,y,tiles[idx(x,y)]);const px=x*TS,py=y*TS;const lakeSand")  # 石だたみの下ぬり
r("c.drawImage(spr,tx*TS+16-sw/2+sh,ty*TS+TS+2-shh,sw,shh);if(snow){", "const w3a=(o===O.TREE||o===O.BIG)?w3TreeA(tx,ty):1;if(w3a<1)c.globalAlpha=w3a;c.drawImage(spr,tx*TS+16-sw/2+sh,ty*TS+TS+2-shh,sw,shh);if(w3a<1)c.globalAlpha=1;if(snow&&w3a===1){")
r("const dist=Math.round(Math.hypot(n.x-G.player.x,n.y-G.player.y)/TS);\n  c.font=", "const dist=n.dd!=null?n.dd:Math.round(Math.hypot(n.x-G.player.x,n.y-G.player.y)/TS);\n  c.font=")
r("c.strokeText(lab,0,ly);c.fillStyle='#fff';c.fillText(lab,0,ly);", "const lw=c.measureText(lab).width/2+6,lx=Math.max(lw-ex,Math.min(W-lw-ex,0));c.strokeText(lab,lx,ly);c.fillStyle='#fff';c.fillText(lab,lx,ly);")
r("lbl(q.x,q.y-60,n.n,'#fff4c8');if(mk){", "if(mk||Math.hypot(q.x-p.x,q.y-p.y)<170)lbl(q.x,q.y-60,n.n,'#fff4c8');if(mk){")
r("c.strokeText(n.n,n.x,n.y-58-b);c.fillStyle='#fff3b0';c.fillText(n.n,n.x,n.y-58-b);return;}", "if(Math.hypot(n.x-G.player.x,n.y-G.player.y)>170){c.strokeText(n.n,n.x,n.y-58-b);c.fillStyle='#fff3b0';c.fillText(n.n,n.x,n.y-58-b);}return;}")
r("else{c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2;c.strokeRect(ttx*TS+2", "else if(G.player.farm){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2;c.strokeRect(ttx*TS+2")
r("if(a&&(a.paused||(a.ended&&c!=='ending'))){", "if(a&&!(a.ended&&c==='ending')&&(a.paused||a.ended)){")  # うたが おわったら 鳴らし直さない
# ---- v3.76 もちもの・ちず・ダメージの ひょうじ ----
r("const keys=Object.keys(S.inv).sort((a,b)=>{const ca=ITEMS[baseOf(a)].cat,cb=ITEMS[baseOf(b)].cat;return ca<cb?-1:ca>cb?1:a<b?-1:1;});\n      if(!keys.length)h+='<div class=\"msg\">なにももっていないよ。</div>';",
  "const keys=Object.keys(S.inv).sort(w3ItSort);w3ItHd.c='';\n      if(!keys.length)h+='<div class=\"msg\">なにももっていないよ。</div>';")
r("""        h+=`<div class="row"><span class="ic">${icH(it)}</span><span class="nm">${esc(itemName(k))}<small>${CATN[it.cat]}${['w','a','s','x'].includes(it.cat)?'　'+gearStat(k):''}</small></span><b>×${S.inv[k]}</b>${b}</div>`;});""",
  """        h+=w3ItHd(k)+`<div class="row"><span class="ic">${icH(it)}</span><span class="nm">${esc(itemName(k))}<small>${['w','a','s','x'].includes(it.cat)?gearStat(k):it.cat==='heal'||it.cat==='food'?itemEff(it):it.cat==='furn'?'もようがえで おけるよ':''}</small></span><b>×${S.inv[k]}</b>${b}</div>`;});""")
r("const X=(x-MV.x)*K,Y=(y-MV.y)*K;c.strokeText(t,X,Y);c.fillText(t,X,Y);c.restore();};", "const X=(x-MV.x)*K,Y=(y-MV.y)*K;w3Lab.add(t,X,Y,t.startsWith('🧭')?'#ffd23f':'#fff');c.restore();};")
r("  c.setTransform(1,0,0,1,0,0);G.mapBase=c.getImageData(", "  {const z=mapMode==='world'?1.6:1,fs=mapMode==='world'?22:11,mx=(G.player.x/TS-MV.x)*K,my=(G.player.y/TS-MV.y)*K;c.font='bold '+fs+'px sans-serif';w3Lab.flush(c,cv.width,cv.height,fs,[mx-36*z,my-31*z,mx+36*z,my+10*z]);}\n  c.setTransform(1,0,0,1,0,0);G.mapBase=c.getImageData(")
r("background:${S.tv[t[0]]?'#ffe08a':'#eee'};color:${S.tv[t[0]]?'#5a3a10':'#999'}", "background:${S.tv[t[0]]?'#ffe08a':'#efe6d6'};color:${S.tv[t[0]]?'#5a3a10':'#6b5a48'}")
r("floatText(p.x,p.y-55,'-'+dmg,'#ff5050',16);", "dmg<=1?floatText(p.x,p.y-55,'🛡️カキン！','#cfe8ff',14):floatText(p.x,p.y-55,'-'+dmg,'#ff5050',16);")
# ---- v3.78 たたかいの あいだは なまえを けす ----
r("if(!G.kj&&!G.n6ride){const nm=G.n6ku", "if(!G.kj&&!G.n6ride&&(G.n6ku||coopActive())&&!w3InF()){const nm=G.n6ku")
r("if(!riding&&(st<2||!me)){const ty=E.y-(h||30)-4+dy;", "if(!riding&&!me&&(st<2||!me)&&!w3InF()){const ty=E.y-(h||30)-4+dy;")
# ---- v3.88 スティックは 短い うごきで ぜんそく・やじるしは ボタンの うらに かくさない ----
s=s.replace("d=Math.hypot(dx,dy),mx=50;","d=Math.hypot(dx,dy),mx=40;")
r("  c.scale(DPR,DPR);c.translate(ex,ey);\n  if(red)", "  {const be=$('btns'),q=be&&be.getBoundingClientRect();if(q&&q.width&&ex>q.left-34&&ey>q.top-58){if(q.top-58>TOPY)ey=q.top-58;else ex=q.left-44;}}\n  c.scale(DPR,DPR);c.translate(ex,ey);\n  if(red)")
# ---- v3.90 サクサク うごく ように ----
def r1(a,c):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,c)
r1("function drawGroundChunk(gcx,gcy){","function* w3GcG(gcx,gcy){")
r1("  return mk(GCH,GCH,(c)=>{\n    c.translate(-gcx*GCH","  const w3cv=document.createElement('canvas');w3cv.width=w3cv.height=GCH;{const c=w3cv.getContext('2d');\n    c.translate(-gcx*GCH")
r1("      let t=w3GT(x,y,tiles[idx(x,y)]);const px=x*TS","      if(x===TX0)yield;let t=w3GT(x,y,tiles[idx(x,y)]);const px=x*TS")
r1("rr(c,px+12,py+6,8,22,2);\n    }\n  });\n}\nfunction buildMini","rr(c,px+12,py+6,8,22,2);\n    }\n  }\n  return w3cv;\n}\nfunction drawGroundChunk(a,b){const g=w3GcG(a,b);let q;do q=g.next();while(!q.done);return q.value;}\nfunction buildMini")
r1("function buildGobSlimeTints(){","function* w3GobG(){")
r1("  for(const t of GOBT){const d","  for(const t of GOBT){yield;const d");r1("  for(const t of SLMT){const d","  for(const t of SLMT){yield;const d")
r1("function buildWolfTints(){buildGobSlimeTints();","function buildWolfTints(){w3Bg(w3WolfG());}\nfunction* w3WolfG(){yield* w3GobG();")
r1("  for(const t in WOLFT){try","  for(const t in WOLFT){yield;try")
r1("function buildGolTints(){","function buildGolTints(){w3Bg(w3GolG());}\nfunction* w3GolG(){")
r1("  for(const t in GOLT){const tc","  for(const t in GOLT){yield;const tc")
r1("  DPR=Math.min(2,window.devicePixelRatio||1);","  DPR=Math.min(G.w3q||2,window.devicePixelRatio||1);")
r1("  netProbe(NET.base,null,reg=>{\n    btn.disabled=false;","  w3Name(nm,reg=>{\n    btn.disabled=false;")
r1("なまえを かくにんちゅう…（10びょう くらい）","はじめるよ…")
r1("    else setTimeout(()=>toast('サーバーに つながらなかったので、つながったら とうろくするね'),2200);","")
# ---- v3.86 しゅじんこうの 絵を いちばん さきに よみこむ ----
import json as _j
_a3=_j.loads(re.search(r"const W3A3=(.*);\n", open('/home/claude/site/futeneko-world3/story3_g.js', encoding='utf8').read()).group(1))
_src={k:v['src'] for k,v in _a3.items()}
_pl="".join('<link rel="preload" as="script" href="'+u+'">\n' for u in re.findall(r'<script src="(/futeneko-world3/[^"]+)"', s))
r("<style>\n*{box-sizing:border-box", _pl+"<script>(function(){var U="+_j.dumps(_src)+",K={fute:1},n,q;window.__w3pre={};for(n=0;n<3;n++)try{q=JSON.parse(localStorage.getItem('futeworld3_slot'+n));if(q&&q.ch)K[q.ch==='chappy'&&q.nohat?'chappy_nohat':q.ch]=1;}catch(e){}for(n in K)if(U[n]){var im=new Image();try{im.fetchPriority='high';}catch(e){}im.src=U[n];window.__w3pre[U[n]]=im;}"+open("/home/claude/site/futeneko-world3/head3.js",encoding="utf8").read()+"\n})();</script>\n<style>\n*{box-sizing:border-box")
open(DST, 'w', encoding='utf8').write(s)
print('ok', VER, len(s))
