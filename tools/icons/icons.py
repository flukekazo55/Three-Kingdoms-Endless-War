"""Renders the chibi 3D UI icons for weapons, passives and the heal pick: `pnpm icons [id ...]` (needs Blender on PATH).

Every model is built here from primitives, so the icons are original work. Each model is built
upright (+Z), spun a little on its own axis to show depth, then tilted (weapons point up-right).
Evolved weapons alter the base geometry and have their own metal and lighting palette.

Output: packages/game-assets/assets/icons/icon-<id>.png (transparent, ICON px square).
"""

import math
import os
import sys

import bpy
from mathutils import Euler, Vector

ICON = 160  # px: a 48 px slot on a 3x screen
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "packages", "game-assets", "assets", "icons")
ONLY = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []

# ---------------------------------------------------------------- materials

_mats = {}


def mat(name, color, metal=0.0, rough=0.4, emit=None, strength=0.0, coat=0.6):
    key = (name, emit, strength)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(f"{name}-{len(_mats)}")
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    p.inputs["Coat Weight"].default_value = coat  # clear-coat gloss: the "toy" look
    if emit:
        p.inputs["Emission Color"].default_value = (*emit, 1)
        p.inputs["Emission Strength"].default_value = strength
    _mats[key] = m
    return m


GOLD = (1.0, 0.68, 0.18)
SILVER = (0.62, 0.70, 0.84)


def palette(glow):
    """Materials for one icon; an evolved icon makes its metal glow in `glow`."""
    e = glow if glow else None
    return {
        "ascended": glow is not None,
        "bronze": mat("bronze", (0.48, 0.20, 0.042), 0.57, 0.34),
        "ivory": mat("ivory", (0.76, 0.81, 0.90), 0.04, 0.36),
        "gold": mat("gold", GOLD, 0.55, 0.25, e, 0.6 if e else 0),
        "silver": mat("silver", SILVER, 0.5, 0.15, e, 1.2 if e else 0),
        "red": mat("red", (0.75, 0.06, 0.06), 0.0, 0.35),
        "jade": mat("jade", (0.05, 0.62, 0.40), 0.0, 0.3),
        "green": mat("green", (0.08, 0.42, 0.18), 0.0, 0.4),
        "blue": mat("blue", (0.08, 0.20, 0.65), 0.0, 0.4),
        "purple": mat("purple", (0.38, 0.10, 0.55), 0.0, 0.4),
        "dark": mat("dark", (0.10, 0.05, 0.05), 0.0, 0.45),
        "wood": mat("wood", (0.42, 0.20, 0.07), 0.0, 0.55, coat=0.3),
        "white": mat("white", (0.97, 0.95, 0.90), 0.0, 0.5, (1.0, 0.97, 0.92), 0.25, coat=0.2),
        "lilac": mat("lilac", (0.70, 0.60, 0.95), 0.0, 0.5, coat=0.2),
        "ruby": mat("ruby", (0.95, 0.08, 0.15), 0.0, 0.1, (1.0, 0.1, 0.2), 0.8),
        "emerald": mat("emerald", (0.1, 0.9, 0.5), 0.0, 0.1, (0.1, 1.0, 0.5), 0.8),
        "sapphire": mat("sapphire", (0.1, 0.4, 1.0), 0.0, 0.1, (0.2, 0.5, 1.0), 0.8),
        "string": mat("string", (0.95, 0.92, 0.8), 0.0, 0.6, coat=0.0),
        "skin": mat("skin", (0.96, 0.86, 0.66), 0.0, 0.5, coat=0.2),
        "tan": mat("tan", (0.93, 0.74, 0.48), 0.0, 0.45),
        "leaf": mat("leaf", (0.22, 0.72, 0.22), 0.0, 0.4),
        "pink": mat("pink", (1.0, 0.55, 0.62), 0.0, 0.35, (1.0, 0.5, 0.6), 0.15),
        "blush": mat("blush", (1.0, 0.45, 0.5), 0.0, 0.6, coat=0.0),
        "black": mat("black", (0.03, 0.02, 0.02), 0.0, 0.2),
        "paper": mat("paper", (0.98, 0.93, 0.80), 0.0, 0.6, (1.0, 0.95, 0.85), 0.15, coat=0.0),
        "spark": mat("sparkblue", (0.2, 0.6, 1.0), 0.0, 0.3, (0.2, 0.6, 1.0), 1.0),
    }


# ---------------------------------------------------------------- primitives

_parent = None


def _finish(obj, m, smooth=True):
    obj.data.materials.append(m)
    if smooth and hasattr(obj.data, "polygons"):
        for p in obj.data.polygons:
            p.use_smooth = True
    obj.parent = _parent
    return obj


def cyl(r, z0, z1, m, x=0.0, verts=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=z1 - z0, location=(x, 0, (z0 + z1) / 2))
    o = _finish(bpy.context.object, m)
    bev = o.modifiers.new("bevel", "BEVEL")
    bev.width, bev.segments = min(r * 0.3, 0.03), 3
    return o


def ring(r, z, m, thick=0.035, x=0.0, y=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=thick, location=(x, y, z), rotation=rot, major_segments=32, minor_segments=12)
    return _finish(bpy.context.object, m)


def ball(r, loc, m, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=24, ring_count=16)
    o = bpy.context.object
    o.scale = scale
    return _finish(o, m)


def rod(r, a, b, m, y=0.0):
    """A cylinder from point a to point b, both (x, z)."""
    dx, dz = b[0] - a[0], b[1] - a[1]
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=20, radius=r, depth=math.hypot(dx, dz), location=((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2), rotation=(0, math.atan2(dx, dz), 0)
    )
    return _finish(bpy.context.object, m)


def cone(r, h, loc, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=r, radius2=0, depth=h, location=loc, rotation=rot)
    return _finish(bpy.context.object, m)


def box(size, loc, m, bevel=0.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new("bevel", "BEVEL")
    b.width, b.segments = bevel, 3
    return _finish(o, m, smooth=False)


def gem(r, loc, m):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, location=loc, subdivisions=1)
    return _finish(bpy.context.object, m, smooth=False)


def shape(pts, thick, m, loc=(0, 0, 0), rot_y=0.0, bevel=0.025):
    """A flat outline in the XZ plane (x, z pairs), given thickness and soft bevelled edges."""
    me = bpy.data.meshes.new("shape")
    me.from_pydata([(x, 0, z) for x, z in pts], [], [list(range(len(pts)))])
    o = bpy.data.objects.new("shape", me)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (0, rot_y, 0)
    s = o.modifiers.new("solid", "SOLIDIFY")
    s.thickness, s.offset = thick, 0
    b = o.modifiers.new("bevel", "BEVEL")
    b.width, b.segments, b.limit_method = bevel, 3, "ANGLE"
    return _finish(o, m, smooth=False)


