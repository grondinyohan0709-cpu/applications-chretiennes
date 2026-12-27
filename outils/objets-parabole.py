# usage : python objets.py nom taille echantillons sortie.png   (Blender en module)
import bpy, sys, math, random
import numpy as np
from mathutils import Vector, noise
nom, T, N, sortie = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
R = random.Random(5); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
def srgb(h): return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in [int(h[i:i+2],16)/255 for i in (1,3,5)])+(1,)
def mat(name, stops, scale=4, rough=.4, metal=0, sss=0, coat=0, bump=.1, bscale=40, stretch=(1,1,1), emit=None, rrough=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nd=nt.nodes; L=nt.links; p=next(n for n in nd if n.type=='BSDF_PRINCIPLED')
    tc=nd.new('ShaderNodeTexCoord'); mp=nd.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch; L.new(tc.outputs['Object'],mp.inputs[0])
    n=nd.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=9; n.inputs['Roughness'].default_value=.62; L.new(mp.outputs[0],n.inputs['Vector'])
    r=nd.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for el,(q,h) in zip(e,stops): el.position=q; el.color=srgb(h)
    L.new(n.outputs[0],r.inputs[0]); L.new(r.outputs[0],p.inputs['Base Color']); p.inputs['Metallic'].default_value=metal; p.inputs['Roughness'].default_value=rough
    if rrough:
        q=nd.new('ShaderNodeMapRange'); q.inputs[1].default_value=.3; q.inputs[2].default_value=.7; q.inputs[3].default_value=max(.05,rough-rrough); q.inputs[4].default_value=rough+rrough; L.new(n.outputs[0],q.inputs[0]); L.new(q.outputs[0],p.inputs['Roughness'])
    p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=(1,.35,.2); p.inputs['Subsurface Scale'].default_value=.08; p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.18
    b=nd.new('ShaderNodeTexNoise'); b.inputs['Scale'].default_value=bscale; b.inputs['Detail'].default_value=7; L.new(mp.outputs[0],b.inputs['Vector']); bu=nd.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=.03; L.new(b.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],p.inputs['Normal'])
    if emit: p.inputs['Emission Color'].default_value=srgb(emit[0]); p.inputs['Emission Strength'].default_value=emit[1]
    return m
def objet(V,F,m,sol=0,sub=0):
    me=bpy.data.meshes.new('o'); me.from_pydata([tuple(v) for v in V],[],F); me.update(); me.shade_smooth(); o=bpy.data.objects.new('o',me); me.materials.append(m); col.objects.link(o)
    if sol: s=o.modifiers.new('e','SOLIDIFY'); s.thickness=sol; s.offset=0
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return o
def grille(a,b,ferme=False): return [(j*b+i,j*b+(i+1)%b,(j+1)*b+(i+1)%b,(j+1)*b+i) for j in range(a-1) for i in range(b if ferme else b-1)]
def tube(pts,r,m,r2=None,cyc=False):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=5; s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=cyc
    for i,(q,p) in enumerate(zip(s.points,pts)): q.co=(*p,1); q.radius=r+((r2 if r2 is not None else r)-r)*i/(len(pts)-1)
    o=bpy.data.objects.new('c',c); c.materials.append(m); col.objects.link(o); s.use_smooth=True; return o
