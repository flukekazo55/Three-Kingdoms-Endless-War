"""Validate the local generated runtime pack before starting the editor."""
from pathlib import Path
from array import array
import json
import math
import re
import struct

root=Path(__file__).resolve().parents[1] / "Content" / "Runtime"
source = root.parents[1] / "Source" / "EndlessWar"
content = (source / "Content.inl").read_text()
active = re.findall(r'"char-([a-z-]+)"', content)
assert active == ["guan-yu", "zhang-fei", "liu-bei", "zhao-yun", "zhuge-liang", "cao-cao", "sun-jian", "lu-bu"]
heroes = ["char-" + name for name in active]
boss = "boss-zhang-jiao"
dong = "boss-dong-zhuo"
clips={}
palettes=set()
static=set()
for f in root.glob("*.ewm"):
    # Archived models may still be present after a local roster change.
    if f.stem.startswith("char-") and f.stem.rsplit("-", 1)[0] not in heroes:
        continue
    data=array("f")
    data.frombytes(f.read_bytes())
    tag,n,count,p,face=map(int,data[:5])
    assert tag==0x4557 and n>0 and count%3==0 and p in (0, 64 if f.stem.startswith("boss-") else 48)
    assert len(data)==5+11*n+count+p*10 and all(map(math.isfinite,data)),f
    start=5+11*n
    assert min(data[start:start+count])>=0 and max(data[start:start+count])<n
    if not p:
        static.add(f.stem)
        continue
    name,part=f.stem.rsplit("-",1)
    palette = f.with_suffix(".rgb")
    if palette.exists():
        assert not face and (name in heroes or name == boss) and palette.stat().st_size == n * 3, palette
        rgb = palette.read_bytes()
        assert any(r > g > b and r > 170 for r, g, b in struct.iter_unpack("BBB", rgb)), palette
        palettes.add(name)
    clips.setdefault(name,set()).add(int(part))
    for frame in range(start+count,len(data),10):
        assert abs(sum(x*x for x in data[frame+3:frame+7])-1)<0.0001
    if face:
        assert (root/(name+'-face0.png')).is_file()
        if name.startswith(('char-', 'boss-')):
            assert (root/(name+'-face1.png')).is_file()
assert len(clips)==16 and len(static)==13
assert {dong, "enemy-liang-guard", "enemy-liang-raider", "enemy-liang-sentinel"} <= set(clips)
assert "standard" in static and (root / "terrain-luoyang.png").is_file()
assert palettes == set(heroes) | {boss}
for name,parts in clips.items():
    assert parts==set(range(len(parts))) and (root/(name+".png")).is_file()
assert len(list(root.glob("terrain-taoyuan-*.png")))==16
for file in ("boss","battle","reward","hit","select","smoke","slam"):
    with (root/(file+".wav")).open("rb") as fp:
        assert struct.unpack("4s",fp.read(4))[0]==b"RIFF"
print("16 rigs, 50 clips, 13 static meshes, 17 ground tiles and 7 sounds verified")

models = root.parents[1] / "Models"
rigged = set(heroes)


