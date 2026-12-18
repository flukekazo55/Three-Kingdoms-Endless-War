"""Build editable Blender files and exercise the imported skin and all actions.

Run in a fresh background Blender instance from the repository root.
"""
import math
from pathlib import Path

import bpy
from mathutils import Quaternion

MODELS = Path(__file__).resolve().parents[1] / "Models"
CLIPS = (("Idle", 60, 1), ("Run", 17, 4), ("Attack", 16, 2))


def motion(scene, mesh, frame):
    scene.frame_set(frame)
    evaluated = mesh.evaluated_get(bpy.context.evaluated_depsgraph_get())
    vertices = evaluated.data.vertices
    return [vertices[i].co.copy() for i in range(0, len(vertices), 71)]


def build(hero):
    boss = hero in ('zhang-jiao', 'dong-zhuo')
    unarmed = hero.endswith('-tpose')
    key = ('boss-' if boss else 'char-') + hero
    clips = CLIPS[:2] + (("ThrowLeft", 16, 1), ("ThrowRight", 16, 1)) if boss else CLIPS
    if hero == 'dong-zhuo':
        clips = CLIPS[:2] + (("FrontSlam", 36, 1), ("Aftershock", 36, 1))
    if unarmed:
        clips = ()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 30
    bpy.ops.import_scene.gltf(filepath=str(MODELS / f"{key}.glb"))
    rig, = [o for o in scene.objects if o.type == 'ARMATURE']
    mesh, = [o for o in scene.objects if o.type == 'MESH' and o.find_armature() == rig]
    assert len(mesh.vertex_groups) == len(rig.data.bones) >= 20
    assert any(image.packed_file for image in bpy.data.images)
    assert all(math.isfinite(x) and 0.2 < x < (2.25 if boss else 2) for x in mesh.dimensions)

    # Remove only the importer's temporary bone widgets from this empty scene.
    widgets = {b.custom_shape for b in rig.pose.bones if b.custom_shape}
    for b in rig.pose.bones:
        b.custom_shape = None
        b.bone.color.palette = ('THEME04' if b.name.endswith('_R') else
                                'THEME03' if b.name.endswith('_L') else 'THEME09')
    for widget in widgets:
        bpy.data.objects.remove(widget, do_unlink=True)
    rig.name = hero.title().replace('-', ' ') + ' Rig'
    rig.data.display_type = 'STICK'
    rig.show_in_front = True
    # Keep the source actions editable while providing a single playable timeline.
    ad = rig.animation_data_create()
    actions = {a.name: a for a in bpy.data.actions}
    ad.action = None
    for old in list(ad.nla_tracks):
        ad.nla_tracks.remove(old)
    for b in rig.pose.bones:
        b.matrix_basis.identity()
    track = ad.nla_tracks.new()
    track.name = 'Movement'
    start = 1
    for name, length, repeats in clips:
        action = actions[name]
        action.use_fake_user = True
        strip = track.strips.new(name, start, action)
        strip.extrapolation = 'NOTHING'
        strip.scale = length / (action.frame_range[1] - action.frame_range[0])
        strip.repeat = repeats
        scene.timeline_markers.new(name, frame=start)
        start += length * repeats
    scene.frame_start, scene.frame_end = 1, max(1, start - 1)
    for marker, (_, length, _) in zip(scene.timeline_markers, clips):
        rest = motion(scene, mesh, marker.frame)
        moved = motion(scene, mesh, marker.frame + length // 4)
        delta = max((a - b).length for a, b in zip(rest, moved))
        assert .001 < delta < 2, (hero, marker.name, delta)
        print('SKIN', hero, marker.name, round(delta, 4), 'm')
    # A manual head turn must pull the face along while leaving the feet planted.
    track.mute = True
    scene.frame_set(1)
    rest = motion(scene, mesh, 1)
    head = rig.pose.bones['head']
    head.rotation_mode = 'QUATERNION'
    head.rotation_quaternion = Quaternion((0, 0, 1), .25)
    moved = motion(scene, mesh, 1)
    assert max((a-b).length for a,b in zip(rest,moved) if a.z > .8) > .01
    assert max((a-b).length for a,b in zip(rest,moved) if a.z < .17) < .0001
    head.matrix_basis.identity()
    if unarmed:
        # The empty hands need to pose independently of one another and of the sleeve.
        ad.nla_tracks.remove(track)
        for side, direction in (('R', -1), ('L', 1)):
            fingers = rig.pose.bones['fingers_' + side]
            fingers.rotation_mode = 'QUATERNION'
            fingers.rotation_quaternion = Quaternion((0, 0, 1), .7)
            moved = motion(scene, mesh, 1)
            assert max((a-b).length for a, b in zip(rest, moved) if direction*a.x > .445) > .01
            assert max((a-b).length for a, b in zip(rest, moved) if direction*a.x < .38) < .0001
            fingers.matrix_basis.identity()
    else:
        track.mute = False
    scene.frame_set(1)

    bpy.ops.object.select_all(action='DESELECT')
    rig.select_set(True)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='POSE')
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.overlay.show_cursor = False
            space.overlay.show_floor = False
            space.region_3d.view_perspective = 'ORTHO'
            space.region_3d.view_rotation = Quaternion((1, 0, 0), math.pi / 2)
            space.region_3d.view_location = (0, 0, mesh.dimensions.z * .49)
            space.region_3d.view_distance = 3.5 if boss else 2.2
            space.shading.type = 'MATERIAL'
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(MODELS / f"{key}.blend"), compress=True)
    print('READY', hero, len(rig.data.bones), 'bones', scene.frame_end, 'frames')


if __name__ == '__main__':
    for general in ('guan-yu', 'zhao-yun', 'liu-bei', 'zhang-fei', 'zhuge-liang', 'zhuge-liang-tpose', 'cao-cao', 'cao-cao-tpose', 'sun-jian', 'sun-jian-tpose', 'lu-bu', 'lu-bu-tpose', 'zhang-jiao', 'dong-zhuo'):
        build(general)
