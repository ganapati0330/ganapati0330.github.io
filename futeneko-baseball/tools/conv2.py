import sys;sys.path.insert(0,'/home/claude/work')
from rt2 import *
import copy
def P(n):return T_.rest[TI[n]][:3,3]
HEADC,HEADR,TORC,TORR=[np.array(x) for x in {'fute':([0,.72,-.01],[.325,.30,.25],[0,.27,.04],[.185,.17,.14]),'kuro':([0,.80,.03],[.32,.265,.275],[0,.37,.05],[.19,.20,.17])}[CHR]]
def push(p,c,r,m=.0):
    d=(p-c)/(r+m);l=np.linalg.norm(d);return p if l>=1 else c+d/max(l,1e-6)*(r+m)
def ik(a,t,l1,l2,pole):
    d=t-a;L=np.linalg.norm(d);f=max(1,L/(.985*(l1+l2)));l1*=f;l2*=f;u=d/max(L,1e-6);x=(l1*l1-l2*l2+L*L)/(2*L);h=np.sqrt(max(l1*l1-x*x,0));q=pole-(pole@u)*u;q=q/max(np.linalg.norm(q),1e-6);return a+u*x+q*h,f
def smooth(x,s):return gl(x,s,axis=0,mode='nearest')
def mirror(x):
    h,D,W,ob=x;f=lambda n:n.replace('Left','#').replace('Right','Left').replace('#','Right')
    mq=lambda r:Ro.from_quat(r.as_quat()*[1,-1,-1,1])
    D={k:mq(D[f(k)]) for k in D};W2=W.copy()
    for k,i in SI.items():
        if f(k) in SI:W2[:,i]=W[:,SI[f(k)]]*[-1,1,1]
    return h,D,W2,[(d,p*[-1,1,1],np.asarray(q)*[1,-1,-1,1]) for d,p,q in ob]
