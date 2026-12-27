import ncnn,numpy as np,sys,time
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
src,dst,model=sys.argv[1:4]; crop=[int(v) for v in sys.argv[4].split(',')] if len(sys.argv)>4 else None
import glob
base=glob.glob(f'wheel/**/{model}.param',recursive=True)[0][:-6]
net=ncnn.Net(); net.opt.num_threads=4; net.opt.use_vulkan_compute=False; net.load_param(base+'.param'); net.load_model(base+'.bin')
im=Image.open(src).convert('RGB'); im=im.crop(crop) if crop else im
a=np.asarray(im).astype('float32')/255; H,W,_=a.shape; S=4; T=200; P=12
out=np.zeros((H*S,W*S,3),'uint8'); pad=np.pad(a,((P,P),(P,P),(0,0)),'reflect'); t=time.time(); n=0
for y in range(0,H,T):
  for x in range(0,W,T):
    h=min(T,H-y);w=min(T,W-x); b=pad[y:y+h+2*P,x:x+w+2*P]
    if b.max()<.05: out[y*S:(y+h)*S,x*S:(x+w)*S]=(np.asarray(Image.fromarray((b[P:P+h,P:P+w]*255).astype('uint8')).resize((w*S,h*S),3))); continue
    ex=net.create_extractor(); u8=np.ascontiguousarray((b*255+.5).astype('uint8')); m=ncnn.Mat.from_pixels(u8,ncnn.Mat.PixelType.PIXEL_RGB,u8.shape[1],u8.shape[0]); m.substract_mean_normalize([],[1/255]*3); ex.input('data',m); _,o=ex.extract('output'); o=np.array(o).transpose(1,2,0)
    out[y*S:(y+h)*S,x*S:(x+w)*S]=(o[P*S:(P+h)*S,P*S:(P+w)*S].clip(0,1)*255+.5).astype('uint8'); n+=1; print(n,round(time.time()-t,1),flush=True)
Image.fromarray(out).save(dst)
