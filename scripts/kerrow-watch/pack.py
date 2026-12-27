"""Turns rendered PNG frames into one file the page can play.   pack.py <frames dir> <out.bin> <quality> [left,top,right,bottom crop, or - for none] [width to shrink to]
   Each frame is stored trimmed to what is in it; see src/app/demo/kerrow/framePack.ts for the layout."""
import sys,glob,io,struct,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
src,out,q=sys.argv[1],sys.argv[2],int(sys.argv[3]); crop=tuple(map(int,sys.argv[4].split(','))) if len(sys.argv)>4 and sys.argv[4]!='-' else None; wide=int(sys.argv[5]) if len(sys.argv)>5 else 0; SIZE=[]
F={int(os.path.basename(f)[:4]):f for f in glob.glob(src+'/[0-9][0-9][0-9][0-9].png')}
def enc(i):
    m=Image.open(F[i]).convert('RGBA')
    if crop: m=m.crop(crop)
    if wide: m=m.resize((wide,round(m.height*wide/m.width)),Image.LANCZOS)
    SIZE[:]=m.size; x0,y0,x1,y1=m.getchannel('A').point(lambda a:255 if a>3 else 0).getbbox(); m=m.crop((x0,y0,x1,y1))
    b=io.BytesIO(); m.save(b,'WEBP',quality=q,alpha_quality=80,method=6); return i,(x0,y0,b.getvalue())
with ThreadPoolExecutor(4) as ex: D=dict(ex.map(enc,sorted(F)))
order=[]; step=16
while step: order+= [i for i in sorted(F) if i%step==0 and i not in order]; step//=2
with open(out,'wb') as f:
    f.write(struct.pack('<III',max(F)+1,*SIZE))
    for i in order: x,y,d=D[i]; f.write(struct.pack('<IIII',i,len(d),x,y)+d)
print(out,len(D),'frames',round(os.path.getsize(out)/1e6,2),'MB')
