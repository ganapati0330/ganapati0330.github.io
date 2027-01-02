# フテ猫投資研究所などの動画用キャラ連番（スプライト）を描く。第7回の spr.py を直した版。
# usage: blender -b --python-use-system-env -P spr_fur.py -- CHAR MODE ACTIONS OUTDIR [WxH]
#   CHAR: F=フテ猫 / K=クロネコ / C=チャッピー / T=ちーちゃん（背1.40） / N=ヘルメットなしチャッピー（背1.0） / D=お父さん（v16、背1.50 に縮めて描く）,  MODE: preview か all,  ACTIONS: "Chat_Talk:02,News_Idle" など
#   目線: 項目に @cam（カメラ目線）/ @L / @R（画面の左右を見る）を付けられる（下の「目線」と README）
#   モデルの場所は環境変数 FUTENEKO_ROOT（既定 /mnt/user-data/uploads/futeneko/）。
#   2027-01-02〜 既定（台帳の正式版）: フテ猫 v248・クロネコ v99・チャッピー fix59（ギターの42本だけ fix60 を自動で使う）・ちーちゃん v138（背 1.40 のまま。既定は台帳どおり普段着、白衣は SPR_T_OUTFIT=clinic）・お父さん v20（背 1.50 のまま）。ヘルメットなしは v122 のまま。前は spr_fur_before_20270102.py。
#   2027-01-02〜 チャッピーの顔の絵に入っている口（IndependentMouth、fix59〜）: m0 は動きのキーどおり、m1/m2 は必ず奥へ下げて口が二重にならないようにする（CIM）。
#   2026-12-30 午前〜 ヘルメットなし N の既定を v122m に（v121 の、笑顔で口の端に出るしみを直した版。動き828・開いた口の形は同じ）。まぶたを閉じたときの茶色い影は描き方が原因だったので、描く直前に法線を覚え直す（_nh_normals。SPR_NHNORMAL=0 で前と同じ）。v121 で描くときは CHAPPYNH_GLB=chappy/nohelmet_v121/chappy_nohelmet_v121m.glb。前は spr_fur_before_20261230b.py。
#   2026-12-30〜 既定（台帳の正式版）: フテ猫 v247 Skit_v03（背 1.019）・クロネコ v94 Skit_v03・チャッピー fix52 Skit_v03（コントの動き Skit_* ×22 を追加）・ちーちゃん v129（背 1.40。写す枠は 1.50 のときのままなので、絵の中でもその分小さく写る）・ヘルメットなし v121。前は spr_fur_before_20261230.py。
#   2026-12-29〜 チャッピー C の既定を fix52 に（台帳の正式版。踊り HH200_* に笑顔・口・まばたき、ギター29本の右手を直した版。動き332は同じ）。踊りの m0 は動きに入っている口で描く（OWNMOUTH）。fix50 で描くときは CHAPPY_GLB=chappy/fix50/Chappy_Helmet_fix50_Dance200.glb。前は spr_fur_before_20261229.py。
#   2026-12-27 夜〜 ヘルメットなしチャッピー N の既定を v118m に（台帳の正式版。表情 Face_Sad・Face_Excited・Face_Blink が入り、News_Wave の掌・口の境目・右まぶた・襟元を直した版。動き343）。v117 で描くときは CHAPPYNH_GLB=chappy/nohelmet_v117/chappy_nohelmet_v117m.glb。前は spr_fur_before_20261227d.py。
#   2026-12-27 昼〜 既定（3D統合管理台帳の正式版）: フテ猫 v246m・クロネコ v94m・チャッピー fix50・ちーちゃん v123m・ヘルメットなしチャッピー v117m。踊り HH200_* ×200 が5体とも入った。前は spr_fur_before_20261227b.py。
#   2026-12-27 午後〜 お父さん D（father/v16/father_v16m.glb）を追加。口はモーフ A/I/U/E/O（DAD、mouth() 参照）。前は spr_fur_before_20261227c.py。
#   2026-12-27 昼〜 小道具（チャッピーのギター・マイク・ドラム、フテ猫のコーヒーカップ・マイク、クロネコのドラム）が動きに合わせて写る（set_props）。前と同じにするなら SPR_PROPS=0。クロネコのドラムは広い枠で描く。
#   2026-12-27 昼〜 ヘルメットなしチャッピー v117（Tripo3 C）の口（モーフ Lips・Aa）・頂点の色・右まぶたに対応（NHC）。v04 で描くときは CHAPPYNH_GLB=chappy/nohelmet_v04/chappy_nohelmet_v04m.glb。
#   2026-12-27〜 既定: フテ猫 v245m（走りながら解説する動き Explain_Run*_v245 など。今までの動きは v244 と同じ）・クロネコ v91m（表情のモーフと、感情つきの会話の動き Act_v91_* など。今までの動きは v87 と同じ絵）。ほかは前のまま。前は spr_fur_before_20261227.py。
#   2026-12-27〜 クロネコの表情モーフ: 動きに表情のキーがあればそのまま出し、無い動きでは0に戻す（set_morphs）。口パクは今までどおり3段階（SPR_VISEME=1 で動きに入っている仮の口パクのまま）。
#   2026-12-26〜 既定: フテ猫 v244m（説明の動き Explain_*_v244 ×12・歌 Sing_HandMic_*_v243 ×4 など、動き208）・クロネコ v87m（鼻・口元・ひげ、動き92）・ちーちゃん v118m（眼鏡・瞳・髪・靴、動き127）・チャッピー fix46（ギター Music_ElectricGuitar_* ×6、動き132）。ヘルメットなしは v04m のまま。
#   2026-12-26〜 頂点カラーで色を付けた材質（ちーちゃん v118 の目など）は頂点カラーの平均を材質の色にして描く（_vc_mats）。前は spr_fur_before_20261225.py。
#   2026-12-23 夜〜 既定: チャッピー fix45（ちーちゃんのヒップホップ5つ Dance_Chiichan_HipHop4_VideoApprox_* を足して126。形・骨・材質は fix44 と同じ）。フテ猫 v235m・クロネコ v81m・ちーちゃん v115m はそのまま。前は spr_fur_before_20261223.py。
#   2026-12-22 昼〜 既定: フテ猫 v235m（v232〜v234 の足の付け根のシワ直し＋ちーちゃんのヒップホップ5つ、動き188）、クロネコ v81m（ヒップホップ5つ、動き92）、ちーちゃん v115m（v114 の122＋ヒップホップ5つ、袖・白衣の作り直し、動き127）。前は spr_fur_before_20261222b.py。
#   2026-12-21〜 ヘルメットなしチャッピー N を v04m に（News_Wave・News_WaveFront の右手の掌を正面・指先を上に直した版。ほかは v03 と同じ）。前は spr_fur_before_20261221.py。
#   2026-12-20 午後（v79b のすぐ後）〜 クロネコを v80m に（ChatGPT 側で v79 にちーちゃんの踊りを入れた正式な版。中身は v79b と同じ、動き87）。前は spr_fur_before_20261220f.py。
#   2026-12-20 午後〜 クロネコを v79bm に（v79 にちーちゃんの踊り Dance_Chiichan_v110_PopDanceVariety を v77 ダンス版から移した版。動き87。形・ドラムは v79 のまま）。前は spr_fur_before_20261220e.py。
#   2026-12-20 昼すぎ〜 ちーちゃんを v114m に（ユーザーの指示で正式に。目の周りの継ぎ目を直した版、動き122。ふだんの口は v107 の笑顔より平らな一文字）。前は spr_fur_before_20261220c.py。
#   2026-12-20 昼〜 既定: フテ猫 v222m（頬の色・目尻を少しつり目に・眉毛とまつ毛を消す。動き170・口の方式は同じ）。クロネコ v79m・チャッピー fix44・ちーちゃん v107m はそのまま（ちー v114 は口が一文字なので保留）。前は spr_fur_before_20261220b.py。
#   2026-12-20 朝〜 既定: フテ猫 v217m（目を水平な半目に・足の接地。口は JawOpen のまま）、クロネコ v79m（ひげ・ドラムの作り込み）、チャッピー fix44（座り・ギターソロ）。ちーちゃんは v107m のまま（v112 は口の形が変わったので保留）。前は spr_fur_before_20261220.py。
#   2026-12-19 午後〜 フテ猫 v204m（目・口・鼻を参考画像に寄せ、鼻を立体に。口の方式は同じ JawOpen）、ちーちゃん v107m（口元と表情の連動）。前は spr_fur_before_20261219c.py。
#   2026-12-19 昼〜 既定: フテ猫 v200m（口まわりを作り直した版。口の方式は v190 と同じ JawOpen）、クロネコ v76m、チャッピー fix41、ちーちゃん v104m。前は spr_fur_before_20261219b.py。
#   2026-12-19 朝〜 フテ猫は v190m（口は体のモーフ JawOpen で開け閉め。mouth() 参照）。v145m で描くときは FUTE_GLB=matte_fix/futeneko_v145m.glb。前は spr_fur_before_v190.py。
#   2026-12-19〜 既定: フテ猫 v145m（v187 は口が作り直されたため保留）、クロネコ v69m、チャッピー fix38、ちーちゃん v89m。前は spr_fur_before_20261219.py。
#   2026-12-18 夜の既定: フテ猫 v145m（v135＋ダンス31種、動き142）、クロネコ v42m、チャッピー fix10、ちーちゃん v59m。
#   この前の既定（フテ v135m・クロ v28m・チャッピー fix2・ちー v17m）は spr_fur_before_20261218.py。
#   フテ猫の前の既定は v135m（2026-12-18〜。ChatGPT で直した v135＝v124＋モーフ式口パク用の口、動き111）。
#   v120 以降の口は骨の大きさ（0/1）で出し入れする作り。mouth() はそれに合わせて口パクする（SCALE_RIG）。
#   前の既定は spr_fur_before_v135.py（v124m）。
# 第7回の spr.py からの変更点（テカり・毛の質感・口まわり）
#   1. Workbench の「スペキュラ（ツヤの白い光）」を切った。これがテカテカの一番の原因（モデルのツヤ設定は Workbench では使われない）。
#   2. くぼみ・ふくらみの陰（キャビティ）を付けた。毛のとがりや毛束に陰が付き、ぬいぐるみの毛のように見える。
#   3. モデルを毛並み入りの版に変更（フテ猫 v71 以降に matte_fix.py をかけたもの、クロネコ v15）。
#      口・顔の貼り絵は透明部分が毛の色で塗ってあるので、透明の切り抜きで残る四角が見えない。
#   4. 光を少しやわらかく（studio ライトの回転で正面から少し上）。
import bpy, sys, math, os, time
U = os.environ.get('FUTENEKO_ROOT', '/mnt/user-data/uploads/futeneko/')
if not U.endswith(('/', '\\')): U += '/'
CH = {'F': (U + os.environ.get('FUTE_GLB', 'v248/futeneko_v248m.glb'), -14, 0.03),
      'K': (U + os.environ.get('KURO_GLB', 'kuroneko/v99/kuroneko_v99m.glb'), 14, 0.04),
      'C': (U + os.environ.get('CHAPPY_GLB', 'chappy/fix59/Chappy_Helmet_fix59_Integrated.glb'), 12, 0.04),
      'T': (U + os.environ.get('CHII_GLB', 'chiichan/v138/chiichan_v138_%s_m.glb' % os.environ.get('SPR_T_OUTFIT', 'day')), 12, 0.0),   # T=ちーちゃん（2026-12-12 追加）
      'D': (U + os.environ.get('FATHER_GLB', 'father/v20/father_v20m.glb'), 12, 0.0),   # D=お父さん（2026-12-27 追加）
      'N': (U + os.environ.get('CHAPPYNH_GLB', 'chappy/nohelmet_v122/chappy_nohelmet_v122m.glb'), 12, 0.0)}   # N（2026-12-21 v04＝v03 の手を振る動きの掌を正面に直した版が既定。2026-12-20 夜 v03＝Tripo で作り直した版。前の版は CHAPPYNH_GLB=chappy/nohelmet_v02/chappy_nohelmet_v02m.glb や v01）=ヘルメットなしチャッピー（2026-12-20 追加。骨・口の作りはちーちゃんと同じ、背1.0）
