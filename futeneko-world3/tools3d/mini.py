# 絵が とどくまでの あいだに 出す、とても 小さい 絵（8方向の立ち姿）
import json,io,base64
from PIL import Image
I='/home/claude/site/futeneko-world3/img/';O={}
for k in('fute','chappy','chappy_nohat','mama','papa','kuro'):
    j=json.load(open(f'/home/claude/m3d/a3_{k}.json'));im=Image.open(I+f'a3_{k}.webp').convert('RGBA');s=.62;x=0;h=0;P=[]
    for d in('d','dr','r','ur','u','ul','l','dl'):
        f=j['f'][f'idle_{d}_0'];q=im.crop((f[0],f[1],f[0]+f[2],f[1]+f[3]));q=q.resize((round(f[2]*s),round(f[3]*s)),1);P.append((d,x,q,f));x+=q.size[0]+1;h=max(h,q.size[1])
    S=Image.new('RGBA',(x,h));F={}
    for d,x,q,f in P: S.paste(q,(x,0));F[d]=[x,0,*q.size,round(f[4]*s,1),round(f[5]*s,1)]
    b=io.BytesIO();S.save(b,'WEBP',quality=45,alpha_quality=50,method=6);O[k]={'f':F,'s':s,'src':'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()};print(k,len(b.getvalue()))
json.dump(O,open('/home/claude/m3d/mini.json','w'),separators=(',',':'))
