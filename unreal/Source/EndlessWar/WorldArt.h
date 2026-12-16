#pragma once
#include "CoreMinimal.h"
#include "Engine/Texture2D.h"
#include "Materials/MaterialInterface.h"
#include "UObject/StrongObjectPtr.h"
#include "War.h"

class UInstancedStaticMeshComponent;
class AActor;

class FWorldArt
{
    struct FBatch
    {
        UInstancedStaticMeshComponent *Mesh = nullptr;
        TArray<FTransform> Poses;
        TArray<FTransform> Instances;
        bool bHasFace = false;
        bool bSmile = false;
    };
    AActor &Owner;
    TStrongObjectPtr<UMaterialInterface> Material;
    TMap<FString, TStrongObjectPtr<UTexture2D>> Textures;
    TMap<FString, TSharedPtr<FBatch>> Batches;
    TMap<FString, TArray<FBatch *>> Rigs;
    FBatch *Load(const FString &Key, const FString &MeshName, const FString &Image, const TArray<uint8> *Palette = nullptr);
    void Place(const FString &Key, const FString &Mesh, const FString &Image, FTransform Transform);
    void Unit(const FString &Key, int32 Clip, double Phase, FTransform Root, bool bSmile, bool bGolden = false);

  public:
    explicit FWorldArt(AActor &InOwner);
    UTexture2D *Texture(const FString &Key);
    bool Ready() const { return Material.IsValid(); }
    void Begin();
    void Menu(const char *Key, double Time, double AttackAge, double Yaw);
    void Stage(const ew::Game &Game);
    void Flush();
};
