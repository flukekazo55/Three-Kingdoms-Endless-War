#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "GameFramework/SaveGame.h"
#include "WarMode.generated.h"

UCLASS()
class ENDLESSWAR_API UWarProfile : public USaveGame
{
    GENERATED_BODY()
  public:
    UPROPERTY(SaveGame) int32 Runs = 0;
    UPROPERTY(SaveGame) int32 Kills = 0;
    UPROPERTY(SaveGame) int32 Wins = 0;
    UPROPERTY(SaveGame) int32 BestSeconds = 0;
    UPROPERTY(SaveGame) int32 Music = 6;
    UPROPERTY(SaveGame) int32 Effects = 8;
};

UCLASS()
class ENDLESSWAR_API AWarMode : public AGameModeBase
{
    GENERATED_BODY()
  public:
    AWarMode();
};

struct FWarView;

UCLASS()
class ENDLESSWAR_API AWarHUD : public AHUD
{
    GENERATED_BODY()
  public:
    virtual void BeginPlay() override;
    virtual void DrawHUD() override;
    virtual void EndPlay(const EEndPlayReason::Type Reason) override;
    UFUNCTION(BlueprintCallable, Category = "Campaign") void SelectGeneral(int32 Index);
    UFUNCTION(BlueprintCallable, Category = "Campaign") void StartRun();
    UFUNCTION(BlueprintCallable, Category = "Campaign") void ChooseUpgrade(int32 Index);
    UFUNCTION(BlueprintCallable, Category = "Campaign") void TriggerUltimate();
    UFUNCTION(BlueprintImplementableEvent, Category = "Campaign") void OnRunEnded(bool bVictory, int32 Defeated);
    UFUNCTION(BlueprintImplementableEvent, Category = "Campaign") void OnLevelUp(int32 Level);

  private:
    TSharedPtr<FWarView> View;
};