def tube(points, r, m):
    """A round tube along a smooth path of (x, z) points (bows, limbs)."""
    cu = bpy.data.curves.new("tube", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = r, 6, True
    sp = cu.splines.new("NURBS")
    sp.points.add(len(points) - 1)
    for p, (x, z) in zip(sp.points, points):
        p.co = (x, 0, z, 1)
    sp.use_endpoint_u, sp.order_u = True, 3
    o = bpy.data.objects.new("tube", cu)
    bpy.context.collection.objects.link(o)
    cu.materials.append(m)
    o.parent = _parent
    return o


def star(loc, size, m):
    pts = []
    for i in range(8):
        a = i * math.pi / 4
        rr = size if i % 2 == 0 else size * 0.28
        pts.append((loc[0] + math.sin(a) * rr, loc[2] + math.cos(a) * rr))
    return shape(pts, 0.02, m, loc=(0, -1.5, 0), bevel=0.005)


# ---------------------------------------------------------------- weapons (upright, tip at +Z)


def green_dragon_blade(P):
    gold, silver, jade = P["gold"], P["silver"], P["jade"]
    green, red, leaf = P["green"], P["red"], P["leaf"]
    enamel = mat("deep jade enamel", (0.012, 0.25, 0.13), 0.35, 0.23)

    # A continuous cutting edge wraps over the jade inset and ends in an upturned point.
    cutting_edge = [(-0.33, 0.48), (-0.38, 0.87), (-0.40, 1.21), (-0.49, 1.15),
                    (-0.44, 1.43), (-0.32, 1.70), (-0.13, 1.94), (0.12, 2.14),
                    (0.42, 2.29), (0.75, 2.38), (1.04, 2.40)]
    spine = [(0.78, 2.18), (0.61, 1.97), (0.51, 1.77), (0.51, 1.65), (0.63, 1.61),
             (0.46, 1.54), (0.34, 1.41), (0.29, 1.28), (0.32, 1.19), (0.41, 1.18),
             (0.28, 1.09), (0.23, 0.94), (0.26, 0.83), (0.36, 0.80), (0.22, 0.68),
             (0.18, 0.47)]
    blade = [*cutting_edge, *spine]
    shape(blade, 0.108, silver, bevel=0.027).name = "Silver crescent"
    inset_edge = [(-0.28, 0.49), (-0.30, 0.89), (-0.31, 1.35), (-0.21, 1.60),
                  (-0.03, 1.86), (0.21, 2.08), (0.49, 2.24), (0.91, 2.36)]
    shape([*inset_edge, *spine], 0.13, enamel, bevel=0.012).name = "Jade blade inset"
    if P["ascended"]:
        petal((0.16, 0.66), (0.83, 1.18), 0.16, 0.10, 0.11, gold)
        petal((0.12, 0.60), (0.69, 1.03), 0.10, 0.073, 0.096, P["sapphire"])
    for side in (-1, 1):
        tube(spine, 0.027, gold).location.y = side * 0.062
        tube([(0.50, 1.68), (0.39, 1.79), (0.52, 1.98), (0.43, 2.09),
              (0.28, 2.05), (0.23, 1.94), (0.34, 1.91), (0.37, 1.98)],
             0.029, gold).location.y = side * 0.081

    # Raised jade dragon, with overlapping scales along the S-shaped body.
    body = [(-0.19, 0.69), (0.05, 0.87), (-0.17, 1.07), (-0.18, 1.23),
            (-0.01, 1.34), (0.24, 1.43), (0.19, 1.58), (0.02, 1.62)]
    tube(body, 0.069, leaf).location.y = -0.092
    for x, z in body[1:-1]:
        for dx, dz in ((-0.027, -0.032), (0.023, 0), (-0.015, 0.035)):
            ball(0.031, (x + dx, -0.156, z + dz), jade, (1, 0.38, 1.1))
    head = [(-0.22, 1.52), (-0.12, 1.61), (0.06, 1.68), (0.22, 1.79),
            (0.16, 1.64), (0.09, 1.55), (-0.10, 1.46), (-0.16, 1.47), (-0.07, 1.54)]
    shape(head, 0.072, leaf, (0, -0.12, 0), bevel=0.012)
    ball(0.026, (-0.065, -0.168, 1.592), P["emerald"], (1.25, 0.55, 0.7))

    # Dragon-head ferrule: dark open jaw, gold snout, raised teeth and sweeping mane.
    for i in range(4):
        z = 0.53 + i * 0.067
        shape([(0.07, z), (0.35, z + 0.03), (0.58 + (i % 2) * 0.06, z + 0.23),
               (0.47, z + 0.06), (0.24, z - 0.08)], 0.13, green if i % 2 else jade,
              (0, -0.06, 0), bevel=0.027)
    ball(0.22, (0.02, -0.06, 0.64), gold, (1.18, 0.78, 0.82))
    for path in (
        [(0.06, 0.74), (0.35, 0.85), (0.56, 1.00), (0.60, 1.18), (0.63, 1.06), (0.52, 0.87), (0.22, 0.72)],
        [(0.08, 0.74), (0.24, 0.88), (0.32, 1.11), (0.37, 1.01), (0.29, 0.82)],
    ):
        shape(path, 0.15, gold, (0, -0.05, 0), bevel=0.032)
    shape([(-0.37, 0.61), (0.02, 0.69), (0.13, 0.59), (-0.15, 0.43), (-0.31, 0.48)],
          0.068, P["dark"], (0, -0.218, 0), bevel=0.012)
    ball(0.135, (-0.245, -0.226, 0.643), gold, (1.28, 0.56, 0.48))
    tube([(-0.27, 0.52), (-0.19, 0.42), (-0.07, 0.44), (0.12, 0.58)], 0.038, gold).location.y = -0.23
    ball(0.055, (-0.04, -0.249, 0.713), P["emerald"], (1.25, 0.55, 0.65))
    for x in (-0.28, -0.18, -0.09):
        cone(0.021, 0.075, (x, -0.257, 0.578), P["white"], rot=(math.pi, 0, 0))

    cyl(0.088, -2.20, 0.40, enamel)
    cyl(0.098, -1.94, -0.94, red)
    wrap = tube([(0, -1.94), (0, -1.45), (0, -0.94)], 0.016, P["dark"])
    helix = wrap.data.splines[0]
    helix.points.add(118)
    for i, point in enumerate(helix.points):
        t = i / (len(helix.points) - 1)
        angle = t * math.tau * 12
        point.co = (0.097 * math.cos(angle), 0.097 * math.sin(angle), -1.94 + t, 1)
    for z in (-2.19, -1.94, -0.94, -0.37, -0.17, 0.27):
        ring(0.099, z, gold, 0.024)
    for z in (-2.12, -0.79):
        tube([(-0.067, z), (-0.041, z + 0.073), (0.075, z + 0.156),
              (0.076, z + 0.21), (0.010, z + 0.24), (-0.032, z + 0.20),
              (0.018, z + 0.17)], 0.017, gold).location.y = -0.089
    for z in (-2.37, -1.43):
        size = 0.21 if z < -2 else 0.15
        shape([(0, z + size), (0.67 * size, z), (0, z - size), (-0.67 * size, z)],
              0.23, gold, bevel=0.032)
        jewel = gem(size * 0.52, (0, -0.122, z), P["emerald"])
        jewel.scale = (0.66, 0.55, 1.3)

    for sign in (-1, 1):
        scroll = [(0, 0.27), (0.19, 0.23), (0.28, 0.36), (0.44, 0.23), (0.56, 0.27),
                  (0.60, 0.43), (0.51, 0.51), (0.40, 0.46), (0.45, 0.38)]
        tube([(sign * x, z) for x, z in scroll], 0.061, gold)
        tube([(sign * x, z) for x, z in scroll[1:]], 0.027, jade).location.y = -0.055
    ball(0.14, (0, -0.08, 0.31), gold, (1, 0.75, 1))
    ball(0.094, (0, -0.178, 0.31), P["emerald"], (1, 0.48, 1))

    # Red knot and fanned jade ribbons, plus a matching pommel tassel.
    tube([(0.42, 0.25), (0.49, 0.14), (0.39, 0.03), (0.43, -0.04)], 0.025, red).location.y = -0.11
    for i in range(4):
        angle = math.pi / 4 + i * math.pi / 2
        loop = [(0.43 + 0.13 * math.sin(math.pi * t / 10) * math.cos(angle + 0.55 - t * 0.11),
                 -0.05 + 0.13 * math.sin(math.pi * t / 10) * math.sin(angle + 0.55 - t * 0.11))
                for t in range(11)]
        tube(loop, 0.022, red).location.y = -0.13
    for x, z, flare in ((0.45, -0.20, 1), (0, -2.60, 0.15)):
        ball(0.065, (x, 0, z), gold)
        for i in range(6):
            end_x = x + flare * (0.18 + i * 0.05) + (i - 2) * 0.038
            end_z = z - 0.54 + i * 0.023
            shape([(x - 0.043, z), (x + 0.046, z), (end_x * 0.48 + x * 0.52 + 0.047, end_z + 0.14),
                   (end_x + 0.045, end_z + 0.014), (end_x - 0.027, end_z - 0.025),
                   (end_x * 0.48 + x * 0.52 - 0.047, end_z + 0.14)],
                  0.035, jade if i % 2 else green, (0, (i - 2.5) * 0.026, 0), bevel=0.012)


def faceted_blade(profile, ridges, material, ridge_depth=0.075):
    """Cross sections with a raised centre and thin edges catch a highlight like forged metal."""
    vertices = []
    for (z, left, right), center in zip(profile, ridges):
        vertices.extend([(left, 0, z), (center, -ridge_depth, z), (right, 0, z), (center, ridge_depth, z)])
    faces = [(3, 2, 1, 0)]
    for i in range(0, len(vertices) - 4, 4):
        for side in range(4):
            a, b = i + side, i + (side + 1) % 4
            faces.append((a, b, b + 4, a + 4))
    faces.append(tuple(range(len(vertices) - 4, len(vertices))))
    mesh = bpy.data.meshes.new("Forged blade")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new("Forged blade", mesh)
    bpy.context.collection.objects.link(obj)
    return _finish(obj, material, smooth=False)


def wrapped_grip(z0, z1, radius, wrap, seam, x=0, turns=10):
    grip = cyl(radius, z0, z1, wrap, x=x)
    spiral = tube([(x, z0), (x, (z0 + z1) / 2), (x, z1)], radius * 0.12, seam)
    spline = spiral.data.splines[0]
    spline.points.add(turns * 12 - 2)
    for i, p in enumerate(spline.points):
        t = i / (len(spline.points) - 1)
        a = t * math.tau * turns
        p.co = (x + radius * math.cos(a), radius * math.sin(a), z0 + (z1 - z0) * t, 1)
    return grip


def shield_jewel(z, P, stone, radius=0.13, x=0):
    y = -radius * 0.8
    ring(radius, z, P["gold"], radius * 0.24, x=x, y=y, rot=(math.pi / 2, 0, 0))
    return ball(radius * 0.77, (x, y - 0.035, z), stone, (1, 0.66, 1))


def petal(start, end, bow, width, thickness, material, y=0):
    """Solid tapered relief with a curved centreline, used for feathers and carved metal."""
    ax, az = start
    bx, bz = end
    length = math.hypot(bx - ax, bz - az)
    nx, nz = (bz - az) / length, (ax - bx) / length
    left, right = [], []
    for i in range(1, 12):
        t = i / 12
        swell = math.sin(math.pi * t)
        dx, dz = ax + (bx - ax) * t + nx * bow * swell, az + (bz - az) * t + nz * bow * swell
        left.append((dx + nx * width * swell, dz + nz * width * swell))
        right.append((dx - nx * width * swell, dz - nz * width * swell))
    return shape([start, *left, end, *reversed(right)], thickness, material, (0, y, 0), bevel=thickness * 0.25)


def serpent_spear(P):
    gold, iron = P["gold"], P["silver"]
    scaled = mat("obsidian lacquer", (0.035, 0.016, 0.055), 0.30, 0.28)
    flared = P["ascended"]
    cyl(0.089, -2.0, 0.71, scaled)
    wrapped_grip(-1.35, -0.49, 0.109, P["red"], P["dark"])
    for z, r in ((-1.95, 0.12), (-1.42, 0.12), (-0.46, 0.12), (0.52, 0.139), (0.76, 0.16)):
        ring(r, z, gold, 0.027)
    cone(0.13, 0.28, (0, 0, -2.08), gold, (math.pi, 0, 0))
    profile, ridge = [], []
    for i in range(39):
        t = i / 38
        x = (0.34 if flared else 0.25) * math.sin(3.7 * math.pi * t) * (1 - t * 0.55)
        w = (0.12 + 0.035 * math.sin(t * math.tau * 2)) * (1 - t) + 0.003
        profile.append((0.85 + t * (1.72 if flared else 1.48), x - w, x + w))
        ridge.append(x)
    faceted_blade(profile, ridge, iron)
    tube(list(zip(ridge[1:-4], [z for z, _, _ in profile[1:-4]])), 0.017, gold).location.y = -0.075
    for side in (-1, 1):
        petal((side * 0.05, 0.58), (side * (0.38 if flared else 0.26), 1.1), side * 0.13, 0.102, 0.079, gold)
        ball(0.078, (side * 0.126, -0.063, 0.76), P["ruby"], (1, 0.65, 0.65))
    shield_jewel(0.62, P, P["ruby"])


def phoenix_twin_swords(P):
    global _parent
    origin = _parent
    for direction in (-1, 1):
        sword = bpy.data.objects.new("Phoenix sword", None)
        bpy.context.collection.objects.link(sword)
        sword.parent = origin
        sword.location = (direction * 0.42, direction * 0.09, 0)
        sword.rotation_euler.y = direction * math.radians(21)
        _parent = sword
        gilded = P["gold"]
        blade_tip = 1.78 if P["ascended"] else 1.52
        faceted_blade([(0.0, -0.12, 0.12), (0.29, -0.173, 0.174), (1.14, -0.142, 0.177),
                       (blade_tip, 0.024, 0.029)], [0, 0, 0.025, 0.027], P["silver"])
        tube([(0, 0.23), (0.015, 0.81), (0.025, blade_tip - 0.22)], 0.019, gilded).location.y = -0.074
        wrapped_grip(-0.60, -0.06, 0.077, P["red"], P["dark"], turns=8)
        for z in (-0.61, -0.08):
            ring(0.083, z, gilded, 0.021)
        for side in (-1, 1):
            for layer in range(3 + int(P["ascended"])):
                petal((0, -0.04), (side * (0.46 - layer * 0.068), 0.09 + layer * 0.11), side * 0.075,
                      0.059, 0.067, gilded if layer % 2 == 0 else P["red"], y=-layer * 0.018)
        shield_jewel(0.0, P, P["ruby"], 0.102)
        gem(0.107, (0, 0, -0.69), gilded).scale.z = 1.35
    _parent = origin


def white_lion_spear(P):
    gold, steel = P["gold"], P["silver"]
    long = P["ascended"]
    cyl(0.093, -2.04, 0.85, P["purple"])
    wrapped_grip(-1.59, -0.58, 0.114, P["white"], P["lilac"], turns=11)
    for z in (-1.98, -1.61, -0.55, 0.44, 0.82):
        ring(0.12, z, gold, 0.025)
    gem(0.125, (0, 0, -2.07), gold).scale.z = 1.35
    faceted_blade([(0.77, -0.09, 0.09), (1.10, -0.28, 0.28), (1.30, -0.28, 0.28),
                   (2.26 if long else 2.04, -0.004, 0.004)], [0] * 4, steel, 0.105)
    for side in (-1, 1):
        for i in range(3 + int(long)):
            petal((side * 0.08, 0.73), (side * (0.29 + i * 0.065), 0.44 + i * 0.195),
                  side * 0.076, 0.082, 0.094, P["white"] if i % 2 else steel, y=0.03)
        ball(0.075, (side * 0.118, -0.086, 0.82), gold)
        ball(0.039, (side * 0.075, -0.191, 0.703), P["sapphire"], (1, 0.5, 0.6))
    ball(0.19, (0, -0.05, 0.71), gold, (0.98, 0.8, 0.94))
    ball(0.096, (0, -0.21, 0.62), P["white"], (1.2, 0.62, 0.8))
    ball(0.041, (0, -0.255, 0.659), P["dark"], (1, 0.45, 0.72))
    for i in range(6):
        petal((0, 0.49), (-0.25 + i * 0.10, -0.17 + (i % 2) * 0.06), 0.087, 0.052, 0.044, P["white"], y=i * 0.014)


def dragon_spear(P):
    silver, gold = P["silver"], P["gold"]
    forked = P["ascended"]
    cyl(0.082, -2.0, 0.94, P["blue"])
    wrapped_grip(-1.48, -0.47, 0.105, P["blue"], P["dark"])
    for z in (-1.96, -1.52, -0.45, 0.30, 0.48, 0.92):
        ring(0.109, z, silver, 0.026)
    faceted_blade([(0.88, -0.07, 0.07), (1.12, -0.26, 0.26), (1.4, -0.2, 0.2),
                   (2.38 if forked else 2.11, -0.003, 0.003)], [0] * 4, silver, 0.11)
    for side in (-1, 1):
        petal((0, 0.57), (side * (0.49 if forked else 0.34), 1.45 if forked else 1.19),
              side * 0.12, 0.095, 0.104, silver, y=-0.011)
        petal((side * 0.04, 0.56), (side * 0.36, 0.76), side * 0.084, 0.056, 0.068, gold, y=-0.045)
    shield_jewel(0.77, P, P["sapphire"])
    for i in range(5):
        petal((-0.09, 0.44), (-0.58 + i * 0.096, -0.12 - i * 0.028), -0.12, 0.067, 0.036,
              P["blue"] if i % 2 else P["lilac"], y=i * -0.01)
    gem(0.1, (0, 0, -2.03), gold)


def falcon_bow(P):
    gold, wood = P["gold"], P["wood"]
    spread = P["ascended"]
    limb = [(0.03, -1.55), (0.31, -1.48), (0.57, -1.16), (0.81, -0.56), (0.73, 0),
            (0.81, 0.56), (0.57, 1.16), (0.31, 1.48), (0.03, 1.55)]
    tube(limb, 0.107, wood)
    tube(limb, 0.033, gold).location.y = -0.105
    wrapped_grip(-0.32, 0.32, 0.124, P["red"], P["dark"], x=0.74, turns=7)
    for side in (-1, 1):
        for i in range(5 + int(spread)):
            petal((0.72 - i * 0.047, side * (0.31 + i * 0.155)),
                  (1.12 - i * 0.118, side * (0.67 + i * (0.194 if spread else 0.166))),
                  side * 0.07, 0.085, 0.073, gold if i % 2 == 0 else P["bronze"], y=-0.068)
        ball(0.102, (0.041, 0, side * 1.54), gold)
    tube([(0.03, -1.55), (-0.15, 0), (0.03, 1.55)], 0.013, P["string"])
    rod(0.023, (-0.20, -0.02), (0.72, 0.36), gold, y=-0.08)
    petal((0.57, 0.30), (0.90, 0.46), 0, 0.078, 0.071, P["silver"], y=-0.08)
    shield_jewel(0.37, P, P["ruby"], 0.10, x=0.75)


def feather_fan(P):
    gold = P["gold"]
    spread = P["ascended"]
    cyl(0.094, -1.27, -0.23, P["jade"])
    wrapped_grip(-1.13, -0.66, 0.105, P["jade"], P["green"], turns=7)
    for z in (-1.26, -0.64, -0.31):
        ring(0.11, z, gold, 0.03)
    for i in range(9):
        angle = math.radians((i - 4) * (18 if spread else 15))
        length = 1.7 - abs(i - 4) * 0.11
        tip = (math.sin(angle) * length, math.cos(angle) * length - 0.34)
        start = (math.sin(angle) * 0.1, -0.43)
        y = (abs(i - 4) - 4) * 0.025
        petal(start, tip, 0.07, 0.202, 0.052, P["white"] if i % 2 == 0 else P["ivory"], y)
        tube([start, (tip[0] * 0.5, (tip[1] - 0.42) * 0.5), (tip[0] * 0.9, tip[1] * 0.9)],
             0.018, P["lilac"] if not spread else gold).location.y = y - 0.028
        if spread or i % 2 == 0:
            petal((tip[0] * 0.71, tip[1] * 0.71), (tip[0] * 0.94, tip[1] * 0.94),
                  0.025, 0.044, 0.024, P["jade"], y - 0.038)
    ball(0.248, (0, -0.10, -0.37), gold, (1.28, 0.6, 0.78))
    shield_jewel(-0.37, P, P["emerald"], 0.13)
    for i in range(4):
        petal((0, -1.24), ((i - 1.65) * 0.087, -1.61 - (i % 2) * 0.06), -0.058, 0.060, 0.037, P["jade"])


def repeating_crossbow(P):
    gold, wood = P["gold"], P["wood"]
    starfall = P["ascended"]
    shape([(-0.23, -1.11), (-0.13, -0.54), (-0.15, 0.98), (0.15, 0.98), (0.15, -0.99),
           (0.05, -1.19)], 0.30, wood, bevel=0.065)
    box((0.39, 0.32, 0.86), (0, -0.18, 0.13), P["purple"], 0.07)
    box((0.48, 0.37, 0.18), (0, -0.22, 0.60), gold, 0.044)
    for i in range(3):
        rod(0.045, (-0.16 + 0.16 * i, -0.20), (-0.16 + 0.16 * i, 0.69), P["bronze"], y=-0.36)
    for side in (-1, 1):
        span = 1.22 if starfall else 1.06
        petal((0, 0.63), (side * span, 0.33), side * 0.35, 0.12, 0.16, wood)
        petal((side * 0.28, 0.81), (side * span, 0.33), side * 0.23, 0.09, 0.124, gold, y=-0.033)
        ball(0.066, (side * span, 0, 0.33), P["sapphire"])
        tube([(side * span, 0.33), (side * span * 0.52, 0.17), (0, 0.01)], 0.016, P["string"])
        for i in range(2 + int(starfall)):
            gem(0.055, (side * 0.37 + side * i * 0.17, -0.092, 0.80 - 0.077 * i), gold)
    rod(0.035, (0, -0.04), (0, 1.02), P["silver"], y=-0.425)
    petal((0, 0.87), (0, 1.21), 0, 0.105, 0.078, P["silver"], y=-0.425)
    shield_jewel(-0.77, P, P["sapphire"], 0.108)

MODELS = {
    "green-dragon-blade": (green_dragon_blade, 45),
    "serpent-spear": (serpent_spear, 45),
    "phoenix-twin-swords": (phoenix_twin_swords, 0),
    "white-lion-spear": (white_lion_spear, 45),
    "dragon-spear": (dragon_spear, 45),
    "falcon-bow": (falcon_bow, 40),
    "feather-fan": (feather_fan, 0),
    "repeating-crossbow": (repeating_crossbow, 30),
}
# evolved id -> (base id, glow colour)
EVOLVED = {
    "azure-dragon-blade": ("green-dragon-blade", (0.2, 0.75, 1.0)),
    "thunder-serpent": ("serpent-spear", (1.0, 0.85, 0.15)),
    "immortal-phoenix": ("phoenix-twin-swords", (1.0, 0.4, 0.08)),
    "white-lion-fang": ("white-lion-spear", (0.75, 0.95, 1.0)),
    "silver-dragon-fang": ("dragon-spear", (0.45, 0.65, 1.0)),
    "sunpiercer-bow": ("falcon-bow", (1.0, 0.7, 0.1)),
    "eight-gates-fan": ("feather-fan", (0.7, 0.4, 1.0)),
    "starfall-crossbow": ("repeating-crossbow", (0.35, 0.6, 1.0)),
}

# ---------------------------------------------------------------- passives and the heal pick


def war_drum(P):
    barrel = mat("oxblood lacquer", (0.44, 0.027, 0.039), 0.22, 0.3)
    ball(0.78, (0, 0, 0), barrel, (1, 1, 0.73))
    for z in (-0.42, 0.42):
        cyl(0.67, z - 0.055, z + 0.055, P["ivory"], verts=48)
        ring(0.67, z, P["gold"], 0.065)
        for i in range(16):
            a = i * math.tau / 16
            ball(0.044, (math.cos(a) * 0.71, math.sin(a) * 0.71, z * 0.73), P["gold"])
    for side in (-1, 1):
        rod(0.067, (side * 0.51, 0.5), (-side * 0.39, 1.11), P["wood"], y=side * 0.11 - 0.21)
        ball(0.10, (-side * 0.39, side * 0.11 - 0.21, 1.11), P["red"])
    shield_jewel(0, P, P["ruby"], 0.16).location.y -= 0.67


def swift_horse(P):
    # A curved neck and swept mane keep the horse recognisable at small sizes.
    petal((-0.45, -0.8), (0.34, 0.63), -0.27, 0.42, 0.68, P["ivory"], y=0.03)
    ball(0.37, (0.33, -0.025, 0.35), P["ivory"], (1.1, 0.83, 0.88))
    muzzle = ball(0.31, (0.62, -0.07, 0.09), P["ivory"], (1.37, 0.83, 0.70))
    muzzle.rotation_euler.y = math.radians(32)
    ball(0.055, (0.82, -0.294, 0.072), P["dark"])
    ball(0.079, (0.42, -0.349, 0.405), P["black"])
    ball(0.023, (0.45, -0.421, 0.435), P["white"])
    for i in range(5):
        petal((0.11 - i * 0.10, 0.63 - i * 0.185), (-0.63 - i * 0.04, 0.61 - i * 0.28), 0.10,
              0.12, 0.19, P["dark"] if i % 2 else P["wood"], y=0.02)
    for x, y in ((0.17, -0.14), (0.38, 0.13)):
        petal((x, 0.48), (x - 0.13, 0.91), -0.04, 0.085, 0.125, P["ivory"], y)
    tube([(0.54, 0.46), (0.55, 0.12), (0.41, -0.1), (0.04, -0.12), (-0.21, -0.37)],
         0.048, P["red"]).location.y = -0.33
    ring(0.125, -0.077, P["gold"], 0.029, x=0.52, y=-0.37, rot=(math.pi / 2, 0, 0))


def iron_armor(P):
    steel = mat("blued iron", (0.12, 0.21, 0.30), 0.67, 0.32)
    chest = [(-0.49, 0.56), (-0.24, 0.78), (0, 0.63), (0.24, 0.78), (0.49, 0.56), (0.53, -0.54),
             (0, -0.77), (-0.53, -0.54)]
    shape(chest, 0.34, P["red"], bevel=0.09)
    for row in range(5):
        for col in range(-2, 3):
            x, z = col * 0.185, 0.5 - row * 0.23 - abs(col) * 0.035
            shape([(x - 0.113, z + 0.09), (x + 0.113, z + 0.09), (x + 0.102, z - 0.102),
                   (x, z - 0.151), (x - 0.102, z - 0.102)], 0.104, steel if (col + row) % 2 else P["silver"],
                  (0, -0.226, 0), bevel=0.028)
    for side in (-1, 1):
        for row in range(3):
            plate = box((0.48 - 0.05 * row, 0.43, 0.227), (side * (0.59 + row * 0.04), 0, 0.54 - row * 0.15),
                        P["gold"] if row == 0 else steel, 0.07)
            plate.rotation_euler.y = side * 0.25
    box((1.05, 0.40, 0.15), (0, -0.04, -0.50), P["dark"], 0.04)
    shield_jewel(-0.50, P, P["ruby"], 0.12).location.y -= 0.16


def jade_seal(P):
    for z, width, material in ((-0.67, 1.25, P["gold"]), (-0.46, 1.31, P["green"]), (-0.23, 1.15, P["jade"])):
        box((width, width * 0.84, 0.26), (0, 0, z), material, 0.09)
    for i in range(4):
        x = (i - 1.5) * 0.23
        tube([(x - 0.071, -0.56), (x - 0.071, -0.38), (x + 0.06, -0.38), (x + 0.06, -0.52),
              (x - 0.018, -0.52)], 0.024, P["gold"]).location.y = -0.55
    ball(0.354, (-0.12, 0.05, 0.15), P["jade"], (1.30, 0.84, 0.83))
    ball(0.233, (0.26, -0.071, 0.4), P["jade"], (1.06, 0.91, 1.01))
    for i in range(3):
        petal((0.22 - i * 0.08, 0.41), (0.40 - i * 0.22, 0.83 - i * 0.035), 0.067, 0.055, 0.09, P["jade"])
        ball(0.094, (-0.34 + i * 0.26, -0.22, 0), P["jade"])
    tube([(-0.38, 0.03), (-0.59, 0.27), (-0.48, 0.49), (-0.32, 0.48)], 0.091, P["jade"])
    ball(0.041, (0.30, -0.273, 0.459), P["emerald"])


def art_of_war(P):
    for i in range(9):
        x = (i - 4) * 0.142
        z = -0.11 + x * x * 0.51
        box((0.130, 0.08, 1.14), (x, 0, z), P["tan"] if i % 2 else P["paper"], 0.028)
        for row in range(3 + i % 2):
            box((0.032 + 0.02 * (row % 2), 0.019, 0.070), (x, -0.046, z + 0.34 - row * 0.18), P["dark"], 0.009)
    for z in (-0.54, 0.29):
        tube([(-0.64, z + 0.17), (-0.33, z), (0, z - 0.02), (0.35, z + 0.024), (0.63, z + 0.17)],
             0.045, P["red"]).location.y = -0.052
    box((0.18, 0.055, 0.16), (0.35, -0.063, -0.30), P["red"], 0.022)
    rod(0.062, (-0.72, -0.54), (-0.72, 0.73), P["wood"])
    for z in (-0.56, 0.75):
        ring(0.078, z, P["gold"], 0.023, x=-0.72)


def banner(P):
    cyl(0.062, -1.21, 0.91, P["wood"], x=-0.58)
    petal((-0.58, 0.81), (-0.58, 1.27), 0, 0.13, 0.10, P["gold"])
    ribbon = [(-0.51, 0.87), (-0.20, 0.74), (0.16, 0.82), (0.51, 0.78), (0.80, 0.61),
              (0.61, 0.24), (0.75, -0.19), (0.44, -0.10), (0.14, 0.02), (-0.20, -0.08), (-0.51, -0.02)]
    shape(ribbon, 0.10, P["red"], bevel=0.038)
    tube([*ribbon, ribbon[0]], 0.027, P["gold"]).location.y = -0.05
    petal((-0.16, 0.13), (0.46, 0.63), 0.14, 0.114, 0.063, P["gold"], y=-0.065)
    petal((0.01, 0.15), (0.51, 0.50), 0.052, 0.073, 0.052, P["bronze"], y=-0.082)
    shield_jewel(0.47, P, P["emerald"], 0.078, x=0.08)
    for z in (0.77, 0.12, -1.14):
        ring(0.078, z, P["gold"], 0.024, x=-0.58)


def ginseng(P):
    bark = mat("ginseng skin", (0.57, 0.28, 0.09), 0, 0.48)
    root = ball(0.36, (0, -0.01, -0.02), P["tan"], (0.85, 0.67, 1.15))
    root.rotation_euler.y = 0.4
    for i, (x, z) in enumerate(((-0.56, -0.32), (-0.50, -0.84), (-0.19, -1.01), (0.35, -0.94), (0.55, -0.46))):
        petal((0.04, -0.10 - (i % 2) * 0.13), (x, z), 0.14, 0.09, 0.14, P["tan"], y=-0.022)
        petal((x * 0.66, z * 0.68), (x + 0.13, z - 0.12), -0.05, 0.034, 0.053, bark, y=0.021)
    for i in range(3):
        tube([(-0.16, 0.14 - i * 0.12), (0, 0.10 - i * 0.12), (0.18, 0.12 - i * 0.12)], 0.013, bark).location.y = -0.239
    tube([(0.04, 0.25), (0.12, 0.58), (0.07, 0.83)], 0.040, P["green"])
    for i in range(5):
        a = (i - 2) * 0.54
        petal((0.08, 0.65), (0.08 + math.sin(a) * 0.66, 0.65 + math.cos(a) * 0.58),
              -0.07, 0.107, 0.060, P["green"] if i % 2 else P["leaf"], y=i * -0.013)
    for x, z in ((-0.11, 0.66), (0.02, 0.73), (0.16, 0.66), (0.06, 0.58)):
        ball(0.082, (x, -0.15, z), P["ruby"])


def lodestone(P):
    stone = mat("magnetite", (0.095, 0.12, 0.19), 0.31, 0.53)
    rock = gem(0.77, (0, 0, -0.14), stone)
    rock.scale = (1.03, 0.8, 0.78)
    rock.rotation_euler = (0.17, 0.08, 0.26)
    for side in (-1, 1):
        tube([(side * 0.85, 0.45), (side * 0.62, 0.85), (side * 0.28, 0.77), (side * 0.13, 0.53)],
             0.031, P["spark"]).location.y = -0.035
        for i in range(2):
            crystal = gem(0.13 - i * 0.038, (side * (0.52 + i * 0.21), -0.09, 0.77 - i * 0.17), P["sapphire"])
            crystal.scale.z = 1.28
    shield_jewel(-0.10, P, P["sapphire"], 0.191).location.y -= 0.25


def heal(P):
    peach = mat("peach skin", (0.96, 0.31, 0.23), 0, 0.30)
    flesh = mat("peach blush", (0.95, 0.48, 0.51), 0, 0.33)
    ball(0.59, (-0.17, 0, -0.04), peach, (0.91, 0.93, 1.04))
    ball(0.56, (0.19, 0.02, 0.035), flesh, (0.90, 0.91, 1.04))
    petal((-0.08, 0.31), (0.23, 0.73), -0.03, 0.19, 0.38, flesh)
    tube([(0.12, -0.37), (0.02, -0.14), (0.15, 0.17), (0.23, 0.54)], 0.021, peach).location.y = -0.50
    for side in (-1, 1):
        petal((0, -0.55), (side * 0.82, -0.18 - side * 0.16), side * 0.15, 0.14, 0.081, P["leaf"], y=-0.19)
        tube([(0, -0.55), (side * 0.35, -0.45), (side * 0.65, -0.23 - side * 0.12)], 0.017, P["jade"]).location.y = -0.245


def smoke_bomb(P):
    for i in range(9):
        angle = i * math.tau / 9
        ball(0.22 + (i % 3) * 0.036, (math.cos(angle) * 0.53, 0.14, math.sin(angle) * 0.49 - 0.16), P["lilac"])
    ball(0.53, (0, -0.13, -0.11), P["purple"], (1, 0.96, 0.87))
    ring(0.31, 0.25, P["gold"], 0.047, y=-0.12)
    cyl(0.14, 0.32, 0.52, P["gold"])
    tube([(0, 0.42), (0.16, 0.68), (0.39, 0.55), (0.42, 0.43)], 0.043, P["red"]).location.y = -0.10
    shield_jewel(-0.12, P, P["sapphire"], 0.15).location.y -= 0.46


def pause_icon(P):
    for x in (-0.27, 0.27):
        box((0.31, 0.28, 1.1), (x, 0, 0), P["gold"], 0.068)
        box((0.12, 0.028, 0.81), (x, -0.145, 0), P["jade"], 0.022)


def kills_icon(P):
    for side in (-1, 1):
        petal((-side * 0.53, -0.54), (side * 0.60, 0.61), 0, 0.124, 0.10, P["silver"], y=side * 0.07)
        rod(0.083, (-side * 0.63, -0.64), (-side * 0.36, -0.38), P["gold"], y=side * 0.07)


def music_icon(P):
    tube([(-0.34, -0.28), (-0.34, 0.44), (0.14, 0.57), (0.39, 0.52), (0.39, -0.10)], 0.077, P["gold"])
    for x, z in ((-0.39, -0.28), (0.33, -0.14)):
        ball(0.22, (x, -0.03, z), P["jade"], (1.23, 0.65, 0.73))


def effects_icon(P):
    shape([(-0.57, -0.24), (-0.29, -0.24), (0.08, -0.53), (0.08, 0.53), (-0.29, 0.24), (-0.57, 0.24)], 0.28,
          P["gold"], bevel=0.07)
    for scale in (0.55, 1):
        tube([(0.20 + scale * 0.14, -scale * 0.44), (0.23 + scale * 0.32, 0),
              (0.20 + scale * 0.14, scale * 0.44)], 0.047, P["jade"])


def victory_icon(P):
    ball(0.46, (0, 0, 0.28), P["gold"], (1.02, 0.72, 0.93))
    cyl(0.11, -0.60, 0.08, P["gold"])
    cyl(0.31, -0.71, -0.55, P["jade"])
    ring(0.39, 0.49, P["gold"], 0.052)
    for side in (-1, 1):
        tube([(side * 0.35, 0.45), (side * 0.68, 0.50), (side * 0.53, 0.21), (side * 0.31, 0.13)],
             0.051, P["gold"])
    shield_jewel(0.29, P, P["emerald"], 0.13).location.y -= 0.26


def defeat_icon(P):
    ball(0.58, (0, 0, 0), P["red"], (1, 0.85, 0.76))
    for z in (-0.39, 0.39):
        cyl(0.27, z - 0.062, z + 0.062, P["gold"])
    for angle in (-0.96, -0.49, 0, 0.49, 0.96):
        tube([(0.20 * math.sin(angle), -0.39), (0.58 * math.sin(angle), 0),
              (0.20 * math.sin(angle), 0.39)], 0.022, P["gold"]).location.y = -0.48 * math.cos(angle)
    ring(0.10, 0.50, P["gold"], 0.025, rot=(math.pi / 2, 0, 0))
    petal((0, -0.41), (0.075, -0.78), -0.041, 0.070, 0.06, P["red"])

def dragon_judgment(P):
    ring(0.66, 0, P["sapphire"], 0.065, y=0.06, rot=(math.pi / 2, 0, 0))
    petal((-0.52, -0.47), (0.9, 0.45), -0.52, 0.19, 0.19, P["silver"], y=-0.10)
    petal((-0.37, -0.53), (0.75, 0.36), -0.35, 0.105, 0.10, P["jade"], y=-0.21)


def changban_roar(P):
    shape([(-0.59, 0.37), (-0.3, 0.64), (0.02, 0.53), (0.24, 0.30), (0.03, 0.05),
           (0.33, 0.08), (0.16, -0.28), (-0.25, -0.52), (-0.59, -0.20)], 0.31, P["gold"], bevel=0.075)
    ball(0.084, (-0.13, -0.18, 0.34), P["ruby"])
    for i in range(3):
        x = 0.35 + i * 0.22
        tube([(x, -0.47 + i * 0.02), (x + 0.19, -0.14), (x, 0.28 - i * 0.03)],
             0.045, P["red"]).location.y = -0.04


def peach_garden_oath(P):
    kills_icon(P)
    for obj in _parent.children:
        obj.location.y += 0.40
    heal(P)


def dragon_thrust(P):
    for i in range(7):
        x = (i - 3) * 0.19
        tip = (x * 1.35 + 0.28, 0.83 - abs(i - 3) * 0.22)
        start = (x * 0.31 - 0.32, -0.75 + abs(i - 3) * 0.12)
        petal(start, tip, 0.037, 0.066 if i != 3 else 0.15, 0.10,
              P["silver"] if i % 2 else P["sapphire"], y=-0.01 * i)


def lion_stampede(P):
    for i in range(12):
        a = i * math.tau / 12
        petal((0, 0), (math.sin(a) * 0.83, math.cos(a) * 0.80), 0.12, 0.15, 0.14, P["silver"])
    ball(0.48, (0, -0.08, 0.05), P["white"], (1, 0.75, 0.91))
    ball(0.24, (0, -0.38, -0.12), P["gold"], (1.15, 0.5, 0.77))
    ball(0.076, (0, -0.49, -0.04), P["dark"], (1.4, 0.55, 0.81))
    for x in (-0.20, 0.20):
        ball(0.072, (x, -0.41, 0.19), P["sapphire"])


def falcon_volley(P):
    for i in range(-1, 2):
        petal((i * 0.19, -0.57), (i * 0.46 + 0.12, 0.85 - abs(i) * 0.27),
              0.02, 0.075, 0.075, P["gold"])
        petal((i * 0.46 + 0.07, 0.47 - abs(i) * 0.19), (i * 0.46 + 0.12, 0.89 - abs(i) * 0.27),
              0, 0.15, 0.104, P["silver"], y=-0.033)
    for side in (-1, 1):
        petal((0, -0.36), (side * 0.66, 0.22), side * 0.14, 0.14, 0.074, P["red"], y=-0.13)


def eight_gates_tempest(P):
    for i in range(8):
        a = i * math.tau / 8
        petal((math.sin(a) * 0.18, math.cos(a) * 0.18),
              (math.sin(a + 1.4) * 0.81, math.cos(a + 1.4) * 0.81),
              0.26, 0.123, 0.078, P["sapphire"] if i % 2 else P["ivory"])
    shield_jewel(0, P, P["emerald"], 0.245)


# id -> (build, tilt, x tilt)
ITEMS_AND_UI = {
    "war-drum": (war_drum, 0, 30),
    "swift-horse": (swift_horse, 0, 8),
    "iron-armor": (iron_armor, 0, 10),
    "jade-seal": (jade_seal, 0, 25),
    "art-of-war": (art_of_war, -8, 12),
    "banner": (banner, 8, 8),
    "ginseng": (ginseng, 0, 8),
    "lodestone": (lodestone, -20, 10),
    "heal": (heal, 0, 8),
    "smoke-bomb": (smoke_bomb, -7, 12),
    "pause": (pause_icon, 0, 0),
    "kills": (kills_icon, 0, 5),
    "music": (music_icon, 0, 5),
    "effects": (effects_icon, 0, 5),
    "victory": (victory_icon, 0, 14),
    "defeat": (defeat_icon, 0, 7),
    "ultimate-guan-yu": (dragon_judgment, 0, 8),
    "ultimate-zhang-fei": (changban_roar, 0, 8),
    "ultimate-liu-bei": (peach_garden_oath, 0, 8),
    "ultimate-zhao-yun": (dragon_thrust, 8, 7),
    "ultimate-ma-chao": (lion_stampede, 0, 6),
    "ultimate-huang-zhong": (falcon_volley, 0, 8),
    "ultimate-zhuge-liang": (eight_gates_tempest, 0, 10),
}

# ---------------------------------------------------------------- scene


def reset():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.curves, bpy.data.lights, bpy.data.cameras):
        for d in list(coll):
            coll.remove(d)


