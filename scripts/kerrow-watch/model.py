"""Original skeleton chronograph, built from code. 1 unit = 1 cm. Dial faces +Z, 12 o'clock +Y, crown +X."""
import bpy, math, random
from math import pi, sin, cos, radians
from mathutils import Vector, Euler

SMOKED_BACK=False
random.seed(7)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

# ---------- materials ----------
def mat(name): 
    m=bpy.data.materials.new(name); m.use_nodes=True
    return m, m.node_tree, m.node_tree.nodes['Principled BSDF']
def metal(name,col,rough=.18,aniso=0,bump=None,bstr=.1,scale=1,rvar=.06):
    m,t,b=mat(name); b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=1
    b.inputs['Roughness'].default_value=rough; b.inputs['Anisotropic'].default_value=aniso
    tc=t.nodes.new('ShaderNodeTexCoord')
    n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=3.5; n.inputs['Detail'].default_value=6
    t.links.new(tc.outputs['Object'],n.inputs['Vector'])
    mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=max(.03,rough-rvar); mr.inputs['To Max'].default_value=rough+rvar
    t.links.new(n.outputs[0],mr.inputs['Value']); t.links.new(mr.outputs[0],b.inputs['Roughness'])
    if bump:
        bn=t.nodes.new('ShaderNodeBump'); bn.inputs['Strength'].default_value=bstr; bn.inputs['Distance'].default_value=.02
        if bump=='geneva':
            w=t.nodes.new('ShaderNodeTexWave'); w.wave_type='BANDS'; w.bands_direction='DIAGONAL'; w.wave_profile='SAW'; w.inputs['Scale'].default_value=scale
            t.links.new(tc.outputs['Object'],w.inputs['Vector']); src=w.outputs[1]
        elif bump=='perlage':
            v=t.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=scale; v.inputs['Randomness'].default_value=.08
            t.links.new(tc.outputs['Object'],v.inputs['Vector'])
            s=t.nodes.new('ShaderNodeMath'); s.operation='SINE'; k=t.nodes.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=26
            t.links.new(v.outputs['Distance'],k.inputs[0]); t.links.new(k.outputs[0],s.inputs[0]); src=s.outputs[0]
        elif bump=='brushed':
            mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=scale if isinstance(scale,tuple) else (1,1,60)
            n2=t.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=9; n2.inputs['Detail'].default_value=4
            t.links.new(tc.outputs['Object'],mp.inputs['Vector']); t.links.new(mp.outputs[0],n2.inputs['Vector']); src=n2.outputs[0]
        t.links.new(src,bn.inputs['Height']); t.links.new(bn.outputs[0],b.inputs['Normal'])
    return m

