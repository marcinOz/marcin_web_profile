"""Run with bpy 4.5 and Python 3.11. All dimensions in metres."""
import bpy, sys
from pathlib import Path
from math import sin, cos, pi
root = Path(__file__).resolve().parent
sys.path.insert(0,str(root))
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={}
def material(hexcode):
    if hexcode in mats: return mats[hexcode]
    m=bpy.data.materials.new(hexcode)
    m.use_nodes=True
    c=tuple(((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(hexcode))+(1,)
    m.diffuse_color=c
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=c
    bs.inputs['Roughness'].default_value=.79
    mats[hexcode]=m
    return m

def mesh(name,verts,faces,col):
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    obj=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(obj)
    data.materials.append(material(col))
    for p in data.polygons: p.use_smooth=len(p.vertices)==4
    return obj

def loft(name,profile,col,n=32,ink=False):
    vs=[]; fs=[]
    for j,(z,x,y,w,d) in enumerate(profile):
        for i in range(n):
            a=2*pi*(i/n-.5)-.24
            vs.append((x+w*sin(a), y-d*cos(a),z))
            if j:
                k=(j-1)*n+i
                l=(j-1)*n+(i+1)%n
                fs.append((k,l,l+n,k+n))
    fs.extend([tuple(reversed(range(n))),tuple(range(len(vs)-n,len(vs)))])
    ob=mesh(name,vs,fs,col)
    if ink:
        data=ob.data
        uv=data.uv_layers.new()
        for p in data.polygons[:-2]:
            for i,k in enumerate(p.loop_indices):
                u=(p.index%n+int(i in (1,2)))/n
                z=vs[data.loops[k].vertex_index][2]
                uv.data[k].uv=(u,(z-.834)/.19)
        m=data.materials[0].copy()
        data.materials[0]=m
        t=m.node_tree.nodes.new('ShaderNodeTexImage')
        t.image=bpy.data.images.load(str(root/'ink.png'))
        t.image.pack()
        t.extension='EXTEND'
        t.location=(-600,250)
        m.node_tree.links.new(t.outputs['Color'],m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
    return ob

def oval(name,x,y,z,w,d,h,col):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10, location=(x,y,z))
    ob=bpy.context.object
    ob.name=name
    ob.scale=(w,d,h)
    ob.data.materials.append(material(col))
    for p in ob.data.polygons:p.use_smooth=True
    return ob

skin='eda979'; shirt='25252a'; dark='121319'; seam='38383d'
loft('Neck',[(1.36,0,0,.115,.096),(1.48,0,0,.084,.085),(1.53,0,0,.065,.067),(1.62,0,0,.067,.067)],skin)
# The hem rises at the hips. The button placket follows the chest profile.
cotton='303034'
shade='1c1c20'
body=[(z,0,0,w,d) for z,w,d in [
    (.803,.197,.134),(.809,.198,.136),(.85,.198,.135),(.88,.193,.131),
    (.901,.197,.135),(.915,.192,.13),(.965,.185,.126),(.997,.189,.13),
    (1.016,.181,.126),(1.084,.176,.124),(1.18,.185,.13),(1.23,.20,.138),
    (1.305,.213,.143),(1.375,.211,.135),(1.415,.208,.119),(1.435,.193,.11),
    (1.471,.116,.094),(1.49,.082,.08)]]
cloth=loft('Tailored cotton',body,cotton,64)
for v in cloth.data.vertices:
    v.co.z+=.057*(v.co.x/.2)**2*max(0,(.915-v.co.z)/.112)
cloth.data.materials.append(material(dark))
for face in cloth.data.polygons[:64]:
    face.material_index=1

def fabric(rows,z):
    for low,high in zip(rows,rows[1:]):
        if z<=high[0]:
            f=(z-low[0])/(high[0]-low[0])
            return tuple(a+f*(b-a) for a,b in zip(low[1:],high[1:]))
    return rows[-1][1:]

stand=[(z,d) for z,_,_,_,d in body if z<=1.305]+[(1.34,.139)]
loft('Button stand',[(z,0,-d,.018,.004) for z,d in stand],dark)
loft('Placket',[(z,0,-d-.002,.014,.003) for z,d in stand],cotton)
for z in [.887,.977,1.067,1.157,1.247,1.318]:
    d=fabric(body,z)[3]
    oval('Button rim',0,-d-.006,z,.008,.003,.008,dark)
    oval('Button',0,-d-.009,z,.0054,.001,.0054,'48474a')
    for x in [-.002,.002]: oval('Thread',x,-d-.01,z,.001,.001,.001,dark)

for s in [-1,1]:
    def panel(name,points,col):
        pts=[(x*s,-y,z) for x,y,z in points]
        mesh(name,pts,[(0,i,i+1) if s==1 else (0,i+1,i) for i in range(1,len(pts)-1)],col)
    panel('Collar shadow',[(0,.143,1.312),(.084,.138,1.413),(.14,.1,1.386),(.077,.095,1.511),(0,.105,1.49)],dark)
    panel('Open neck',[(0,.147,1.343),(.037,.15,1.421),(.065,.125,1.481),(.06,.109,1.514),(0,.115,1.513)],skin)
    panel('Lapel',[(.004,.148,1.33),(.074,.141,1.417),(.071,.125,1.464),(.04,.143,1.418)],'242428')
    panel('Collar edge',[(.052,.147,1.427),(.132,.12,1.398),(.092,.096,1.496),(.061,.053,1.536)],dark)
    panel('Collar',[(.055,.15,1.435),(.123,.125,1.409),(.087,.101,1.498),(.061,.057,1.531)],seam)

    def sleeve(name,rows,col):
        loft(name,[(z,x*s,-y,w,d) for z,x,y,w,d in rows],col)
    armcloth=[
        (1.037,.265,.05,.058,.068),(1.084,.26,.039,.061,.071),
        (1.099,.262,.035,.067,.078),(1.112,.26,.03,.063,.071),
        (1.122,.259,.027,.059,.068),(1.155,.258,.015,.066,.077),
        (1.196,.25,.008,.064,.076),(1.26,.238,0,.068,.084),
        (1.31,.229,0,.076,.092),(1.365,.218,0,.076,.095),
        (1.402,.205,0,.069,.084),(1.427,.191,0,.06,.073),
        (1.445,.164,0,.049,.059),(1.452,.151,0,.02,.031)]
    cuff=[(1.024,.266,.055,.062,.071),(1.028,.266,.055,.065,.074),
          (1.035,.266,.054,.064,.073),(1.071,.262,.042,.067,.078),
          (1.079,.262,.04,.067,.078),(1.086,.261,.039,.065,.075)]
    sleeve('Sleeve',armcloth,cotton)
    sleeve('Rolled cuff',cuff,'2b2b30')
    sleeve('Cuff piping',[(1.024,.266,.055,.063,.072),(1.03,.266,.055,.066,.075)],dark)
    sleeve('Cuff seam',[(1.078,.262,.04,.068,.079),(1.086,.261,.039,.066,.076)],dark)

    # Draw tapered, curved shadow shapes directly along the cloth.
    def crease(rows,start,bend,end,width,col=shade):
        points=[]; faces=[]
        dx,dz=end[0]-start[0],end[1]-start[1]
        scale=width/(dx*dx+dz*dz)**.5
        for i in range(17):
            t=i/16
            u,z=[a*(1-t)**2+2*b*t*(1-t)+c*t*t for a,b,c in zip(start,bend,end)]
            for side in (-1,1):
                k=side*scale*(.01+sin(pi*t)**.8)
                h=z+k*dx
                x,y,w,d=fabric(rows,h)
                offset=u-k*dz
                points.append((s*(x+offset),-y-d*(1-(offset/w)**2)**.5-.0014,h))
            if i:
                j=2*i
                face=(j-2,j,j+1,j-1)
                faces.append(face if s==1 else face[::-1])
        mesh('Fold shadow',points,faces,col)

    crease(body,(.171,1.234),(.169,1.183),(.156,1.09),.009)
    crease(body,(.167,1.17),(.14,1.198),(.113,1.236),.008)
    crease(body,(.177,1.047),(.156,1.003),(.099,.994+.008*s),.007)
    crease(body,(.169,.883),(.118,.87),(.028,.899+.012*s),.006)
    crease(body,(.019,.884),(.057,.843),(.109,.834),.005)
    crease(armcloth,(-.047,1.193),(-.035,1.305),(.003,1.41),.008)
    crease(armcloth,(-.049,1.145),(-.01,1.244),(.032,1.304),.011)
    crease(armcloth,(-.045,1.141),(.007,1.219),(.052,1.22),.008)
    crease(armcloth,(-.044,1.119),(-.034,1.144),(.024,1.152),.006)
    crease(armcloth,(-.047,1.099),(.028,1.127),(.049,1.105),.005,dark)
    crease(cuff,(-.052,1.046),(-.018,1.069),(.039,1.056),.005,dark)
    def center(z):return s*(.265+(1.04-z)*.174),-.05-(1.04-z)*.306
    loft('InkArm' if s<0 else 'LeftArm',[(z,*center(z),w,d) for z,w,d in [
        (.782,.032,.031),(.815,.033,.031),(.848,.034,.033),(.89,.038,.036),(.946,.047,.044),(.98,.05,.047),(1.008,.051,.048),(1.045,.049,.048),(1.08,.044,.043)]],skin,64,s<0)
    if s<0:
        loft('Watch strap',[(z,*center(z),w,d) for z,w,d in [(.798,.035,.034),(.8,.037,.036),(.824,.038,.037),(.826,.036,.035)]],dark,48)
        for y,w,h,c in [(-.154,.024,.024,seam),(-.157,.022,.022,dark),(-.159,.019,.019,'18232c')]:
            oval('Watch',-.309,y,.812,w,.004,h,c)
        for i in range(12):
            a=i*pi/6
            oval('Dial',-.309+.016*sin(a),-.162,.812+.016*cos(a),.0008,.001,.0008,'e8dfce')
        for dx,dz,a in [(.005,.004,-.89),(-.004,.003,.89)]:
            oval('Watch hand',-.309+dx,-.164,.812+dz,.001,.001,.007,'ff7145').rotation_euler.y=-a
    from hands import hand
    hand(s, sleeve, skin)

from head import head
from legs import legs
before=set(bpy.data.objects)
head()
for part in set(bpy.data.objects)-before:
    part.location.z -= .028
legs()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'marcin.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root.parent/'public/marcin.glb'),export_format='GLB',export_apply=True,export_animations=False)