def setup_render():
    s = bpy.context.scene
    engines = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    s.render.engine = next(e for e in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT", "CYCLES") if e in engines)
    s.render.resolution_x = s.render.resolution_y = ICON
    s.view_settings.exposure = -0.28
    s.render.resolution_percentage = 100
    s.render.film_transparent = True
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA"
    s.view_settings.view_transform = "Standard"  # keep the saturated toy colours
    w = s.world or bpy.data.worlds.new("world")
    s.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.55, 0.5, 0.45, 1)
    bg.inputs["Strength"].default_value = 0.9


def light(name, loc, energy, color, size=3.0):
    d = bpy.data.lights.new(name, "AREA")
    d.energy, d.color, d.size = energy, color, size
    o = bpy.data.objects.new(name, d)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()


def glow_disc(color):
    """Soft radial glow behind an evolved weapon."""
    m = bpy.data.materials.new("glow")
    m.use_nodes = True
    if hasattr(m, "surface_render_method"):
        m.surface_render_method = "BLENDED"
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    coord = nt.nodes.new("ShaderNodeTexCoord")
    grad = nt.nodes.new("ShaderNodeTexGradient")
    grad.gradient_type = "SPHERICAL"
    mapn = nt.nodes.new("ShaderNodeMapping")
    mapn.inputs["Scale"].default_value = (1.0, 1.0, 1.0)
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs["Color"].default_value = (*color, 1)
    emit.inputs["Strength"].default_value = 2.0
    trans = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(coord.outputs["Object"], mapn.inputs["Vector"])
    nt.links.new(mapn.outputs["Vector"], grad.inputs["Vector"])
    nt.links.new(grad.outputs["Fac"], mix.inputs["Fac"])
    nt.links.new(trans.outputs[0], mix.inputs[1])
    nt.links.new(emit.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs["Surface"])
    bpy.ops.mesh.primitive_circle_add(vertices=48, radius=1.0, fill_type="NGON", location=(0, 2.0, 0), rotation=(math.radians(90), 0, 0))
    o = bpy.context.object
    o.data.materials.append(m)
    return o


