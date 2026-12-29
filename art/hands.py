import bpy
from mathutils import Vector, Matrix


def hand(s, sleeve, skin):
    # sleeve uses (z, unsigned x, frontward y, width, depth).
    sleeve('Palm', [
        (.711,.311,.144,.021,.036),
        (.725,.315,.144,.027,.043),
        (.746,.315,.143,.029,.045),
        (.768,.312,.138,.030,.040),
        (.788,.307,.127,.032,.032),
        (.804,.306,.122,.031,.030),
    ], skin)

    def detail_material(hexcode):
        mat = bpy.data.materials.get(hexcode)
        if mat:
            return mat
        mat = bpy.data.materials.new(hexcode)
        mat.use_nodes = True
        rgb = tuple(((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(hexcode))
        mat.diffuse_color = (*rgb, 1)
        mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value = (*rgb, 1)
        mat.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value = .68
        return mat

    def oval_detail(name, pos, scale, color, angle=0):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, location=pos)
        ob = bpy.context.object
        ob.name = name
        ob.scale = scale
        ob.rotation_euler.y = angle
        ob.data.materials.append(detail_material(color))
        for p in ob.data.polygons:
            p.use_smooth = True

    def crease(points):
        curve = bpy.data.curves.new('Knuckle crease', 'CURVE')
        curve.dimensions = '3D'
        curve.resolution_u = 6
        curve.bevel_depth = .00055
        curve.bevel_resolution = 2
        sp = curve.splines.new('BEZIER')
        sp.bezier_points.add(len(points)-1)
        for p, co in zip(sp.bezier_points, points):
            p.co = co
            p.handle_left_type = p.handle_right_type = 'AUTO'
        ob = bpy.data.objects.new('Knuckle crease', curve)
        bpy.context.collection.objects.link(ob)
        ob.data.materials.append(detail_material('cd855d'))

    def sweep(name, controls, radii, color):
        # Catmull-Rom interpolation keeps each finger continuous through its joints.
        pts = [Vector((s*x, -y, z)) for x,y,z in controls]
        centers, widths = [], []
        for j in range(len(pts)-1):
            a,b,c,d = pts[max(0,j-1)],pts[j],pts[j+1],pts[min(len(pts)-1,j+2)]
            for k in range(5):
                t = k/5
                centers.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t))
                widths.append(radii[j]*(1-t)+radii[j+1]*t)
        centers.append(pts[-1])
        widths.append(radii[-1])
        verts, faces = [], []
        n = 12
        for j, center in enumerate(centers):
            tangent = (centers[min(j+1,len(centers)-1)]-centers[max(0,j-1)]).normalized()
            across = Vector((0,1,0))
            across = (across-tangent*across.dot(tangent)).normalized()
            other = tangent.cross(across).normalized()
            from math import sin, cos, pi
            for k in range(n):
                theta = 2*pi*k/n
                verts.append(center + widths[j]*(across*cos(theta)*.92+other*sin(theta)))
                if j:
                    u=(j-1)*n+k
                    v=(j-1)*n+(k+1)%n
                    faces.append((u,v,v+n,u+n))
        faces.extend([tuple(reversed(range(n))),tuple(range((len(centers)-1)*n,len(centers)*n))])
        data=bpy.data.meshes.new(name)
        data.from_pydata(verts,[],faces)
        data.update()
        ob=bpy.data.objects.new(name,data)
        bpy.context.collection.objects.link(ob)
        data.materials.append(detail_material(color))
        for poly in data.polygons:
            poly.use_smooth=True

    def nail(name, pos, normal, width, length):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, location=pos)
        ob=bpy.context.object
        ob.name=name
        ob.scale=(width,length,.0016)
        ob.rotation_mode='QUATERNION'
        n=Vector(normal).normalized()
        up=Vector((0,0,1))
        v=(up-n*up.dot(n)).normalized()
        u=v.cross(n).normalized()
        ob.rotation_quaternion=Matrix((u,v,n)).transposed().to_quaternion()
        ob.data.materials.append(detail_material('edb08b'))
        for p in ob.data.polygons:
            p.use_smooth=True

    # Fingers curl back toward the palm, with staggered knuckles and tips.
    for i, (y, dz, r) in enumerate(((.172,.003,.010),(.151,-.004,.0105),
                                      (.130,0,.0095),(.111,.010,.0085))):
        sweep('Curled finger', [
            (.317,y,.738+dz),(.323,y,.716+dz),
            (.326,y,.698+dz),(.319,y,.684+dz),
            (.304,y,.682+dz),(.291,y,.694+dz),
            (.290,y,.702+dz)
        ], [r*.9,r*1.05,r,r*.94,r*.88,r*.78,r*.28], skin)
        nail('Fingernail', (s*.286,-y,.696+dz), (-s,0,.35), r*.60,.007)
        crease([(s*.331,-y-r*.52,.705+dz),
                (s*.333,-y,.704+dz),
                (s*.331,-y+r*.52,.705+dz)])
    sweep('Thumb', [
        (.307,.152,.773),(.303,.170,.754),
        (.294,.185,.735),(.282,.187,.717),
        (.281,.180,.705),(.283,.172,.703)
    ], [.015,.019,.016,.013,.011,.004], skin)
    nail('Thumbnail', (s*.272,-.183,.709), (-s,-.28,.25), .0075,.009)