def convert(key,bat=False,gripgap=.085,mir=False,smax=1.35):
    h,D,W,ob=mirror(source(key)) if mir else source(key);n=h['n'];g=lambda k:W[:,SI[k]]
    sA=(np.linalg.norm(P('LeftLeg')-P('LeftUpLeg'))+np.linalg.norm(P('LeftFoot')-P('LeftLeg')))/(np.linalg.norm(g('LeftLeg')-g('LeftUpLeg'),axis=1)+np.linalg.norm(g('LeftFoot')-g('LeftLeg'),axis=1)).mean()
    srcAnk=.085;org=g('Hips')[0]*[1,0,1]
    hj=(g('LeftUpLeg')+g('RightUpLeg'))/2;hjT=(P('LeftUpLeg')+P('RightUpLeg'))/2
    hjp=(hj-org)*sA;hjp[:,1]=P('LeftFoot')[1]+(hj[:,1]-srcAnk)*sA
    w={};R={k:np.stack([Ro.as_matrix(D[k][i])@T_.rest[TI[k]][:3,:3] for i in range(n)]) for k in BODY}
    def ch(a,b):w[b]=w[a]+D[a].apply(P(b)-P(a))
    w['Hips']=hjp-D['Hips'].apply(hjT-P('Hips'))
    for a,b in[('Hips','Spine'),('Spine','Spine1'),('Spine1','Spine2'),('Spine2','Neck'),('Neck','Head')]:ch(a,b)
    for s in('Left','Right'):
        for a,b in[('Spine2',s+'Shoulder'),(s+'Shoulder',s+'Arm'),(s+'Arm',s+'ForeArm'),(s+'ForeArm',s+'Hand'),('Hips',s+'UpLeg'),(s+'UpLeg',s+'Leg'),(s+'Leg',s+'Foot'),(s+'Foot',s+'ToeBase')]:ch(a,b)
    out={};HS=(('Left',-1),('Right',1)) if not mir else (('Left',1),('Right',-1))
    for s in('Left','Right'):      # feet
        t=(g(s+'Foot')-org)*sA;t[:,1]=P(s+'Foot')[1]+(g(s+'Foot')[:,1]-srcAnk)*sA
        sg=1 if s=='Left' else -1
        side=D['Hips'].apply([sg,0,0]);off=(abs(P('LeftUpLeg')[0])-.10*sA);t=t+side*[1,0,1]*off
        l1=np.linalg.norm(P(s+'Leg')-P(s+'UpLeg'));l2=np.linalg.norm(P(s+'Foot')-P(s+'Leg'))
        for i in range(n):
            a=w[s+'UpLeg'][i];d=t[i]-a;L=np.linalg.norm(d)
            if L>(l1+l2)*.995:t[i]=a+d/L*(l1+l2)*.995
            pole=w[s+'Leg'][i]-(a+w[s+'Foot'][i])/2+D['Hips'][i].apply([0,0,.03])
            kn,_=ik(a,t[i],l1,l2,pole)
            for b,c,o in[(s+'UpLeg',kn-a,s+'Leg'),(s+'Leg',t[i]-kn,s+'Foot')]:
                cur=D[b][i].apply(P(o)-P(b));R[b][i]=rotab(cur,c).as_matrix()@R[b][i]
            w[s+'Leg'][i]=kn;w[s+'Foot'][i]=t[i]
        w[s+'ToeBase']=w[s+'Foot']+D[s+'Foot'].apply(P(s+'ToeBase')-P(s+'Foot'))
    l1=np.linalg.norm(P('LeftForeArm')-P('LeftArm'));l2=np.linalg.norm(P('LeftHand')-P('LeftForeArm'));pal=.04
    st=np.ones((n,2));B=None
    if bat:
        q=Ro.from_quat(ob[1][2]);ax=q.apply([0,1,0]);midS=(g('LeftHand')+g('RightHand'))/2;C=D['Spine2'];shS=(g('LeftArm')+g('RightArm'))/2;shT=(w['LeftArm']+w['RightArm'])/2
        rel=C.inv().apply(midS-shS)*.42;ctr=np.zeros((n,3));A=ax.copy()
        for it in range(60):
            for i in range(n):
                if it==0:ctr[i]=shT[i]+C[i].apply(rel[i]+[0,-.03,.03])
                Hq=D['Head'][i];Hp=w['Head'][i];Cq=D['Spine1'][i];Cp=w['Spine1'][i]
                for s,sg in HS:   # hands out of body and head, within reach
                    p=ctr[i]+A[i]*sg*gripgap/2;p0=p.copy()
                    v=Hq.inv().apply(p-Hp)+P('Head');v=push(v,HEADC,HEADR,.035);p=Hp+Hq.apply(v-P('Head'))
                    v=Cq.inv().apply(p-Cp)+P('Spine1');v=push(v,TORC,TORR,.035);p=Cp+Cq.apply(v-P('Spine1'))
                    a=w[s+'Arm'][i];d=p-a;L=np.linalg.norm(d);mx=(l1+l2)*smax+pal
                    if L>mx:p=a+d/L*mx
                    ctr[i]+=(p-p0)*.5
                for u in np.linspace(.08,.44,10):      # bat out of the head
                    p=ctr[i]+A[i]*u;v=Hq.inv().apply(p-Hp)+P('Head');v2=push(v,HEADC,HEADR,.03)
                    if np.linalg.norm(v2-v)>1e-5:A[i]=unit(A[i]+Hq.apply(v2-v)/u*.5)
            if it%15==14 and it<50:ctr=smooth(ctr,1.2);A=unit(smooth(A,1.0))
        out['batmove']=np.degrees(np.arccos(np.clip((A*ax).sum(1),-1,1)))
        B=(ctr,A)
    if not bat:      # free hands out of the head and trunk
        for s,sg in(('Left',1),('Right',-1)):
            H0=w[s+'Hand'].copy();T=H0.copy()
            for it in range(12):
                for i in range(n):
                    Hq=D['Head'][i];Hp=w['Head'][i];Cq=D['Spine1'][i];Cp=w['Spine1'][i]
                    v=push(Hq.inv().apply(T[i]-Hp)+P('Head'),HEADC,HEADR,.06);p=Hp+Hq.apply(v-P('Head'))
                    v=push(Cq.inv().apply(p-Cp)+P('Spine1'),TORC,TORR,.03);p=Cp+Cq.apply(v-P('Spine1'))
                    q=p-w[s+'Arm'][i];L=np.linalg.norm(q);mx=(l1+l2)*smax
                    T[i]=w[s+'Arm'][i]+q/L*min(L,mx)
                if it<9:T=H0+smooth(T-H0,1.5)
            k=0 if s=='Left' else 1
            for i in range(n):
                if np.linalg.norm(T[i]-H0[i])<1e-4:continue
                a=w[s+'Arm'][i];pole=w[s+'ForeArm'][i]-(a+H0[i])/2+D['Spine2'][i].apply([sg*.05,0,0]);e,f=ik(a,T[i],l1,l2,pole);st[i,k]=f
                q1=rotab(w[s+'ForeArm'][i]-a,e-a).as_matrix();q2=rotab(H0[i]-w[s+'ForeArm'][i],T[i]-e).as_matrix()
                R[s+'Arm'][i]=q1@R[s+'Arm'][i];R[s+'ForeArm'][i]=q2@R[s+'ForeArm'][i];R[s+'Hand'][i]=q2@R[s+'Hand'][i]
                w[s+'ForeArm'][i]=e;w[s+'Hand'][i]=T[i]
    for k,(s,sg) in enumerate(HS):
        for i in range(n):
            a=w[s+'Arm'][i]
            if bat:
                tip=ctr[i]+A[i]*sg*gripgap/2;pole=w[s+'ForeArm'][i]-(a+w[s+'Hand'][i])/2+[0,-.04,0];u=unit(tip-a);t=tip-u*pal
                e,f=ik(a,t,l1,l2,pole);st[i,k]=f;hd=unit(tip-t)
                R[s+'Arm'][i]=rotab(D[s+'Arm'][i].apply(P(s+'ForeArm')-P(s+'Arm')),e-a).as_matrix()@R[s+'Arm'][i]
                R[s+'ForeArm'][i]=rotab(D[s+'ForeArm'][i].apply(P(s+'Hand')-P(s+'ForeArm')),t-e).as_matrix()@R[s+'ForeArm'][i]
                R[s+'Hand'][i]=rotab(D[s+'Hand'][i].apply([1 if s=='Left' else -1,0,0]),hd).as_matrix()@R[s+'Hand'][i]
                w[s+'ForeArm'][i]=e;w[s+'Hand'][i]=t
    ball=None
    if ob and not bat:
        o=ob[0][1];ball=(o-org)*sA;ball[:,1]=o[:,1]*sA
    out.update(h=h,w=w,R=R,bat=B,ball=ball,st=st,sA=sA);return out