def outline(objs, width):
    """Inverted hull: a dark back-face shell around each part, the sticker outline that keeps icons readable small."""
    m = bpy.data.materials.get("outline")
    if not m:
        m = bpy.data.materials.new("outline")
        m.use_nodes = True
        m.use_backface_culling = True
        nt = m.node_tree
        nt.nodes.clear()
        e = nt.nodes.new("ShaderNodeEmission")
        e.inputs["Color"].default_value = (0.09, 0.04, 0.02, 1)
        nt.links.new(e.outputs[0], nt.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])
    for o in objs:
        o.data.materials.append(m)
        s = o.modifiers.new("outline", "SOLIDIFY")
        s.thickness, s.offset, s.use_flip_normals, s.use_rim = width, 1, True, False
        s.material_offset = len(o.data.materials) - 1


def projected_bounds(subjects):
    bpy.context.view_layer.update()
    points = [obj.matrix_world @ Vector(corner) for obj in subjects for corner in obj.bound_box]
    xs = [point.x for point in points]
    zs = [point.z for point in points]
    return min(xs), max(xs), min(zs), max(zs)


def frame_camera(subjects, margin=1.12):
    x0, x1, z0, z1 = projected_bounds(subjects)
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    span = max(x1 - x0, z1 - z0) * margin
    cd = bpy.data.cameras.new("cam")
    cd.type, cd.ortho_scale = "ORTHO", span
    cam = bpy.data.objects.new("cam", cd)
    bpy.context.collection.objects.link(cam)
    cam.location, cam.rotation_euler = (cx, -20, cz), (math.radians(90), 0, 0)
    bpy.context.scene.camera = cam
    return cx, cz, span