OLD = os.environ.get('SPR_OLD') == '1'   # 比較用: 第7回と同じ描き方
args = sys.argv[sys.argv.index('--') + 1:]
ch, mode, acts, out = args[:4]; res = args[4] if len(args) > 4 else '640x800'
f, rotz, mso = CH[ch]
# 2027-01-02: チャッピーは台帳の使い分けどおり、ギターの42本（75〜93・104〜106・121・127〜132・355〜367番）は fix60、ほかは fix59。
#   CHAPPY_GLB か GLB_C を指定したときは、その1つだけで描く。混ざっているときは、ギターの分を別の Blender で先に描いてから残りを描く。
C60 = 'chappy/fix60/Chappy_Helmet_fix60_Integrated.glb'
C60_ACTS = set('''Music_ElectricGuitar Music_ElectricGuitarSolo Music_ElectricGuitarGroove Music_ElectricGuitarHeadbang Music_ElectricGuitarArpeggio Music_ElectricGuitarPowerChord
Music_ElectricGuitarJump Music_ElectricGuitarBow Music_ElectricGuitarWideStance Music_ElectricGuitarJumpLanding Music_ElectricGuitarPrecision Music_ElectricGuitarFretwork
Music_BandVerse Music_BandChorus Music_BandSolo Music_BandCue Music_BandDrummerCue Music_BandBassGroove Music_BandFinalHit Music_GuitarVocalVerse Music_GuitarVocalChorus Music_GuitarVocalBallad
Music_ElectricGuitarSolo_Showtime Music_ElectricGuitar_CameraWink Music_ElectricGuitar_CameraPoint Music_ElectricGuitar_CrowdCheer Music_ElectricGuitar_ThumbsUp Music_ElectricGuitar_RockStar
Music_ElectricGuitar_FinalSalute Music_Guitar_Budokan58_Solo'''.split()) | {'Music_Guitar_Budokan58_Cut%02d' % i for i in range(1, 13)}
if ch == 'C' and not os.environ.get('CHAPPY_GLB') and not os.environ.get('GLB_C'):
    _sp = [x for x in acts.split(',') if x]; _g = [x for x in _sp if x.partition('@')[0].partition(':')[0] in C60_ACTS]
    if _g and len(_g) == len(_sp): f = U + C60
    elif _g:
        import subprocess
        subprocess.run([bpy.app.binary_path, '-b', '--python-use-system-env', '-P', os.path.abspath(__file__), '--', ch, mode, ','.join(_g), out, res], check=True)
        acts = ','.join(x for x in _sp if x not in _g)
    print('CHAPPY', os.path.basename(f), 'fix60 で描く動き', len(_g), flush=True)
# 体の向き（度。＋で画面の右を向く）。既定はフテ猫 -14（画面の右に立って左の相手を向く）、クロネコ・チャッピーは＋。
# 研究所セットのようにフテ猫が左・相手が右に立つときは、相手の方へ体を向けるため SPR_ROTZ=14（クロネコ・チャッピーは -14）を付ける。
if os.environ.get('SPR_ROTZ'): rotz = float(os.environ['SPR_ROTZ'])
if os.environ.get('GLB_' + ch): f = os.environ['GLB_' + ch]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.render.fps = 60
bpy.ops.import_scene.gltf(filepath=f)
sc = bpy.context.scene
rig = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
# 小道具（ギター・ストラップ・マイクなど、骨ではなく物そのものに大きさ・位置の動きが付いているもの）。
#   前は骨組みにしか動きを割り当てていなかったので、小道具は初期の大きさ0のままで写らなかった。
#   SPR_PROPS=対象のキャラ（既定 CFK。SPR_PROPS=0 で前と同じ）
PROPS = []
if ch in os.environ.get('SPR_PROPS', 'CFK'):
    for o in bpy.data.objects:
        if o is rig or o.type == 'ARMATURE': continue
        if any(s.target_id_type == 'OBJECT' and s.identifier == 'OB' + o.name for a in bpy.data.actions for s in a.slots):
            PROPS.append((o, o.matrix_basis.copy()))
def set_props(a):
    on = []
    for o, rest in PROPS:
        d = o.animation_data or o.animation_data_create()
        for t in d.nla_tracks: t.mute = True
        d.action = None; o.matrix_basis = rest
        sl = [s for s in a.slots if s.target_id_type == 'OBJECT' and s.identifier == 'OB' + o.name]
        if sl: d.action = a; d.action_slot = sl[0]; on.append(o.name)
    if PROPS: print('PROPS', a.name, len(on), '/', len(PROPS), flush=True)
for o in bpy.data.objects:
    if o.name.startswith('Icosphere'): o.hide_render = True
root = bpy.data.objects.new('Root', None); sc.collection.objects.link(root)
for o in list(bpy.data.objects):
    if o.parent is None and o is not root: o.parent = root
root.rotation_euler = (0, 0, math.radians(rotz))
# 2027-01-02: ちーちゃん v130〜 の glb は初期姿勢の背が 1.504。台帳の置く高さ 1.40 に、全体を 1 回だけ約 0.9307 倍する（頭だけに掛けない）。SPR_T_H=背 で変えられる
if ch == 'T':
    import re as _re
    _v = _re.search(r'_v(\d+)', os.path.basename(f))
    if _v and int(_v.group(1)) >= 130:
        _k = float(os.environ.get('SPR_T_H', '1.40')) / 1.504227; root.scale = (_k, _k, _k); print('CHII_H', round(1.504227 * _k, 4), flush=True)
# お父さん（D）: glb の背は 6.65（単位がほかの子と違う）。ちーちゃんと同じ枠で写るように、背 DAD_H（既定 1.50）に縮める
if ch == 'D':
    _k = float(os.environ.get('SPR_DAD_H', '1.5')) / 6.65; root.scale = (_k, _k, _k)
# 2026-12-19（クロネコ v69〜）: ドラムセット（DrumKit・DrumThrone・RemoteHiHatPedal とスティック Prop_Drumstick_*）が
#   いつも出ている作りなので、Music_Drums* の動きのときだけ描く。ほかの動きでは隠す。
DRUM = []
for o in bpy.data.objects:
    q = o
    while q is not None and q.name.split('.')[0] not in ('DrumKit', 'DrumThrone', 'RemoteHiHatPedal'): q = q.parent
    if q is not None or o.name.startswith('Prop_Drumstick'): DRUM.append(o)
def show_drums(on):
    for o in DRUM: o.hide_render = not on
ACT = {a.name.split('.')[0]: a for a in bpy.data.actions}
# 2026-12-17（v120〜）: 口が「骨の大きさ 0/1」で出し入れする作りの版がある（MouthOnly_* の骨がある版）。
#   その版では動きごとに、どの口パク（ふつう Mouth_Half/Open か、ドヤの歯 Mouth_TeethHalf/Open か）を使うかを、消す前の動きから調べておく。
FAM = {}
for a in bpy.data.actions:
    fam = None
    for l in a.layers:
        for s in l.strips:
            for cb in s.channelbags:
                for fc in cb.fcurves:
                    if fc.data_path.endswith('.scale') and any(kp.co[1] > 0.5 for kp in fc.keyframe_points):
                        if '"Mouth_TeethOpen"' in fc.data_path or '"Mouth_TeethHalf"' in fc.data_path: fam = 'teeth'
                        elif fam is None and ('"Mouth_Open"' in fc.data_path or '"Mouth_Half"' in fc.data_path): fam = 'normal'
    FAM[a.name] = fam
# 2026-12-29（チャッピー fix52〜）: 踊り HH200_* には、振付に合わせた口（小さい口・大きい口）が動きに入っている。
#   m0 はその口のまま描く（口が消えない）。m1/m2 は今までどおり半開・全開。
#   歌などの口パクで m0 を閉じ口にしたいときは SPR_DANCEMOUTH=0。
OWNMOUTH = set(); OWNFC = {}
if ch == 'C' and os.environ.get('SPR_DANCEMOUTH', '1') != '0':
    for a in bpy.data.actions:
        if a.name.startswith('HH200_') and any('"Mouth_Open"' in fc.data_path for l in a.layers for s in l.strips for cb in s.channelbags for fc in cb.fcurves): OWNMOUTH.add(a.name)
    for a in bpy.data.actions:
        if a.name in OWNMOUTH: OWNFC[a.name] = [fc for l in a.layers for s in l.strips for cb in s.channelbags for fc in cb.fcurves if 'Mouth_' in fc.data_path]
    print('OWNMOUTH', len(OWNMOUTH), flush=True)
