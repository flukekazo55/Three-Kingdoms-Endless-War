"""Open isolated exports in a clean Blender process and exercise each armature."""
from pathlib import Path
from runpy import run_path
import sys

project = Path(__file__).resolve().parent.parent
build = run_path(str(project / "Tools/armatures.py"))["build"]
heroes = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
refit = "--sd3" in heroes
if refit:
    heroes.remove("--sd3")
output = project / "Models" / ("SD3" if refit else "SD2")
folders = sorted(p for p in output.iterdir() if p.is_dir() and (not heroes or p.name in heroes))
if len(folders) != (len(heroes) or (4 if refit else 8)):
    raise RuntimeError("Missing preview character folder")
for folder in folders:
    if not (folder / f"char-{folder.name}.glb").is_file():
        raise RuntimeError(f"Missing preview skin for {folder.name}")
    build.__globals__["MODELS"] = folder
    build(folder.name)

