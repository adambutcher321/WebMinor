"""Turns rendered PNG frames into one file the page can play.   pack.py <frames dir> <out.bin> <quality> [left,top,right,bottom crop]"""
import sys,glob,io,struct,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
src,out,q=sys.argv[1],sys.argv[2],int(sys.argv[3]); crop=tuple(map(int,sys.argv[4].split(','))) if len(sys.argv)>4 else None
F={int(os.path.basename(f)[:4]):f for f in glob.glob(src+'/[0-9][0-9][0-9][0-9].png')}
def enc(i):
    m=Image.open(F[i]).convert('RGBA')
    if crop: m=m.crop(crop)
    b=io.BytesIO(); m.save(b,'WEBP',quality=q,alpha_quality=80,method=6); return i,b.getvalue()
with ThreadPoolExecutor(4) as ex: D=dict(ex.map(enc,sorted(F)))
order=[]; step=16
while step: order+= [i for i in sorted(F) if i%step==0 and i not in order]; step//=2
with open(out,'wb') as f:
    f.write(struct.pack('<I',max(F)+1))
    for i in order: f.write(struct.pack('<II',i,len(D[i]))+D[i])
print(out,len(D),'frames',round(os.path.getsize(out)/1e6,2),'MB')
