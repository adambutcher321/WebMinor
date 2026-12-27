"""film.py <set> <outdir> <first> <last> <step> [scale] [spp]   Skips frames that already exist, so it can be stopped and resumed."""
import sys,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from model import *
from bpy_extras.object_utils import world_to_camera_view
kind,out,f0,f1,step=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:6]); scale=float(sys.argv[6]) if len(sys.argv)>6 else 1; spp=int(sys.argv[7]) if len(sys.argv)>7 else 24
SETS={'hero-wide':(132,(2560,1440),'rose'),'hero-tall':(110,(1080,1920),'rose'), # frames, resolution, palette
 'wide':(132,(2560,1440),'rose'),'tall':(110,(1080,1920),'rose'),
 'turn-rose':(113,(1000,1278),'rose'),'turn-steel':(113,(1000,1278),'steel'),'turn-noir':(113,(1000,1278),'noir')}
# where each turning frame looks from, left to right: every degree across the front, where the watch sways, and every six round the back.
# Turntable.tsx has the same list.
ANGLES=[*range(-178,-37,6),*range(-32,33),*range(38,177,6)]
N,res,pal=SETS[kind]; os.makedirs(out,exist_ok=True)
import model; model.SMOKED_BACK=not kind.startswith('turn') # the turning watches are seen from behind too
reset(); root,rig,K=build(pal); cam=stage(tuple(int(r*scale) for r in res),spp); s=bpy.context.scene; s.cycles.seed=3
def mix(a,b,k): return a+(b-a)*k
def ease(t,a,b): return smooth((t-a)/(b-a))
def orient(x,y,z,shift,back=0):
    q=Euler((0,0,radians(y))).to_quaternion()@Euler((pi/2+radians(x),0,0)).to_quaternion()@Euler((0,0,radians(z))).to_quaternion()
    root.rotation_mode='QUATERNION'; root.rotation_quaternion=q; root.location=Vector(shift)-q@Vector((0,0,back))
if kind.startswith('turn'): s.cycles.denoising_quality='BALANCED'
for f in range(f0,min(f1,N-1)+1,step):
    p=f'{out}/{f:04d}.png'
    if os.path.exists(p): continue
    t=f/(N-1); a=time.time()
    if kind.split('-')[-1] in('wide','tall'):
        pose(K,min(1,t/.86)); k=ease(t,.0,.62); d=ease(t,.55,1.25)
        if kind.endswith('wide'): orient(mix(-10,-15,k),mix(20,57,k)+5*d,mix(-6,-11,k),(1.55*k,0,mix(.22,.1,k)),1.15*k); dist=mix(40,43,k)-1.6*d
        else: orient(mix(-10,-60,k)-3*d,mix(20,16,k)+6*d,mix(-6,-14,k),(0,0,mix(.7,1.5,k)),1.15*k); dist=mix(39,56,k)-1.5*d
        cam.location=(0,-dist,0)
    else:
        orient(-4,ANGLES[f],0,(0,0,.18)); cam.location=(0,-34,0); cam.data.lens=118
    # only the part of the picture the watch is in needs tracing: project its corners and add a margin
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); P=[]
    for i in dg.object_instances:
        if i.object.type=='MESH': P+=[world_to_camera_view(s,cam,i.matrix_world@Vector(c)) for c in i.object.bound_box]
    if P:
        r=s.render; r.use_border=True; r.use_crop_to_border=False
        r.border_min_x=max(0,min(v.x for v in P)-.02); r.border_max_x=min(1,max(v.x for v in P)+.02); r.border_min_y=max(0,min(v.y for v in P)-.02); r.border_max_y=min(1,max(v.y for v in P)+.02)
    s.render.filepath=p+'.tmp.png'; bpy.ops.render.render(write_still=True); os.rename(p+'.tmp.png',p); print('frame',f,round(time.time()-a,1),flush=True)