for a in bpy.data.actions:
    if a.name in OWNMOUTH: continue
    for l in a.layers:
        for s in l.strips:
            for cb in s.channelbags:
                for fc in list(cb.fcurves):
                    if 'Mouth_' in fc.data_path: cb.fcurves.remove(fc)
                    elif ch in ('T', 'N') and ('"MouthOpen"' in fc.data_path or '"MouthCov"' in fc.data_path): cb.fcurves.remove(fc)
# --- 話すときの首・頭の振りを控えめに（第1話_恐竜 calm_pre.py と同じ考え。bpy 5 の channelbag 版。SPR_CALM 既定 0.33） ---
from mathutils import Quaternion as _Q
_CALM = float(os.environ.get('SPR_CALM', '1.0'))   # 既定は今までどおり（振りを変えない）。控えめにするときだけ SPR_CALM=0.33
# 2026-12-13（v83）: 向きを変えること自体が動きのもの（キョロキョロ・振り向く・そっぽ）は、
# 首振りを控えめにする SPR_CALM と目線（@cam/@L/@R・SPR_LOOK）をかけない（かけると首の回しが打ち消される）
NOLOOK = ('React_LookAround', 'React_TurnBack', 'React_Pui')
def _nolook(name): return name.split('.')[0].startswith(NOLOOK)
if _CALM < 0.999:
    for a in bpy.data.actions:
        if _nolook(a.name): continue
        for l in a.layers:
            for st in l.strips:
                for cb in st.channelbags:
                    for bn in ('mixamorig:Head', 'mixamorig:Neck', 'Head', 'Neck'):
                        path = 'pose.bones["%s"].rotation_quaternion' % bn
                        fcs = [cb.fcurves.find(path, index=i) for i in range(4)]
                        if any(f is None for f in fcs): continue
                        frs = sorted({round(k.co[0], 3) for f in fcs for k in f.keyframe_points})
                        qs = [_Q([f.evaluate(fr) for f in fcs]).normalized() for fr in frs]
                        if not qs: continue
                        acc = [0.0] * 4
                        for q in qs:
                            if q.dot(qs[0]) < 0: q = -q
                            for i in range(4): acc[i] += q[i]
                        mean = _Q(acc).normalized(); new = {}
                        for fr, q in zip(frs, qs):
                            if q.dot(mean) < 0: q = -q
                            new[fr] = mean.slerp(q, _CALM)
                        for i, f in enumerate(fcs):
                            for k in f.keyframe_points:
                                q = new.get(round(k.co[0], 3))
                                if q is None: continue
                                dd = q[i] - k.co[1]; k.co[1] = q[i]; k.handle_left[1] += dd; k.handle_right[1] += dd
                            f.update()
    print('CALM', _CALM, flush=True)
ad = rig.animation_data or rig.animation_data_create()
for t in ad.nla_tracks: t.mute = True
for m in bpy.data.materials:
    m.roughness = 1.0; m.specular_intensity = 0.0
    # 2026-12-22: Workbench は「選ばれている画像ノード」の色で描く。発光テクスチャ付きの材質（ヘルメットなしチャッピー tripo2 v45 など）では
    #   発光の画像（ほぼ黒）が選ばれて体が真っ黒になったので、Base Color につながる画像を選び直す
    if m.node_tree:
        for nd in m.node_tree.nodes:
            if nd.type == 'BSDF_PRINCIPLED' and nd.inputs['Base Color'].is_linked:
                fn = nd.inputs['Base Color'].links[0].from_node
                if fn.type == 'TEX_IMAGE': m.node_tree.nodes.active = fn
    if not OLD and ch in 'FK' and m.metallic < 0.3: m.metallic = 0.0

# 2026-12-26: 頂点カラーで色を付けた材質（ちーちゃん v118 の目など。画像なし）は Workbench では既定の白っぽい色になるので、
#   その材質の面の頂点カラーの平均 × 係数（Mix の掛け算の色）を材質の色にする
def _vc_mats():
    import numpy as _np
    for m in bpy.data.materials:
        if not m.node_tree: continue
        bs = [nd for nd in m.node_tree.nodes if nd.type == 'BSDF_PRINCIPLED']
        if not bs or not bs[0].inputs['Base Color'].is_linked: continue
        fn = bs[0].inputs['Base Color'].links[0].from_node
        if fn.type not in ('MIX', 'VERTEX_COLOR', 'MIX_RGB'): continue
        if fn.type != 'VERTEX_COLOR' and not any(l.from_node.type == 'VERTEX_COLOR' for i in fn.inputs if i.is_linked for l in i.links): continue
        fac = (1.0, 1.0, 1.0)
        if fn.type != 'VERTEX_COLOR':
            for i in fn.inputs:
                if not i.is_linked and getattr(i, 'type', '') == 'RGBA': fac = tuple(i.default_value[:3])
        tot = _np.zeros(3); n = 0
        for o in bpy.data.objects:
            if o.type != 'MESH' or not o.data.color_attributes or m.name not in [s.material.name for s in o.material_slots if s.material]: continue
            me = o.data; ca = me.color_attributes.active_color or me.color_attributes[0]
            idx = [k for k, s in enumerate(o.material_slots) if s.material == m]
            col = _np.zeros(len(ca.data) * 4); ca.data.foreach_get('color', col); col = col.reshape(-1, 4)[:, :3]
            for poly in me.polygons:
                if poly.material_index not in idx: continue
                ids = list(poly.loop_indices) if ca.domain == 'CORNER' else list(poly.vertices)
                tot += col[ids].sum(0); n += len(ids)
        if n:
            c = tot / n * _np.array(fac)
            m.diffuse_color = (float(c[0]), float(c[1]), float(c[2]), 1.0)
            print('VCMAT', m.name, [round(float(x), 3) for x in c], flush=True)
