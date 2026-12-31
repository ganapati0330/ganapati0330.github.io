# コマを切りつめて1枚にまとめる: pack.py DIR OUT.webp OUT.json 身長px 明るさ 画質
import sys,os,json,numpy as np
from PIL import Image,ImageFilter,ImageEnhance
D,O,J,H,G,Q=sys.argv[1:7];FL=sys.argv[7] if len(sys.argv)>7 else '';H=float(H);G=float(G)
SAT=1.08 if D[0]=='F' else 1.22 if D[0]=='N' else 1.05;SZ=400;SPAN=1.75;import math
hk=1.0 if D[0]=='F' else 1.10
names=sorted(os.listdir(D));ref=np.array(Image.open(D+'/idle_u_0.png'))[...,3]>128
ys=np.where(ref.any(1))[0];stand=ys[-1]-ys[0]+1;foot=ys[-1]
k=H/stand;fx=SZ/2;fy=foot-3
print('stand',stand,'scale',k)
it=[]
for n in names:
    tl=n.split('_')[0] not in('idle','walk','atk')
    if (FL=='tool')!=tl: continue
    im=Image.open(f'{D}/{n}').convert('RGBA');a=np.array(im).astype(float);
    if D[0]=='N':
        from scipy import ndimage as nd
        lb,c=nd.label(a[...,3]>20,np.ones((3,3)));sz=np.bincount(lb.ravel());a[(sz[lb]<14)&(lb>0)]=0
    rgb=a[...,:3]/255;al=a[...,3:]/255
    rgb=np.clip(rgb,0,1)**(1/1.12)*G; mx=rgb.max(2,keepdims=True); rgb=rgb*np.where(mx>.8,(.8+.2*np.tanh((mx-.8)/.2*.9))/np.maximum(mx,1e-4),1); m=rgb.mean(2,keepdims=True); rgb=np.clip(m+(rgb-m)*SAT,0,1)
    p=np.concatenate([rgb*al,al],2);w=int(round(SZ*k))
    ch=[np.array(Image.fromarray(p[...,i].astype('float32')).resize((w,w),Image.LANCZOS)) for i in range(4)]
    P=np.clip(np.stack(ch,2),0,1);al=P[...,3]
    ol=np.array(Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.55))).astype(float)/255
    ol=np.clip(ol*1.25,0,1)*.80;A=al+ol*(1-al);c=np.array([.16,.09,.05])if D[0]=='F' else np.array([.20,.16,.20]) if D[0]=='C' else np.array([.16,.09,.05]) if D[0] in 'TD' else np.array([.02,.02,.05])
    rgb=(P[...,:3]+c*(ol*(1-al))[...,None])/np.maximum(A,1e-4)[...,None]
    im=Image.fromarray((np.clip(np.dstack([rgb,A]),0,1)*255).astype('uint8'));b=im.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox()
    it.append((n[:-4],im.crop(b),b))
it.sort(key=lambda t:-t[1].size[1]);W=1024;x=y=h=0;pos=[]
for n,im,b in it:
    w0,h0=im.size
    if x+w0+2>W:x=0;y+=h+2;h=0
    pos.append((x,y));x+=w0+2;h=max(h,h0)
S=Image.new('RGBA',(W,y+h));R={}
for (n,im,b),(x,y) in zip(it,pos):
    S.paste(im,(x,y));R[n]=[x,y,*im.size,round(fx*k-b[0],1),round(fy*k-b[1],1)]
S.save(O,'WEBP',quality=int(Q),method=6,alpha_quality=80);json.dump({'h':H,'f':R},open(J,'w'),separators=(',',':'));print(S.size,os.path.getsize(O),len(R))

json.dump({'fx':float(fx),'fy':float(fy),'stand':int(stand),'bytes':os.path.getsize(O)},open('meta_'+D[0]+FL+'.json','w'))
