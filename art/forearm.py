"""Close-up double in the illustration's pixel coordinates, +Z up in Blender."""
import bpy
from math import sin,cos,pi
from pathlib import Path
root=Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
# scanline, outer edge, inner edge. Both ends extend under the accessories.
profile=[(1048,592,704),(1060,588,705),(1080,583,704),(1110,578,701),
         (1140,575,695),(1170,573,687),(1200,572,677),(1230,571,665),
         (1260,570,653),(1290,569,643),(1320,568,635),(1330,568,633)]
verts=[]; faces=[]; n=192
for j,(y,l,r) in enumerate(profile):
    for i in range(n):
        a=2*pi*(i/n-.5)
        verts.append(((l+r)/2+(r-l)/2*sin(a),-(r-l)/2*cos(a),-y))
        if j:
            k=(j-1)*n+i
            m=(j-1)*n+(i+1)%n
            faces.append((k,k+n,m+n,m))
mesh=bpy.data.meshes.new('Forearm')
mesh.from_pydata(verts,[],faces)
centres=mesh.attributes.new("_centre","FLOAT","POINT")
for i,v in enumerate(centres.data): v.value=sum(profile[i//n][1:])/2
obj=bpy.data.objects.new('Forearm',mesh)
bpy.context.collection.objects.link(obj)
uv=mesh.uv_layers.new()
for p in mesh.polygons:
    p.use_smooth=True
    for i,k in enumerate(p.loop_indices):
        u=(p.index%n+int(i>=2))/n
        uv.data[k].uv=(u,1-(-verts[mesh.loops[k].vertex_index][2]-1048)/282)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'forearm.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root.parent/'public/forearm.glb'),export_format='GLB',export_animations=False,export_attributes=True)
