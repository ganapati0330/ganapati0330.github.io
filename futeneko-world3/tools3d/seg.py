# usage: r3.py CHAR OUT "job1,job2.." ; job= kind_dir_frame
import sys,os
CHR,OUTD,JOBS=sys.argv[1:4]
SZ=int(os.environ.get('SZ','360'))
sys.argv=['x','--',CHR,'preview','',OUTD,'%dx%d'%(SZ,SZ)]
exec(open('/home/claude/m3d/spr_fur.py').read())
from mathutils import Vector as V, Matrix as M
sc.display.render_aa='16' if os.environ.get('AA') else '8'
TILT=math.radians(float(os.environ.get('TILT','16')))
HK=1.0 if CHR=='F' else 1.10
MID=0.46*HK; SPAN=1.75*HK
cam.data.ortho_scale=SPAN
cam.location=(0,-5*math.cos(TILT),MID+5*math.sin(TILT)); cam.rotation_euler=(math.radians(90)-TILT,0,0)
s.studiolight_rotate_z=math.radians(-20)
if os.environ.get('LIGHTI'): pass
ANG={'d':0,'dr':32,'r':60,'ur':138,'u':180,'ul':-138,'l':-60,'dl':-32}
def mat(n,c):
    m=bpy.data.materials.new(n); m.diffuse_color=(*c,1); return m
MT={k:mat('T_'+k,c) for k,c in dict(steel=(.80,.86,.93),edge=(.97,.99,1),gold=(.85,.55,.12),wood=(.36,.17,.06),iron=(.30,.32,.36),leaf=(.10,.42,.06),leaf2=(.22,.62,.10),dirt=(.24,.11,.04),seed=(.90,.72,.25),can=(.45,.55,.66),water=(.25,.65,1),carrot=(.95,.32,.03),trail=(.75,.95,1)).items()}
TOOLS={}
def obj(tool,mesh,mt,loc=(0,0,0),rot=(0,0,0),scl=(1,1,1)):
    ob=bpy.data.objects.new('P_'+tool,mesh); sc.collection.objects.link(ob)
    mesh.materials.clear(); mesh.materials.append(MT[mt])
    ob['L']=0; TOOLS.setdefault(tool,[]).append((ob,M.Translation(loc)@__import__('mathutils').Euler(rot).to_matrix().to_4x4()@M.Diagonal((*scl,1)))); ob.hide_render=True; return ob
def me(fn,**k):
    bm=bmesh.new(); fn(bm,**k); m=bpy.data.meshes.new('m'); bm.to_mesh(m); bm.free(); return m
def cone(r1,r2,d,seg=14): return me(bmesh.ops.create_cone,cap_ends=True,segments=seg,radius1=r1,radius2=r2,depth=d)
def cube(): return me(bmesh.ops.create_cube,size=1)
def ball(r): return me(bmesh.ops.create_uvsphere,u_segments=12,v_segments=8,radius=r)
def poly(vs,th):
    m=bpy.data.meshes.new('m'); n=len(vs); a=[(x,-th/2,z) for x,z in vs]+[(x,th/2,z) for x,z in vs]
    m.from_pydata(a,[],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]); m.update(); return m
