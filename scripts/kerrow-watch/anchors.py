"""anchors.py   Where each named part sits in every frame of the film, as fractions of the picture. Writes src/app/demo/kerrow/parts.json for the labels."""
import sys,os,json; here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here)
src=open(here+'/film.py').read().split('for f in range(f0')[0]
import bpy; from mathutils import Vector; from bpy_extras.object_utils import world_to_camera_view as W
out={}
for kind in('wide','tall'):
    sys.argv=['film.py',kind,'/tmp/claude-0/s/543564769353/scratchpad/watch/anch','0','0','1']; g={'__file__':here+'/film.py'}; exec(src,g)
    body=open(here+'/film.py').read().split("t=f/(N-1); a=time.time()\n")[1].split('    # only the part')[0]
    N=g['N']; K=g['K']; print(kind,sorted(K.parts))
    PICK={'crystal':['crystal'],'bezel':['bezel'],'dial':['dial'],'hands':['second'],'bridges':['br_chrono' if kind=='wide' else 'br_barrel'],'wheels':['w_min' if kind=='wide' else 'w_a'],'plate':['plate']}
    UP={'crystal','bezel','dial'}
    def go(f):
        g['f']=f; g['t']=f/(N-1); exec('if 1:\n'+body,g); g['bpy'].context.view_layer.update()
    def scr(o,co): v=W(g['s'],g['cam'],o.matrix_world@co); return v.x,1-v.y
    go(N-1); spot={}
    for name,ps in PICK.items():
        best=None
        for p in ps:
            for o in K.parts[p]['e'].children_recursive:
                if o.type!='MESH': continue
                for v in list(o.data.vertices)[::1 if name=="hands" else 3]:
                    x,y=scr(o,v.co); k=x if kind=='tall' else (y if name in UP else -y)
                    if best is None or k<best[0]: best=(k,o,v.co.copy())
        spot[name]=best[1:]
        if name=='hands' and kind=='wide': spot[name]=(K.parts['second']['e'],Vector((-.86,-1.18,.41)))   # near the tip of the seconds hand
    out[kind]={n:[] for n in PICK}
    for f in range(N):
        go(f)
        for n,(o,co) in spot.items(): x,y=scr(o,co); out[kind][n]+=[round(x*1000),round(y*1000)]
json.dump(out,open(here+'/parts.json','w'))
for k in out:
    for n in out[k]: print(k,n,out[k][n][-2:])