CIRE=mat('cire',[(.3,'#5E0C14'),(.55,'#8C1620'),(.8,'#A5202A')],2.4,.3,0,.16,.35,.12,9,rrough=.08)
OR=mat('or',[(.3,'#B9832F'),(.6,'#E2B257'),(.85,'#F4D48A')],3,.24,1,bump=.07,bscale=28,rrough=.1)
PARCH=mat('parchemin',[(.25,'#A97B3C'),(.42,'#D9B679'),(.6,'#EBD3A2'),(.8,'#F3E2BC')],1.5,.72,0,.06,bump=.32,bscale=22,rrough=.08)
IVOIRE=mat('ivoire',[(.3,'#EFE3CB'),(.7,'#FFFBF0')],3,.32,0,.12,.4,.05,20)
TERRE=mat('terre',[(.25,'#6E3C20'),(.5,'#9E5F37'),(.75,'#C48A58')],2.6,.62,bump=.35,bscale=26,rrough=.1)
st=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def sceau(m,k=1,grain=9):
    A,B=330,900; V=[]
    a=np.linspace(0,2*math.pi,B,endpoint=False)
    bord=np.array([1+.07*noise.noise(Vector((math.cos(t)*1.3,math.sin(t)*1.3,grain)))+.075*noise.noise(Vector((math.cos(t)*2.8,math.sin(t)*2.8,grain+3))) for t in a])
    for j in range(A):
        q=j/(A-1); r=q*bord; x,y=r*np.cos(a),r*np.sin(a); rr=np.hypot(x,y)
        h=.17*np.sqrt(np.clip(1-np.clip((q-.80)/.20,0,1)**2.4,0,1)); h=h-.075*(1-st(.66,.725,rr))
        d=np.minimum(np.maximum(abs(x)-.078,abs(y+.02)-.47),np.maximum(abs(x)-.29,abs(y-.14)-.078)); h=h+.062*(1-st(-.012,.03,d))+.012*(1-st(-.07,-.03,d))
        g=np.round(a/(2*math.pi)*36)*2*math.pi/36; dd=np.hypot(x-.595*np.cos(g),y-.595*np.sin(g)); h=h+.034*np.sqrt(np.clip(1-(dd/.032)**2,0,1))
        h=h+np.array([.018*noise.noise(Vector((u*2.2,w*2.2,grain+7))) for u,w in zip(x,y)])*st(.5,.8,q)
        V+=list(zip(x,y,h))
    o=objet(V,grille(A,B,True),m); o.scale=(k,k,k); return o
def feuille(profil,larg,m,nx=120,dechire=.02,graine=1,ondule=.0):
    V=[]; P=np.array(profil); n=len(P)
    for j,(y,z) in enumerate(P):
        e1=dechire*(noise.noise(Vector((j*.05,graine,0)))+.6*noise.noise(Vector((j*.21,graine,3)))); e2=dechire*(noise.noise(Vector((j*.05,graine+9,0)))+.6*noise.noise(Vector((j*.21,graine+9,3))))
        for i in range(nx):
            x=-larg+2*larg*i/(nx-1); w=abs(x)/larg; V.append((x+(e1 if x<0 else e2)*w**6,y,z+ondule*noise.noise(Vector((x*.9,y*.9,graine)))))
    return objet(V,grille(n,nx),m,.014)
def spirale(r0,r1,tours,dep,sens=1,n=260): return [(( r0+(r1-r0)*u)*math.cos(dep+sens*2*math.pi*tours*u),(r0+(r1-r0)*u)*math.sin(dep+sens*2*math.pi*tours*u)) for u in np.linspace(0,1,n)]
tilt=(0,0); cadre=2.6; cible=(0,0,0)
if nom=='sceau': sceau(CIRE); cadre=2.5; tilt=(-14,10)
if nom=='rouleau':
    e=bpy.data.objects.new('g',None); col.objects.link(e); os=[feuille(spirale(.14,.44,4.3,1.2),1.35,PARCH,160,.05)]
    os.append(tube([(.0+.012*math.sin(t*3),.462*math.cos(t),.462*math.sin(t)) for t in np.linspace(0,2*math.pi,80)],.026,OR,cyc=True)); os.append(tube([(.075,.462*math.cos(t),.462*math.sin(t)) for t in np.linspace(0,2*math.pi,80)],.026,OR,cyc=True))
    s=sceau(CIRE,.43); s.location=(.03,0,.53); s.rotation_euler=(0,0,math.radians(-30)); os.append(s)
    for o in os: o.parent=e
    e.rotation_euler=(0,math.radians(-24),math.radians(32)); cadre=2.95; tilt=(-16,8)
if nom=='ouvert':
    h=1.45; bas=[(-h+y-.0,z+.2) for y,z in spirale(.07,.2,3.2,-math.pi/2-2*math.pi*3.2,1)]; haut=[(h-y,z) for y,z in [(p[0]+h,p[1]) for p in bas]][::-1]
    plat=[(y,.0+.02*math.cos(y*2)) for y in np.linspace(-h,h,200)][1:-1]; feuille(bas+plat+haut,1.02,PARCH,130,.05,ondule=.04)
    cadre=3.75; tilt=(-6,3)