def node_worlds(o,i):
    """all nodes, body replaced"""
    inv={v:k for k,v in TI.items()};M={}
    def go(j):
        if j in M:return M[j]
        p=T_.par[j]
        if j in inv:
            m=np.eye(4);m[:3,:3]=o['R'][inv[j]][i];m[:3,3]=o['w'][inv[j]][i]
        else:
            m=(go(p) if p>=0 else np.eye(4))@LOC[j]
        M[j]=m;return m
    for j in range(len(T_.name)):go(j)
    return M
LOC=[T_.loc(j) for j in range(len(T_.name))]
def write(clips,path):
    J=copy.deepcopy(T_.J);A0={a['name']:a for a in J['animations']};B=bytearray(T_.B);B+=b'\0'*(-len(B)%4);J['animations']=[A0[k] for k in('News_Idle','Jog','React_Guts','React_Happy','React_Sigh','React_Surprise','News_Trouble') if k in A0]
    def add(a,ty):
        a=np.ascontiguousarray(a,'<f4');J['bufferViews'].append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes));B.extend(a.tobytes());x=dict(bufferView=len(J['bufferViews'])-1,componentType=5126,count=len(a),type=ty)
        if ty=='SCALAR':x.update(min=[float(a.min())],max=[float(a.max())])
        J['accessors'].append(x);return len(J['accessors'])-1
    inv=set(TI.values())
    for name,o in clips:
        n=o['h']['n'];t=add(np.arange(n)/60,'SCALAR');t0=add(np.array([0,(n-1)/60]),'SCALAR');a=dict(name=name,samplers=[],channels=[])
        def ch(j,pth,inp,v):
            a['samplers'].append(dict(input=inp,output=add(v,'VEC4' if pth=='rotation' else 'VEC3'),interpolation='LINEAR'));a['channels'].append(dict(sampler=len(a['samplers'])-1,target=dict(node=j,path=pth)))
        for src,sel,fr in((o.get('face','News_Idle'),lambda q:q.startswith(('Face_','Kao_','Mouth','Prop','Blink','Pocket','Brow')),0.),('React_Guts',lambda q:'Hand' in q and q not in('LeftHand','RightHand'),.5)):
            for c in A0[src]['channels']:
                j=c['target']['node'];pth=c['target']['path']
                if j in inv or pth=='weights' or not sel(T_.name[j]):continue
                v=acc(T_,A0[src]['samplers'][c['sampler']]['output']);v=v[int((len(v)-1)*fr)];ch(j,pth,t0,np.stack([v,v]))
        Ms=[node_worlds(o,i) for i in range(n)]
        for b in BODY:
            j=TI[b];p=T_.par[j];L=np.stack([np.linalg.inv(M[p])@M[j] if p>=0 else M[j] for M in Ms]);sc=np.linalg.norm(L[:,:3,:3],axis=1);q=Ro.from_matrix(L[:,:3,:3]/sc[:,None]).as_quat()
            for i in range(1,n):
                if q[i]@q[i-1]<0:q[i]*=-1
            ch(j,'rotation',t,q);ch(j,'translation',t,L[:,:3,3])
        J['animations'].append(a)
    B+=b'\0'*(-len(B)%4);J['buffers'][0]['byteLength']=len(B);js=json.dumps(J).encode();js+=b' '*(-len(js)%4)
    open(path,'wb').write(struct.pack('<4sIII4s',b'glTF',2,28+len(js)+len(B),len(js),b'JSON')+js+struct.pack('<I4s',len(B),b'BIN\0')+bytes(B))
