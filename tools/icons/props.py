"""Renders the toy-like chibi 3D village props: `pnpm props [key ...]` (needs Blender on PATH).

Every model is built here from primitives (original work). All props share one camera (front and above,
ELEVATION degrees) and one scale (PX texture px per Blender unit), so they keep the canvas placeholders'
sizes and the layout in decor-plan.ts still fits. The prop's front base edge sits at the world origin,
which lands PROP_FOOT px (1x) above the bottom of the image, horizontally centred: the sprite origin
DecorLayer and TavernView use. Nothing may stand in front of y = 0 or it would be cut off.

Output: packages/game-assets/assets/props/<key>.png (2x game size, transparent).
"""

import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import icons as k  # noqa: E402  shared primitives and materials

PX = 100  # texture px (2x) per Blender unit
FOOT = 12  # PROP_FOOT (6 game px) at 2x
PAD = 6
ELEVATION = 28
OUT = os.path.join(k.ROOT, "packages", "game-assets", "assets", "props")
ONLY = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []

M = {}


def materials():
    mt = k.mat
    M.update(
        slate=mt("blackened-clay", (0.075, 0.087, 0.063), 0, 0.61, coat=0.08),
        slate_blue=mt("weathered-slate", (0.077, 0.104, 0.089), 0, 0.60, coat=0.09),
        slate_high=mt("old-tiles", (0.135, 0.141, 0.104), 0, 0.58, coat=0.075),
        lime=mt("lime-plaster", (0.88, 0.94, 0.74), 0, 0.71, coat=0.0),
        gray_plinth=mt("gray-foundation", (0.33, 0.40, 0.34), 0, 0.73, coat=0.0),
        sandstone=mt("stone-carving", (0.64, 0.70, 0.52), 0, 0.63, coat=0.0),
        ridge_clay=mt("ridge-clay", (0.49, 0.20, 0.060), 0, 0.55, coat=0.1),
        door_wood=mt("door-wood", (0.33, 0.15, 0.052), 0, 0.57, coat=0.08),
        stone=mt("stone", (0.64, 0.58, 0.48), 0.0, 0.6, coat=0.1),
        plaster=mt("plaster", (0.86, 0.78, 0.65), 0.0, 0.55, coat=0.1),
        pillar=mt("pillar", (0.52, 0.079, 0.045), 0.0, 0.51),
        roof_red=mt("roof-red", (0.54, 0.13, 0.061), 0.0, 0.57, coat=0.10),
        tile_red=mt("tile-red", (0.68, 0.20, 0.095), 0.0, 0.56, coat=0.14),
        roof_jade=mt("roof-jade", (0.043, 0.27, 0.22), 0.0, 0.53, coat=0.16),
        tile_jade=mt("tile-jade", (0.068, 0.36, 0.28), 0.0, 0.49, coat=0.18),
        gold=mt("p-gold", (1.0, 0.72, 0.2), 0.5, 0.25),
        wood=mt("p-wood", (0.50, 0.26, 0.10), 0.0, 0.5, coat=0.2),
        dark=mt("p-dark", (0.22, 0.10, 0.05), 0.0, 0.5),
        paper=mt("p-paper", (1.0, 0.92, 0.72), 0.0, 0.6, (1.0, 0.85, 0.5), 0.3, coat=0.0),
        lantern=mt("lantern", (1.0, 0.18, 0.12), 0.0, 0.3, (1.0, 0.3, 0.15), 0.6),
        jade=mt("p-jade", (0.1, 0.65, 0.45), 0.0, 0.3),
        bark=mt("bark", (0.45, 0.25, 0.12), 0.0, 0.6, coat=0.1),
        leaf=mt("p-leaf", (0.25, 0.57, 0.14), 0.0, 0.63, coat=0.04),
        leaf_dk=mt("p-leaf-dk", (0.14, 0.38, 0.12), 0.0, 0.63, coat=0.04),
        pine=mt("pine", (0.1, 0.48, 0.25), 0.0, 0.45, coat=0.2),
        blossom=mt("blossom", (0.77, 0.34, 0.47), 0.0, 0.57, coat=0.04),
        blossom_light=mt("blossom-light", (0.91, 0.47, 0.59), 0.0, 0.57, coat=0.04),
        petal=mt("petal", (1.0, 0.97, 0.97), 0.0, 0.5, (1.0, 0.95, 0.95), 0.2),
        bamboo=mt("bamboo", (0.45, 0.78, 0.3), 0.0, 0.35, coat=0.4),
        straw=straw_mat("straw", (0.95, 0.66, 0.2), (0.7, 0.42, 0.1)),
        straw_dk=straw_mat("straw-dk", (0.82, 0.52, 0.14), (0.58, 0.32, 0.07)),
        straw_lt=mt("straw-lt", (1.0, 0.8, 0.38), 0.0, 0.6, coat=0.0),
        clay=mt("clay", (0.82, 0.42, 0.22), 0.0, 0.4, coat=0.4),
        flag=mt("flag", (0.9, 0.12, 0.08), 0.0, 0.45, coat=0.1),
        # flat tops face the key light square on, so ground stones are darker than they look
        dais=mt("dais", (0.55, 0.82, 0.62), 0.0, 0.45, coat=0.3),
        glowjade=mt("glowjade", (0.12, 0.62, 0.36), 0.0, 0.3, (0.2, 0.9, 0.45), 0.25, coat=0.5),
        petaljade=mt("petaljade", (0.55, 0.92, 0.62), 0.0, 0.35, (0.5, 1.0, 0.6), 0.12),
        emerald=mt("p-emerald", (0.1, 0.9, 0.5), 0.0, 0.1, (0.1, 1.0, 0.5), 0.8),
        paving=mt("paving", (0.62, 0.56, 0.47), 0.0, 0.7, coat=0.0),
        rock=mt("rock", (0.5, 0.5, 0.5), 0.0, 0.6, coat=0.1),
    )