# [NHC] 画像の無い頂点カラー材質を、面ごとの色を持つ小さな画像に置きかえる（Workbench でも模様・瞳・口の色が出る）
NHC = ch == 'N' and any(o.type == 'MESH' and o.data.shape_keys and 'Aa' in o.data.shape_keys.key_blocks and 'Lips' in o.data.shape_keys.key_blocks for o in bpy.data.objects)
def _vc_palette():
    import numpy as _np
    S = 512
    for o in bpy.data.objects:
        if o.type != 'MESH' or not o.data.color_attributes: continue
        me = o.data; ca = me.color_attributes.active_color or me.color_attributes[0]
        mats = [i for i, m in enumerate(me.materials) if m and m.node_tree and not any(n.type == 'TEX_IMAGE' and n.image for n in m.node_tree.nodes)]
        if not mats: continue
        col = _np.zeros(len(ca.data) * 4, dtype=_np.float32); ca.data.foreach_get('color', col); col = col.reshape(-1, 4)[:, :3]
        nl = len(me.loops); lv = _np.zeros(nl, dtype=_np.int32); me.loops.foreach_get('vertex_index', lv)
        lc = col if ca.domain == 'CORNER' else col[lv]
        npol = len(me.polygons); st = _np.zeros(npol, dtype=_np.int32); tt = st.copy(); mi = st.copy()
        me.polygons.foreach_get('loop_start', st); me.polygons.foreach_get('loop_total', tt); me.polygons.foreach_get('material_index', mi)
        fc = _np.add.reduceat(lc, st, axis=0) / tt[:, None]
        fc = _np.clip(fc, 0, 1); sr = _np.where(fc <= 0.0031308, fc * 12.92, 1.055 * _np.power(fc, 1 / 2.4) - 0.055)
        for K in (255, 127, 63):                                 # まず8ビットの色そのまま。入りきらなければ粗く
            q = _np.round(sr * K).astype(_np.int64); code = (q[:, 0] * (K + 1) + q[:, 1]) * (K + 1) + q[:, 2]
            if len(_np.unique(code)) <= S * S: break
        uq, inv = _np.unique(code, return_inverse=True); inv = inv.ravel()
        px = _np.ones((S * S, 4), dtype=_np.float32)
        px[:len(uq), 0] = uq // (K + 1) ** 2 / K; px[:len(uq), 1] = uq // (K + 1) % (K + 1) / K; px[:len(uq), 2] = uq % (K + 1) / K
        img = bpy.data.images.new('VCPAL_' + o.name, S, S); img.pixels.foreach_set(px.ravel()); img.update()
        uvl = me.uv_layers.new(name='VCPAL') if len(me.uv_layers) < 8 else me.uv_layers[-1]
        uvl = me.uv_layers['VCPAL']; me.uv_layers.active = uvl; uvl.active_render = True
        fi = _np.repeat(inv, tt); uv = _np.stack([(fi % S + 0.5) / S, (fi // S + 0.5) / S], 1).astype(_np.float32)
        uvl.data.foreach_set('uv', uv.ravel())
        for i in mats:
            m = me.materials[i].copy(); me.materials[i] = m
            n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n
        print('VCPAL', ascii(o.name), len(uq), flush=True)
# ちーちゃん v123〜: 体の色の境目（painted edges）・髪・襟などが頂点の色。面ごとの色（材質の色または貼り絵 × 頂点の色）を小さな画像に並べて貼る。
#   同じメッシュの貼り絵の面はそのまま（UV は変えない）。SPR_VCFACE=0 で前と同じ（材質ごとの平均色）
def _vc_faces():
    import numpy as _np
    S = 512; lin = lambda c: _np.where(c <= 0.04045, c / 12.92, _np.power((_np.maximum(c, 0) + 0.055) / 1.055, 2.4))
    for o in list(bpy.data.objects):
        if o.type != 'MESH' or not o.data.color_attributes: continue
        me = o.data; ca = me.color_attributes.active_color or me.color_attributes[0]; npol = len(me.polygons); nl = len(me.loops)
        col = _np.zeros(len(ca.data) * 4, dtype=_np.float32); ca.data.foreach_get('color', col); col = col.reshape(-1, 4)[:, :3]
        lv = _np.zeros(nl, dtype=_np.int32); me.loops.foreach_get('vertex_index', lv); lc = col if ca.domain == 'CORNER' else col[lv]
        st = _np.zeros(npol, dtype=_np.int32); tt = st.copy(); mi = st.copy()
        me.polygons.foreach_get('loop_start', st); me.polygons.foreach_get('loop_total', tt); me.polygons.foreach_get('material_index', mi)
        vc = _np.add.reduceat(lc, st, axis=0) / tt[:, None]
        uvl = me.uv_layers.active or me.uv_layers.new(name='VCPAL'); uv = _np.zeros(nl * 2, dtype=_np.float32); uvl.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
        uc = _np.add.reduceat(uv, st, axis=0) / tt[:, None]
        base = _np.ones((npol, 3)); use = _np.zeros(npol, bool)
        for i, m in enumerate(me.materials):
            if not m or not m.node_tree: continue
            f = mi == i; b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
            im = next((n.image for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and n.image.colorspace_settings.name == 'sRGB'), None)
            if im:
                w, h = im.size; px = _np.zeros(w * h * im.channels, dtype=_np.float32); im.pixels.foreach_get(px); px = px.reshape(h, w, im.channels)
                x = _np.clip((uc[f, 0] % 1 * w).astype(int), 0, w - 1); y = _np.clip((uc[f, 1] % 1 * h).astype(int), 0, h - 1); base[f] = lin(px[y, x, :3])
                use |= f & (_np.abs(vc - 1).max(1) > 0.02)
            else:
                mx = next((n for n in m.node_tree.nodes if n.type == 'MIX' and n.data_type == 'RGBA'), None)   # glTF 取り込みは 頂点の色×材質の色 を混ぜる節で作る
                fac = [1, 1, 1]
                if mx:
                    for s in mx.inputs:
                        if s.type == 'RGBA' and not s.is_linked: fac = list(s.default_value)[:3]
                elif b and not b.inputs['Base Color'].is_linked: fac = list(b.inputs['Base Color'].default_value)[:3]
                base[f] = fac; use |= f
        if not use.any(): continue
        fc = _np.clip(base * vc, 0, 1); sr = _np.where(fc <= 0.0031308, fc * 12.92, 1.055 * _np.power(fc, 1 / 2.4) - 0.055)[use]
        for K in (255, 127, 63):
            q = _np.round(sr * K).astype(_np.int64); code = (q[:, 0] * (K + 1) + q[:, 1]) * (K + 1) + q[:, 2]
            uq, inv = _np.unique(code, return_inverse=True); inv = inv.ravel()
            if len(uq) <= S * S: break
        px = _np.ones((S * S, 4), dtype=_np.float32); n = len(uq)
        px[:n, 0] = uq // (K + 1) ** 2 / K; px[:n, 1] = uq // (K + 1) % (K + 1) / K; px[:n, 2] = uq % (K + 1) / K
        img = bpy.data.images.new('VCF_' + o.name, S, S); img.pixels.foreach_set(px.ravel()); img.update()
        idx = _np.zeros(npol, int); idx[use] = inv; lu = _np.repeat(use, tt); li = _np.repeat(idx, tt)[lu]
        uv[lu, 0] = (li % S + 0.5) / S; uv[lu, 1] = (li // S + 0.5) / S; uvl.data.foreach_set('uv', uv.ravel()); uvl.active_render = True
        for i in range(len(me.materials)):
            f = use & (mi == i)
            if not f.any(): continue
            m = me.materials[i].copy(); m.name = me.materials[i].name + ' VCF'; me.materials.append(m); mi[f] = len(me.materials) - 1
            nn = m.node_tree.nodes.new('ShaderNodeTexImage'); nn.image = img; m.node_tree.nodes.active = nn
        me.polygons.foreach_set('material_index', mi); me.update(); print('VCF', ascii(o.name), int(use.sum()), n, flush=True)
if ch == 'D':   # 画像が1枚も無く、材質の単色だけ。Workbench で同じ色が出るように、材質の色を表示の色にする
    for m in bpy.data.materials:
        b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None) if m.node_tree else None
        if b: m.diffuse_color = tuple(b.inputs['Base Color'].default_value)
if NHC: _vc_palette()
elif ch == 'T' and any(m.name.startswith('Chiichan | painted edges') for m in bpy.data.materials) and os.environ.get('SPR_VCFACE', '1') != '0': _vc_faces()
else: _vc_mats()
# [NHC] 本人の右まぶた（Lid.R / Happy.R で動く面）は裏返しで、閉じると暗い四角になる。描くときだけ表に返す
def _flip_lid_r():
    import bmesh as _bm, numpy as _np
    for o in bpy.data.objects:
        sk = o.data.shape_keys if o.type == 'MESH' else None
        if not sk or 'Lid.R' not in sk.key_blocks: continue
        kb = sk.key_blocks; me = o.data; n = len(me.vertices)
        g = lambda k: _np.array([v.co for v in kb[k].data])
        b, l = g('Basis'), g('Lid.R'); mv = _np.linalg.norm(l - b, axis=1) > 1e-5
        R = o.matrix_world.to_3x3(); fl = []; nb = 0
        for p in me.polygons:
            vs = list(p.vertices)
            if not mv[vs].all(): continue
            nn = R @ Vector(_np.cross(l[vs[1]] - l[vs[0]], l[vs[2]] - l[vs[0]]))
            nb += nn.y > 0; fl.append(p.index)
        if nb < len(fl) * 0.8: print('LIDR ok', nb, len(fl)); continue
        cn = _np.zeros(len(me.loops) * 3, dtype=_np.float32); me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3)
        if 'custom_normal' in me.attributes: me.attributes.remove(me.attributes['custom_normal'])
        bm = _bm.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table()
        _bm.ops.reverse_faces(bm, faces=[bm.faces[i] for i in fl]); bm.to_mesh(me); bm.free(); me.update()
        for i in fl: cn[list(me.polygons[i].loop_indices)] = 0   # 右まぶただけ形から計算（0=自動）、ほかは元の法線のまま
        me.normals_split_custom_set(cn.tolist())
        print('LIDR flipped', nb, len(fl), flush=True)
# Blender は形が動くと法線も一緒に回すので、まぶた・口の板・星は「出ている形」を基準に法線を覚え直す（影の四角・しみが出ない）
def _face_normals():
    import numpy as _np
    for o in bpy.data.objects:
        sk = o.data.shape_keys if o.type == 'MESH' else None
        if not sk or 'Star' not in sk.key_blocks or 'Lid.R' not in sk.key_blocks: continue
        me = o.data; n = len(me.vertices); kb = sk.key_blocks
        def g(k): a = _np.zeros(n * 3, dtype=_np.float32); kb[k].data.foreach_get('co', a); return a.reshape(-1, 3)
        b = g('Basis'); sh = b + sum(g(k) - b for k in ('Lid.L', 'Lid.R', 'Lips', 'Star') if k in kb)
        cn = _np.zeros(len(me.loops) * 3, dtype=_np.float32); me.corner_normals.foreach_get('vector', cn)
        me.vertices.foreach_set('co', sh.ravel()); me.update()
        me.normals_split_custom_set(cn.reshape(-1, 3).tolist())
        me.vertices.foreach_set('co', b.ravel()); me.update()
        print('FACE_NORMALS', n, flush=True)
if NHC:
    from mathutils import Vector
    _flip_lid_r(); _face_normals()

# --- 貼り絵の透明部分を面ごと削る（Workbench は画素ごとの透明を扱えない） ---
import bmesh, numpy as np
MAXC = 40 if OLD else 90
for o in bpy.data.objects:
    if o.type == 'MESH' and o.data.materials and any(k in o.name for k in ('Mouth', 'Face', 'Blink', 'Kao', 'Pocket', 'Lid', 'Happy')):
        # 2026-12-17（v116〜）: 1つのメッシュに貼り絵のマテリアルが複数ある（口の板など）。面ごとに自分のマテリアルの画像で削る
        PX = {}
        for mi, mat in enumerate(o.data.materials):
            imgs = [n.image for n in mat.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image] if mat and mat.node_tree else []
            if not imgs or imgs[0].depth != 32: continue
            img = imgs[0]; iw, ih = img.size; px = np.array(img.pixels[:], dtype=np.float32).reshape(ih, iw, 4)[..., 3]
            if px.min() > 0.9: continue
            PX[mi] = px
        if not PX: continue
        bm = bmesh.new(); bm.from_mesh(o.data); nq = len(bm.faces)
        cuts = max(0, min(MAXC, int(((40000 if OLD else 160000) / nq) ** 0.5) - 1))
        if cuts > 0: bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
        uv = bm.loops.layers.uv.active; dead = []
        for fa in bm.faces:
            px = PX.get(fa.material_index)
            if px is None: continue
            ih, iw = px.shape
            u = sum(l[uv].uv.x for l in fa.loops) / len(fa.loops); v = sum(l[uv].uv.y for l in fa.loops) / len(fa.loops)
            if px[min(ih - 1, max(0, int(v % 1 * ih))), min(iw - 1, max(0, int(u % 1 * iw)))] < 0.5: dead.append(fa)
        bmesh.ops.delete(bm, geom=dead, context='FACES'); bm.to_mesh(o.data); bm.free(); print('ALPHACUT', o.name, nq, cuts, len(o.data.polygons), flush=True)
P = rig.pose.bones
DREST = {pb.name: pb.matrix_basis.copy() for pb in P}; RESET = os.environ.get('SPR_RESET', 'DCFKTN')   # 2026-12-30: 全員を既定に（コントの動き Skit_* などキーの少ない動きに、前の動きの姿勢が残らないように）。前は DC
#   # 2026-12-29: C も既定に（fix52 のギターは右肩にもキーがあり、次の動きに右腕のずれが残るため）
# クロネコ v88〜 の表情モーフ（体と顔の板 5メッシュ）。動きにモーフのキーがあればそれを使い、無い動きでは全部 0 に戻す。
#   母音 Viseme_* のキーは外し、口パクは今までどおり mouth() で決める（SPR_VISEME=1 のときは動きに入っている仮の口パクのまま）。
KMORPH = [(o.name, o.data.shape_keys) for o in bpy.data.objects if ch == 'K' and o.type == 'MESH' and o.data.shape_keys and 'Viseme_A' in o.data.shape_keys.key_blocks]
KVIS = os.environ.get('SPR_VISEME') == '1'
if KMORPH and not KVIS:
    for a in bpy.data.actions:
        for l in a.layers:
            for st in l.strips:
                for cb in st.channelbags:
                    for fc in list(cb.fcurves):
                        if fc.data_path.startswith('key_blocks["Viseme_'): cb.fcurves.remove(fc)
# [NHC] ヘルメットなしチャッピー Tripo3 C（v112〜v116）: 口は「Speech and expression」メッシュのモーフ。
#   Lips=1 で開いた口が出て、Aa/Ih/Ou/Eh/Oh が形。まぶた・笑い目・髪の揺れなどは動きに入っているキーのまま使う。
NVIS = ('Lips', 'Aa', 'Ih', 'Ou', 'Eh', 'Oh'); NOMOUTH = set(); NSK = None; NSAD = {}   # NSAD=しょんぼりの口 MouthSad の動き（動きの名前→コマの値）
if NHC:
    KMORPH = [(o.name, o.data.shape_keys) for o in bpy.data.objects if o.type == 'MESH' and o.data.shape_keys]
    NSK = [sk for _, sk in KMORPH if 'Aa' in sk.key_blocks][0]
    for a in bpy.data.actions:
        cbs = [cb for l in a.layers for st in l.strips for cb in st.channelbags]
        mx = {}
        for cb in cbs:
            for fc in cb.fcurves:
                for v in NVIS:
                    if fc.data_path == 'key_blocks["%s"].value' % v: mx[v] = max([k.co[1] for k in fc.keyframe_points] + [mx.get(v, 0)])
        if mx.get('Oh', 0) > 0.5 and mx.get('Aa', 0) < 0.05: NOMOUTH.add(a.name)   # 驚き顔の丸い口はそのまま
        if KVIS or a.name in NOMOUTH: continue
        for cb in cbs:   # MouthSad は毎コマ mouth() で入れる（口を開けたとき ∩ を消すため）
            for fc in list(cb.fcurves):
                if fc.data_path == 'key_blocks["MouthSad"].value':
                    ks = sorted((k.co[0], k.co[1]) for k in fc.keyframe_points)
                    if max(v for _, v in ks) > 0.01: NSAD[a.name] = lambda f, ks=ks: __import__('numpy').interp(f, [k[0] for k in ks], [k[1] for k in ks])
                    cb.fcurves.remove(fc)
        for cb in cbs:
            for fc in list(cb.fcurves):
                if any(fc.data_path == 'key_blocks["%s"].value' % v for v in NVIS): cb.fcurves.remove(fc)
# 2027-01-02 [CIM] チャッピー fix59〜: 顔の絵に入っている口を奥へ下げるモーフ IndependentMouth。m0 は動きのキーのまま、m1/m2 は 1 にして二重の口を防ぐ。
CIM = None; CIMFC = {}
if ch == 'C':
    KMORPH = [(o.name, o.data.shape_keys) for o in bpy.data.objects if o.type == 'MESH' and o.data.shape_keys and 'IndependentMouth' in o.data.shape_keys.key_blocks]
    CIM = KMORPH[0][1] if KMORPH else None
    for a in bpy.data.actions: CIMFC[a.name] = [fc for l in a.layers for st in l.strips for cb in st.channelbags for fc in cb.fcurves if fc.data_path == 'key_blocks["IndependentMouth"].value']
# 2026-12-27: ちーちゃん（v119〜）とフテ猫（v232〜）も、動きに入っているモーフ（指差し・袖や足や腹のしわ直し・頬・眉）を使う。SPR_MORPH=0 で前と同じ。
#   口のモーフのキーだけ外し、口パクは mouth() で決める（SPR_VISEME=1 のときは動きに入っている口のまま）。
MOUTHKEYS = ('MouthRecess_', 'SmileViseme_', 'JawFollow', 'RoundedLip', 'JawOpen', 'CloseMouthAndMuzzle', 'Viseme_')
TFM = ch in ('T', 'F') and os.environ.get('SPR_MORPH', '1') != '0'
if TFM:
    KMORPH = [(o.name, o.data.shape_keys) for o in bpy.data.objects if o.type == 'MESH' and o.data.shape_keys]
    if not KVIS:
        for a in bpy.data.actions:
            for l in a.layers:
                for st in l.strips:
                    for cb in st.channelbags:
                        for fc in list(cb.fcurves):
                            if fc.data_path.startswith(tuple('key_blocks["' + v for v in MOUTHKEYS)): cb.fcurves.remove(fc)
# お父さん（v16）: 口は「Mouth interior / teeth / tongue」と笑いの線（Original curved gentle smile ×3）の6つのメッシュのモーフ A/I/U/E/O。
#   6つに同じ値を入れて口パクする（閉じ=全部0 で笑いの線、半開=A 0.45、全開=A 1）。笑う Laugh・驚く Surprise の口が入った動きは、動きのままの口。
#   眉・目・肩と座りの服のモーフは動きのキーのまま。SPR_VISEME=1 なら口も動きに入っているキーのまま。
DVIS = ('A', 'I', 'U', 'E', 'O'); DSK = []
if ch == 'D':
    KMORPH = [(o.name, o.data.shape_keys) for o in bpy.data.objects if o.type == 'MESH' and o.data.shape_keys]
    DSK = [sk for _, sk in KMORPH if all(v in sk.key_blocks for v in DVIS)]
    for a in bpy.data.actions:
        cbs = [cb for l in a.layers for st in l.strips for cb in st.channelbags]
        big = any(fc.data_path in ('key_blocks["Laugh"].value', 'key_blocks["Surprise"].value') and max(k.co[1] for k in fc.keyframe_points) > 0.05 for cb in cbs for fc in cb.fcurves)
        if big: NOMOUTH.add(a.name)
        if big or KVIS: continue
        for cb in cbs:
            for fc in list(cb.fcurves):
                if any(fc.data_path == 'key_blocks["%s"].value' % v for v in DVIS): cb.fcurves.remove(fc)
    print('DAD mouth meshes', len(DSK), 'own-mouth actions', sorted(NOMOUTH), flush=True)
def set_morphs(a):
    for on, sk in KMORPH:
        d = sk.animation_data or sk.animation_data_create()
        for t in d.nla_tracks: t.mute = True
        d.action = None
        for k in sk.key_blocks: k.value = 0.0
        sl = [x for x in a.slots if x.target_id_type == 'KEY' and x.identifier in ('KE' + on, 'KE' + sk.name)]
        if sl: d.action = a; d.action_slot = sl[0]
        print('MORPH', a.name, on, bool(sl), flush=True)
# 歯を見せる顔（ドヤ顔・ニヤリ）のときは、歯が上下に開く口（Mouth_TeethHalf/Open、v75 以降）で口パクする
TEETH_FACES = [b for b in ('Face_Doya', 'Kao_NyariGrin') if b in P] if 'Mouth_TeethHalf' in P else []
# 驚き顔（Face_Surprise）のときは、丸い口のまま大きさが変わる口（Mouth_OClosed/OHalf/OOpen、v76 以降）で口パクする
O_MOUTH = 'Mouth_OOpen' in P and 'Face_Surprise' in P
SCALE_RIG = 'MouthOnly_Face_Doya' in P
# 2026-12-19（フテ猫 v188〜）: 口は体のメッシュのモーフで開け閉めする作り（口の板は無い）。
#   v189〜 JawOpen（0=いつものムスッとした閉じ口、1=全開）。v188 は CloseMouthAndMuzzle（1=閉じ、0=全開）。
#   ChatGPT の Futeneko_lipsync_v18x.mjs と同じ決め方: 閉じ=0、半開=0.5、全開=1.0（m0/m1/m2）。母音 Viseme_* は使わず 0。
#   モーフに動きのキーが付いていても、描くときに戻されないよう、モーフの動きは外しておく（口は毎コマ mouth() で決める）。
MORPH_MOUTH = []
if ch == 'F':
    for o in bpy.data.objects:
        sk = o.data.shape_keys if o.type == 'MESH' else None
        if sk and ('JawOpen' in sk.key_blocks or 'CloseMouthAndMuzzle' in sk.key_blocks):
            MORPH_MOUTH.append(sk)
            if sk.animation_data and not TFM: sk.animation_data_clear()
    if MORPH_MOUTH: print('MORPH_MOUTH', [k.name for sk in MORPH_MOUTH for k in sk.key_blocks if k.name != 'Basis'], flush=True)
# 2026-12-30: ヘルメットなし v118〜: 描く直前に、いま出ている形（まぶた・口・頬・笑顔）を基準に法線を覚え直す（まぶたの茶色い影・笑顔の口の端のしみを消す）。SPR_NHNORMAL=0 で前と同じ
_NHN = {}
def _nh_normals():
    import numpy as _np
    if not NHC or os.environ.get('SPR_NHNORMAL', '1') == '0': return
    for o in bpy.data.objects:
        sk = o.data.shape_keys if o.type == 'MESH' else None
        if not sk: continue
        kb = sk.key_blocks; me = o.data; n = len(me.vertices)
        names = [k.name for k in kb[1:] if not k.name.startswith('Hair_') and k.name not in NVIS]   # 口の形（Lips・Aa…）は入れない（入れると開いた口のまわりに四角い境目が出る）
        if not names: continue
        st = _NHN.get(o.name)
        if st is None:
            def g(k): a = _np.zeros(n * 3, dtype=_np.float32); kb[k].data.foreach_get('co', a); return a
            cn = _np.zeros(len(me.loops) * 3, dtype=_np.float32); me.vertices.foreach_set('co', g(kb[0].name)); me.update(); me.corner_normals.foreach_get('vector', cn)
            b = g(kb[0].name); st = _NHN[o.name] = {'b': b, 'd': {k: g(k) - b for k in names}, 'cn': cn.reshape(-1, 3).tolist(), 'w': None}
        step = 0.05 if n > 50000 else 0.01   # 顔は頂点が多いので 0.05 きざみ
        w = tuple(round(round(max(kb[k].value, 0) / step) * step, 3) if not kb[k].mute else 0.0 for k in names)
        if w == st['w']: continue
        sh = st['b'] + sum(st['d'][k] * v for k, v in zip(names, w) if v) if any(w) else st['b']
        me.vertices.foreach_set('co', sh); me.update(); me.normals_split_custom_set(st['cn'])
        me.vertices.foreach_set('co', st['b']); me.update(); st['w'] = w
def mouth(m):
    if CIM:
        for fc in CIMFC.get(ad.action.name, []) if ad.action else []: fc.mute = m != 0
        if m: CIM.key_blocks['IndependentMouth'].value = 1.0
        elif ad.action and CIMFC.get(ad.action.name): sc.frame_set(sc.frame_current)
        else: CIM.key_blocks['IndependentMouth'].value = 0.0
    if ch == 'C':
        own = OWNFC.get(ad.action.name, []) if ad.action else []
        for fc in own: fc.mute = m != 0          # 描くときに動きの口で上書きされないよう、m1/m2 では動きの口を止める
        if own and m == 0: sc.frame_set(sc.frame_current); return
        for n in ('Mouth_Default', 'Mouth_Half', 'Mouth_Open'):   # 踊りの口の位置・大きさを消してから、下で決める
            if n in P: P[n].location = (0, 0, 0); P[n].scale = (1, 1, 1)
    if ch == 'D':
        if KVIS or (ad.action and ad.action.name in NOMOUTH): return
        for sk in DSK:
            for v in DVIS: sk.key_blocks[v].value = {0: 0.0, 1: 0.45, 2: 1.0}[m] if v == 'A' else 0.0
        return
    if NHC:
        if KVIS or (ad.action and ad.action.name in NOMOUTH): return
        kb = NSK.key_blocks
        for v in NVIS: kb[v].value = 0.0
        if NSAD:   # しょんぼり顔: 閉じは ∩ の口、話すと開く口（v04 と同じ）
            kb['MouthSad'].value = 0.0 if m else NSAD.get(ad.action.name, lambda f: 0.0)(sc.frame_current) if ad.action else 0.0
        if m: kb['Lips'].value = 1.0; kb['Aa'].value = {1: 0.45, 2: 1.0}[m]
        return
    if TFM and KVIS: return
    if MORPH_MOUTH:
        v = {0: 0.0, 1: 0.5, 2: 1.0}[m]
        for sk in MORPH_MOUTH:
            kb = sk.key_blocks
            if 'JawOpen' in kb: kb['JawOpen'].value = v
            elif 'CloseMouthAndMuzzle' in kb: kb['CloseMouthAndMuzzle'].value = 1.0 - v
            for k in kb:
                if k.name.startswith('Viseme_'): k.value = 0.0
        return
    if ch in ('T', 'N'):   # ちーちゃん・ヘルメットなしチャッピー: 口は骨のスケール（MouthOpen を縦に開く／MouthCov が閉じ口）。驚き顔（MouthO）のときはそのまま
        OFF = 0.0001
        if TFM:   # 台帳の会話動作（Conversation_*_LipSync）と同じ作り: 口の板は縮めず、SmileViseme_○ と MouthRecess_○（口まわりのくぼみ）を同じ母音で組にする。半開=い、全開=あ、閉じ=閉じ口の板
            kbs = [k for _, sk in KMORPH for k in sk.key_blocks if k.name.startswith(('MouthRecess_', 'SmileViseme_'))]
            big = P['MouthO'].scale[0] > 0.01; w = 'O' if big else {0: '', 1: 'I', 2: 'A'}[m]
            for k in kbs: k.value = 1.0 if w and k.name == 'MouthRecess_' + w or (w and not big and k.name == 'SmileViseme_' + w) else 0.0
            if not big and any(k.name == 'SmileViseme_I' for k in kbs):
                P['MouthOpen'].scale = (1, 1, 1) if m else (OFF, OFF, OFF); P['MouthCov'].scale = (OFF, OFF, OFF) if m else (1, 1, 1); return
        if 'MouthSad' in P and P['MouthSad'].scale[0] > 0.01:   # N のしょんぼり顔: 閉じは ∩ の口、話すと開く口
            v = {0: 0.0, 1: 0.55, 2: 1.0}[m]
            P['MouthCov'].scale = (OFF, OFF, OFF)
            if v > 0: P['MouthSad'].scale = (OFF, OFF, OFF); P['MouthOpen'].scale = (1, v, 1)
            else: P['MouthOpen'].scale = (OFF, OFF, OFF)
            return
        if P['MouthO'].scale[0] > 0.01:
            P['MouthOpen'].scale = (OFF, OFF, OFF); P['MouthCov'].scale = (OFF, OFF, OFF); return
        v = {0: 0.0, 1: 0.55, 2: 1.0}[m]
        P['MouthOpen'].scale = (1, v, 1) if v > 0 else (OFF, OFF, OFF)
        P['MouthCov'].scale = (OFF, OFF, OFF) if v > 0 else (1, 1, 1)
        return
    if SCALE_RIG:   # v120〜: 口の板は骨の大きさで出し入れ。開いた口は ふつう＝Mouth_Half/Open、ドヤ＝Mouth_TeethHalf/Open
        fam = FAM.get(ad.action.name) if ad.action else None
        for n in ('Mouth_Half', 'Mouth_Open', 'Mouth_TeethHalf', 'Mouth_TeethOpen', 'Mouth_OClosed', 'Mouth_OHalf', 'Mouth_OOpen'):
            if n in P: P[n].scale = (0, 0, 0)
        if fam is None: return   # 口パクの無い動き（驚く・顔芸など）は動きのままの口
        on = {'normal': ('Mouth_Half', 'Mouth_Open'), 'teeth': ('Mouth_TeethHalf', 'Mouth_TeethOpen')}[fam]
        closed = 'MouthOnly_Face_Doya' if fam == 'teeth' else 'MouthOnly_Face_Smile'
        if m:
            P[on[m - 1]].scale = (1, 1, 1)
            if closed in P: P[closed].scale = (0, 0, 0)   # 閉じ口の板は隠す（2枚重ねない）
        elif fam == 'teeth' and closed in P:
            P[closed].scale = (1, 1, 1)                    # ドヤの閉じ口（ω）
        return
    tz = max([P[b].location[2] for b in TEETH_FACES] + [0.0])
    teeth = tz > 0.03
    oz = P['Face_Surprise'].location[2] if O_MOUTH else 0.0
    omo = oz > 0.03 and not teeth
    for n, v in (('Mouth_Half', 1), ('Mouth_Open', 2)):
        if n in P: P[n].location[2] = mso if (m == v and not teeth and not omo) else 0.0
    for n, v in (('Mouth_TeethHalf', 1), ('Mouth_TeethOpen', 2)):
        if n in P: P[n].location[2] = tz if (m == v and teeth) else 0.0
    if O_MOUTH:
        for n, v in (('Mouth_OClosed', 0), ('Mouth_OHalf', 1), ('Mouth_OOpen', 2)):
            P[n].location[2] = oz if (m == v and omo) else 0.0
    if ch == 'C' and 'Mouth_Default' in P: P['Mouth_Default'].location[2] = -0.06 if m else 0.0

# --- 目線（2026-12-07）: 首と頭をカメラや話し相手の方へ向ける ---------------------------
# ACTIONS の各項目に「@向き」を付ける。向きは cam（カメラ目線）/ L（画面の左を見る）/ R（画面の右を見る）
#   / 数字（度。0=カメラ、＋で画面の右、－で左）。付けなければ今までどおり（動きのままの向き）。
#   例: "Chat_Talk:02@cam,Chat_Listen@L"   全部に同じ向きを付けるなら SPR_LOOK=cam。
# 動きの首振りやうなずきは残したまま、顔の向きだけを毎コマ測って足りない分を首(35%)と頭(65%)で回す。
# フテ猫は黒目も動かす（顔の貼り絵の白目の中で黒目をずらす）。首で回しきれない分と、L/R のときの「横目」。
from mathutils import Vector, Matrix
LOOK_DEF = os.environ.get('SPR_LOOK', '')
LOOK_DEG = float(os.environ.get('SPR_LOOK_DEG', '40'))      # L/R のとき顔をカメラから何度まわすか
LOOK_MAX = float(os.environ.get('SPR_LOOK_MAX', '50'))      # 首＋頭で回す上限（度）
PUPIL_PX = float(os.environ.get('SPR_PUPIL', '1'))           # 黒目の動きの強さ（0で動かさない）
HB, NB = ('Head', 'Neck') if ch in ('T', 'N', 'D') else ('mixamorig:Head', 'mixamorig:Neck')
look_e = bpy.data.objects.new('LookCtl', None); sc.collection.objects.link(look_e)
LOOK_WORLD = os.environ.get('SPR_LOOK_AXIS', 'world') != 'bone'
for bn, share in ((NB, 0.35), (HB, 0.65)):
    c = P[bn].constraints.new('TRANSFORM'); c.name = 'Look'
    c.target = look_e; c.target_space = 'WORLD'
    c.map_from = 'LOCATION'; c.from_min_x = -1.0; c.from_max_x = 1.0
    c.map_to = 'ROTATION'
    if LOOK_WORLD:
        # 2026-12-10: 首・頭を「真上を軸」に回す（世界の縦軸）。前は骨の軸で回していたので、
        # 前かがみの首だと横を向くときに頭が傾き、帽子ごと斜めにねじれて見えた。
        c.owner_space = 'WORLD'
        c.map_to_x_from = 'Y'; c.map_to_y_from = 'Z'; c.map_to_z_from = 'X'
        c.to_min_z_rot = -math.pi * share; c.to_max_z_rot = math.pi * share
        c.mix_mode_rot = 'BEFORE'
    else:
        c.owner_space = 'LOCAL'
        c.map_to_x_from = 'Y'; c.map_to_y_from = 'X'; c.map_to_z_from = 'Z'
        c.to_min_y_rot = -math.pi * share; c.to_max_y_rot = math.pi * share   # 入力 ±1 = ±180度の share 分
        c.mix_mode_rot = 'AFTER'
_hb = rig.data.bones[HB]
FWD_L = ((rig.matrix_world @ _hb.matrix_local).to_3x3().inverted() @ Vector((0, -1, 0))).normalized()  # 頭の「前」（ボーンの座標で）
if NHC: FWD_L = Vector((0, 0, 1))   # 2026-12-27: ヘルメットなし v117 は頭の骨の初期の向きが顔と73度ずれている。骨のZが顔の前（ずれたままだと @cam で横を向く）
def _head_yaw():
    m = (rig.matrix_world @ P[HB].matrix).to_3x3()
    f = m @ FWD_L; up = m @ Vector((0, 1, 0))
    return math.degrees(math.atan2(f.x, -f.y)), (1 if up.z >= 0 else -1)   # 0=カメラ向き、＋=画面の右
def look_target(spec):
    if spec in ('', 'front', 'none'): return None
    if spec == 'cam': return 0.0
    if spec == 'L': return -LOOK_DEG
    if spec == 'R': return LOOK_DEG
    return float(spec)

# 黒目: 顔の貼り絵（白目＝クリーム色）の各行で、白目の幅の中にある黒目をずらす
FACE_IMGS = []
if ch == 'F' and PUPIL_PX > 0:
    for o in bpy.data.objects:
        if o.type == 'MESH' and ('Face' in o.name or 'Kao' in o.name) and o.data.materials:
            for n in o.data.materials[0].node_tree.nodes:
                if n.type == 'TEX_IMAGE' and n.image and n.image not in FACE_IMGS: FACE_IMGS.append(n.image)
_pupil_src, _pupil_cur = {}, {}
def _shift_pupils(a, dx):
    h, w = a.shape[:2]; out = a.copy()
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    cream = (al > 0.6) & (r > 0.80) & (g > 0.78) & (b > 0.62) & (b < 0.95) & (r - b > 0.04)
    dark = (al > 0.6) & ((r + g + b) < 1.2)
    fill = np.array([0.99, 0.94, 0.85, 1.0], dtype=np.float32)
    for x0, x1 in ((int(w * 0.03), int(w * 0.48)), (int(w * 0.52), int(w * 0.97))):
        cm = cream[:, x0:x1]
        rows = np.where(cm.sum(1) > 6)[0]
        for y in rows:
            xs = np.where(cm[y])[0]; sa, sb = xs[0], xs[-1]
            if sb - sa < 12: continue
            seg = dark[y, x0 + sa:x0 + sb + 1]
            ps = np.where(seg)[0]
            if len(ps) == 0: continue
            p0, p1 = sa + ps[0], sa + ps[-1]
            # 黒目のふち（なめらかな境目）も一緒に運ぶため少し広めに取る
            q0, q1 = max(sa, p0 - 3), min(sb, p1 + 3)
            piece = a[y, x0 + q0:x0 + q1 + 1].copy()
            mrow = out[y, x0 + sa:x0 + sb + 1]
            col = a[y, x0 + sa + 1] if cream[y, x0 + sa + 1] else fill
            mrow[:] = col                       # 白目の幅をいったん白目の色で塗る
            n0 = q0 + dx; n1 = q1 + dx
            c0, c1 = max(sa, n0), min(sb, n1)
            if c1 >= c0: out[y, x0 + c0:x0 + c1 + 1] = piece[c0 - n0:c1 - n0 + 1]
    return out
def set_pupils(level):
    # level: -2..2（＋で画面の右を見る）。黒目は白目の幅の約 0.14*level 動く
    for img in FACE_IMGS:
        if _pupil_cur.get(img.name) == level: continue
        iw, ih = img.size
        if img.name not in _pupil_src:
            _pupil_src[img.name] = np.array(img.pixels[:], dtype=np.float32).reshape(ih, iw, 4)
        src = _pupil_src[img.name]
        tile = 512 if ih % 512 == 0 else ih
        if level == 0: arr = src
        else:
            dx = int(round(level * 0.045 * iw * PUPIL_SIGN))
            arr = np.concatenate([_shift_pupils(src[y:y + tile], dx) for y in range(0, ih, tile)], 0)
        img.pixels.foreach_set(arr.ravel()); img.update(); _pupil_cur[img.name] = level
PUPIL_SIGN = -1.0   # 貼り絵の左右は画面と逆
LOOK_HOLD = float(os.environ.get('SPR_LOOK_HOLD', '0.6'))   # 1=毎コマぴったり向け続ける、0=動きの首振りをそのまま残す
def plan_look(spec, f0, f1):
    # 動きの間の平均の顔の向きを測り、それを目標に合わせる「足し分」を決める（首振り・うなずきは残る）
    tgt = look_target(spec)
    if tgt is None: return None
    look_e.location.x = 0.0; ys = []
    for fr in range(f0, f1 + 1, 4):
        sc.frame_set(fr); ys.append(_head_yaw())
    sgn = 1 if (LOOK_WORLD or sum(s for _, s in ys) >= 0) else -1
    mean = sum(y for y, _ in ys) / len(ys)
    return {'tgt': tgt, 'base': (tgt - mean + 180) % 360 - 180, 'sgn': sgn}
def apply_look(plan, fr):
    look_e.location.x = 0.0
    if plan is None:
        if FACE_IMGS: set_pupils(0)
        return
    tgt, sgn = plan['tgt'], plan['sgn']
    want = plan['base']
    if LOOK_HOLD > 0:                            # そのコマのずれの一部も直す
        sc.frame_set(fr); cur = _head_yaw()[0]
        want += LOOK_HOLD * (((tgt - cur + 180) % 360 - 180) - plan['base'])
    want = max(-LOOK_MAX, min(LOOK_MAX, want))
    look_e.location.x = sgn * want / 180.0
    sc.frame_set(fr)
    rest = tgt - _head_yaw()[0]                  # 首で回しきれなかった分
    if os.environ.get('SPR_LOOK_DEBUG'):
        up = (rig.matrix_world @ P[HB].matrix).to_3x3() @ Vector((0, 1, 0))
        print('LOOK', tgt, fr, 'want', round(want, 1), 'rest', round(rest, 1), 'roll', round(math.degrees(math.atan2(up.x, up.z)), 1), flush=True)
    if FACE_IMGS:
        side = (1 if tgt > 0 else -1) if abs(tgt) >= 20 else 0
        lv = max(-2, min(2, side + int(round(rest / 20.0))))
        set_pupils(lv * (1 if PUPIL_PX else 0))

cam = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam')); sc.collection.objects.link(cam); sc.camera = cam
# 2026-12-10: クロネコ v21 から、骨（KuronekoRig）ごと 1.10 倍に大きくして背をフテ猫より少し高くした。
# 写す枠も骨の大きさに合わせて広げ、ダンスなどで耳が枠からはみ出さないようにする
# （連番の絵は v20 と同じ大きさに写る。動画の中での背の高さは、合成側の身長 px（README「3人の大きさ」）で決める）。
FRAME = float(os.environ.get('SPR_FRAME', '%.4f' % (rig.matrix_world.to_scale()[2] if ch == 'K' else (1.5 if ch in 'TD' else 1.438 if NHC else 1.0))))
cam.data.type = 'ORTHO'; cam.data.ortho_scale = float(os.environ.get('SPR_SCALE', '%.4f' % (1.25 * FRAME)))
cam.location = (0, -5, float(os.environ.get('SPR_CZ', '%.4f' % (0.52 * FRAME)))); cam.rotation_euler = (math.radians(90), 0, 0)
sc.render.engine = 'BLENDER_WORKBENCH'
s = sc.display.shading; s.light = 'STUDIO'; s.color_type = 'TEXTURE'
if OLD:
    try: s.show_specular_highlight = True
    except: pass
else:
    s.show_specular_highlight = False          # 1. テカりの元
    if ch in 'FK':                              # 2. 毛束の陰（チャッピーは服なので付けない）
        s.show_cavity = True; s.cavity_type = 'BOTH'
        s.cavity_ridge_factor = 0.6; s.cavity_valley_factor = 1.2
        s.curvature_ridge_factor = 0.5; s.curvature_valley_factor = 0.9
    s.studiolight_rotate_z = math.radians(-20)
sc.render.film_transparent = True; sc.render.resolution_percentage = 100
w, h = map(int, res.split('x')); sc.render.resolution_x = w; sc.render.resolution_y = h
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.image_settings.compression = 15
sc.view_settings.view_transform = 'Standard'
try: sc.display.render_aa = '8'
except: pass
os.makedirs(out, exist_ok=True)
# --- 2026-12-20: セット（背景3D）を後ろに置いて描く。SET= を付けたときだけ。付けなければ今までどおり透明の連番。 ---
#   SET=sets/2026-12-20/Chiichan_Clinic_Background_v1.glb（FUTENEKO_ROOT から、または絶対パス）
#   SET_POS=x,y[,z]  キャラが立つ場所（セットの座標、m）。z を省くと真上から下へ光線を当てて床の高さを自動で取る。既定 0,0
#   SET_ROT=度       セットを Z 軸で回す（キャラの向きはそのまま）。既定 0
#   SET_SCALE=倍     セットの大きさ。既定 1（キャラは背 1m 前後。README「セット」参照）
#   SET_CAM=         空=今までの正面の平行投影カメラ（キャラの大きさは変わらない）、
#                    セットのカメラ名の一部（例 main / three / diagonal / master）＝セットに入っているカメラで撮る、
#                    x,y,z,tx,ty,tz[,焦点mm]＝キャラを原点にした座標で、その位置から tx,ty,tz を見る透視カメラ
#   SET_HIDE=正規表現  隠すオブジェクト名（既定で光の筋・もや "visible cone|haze|smoke|fog|volum" は隠す。Workbench では灰色の塊になるため）
#   SET_BG=r,g,b     セットの外の背景色（0〜1）。既定 0.05,0.05,0.07
#   SET_SHADOW=0/1   キャラの影（Workbench の影）。既定 1
#   SET_PLATE=1      キャラを消したセットだけの絵を OUTDIR/SET_<セット名>_plate.png に1枚描く（同じカメラなので連番を重ねると位置が合う）。
#                    ACTIONS を - にするとこの1枚だけ描いて終わる。
SET = os.environ.get('SET', '')
if SET:
    import re
    from mathutils import Vector as _V, Matrix as _M
    sp = SET if os.path.isabs(SET) else U + SET
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=sp)
    snew = [o for o in bpy.data.objects if o not in before]
    setroot = bpy.data.objects.new('SetRoot', None); sc.collection.objects.link(setroot)
    for o in snew:
        if o.parent is None: o.parent = setroot
    hide_re = re.compile(os.environ.get('SET_HIDE', '') or r'(?i)(visible cone|haze|smoke|fog|volum)')
    for o in snew:
        if o.type == 'LIGHT' or hide_re.search(o.name) or (os.environ.get('SET_HIDE') and hide_re.search(o.name)):
            o.hide_render = True; o.hide_viewport = True
    ss = float(os.environ.get('SET_SCALE', '1')); setroot.scale = (ss, ss, ss)
    srot = math.radians(float(os.environ.get('SET_ROT', '0')))
    pp = [float(v) for v in os.environ.get('SET_POS', '0,0').split(',')]
    px, py = pp[0] * ss, pp[1] * ss
    if len(pp) > 2: pz = pp[2] * ss
    else:   # 床の高さを自動で取る（キャラの体は一時的に外して光線を当てる）
        cast0 = [o for o in bpy.data.objects if o not in snew and not o.hide_viewport]
        for o in cast0: o.hide_viewport = True
        bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get(); pz = 0.0
        for z0 in (1.2, 2.0, 3.0):   # 低いところから当てる（天井や照明に当たらないように）
            hit, loc, *_ = sc.ray_cast(dg, _V((px, py, z0 * ss)), _V((0, 0, -1)))
            if hit: pz = loc.z; break
        for o in cast0: o.hide_viewport = False
    # キャラは原点のまま、セットのほうを動かして (px,py,pz) がキャラの足もとに来るようにする
    setroot.rotation_euler = (0, 0, srot)
    setroot.location = _M.Rotation(srot, 4, 'Z') @ _V((-px, -py, -pz))
    print('SET', os.path.basename(sp), 'objects', len(snew), 'stand', (round(px, 3), round(py, 3), round(pz, 3)), flush=True)
    sc.render.film_transparent = False
    if sc.world is None: sc.world = bpy.data.worlds.new('World')
    sc.world.color = tuple(float(v) for v in os.environ.get('SET_BG', '0.05,0.05,0.07').split(','))
    if os.environ.get('SET_SHADOW', '1') == '1':
        s.show_shadows = True; s.shadow_intensity = 0.35
    sc.render.image_settings.color_mode = 'RGB'
    scm = os.environ.get('SET_CAM', '')
    bpy.context.view_layer.update()
    if scm and re.fullmatch(r'[-0-9., ]+', scm):
        v = [float(t) for t in scm.split(',')]
        cam.data.type = 'PERSP'; cam.data.lens = v[6] if len(v) > 6 else 35
        cam.location = v[:3]
        cam.rotation_euler = (_V(v[3:6]) - _V(v[:3])).to_track_quat('-Z', 'Y').to_euler()
    elif scm:
        cands = [o for o in snew if o.type == 'CAMERA' and scm.lower() in o.name.lower()]
        if not cands: raise SystemExit('SET_CAM=%s のカメラがセットにない。あるのは %s' % (scm, [o.name for o in snew if o.type == 'CAMERA']))
        cam.data = cands[0].data; cam.matrix_world = cands[0].matrix_world.copy()
        print('SET_CAM', cands[0].name, flush=True)
    cam.data.clip_end = 1000
    if os.environ.get('SET_PLATE') == '1':
        cast = [o for o in bpy.data.objects if o not in snew and o.type in ('MESH', 'CURVE')]
        keep = [o.hide_render for o in cast]
        for o in cast: o.hide_render = True
        sc.render.filepath = os.path.join(out, 'SET_%s_plate.png' % os.path.splitext(os.path.basename(sp))[0])
        _nh_normals(); bpy.ops.render.render(write_still=True)
        for o, k in zip(cast, keep): o.hide_render = k
        print('SET_PLATE', sc.render.filepath, flush=True)
    if acts == '-': acts = ''
_el = math.radians(float(os.environ.get('SPR_EL', '0')))
if _el:
    _c = Vector((0, 0, float(os.environ.get('SPR_CZ', '0.5')))); cam.location = _c + Vector((0, -5*math.cos(_el), 5*math.sin(_el))); cam.rotation_euler = (math.pi/2 - _el, 0, 0)
t0 = time.time(); n = 0
# ---- 野球の道具 ----
BB = np.load(os.environ['BB_NPZ']); yv = lambda p: Vector((float(p[0]), -float(p[2]), float(p[1])))
def _mat(c):
    m = bpy.data.materials.new('bb'); m.use_nodes = True; im = bpy.data.images.new('bb', 4, 4); im.pixels = list(c) * 16
    t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t; m.diffuse_color = c; return m
def _obj(name, V, F, c):
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.uv_layers.new(); me.materials.append(_mat(c))
    for q in me.polygons: q.use_smooth = True
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = root; return o
def _lathe(prof, N=20):
    V = [(r*math.cos(k*2*math.pi/N), r*math.sin(k*2*math.pi/N), z) for z, r in prof for k in range(N)]
    return V, [(i*N+k, i*N+(k+1) % N, (i+1)*N+(k+1) % N, (i+1)*N+k) for i in range(len(prof)-1) for k in range(N)]
bat = _obj('bat', *_lathe([(0, 0), (0, .020), (.016, .020), (.022, .013), (.17, .014), (.30, .028), (.46, .034), (.49, .030), (.505, .016), (.508, 0)]), (.80, .50, .20, 1))
def _ball(R, sx=1, sy=1, sz=1, c=(0, 0, 0)):
    return [(c[0]+R*sx*math.sin(t*math.pi/10)*math.cos(k*math.pi/8), c[1]+R*sy*math.sin(t*math.pi/10)*math.sin(k*math.pi/8), c[2]+R*sz*math.cos(t*math.pi/10)) for t in range(11) for k in range(16)], [(i*16+k, i*16+(k+1) % 16, (i+1)*16+(k+1) % 16, (i+1)*16+k) for i in range(10) for k in range(16)]
ball = _obj('ball', *_ball(.036), (.97, .96, .92, 1))
GV, GF = [], []
for a in [(.075, 1, .62, 1, (.055, 0, 0)), (.030, 1.5, .8, .8, (.125, 0, .045)), (.030, 1.6, .8, .8, (.135, 0, .015)), (.030, 1.5, .8, .8, (.13, 0, -.018)), (.028, 1.3, .8, .8, (.115, 0, -.048)), (.030, 1.3, .9, .8, (.06, -.03, .085))]:
    v, f_ = _ball(a[0], a[1], a[2], a[3], a[4]); GF += [tuple(i+len(GV) for i in q) for q in f_]; GV += v
glove = _obj('glove', GV, GF, (.50, .26, .11, 1))
C3 = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))
REL = int(os.environ.get('REL', '93'))
def bb(an, fr):
    i = int(fr) - int(ACT[an].frame_range[0]); B_ = an.startswith('Bat')
    if not B_ and an not in ('Pitch', 'Catch'):
        bat.hide_render = glove.hide_render = ball.hide_render = True; return
    bat.hide_render = not B_; glove.hide_render = B_; ball.hide_render = B_ or i > REL or an == 'Catch' or os.environ.get('NOBALL') == '1'
    if B_:
        c, a = yv(BB[an+'_c'][i]), yv(BB[an+'_a'][i]); bat.rotation_mode = 'QUATERNION'; bat.rotation_quaternion = a.to_track_quat('Z', 'Y'); bat.location = c - a * .085
    else:
        ball.location = yv(BB[an+'_h'][i]); glove.rotation_mode = 'QUATERNION'
        glove.rotation_quaternion = (C3 @ Matrix(BB[an+'_gr'][i].tolist()) @ C3.transposed()).to_quaternion(); glove.location = yv(BB[an+'_g'][i])
