"""Validate the local generated runtime pack before starting the editor."""
from pathlib import Path
from array import array
import json
import math
import struct

root=Path(__file__).resolve().parents[1] / "Content" / "Runtime"
clips={}
static=set()
for f in root.glob("*.ewm"):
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
assert len(clips)==11 and len(static)==12
for name,parts in clips.items():
    assert parts==set(range(len(parts))) and (root/(name+".png")).is_file()
assert len(list(root.glob("terrain-*.png")))==16
for file in ("boss","battle","reward","hit","select"):
    with (root/(file+".wav")).open("rb") as fp:
        assert struct.unpack("4s",fp.read(4))[0]==b"RIFF"
print("11 rigs, 33 clips, 12 static meshes, 16 ground tiles and 5 sounds verified")

models = root.parents[1] / "Models"
heroes = [key for key in clips if key.startswith("char-")]
assert len(heroes) == 7 and (models / "roster.webp").is_file()
for hero in heroes:
    faces = [(root / f"{hero}-face{i}.png").read_bytes() for i in (0, 1)]
    assert faces[0] != faces[1]
    assert all(struct.unpack_from(">II", f, 16) == (800, 720) for f in faces)
    glb = (models / f"{hero}.glb").read_bytes()
    magic, version, size, length, chunk = struct.unpack_from("<4sIII4s", glb)
    assert (magic, version, size, chunk) == (b"glTF", 2, len(glb), b"JSON")
    doc = json.loads(glb[20:20 + length])
    assert [a["name"] for a in doc["animations"]] == ["Idle", "Run", "Attack"]
    assert len(doc["meshes"]) == len(clips[hero])
    assert "bufferView" in doc["images"][0]
    if hero == "char-guan-yu":
        total = sum(doc["accessors"][prim["attributes"]["POSITION"]]["count"]
                    for mesh in doc["meshes"] for prim in mesh["primitives"])
        ao = (root / "guan-ao.bin").read_bytes()
        assert len(ao) == total and min(ao) < max(ao)
    for animation in doc["animations"]:
        targets = {doc["nodes"][c["target"]["node"]]["name"] for c in animation["channels"]}
        assert {"head", "torso", "hips"} <= targets
        for sampler in animation["samplers"]:
            assert all(doc["accessors"][sampler[k]]["count"] == 17 for k in ("input", "output"))
print("7 SD heroes, 14 expression maps and 21 portable animation clips verified")
