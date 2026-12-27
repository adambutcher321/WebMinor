"""cutname.py <text> <out.webp> [cap height px] [tracking em]   Lettering as cut metal: every stroke rises to a ridge along its middle, lit from the top left like the Kerrow K."""
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
text,out=sys.argv[1:3]; cap=int(sys.argv[3]) if len(sys.argv)>3 else 640; tr=float(sys.argv[4]) if len(sys.argv)>4 else 0
FONT=sys.argv[5]; SS=2; size=int(cap*SS/.7); f=ImageFont.truetype(FONT,size)
W=int(sum(f.getlength(c) for c in text)+tr*size*(len(text)-1))+80; H=int(size*1.3)
m=Image.new('L',(W,H)); d=ImageDraw.Draw(m); x=40
for i,c in enumerate(text):
    k=(f.getlength(text[i:i+2])-f.getlength(text[i+1:i+2])) if i+1<len(text) else 0
    d.text((x,20),c,255,font=f); x+=k+tr*size
b=m.getbbox(); m=m.crop((b[0]-8,b[1]-8,b[2]+8,b[3]+8)); a=np.asarray(m).astype(float)/255
D=nd.distance_transform_edt(a>.5); D=nd.gaussian_filter(D,3)
gy,gx=np.gradient(D); n=np.hypot(gx,gy)+1e-6; ux,uy=-gx/n,-gy/n      # outward slope
lit=(ux*-.62+uy*-.78)                                               # 1 faces the light, -1 faces away
flat=np.clip(1-n*1.25,0,1)                                         # the ridge itself
ry=np.linspace(0,1,a.shape[0])[:,None]
stops=[(-1,(74,44,18)),(-.55,(112,72,34)),(0,(176,116,68)),(.35,(212,156,102)),(.75,(240,200,154)),(1,(253,232,206))]
xs=[s[0] for s in stops]; c=np.stack([np.interp(lit,xs,[s[1][i] for s in stops]) for i in range(3)],-1)
c*=(1.06-.26*ry)[...,None]; c=c*(1-flat[...,None]*.5)+np.array([246,220,176])*flat[...,None]*.5
rgba=np.dstack([np.clip(c,0,255),a*255]).astype('uint8'); im=Image.fromarray(rgba,'RGBA'); im=im.resize((im.width//SS,im.height//SS),Image.LANCZOS); im=im.crop(im.getbbox()); im.save(out,quality=86,method=6); print(out,im.size)