if nom in ('epis','epi'):
    def epi(x,ang,haut,m,mt,z=0):
        d=Vector((math.sin(ang),math.cos(ang),0)); base=Vector((x*.25,-1.35,z)); som=base+d*haut; pts=[base+d*haut*u*1.0+Vector((math.sin(ang)*.22*u*u,-.05*abs(math.sin(ang))*u*u,0)) for u in np.linspace(0,1,40)]; tube(pts,.026,mt,.016)
        U,W=22,14; gv=[]
        for j in range(U):
            t=j/(U-1); rr=.078*math.sin(math.pi*t**.8)**.75*(1-.25*t)
            for i in range(W): b=2*math.pi*i/W; gv.append((rr*math.cos(b)*(1-.12*math.cos(b)),t*.27,rr*math.sin(b)*.85))
        p0=pts[-1]; dr=(pts[-1]-pts[-4]).normalized(); lat=Vector((dr.y,-dr.x,0))
        for k in range(12):
            for q in (-1,1,0):
                o=objet(gv,grille(U,W,True),m); e=.92+.12*R.random(); w=1-.035*k; o.scale=(e*w,e*w,e*w); pos=p0+dr*(-.06+.088*k+(.045 if q==0 else 0))+lat*(.066*q)+Vector((0,0,.06 if q==0 else 0)); o.location=pos
                an=math.atan2(-dr.x,dr.y)-q*.42+R.uniform(-.05,.05); o.rotation_euler=(R.uniform(-.1,.12)-(.25 if q==0 else 0)*-1,0,an)
                tip=pos+Vector((-math.sin(an),math.cos(an),.05))*.25*w; fi=Vector((-math.sin(an)*.6+dr.x,math.cos(an)*.6+dr.y,.1)).normalized(); tube([tip+fi*(.46*u)+dr*.08*u*u for u in np.linspace(0,1,8)],.0075,mt,.002)
    if nom=='epis':
     for i,a in enumerate((-.52,-.26,.26,.52)): epi((-2,-1,1,2)[i]*.12,a,1.15-.1*abs(a),OR,OR,-.12+.05*(i%2))
    epi(0,0,1.32 if nom=='epis' else .62,IVOIRE,IVOIRE,.12)
    if nom=='epis': tube([(.13*math.cos(t),-1.0+.02*math.sin(t*2),.05+.13*math.sin(t)) for t in np.linspace(0,2*math.pi,40)],.05,CIRE,cyc=True); cadre=3.5; tilt=(-8,6); cible=(0,.12,0)
def limbe(base,ang,L,l,m,creux=.5,leve=.25): # une feuille : base, angle, longueur, largeur
    U,W=60,31; V=[]; d=Vector((math.sin(ang),math.cos(ang),0)); n=Vector((d.y,-d.x,0))
    for j in range(U):
        t=j/(U-1); w=l*math.sin(math.pi*min(1,t**.82))**.9*(1-.12*t)+.004; b=ang*.55*t*t; q=base+(d*math.cos(b)+n*math.sin(b))*L*t
        for i in range(W): u=2*i/(W-1)-1; V.append(q+n*u*w+Vector((0,0,leve*math.sin(math.pi*t*.9)+creux*w*u*u-.035*math.exp(-(u/.07)**2)*(1-t)-.012*math.cos(9*(t*3-abs(u)))*abs(u)*(1-abs(u)))))
    return objet(V,grille(U,W),m,.035,1)
def graine(k,m,sillon=.0):
    U,W=90,120; V=[]
    for j in range(U):
        t=j/(U-1); r=math.sin(math.pi*t)**.62*(1-.34*t)
        for i in range(W): a=2*math.pi*i/W; f=1-sillon*math.exp(-((a-math.pi/2)/.10)**2)*math.sin(math.pi*t); V.append((.78*r*math.cos(a)*k,(-1+2*t)*k,.42*r*math.sin(a)*f*k))
    return objet(V,grille(U,W,True),m)
if nom=='pousse':
    g=graine(.5,IVOIRE,.28); g.rotation_euler=(0,0,math.radians(68)); g.location=(-.02,-1.02,.08)
    tige=[Vector((.13*math.sin(u*2.6)-.02,-.92+1.12*u,.12+.1*math.sin(u*3))) for u in np.linspace(0,1,50)]; tube(tige,.075,IVOIRE,.052); h=tige[-1]
    limbe(h-Vector((0,.03,0)),-.82,1.22,.36,IVOIRE); limbe(h-Vector((0,.03,0)),.72,1.42,.41,IVOIRE); cadre=3.1; tilt=(-6,6); cible=(.05,-.13,0)