def check_skin(doc, binary):
    skin, = doc["skins"]
    joints = skin["joints"]
    names = {doc["nodes"][index]["name"] for index in joints}
    assert len(names) == len(joints) and skin["skeleton"] in joints
    assert {"root", "hips", "torso", "head", "cape", "hem"} <= names
    for side in ("R", "L"):
        assert {f"{part}_{side}" for part in ("shoulder", "elbow", "wrist", "thigh", "shin", "boot")} <= names
    assert all(c["target"]["node"] in joints for clip in doc.get("animations", []) for c in clip["channels"])
    inverse = doc["accessors"][skin["inverseBindMatrices"]]
    assert inverse["type"] == "MAT4" and inverse["count"] == len(joints)
    mesh, = doc["meshes"]
    assert any(n.get("skin") == 0 and n.get("mesh") == 0 for n in doc["nodes"])
    # The portable wave has its own transparent material and four extra vertices.
    body, face, *effects = mesh["primitives"]
    attrs = body["attributes"]
    assert attrs == face["attributes"] and body["material"] != face["material"]
    count = doc["accessors"][attrs["POSITION"]]["count"]

    def values(key, component, fmt):
        accessor = doc["accessors"][attrs[key]]
        view = doc["bufferViews"][accessor["bufferView"]]
        assert accessor["type"] == "VEC4" and accessor["count"] == count
        assert accessor["componentType"] == component
        start = view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
        return struct.iter_unpack(fmt, binary[start:start + count * struct.calcsize(fmt)])

    spirit = {i for i, joint in enumerate(joints) if doc["nodes"][joint]["name"].startswith(("dragon_", "imugi_"))}
    spirit_vertices = 0
    mixed = 0
    for ids, weights in zip(values("JOINTS_0", 5123, "<4H"), values("WEIGHTS_0", 5126, "<4f")):
        assert max(ids) < len(joints) and min(weights) >= 0 and abs(sum(weights) - 1) < .00001
        mixed += 0 < weights[1] < 1
        spirit_vertices += ids[0] in spirit
    assert mixed > 0
    if spirit:
        dragon, = effects
        assert dragon["attributes"] == attrs and len(spirit) == 12 and spirit_vertices > 0
        return count - spirit_vertices  # The moving dragon casts no shadow on the idle costume.
    if names & {"phoenix_cross", "jade_gust", "ice_wave", "red_tiger", "crimson_bolt"}:
        wave, = effects
        assert wave["attributes"] == attrs and doc["accessors"][wave["indices"]]["count"] == 6
        assert doc["materials"][wave["material"]]["alphaMode"] == "BLEND"
        return count - 4  # Runtime contact shadows only cover the character.
    assert not effects
    return count


swings = {}
saber_swings = {}


