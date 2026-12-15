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
assert active == ["guan-yu", "zhang-fei", "liu-bei", "zhao-yun"]
heroes = ["char-" + name for name in active]
clips={}
static=set()
for f in root.glob("*.ewm"):
    # Archived models may still be present after a local roster change.
    if f.stem.startswith("char-") and f.stem.rsplit("-", 1)[0] not in heroes:
        continue
    data=array("f")
    data.frombytes(f.read_bytes())
    tag,n,count,p,face=map(int,data[:5])
    assert tag==0x4557 and n>0 and count%3==0 and p in (0,48)
    assert len(data)==5+11*n+count+p*10 and all(map(math.isfinite,data)),f
    start=5+11*n
    assert min(data[start:start+count])>=0 and max(data[start:start+count])<n
    if not p:
        static.add(f.stem)
        continue
    name,part=f.stem.rsplit("-",1)
    clips.setdefault(name,set()).add(int(part))
    for frame in range(start+count,len(data),10):
        assert abs(sum(x*x for x in data[frame+3:frame+7])-1)<0.0001
    if face:
        assert (root/(name+'-face0.png')).is_file()
        if name.startswith('char-'):
            assert (root/(name+'-face1.png')).is_file()
assert len(clips)==8 and len(static)==12
for name,parts in clips.items():
    assert parts==set(range(len(parts))) and (root/(name+".png")).is_file()
assert len(list(root.glob("terrain-*.png")))==16
for file in ("boss","battle","reward","hit","select"):
    with (root/(file+".wav")).open("rb") as fp:
        assert struct.unpack("4s",fp.read(4))[0]==b"RIFF"
print("8 rigs, 24 clips, 12 static meshes, 16 ground tiles and 5 sounds verified")

models = root.parents[1] / "Models"
rigged = {"char-guan-yu", "char-zhang-fei", "char-zhao-yun", "char-liu-bei"}


def check_skin(doc, binary):
    skin, = doc["skins"]
    joints = skin["joints"]
    names = {doc["nodes"][index]["name"] for index in joints}
    assert len(names) == len(joints) and skin["skeleton"] in joints
    assert {"root", "hips", "torso", "head", "cape", "hem"} <= names
    for side in ("R", "L"):
        assert {f"{part}_{side}" for part in ("shoulder", "elbow", "wrist", "thigh", "shin", "boot")} <= names
    assert all(c["target"]["node"] in joints for clip in doc["animations"] for c in clip["channels"])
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
    if "phoenix_cross" in names:
        wave, = effects
        assert wave["attributes"] == attrs and doc["accessors"][wave["indices"]]["count"] == 6
        assert doc["materials"][wave["material"]]["alphaMode"] == "BLEND"
        return count - 4  # Runtime contact shadows only cover the character.
    assert not effects
    return count


swings = {}


def check_attack(hero, doc, binary):
    nodes = doc["nodes"]
    parents = {nodes[i]["name"]: n["name"] for n in nodes for i in n.get("children", [])}
    clip = next(a for a in doc["animations"] if a["name"] == "Attack")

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
print("4 SD heroes, 4 skinned armatures, 8 expression maps and 12 portable animation clips verified")

interface = " ".join((source / name).read_text() for name in ("Campaign.cpp", "Content.inl"))
art = set(re.findall(r'"((?:icon|ui)-[a-z0-9-]+)"', interface))
assert {"ui-garden", "ui-scroll", "ui-hud", "ui-blessing"} <= art
for key in art:
    assert (root / f"{key}.png").stat().st_size > 0, key
print(f"{len(art)} interface images, four portrait buttons and all contact shadows verified")
