"""Export one vertex-coloured mesh per landmark from the original Taoyuan kit."""
from pathlib import Path

import bpy

MODELS = Path(__file__).resolve().parents[2] / 'packages/game-assets/assets/models'


# Linear RGB. Keep the baked daylight sprite kit independent of the evening scene.
DUSK = {
    "Roof": (.035, .085, .16, 1), "Roof Lt": (.105, .215, .29, 1),
    "Roof Red": (.16, .052, .068, 1), "Roof Red Lt": (.31, .112, .08, 1),
    "Wood": (.154, .044, .036, 1), "Wood Lt": (.42, .11, .043, 1),
    "Plaster": (.56, .42, .31, 1), "Brass": (.99, .52, .14, 1),
    "Warm window paper": (1, .45, .06, 1), "Lantern": (1, .052, .012, 1),
    "Fabric": (.73, .06, .024, 1),
    "Pine": (.025, .165, .145, 1), "Pine Lt": (.06, .32, .222, 1),
    "Petal": (.88, .198, .30, 1), "Petal Lt": (1, .48, .49, 1),
}


def export_landmark(collection):
    # Evaluate parent rotations in the source file. The camera-facing edge stays at the origin.
    bpy.context.scene.collection.children.link(collection)
    bpy.context.view_layer.update()
    vertices, faces, colors, smooth = [], [], [], []
    lights = []
    for obj in collection.objects:
        if obj.type not in ('MESH', 'FONT'):
            continue
        mesh = obj.to_mesh()
        offset = len(vertices)
        vertices.extend(obj.matrix_world @ v.co for v in mesh.vertices)
        mat = obj.data.materials[0]
        color = mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value
        material = mat.name.split("-")[0]
        if material in ("Lantern", "Warm window paper"):
            # The game places glows on the actual, rotated model, including when mirrored.
            x, y, z = obj.matrix_world.translation
            lights.extend((x, z, -y, int(material == "Lantern")))
        color = DUSK.get(material, color)
        colors.extend([tuple(color)] * len(mesh.vertices))
        for p in mesh.polygons:
            faces.append(tuple(i + offset for i in p.vertices))
            smooth.append(p.use_smooth and len(mesh.polygons) > 6)
        obj.to_mesh_clear()
    bpy.context.scene.collection.children.unlink(collection)
    name = collection.name.split(' • ')[-1]
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.polygons.foreach_set('use_smooth', smooth)
    tint = data.color_attributes.new(name='Color', type='BYTE_COLOR', domain='POINT')
    for index, color in enumerate(colors):
        tint.data[index].color = color
    model = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(model)
    if lights:
        model["lights"] = lights
    # Repeated roof tiles, branches and lanterns occupy just a few pixels in battle.
    reduce = model.modifiers.new('Street detail', 'DECIMATE')
    reduce.ratio = .30 if name != 'rocks' else .7
    model.select_set(True)


bpy.ops.wm.open_mainfile(filepath=str(MODELS / 'taoyuan-valley.blend'))
bpy.ops.object.select_all(action='DESELECT')
for kit in list(bpy.data.collections):
    if kit.name.startswith('Kit • '):
        export_landmark(kit)

bpy.ops.export_scene.gltf(
    filepath=str(MODELS / 'taoyuan-city.glb'), use_selection=True,
    export_apply=True, export_materials='NONE', export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True,
    export_animations=False, export_extras=True,
)