def render(icon_id, build, tilt, glow=None, xtilt=12):
    global _parent
    reset()
    P = palette(glow)
    outer = bpy.data.objects.new("outer", None)
    inner = bpy.data.objects.new("inner", None)
    for e in (outer, inner):
        bpy.context.collection.objects.link(e)
    inner.parent = outer
    inner.rotation_euler = (0, 0, math.radians(22))  # spin on its own axis so flat blades show depth
    outer.rotation_euler = Euler((math.radians(xtilt), math.radians(tilt), 0))
    _parent = inner
    build(P)
    _parent = None
    meshes = [o for o in bpy.data.objects if o.type in ("MESH", "CURVE")]
    cx, cz, span = frame_camera(meshes)
    outline(meshes, span * 0.0075)
    light("key", (-4, -6, 6), 650, (1.0, 0.95, 0.85), 4)
    light("fill", (5, -5, 0), 250, (0.85, 0.9, 1.0), 5)
    light("rim", (2, 6, 5), 1400 if glow else 900, glow or (1.0, 0.9, 0.7), 3)
    if glow:
        disc = glow_disc(glow)
        disc.location = (cx, 2.0, cz)
        disc.scale = (span * 0.5, span * 0.5, 1)
        sm = mat("spark", (1, 1, 1), 0, 0.5, glow, 6)
        for fx, fz, fs in ((-0.32, 0.3, 0.09), (0.34, -0.28, 0.07), (0.3, 0.36, 0.05), (-0.3, -0.34, 0.05)):
            star((cx + fx * span, 0, cz + fz * span), fs * span, sm)
    bpy.context.scene.render.filepath = os.path.join(OUT, f"icon-{icon_id}.png")
    bpy.ops.render.render(write_still=True)
    print("rendered", icon_id)


