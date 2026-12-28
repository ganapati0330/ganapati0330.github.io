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
r("/* ================= BOOT ================= */", "</script>\n<script src=\"/futeneko-world3/story3.js?v=" + VER + "\"></script>\n<script>\n'use strict';\n/* ================= BOOT ================= */")
r('url(/futeneko-world2/ev/dawn.webp?v=1) center/cover', 'url(/futeneko-world3/img/spring.webp?v=1) center/cover')
r('#charsel .cs-snow{', '#charsel .cs-snow{display:none;')
open(DST, 'w', encoding='utf8').write(s)
print('ok', VER, len(s))