def check_attack(hero, doc, binary, action="Attack"):
    nodes = doc["nodes"]
    parents = {nodes[i]["name"]: n["name"] for n in nodes for i in n.get("children", [])}
    clip = next(a for a in doc["animations"] if a["name"] == action)

    def samples(joint, path):
        channel, = [c for c in clip["channels"] if c["target"]["path"] == path
                    and nodes[c["target"]["node"]]["name"] == joint]
        accessor = doc["accessors"][clip["samplers"][channel["sampler"]]["output"]]
        view = doc["bufferViews"][accessor["bufferView"]]
        start = view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
        assert accessor["componentType"] == 5126 and accessor["count"] == 17
        fmt = "<4f" if path == "rotation" else "<3f"
        step = view.get("byteStride", struct.calcsize(fmt))
        keys = [struct.unpack_from(fmt, binary, start + i * step) for i in range(17)]
        assert keys[0] == keys[-1]
        return keys

    if hero == dong:
        assert parents["club_R"] == "wrist_R"
        for part in ("shoulder_R", "elbow_R", "wrist_R", "torso"):
            turns = samples(part, "rotation")
            assert math.dist(turns[8], turns[12]) > .12, (action, part)
        hips = samples("hips", "translation")
        assert (hips[8][1] - hips[12][1] > .13) == (action == "Aftershock")
        return
    if hero == boss:
        side = "L" if action == "ThrowLeft" else "R"
        other = "R" if side == "L" else "L"
        assert parents["wrist_" + side] == "elbow_" + side
        for part in ("fingers", "thumb"):
            assert parents[part + "_" + side] == "wrist_" + side
        for part in ("shoulder", "elbow", "wrist", "fingers"):
            joint = samples(part + "_" + side, "rotation")
            assert math.dist(joint[4], joint[8]) > .08, (action, part)
        passive = samples("elbow_" + other, "rotation")
        assert math.dist(passive[4], passive[8]) < .05
    if hero in ("char-guan-yu", "char-zhang-fei"):
        prefix = "dragon" if hero == "char-guan-yu" else "imugi"
        assert parents["wrist_L"] == parents["wrist_R"] == "pole"
        pole = next(n for n in nodes if n["name"] == "pole")
        assert pole.get("scale", [1, 1, 1]) == [1, 1, 1]
        # Both polearms are visible at full size for the complete set of clips.
        for action in doc["animations"]:
            assert not any(c["target"]["path"] == "scale" and nodes[c["target"]["node"]]["name"] == "pole"
                           for c in action["channels"])
        # The grip changes angle through the cut without spinning the entire character.
        assert parents[f"{prefix}_head"] == parents[f"{prefix}_coil_11"] == "root"
        head = samples(f"{prefix}_head", "scale")
        tail = samples(f"{prefix}_coil_11", "scale")
        assert max(head[6] + head[15] + tail[8]) < .01
        assert min(head[8]) > 1 and min(tail[13]) > 1
        flight = samples(f"{prefix}_head", "translation")
        assert math.dist(flight[7], flight[13]) > 1
        swings[hero] = [samples(name, "rotation") for name in
                        ("root", "hips", "torso", "shoulder_L", "shoulder_R", "elbow_L", "elbow_R", "pole")]
        swings[hero].append(samples("pole", "translation"))
        grip = samples("pole", "rotation")
        assert grip[4][2] > .05 and grip[9][2] < -.45
        assert all(abs(q[3]) > .9 for q in samples("root", "rotation"))
        for joint in ("elbow_L", "elbow_R"):
            positions = samples(joint, "translation")
            assert math.dist(positions[4], positions[9]) > .01
    if hero == "char-zhao-yun":
        assert parents["wrist_R"] == "elbow_R" and parents["pole"] == "root"
        # The free arm hangs from shoulder to hip, including during the release.
        assert parents["elbow_L"] == "shoulder_L" and parents["wrist_L"] == "elbow_L"
        for name in ("elbow_L", "wrist_L"):
            x, y, z = next(n["translation"] for n in nodes if n["name"] == name)
            assert -y > math.hypot(x, z)
        assert all(abs(q[3]) > .99 for q in samples("shoulder_L", "rotation"))
        flight = samples("pole", "translation")
        assert flight[10][2] - flight[6][2] > 1
        size = samples("pole", "scale")
        assert min(size[6]) == min(size[16]) == 1 and max(size[12] + size[13]) < .01
    if hero == "char-lu-bu":
        assert parents["halberd_R"] == "wrist_R" and parents["crimson_bolt"] == "root"
        for joint in ("shoulder_R", "wrist_R", "elbow_R", "plume"):
            turns = samples(joint, "rotation")
            assert math.dist(turns[4], turns[11]) > .035, joint
        scale = samples("crimson_bolt", "scale")
        assert max(scale[7] + scale[15]) < .01 and min(scale[8]) > 1
        flight = samples("crimson_bolt", "translation")
        assert 1.1 < flight[8][2] < 1.2 and flight[13][2] - flight[8][2] > 1
    if hero in ("char-cao-cao", "char-sun-jian"):
        wave = "red_tiger" if hero == "char-sun-jian" else "ice_wave"
        assert parents["sword_R"] == "wrist_R" and parents[wave] == "root"
        arm = ("shoulder_R", "elbow_R", "wrist_R")
        saber_swings[hero] = [samples(joint, "rotation") for joint in arm]
        for joint, turns in zip(arm, saber_swings[hero]):
            assert math.dist(turns[4], turns[8]) > .14, joint
        if hero == "char-cao-cao":
            turns = samples("sword_R", "rotation")
            assert math.dist(turns[4], turns[8]) > .14
        else:
            # Express the mesh's local tip and silver edge in character space (+Z forward).
            chain = [samples(joint, "rotation") for joint in
                     ("sword_R", "wrist_R", "elbow_R", "shoulder_R", "torso", "hips")]
            def direction(frame, a, b, c):
                for x, y, z, w in frame:
                    u, v, t = 2*(y*c-z*b), 2*(z*a-x*c), 2*(x*b-y*a)
                    a, b, c = a+w*u+y*t-z*v, b+w*v+z*u-x*t, c+w*t+x*v-y*u
                return a, b, c

            # The grip compensates for the wrist turn. Measure the visible arc of the tip.
            tips = [direction(frame, -.13, 1, 0) for frame in zip(*chain)]
            assert math.dist(tips[4], tips[8]) > .6 and tips[8][2] > .7
            assert min(tip[2] for tip in tips) > .5
            assert all(direction(frame, 1, 0, 0)[2] > .4 for frame in zip(*chain))
        scale = samples(wave, "scale")
        assert max(scale[7] + scale[15]) < .01 and min(scale[8]) > 1
        flight = samples(wave, "translation")
        assert flight[13][2] - flight[8][2] > 1
    if hero == "char-zhuge-liang":
        assert parents["fan_R"] == "wrist_R" and parents["jade_gust"] == "root"
        for side in ("R", "L"):
            for child, parent in (("palm", "wrist"), ("thumb", "palm"), ("fingers", "palm"), ("tips", "fingers")):
                assert parents[child + "_" + side] == parent + "_" + side
        # The extended rest arms now bend at the elbow. Measure the wrist's
        # sweep in torso space so yaw and quaternion sign don't skew the result.
        shoulder, elbow, wrist = [samples(name + "_R", "rotation") for name in ("shoulder", "elbow", "wrist")]

        def roll(frame):
            x, y, z, w = shoulder[frame]
            for a, b, c, d in (elbow[frame], wrist[frame]):
                x, y, z, w = (w*a + x*d + y*c - z*b, w*b - x*c + y*d + z*a,
                              w*c + x*b - y*a + z*d, w*d - x*a - y*b - z*c)
            return 2 * (w*z + x*y)

        assert roll(4) > .4 and roll(8) < -.75
        assert math.dist(wrist[4], wrist[8]) > .45
        assert math.dist(samples("fan_R", "rotation")[4], samples("fan_R", "rotation")[10]) > .1
        flight = samples("jade_gust", "translation")
        size = samples("jade_gust", "scale")
        assert flight[6] == flight[8] and flight[13][2] - flight[8][2] > 1
        assert max(size[6] + size[15]) < .01 and min(size[9]) > 1
    if hero == "char-liu-bei":
        for side, sign in (("R", -1), ("L", 1)):
            assert parents[f"sword_{side}"] == f"wrist_{side}"
            # Both wrists turn inward together and hold through release.
            wrist = samples(f"wrist_{side}", "rotation")
            assert all(sign * 2 * q[2] * q[3] > .5 for q in wrist[6:10])
        assert parents["phoenix_cross"] == "root"
        flight = samples("phoenix_cross", "translation")
        size = samples("phoenix_cross", "scale")
        assert flight[6] == flight[8] and flight[13][2] - flight[8][2] > 1
        assert max(size[6] + size[15]) < .01 and min(size[9]) > 1


