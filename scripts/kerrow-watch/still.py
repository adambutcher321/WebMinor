import sys,time; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from model import *
import argparse
a=argparse.ArgumentParser(); a.add_argument('--p',type=float,default=0); a.add_argument('--rot',default='-14,18,-8'); a.add_argument('--res',default='1280,720'); a.add_argument('--spp',type=int,default=40); a.add_argument('--out'); a.add_argument('--pal',default='rose'); a.add_argument('--dist',type=float,default=23); a.add_argument('--shift',default='0,0,0'); a.add_argument('--lens',type=float,default=85); a.add_argument('--focus',default=''); a.add_argument('--fstop',type=float,default=.12); a.add_argument('--threads',type=int,default=0)
a=a.parse_args(); t=time.time(); reset(); root,rig,K=build(a.pal); pose(K,a.p); cam=stage(tuple(map(int,a.res.split(','))),a.spp,dist=a.dist,lens=a.lens)
if a.threads: s=bpy.context.scene; s.render.threads_mode='FIXED'; s.render.threads=a.threads
x,y,z=map(lambda v:radians(float(v)),a.rot.split(','))
rig.location=tuple(map(float,a.shift.split(',')))
root.rotation_euler=Euler((pi/2+x,0,0)).to_matrix().to_euler(); q=Euler((0,0,y)).to_quaternion()@Euler((pi/2+x,0,0)).to_quaternion()@Euler((0,0,z)).to_quaternion(); root.rotation_euler=q.to_euler()
if a.focus: c=cam.data; c.dof.use_dof=True; c.dof.focus_distance=float(a.focus); c.dof.aperture_fstop=a.fstop
s=bpy.context.scene; s.render.filepath=a.out; b=time.time(); bpy.ops.render.render(write_still=True); print('built',round(b-t,1),'render',round(time.time()-b,1))
