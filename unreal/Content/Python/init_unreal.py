"""First editor launch creates one instancing material and imports the local audio."""
import os
import unreal as ue

root = "/Game/Generated"
tools = ue.AssetToolsHelpers.get_asset_tools()
assets = ue.EditorAssetLibrary
lib = ue.MaterialEditingLibrary


def make_material():
    name = "M_EW"
    if assets.does_asset_exist(root + "/" + name):
        return
    mat = tools.create_asset(name, root, ue.Material, ue.MaterialFactoryNew())
    mat.set_editor_property("shading_model", ue.MaterialShadingModel.MSM_UNLIT)
    mat.set_editor_property("two_sided", True)
    mat.set_editor_property("blend_mode", ue.BlendMode.BLEND_MASKED)
    mat.set_editor_property("used_with_instanced_static_meshes", True)
    create = lib.create_material_expression
    vertex = create(mat, ue.MaterialExpressionVertexColor, -760, -230)
    tex = create(mat, ue.MaterialExpressionTextureSampleParameter2D, -760, 0)
    tex.set_editor_property("parameter_name", "Albedo")
    tex.set_editor_property("texture", ue.load_asset("/Engine/EngineResources/WhiteSquareTexture"))
    mul = create(mat, ue.MaterialExpressionMultiply, -350, -80)
    lib.connect_material_expressions(vertex, "", mul, "A")
    lib.connect_material_expressions(tex, "RGB", mul, "B")
    lib.connect_material_property(mul, "", ue.MaterialProperty.MP_EMISSIVE_COLOR)
    lib.connect_material_property(tex, "A", ue.MaterialProperty.MP_OPACITY_MASK)
    lib.recompile_material(mat)
    assets.save_loaded_asset(mat)


def audio():
    for name in ("battle", "boss", "select", "reward", "hit", "smoke", "slam"):
        path = root + "/" + name
        source = ue.Paths.convert_relative_path_to_full(os.path.join(ue.Paths.project_content_dir(), "Runtime", name + ".wav"))
        if assets.does_asset_exist(path) or not os.path.isfile(source):
            continue
        task = ue.AssetImportTask()
        task.set_editor_property("filename", source)
        task.set_editor_property("destination_path", root)
        task.set_editor_property("automated", True)
        task.set_editor_property("save", True)
        tools.import_asset_tasks([task])
        sound = ue.load_asset(path)
        if sound and name in ("battle", "boss"):
            sound.set_editor_property("looping", True)
            assets.save_loaded_asset(sound)



make_material()
audio()