# 道具は +Z が先、もつ所が原点。刃の向きは +X
obj('sword',poly([(-.034,.06),(.034,.06),(.030,.40),(0,.48),(-.030,.40)],.020),'steel')
obj('sword',poly([(-.008,.07),(.008,.07),(.006,.40),(-.006,.40)],.028),'edge')
obj('sword',cube(),'gold',(0,0,.05),(0,0,0),(.16,.045,.035)); obj('sword',cone(.017,.017,.11),'wood',(0,0,-.005)); obj('sword',ball(.027),'gold',(0,0,-.07))
obj('hoe',cone(.017,.017,.62),'wood',(0,0,.12)); obj('hoe',poly([(0,.44),(.17,.36),(.18,.31),(.02,.40)],.13),'iron')
obj('axe',cone(.018,.018,.46),'wood',(0,0,.10)); obj('axe',poly([(-.05,.28),(.06,.29),(.16,.36),(.18,.26),(.16,.17),(.06,.23),(-.05,.22)],.04),'iron'); obj('axe',poly([(.155,.365),(.185,.345),(.20,.26),(.185,.18),(.155,.165),(.18,.26)],.03),'edge')
obj('can',cone(.095,.085,.17,20),'can',(0,0,-.10)); obj('can',cone(.017,.012,.20),'can',(.15,0,-.06),(0,math.radians(55),0)); obj('can',cone(.02,.042,.04),'can',(.235,0,0),(0,math.radians(55),0))
_t=me(bmesh.ops.create_uvsphere,u_segments=12,v_segments=8,radius=.09)
obj('can',poly([(-.09,-.05),(-.07,.01),(0,.035),(.07,.01),(.09,-.05),(.07,-.05),(.05,-.005),(0,.015),(-.05,-.005),(-.07,-.05)],.022),'iron')
for sx in(1,-1): obj('sprout',ball(.06),'leaf2' if sx>0 else 'leaf',(sx*.055,0,.13),(0,-sx*.55,0),(1.1,.55,.35))
obj('sprout',cone(.010,.008,.13),'leaf',(0,0,.065)); obj('mound',ball(.10),'dirt',(0,0,0),(0,0,0),(1.1,.8,.35))
obj('carrot',cone(.004,.045,.17),'carrot',(0,0,-.09))
for i in range(3): obj('carrot',ball(.045),'leaf2' if i%2 else 'leaf',((i-1)*.045,0,.05),(0,(i-1)*.5,0),(.45,.4,1.5))
for i,(x,z) in enumerate([(.0,.0),(.07,.05),(-.06,.06),(.03,-.07),(-.05,-.05)]): obj('seeds',ball(.018),'seed',(x,(i%2)*.05,z)); obj('chips',cube(),'dirt',(x*1.7,(i%2-.5)*.1,z*1.4+.05),(i,i*2,0),(.035,.035,.03)); obj('drops',ball(.016),'water',(x*.7,(i%2-.5)*.06,z*1.7-.05),(0,0,0),(1,1,1.6))
def put(tool,mw):
    for ob,l in TOOLS[tool]: ob.matrix_world=mw@l; ob.hide_render=False
def frm(pos,z,x):   # 先の向き z と刃の向き x（キャラの体の座標）
    z=V(z).normalized(); x=V(x); x=(x-z*x.dot(z)).normalized(); y=z.cross(x)
    return M.Translation(V(pos))@M((x,y,z)).transposed().to_4x4()
RW=rig.matrix_world
def upd(): bpy.context.view_layer.update()
KS=1.0
HUM=CHR in 'NTD'
if HUM: KS={'N':.66,'T':.66,'D':.66}[CHR]; print('ROOT',root.name,tuple(root.scale),[b.name for b in P if any(k in b.name for k in('Thigh','Shin'))]); root.scale=[v*KS for v in root.scale]; upd()
RS=root.scale[0]
def lpos(pb): return RS*(root.matrix_world.inverted()@(rig.matrix_world@pb.head))
def _bn(n):
    if not HUM: return 'mixamorig:'+n
    for sd,x in(('Left','.L'),('Right','.R')):
        if n.startswith(sd): return next(q+x for q in {'Arm':['UpperArm'],'ForeArm':['Forearm','LowerArm'],'Hand':['Hand'],'UpLeg':['Thigh','UpLeg'],'Leg':['Shin','Leg'],'Foot':['Foot']}[n[len(sd):]] if q+x in P)
    return {'Spine1':'Spine','Spine2':'Chest'}.get(n,n)
B=lambda n:P[_bn(n)]
def aim(b,c,d):
    b,c=B(b),B(c); upd()
    A=(rig.matrix_world.inverted()@root.matrix_world).to_3x3()
    v=(c.head-b.head).normalized(); t=(A@V(d)).normalized(); q=v.rotation_difference(t).to_matrix().to_4x4()
    h=M.Translation(b.head); b.matrix=h@q@h.inverted()@b.matrix; upd()
def turn(b,ax,deg):
    if HUM and b=='Hips' and ax==(1,0,0): b='Spine1'
    b=B(b); upd(); A=(rig.matrix_world.inverted()@root.matrix_world).to_3x3(); a=(A@V(ax)).normalized()
    h=M.Translation(b.head); b.matrix=h@M.Rotation(math.radians(deg),4,a)@h.inverted()@b.matrix; upd()
def arm(side,up,fo): aim(side+'Arm',side+'ForeArm',up); aim(side+'ForeArm',side+'Hand',fo)
def hand(side,k=.03):
    upd(); a=lpos(B(side+'ForeArm')); h=lpos(B(side+'Hand')); return h+(h-a).normalized()*k
