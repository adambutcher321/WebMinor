# Cuts the island off its near-black ground, at the sharpened size. Steam is left see-through.
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
src,out=sys.argv[1:3]; W=4200
im=Image.open(src).convert('RGB'); im=im.resize((W,round(W*im.height/im.width)),Image.LANCZOS); r=np.asarray(im).astype('float32'); k=W/1800
L=r.max(2); dark=nd.gaussian_filter(L,1.2*k)<30; lab,n=nd.label(dark[::2,::2]); ground=np.kron(lab==lab[3,3],np.ones((2,2),bool))[:r.shape[0],:r.shape[1]]
al=nd.gaussian_filter((~nd.binary_dilation(ground,iterations=int(k))).astype('float32'),.8*k)*255
for b in [(255,440,398,562),(440,245,650,382),(800,70,965,208)]:
    x0,y0,x1,y1=[int(v*k) for v in b]; q=r[y0:y1,x0:x1]; l=q.max(2); steam=nd.gaussian_filter(np.clip(l/255,0,1)*.6*255,1)
    solid=nd.gaussian_filter(((q[...,2]-q[...,0]>105)&(q[...,1]<120)).astype('float32'),2)*255   # the purple valve caps
    al[y0:y1,x0:x1]=np.minimum(al[y0:y1,x0:x1],np.maximum(steam,solid))
full=Image.fromarray(np.dstack([r,al]).clip(0,255).astype('uint8'),'RGBA')
for w,name in ((3600,'pricing-island.webp'),(2400,'pricing-island-m.webp')):
    full.resize((w,round(w*1196/1800)),Image.LANCZOS).save(f'{out}/{name}',quality=82,method=6,alpha_quality=80)