assert set(heroes) <= clips.keys() and (models / "roster.webp").is_file()
for hero in heroes:
    for key in (hero, "face-" + hero[5:]):
        base = key if key == hero else "ui-" + key
        normal = (root / (base + ".png")).read_bytes()
        gold = (root / ("ui-gold-" + key + ".png")).read_bytes()
        assert gold != normal and gold[16:24] == normal[16:24]
    faces = [(root / f"{hero}-face{i}.png").read_bytes() for i in (0, 1)]
    assert faces[0] != faces[1]
    assert all(struct.unpack_from(">II", f, 16) == (800, 720) for f in faces)
    glb = (models / f"{hero}.glb").read_bytes()
    magic, version, size, length, chunk = struct.unpack_from("<4sIII4s", glb)
    assert (magic, version, size, chunk) == (b"glTF", 2, len(glb), b"JSON")
    doc = json.loads(glb[20:20 + length])
    assert [a["name"] for a in doc["animations"]] == ["Idle", "Run", "Attack"]
    assert "bufferView" in doc["images"][0]
    if hero in rigged:
        binary = memoryview(glb)[28 + length:]
        total = check_skin(doc, binary)
        check_attack(hero, doc, binary)
        if hero == "char-zhao-yun":
            # Bind pose in metres, including the hair, cloak and held prop.
            position = doc["meshes"][0]["primitives"][0]["attributes"]["POSITION"]
            bounds = doc["accessors"][position]
            low, high = bounds["min"], bounds["max"]
            assert .75 < high[0] - low[0] < .86 and 1.20 < high[1] - low[1] < 1.30
            assert abs(low[1]) < .01
    else:
        assert len(doc["meshes"]) == len(clips[hero])
        total = sum(doc["accessors"][prim["attributes"]["POSITION"]]["count"]
                    for mesh in doc["meshes"] for prim in mesh["primitives"])
    ao_key = "guan" if hero == "char-guan-yu" else hero
    ao = (root / (ao_key + "-ao.bin")).read_bytes()
    assert (root / ("ui-face-" + hero[5:] + ".png")).exists()
    assert len(ao) == total and min(ao) < max(ao)
    for animation in doc["animations"]:
        targets = {doc["nodes"][c["target"]["node"]]["name"] for c in animation["channels"]}
        assert {"head", "torso", "hips"} <= targets
        if hero in rigged:
            assert {"cape", "hem", "shoulder_L", "shoulder_R", "elbow_L", "elbow_R"} <= targets
        if hero == "char-liu-bei":
            assert {"ponytail", "plume", "cape", "wrist_R", "wrist_L", "sword_R", "sword_L", "elbow_R"} <= targets
        if hero == "char-zhao-yun":
            assert {"cape", "plume", "wrist_L", "pole"} <= targets
        for sampler in animation["samplers"]:
            assert all(doc["accessors"][sampler[k]]["count"] == 17 for k in ("input", "output"))
