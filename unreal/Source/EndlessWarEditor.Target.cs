using UnrealBuildTool;
public class EndlessWarEditorTarget : TargetRules
{
    public EndlessWarEditorTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.Latest;
        ExtraModuleNames.Add("EndlessWar");
    }
}