def base(an,u):
    ad.action=None
    for pb in P: pb.matrix_basis=DREST[pb.name]
    a=ACT[an]; ad.action=a; set_morphs(a); set_props(a); show_drums(False)
    try:
        if ad.action_slot is None and a.slots: ad.action_slot=a.slots[0]
    except Exception as e: print(e)
    f0,f1=a.frame_range; fr=f0+(f1-f0)*u; sc.frame_set(int(fr),subframe=fr-int(fr)); mouth(int(os.environ.get('MO','2' if CHR in 'CNT' else '0'))); upd()
    k={pb.name:pb.matrix_basis.copy() for pb in P}; ad.action=None
    for pb in P: pb.matrix_basis=k[pb.name]
    upd(); chibi()
# ヘルメットなしのチャッピーちゃんだけ、描くときに ちびキャラの体つきにする
CS={'Neck':(1,.35,1),'Head':(2.25,2.25,2.25),'Thigh.L':(.92,.50,.92),'Thigh.R':(.92,.50,.92),'Shin.L':(.92,.50,.92),'Shin.R':(.92,.50,.92),'Foot.L':(1.1,1.1,1.1),'Foot.R':(1.1,1.1,1.1),'UpperArm.L':(1,.74,1),'UpperArm.R':(1,.74,1),'Forearm.L':(1,.74,1),'Forearm.R':(1,.74,1),'Hand.L':(1.15,1.15,1.15),'Hand.R':(1.15,1.15,1.15)}
if CHR=='T': CS={'Neck':(1,.35,1),'Head':(2.1,2.1,2.1),'UpLeg.L':(.92,.55,.92),'UpLeg.R':(.92,.55,.92),'Leg.L':(.92,.55,.92),'Leg.R':(.92,.55,.92),'Foot.L':(1.15,1.15,1.15),'Foot.R':(1.15,1.15,1.15),'UpperArm.L':(1,.74,1),'UpperArm.R':(1,.74,1),'LowerArm.L':(1,.74,1),'LowerArm.R':(1,.74,1),'Hand.L':(1.15,1.15,1.15),'Hand.R':(1.15,1.15,1.15)}
if CHR=='D': CS={'Head':(1.15,1.15,1.15)}
if HUM:
    for n in CS:
        if n!='Neck': rig.data.bones[n].inherit_scale='NONE'
if CHR=='N':   # 小さい画面でも めがねが見えるように ふちを太くする
    for ob in bpy.data.objects:
        if ob.type=='MESH' and ('glasses' in ob.name.lower() or 'round frames' in ob.name.lower()):
            md=ob.modifiers.new('futoi','DISPLACE'); md.strength=float(os.environ.get('GL','.006')); md.mid_level=0; print('GLASS',ob.name,ob.dimensions[:],len(ob.data.vertices))
def chibi():
    if not HUM: return
    upd(); z0=min((rig.matrix_world@P[f].head).z for f in('Foot.L','Foot.R'))
    for n,v in CS.items(): P[n].scale=v
    upd(); z1=min((rig.matrix_world@P[f].head).z for f in('Foot.L','Foot.R')); h=P['Hips']; A=rig.matrix_world.inverted().to_3x3()
    h.matrix=M.Translation(A@V((0,0,z0*1.1-z1)))@h.matrix; upd()
IDLE=os.environ.get('IDLE','News_Idle'); WALK={'F':'Walk_Grounded214','N':os.environ.get('NB','Face_SoftSmile'),'T':os.environ.get('NB','News_Idle'),'D':os.environ.get('NB','Idle')}.get(CHR,'Walk')
L3=lambda a,b,t:[x+(y-x)*t for x,y in zip(a,b)]
def swordrest(sw=0):   # 剣を下げてもつ
    arm('Right',(-.55,-.10+sw,-.8),(-.35,-.55+sw*.6,-.75)); put('sword',frm(hand('Right'),(-.45,-.78,-.28),(0,-.3,1)))