for spec in [x for x in acts.split(',') if x]:
    spec, _, look = spec.partition('@'); look = look or LOOK_DEF
    an, _, ms = spec.partition(':'); ms = [int(c) for c in ms] if ms else [0, 2]
    if _nolook(an) and look:
        print('NOLOOK', an, '目線 @%s はかけない（向きを変える動きのため）' % look, flush=True); look = ''
    sfx = '' if look_target(look) is None else '_look' + look   # 目線つきはファイル名の最後に _lookcam など
    if ch in RESET:   # 骨の一部にしかキーの無い動きがあるので、前の動きの姿勢（机・ペン・腰の高さなど）が残らないよう、初めの姿勢に戻してから始める。ほかの子も SPR_RESET=FKCTND で同じにできる（既定は D だけ。ほかの子は今までどおり）
        ad.action = None
        for pb in P: pb.matrix_basis = DREST[pb.name]
    a = ACT[an]; ad.action = a
    set_morphs(a)
    set_props(a)
    show_drums(an.startswith('Music_Drums'))
    try:
        if ad.action_slot is None and a.slots: ad.action_slot = a.slots[0]
    except Exception as e: print('slot', e)
    f0, f1 = int(a.frame_range[0]), int(a.frame_range[1])
    frames = [f0 + int(x) for x in os.environ.get('FR_' + an, os.environ.get('FRAMES', '0')).split()]
    if mode != 'preview' and os.environ.get('SPR_FRANGE'):   # 2026-12-19: 一部だけ描く。SPR_FRANGE=開始のずれ:コマ数（例 600:150）
        _o, _n = map(int, os.environ['SPR_FRANGE'].split(':')); frames = range(f0 + _o, min(f1, f0 + _o + _n) + 1, 2)
    plan = plan_look(look, f0, f1)
    for fr in frames:
        looked = False
        for m in ms:
            p = os.path.join(out, '%s_%s_%03d_m%d%s.png' % (ch, an, fr, m, sfx))
            if os.path.exists(p): continue
            if not looked: apply_look(plan, fr); looked = True
            sc.frame_set(fr); mouth(m); bb(an, fr); sc.render.filepath = p; _nh_normals(); bpy.ops.render.render(write_still=True); n += 1
    print('ACT', ch, an, f0, f1, flush=True)
print('DONE', ch, n, 'renders', round(time.time() - t0, 1), 's')
