"""The studio backdrop: a warm glow with smoke, made from noise. bg.py w h cx cy out"""
import numpy as np,sys; from PIL import Image
w,h=int(sys.argv[1]),int(sys.argv[2]); cx,cy=float(sys.argv[3]),float(sys.argv[4]); rng=np.random.default_rng(11)
y,x=np.mgrid[0:h,0:w]; S=max(w,h); u=x/S; v=y/S
def noise(u,v,f,seed):
    r=np.random.default_rng(seed); g=r.random((256,256)); X=u*f; Y=v*f; i=np.floor(X).astype(int); j=np.floor(Y).astype(int); a=X-i; b=Y-j; a=a*a*(3-2*a); b=b*b*(3-2*b)
    G=lambda q,p:g[p%256,q%256]; return (G(i,j)*(1-a)+G(i+1,j)*a)*(1-b)+(G(i,j+1)*(1-a)+G(i+1,j+1)*a)*b
def fbm(u,v,f,seed,o=6): return sum(noise(u,v,f*2**k,seed+k)*.5**(k+1) for k in range(o))
qx=fbm(u+3,v+3,3,20); qy=fbm(u+9,v+1,3,40); sm=fbm(u+1.1*qx,v+1.1*qy,3.2,60); sm=np.clip((sm-.34)/.36,0,1)**1.5
dx=(x-cx*w)/S; dy=(y-cy*h)/S; d=np.sqrt((dx/1.15)**2+(dy/.95)**2)
core=np.exp(-(d/.17)**2)*.62+np.exp(-(d/.30)**2)*.34; wide=np.exp(-(d/.42)**2)
I=core*(.45+.75*sm)+wide*sm*.16
dark=np.array([8,6,4.]); amb=np.array([184,98,34.]); hot=np.array([226,146,82.])
c=dark+(amb-dark)*np.clip(I,0,1)[...,None]*.92+(hot-amb)*np.clip(I-.62,0,1)[...,None]*.9
vig=np.clip(1-((np.abs((x/w-.5)*2)**3.2)*.75+(np.abs((y/h-.5)*2)**3)*.45),0,1)[...,None]
c=dark+(c-dark)*vig; c+=rng.normal(0,1.1,(h,w,1)); Image.fromarray(np.clip(c,0,255).astype('uint8')).save(sys.argv[5])