CAPE=None
def pose(kind,d,i,n):
    t=i/max(1,n-1)
    if kind=='idle':
        base(WALK,0 if False else .0); 
        for q in [q for q in P if 'Mouth' not in q.name and not HUM]: q.matrix_basis=DREST[q.name].lerp(q.matrix_basis,0.0)
        upd(); HUM or chibi(); b=math.sin(i/n*2*math.pi); arm('Left',(.5,-.05,-.86),(.25,-.25,-.93+.03*b)); turn('Spine2',(1,0,0),1.6*b); turn('Head',(1,0,0),-1.2*b)
        swordrest(.03*b)
    elif kind=='walk':
        base(WALK,0.0); ph=i/n*2*math.pi; sn,cs=math.sin(ph),math.cos(ph); amp={'F':.95,'N':.52}.get(CHR,.52 if CHR=='T' else .60 if CHR=='D' else .72)
        up=abs(cs)*.030*HK; h=B('Hips'); A=(rig.matrix_world.inverted()@root.matrix_world).to_3x3(); h.matrix=M.Translation(A@V((.018*sn,0,up)))@h.matrix; upd()
        turn('Hips',(0,1,0),4*sn); turn('Hips',(0,0,1),7*cs); turn('Spine1',(0,0,1),-12*cs); turn('Head',(0,0,1),5*cs); turn('Head',(0,1,0),-3*sn); turn('Hips',(1,0,0),3)
        for sd,g in(('Left',1),('Right',-1)):
            a=cs*g*amp; lift=max(0,-sn*g); aim(sd+'UpLeg',sd+'Leg',(.03*g,-math.sin(a)-.35*lift,-math.cos(a))); b_=a*.8-1.0*lift; aim(sd+'Leg',sd+'Foot',(0,-math.sin(b_),-math.cos(b_)))
            turn(sd+'Foot',(1,0,0),math.degrees(a)*.25+lift*22)
        arm('Left',(.5,.75*cs,-.75),(.3,.7*cs-.35,-.8)); swordrest(-.16*cs)
    elif kind=='atk':
        base(WALK,.0); K=[((-.75,.35,.75),(-.35,.25,1),(-.2,.55,.8),(0,-1,.4),-6),((-.5,-.25,.95),(0,-.5,.95),(.1,-.45,.9),(0,-1,-.3),2),((-.3,-.95,.2),(.3,-1,.0),(.35,-1,-.02),(0,-.1,-1),12),((.0,-.9,-.35),(.55,-.75,-.4),(.85,-.6,-.35),(.3,0,-1),16),((-.1,-.8,-.55),(.2,-.75,-.6),(.45,-.8,-.5),(0,-.2,-1),8)][i]
        turn('Hips',(1,0,0),K[4]*.7); turn('Spine1',(0,0,1),[-22,-8,14,26,14][i]); turn('Head',(0,0,1),-[-22,-8,14,26,14][i]*.8); arm('Left',(.8,.25,-.4),(.6,-.3,-.4)); arm('Right',K[0],K[1]); put('sword',frm(hand('Right'),K[2],K[3]))
        if i in(2,3): put('arc%d'%i,M.Translation((0,-.06,.40*HK))@M.Rotation(.42,4,'X'))
    elif kind in('hoe','axe'):
        base(WALK,.0); K=[((-.25,-.9,-.35),(.3,-.95,-.1),(.25,-.6,.75),0),((-.35,-.55,.8),(.25,-.6,.9),(.1,.45,.95),-8),((-.2,-.95,-.2),(.3,-.9,-.5),(.12,-.92,-.42),20),((-.2,-.9,-.45),(.3,-.9,-.35),(.15,-.8,.1),10)][i]
        turn('Hips',(1,0,0),K[3]); 
        if kind=='axe': turn('Spine1',(0,0,1),[-10,-18,16,8][i])
        ru=K[0]; rf=K[1]; arm('Right',ru,rf); arm('Left',(-ru[0],ru[1],ru[2]),(-rf[0],rf[1],rf[2]))
        p=(hand('Right')+hand('Left'))/2; put(kind,frm(p,K[2],(0,-.7,-.8) if i!=1 else (0,-1,.2)))
        if i==2:
            g=p+V(K[2]).normalized()*.45; g.z=max(.02,g.z*.2) if kind=='hoe' else g.z; put('chips',M.Translation(g))
    elif kind=='seed':
        base(WALK,.0); K=[((-.45,-.5,-.7),(.5,-.8,-.1),0),((-.5,-.55,-.4),(.45,-.75,.35),-3),((-.6,-.8,-.1),(-.3,-1,.1),8),((-.5,-.6,-.6),(.3,-.9,-.1),2)][i]
        turn('Hips',(1,0,0),K[2]); arm('Right',K[0],K[1]); arm('Left',(.4,-.55,-.7),(-.45,-.85,-.05)); 
        if i==2: h=hand('Right'); put('seeds',M.Translation(h+V((-.05,-.12,-.05)))@M.Scale(1.25,4)); put('seeds',M.Translation(h+V((-.05,-.12,-.05)))@M.Scale(1.25,4))
    elif kind in('plant','harvest'):
        base(WALK,.0); q=[(-.3,10),(-.75,24),(-.95,30),(-.45,12)][i] if kind=='plant' else [(-.85,24),(-.95,30),(-.5,10),(.35,-6)][i]
        turn('Hips',(1,0,0),q[1]); turn('Head',(1,0,0),-q[1]*.45); z=q[0]
        arm('Right',(-.25,-.8,z*.8),(.35,-.85,z)); arm('Left',(.25,-.8,z*.8),(-.35,-.85,z)); p=(hand('Right')+hand('Left'))/2
        if kind=='plant':
            if i<2: put('sprout',M.Translation(p+V((0,-.03,-.02)))); 
            else: g=V((p.x,p.y-.05,.02)); put('sprout',M.Translation(g)); put('mound',M.Translation(g))
        else:
            g=V((0,-.36,.02)); put('mound',M.Translation(g))
            if i<2: put('sprout',M.Translation(g))
            else: put('carrot',M.Translation(p+V((0,-.03,.0)))@M.Scale(1.15,4))
            if i==2: put('chips',M.Translation(g+V((0,0,.06))))
    elif kind=='water':
        base(WALK,.0); K=[(-.35,0,0),(-.15,-18,4),(-.05,-48,10),(-.3,-8,2)][i]
        turn('Hips',(1,0,0),K[2]); arm('Right',(-.25,-.9,K[0]),(.4,-.95,K[0])); arm('Left',(.25,-.9,K[0]),(-.4,-.95,K[0])); p=(hand('Right')+hand('Left'))/2+V((0,-.03,0))
        a=math.radians(-K[1]); put('can',frm(p,(0,-math.sin(a),math.cos(a)),(0,-math.cos(a),-math.sin(a))))
        if i==2: put('drops',M.Translation(p+V((0,-.30,-.28)))@M.Scale(1.25,4))
