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
r("/* ================= BOOT ================= */", "</script>\n<script src=\"/futeneko-world3/story3.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_2.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_3.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_4.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_5.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_6.js?v=" + VER + "\"></script>\n<script src=\"/futeneko-world3/story3_e.js?v=" + VER + "\"></script>\n<script>\n'use strict';\n/* ================= BOOT ================= */")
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
open(DST, 'w', encoding='utf8').write(s)
print('ok', VER, len(s))