def export_model(asset_id, build, glow, weapon):
    """Export an editable source for each icon, plus a tip-right sprite for each weapon."""
    global _parent
    reset()
    model = bpy.data.objects.new(asset_id, None)
    bpy.context.collection.objects.link(model)
    _parent = model
    build(palette(glow))
    _parent = None
    parts = [obj for obj in model.children_recursive if obj.type in ("MESH", "CURVE")]
    frame_camera(parts)
    light("key", (-3, -5, 4), 600, (1.0, 0.95, 0.87), 4)
    light("fill", (3, -4, -1), 240, (0.85, 0.93, 1.0), 5)
    light("rim", (2, 4, 4), 800, glow or (1.0, 0.9, 0.7), 3)
    scene = bpy.context.scene
    scene.render.resolution_x, scene.render.resolution_y = (720, 960) if weapon else (640, 640)
    scene.render.filepath = f"//{asset_id}-preview.png"
    assets = os.path.dirname(OUT)
    models = os.path.join(assets, "models")
    os.makedirs(models, exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(models, f"{asset_id}.blend"), compress=True)
    if not weapon:
        return

    model.rotation_euler.y = math.pi / 2
    x0, x1, z0, z1 = projected_bounds(parts)
    width, height = x1 - x0, z1 - z0
    # Match the legacy weapon texture scale and use the silhouette's aspect ratio.
    scene.render.resolution_x = 220
    scene.render.resolution_y = math.ceil(220 * height / width)
    scene.camera.location.x = (x0 + x1) / 2
    scene.camera.location.z = (z0 + z1) / 2
    scene.camera.data.ortho_scale = max(width, height) * 1.06
    texture_id = "silver-dragon-spear" if asset_id == "dragon-spear" else asset_id
    weapons = os.path.join(assets, "weapons")
    os.makedirs(weapons, exist_ok=True)
    scene.render.filepath = os.path.join(weapons, f"weapon-{texture_id}.png")
    bpy.ops.render.render(write_still=True)


def main():
    os.makedirs(OUT, exist_ok=True)
    setup_render()
    specs = {
        **{wid: (build, tilt, None, 12, True) for wid, (build, tilt) in MODELS.items()},
        **{wid: (*MODELS[base], glow, 12, True) for wid, (base, glow) in EVOLVED.items()},
        **{iid: (build, tilt, None, xtilt, False) for iid, (build, tilt, xtilt) in ITEMS_AND_UI.items()},
    }
    export = ONLY[:1] == ["export"]
    selection = ONLY[1:] if export else ONLY
    if ONLY == ["export-green-dragon-blade"]:
        export, selection = True, ["green-dragon-blade"]
    unknown = set(selection) - specs.keys()
    if unknown:
        raise SystemExit(f"Unknown asset ids: {', '.join(sorted(unknown))}")
    for asset_id, (build, tilt, glow, xtilt, weapon) in specs.items():
        if selection and asset_id not in selection:
            continue
        if export:
            export_model(asset_id, build, glow, weapon)
        else:
            render(asset_id, build, tilt, glow, xtilt)


if __name__ == "__main__":  # props.py imports the helpers above
    main()