if __name__=='__main__':
    ids=np.arange(0,len(PV),7);res=[];pp={}
    for name,k,bat,mir in(('BatR','schlag',True,False),('BatL','schlag',True,True),('Pitch','baseball',False,False),('Catch','bb_catcher',False,False)):
        o=convert(k,bat,mir=mir);n=o['h']['n'];ms=[node_worlds(o,i) for i in range(n)];fl=np.array([skin(m,ids)[:,1].min() for m in ms])
        lift=smooth(np.maximum(-fl,0),2);lift=np.maximum(lift,-fl)*(lift>0)
        for b in o['w']:o['w'][b][:,1]+=lift
        print(name,n,o['h']['phasen'],'kontakt',o['h'].get('kontakt'),{k:v for k,v in o['h'].items() if 'ball' in k},'lift %.1f'%(lift.max()*100),'stretch',o['st'].max().round(2),'batmove',o['batmove'].max().round(0) if bat else '')
        if bat:o['bat'][0][:,1]+=lift;pp[name+'_c'],pp[name+'_a']=o['bat']
        else:
            hd=(o['w']['RightHand']+np.stack([o['R']['RightHand'][i]@T_.rest[TI['RightHand']][:3,:3].T@[-.05,0,0] for i in range(n)]));pp[name+'_h']=hd;print('hips move',(o['w']['Hips'][[0,n//3,n//2,-1]]).round(2).tolist())
            lh=o['w']['LeftHand'];pp[name+'_g']=lh;pp[name+'_gr']=np.stack([o['R']['LeftHand'][i]@np.linalg.inv(T_.rest[TI['LeftHand']][:3,:3]) for i in range(n)]);pp[name+'_b']=o['ball']
        res.append((name,o))
    write(res,'/home/claude/models/%s_bb.glb'%CHR);np.savez('/home/claude/models/%s_bb.npz'%CHR,**pp)
