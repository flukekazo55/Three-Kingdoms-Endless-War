using UnrealBuildTool;
public class EndlessWarTarget : TargetRules
{
    public EndlessWarTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Game;
        DefaultBuildSettings = BuildSettingsVersion.Latest;
        ExtraModuleNames.Add("EndlessWar");
    }
}
