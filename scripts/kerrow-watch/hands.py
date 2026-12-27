"""hands.py <out folder>   The watch from the front without its hands, and each hand alone pointing at twelve, in all three metals. The page turns the hands with CSS (LiveWatch.tsx)."""
import sys,os,time,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import model; from model import *
from bpy_extras.object_utils import world_to_camera_view as W
out=sys.argv[1]; os.makedirs(out,exist_ok=True); spp=int(sys.argv[2]) if len(sys.argv)>2 else 40; k=float(sys.argv[3]) if len(sys.argv)>3 else 1
HANDS={'hour':304,'minute':49,'second':216}
model.SMOKED_BACK=True; spots={}
for pal in ('rose','steel','noir'):
    reset(); root,rig,K=build(pal); pose(K,0); cam=stage((int(2800*k),int(3200*k)),spp,dist=34,lens=85); s=bpy.context.scene
    rig.location=(0,-.35,0); root.rotation_euler=(pi/2,0,0)
    s.render.use_border=True; s.render.use_crop_to_border=True; s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=.26,.74,.06,.94
    groups={n:[o for o in d['e'].children_recursive if o.type in('MESH','FONT','CURVE')] for n,d in K.parts.items()}
    for want in ('body','hour','minute','second'):
        f=f'{out}/{pal}-{want}.png'
        for n,os_ in groups.items():
            for o in os_: o.hide_render=(n in HANDS) if want=='body' else n!=want
        if want in HANDS: K.parts[want]['e'].rotation_euler.z=radians(HANDS[want])
        bpy.context.view_layer.update()
        if want in HANDS:
            v=W(s,cam,K.parts[want]['e'].matrix_world@Vector((0,0,.35))); spots[want]=[(v.x-.26)/.48,(1-v.y-.06)/.88]
        if os.path.exists(f): continue
        t=time.time(); s.render.filepath=f; bpy.ops.render.render(write_still=True); print('done',pal,want,round(time.time()-t,1),flush=True)
json.dump(spots,open(out+'/spots.json','w')); print(spots)
