import json,struct,numpy as np
from scipy.spatial.transform import Rotation as Ro
T={5126:'<f4',5123:'<u2',5121:'u1',5125:'<u4',5122:'<i2',5120:'i1'};K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class G:
    def __init__(s,p):
        b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];s.J=json.loads(b[20:20+n]);s.B=b[28+n:]
        N=s.J['nodes'];s.par=[-1]*len(N)
        for i,x in enumerate(N):
            for c in x.get('children',[]):s.par[c]=i
        s.name=[x.get('name','').replace('mixamorig:','') for x in N]
        s.rest=[]
        for i in range(len(N)):
            m=np.eye(4);j=i
            while j>=0:m=s.loc(j)@m;j=s.par[j]
            s.rest.append(m)
    def loc(s,i):
        x=s.J['nodes'][i]
        if 'matrix' in x:return np.array(x['matrix']).reshape(4,4).T
        m=np.eye(4);m[:3,:3]=Ro.from_quat(x.get('rotation',[0,0,0,1])).as_matrix()*np.array(x.get('scale',[1,1,1]));m[:3,3]=x.get('translation',[0,0,0]);return m
def clip(p):
    b=open(p,'rb').read();hl=int.from_bytes(b[:4],'little');h=json.loads(b[4:4+hl]);o=4+hl;n=h['n'];nj=len(h['frei'])+len(h['fest']);Q=np.zeros((n,66,4))
    k=len(h['frei']);Q[:,h['frei']]=np.frombuffer(b,'<i2',n*k*4,o).reshape(n,k,4)/32767;o+=n*k*8
    m=len(h['fest']);Q[:,h['fest']]=np.frombuffer(b,'<i2',m*4,o).reshape(1,m,4)/32767;o+=m*8;o+=(-(o-4-hl))%4
    r=np.frombuffer(b,'<f4',n*3,o).reshape(n,3).astype(float);o+=n*12;ob=[]
    for d in h['ding']:
        P=np.frombuffer(b,'<f4',n*3,o).reshape(n,3).astype(float);o+=n*12;q=np.frombuffer(b,'<f4',n*4,o).reshape(n,4).astype(float);o+=n*16;ob.append((d,P,q))
    return h,Q,r,ob
