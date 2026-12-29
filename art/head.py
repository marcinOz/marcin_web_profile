"""Stylized portrait head for the inked character. Call head() after scene setup.

Coordinates are Blender Z-up, with the face looking towards negative Y.
All dimensions are in metres. Objects use a small set of shared materials.
"""
import bpy
import math
import random
from mathutils import Vector


def head():
    def mat(name, color, roughness=0.85):
        material = bpy.data.materials.get(name) or bpy.data.materials.new(name)
        linear = tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in color)
        material.diffuse_color = (*linear, 1)
        material.use_nodes = True
        shader = material.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value = (*linear, 1)
        shader.inputs['Roughness'].default_value = roughness
        return material

    skin = mat('Portrait skin', (0.847, 0.397, 0.191))
    skin_light = mat('Portrait warm light', (237/255, 169/255, 121/255))
    skin_shadow = mat('Portrait warm shade', (0.61, 0.26, 0.13))
    hair = mat('Portrait deep brown hair', (0.15, 0.115, 0.105))
    hair_mid = mat('Portrait hair strands', (0.25, 0.195, 0.18))
    hair_light = mat('Portrait hair glints', (0.39, 0.32, 0.29))
    beard = mat('Portrait beard', (0.18, 0.129, 0.105))
    beard_light = mat('Portrait beard strands', (0.48, 0.43, 0.39))
    silver = mat('Portrait beard silver', (0.68, 0.66, 0.62))
    silver_dark = mat('Portrait beard grey', (0.48, 0.47, 0.44))
    white = mat('Portrait eye white', (0.96, 0.94, 0.88))
    iris = mat('Portrait iris', (0.22, 0.16, 0.10))
    dark = mat('Portrait pupil and outline', (0.035, 0.028, 0.027))
    bud = mat('Portrait earbuds', (0.95, 0.96, 0.91), 0.35)
    lip = mat('Portrait lips', (0.49, 0.23, 0.17))

    def ellipsoid(name, loc, scale, material, segments=24, rings=12):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=loc)
        obj = bpy.context.object
        obj.name = name
        obj.scale = scale
        obj.data.materials.append(material)
        for poly in obj.data.polygons:
            poly.use_smooth = True
        return obj

    def stroke(name, points, radius, material):
        curve = bpy.data.curves.new(name, 'CURVE')
        curve.dimensions = '3D'
        curve.resolution_u = 10
        curve.bevel_depth = radius
        curve.bevel_resolution = 2
        curve.resolution_u = 8
        spline = curve.splines.new('BEZIER')
        spline.bezier_points.add(len(points) - 1)
        for p, co in zip(spline.bezier_points, points):
            p.co = co
            p.handle_left_type = 'AUTO'
            p.handle_right_type = 'AUTO'
        obj = bpy.data.objects.new(name, curve)
        bpy.context.collection.objects.link(obj)
        obj.data.materials.append(material)
        return obj

    def patch(name, vertices, faces, material):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(vertices, [], faces)
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.data.materials.append(material)
        for face in mesh.polygons:
            face.use_smooth = True
        return obj

    # The hair mass sits behind the face and wraps down at the temples.
    ellipsoid('Hair silhouette', (0, 0.002, 1.755), (0.101, 0.079, 0.105), hair, 32, 16)
    ellipsoid('Face', (0, -0.014, 1.687), (0.087, 0.074, 0.142), skin_light, 32, 20)
    # Subtle jaw and cheek warmth make the simple volume read as a face.
    for side in (-1, 1):
        ellipsoid('Ear', (side * 0.091, -0.006, 1.692), (0.018, 0.020, 0.033), skin_light)
        ellipsoid('Ear inner', (side * 0.098, -0.023, 1.692), (0.008, 0.004, 0.020), skin_shadow, 16, 8)
        ellipsoid('Earbud', (side * 0.101, -0.029, 1.696), (0.0065, 0.005, 0.012), bud, 16, 8)
        ellipsoid('Earbud stem', (side * 0.102, -0.029, 1.683), (0.0035, 0.004, 0.012), bud, 12, 8)
        # Dark tapered temple and sideburn.
        ellipsoid('Sideburn', (side * 0.081, -0.038, 1.715), (0.013, 0.022, 0.050), hair, 20, 12)

    # Swept hairline and individual broad locks, like the illustrated reference.
    patch('Swept fringe', [(-.087,-.049,1.758),(-.084,-.057,1.805),(-.064,-.064,1.834),(-.035,-.068,1.844),(-.005,-.070,1.833),(.030,-.070,1.838),(.064,-.057,1.818),(.083,-.045,1.785),(.080,-.048,1.750),(.070,-.060,1.788),(.050,-.073,1.802),(.022,-.079,1.803),(-.010,-.082,1.800),(-.039,-.080,1.806),(-.065,-.070,1.793)], [tuple(range(15))], hair)
    for points in [
        [(-.080,-.052,1.804),(-.062,-.068,1.832),(-.030,-.076,1.842),(.004,-.071,1.832)],
        [(-.074,-.063,1.800),(-.053,-.077,1.822),(-.024,-.083,1.827),(.008,-.081,1.819)],
        [(-.059,-.074,1.796),(-.036,-.084,1.812),(-.008,-.087,1.813),(.024,-.082,1.816)],
        [( .011,-.078,1.833),(.038,-.073,1.838),(.067,-.062,1.821),(.079,-.050,1.800)],
    ]:
        stroke('Swept lock', points, .0022, hair_mid)
    stroke('Hair highlight', [(-.073,-.055,1.816),(-.048,-.071,1.838),(-.019,-.075,1.841)], .0013, hair_light)

    # Eyes sit on the front of the face; the darker line is an upper eyelid.
    for side in (-1, 1):
        x = side * .038
        ellipsoid('Eye', (x, -.082, 1.716), (.019, .011, .0085), white, 20, 12)
        ellipsoid('Iris', (x, -.089, 1.716), (.0067, .003, .007), iris, 16, 8)
        ellipsoid('Pupil', (x, -.092, 1.716), (.0038, .0018, .005), dark, 12, 8)
        ellipsoid('Eye glint', (x-.002, -.094, 1.719), (.0018, .001, .0018), white, 10, 6)
        stroke('Upper eyelid', [(x-.019,-.085,1.716),(x,-.090,1.723),(x+.019,-.085,1.716)], .0018, dark)
        stroke('Brow', [(x-.021,-.081,1.734),(x-.007,-.087,1.740),(x+.010,-.086,1.739),(x+.022,-.080,1.733)], .0028, hair)
    # Subtle under-eye and bridge contours soften the expression.
    for side in (-1, 1):
        x = side * .038
        stroke('Under eye', [(x-.014,-.081,1.704),(x,-.085,1.701),(x+.013,-.081,1.704)], .0009, skin_shadow)
    stroke('Nose contour', [(-.013,-.083,1.723),(-.010,-.096,1.706),(-.011,-.102,1.687),(-.007,-.105,1.680)], .0013, skin_shadow)
    ellipsoid('Nose bridge', (0, -.087, 1.697), (.009, .012, .025), skin_light, 20, 12)
    ellipsoid('Nose tip', (0, -.100, 1.681), (.013, .010, .008), skin_light, 20, 12)
    for side in (-1,1):
        ellipsoid('Nostril', (side*.009, -.105, 1.678), (.004, .002, .0025), skin_shadow, 12, 8)

    # Follow the jaw with a curved beard, including a lifted sideburn line.
    vertices, faces = [], []
    for row,(height,w,d,drop) in enumerate([
        (1.548,.014,.026,0),(1.562,.046,.054,0),
        (1.59,.069,.069,0),(1.623,.082,.078,0),
        (1.641,.086,.079,.011),(1.65,.088,.08,.037)]):
        for j in range(33):
            a = (j/32-.5)*3.58
            vertices.append((w*math.sin(a),-.014-d*math.cos(a),height+drop*math.sin(a)**6))
            if row and j:
                k=len(vertices)-1
                faces.append((k-34,k-33,k,k-1))
    patch('Beard silhouette',vertices,faces,beard)
    # A small skin opening around the lips, framed by the moustache.
    ellipsoid('Mouth opening', (0,-.095,1.640), (.027,.003,.010), skin_light, 20, 10)
    stroke('Upper lip', [(-.018,-.100,1.642),(0,-.102,1.640),(.018,-.100,1.642)], .0018, lip)
    stroke('Lower lip', [(-.013,-.100,1.637),(0,-.102,1.635),(.013,-.100,1.637)], .0015, skin_shadow)
    for side in (-1,1):
        stroke('Moustache', [(0,-.099,1.654),(side*.012,-.100,1.655),(side*.026,-.096,1.650),(side*.033,-.092,1.646)], .0048, beard)
        # Restrained strokes indicate the reference's textured short beard.
        for x,z in [(.016,1.620),(.029,1.615),(.043,1.618),(.053,1.628),(.064,1.642),(.010,1.596),(.026,1.591),(.040,1.597)]:
            yy = -.015 - (.078 if z>1.61 else .071)*math.sqrt(1-(x/(.082 if z>1.61 else .071))**2)
            stroke('Beard strand', [(side*x,yy,z+.005),(side*(x-.002),yy-.001,z-.004)], .0011, beard_light)
    # Fine, irregular salt-and-pepper hairs follow the jaw and chin. The
    # longer silver marks are concentrated at the bottom, as in the portrait.
    rng = random.Random(27)
    beard_groups = {silver: [], silver_dark: [], beard_light: []}
    for i in range(110):
        z = rng.uniform(1.570, 1.653)
        width = .030 + .048 * min(1.0, max(0.0, (z - 1.570) / .055))
        x = rng.uniform(-width, width)
        if z > 1.627 and abs(x) < .032:
            continue
        y = -(.078 + .015 * min(1.0, (z - 1.56) / .09)) + abs(x) * .23 - .004
        length = rng.uniform(.004, .011)
        drift = rng.uniform(-.003, .003)
        material = silver if z < 1.611 and i % 3 == 0 else (silver_dark if i % 2 == 0 else beard_light)
        beard_groups[material].append(((x, y, z + length * .5), (x + drift, y - .001, z - length * .5)))
    for material, segments in beard_groups.items():
        curve = bpy.data.curves.new('Salt and pepper beard', 'CURVE')
        curve.dimensions = '3D'
        curve.bevel_depth = .0008
        curve.bevel_resolution = 1
        for segment in segments:
            spline = curve.splines.new('POLY')
            spline.points.add(1)
            for point, co in zip(spline.points, segment):
                point.co = (*co, 1)
        obj = bpy.data.objects.new('Salt and pepper beard', curve)
        bpy.context.collection.objects.link(obj)
        obj.data.materials.append(material)
    return [obj for obj in bpy.context.collection.objects if obj.name.startswith(('Portrait', 'Hair', 'Face', 'Ear', 'Sideburn', 'Swept', 'Eye', 'Iris', 'Pupil', 'Upper', 'Brow', 'Nose', 'Nostril', 'Beard', 'Mouth', 'Lower', 'Moustache'))]
