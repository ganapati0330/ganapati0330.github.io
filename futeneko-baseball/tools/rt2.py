import sys;sys.path.insert(0,'/home/claude/work')
from lib import *
from scipy.ndimage import gaussian_filter1d as gl
SRC='/home/claude/booca/r/app/a/';import os;CHR=os.environ.get('CHR','fute');MOD='/home/claude/models/%s.glb'%CHR
S=G(SRC+'muskel/muskel.glb');T_=G(MOD)
SN=[x[2:] for x in S.name[:66]];SP=[p if 0<=p<66 else -1 for p in S.par[:66]];SI={k:i for i,k in enumerate(SN)}
def acc(g,i):
    a=g.J['accessors'][i];v=g.J['bufferViews'][a['bufferView']];k=K[a['type']];dt=np.dtype(T[a['componentType']]);o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0) or dt.itemsize*k
    r=np.ndarray((a['count'],k),dt,g.B,o,(st,dt.itemsize));r=r.astype(float)
    if a.get('normalized'):r/=np.iinfo(dt).max
    return r
BODY=['Hips','Spine','Spine1','Spine2','Neck','Head']+[a+b for a in('Left','Right') for b in('Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase')]
TI={n:T_.name.index(n) for n in BODY}
def unit(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def rotab(a,b):
    a=unit(a);b=unit(b);q=np.append(np.cross(a,b),1+a@b)
    return Ro.from_quat(q if np.linalg.norm(q)>1e-6 else [1,0,0,0])
def source(key):
    h,Q,r,ob=clip(SRC+'clips/'+key+'.bin');D=[None]*66;W=np.zeros((h['n'],66,3))
    done=[];
    while len(done)<66:
        for i in range(66):
            if i in done or(SP[i]>=0 and SP[i] not in done):continue
            q=Ro.from_quat(Q[:,i]);p=SP[i];D[i]=q if p<0 else D[p]*q
            W[:,i]=r if p<0 else W[:,p]+D[p].apply(S.J['nodes'][i]['translation']);done.append(i)
    d={k:D[SI[k]] for k in BODY};d['LeftArm']=D[SI['LeftArmTw']];d['RightArm']=D[SI['RightArmTw']]
    return h,d,W,ob
# skin for checks
_n=[x for x in T_.J['nodes'] if x.get('name')=={'fute':'Futeneko','kuro':'Kuroneko'}[CHR]][0]
sk=T_.J['skins'][_n['skin']];pr=T_.J['meshes'][_n['mesh']]['primitives'];PV=[];JV=[];WV=[]
for p in pr:
    A=p['attributes'];PV.append(acc(T_,A['POSITION']));JV.append(acc(T_,A['JOINTS_0']).astype(int));WV.append(acc(T_,A['WEIGHTS_0']))
PV=np.vstack(PV);JV=np.vstack(JV);WV=np.vstack(WV);IBM=acc(T_,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
def skin(W,ids):
    M=np.stack([W[j] for j in sk['joints']])@IBM;v=np.c_[PV[ids],np.ones(len(ids))]
    return np.einsum('nk,nkij,nj->ni',WV[ids],M[JV[ids]],v)[:,:3]
dom=np.array(sk['joints'])[JV[np.arange(len(PV)),WV.argmax(1)]]
restW={i:T_.rest[i] for i in range(len(T_.name))}