def check_court_variant(hero, variant):
    glb = (models / f"{hero}-{variant}.glb").read_bytes()
    length, = struct.unpack_from("<I", glb, 12)
    doc = json.loads(glb[20:20 + length])
    binary = memoryview(glb)[28 + length:]
    count = check_skin(doc, binary)
    if variant == "gold":
        assert count == (root / f"{hero}-ao.bin").stat().st_size
        check_attack(hero, doc, binary)
    else:
        assert not doc.get("animations")
        nodes = {n["name"]: n for n in doc["nodes"] if "name" in n}
        assert not nodes.keys() & {"halberd_R", "fan_R", "jade_gust", "sword_R", "ice_wave", "red_tiger", "crimson_bolt"}
        for side, direction in (("R", -1), ("L", 1)):
            for part in ("elbow", "wrist", "palm", "fingers", "tips"):
                node = nodes[part + "_" + side]
                x, y, z = node.get("translation", [0, 0, 0])
                assert x * direction >= 0 and abs(y) < .005 and abs(z) < .005
                assert node.get("rotation", [0, 0, 0, 1]) == [0, 0, 0, 1]
        pos = doc["meshes"][0]["primitives"][0]["attributes"]["POSITION"]
        lo, hi = (doc["accessors"][pos][k] for k in ("min", "max"))
        assert abs(lo[0] + hi[0]) < .01 and .74 < (hi[0] - lo[0]) / (hi[1] - lo[1]) < .77
for hero in ("char-zhuge-liang", "char-cao-cao", "char-sun-jian", "char-lu-bu"):
    for variant in ("tpose", "gold"):
        check_court_variant(hero, variant)
print("Zhuge Liang, Cao Cao, Sun Jian and Lu Bu open-hand T-poses, finger rigs and golden casts verified")
assert saber_swings["char-cao-cao"] == saber_swings["char-sun-jian"]
glb = (models / f"{dong}.glb").read_bytes()
length, = struct.unpack_from("<I", glb, 12)
doc = json.loads(glb[20:20 + length])
binary = memoryview(glb)[28 + length:]
assert [a["name"] for a in doc["animations"]] == ["Idle", "Run", "FrontSlam", "Aftershock"]
assert check_skin(doc, binary) == (root / f"{dong}-ao.bin").stat().st_size
for action in ("FrontSlam", "Aftershock"):
    check_attack(dong, doc, binary, action)