def straw_mat(name, light, dark):
    """Straw: noise stretched along Z so it streaks like vertical fibres, in colour and bump."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    p.inputs["Roughness"].default_value = 0.7
    coord = nt.nodes.new("ShaderNodeTexCoord")
    mapn = nt.nodes.new("ShaderNodeMapping")
    mapn.inputs["Scale"].default_value = (40, 40, 2.5)
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 1.0
    noise.inputs["Detail"].default_value = 4
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*dark, 1)
    ramp.color_ramp.elements[1].color = (*light, 1)
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.35, 0.65
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.6
    nt.links.new(coord.outputs["Object"], mapn.inputs["Vector"])
    nt.links.new(mapn.outputs["Vector"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], p.inputs["Normal"])
    return m


# ---------------------------------------------------------------- helpers (y-aware; front of a prop is y = 0, it extends to +y)


def rod3(r, a, b, m):
    a, b = Vector(a), Vector(b)
    d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=r, depth=d.length, location=(a + b) / 2)
    o = bpy.context.object
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    return k._finish(o, m)


def post(r, x, y, z0, z1, m):
    return k.rod(r, (x, z0), (x, z1), m, y=y)


def block(sx, sy, sz, x, y, z, m, bevel=0.05):
    """Box by size, its bottom-front-centre-ish given as centre x, y and bottom z."""
    return k.box((sx, sy, sz), (x, y, z + sz / 2), m, bevel)


def roof(cy, z0, w, d, h, m, curl=0.24, ridge=None, cx=0.0):
    """Hip roof with a long ridge and upturned corners. w, d: half sizes at the eaves."""
    r = w * 0.62
    v = [
        (-w, cy - d, z0 + curl), (0, cy - d, z0), (w, cy - d, z0 + curl),  # front eave
        (w, cy, z0), (w, cy + d, z0 + curl), (0, cy + d, z0), (-w, cy + d, z0 + curl), (-w, cy, z0),
        (-r, cy, z0 + h), (r, cy, z0 + h),  # ridge
    ]
    faces = [(0, 1, 2, 9, 8), (2, 3, 4, 9), (4, 5, 6, 8, 9), (6, 7, 0, 8)]
    me = bpy.data.meshes.new("roof")
    me.from_pydata(v, [], faces)
    o = bpy.data.objects.new("roof", me)
    o.location.x = cx
    bpy.context.collection.objects.link(o)
    s = o.modifiers.new("solid", "SOLIDIFY")
    s.thickness, s.offset = 0.16, -1
    b = o.modifiers.new("bevel", "BEVEL")
    b.width, b.segments = 0.06, 4
    k._finish(o, m, smooth=False)
    # Overlapping courses catch the light across both planes of the roof.
    n = max(5, round(w * 10))
    light_tile = M["tile_red"] if m == M["roof_red"] else M["tile_jade"]
    for side in (-1, 1):
        for i in range(n):
            t = (i + 0.5) / n * 2 - 1
            eave = Vector((cx + t * w * 0.96, cy + side * (d + 0.025), z0 + curl * abs(t) + 0.045))
            peak = Vector((cx + t * r * 0.97, cy, z0 + h + 0.025))
            for row in range(5):
                lower = eave.lerp(peak, row / 5)
                upper = eave.lerp(peak, (row + 1) / 5)
                tint = light_tile if (i + row * 2) % 5 != 0 else m
                rod3(0.035 + (4 - row) * 0.004, lower, upper, tint)
            k.ball(0.046, eave, m, (1, 0.60, 0.87))
    rm = ridge or M["gold"]
    k.rod(0.09, (cx - r - 0.05, z0 + h + 0.03), (cx + r + 0.05, z0 + h + 0.03), rm, y=cy)
    for sx in (1, -1):
        k.ball(0.11, (cx + (r + 0.12) * sx, cy, z0 + h + 0.06), rm)
    return o


def lantern(x, y, z):
    k.ball(0.15, (x, y, z), M["lantern"], (1, 1, 1.2))
    for dz in (0.17, -0.17):
        k.cyl(0.07, z + dz - 0.03, z + dz + 0.03, M["gold"], x=x).location.y = y
    k.rod(0.012, (x, z + 0.2), (x, z + 0.35), M["dark"], y=y)


def window(x, y, z, w=0.62, h=0.5):
    block(w + 0.08, 0.08, h + 0.08, x, y, z - 0.04, M["pillar"], 0.02)
    block(w, 0.06, h, x, y - 0.02, z, M["paper"], 0.01)
    for i in (-1, 1):
        block(0.03, 0.04, h, x + i * w / 6, y - 0.05, z, M["dark"], 0.005)
    block(w, 0.04, 0.03, x, y - 0.05, z + h / 2 - 0.015, M["dark"], 0.005)


# ---------------------------------------------------------------- props


def gate():
    """Three-bay village archway: tall centre bay, lower side bays, each under its own tiled roof."""
    for x, top in ((-1.0, 3.0), (1.0, 3.0), (-2.05, 2.2), (2.05, 2.2)):
        block(0.42, 0.42, 0.3, x, 0.3, 0, M["stone"], 0.06)
        post(0.14, x, 0.3, 0.28, top, M["pillar"])
        k.ring(0.15, 0.36, M["gold"], 0.035, x=x, y=0.3)
    block(2.3, 0.24, 0.2, 0, 0.3, 2.3, M["pillar"], 0.04)
    block(2.5, 0.26, 0.22, 0, 0.3, 2.78, M["pillar"], 0.04)
    block(1.2, 0.12, 0.42, 0, 0.17, 2.36, M["gold"], 0.04)  # plaque
    block(1.02, 0.06, 0.3, 0, 0.12, 2.42, M["pillar"], 0.02)
    for x in (-0.25, 0.0, 0.25):
        block(0.1, 0.04, 0.2, x, 0.08, 2.47, M["gold"], 0.01)
    roof(0.3, 3.02, 1.55, 0.55, 0.5, M["roof_red"])
    for sx in (1, -1):
        block(1.25, 0.22, 0.18, 1.52 * sx, 0.3, 1.85, M["pillar"], 0.04)
        roof(0.3, 2.22, 0.75, 0.45, 0.32, M["roof_red"], cx=1.55 * sx)
        lantern(1.52 * sx, 0.15, 1.5)


def courtyard_roof(cx, cy, z, w, d, height, cold=False):
    """Curved clay tile courses under a raised ridge and carved white gable caps."""
    tile = M["slate_blue"] if cold else M["slate"]
    course = M["slate_high"]
    columns, rows = max(13, int(w * 15)), 9

    def surface(x, t, side):
        wing = 0.43 * abs(x / w) ** 5
        return Vector((cx + x, cy + side * d * (1 - t), z + height * t ** 1.42 + wing))

    grid = []
    faces = []
    for side in (-1, 1):
        base = len(grid)
        for i in range(columns + 1):
            x = w * (2 * i / columns - 1)
            for j in range(rows + 1):
                grid.append(surface(x, j / rows, side))
        for i in range(columns):
            for j in range(rows):
                a = base + i * (rows + 1) + j
                face = (a, a + 1, a + rows + 2, a + rows + 1)
                faces.append(face[::-1] if side < 0 else face)
    mesh = bpy.data.meshes.new("Curved roof")
    mesh.from_pydata(grid, [], faces)
    obj = bpy.data.objects.new("Curved roof", mesh)
    bpy.context.collection.objects.link(obj)
    k._finish(obj, tile)
    slab = obj.modifiers.new("Roof thickness", "SOLIDIFY")
    slab.thickness = 0.12

    # Shallow barrel tiles are staggered in tone and overlap along the slope.
    for side in (-1, 1):
        for i in range(columns):
            x = w * (2 * (i + 0.5) / columns - 1)
            for j in range(rows):
                low = surface(x, j / rows, side) + Vector((0, 0, 0.037))
                high = surface(x, min(1, (j + 1.12) / rows), side) + Vector((0, 0, 0.041))
                rod3(0.055 - 0.0018 * j, low, high, course if (i * 3 + j) % 7 < 2 else tile)
            cap = surface(x, 0, side)
            k.ball(0.058, (cap.x, cap.y, cap.z + 0.035), tile, (0.85, 1.15, 0.72))

        for x in (-w, w):
            for j in range(rows):
                rod3(0.075, surface(x, j / rows, side), surface(x, (j + 1) / rows, side), M["lime"])
        for i in range(columns):
            left = surface(w * (2 * i / columns - 1), 0, side) - Vector((0, 0, 0.063))
            right = surface(w * (2 * (i + 1) / columns - 1), 0, side) - Vector((0, 0, 0.063))
            rod3(0.053, left, right, M["lime"])

    for i in range(columns):
        start = surface(w * (2 * i / columns - 1), 1, 1) + Vector((0, 0, 0.10))
        end = surface(w * (2 * (i + 1) / columns - 1), 1, 1) + Vector((0, 0, 0.10))
        rod3(0.092, start, end, M["ridge_clay"])
    for side in (-1, 1):
        tip = surface(side * w, 1, 1) + Vector((0, 0, 0.1))
        rod3(0.077, tip, tip + Vector((side * 0.19, 0, 0.25)), M["ridge_clay"])
        k.ball(0.092, tip + Vector((side * 0.19, 0, 0.25)), M["ridge_clay"], (1, 1, 1.27))


def timber_door(x, y, z, w, h):
    block(w + 0.18, 0.14, h + 0.16, x, y, z, M["dark"], 0.024)
    for i in range(8):
        px = x + w * ((i + 0.5) / 8 - 0.5)
        block(w / 8 - 0.012, 0.052, h, px, y - 0.081, z + 0.032, M["wood"] if i % 3 else M["door_wood"], 0.008)
    for side in (-1, 1):
        k.ring(0.041, z + h * 0.53, M["gold"], 0.012, x=x + side * w * 0.16, y=y - 0.12, rot=(math.pi / 2, 0, 0))


def foundation(w, depth, height, y):
    block(w, depth, 0.23, 0, y, 0, M["gray_plinth"], 0.035)
    block(w - 0.17, depth - 0.12, height, 0, y + 0.024, 0.23, M["lime"], 0.05)
    block(w - 0.08, 0.13, 0.14, 0, y - depth / 2 + 0.05, 0.18, M["sandstone"], 0.02)
    for side in (-1, 1):
        x = side * (w / 2 - 0.20)
        block(0.28, depth - 0.04, height + 0.10, x, y, 0.22, M["lime"], 0.046)
        for i in range(3):
            block(0.19, 0.046, 0.062, x, y - depth / 2 + 0.011, height - 0.012 + i * 0.057,
                  M["sandstone"], 0.014)


def courtyard_house(cold=False):
    def build():
        foundation(3.43, 2.14, 1.31, 1.21)
        timber_door(0.04, 0.19, 0.25, 1.02, 1.08)
        for x in (-1.10, 1.10):
            window(x, 0.19, 0.69, 0.55, 0.43)
        block(1.44, 0.24, 0.15, 0.04, 0.17, 0.02, M["sandstone"], 0.025)
        block(2.81, 0.13, 0.12, 0, 0.13, 1.43, M["dark"], 0.018)
        courtyard_roof(0, 1.24, 1.60, 1.98, 1.20, 0.84, cold)
        for x in ((-1.30, 1.30) if cold else (-1.24, 0.79)):
            lantern(x, 0.17, 1.28)

    return build


def inn():
    foundation(4.62, 2.46, 1.48, 1.52)
    timber_door(0, 0.315, 0.27, 1.23, 1.37)
    for x in (-1.57, 1.57):
        window(x, 0.30, 0.72, 0.65, 0.50)
    block(1.94, 0.44, 0.115, 0, 0.29, 0, M["gray_plinth"], 0.03)
    block(1.65, 0.31, 0.115, 0, 0.32, 0.11, M["sandstone"], 0.028)
    for x in (-0.83, 0.83):
        block(0.17, 0.24, 1.68, x, 0.34, 0.22, M["door_wood"], 0.025)
        lantern(x * 1.62, 0.265, 1.36)
    block(1.85, 0.15, 0.38, 0, 0.22, 1.62, M["dark"], 0.042)
    bpy.ops.object.text_add(location=(0, 0.133, 1.794), rotation=(math.pi / 2, 0, 0))
    sign = bpy.context.object
    sign.data.body, sign.data.size, sign.data.extrude = "TAOYUAN INN", 0.20, 0.008
    sign.data.align_x, sign.data.align_y = "CENTER", "CENTER"
    sign.data.materials.append(M["gold"])
    block(3.72, 0.18, 0.14, 0, 0.268, 2.00, M["door_wood"], 0.025)
    courtyard_roof(0, 1.52, 2.12, 2.68, 1.41, 1.32, True)
    # A small rear roof gives the inn its own roofline away from the gate approach.
    block(1.94, 1.38, 0.41, 0.80, 2.25, 2.53, M["lime"], 0.04)
    courtyard_roof(0.80, 2.25, 3.00, 1.15, 0.72, 0.43)


def stone_guardian():
    stone = M["sandstone"]
    block(1.26, 1.10, 0.24, 0, 0.61, 0, M["gray_plinth"], 0.062)
    block(1.08, 0.94, 0.16, 0, 0.60, 0.20, stone, 0.045)
    k.ball(0.52, (0.055, 0.66, 0.75), stone, (0.75, 0.87, 1.01))
    k.ball(0.46, (0.035, 0.48, 1.26), stone, (1, 0.78, 0.84))
    k.ball(0.265, (0.07, 0.185, 1.066), stone, (1.32, 0.62, 0.74))
    for side in (-1, 1):
        k.ball(0.197, (side * 0.22, 0.37, 0.49), stone, (0.94, 1.28, 1))
        k.ball(0.151, (side * 0.30, 0.47, 1.48), stone, (1.03, 0.9, 1.13))
        k.ball(0.081, (0.03 + side * 0.17, 0.168, 1.27), M["gray_plinth"], (1, 0.65, 0.54))
        k.ball(0.107, (0.03 + side * 0.18, 0.171, 1.337), stone, (1.21, 0.69, 0.61))
    for i in range(9):
        angle = i * math.tau / 9
        x = math.sin(angle) * 0.365
        z = 1.22 + math.cos(angle) * 0.34
        k.ball(0.131, (x, 0.438, z), stone)
        k.ring(0.072, z, M["gray_plinth"], 0.013, x=x, y=0.322, rot=(math.pi / 2, 0, 0))
    k.ball(0.066, (0.074, 0.014, 1.128), M["gray_plinth"], (1.37, 0.63, 0.63))
    k.ball(0.12, (-0.17, 0.25, 0.45), M["jade"])


def banner():
    block(0.32, 0.32, 0.14, -0.35, 0.2, 0, M["stone"], 0.04)
    post(0.05, -0.35, 0.2, 0.1, 2.95, M["wood"])
    k.cone(0.08, 0.25, (-0.35, 0.2, 3.05), M["gold"])
    k.rod(0.035, (-0.35, 2.75), (0.42, 2.75), M["wood"], y=0.2)
    k.ball(0.05, (0.44, 0.2, 2.75), M["gold"])
    block(0.66, 0.04, 1.45, 0.05, 0.22, 1.25, M["gold"], 0.01)
    block(0.58, 0.06, 1.38, 0.05, 0.2, 1.3, M["flag"], 0.02)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.18, depth=0.04, location=(0.05, 0.15, 2.1), rotation=(math.radians(90), 0, 0))
    k._finish(bpy.context.object, M["gold"])
    for x in (-0.15, 0.05, 0.25):
        k.ball(0.05, (x, 0.2, 1.2), M["gold"], (1, 1, 1.6))


def tree(canopy, accent=None):
    def build():
        bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=0.2, radius2=0.11, depth=1.3, location=(0, 0.45, 0.65))
        k._finish(bpy.context.object, M["bark"])
        k.rod(0.06, (0, 1.0), (0.45, 1.45), M["bark"], y=0.45)
        k.rod(0.06, (0, 1.1), (-0.4, 1.5), M["bark"], y=0.45)
        blobs = [(0, 2.0, 0.62), (-0.55, 1.7, 0.45), (0.55, 1.72, 0.47), (-0.3, 2.35, 0.42), (0.32, 2.38, 0.4), (0, 1.55, 0.42), (0, 2.55, 0.33)]
        for i, (x, z, r) in enumerate(blobs):
            light = M["blossom_light"] if canopy == M["blossom"] else M["leaf_dk"]
            k.ball(r, (x, 0.5 + abs(x) * 0.2, z), light if i % 3 == 1 else canopy, (1, 1.08, 0.92))
        if accent:
            rng = __import__("random").Random(7)
            for _ in range(26):
                x, z, r = rng.choice(blobs)
                a, b = rng.uniform(0, math.tau), rng.uniform(-0.3, 1.2)
                k.ball(0.07, (x + math.cos(a) * r * 0.9, 0.5 - abs(math.sin(a)) * r * 0.7, z + math.sin(b) * r * 0.6), accent)

    return build


def pine():
    post(0.13, 0, 0.4, 0, 0.7, M["bark"])
    for i, (z, r, h) in enumerate(((0.55, 0.95, 1.1), (1.25, 0.75, 0.95), (1.85, 0.52, 0.85))):
        bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=r, radius2=0.04, depth=h, location=(0, 0.4, z + h / 2))
        o = k._finish(bpy.context.object, M["pine"] if i % 2 == 0 else M["leaf_dk"])
        b = o.modifiers.new("bevel", "BEVEL")
        b.width, b.segments = 0.12, 4
    k.ball(0.08, (0, 0.4, 2.75), M["pine"])


def bamboo():
    for x, y, top in ((-0.25, 0.3, 2.7), (0.1, 0.45, 2.95), (0.35, 0.25, 2.4)):
        post(0.075, x, y, 0, top, M["bamboo"])
        z = 0.45
        while z < top:
            k.ring(0.078, z, M["leaf_dk"], 0.022, x=x, y=y)
            z += 0.5
        for i in range(4):
            a = math.radians(-60 + i * 40)
            pts = [(0.09 * math.sin(math.pi * j / 8), 0.5 * j / 8) for j in range(9)]
            k.shape([*pts, *[(-px, pz) for px, pz in reversed(pts[1:-1])]], 0.02, M["leaf"], loc=(x, y - 0.05, top - 0.25 - (i % 2) * 0.3), rot_y=a)


def hay():
    """Stacked haystack: overlapping thatch tiers, loose strands, a rope band and a pole through the top."""
    import random

    rng = random.Random(3)
    cy = 0.62
    tiers = ((0.62, 0.52, 0.0, 0.4), (0.55, 0.38, 0.32, 0.36), (0.42, 0.16, 0.6, 0.36))
    for i, (r1, r2, z, h) in enumerate(tiers):
        bpy.ops.mesh.primitive_cone_add(vertices=28, radius1=r1, radius2=r2, depth=h, location=(0, cy, z + h / 2))
        o = k._finish(bpy.context.object, M["straw"] if i % 2 == 0 else M["straw_dk"])
        b = o.modifiers.new("bevel", "BEVEL")
        b.width, b.segments = 0.14, 5
        for _ in range(14):  # loose strands poking out of the tier's lower edge
            a = rng.uniform(math.pi * 1.05, math.pi * 1.95)  # front half only: the back is hidden anyway
            r = r1 - 0.02
            base = Vector((math.cos(a) * r, cy + math.sin(a) * r, z + rng.uniform(0.02, 0.1)))
            out = Vector((math.cos(a), math.sin(a), rng.uniform(-1.0, -0.4))).normalized() * rng.uniform(0.12, 0.2)  # drooping
            if base.y + out.y < 0.03:  # keep in front of y = 0
                out.y = 0.03 - base.y
            rod3(0.012, base, base + out, M["straw_lt"])
    k.ball(0.16, (0, cy, 0.95), M["straw"])  # rounded cap
    k.ring(0.57, 0.2, M["wood"], 0.03, y=cy)  # rope band round the bottom tier
    k.rod(0.04, (0.0, 1.0), (0.05, 1.4), M["wood"], y=cy)
    for _ in range(9):  # a few straws scattered on the ground in front
        x, y = rng.uniform(-0.55, 0.55), rng.uniform(0.04, 0.16)
        a = rng.uniform(0, math.pi)
        rod3(0.012, (x, y, 0.015), (x + math.cos(a) * 0.16, y + abs(math.sin(a)) * 0.05, 0.015), M["straw_lt"])


def jar():
    k.ball(0.28, (0, 0.32, 0.3), M["clay"], (1, 1, 1.05))
    post(0.14, 0, 0.32, 0.5, 0.66, M["clay"])
    k.ball(0.17, (0, 0.32, 0.67), M["flag"], (1.15, 1.15, 0.45))  # cloth over the mouth
    k.ring(0.15, 0.6, M["gold"], 0.025, y=0.32)
    block(0.2, 0.04, 0.2, 0, 0.05, 0.25, M["paper"], 0.01)


def fence():
    for x in (-0.85, 0.0, 0.85):
        post(0.075, x, 0.15, 0, 0.82, M["wood"])
        k.ball(0.085, (x, 0.15, 0.84), M["wood"])
    for z in (0.32, 0.62):
        k.rod(0.05, (-0.9, z), (0.9, z), M["wood"], y=0.17)


def lantern_post():
    block(0.43, 0.42, 0.18, 0, 0.28, 0, M["stone"], 0.07)
    post(0.089, 0, 0.29, 0.14, 1.70, M["dark"])
    k.rod(0.052, (0, 1.48), (0.43, 1.48), M["wood"], y=0.29)
    k.rod(0.047, (0.03, 1.28), (0.35, 1.48), M["wood"], y=0.29)
    lantern(0.35, 0.27, 1.05)
    roof(0.35, 1.68, 0.38, 0.33, 0.28, M["roof_jade"], curl=0.17)
    k.ball(0.07, (0, 0.35, 2.03), M["gold"])


def market_cart():
    for x in (-0.65, 0.65):
        k.ring(0.39, 0.40, M["dark"], 0.056, x=x, y=0.46, rot=(math.pi / 2, 0, 0))
        for i in range(8):
            a = i * math.tau / 8
            k.rod(0.026, (x, 0.40), (x + math.cos(a) * 0.38, 0.40 + math.sin(a) * 0.38), M["wood"], y=0.46)
        k.ball(0.075, (x, 0.39, 0.40), M["gold"])
    block(1.54, 0.72, 0.15, 0, 0.89, 0.42, M["dark"], 0.035)
    block(1.53, 0.75, 0.16, 0, 0.89, 0.57, M["wood"], 0.035)
    for x in (-0.62, 0.62):
        post(0.042, x, 0.59, 0.72, 1.55, M["wood"])
        post(0.042, x, 1.16, 0.72, 1.69, M["wood"])
    for i in range(8):
        x = -0.65 + i * 0.184
        # Each stripe caps the awning and folds over its front edge.
        material = M["roof_red"] if i % 2 else M["plaster"]
        panel = block(0.188, 0.75, 0.038, x, 0.87, 1.58, material, 0.013)
        panel.rotation_euler.x = 0.21
        block(0.189, 0.055, 0.14, x, 0.499, 1.42, material, 0.019)
    for x, z in ((-0.44, 0.78), (-0.18, 0.77), (0.36, 0.82)):
        k.ball(0.126, (x, 0.69, z), M["clay"], (1, 0.91, 1.18))
        k.ball(0.077, (x, 0.69, z + 0.13), M["flag"], (1.14, 1, 0.47))
    block(0.29, 0.27, 0.22, 0.14, 0.82, 0.73, M["straw_dk"], 0.032)


def village_well():
    cy = 0.66
    block(1.50, 1.28, 0.12, 0, cy, 0, M["stone"], 0.08)
    post(0.48, 0, cy, 0.11, 0.40, M["dark"])
    for row in range(3):
        for i in range(11):
            angle = i * math.tau / 11 + row * 0.24
            stone = block(0.32, 0.24, 0.137, math.sin(angle) * 0.48, cy + math.cos(angle) * 0.48,
                          0.12 + row * 0.142, M["stone"] if i % 3 else M["paving"], 0.03)
            stone.rotation_euler.z = -angle
    k.ring(0.49, 0.57, M["paving"], 0.078, y=cy)
    for x in (-0.61, 0.61):
        post(0.067, x, cy, 0.11, 1.42, M["wood"])
    rod3(0.050, (-0.62, cy, 1.05), (0.67, cy, 1.05), M["dark"])
    post(0.018, 0.11, cy, 0.42, 1.05, M["paper"])
    roof(cy, 1.41, 0.79, 0.52, 0.34, M["roof_jade"], curl=0.15)


# ---------------------------------------------------------------- decals (flat ground clutter, centred on the origin)


def flower_head(x, y, petal):
    k.rod(0.012, (x, 0), (x, 0.12), M["leaf_dk"], y=y)
    for i in range(5):
        a = i * math.tau / 5
        k.ball(0.05, (x + math.cos(a) * 0.055, y + math.sin(a) * 0.055, 0.14), petal, (1, 1, 0.45))
    k.ball(0.035, (x, y, 0.16), M["straw"])


def tuft(x, y, h=0.16):
    for i in (-1, 0, 1):
        k.cone(0.025, h, (x + i * 0.03, y, h / 2), M["leaf"], rot=(0, i * 0.35, 0))


def flowers():
    for x, y, petal in ((-0.22, 0.04, M["petal"]), (0.16, -0.05, M["blossom"]), (0.0, 0.16, M["petal"]), (0.3, 0.12, M["straw"])):
        flower_head(x, y, petal)
    for x, y in ((-0.34, -0.06), (0.05, -0.12), (-0.08, 0.22), (0.36, -0.08)):
        tuft(x, y)


def stones():
    for x, y, r in ((-0.26, 0.05, 0.27), (0.22, 0.13, 0.21), (0.07, -0.14, 0.15)):
        bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=2, location=(x, y, r * 0.35))
        o = bpy.context.object
        o.scale = (1.25, 1.0, 0.65)
        k._finish(o, M["rock"])
    tuft(0.46, -0.02, 0.12)
    tuft(-0.56, -0.05, 0.12)


def path():
    for x, y, sx, sy in ((-0.78, 0.02, 1.1, 0.8), (0.0, -0.04, 0.95, 0.9), (0.76, 0.03, 1.15, 0.75)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.3, depth=0.07, location=(x, y, 0.035))
        o = bpy.context.object
        o.scale = (sx, sy, 1)
        b = o.modifiers.new("bevel", "BEVEL")
        b.width, b.segments = 0.03, 3
        k._finish(o, M["paving"])


# ---------------------------------------------------------------- the inn's healing circle (seen from straight above)

PAD_PX = 256  # texture size; TavernView scales it so PAD_EDGE (60 px at 1x) is the heal radius
PAD_R = 1.2  # that edge in Blender units at PX


def heal_pad():
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=PAD_R, depth=0.1, location=(0, 0, 0.05))
    o = bpy.context.object
    b = o.modifiers.new("bevel", "BEVEL")
    b.width, b.segments = 0.04, 4
    k._finish(o, M["dais"])
    k.ring(PAD_R - 0.04, 0.1, M["gold"], 0.045)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.98, depth=0.04, location=(0, 0, 0.11))
    k._finish(bpy.context.object, M["glowjade"])
    k.ring(0.98, 0.12, M["gold"], 0.025)
    for i in range(8):  # lotus around a gold centre
        a = i * math.tau / 8
        pts = [(0.2 * math.sin(math.pi * j / 8), 0.62 * j / 8) for j in range(9)]
        petal = k.shape([*pts, *[(-x, z) for x, z in reversed(pts[1:-1])]], 0.03, M["petaljade"], loc=(0, 0, 0.14), bevel=0.01)
        petal.rotation_euler = (math.radians(90), 0, a)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.14, depth=0.05, location=(0, 0, 0.16))
    k._finish(bpy.context.object, M["gold"])
    k.gem(0.07, (0, 0, 0.2), M["emerald"])


def heal_runes():
    k.ring(0.8, 0.2, M["gold"], 0.04)
    for i in range(8):
        a = i * math.tau / 8
        x, y = math.cos(a) * 0.8, math.sin(a) * 0.8
        if i % 2 == 0:
            pts = [(0.09 * math.sin(math.pi * j / 8), 0.32 * j / 8) for j in range(9)]
            leaf = k.shape([*pts, *[(-px, pz) for px, pz in reversed(pts[1:-1])]], 0.03, M["leaf"], bevel=0.01)
            leaf.location = (x - math.cos(a) * 0.16, y - math.sin(a) * 0.16, 0.24)
            leaf.rotation_euler = (math.radians(90), 0, a - math.pi / 2)
        else:
            k.gem(0.085, (x, y, 0.24), M["gold"])


PADS = {"decal-heal": heal_pad, "decal-heal-runes": heal_runes}


def render_pad(key, build):
    k.reset()
    build()
    cd = bpy.data.cameras.new("cam")
    cd.type, cd.ortho_scale = "ORTHO", PAD_PX / PX
    cam = bpy.data.objects.new("cam", cd)
    bpy.context.collection.objects.link(cam)
    cam.location, cam.rotation_euler = (0, 0, 20), (0, 0, 0)
    bpy.context.scene.camera = cam
    r = bpy.context.scene.render
    r.resolution_x = r.resolution_y = PAD_PX
    k.light("key", (-5, 5, 9), 600, (1.0, 0.93, 0.8), 6)
    k.light("fill", (5, -4, 6), 90, (0.85, 0.95, 1.0), 6)
    r.filepath = os.path.join(OUT, f"{key}.png")
    bpy.ops.render.render(write_still=True)
    print("rendered", key, PAD_PX, PAD_PX)


PROPS = {
    "decal-flowers": flowers,
    "decal-stones": stones,
    "decal-path": path,
    "prop-house": courtyard_house(),
    "prop-house-jade": courtyard_house(True),
    "prop-stone-guardian": stone_guardian,
    "prop-gate": gate,
    "prop-inn": inn,
    "prop-banner": banner,
    "prop-tree-peach": lambda: tree(M["blossom"], M["petal"])(),
    "prop-tree-round": lambda: tree(M["leaf"], M["leaf_dk"])(),
    "prop-pine": pine,
    "prop-bamboo": bamboo,
    "prop-hay": hay,
    "prop-jar": jar,
    "prop-fence": fence,
    "prop-lantern-post": lantern_post,
    "prop-market-cart": market_cart,
    "prop-well": village_well,
}

# ---------------------------------------------------------------- render


def shadow_blob(w, d, cy):
    m = bpy.data.materials.get("blob")
    if not m:
        m = bpy.data.materials.new("blob")
        m.use_nodes = True
        if hasattr(m, "surface_render_method"):
            m.surface_render_method = "BLENDED"
        nt = m.node_tree
        nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        coord = nt.nodes.new("ShaderNodeTexCoord")
        grad = nt.nodes.new("ShaderNodeTexGradient")
        grad.gradient_type = "SPHERICAL"
        ramp = nt.nodes.new("ShaderNodeMath")
        ramp.operation, ramp.inputs[1].default_value = "MULTIPLY", 0.45
        dark = nt.nodes.new("ShaderNodeEmission")
        dark.inputs["Color"].default_value = (0.05, 0.12, 0.02, 1)
        trans = nt.nodes.new("ShaderNodeBsdfTransparent")
        mix = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(coord.outputs["Object"], grad.inputs["Vector"])
        nt.links.new(grad.outputs["Fac"], ramp.inputs[0])
        nt.links.new(ramp.outputs[0], mix.inputs["Fac"])
        nt.links.new(trans.outputs[0], mix.inputs[1])
        nt.links.new(dark.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs["Surface"])
    bpy.ops.mesh.primitive_circle_add(vertices=48, radius=1.0, fill_type="NGON", location=(0, cy, 0.003))
    o = bpy.context.object
    o.scale = (w, d, 1)
    o.data.materials.append(m)
    return o


def frame(objs, decal=False):
    """Camera and image size so the origin lands FOOT px above the bottom, centred; returns (W, H).
    A decal is drawn centred on its sprite origin (0.5, 0.5), so it is framed around its own bounds instead."""
    e = math.radians(ELEVATION)
    up = Vector((0, math.sin(e), math.cos(e)))
    fwd = Vector((0, math.cos(e), -math.sin(e)))
    dg = bpy.context.evaluated_depsgraph_get()
    xmax, vmax, vmin = 0.0, 0.0, 0.0
    for o in objs:
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        for vert in me.vertices:
            p = ev.matrix_world @ vert.co
            xmax = max(xmax, abs(p.x))
            vmax = max(vmax, p.dot(up))
            vmin = min(vmin, p.dot(up))
        ev.to_mesh_clear()
    W = 2 * math.ceil(xmax * PX + PAD)
    if decal:
        H = 2 * math.ceil(((vmax - vmin) * PX + 2 * PAD) / 2)
        vc = (vmax + vmin) / 2
    else:
        if vmin * PX < -FOOT:
            print(f"WARNING: geometry {-vmin * PX:.0f}px below the foot line gets cut off")
        H = 2 * math.ceil((vmax * PX + PAD + FOOT) / 2)
        vc = (H / 2 - FOOT) / PX
    cd = bpy.data.cameras.new("cam")
    cd.type, cd.ortho_scale = "ORTHO", max(W, H) / PX
    cam = bpy.data.objects.new("cam", cd)
    bpy.context.collection.objects.link(cam)
    cam.location = up * vc - fwd * 30
    cam.rotation_euler = (math.radians(90 - ELEVATION), 0, 0)
    bpy.context.scene.camera = cam
    s = bpy.context.scene.render
    s.resolution_x, s.resolution_y = W, H
    return W, H


# Shrinks a model about the origin, to stay near its placeholder's footprint in decor-plan.ts.
SCALE = {"prop-hay": 0.75}
YAW = {"prop-house": -21, "prop-house-jade": 19, "prop-stone-guardian": -17}


def angle_prop(degrees):
    """Turn an entire prop, then place the front edge back on the foot origin."""
    parts = list(bpy.context.scene.objects)
    root = bpy.data.objects.new("Prop orientation", None)
    bpy.context.collection.objects.link(root)
    for obj in parts:
        if obj.parent is None:
            obj.parent = root
    root.rotation_euler.z = math.radians(degrees)
    bpy.context.view_layer.update()
    front = min((obj.matrix_world @ Vector(corner)).y for obj in parts for corner in obj.bound_box)
    root.location.y = -front


def render(key, build):
    k.reset()
    build()
    if key in YAW:
        angle_prop(YAW[key])
    sc = SCALE.get(key, 1.0)
    for o in bpy.data.objects:
        if o.parent is None:
            o.location *= sc
            o.scale *= sc
    objs = [o for o in bpy.data.objects if o.type in ("MESH", "CURVE", "FONT")]
    decal = key.startswith("decal-")
    W, H = frame(objs, decal)
    if not decal:  # soft blob under the base, kept behind y = 0 so it never drops below the foot line
        shadow_blob(W / PX * 0.42, 0.75, 0.9)
    k.light("key", (-5, -8, 9), 1100, (1.0, 0.94, 0.82), 6)
    k.light("fill", (6, -6, 2), 160, (0.8, 0.9, 1.0), 6)
    k.light("rim", (3, 8, 6), 450, (1.0, 0.92, 0.75), 4)
    bpy.context.scene.render.filepath = os.path.join(OUT, f"{key}.png")
    bpy.ops.render.render(write_still=True)
    print("rendered", key, W, H)


def main():
    os.makedirs(OUT, exist_ok=True)
    k.setup_render()
    sc = bpy.context.scene
    sc.render.image_settings.compression = 100
    try:
        sc.view_settings.look = "Medium High Contrast"  # punchier toy colours
    except TypeError:
        print("look not available, keeping default")
    bg = sc.world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.62, 0.72, 0.9, 1)  # sky-blue ambient
    bg.inputs["Strength"].default_value = 0.55
    materials()
    for key, build in PROPS.items():
        if not ONLY or key in ONLY:
            render(key, build)
    for key, build in PADS.items():
        if not ONLY or key in ONLY:
            render_pad(key, build)


if __name__ == "__main__":
    main()
