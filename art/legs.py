import bpy
import math
from mathutils import Vector


def legs():
    def material(name, color, roughness=0.75):
        mat = bpy.data.materials.new(name)
        mat.diffuse_color = (*color, 1)
        mat.use_nodes = True
        shader = mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value = (*color, 1)
        shader.inputs['Roughness'].default_value = roughness
        return mat

    denim = material('Indigo denim', (0.025, 0.042, 0.075))
    seam = material('Denim stitching', (0.065, 0.087, 0.12))
    shoe = material('Charcoal sneaker upper', (0.035, 0.037, 0.043))
    sole = material('Warm rubber sole', (0.62, 0.60, 0.55))
    lace = material('Laces', (0.19, 0.19, 0.18))

    def rings(name, rows, mat, axis='z', n=24):
        verts = []
        for center, a, b in rows:
            x, y, z = center
            for i in range(n):
                t = 2 * math.pi * i / n
                if axis == 'z':
                    verts.append((x + a * math.cos(t), y + b * math.sin(t), z))
                else:
                    verts.append((x + a * math.cos(t), y, z + b * math.sin(t)))
        faces = [tuple(reversed(range(n)))]
        for j in range(len(rows) - 1):
            for i in range(n):
                k = j * n + i
                nxt = j * n + (i + 1) % n
                faces.append((k, nxt, nxt + n, k + n))
        faces.append(tuple((len(rows)-1)*n+i for i in range(n)))
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(verts, [], faces)
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.data.materials.append(mat)
        for p in mesh.polygons:
            p.use_smooth = True
        return obj

    def cord(name, points, radius, mat):
        curve = bpy.data.curves.new(name, 'CURVE')
        curve.dimensions = '3D'
        curve.resolution_u = 8
        curve.bevel_depth = radius
        curve.bevel_resolution = 2
        spline = curve.splines.new('BEZIER')
        spline.bezier_points.add(len(points)-1)
        for p, co in zip(spline.bezier_points, points):
            p.co = co
            p.handle_left_type = 'AUTO'
            p.handle_right_type = 'AUTO'
        obj = bpy.data.objects.new(name, curve)
        bpy.context.collection.objects.link(obj)
        obj.data.materials.append(mat)

    rings('Denim waistband', [
        ((0, 0, .785), .145, .092),
        ((0, 0, .825), .181, .113),
        ((0, 0, .885), .177, .108),
        ((0, 0, .902), .17, .103),
    ], denim)
    for side in (-1, 1):
        x = side * .103
        shift = -.018 if side == -1 else .018
        rows = [
            ((x + side*.008, shift, .115), .046, .049),
            ((x + side*.008, shift, .15), .050, .052),
            ((x + side*.006, shift+.006, .28), .056, .064),
            ((x, shift-.008, .43), .060, .067),
            ((x, shift-.012, .49), .063, .070),
            ((x-side*.006, shift, .64), .079, .090),
            ((x-side*.011, 0, .76), .090, .105),
            ((x-side*.018, 0, .84), .091, .105),
        ]
        rings('Tapered jeans', rows, denim)
        cord('Outer leg seam', [(c[0]+side*a*.985, c[1]-.006, c[2]) for c,a,b in rows], .0014, seam)
        rings('Hem stitching', [
            ((x+side*.008, shift, .126), .0475, .0505),
            ((x+side*.008, shift, .132), .0485, .0515),
        ], seam)
        cord('Pocket opening', [
            (side*.105, -.091, .888),
            (side*.133, -.089, .858),
            (side*.165, -.057, .833)
        ], .0018, seam)
        # Horizontal cross sections make a gently rounded sneaker silhouette.
        sx = x+side*.008
        sy = shift
        rings('Rubber outsole', [
            ((sx, sy-.051, 0.000), .052, .123),
            ((sx, sy-.051, .019), .059, .131),
            ((sx, sy-.051, .035), .060, .132),
            ((sx, sy-.051, .043), .057, .128)
        ], sole)
        rings('Sneaker upper', [
            ((sx, sy-.051, .040), .056, .125),
            ((sx, sy-.049, .052), .056, .122),
            ((sx, sy-.036, .074), .053, .106),
            ((sx, sy-.014, .096), .048, .080),
            ((sx, sy+.005, .125), .045, .052),
            ((sx, sy+.005, .131), .042, .047),
        ], shoe)
        for j in range(4):
            yy = sy-.092+j*.017
            zz = .083+j*.010
            cord('Sneaker lace', [(sx-.027, yy, zz-.004),
                                 (sx, yy-.006, zz+.003),
                                 (sx+.027, yy, zz-.004)], .0022, lace)