print("Dong Zhuo's rig, held club and both impacts verified")
assert boss in clips
assert (root / f"{boss}.png").read_bytes() != (root / f"ui-gold-{boss}.png").read_bytes()
assert (root / f"{boss}-face0.png").read_bytes() != (root / f"{boss}-face1.png").read_bytes()
for variant in (boss, boss + "-gold"):
    glb = (models / f"{variant}.glb").read_bytes()
    length, = struct.unpack_from("<I", glb, 12)
    doc = json.loads(glb[20:20 + length])
    binary = memoryview(glb)[28 + length:]
    assert [a["name"] for a in doc["animations"]] == ["Idle", "Run", "ThrowLeft", "ThrowRight"]
    assert check_skin(doc, binary) == (root / f"{boss}-ao.bin").stat().st_size
    for action in ("ThrowLeft", "ThrowRight"):
        check_attack(boss, doc, binary, action)
print("Zhang Jiao's two palettes, skinned body and separate left/right casts verified")
guan, zhang = swings["char-guan-yu"], swings["char-zhang-fei"]
assert guan[:-1] == zhang[:-1]
# Translation is in metres and incorporates the general's body scale.
ratio = math.hypot(*zhang[-1][0]) / math.hypot(*guan[-1][0])
for g, z in zip(guan[-1], zhang[-1]):
    assert math.dist([value * ratio for value in g], z) < 1e-6
prop = (models / "serpent-spear.glb").read_bytes()
length, = struct.unpack_from("<I", prop, 12)
spear = json.loads(prop[20:20 + length])
assert spear["nodes"][0]["name"] == "serpent-spear"
assert len(spear["meshes"]) == 1 and "COLOR_0" in spear["meshes"][0]["primitives"][0]["attributes"]
print("8 SD heroes, 8 skinned armatures, 16 expression maps and 24 portable animation clips verified")

interface = " ".join((source / name).read_text() for name in ("Campaign.cpp", "Content.inl"))
art = set(re.findall(r'"((?:icon|ui)-[a-z0-9-]+)"', interface))
assert {"ui-talisman", "ui-talisman-gold"} <= art
assert {"ui-garden", "ui-scroll", "ui-hud", "ui-blessing"} <= art
assert {"ui-map-garden", "ui-map-keep", "ui-padlock"} <= art
assert {"ui-banner-shu", "ui-banner-wei", "ui-banner-wu", "ui-banner-independent"} <= art
assert {"ui-smoke-flash", "ui-smoke-puff", "ui-smoke-wisp"} <= art
assert {"ui-ult-jade", "ui-ult-roar", "ui-ult-rupture", "ui-ult-petal", "ui-ult-lance"} <= art
choices = {key for key in art if key.startswith("ui-choice-")}
assert len(choices) == 17 and {"ui-choice-sky-halberd", "ui-choice-tiger-saber", "ui-choice-heal", "ui-choice-feather-fan", "ui-choice-seven-star-sword"} <= choices
assert {"ui-wind-gust", "ui-wind-leaf", "ui-ult-vortex"} <= art
assert all(f"ui-tiger-{face}{i}" in art for face in ("", "left-") for i in range(8))
for effect in ("bolt", "storm", "ice"):
    frames = [f"ui-{effect}-{i}" for i in range(8)]
    assert set(frames) <= art and len({(root / f"{f}.png").read_bytes() for f in frames}) == 8
assert {"ui-ult-glacier", "ui-ult-rime", "icon-glacial-star-blade", "icon-ultimate-cao-cao"} <= art
assert all(f"ui-ult-gate-{i}" in art for i in range(8))
for key in choices:
    with (root / f"{key}.png").open("rb") as badge:
        assert struct.unpack(">II", badge.read(24)[16:24]) == (432, 240), key
for key in art:
    assert (root / f"{key}.png").stat().st_size > 0, key
print(f"{len(art)} interface images, eight portrait buttons and all contact shadows verified")