def arc(a0,a1,w):
    vs=[];k=18
    for t in range(k+1): a=math.radians(a0+(a1-a0)*t/k); vs.append((math.cos(a)*.62*HK,math.sin(a)*.62*HK,0))
    for t in range(k,-1,-1): a=math.radians(a0+(a1-a0)*t/k); q=.62*HK-w*math.sin(math.pi*min(1,t/k*.95+.0)); vs.append((math.cos(a)*q,math.sin(a)*q,0))
    m=bpy.data.meshes.new('a'); m.from_pydata(vs,[],[(t,t+1,2*k-t,2*k+1-t) for t in range(k)]); m.update(); return m
obj('arc2',arc(185,300,.15),'trail'); obj('arc3',arc(235,335,.10),'trail')
N={'idle':4,'walk':8,'atk':5}
os.makedirs(OUTD,exist_ok=True)
for j in []:
    kind,d,i=j.split('_'); i=int(i)
    fp=os.path.join(OUTD,j+'.png')
    if os.path.exists(fp): continue
    for L in TOOLS.values():
        for ob,_ in L: ob.hide_render=True
    root.rotation_euler=(0,0,0); upd(); pose(kind,d,i,N.get(kind,4))
    R=M.Rotation(math.radians(ANG[d]),4,'Z'); root.rotation_euler=(0,0,math.radians(ANG[d])); upd()
    for L in TOOLS.values():
        for ob,_ in L:
            if not ob.hide_render: ob.matrix_world=R@ob.matrix_world
    upd(); sc.render.filepath=fp; _nh_normals(); bpy.ops.render.render(write_still=True)
print('OK')
from bpy_extras.object_utils import world_to_camera_view as WC
def pj(p): q=WC(sc,cam,p); return q.x*SZ,(1-q.y)*SZ
import json; out={}
for d in ANG:
    root.rotation_euler=(0,0,0); upd(); pose('idle',d,0,4); R=M.Rotation(math.radians(ANG[d]),4,'Z')
    mw=[l for l in TOOLS['sword']][0]; m=R@(mw[0].matrix_world@mw[1].inverted())
    out[d]=[*pj(m@V((0,0,.05))),*pj(m@V((0,0,.48)))]
json.dump(out,open('/home/claude/m3d/seg_%s.json'%CHR,'w'))