PALETTES={
 'rose':  dict(case=(.86,.44,.27), bridge=(.62,.36,.22), plate=(.055,.046,.040), hand=(.92,.52,.34), strap=(.017,.0068,.0036)),
 'steel': dict(case=(.62,.63,.65), bridge=(.40,.41,.43), plate=(.06,.07,.085), hand=(.80,.81,.83), strap=(.006,.008,.013)),
 'noir':  dict(case=(.055,.052,.05), bridge=(.13,.12,.115), plate=(.02,.02,.02), hand=(.90,.50,.31), strap=(.005,.005,.005)),
}
def materials(p):
    c=PALETTES[p]; M={}
    M['case']=metal('case',c['case'],.10 if p!='noir' else .22)
    M['brush']=metal('brush',c['case'],.30,.55,'brushed',.10)
    M['bridge']=metal('bridge',c['bridge'],.27,.2,'geneva',.35,1.5)
    M['plate']=metal('plate',c['plate'],.30,0,'perlage',.16,8.5)
    M['brass']=metal('brass',(.80,.53,.24),.20,.3)
    M['steel']=metal('steel',(.66,.65,.64),.14)
    M['hand']=metal('hand',c['hand'],.24,0,None,.1,1,.04)
    M['dark']=metal('dark',(.022,.019,.017),.38,0,'brushed',.05,(50,1,1))
    M['blue']=metal('blue',(.03,.06,.28),.16)
    m,t,b=mat('ruby'); b.inputs['Base Color'].default_value=(.36,.004,.022,1); b.inputs['Roughness'].default_value=.04; b.inputs['Transmission Weight'].default_value=.35; b.inputs['Coat Weight'].default_value=1
    b.inputs['Emission Color'].default_value=(.5,.0,.02,1); b.inputs['Emission Strength'].default_value=.05; M['ruby']=m
    m,t,b=mat('ink'); b.inputs['Base Color'].default_value=(.85,.78,.70,1); b.inputs['Roughness'].default_value=.5; M['ink']=m
    m,t,b=mat('stitch'); b.inputs['Base Color'].default_value=(.26,.13,.07,1) if p=='rose' else (.16,.16,.17,1); b.inputs['Roughness'].default_value=.7; M['stitch']=m
    # thin crystal: clear, with a fresnel reflection only
    m=bpy.data.materials.new('crystal'); m.use_nodes=True; t=m.node_tree; t.nodes.clear()
    o=t.nodes.new('ShaderNodeOutputMaterial'); mx=t.nodes.new('ShaderNodeMixShader'); tr=t.nodes.new('ShaderNodeBsdfTransparent'); g=t.nodes.new('ShaderNodeBsdfGlossy'); f=t.nodes.new('ShaderNodeFresnel')
    f.inputs['IOR'].default_value=1.25; g.inputs['Roughness'].default_value=.02; tr.inputs[0].default_value=(.985,.98,.975,1)
    mu=t.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=.30; t.links.new(f.outputs[0],mu.inputs[0]); t.links.new(mu.outputs[0],mx.inputs[0]); t.links.new(tr.outputs[0],mx.inputs[1]); t.links.new(g.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],o.inputs[0]); M['crystal']=m
    # the same crystal, smoked: the case back, so the gaps in the movement read dark instead of showing the page through them
    m=m.copy(); m.name='smoked'; next(n for n in m.node_tree.nodes if n.type=='BSDF_TRANSPARENT').inputs[0].default_value=(.10,.085,.075,1); M['smoked']=m
    # alligator leather, uses the strap's own UVs (u across, v along)
    m,t,b=mat('leather'); b.inputs['Roughness'].default_value=.36; b.inputs['Coat Weight'].default_value=.35; b.inputs['Coat Roughness'].default_value=.25
    uv=t.nodes.new('ShaderNodeUVMap'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(4.6,3.3,1)
    v=t.nodes.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=1; v.inputs['Randomness'].default_value=.42
    t.links.new(uv.outputs[0],mp.inputs[0]); t.links.new(mp.outputs[0],v.inputs['Vector'])
    r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.0; r.color_ramp.elements[1].position=.11; r.color_ramp.interpolation='EASE'
    t.links.new(v.outputs['Distance'],r.inputs[0])
    n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=34; n.inputs['Detail'].default_value=6; t.links.new(uv.outputs[0],n.inputs['Vector'])
    ad=t.nodes.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.16; t.links.new(n.outputs[0],ad.inputs[0]); t.links.new(r.outputs[0],ad.inputs[2])
    bn=t.nodes.new('ShaderNodeBump'); bn.inputs['Strength'].default_value=.6; bn.inputs['Distance'].default_value=.022; t.links.new(ad.outputs[0],bn.inputs['Height']); t.links.new(bn.outputs[0],b.inputs['Normal'])
    mc=t.nodes.new('ShaderNodeMix'); mc.data_type='RGBA'; col=c['strap']; mc.inputs[6].default_value=(col[0]*.25,col[1]*.25,col[2]*.25,1); mc.inputs[7].default_value=(*[x*1.5 for x in col],1)
    t.links.new(r.outputs[0],mc.inputs[0]); t.links.new(mc.outputs[2],b.inputs['Base Color']); M['leather']=m
    return M

# ---------- geometry ----------
class Kit:
    def __init__(s,M,rig): s.M=M; s.rig=rig; s.parts={}
    def part(s,name,off=(0,0,0),t=(0,1),spin=0):
        e=bpy.data.objects.new('P_'+name,None); bpy.context.collection.objects.link(e); e.parent=s.rig
        s.parts[name]=dict(e=e,off=Vector(off),t=t,spin=spin); s.cur=e; return e
    def add(s,data,m,loc=(0,0,0),rot=(0,0,0),parent=None):
        o=bpy.data.objects.new(data.name,data); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.parent=parent or s.cur
        data.materials.clear(); data.materials.append(s.M[m]); return o
    def lathe(s,prof,m,loc=(0,0,0),rot=(0,0,0),segs=160,closed=True,parent=None,sharp=28):
        vs=[];fs=[];n=len(prof)
        for i in range(segs):
            a=2*pi*i/segs
            for r,z in prof: vs.append((r*cos(a),r*sin(a),z))
        for i in range(segs):
            j=(i+1)%segs
            for k in range(n if closed else n-1):
                l=(k+1)%n; fs.append((i*n+k,j*n+k,j*n+l,i*n+l))
        me=bpy.data.meshes.new('lathe'); me.from_pydata(vs,[],fs); me.validate(); me.update()
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.set_sharp_from_angle(angle=radians(sharp))
        return s.add(me,m,loc,rot,parent)
    def disc(s,r,z0,z1,m,loc=(0,0,0),ch=.012,rot=(0,0,0),segs=96,parent=None):
        return s.lathe([(0.0001,z0),(r-ch,z0),(r,z0+ch),(r,z1-ch),(r-ch,z1),(0.0001,z1)],m,loc,rot,segs,False,parent)
    def ring(s,r0,r1,z0,z1,m,loc=(0,0,0),ch=.012,segs=160,parent=None,rot=(0,0,0)):
        return s.lathe([(r0+ch,z0),(r1-ch,z0),(r1,z0+ch),(r1,z1-ch),(r1-ch,z1),(r0+ch,z1),(r0,z1-ch),(r0,z0+ch)],m,loc,rot,segs,True,parent)
    def plate(s,loops,z0,z1,m,loc=(0,0,0),bev=.012,rot=(0,0,0),parent=None,smooth=False):
        """Flat part cut from sheet: first loop is the outline, the rest are holes. Bevel gives the polished edge."""
        c=bpy.data.curves.new('plate','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=max(.001,(z1-z0)/2-bev); c.bevel_depth=bev; c.bevel_resolution=2; c.offset=-bev
        for L in loops:
            sp=c.splines.new('POLY'); sp.points.add(len(L)-1)
            for p,(x,y) in zip(sp.points,L): p.co=(x,y,0,1)
            sp.use_cyclic_u=True; sp.use_smooth=smooth
        return s.add(c,m,(loc[0],loc[1],loc[2]+(z0+z1)/2),rot,parent)
    def text(s,txt,size,m,loc,rot=(0,0,0),parent=None):
        c=bpy.data.curves.new('txt','FONT'); c.body=txt; c.size=size; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=.003
        return s.add(c,m,loc,rot,parent)

def arc(cx,cy,r,a0,a1,n=24): return [(cx+r*cos(a0+(a1-a0)*i/n),cy+r*sin(a0+(a1-a0)*i/n)) for i in range(n+1)]
def circle(cx,cy,r,n=48): return arc(cx,cy,r,0,2*pi*(1-1/n),n-1)
def gear_loops(R,N,spokes=5,tooth=None,hub=.2,rim=.82,w=.10):
    tooth=tooth or 2.1*R/N; out=[]
    for i in range(N):
        a=2*pi*i/N; d=2*pi/N
        for f,r in ((0,R-tooth),(.22,R-tooth),(.36,R-tooth*.25),(.45,R),(.55,R),(.64,R-tooth*.25),(.78,R-tooth)): out.append((r*cos(a+f*d),r*sin(a+f*d)))
    L=[out]; r0,r1=R*hub+.02,R*rim-tooth
    for k in range(spokes):
        a=2*pi*k/spokes; d=2*pi/spokes; g1=w*R/r1/1.6; g0=w*R/r0/1.6
        if g0*2<d: L.append(arc(0,0,r1,a+g1,a+d-g1,14)+arc(0,0,r0,a+d-g0,a+g0,6))
    return L
def blob(pts,r):
    """Rounded outline around a chain of circles: the usual shape of a watch bridge."""
    from mathutils.geometry import convex_hull_2d
    return pts

def build(pal='rose'):
    M=materials(pal)
    root=bpy.data.objects.new('ROOT',None); bpy.context.collection.objects.link(root)
    rig=bpy.data.objects.new('RIG',None); bpy.context.collection.objects.link(rig); rig.parent=root
    K=Kit(M,rig)
    def screw(x,y,z,r=.055,m='steel',par=None):
        K.disc(r,z-.03,z+.022,m,(x,y,0),.008,segs=32,parent=par)
        a=random.random()*pi; o=K.plate([[(-r*.86,-.009),(r*.86,-.009),(r*.86,.009),(-r*.86,.009)]],0,.004,'dark',(x,y,z+.0215),.0005,(0,0,a),par)
    def jewel(x,y,z,r=.075,par=None):
        K.ring(r*.98,r*1.5,z-.02,z+.02,'brass',(x,y,0),.008,48,par)
        K.lathe([(.018,z-.02),(r,z-.02),(r,z+.012),(r*.8,z+.022),(.03,z+.01),(.018,z-.005)],'ruby',(x,y,0),segs=48,parent=par)
        K.disc(.02,z-.04,z+.016,'steel',(x,y,0),.004,segs=20,parent=par)
    def wheel(x,y,z,R,N,m='brass',sp=5,th=.03,rot=0,pin=True,par=None):
        K.plate(gear_loops(R,N,sp),z,z+th,m,(x,y,0),.005,(0,0,rot),par)
        if pin:
            K.plate(gear_loops(.085,10,0),z+th,z+th+.07,'steel',(x,y,0),.003,parent=par); K.disc(.022,z-.09,z+.16,'steel',(x,y,0),.005,segs=20,parent=par)

    # ---- case back
    K.part('back',(0,0,-3.7),(.05,.75))
    K.lathe([(1.42,-.50),(1.78,-.50),(1.90,-.44),(1.92,-.36),(1.42,-.36)],'case')
    for i in range(6): a=2*pi*i/6+.3; screw(1.66*cos(a),1.66*sin(a),-.51)
    K.disc(1.44,-.47,-.44,'smoked' if SMOKED_BACK else 'crystal',ch=.01)
    K.ring(1.36,1.44,-.485,-.40,'brush')
    # ---- case middle with lugs
    K.part('case',(0,0,-2.35),(.08,.78))
    K.lathe([(1.80,-.36),(1.98,-.36),(2.05,-.30),(2.09,-.22),(2.09,.20),(2.05,.27),(1.98,.30),(1.80,.30)],'brush')
    K.lathe([(1.985,.262),(2.075,.200),(2.105,.215),(2.02,.292)],'case'); K.lathe([(1.985,-.342),(2.075,-.265),(2.105,-.280),(2.02,-.372)],'case')
    for sx in (1,-1):
        for sy in (1,-1):
            prof=[(1.30,.20),(1.62,.24),(1.95,.22),(2.25,.12),(2.52,-.05),(2.70,-.26),(2.76,-.46),(2.72,-.56),(2.60,-.56),(2.42,-.42),(2.15,-.33),(1.80,-.33),(1.30,-.30)]
            import numpy as np
            P=[]; n=len(prof)   # smooth the outline
            for i in range(n):
                a=Vector(prof[i]); b=Vector(prof[(i+1)%n]); P+= [tuple(a*.75+b*.25),tuple(a*.25+b*.75)]
            Q=[]; n=len(P)
            for i in range(n):
                a=Vector(P[i]); b=Vector(P[(i+1)%n]); Q+= [tuple(a*.75+b*.25),tuple(a*.25+b*.75)]
            o=K.plate([[(y*sy,z) for y,z in Q]],-.15,.15,'case',(sx*1.27,0,0),.045,(pi/2,0,pi/2),smooth=True)
            # sheet is drawn in (y,z): stand it up so its normal is X
    for sy in (1,-1): K.disc(.045,-1.15,1.15,'steel',(0,sy*2.50,-.30),.01,(0,pi/2,0),24)
    # ---- crown and pushers
    K.part('crown',(2.0,0,-2.35),(.02,.62),spin=2.2)
    out=[]; N=30
    for i in range(N):
        for f,r in ((0,.285),(.3,.285),(.42,.315),(.88,.315)): a=2*pi*(i+f)/N; out.append((r*cos(a),r*sin(a)))
    K.plate([out],2.22,2.52,'case',(0,0,0),.018,(0,pi/2,0))
    for o in K.cur.children: o.location=(2.37,0,-.03)
    K.lathe([(.0001,.15),(.10,.147),(.20,.135),(.255,.10),(.255,.0),(.0001,.0)],'case',(2.44,0,-.03),(0,pi/2,0),96,False)
    K.disc(.12,1.55,2.3,'steel',(0,0,-.03),.01,(0,pi/2,0),32); K.ring(.12,.20,2.08,2.21,'case',(0,0,-.03),.01,64,rot=(0,pi/2,0))
    for nm,ang in (('push1',30),('push2',-30)):
        a=radians(ang); K.part(nm,(1.75*cos(a),1.75*sin(a),-2.35),(.02,.58))
        d=(cos(a),sin(a)); rt=(0,pi/2,a)
        def P(prof,m): return K.lathe(prof,m,(0,0,-.03),rt,72,False)
        P([(.0001,1.6),(.05,1.6),(.05,2.1),(.105,2.1),(.105,2.24),(.0001,2.24)],'steel')
        P([(.0001,2.24),(.17,2.24),(.185,2.255),(.185,2.42),(.165,2.44),(.0001,2.445)],'case')
        P([(.05,1.96),(.145,1.96),(.145,2.15),(.13,2.17),(.05,2.17)],'case')
    # ---- main plate
    K.part('plate',(0,0,-1.35),(.12,.80))
    holes=[circle(0,.86,.58,64),circle(-.93,-.02,.34),circle(.93,-.02,.34),circle(0,-.93,.36),circle(.70,.72,.15,28),circle(-.72,.70,.16,28),circle(-.68,-.72,.17,28),circle(.70,-.70,.17,28)]
    K.plate([circle(0,0,1.76,160)]+holes,-.33,-.24,'plate',bev=.014)
    K.ring(1.66,1.785,-.34,-.17,'case')
    for i in range(3): a=2*pi*i/3+.9; screw(1.6*cos(a),1.6*sin(a),-.225,.07)
    for x,y in ((.44,.34),(-.45,.30),(.42,-.42),(-.42,-.44),(0,0)): jewel(x,y,-.235,.07)
    # ---- going train: each wheel leaves on its own staff
    G=[('w_barrel',-.62,.60,-.19,.60,64,'brass',0,-.55,(-.55,.5)),('w_centre',0,0,-.10,.56,60,'brass',5,-.15,(0,0)),('w_third',.60,.42,-.15,.42,50,'brass',4,-.35,(.55,.4)),
       ('w_chrono',.52,-.50,-.12,.50,72,'brass',5,-.05,(.5,-.5)),('w_fourth',-.55,-.50,-.16,.46,56,'steel',5,-.42,(-.5,-.5)),('w_min',0,-1.03,-.13,.40,48,'brass',4,-.22,(0,-.7)),
       ('w_a',-1.13,.02,-.12,.33,40,'steel',4,-.30,(-.75,0)),('w_b',1.13,.02,-.12,.33,40,'steel',4,-.30,(.75,0))]
    for i,(nm,x,y,z,R,N,m,sp,dz,xy) in enumerate(G):
        e=K.part(nm,(xy[0]*.62,xy[1]*.62,dz),(.16+.012*i,.84),spin=(1.6 if i%2 else -1.6)*.42/R); e.location=(x,y,0); K.parts[nm]['home']=Vector((x,y,0))
        if nm=='w_barrel':
            K.plate([gear_loops(R,N,0)[0]],z,z+.035,'brass',bev=.005); K.disc(R*.82,z+.035,z+.11,'brush',ch=.015); K.ring(R*.42,R*.50,z+.11,z+.118,'dark',ch=.002); K.disc(.13,z+.11,z+.15,'steel'); 
            for k in range(3): a=2*pi*k/3; screw(.32*R*1.9*cos(a)*.95,.32*R*1.9*sin(a)*.95,z+.115,.04)
        else: wheel(0,0,z,R,N,m,sp)
    # ---- bridges
    def bridge(nm,pts,rad,z,th,dz,xy,t,mat_='bridge',cut=True):
        """Union of discs and tapered links between them, flattened to one outline with shapely."""
        from shapely.geometry import Point, LineString; from shapely.ops import unary_union
        K.part(nm,(xy[0],xy[1],dz),t)
        g=unary_union([Point(p).buffer(r,48) for p,r in zip(pts,rad)]+[LineString([pts[i],pts[i+1]]).buffer(min(rad[i],rad[i+1])*.62,24) for i in range(len(pts)-1)])
        g=g.buffer(.09,24).buffer(-.09,24)
        g=g.intersection(Point(0,0).buffer(1.70,96)); 
        if g.geom_type!='Polygon': g=max(g.geoms,key=lambda q:q.area)
        L=[list(g.exterior.coords)[:-1]]+[list(h.coords)[:-1] for h in g.interiors]
        if cut:
            for i in range(len(pts)-1):
                a,b=Vector(pts[i]),Vector(pts[i+1]); d=(b-a).length; u=(b-a)/d; s0=a+u*(rad[i]+.03); s1=b-u*(rad[i+1]+.03)
                if (s1-s0).length>.16: L.append(list(LineString([s0,s1]).buffer(min(rad[i],rad[i+1])*.26,12).exterior.coords)[:-1])
        K.plate(L,z,z+th,mat_,bev=.018)
    bridge('br_train',[(-1.38,-.55),(-.55,-.50),(0,0),(.60,.42),(1.35,.68)],[.22,.24,.27,.23,.21],-.015,.075,.62,(0,0),(.22,.86))
    for x,y in ((-.55,-.50),(0,0),(.60,.42)): jewel(x,y,.066,.078)
    for x,y in ((-1.42,-.57),(1.40,.70)): screw(x,y,.075,.07)
    bridge('br_barrel',[(-1.45,.38),(-.62,.60),(-.40,1.36)],[.20,.30,.20],.0,.075,.95,(-.35,.2),(.22,.86))
    jewel(-.62,.60,.082,.10)
    for x,y in ((-1.47,.40),(-.40,1.40)): screw(x,y,.09,.07)
    bridge('br_chrono',[(1.42,-.42),(.52,-.50),(.45,-1.40)],[.20,.25,.20],.0,.075,.95,(.35,-.2),(.22,.86))
    jewel(.52,-.50,.082,.085)
    for x,y in ((1.45,-.43),(.46,-1.44)): screw(x,y,.09,.07)
    # ---- balance at twelve
    K.part('balance',(0,.55,1.45),(.26,.88),spin=2.6); e=K.cur; e.location=(0,.86,0); K.parts['balance']['home']=Vector((0,.86,0))
    K.ring(.40,.455,.04,.10,'brass',ch=.008)
    for k in range(3): a=2*pi*k/3; K.plate([[(-.035,0),(.035,0),(.026,.41),(-.026,.41)]],.055,.082,'brass',bev=.005,rot=(0,0,a))
    for k in range(12): a=2*pi*(k+.5)/12; K.disc(.026,.44,.49,'case',(0,0,.07),.006,(pi/2,0,a),16)
    K.disc(.06,.03,.15,'steel',segs=32)
    c=bpy.data.curves.new('hair','CURVE'); c.dimensions='3D'; c.bevel_depth=.0042; sp=c.splines.new('POLY'); n=520; sp.points.add(n-1)
    for i,p in enumerate(sp.points): a=2*pi*9*i/n; r=.07+.24*i/n; p.co=(r*cos(a),r*sin(a),.125,1)
    K.add(c,'blue')
    bridge('br_balance',[(-.52,1.36),(0,.86),(.52,1.36)],[.15,.17,.15],.165,.06,2.0,(0,.6),(.28,.90),'case',False)
    jewel(0,.86,.232,.07)
    for x in (-.53,.53): screw(x,1.38,.236,.055)
    # ---- dial ring, markers, minute track
    K.part('dial',(0,0,2.35),(.30,.92))
    K.lathe([(1.50,.225),(1.78,.225),(1.80,.27),(1.80,.35),(1.755,.35),(1.70,.262),(1.50,.250)],'dark')
    K.ring(1.485,1.51,.222,.262,'case',ch=.006)
    for i in range(60):
        a=pi/2-2*pi*i/60; L=.055 if i%5 else .085
        K.plate([[(-.005,-L/2),(.005,-L/2),(.005,L/2),(-.005,L/2)]],0,.004,'ink',(1.655*cos(a),1.655*sin(a),.2565),.0005,(0,0,a-pi/2))
    for i in range(12):
        a=pi/2-2*pi*i/12; h=.34 if i%3 else .30
        w=.046 if i else .034
        for dx in ((0,) if i else (-.05,.05)):
            K.plate([[(-w+dx,-h/2),(w+dx,-h/2),(w+dx,h/2),(-w+dx,h/2)]],.25,.315,'hand',(1.46*cos(a),1.46*sin(a),0),.014,(0,0,a-pi/2))
    # ---- three counters
    for j,(nm,x,y,xy,num) in enumerate((('sub_l',-.80,-.02,(-.35,0),('60','15','30','45')),('sub_r',.80,-.02,(.35,0),('30','10','20')),('sub_b',0,-.86,(0,-.35),('12','3','6','9')))):
        e=K.part(nm,(xy[0],xy[1],2.95+.12*j),(.32,.93)); e.location=(x,y,0); K.parts[nm]['home']=Vector((x,y,0))
        K.ring(.40,.525,.21,.245,'dark',ch=.006); K.ring(.515,.555,.20,.268,'case',ch=.012); K.ring(.385,.405,.205,.256,'case',ch=.006)
        for i in range(30 if j else 60):
            a=2*pi*i/(30 if j else 60); K.plate([[(-.003,-.016),(.003,-.016),(.003,.016),(-.003,.016)]],0,.003,'ink',(.495*cos(a),.495*sin(a),.244),.0004,(0,0,a-pi/2))
        for i,tx in enumerate(num): a=pi/2-2*pi*i/len(num); K.text(tx,.075,'ink',(.442*cos(a),.442*sin(a),.246))
        ar=[(.38,.0)]
        for k in range(3): a=2*pi*k/3+pi/6; K.plate([[(-.016,.05),(.016,.05),(.012,.40),(-.012,.40)]],.212,.236,'case',bev=.004,rot=(0,0,a))
        K.disc(.05,.20,.30,'hand',segs=32)
        K.plate([[(-.02,-.12),(.02,-.12),(.010,.38),(0,.41),(-.010,.38)]],.275,.290,'hand',bev=.004,rot=(0,0,(-.6,.9,2.3)[j]))
    # ---- hands
    def hand(nm,L,w,z,ang,dz,tail=.28,t=(.36,.95)):
        K.part(nm,(0,0,dz),t)
        o=[(-w*.45,-tail),(w*.45,-tail),(w*.55,-.02),(w,.16),(w*.62,L*.88),(0,L),(-w*.62,L*.88),(-w,.16),(-w*.55,-.02)]
        K.plate([o,[(-w*.42,.26),(w*.42,.26),(w*.26,L*.72),(-w*.26,L*.72)]],z,z+.028,'hand',bev=.009,rot=(0,0,radians(ang)))
        K.disc(.105,z-.004,z+.034,'hand',segs=48)
    hand('hour',.98,.075,.315,-304,3.65,.22); hand('minute',1.46,.062,.36,-49,4.05,.26)
    K.part('second',(0,0,4.45),(.38,.96)); K.plate([[(-.013,-.42),(.013,-.42),(.006,1.58),(-.006,1.58)]],.405,.418,'hand',bev=.003,rot=(0,0,radians(-216))); K.ring(.075,.10,.40,.422,'hand',(-.42*sin(radians(-216))*-1,-.42*cos(radians(-216)),0),.004,40)
    K.disc(.07,.395,.445,'hand',segs=40); K.disc(.03,.44,.46,'case',segs=24)
    # ---- bezel, crystal
    K.part('bezel',(0,0,5.15),(.10,.97))
    K.lathe([(1.79,.30),(2.03,.30),(2.075,.33),(2.07,.38),(2.00,.47),(1.90,.525),(1.83,.53),(1.80,.51),(1.79,.40)],'case',segs=256,sharp=50)
    K.part('crystal',(0,0,6.1),(.06,.98))
    K.lathe([(.0001,.60),(.6,.594),(1.2,.575),(1.6,.548),(1.76,.53),(1.795,.505),(1.795,.45),(1.74,.45),(1.2,.50),(.6,.52),(.0001,.525)],'crystal',closed=False)
    K.ring(1.772,1.797,.458,.478,'steel',ch=.005)
    # ---- strap
    for nm,sy,LEN in (('strap_t',1,4.3),('strap_b',-1,4.9)):
        K.part(nm,(0,sy*1.15,-2.45),(.0,.60)); nl=120; nw=28; vs=[];uv=[];fs=[]
        path=[];y,z,a=2.13,-.10,radians(-17); ds=LEN/nl
        for i in range(nl+1):
            path.append((y,z,a)); k=.06+.40*min(1,i*ds/1.4)
            a-=k*ds; y+=cos(a)*ds; z+=sin(a)*ds
        def half(v): return (1.06-.26*min(1,v/3.2)) if v<LEN-.5 else (1.06-.26)*math.sqrt(max(0.02,1-((v-LEN+.5)/.5)**2*.55))
        for i,(y,z,a) in enumerate(path):
            v=i*ds; hw=half(v); pad=.11+.10*math.exp(-v/1.3)
            for j in range(nw):
                u=-1+2*j/(nw-1) if j<nw//2 else 0
            ringp=[]
            nt=17
            for j in range(nt): u=-1+2*j/(nt-1); ringp.append((u*hw,pad*(1-abs(u)**5)**.5*(.80+.2*(1-u*u))+.02,u))
            for j in range(nt): u=1-2*j/(nt-1); ringp.append((u*hw*.985,-.055,u))
            for (x,h,u) in ringp: vs.append((x,(y-sin(a)*h)*sy,z+cos(a)*h)); uv.append(((u+1)*hw/1.06,v))
            n=len(ringp)
        for i in range(nl):
            for j in range(n): 
                q=(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j); fs.append(q if sy<0 else q[::-1])
        fs.append(tuple(range(n))); fs.append(tuple(nl*n+k for k in range(n)))
        me=bpy.data.meshes.new(nm); me.from_pydata(vs,[],fs); ul=me.uv_layers.new(name='UVMap')
        for lp in me.loops: ul.data[lp.index].uv=uv[lp.vertex_index]
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.set_sharp_from_angle(angle=radians(50)); K.add(me,'leather')
        for sx in (1,-1):  # stitching
            v=.14
            while v<LEN-.55:
                i=int(v/ds); y,z,a=path[i]; hw=half(v)-.115; u=hw/half(v); pad=.11+.10*math.exp(-v/1.3); h=pad*(1-u**5)**.5*(.80+.2*(1-u*u))+.024
                o=K.lathe([(.0001,-.062),(.012,-.055),(.017,-.03),(.017,.03),(.012,.055),(.0001,.062)],'stitch',(sx*hw,(y-sin(a)*h)*sy,z+cos(a)*h),segs=8,closed=False)
                o.rotation_euler=(-(pi/2-a)*1 if sy>0 else (pi/2-a),0,0); v+=.17
    return root,rig,K

def smooth(x): x=max(0,min(1,x)); return x*x*x*(x*(6*x-15)+10)
def pose(K,p):
    """p from 0 (whole) to 1 (fully apart). Each part moves inside its own slice of p."""
    for n,d in K.parts.items():
        a,b=d['t']; k=smooth((p-a)/(b-a)); e=d['e']; e.location=d.get('home',Vector())+d['off']*k; ax={'crown':'x'}.get(n,'z')
        if d['spin']: setattr(e.rotation_euler,ax,d['spin']*k)

def area(name,loc,target,size,energy,col,shape='RECTANGLE',sy=None):
    l=bpy.data.lights.new(name,'AREA'); l.energy=energy; l.color=col; l.shape=shape; l.size=size; l.size_y=sy or size
    o=bpy.data.objects.new(name,l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o

def stage(res=(1600,900),spp=64,lens=85,dist=23,transparent=True):
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.samples=spp; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
    c.max_bounces=7; c.glossy_bounces=5; c.transparent_max_bounces=12; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=3
    s.render.resolution_x,s.render.resolution_y=res; s.render.film_transparent=transparent; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.35; s.render.use_persistent_data=True
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.030,.018,.011,1); w.node_tree.nodes['Background'].inputs[1].default_value=.6
    cam=bpy.data.cameras.new('cam'); cam.lens=lens; o=bpy.data.objects.new('cam',cam); bpy.context.collection.objects.link(o); o.location=(0,-dist,0); o.rotation_euler=(pi/2,0,0); s.camera=o
    area('front',(0,-17,3),(0,0,0),15,520,(1,.90,.80),sy=11)
    area('key',(-8,-9,8),(0,0,0),8,1900,(1,.93,.86),sy=5)
    area('strip',(9,-7,2),(0,0,0),1.6,1100,(1,.86,.72),sy=11)
    area('top',(0,-2,11),(0,0,0),11,1300,(1,.90,.80),sy=3)
    area('low',(-3,-9,-9),(0,0,0),9,520,(1,.66,.42),sy=2.5)
    area('rimL',(-9,6,1),(0,0,0),3,2200,(1,.50,.22),sy=10)
    area('rimR',(9,7,4),(0,0,0),3,2400,(1,.52,.24),sy=10)
    return o