if nom=='grain': graine(1.15,IVOIRE); cadre=2.75; tilt=(-4,6)
if nom=='epi':
    limbe(Vector((0,-1.28,.1)),-.8,.95,.17,IVOIRE,leve=.12); limbe(Vector((0,-1.12,.1)),.75,1.0,.18,IVOIRE,leve=.12); cadre=2.5; tilt=(-6,6); cible=(0,-.3,0)
if nom=='lampe':
    def rev(prof,m,sx=1,sub=1):
        V=[(r*math.cos(a)*sx,z,r*math.sin(a)) for r,z in prof for a in np.linspace(0,2*math.pi,72,endpoint=False)]; return objet(V,grille(len(prof),72,True),m,0,sub)
    c=rev([(0,-.42),(.42,-.42),(.45,-.38),(.5,-.34),(.78,-.16),(.9,.02),(.84,.17),(.6,.29),(.42,.33),(.38,.37),(.34,.37),(.31,.33),(.29,.2),(0,.17)],TERRE)
    V=[]; n=40
    for u in np.linspace(0,1,n):
        x=.45+u*.95; y=.02+.16*u*u; r=.33-.2*math.sin(u*math.pi/2)+.05*max(0,u-.75)*4
        for a in np.linspace(0,2*math.pi,48,endpoint=False): V.append((x-.10*u*math.sin(a),y+r*.72*math.sin(a),r*math.cos(a)))
    s=objet(V+[(1.32,.18,0)],grille(n,48,True),TERRE,0,1)
    tube([(-.62-.42*math.sin(t),.05+.3*math.cos(t)*1.0,0) for t in np.linspace(-.4,math.pi+.15,50)],.085,TERRE)
    for q in (.52,.66): tube([(q*math.cos(t),.34-(q-.4)*.34,q*math.sin(t)) for t in np.linspace(0,2*math.pi,90)],.017,OR,cyc=True)
    fl=[(0,0),(.07,.02),(.125,.12),(.13,.22),(.1,.36),(.055,.5),(.02,.62),(0,.7)]
    for k,(em,co) in enumerate([] and [(1.5,'#FF7A12'),(3.2,'#FFC04A')]):
        V=[(1.36+(r*math.cos(a)+.05*math.sin(z*5))*(1-.42*k),.27+z*(1-.42*k),r*math.sin(a)*(1-.42*k)+.0+.09*k) for r,z in fl for a in np.linspace(0,2*math.pi,32,endpoint=False)]; objet(V,grille(len(fl),32,True),mat('f%d'%k,[(0,co),(1,co)],emit=(co,em)),0,2)
    l=bpy.data.lights.new('fl','POINT'); l.energy=45; l.color=(1,.62,.25); l.shadow_soft_size=.15; o=bpy.data.objects.new('l',l); o.location=(1.3,.65,.45); col.objects.link(o)
    cadre=3.0; tilt=(24,0); cible=(.22,.12,0)
# Lumière de studio de la famille : grande source chaude en haut à droite, liseré à gauche
def aire(loc,taille,e,c):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=taille; l.color=c; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(cible)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); col.objects.link(o)
aire((3.2,3.6,3.4),2.2,330,(1,.9,.74)); aire((-3.8,1.2,1.6),1.4,150,(1,.8,.5)); aire((-1,-3.5,4.5),4,60,(1,.95,.9)); aire((0,4.5,.6),2,110,(1,.93,.8))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.93,.82,1); w.node_tree.nodes['Background'].inputs[1].default_value=.28
cam=bpy.data.cameras.new('c'); cam.type='PERSP'; cam.lens=85; o=bpy.data.objects.new('c',cam); D=cadre*85/36; ax,ay=math.radians(tilt[0]),math.radians(tilt[1])
o.location=Vector(cible)+Vector((math.sin(ay)*math.cos(ax),math.sin(ax),math.cos(ax)*math.cos(ay)))*D; 
z=(o.location-Vector(cible)).normalized(); x=Vector((0,1,0)).cross(z).normalized(); y=z.cross(x)
from mathutils import Matrix
o.rotation_euler=Matrix((x,y,z)).transposed().to_euler(); col.objects.link(o); sc.camera=o
sc.render.engine='CYCLES'; sc.cycles.samples=N; sc.cycles.use_denoising=True; sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=T; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.35
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=sortie; sc.render.threads_mode='FIXED'; sc.render.threads=2; bpy.ops.render.render(write_still=True)
