import glob,io,os
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.merge import Merger
t=set(''.join(open('/home/claude/game/'+f).read() for f in('index.html','ui.js','game.js')))|set(map(chr,range(32,127)))
need={ord(c) for c in t if ord(c)>=32};d='/home/claude/npm/package/files/';tmp=[]
os.makedirs('/tmp/ft',exist_ok=True)
for p in sorted(glob.glob(d+'*.woff2')):
    f=TTFont(p);have=set(f.getBestCmap())&need
    if not have:continue
    need-=have;o=subset.Options();o.layout_features=[];o.name_IDs=[0,1,2,13,14];s=subset.Subsetter(o);s.populate(unicodes=have);s.subset(f);f.flavor=None;q=f'/tmp/ft/{len(tmp)}.ttf'
    for k in('GSUB','GPOS','GDEF','vhea','vmtx','VORG'):
        if k in f:del f[k]
    f.save(q);tmp.append(q)
m=Merger().merge(tmp);m.flavor='woff2';m.save('/home/claude/game/dot.woff2');print(len(tmp),os.path.getsize('/home/claude/game/dot.woff2'),'missing',''.join(map(chr,need)))
