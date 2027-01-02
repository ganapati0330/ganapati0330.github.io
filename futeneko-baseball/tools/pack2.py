from PIL import Image,ImageFilter
import numpy as np,glob,os
O='/home/claude/game/img/';os.makedirs(O,exist_ok=True)
def prep(p,cell,ch,ol):
    a=np.asarray(Image.open(p).convert('RGBA')).astype(float);al=a[...,3];k=a.shape[0]/cell
    if max(al[0].max(),al[:,0].max(),al[:,-1].max())>20:print('edge',p)
    rgb=255*np.clip(a[...,:3]/255,0,1)**(.72 if ch=='fute' else .66)
    m=Image.fromarray(al.astype('u1'));w=int(round(ol*k))*2+1;o=m.filter(ImageFilter.MaxFilter(w)).filter(ImageFilter.GaussianBlur(.8))
    b=Image.new('RGBA',m.size,(38,26,20,0) if ch=='fute' else (20,18,26,0));b.putalpha(o);b.alpha_composite(Image.fromarray(np.dstack([rgb,al]).clip(0,255).astype('u1'),'RGBA'))
    return b.convert('RGBa').resize((cell,cell),Image.LANCZOS).convert('RGBA')
for c in('fute','kuro'):
    s=Image.new('RGBA',(960,768))
    for d in range(8):
        fs=sorted(glob.glob(f'f_{c}/{d}/*Jog*'))+glob.glob(f'f_{c}/{d}/*Idle*')+sorted(glob.glob(f'f_{c}/{d}/*Pitch*'))+glob.glob(f'f_{c}/{d}/*Happy*');assert len(fs)==10,fs
        for i,p in enumerate(fs):s.paste(prep(p,96,c,1.0),(i*96,d*96))
    s.save(O+c+'_field.webp',quality=86,method=6)
    fs=sorted(glob.glob(f'g_{c}/*Guts*'))+sorted(glob.glob(f'g_{c}/*Happy*'))+sorted(glob.glob(f'g_{c}/*Sigh*'));s=Image.new('RGBA',(8*256,256))
    for i,p in enumerate(fs):s.paste(prep(p,256,c,1.6),(i*256,0))
    s.save(O+c+'_emo.webp',quality=88,method=6)
    s=Image.new('RGBA',(1024,256));[s.paste(prep(p,256,c,1.6),(i*256,0)) for i,p in enumerate(sorted(glob.glob(f'h_{c}/*')))];s.save(O+c+'_catch.webp',quality=88,method=6)
    for k in('batR_back','batL_back','pitch'):
        s=Image.new('RGBA',(2048,512));[s.paste(prep(p,256,c,1.6),(i%8*256,i//8*256)) for i,p in enumerate(sorted(glob.glob(f's_{c}_{k}/*')))];s.save(O+c+'_'+k+'.webp',quality=88,method=6)
    ic=prep(sorted(glob.glob(f's_{c}_batR_front/*'))[11],480,c,3);ic.save(O+c+'_title.webp',quality=90,method=6)
print({os.path.basename(f):os.path.getsize(f)//1024 for f in glob.glob(O+'*')})
o=Image.new('RGB',(1920,1100),(110,180,110))
for i,c in enumerate(('fute','kuro')):
    im=Image.open(O+c+'_field.webp');o.paste(im,(i*960,0),im);im=Image.open(O+c+'_emo.webp').resize((1280,160));o.paste(im,(i*960,770),im);im=Image.open(O+c+'_catch.webp').resize((640,160));o.paste(im,(i*960,930),im)
o.save('t.png')
