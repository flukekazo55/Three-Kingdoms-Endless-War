"""Verify the grip channels and pack only the four SD 03 characters."""
from pathlib import Path
import json
import struct
import zipfile

root = Path(__file__).resolve().parents[2] / "Models/SD3"
heroes = {"zhuge-liang": ("jade-fan", "fan_R"), "cao-cao": ("seven-star-sword", "sword_R"),
          "sun-jian": ("tiger-dao", "sword_R"), "lu-bu": ("sky-halberd", "halberd_R")}


def verify(file, joint):
    data = file.read_bytes()
    magic, version, size, length = struct.unpack_from("<4sIII", data)
    assert (magic, version, size) == (b"glTF", 2, len(data))
    g = json.loads(data[20:20+length])
    nodes = {n["name"]: i for i, n in enumerate(g["nodes"])}
    assert nodes[joint] in g["nodes"][nodes["palm_R"]]["children"]
    assert nodes["palm_R"] in g["nodes"][nodes["wrist_R"]]["children"]
    assert nodes[joint] in g["skins"][0]["joints"]
    assert [clip["name"] for clip in g["animations"]] == ["Idle", "Run", "Attack"]
    assert all(abs(v) < 1e-5 for v in g["nodes"][nodes[joint]].get("translation", []))
    # Only the halberd slides. Its axis must remain inside the fist on
    # every key, including the matching start and end of the loop.
    slide = 0
    for clip in g["animations"]:
        for track in clip["channels"]:
            if track["target"]["node"] != nodes[joint]:
                continue
            assert joint == "halberd_R" and track["target"]["path"] == "translation"
            accessor = g["accessors"][clip["samplers"][track["sampler"]]["output"]]
            view = g["bufferViews"][accessor["bufferView"]]
            offset = 28 + length + view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
            assert accessor["componentType"] == 5126 and accessor["type"] == "VEC3"
            for i in range(accessor["count"]):
                x, y, z = struct.unpack_from("<3f", data, offset+i*view.get("byteStride", 12))
                assert abs(x) + abs(z) < 1e-5 and 0 <= y < .11
                slide = max(slide, y)
    assert (slide > .09) == (joint == "halberd_R")
    print(file.name, "grip OK")


assets = [root/"index.html"]
for sheet in ("Lineup", "Before-After", "Evolution", "Windup", "Attack", "Weapons"):
    assets.extend(root/(sheet+suffix) for suffix in (".png", ".webp"))
for name, (prop, joint) in heroes.items():
    folder = root/name
    for suffix in (".glb", "-gold.glb"):
        file = folder/("char-"+name+suffix)
        verify(file, joint)
        assets.append(file)
    assets.extend([folder/("char-"+name+".blend"), folder/(prop+".glb"), folder/"preview.html"])
    assets.extend(folder/(pose+".png") for pose in ("front", "turn", "back", "profile", "windup", "strike", "weapon", "evolved", "original"))

package = root/"Four-Heroes-SD3.zip"
with zipfile.ZipFile(package, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=4) as z:
    for asset in assets:
        z.write(asset, Path("SD3")/asset.relative_to(root))
    z.write(Path(__file__).resolve().parents[1]/"docs/SD3.md", "SD3/README.md")
with zipfile.ZipFile(package) as z:
    assert z.testzip() is None
    print(len(z.namelist()), "files,", round(package.stat().st_size/1048576), "MiB")

