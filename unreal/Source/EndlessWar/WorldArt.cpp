#include "WorldArt.h"
#include "Campaign.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "Engine/Texture2D.h"
#include "GameFramework/Actor.h"
#include "ImageUtils.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "MeshDescription.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "StaticMeshAttributes.h"

static FString RuntimeFile(const FString &Name)
{
    return FPaths::ProjectContentDir() / TEXT("Runtime") / Name;
}
FWorldArt::FWorldArt(AActor &InOwner)
    : Owner(InOwner), Material(LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Generated/M_EW.M_EW")))
{
}
UTexture2D *FWorldArt::Texture(const FString &Key)
{
    auto &Cached = Textures.FindOrAdd(Key);
    if (!Cached.IsValid())
    {
        TArray<uint8> Data;
        if (FFileHelper::LoadFileToArray(Data, *RuntimeFile(Key + TEXT(".png"))))
            Cached.Reset(FImageUtils::ImportBufferAsTexture2D(Data));
    }
    return Cached.Get();
}

// EWM v1: 5 float header, 11 floats per vertex, triangle indices and 10 floats per pose.
FWorldArt::FBatch *FWorldArt::Load(const FString &Key, const FString &MeshName, const FString &Image,
                                  const TArray<uint8> *Palette)
{
    if (auto *Existing = Batches.Find(Key))
        return Existing->Get();
    if (!Ready())
        return nullptr;
    TArray<uint8> Bytes;
    if (!FFileHelper::LoadFileToArray(Bytes, *RuntimeFile(MeshName + TEXT(".ewm"))) || Bytes.Num() < 20)
        return nullptr;
    const float *Data = reinterpret_cast<const float *>(Bytes.GetData());
    if (Data[0] != 0x4557)
        return nullptr;
    const int32 N = int32(Data[1]), I = int32(Data[2]), P = int32(Data[3]);
    if (N <= 0 || N > 500000 || I < 3 || I > 1500000 || I % 3 || (P != 0 && P != 48 && P != 64) ||
        Bytes.Num() != 4 * (5 + 11 * N + I + 10 * P))
        return nullptr;
    const uint8 *RGB = Palette && Palette->Num() == 3 * N ? Palette->GetData() : nullptr;
    FMeshDescription Desc;
    FStaticMeshAttributes Attr(Desc);
    Attr.Register();
    auto Positions = Attr.GetVertexPositions();
    auto Normals = Attr.GetVertexInstanceNormals();
    auto Colors = Attr.GetVertexInstanceColors();
    auto UVs = Attr.GetVertexInstanceUVs();
    UVs.SetNumChannels(1);
    auto Tangents = Attr.GetVertexInstanceTangents();
    auto Signs = Attr.GetVertexInstanceBinormalSigns();
    FPolygonGroupID Section = Desc.CreatePolygonGroup();
    Attr.GetPolygonGroupMaterialSlotNames()[Section] = FName(TEXT("Surface"));
    TArray<FVertexInstanceID> Vertices;
    Vertices.Reserve(N);
    for (int32 V = 0; V < N; ++V)
    {
        const float *A = Data + 5 + 11 * V;
        FVertexID Id = Desc.CreateVertex();
        Positions[Id] = FVector3f(A[0], A[1], A[2]);
        FVertexInstanceID Inst = Desc.CreateVertexInstance(Id);
        Vertices.Add(Inst);
        Normals[Inst] = FVector3f(A[3], A[4], A[5]);
        FVector3f Normal = Normals[Inst], Tangent, Other;
        Normal.FindBestAxisVectors(Tangent, Other);
        Tangents[Inst] = Tangent;
        Signs[Inst] = 1.f;
        UVs.Set(Inst, 0, FVector2f(A[6], A[7]));
        Colors[Inst] = RGB ? FVector4f(RGB[3 * V] / 255.f, RGB[3 * V + 1] / 255.f, RGB[3 * V + 2] / 255.f, 1)
                           : FVector4f(A[8], A[9], A[10], 1);
    }
    const float *Indices = Data + 5 + 11 * N;
    TArray<FVertexInstanceID> Tri;
    Tri.Reserve(3);
    for (int32 J = 0; J < I; J += 3)
    {
        Tri.Reset();
        for (int32 K = 0; K < 3; ++K)
        {
            int32 Index = int32(Indices[J + K]);
            if (!Vertices.IsValidIndex(Index))
                return nullptr;
            Tri.Add(Vertices[Index]);
        }
        if (Tri[0] != Tri[1] && Tri[0] != Tri[2] && Tri[1] != Tri[2])
            Desc.CreateTriangle(Section, Tri);
    }
    UStaticMesh *Mesh = NewObject<UStaticMesh>(&Owner);
    Mesh->GetStaticMaterials().Add(FStaticMaterial(Material.Get(), FName(TEXT("Surface"))));
    TArray<const FMeshDescription *> Sources{&Desc};
    UStaticMesh::FBuildMeshDescriptionsParams Params;
    Params.bBuildSimpleCollision = false;
    Params.bFastBuild = true;
    if (!Mesh->BuildFromMeshDescriptions(Sources, Params))
        return nullptr;
    auto Batch = MakeShared<FBatch>();
    auto *Component = NewObject<UInstancedStaticMeshComponent>(&Owner);
    Owner.AddInstanceComponent(Component);
    Component->SetMobility(EComponentMobility::Movable);
    Component->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    Component->SetCanEverAffectNavigation(false);
    Component->SetCastShadow(false);
    Component->SetStaticMesh(Mesh);
    Batch->bHasFace = P && Data[4] != 0;
    if (!Image.IsEmpty() && Data[4] != 0)
    {
        auto *MID = UMaterialInstanceDynamic::Create(Material.Get(), Component);
        MID->SetTextureParameterValue(TEXT("Albedo"), Texture(Image));
        Component->SetMaterial(0, MID);
    }
    Component->RegisterComponent();
    Batch->Mesh = Component;
    for (int32 J = 0; J < P; J++)
    {
        const float *A = Indices + I + 10 * J;
        Batch->Poses.Emplace(FQuat(A[3], A[4], A[5], A[6]).GetNormalized(), FVector(A[0], A[1], A[2]),
                             FVector(A[7], A[8], A[9]));
    }
    Batches.Add(Key, Batch);
    return Batch.Get();
}
void FWorldArt::Begin()
{
    for (auto &Pair : Batches)
        Pair.Value->Instances.Reset();
}
void FWorldArt::Place(const FString &Key, const FString &Mesh, const FString &Image, FTransform Transform)
{
    if (auto *B = Load(Key, Mesh, Image))
        B->Instances.Add(Transform);
}
void FWorldArt::Unit(const FString &Key, int32 Clip, double Phase, FTransform Root, bool bSmile, bool bGolden)
{
    auto &Parts = bGolden ? Rigs.FindOrAdd(Key + TEXT("-gold")) : Rigs.FindOrAdd(Key);
    if (Parts.IsEmpty())
    {
        for (int32 I = 0; I < 32; I++)
        {
            FString Part = Key + FString::Printf(TEXT("-%d"), I);
            // Only hair-bearing parts have an alternate palette. Share the face and all other batches.
            TArray<uint8> Palette;
            if (bGolden)
            {
                const FString Path = RuntimeFile(Part + TEXT(".rgb"));
                if (FPaths::FileExists(Path))
                    FFileHelper::LoadFileToArray(Palette, *Path);
            }
            auto *Batch = Palette.IsEmpty() ? Load(Part, Part, Key + TEXT("-face0"))
                                            : Load(Part + TEXT("-gold"), Part, TEXT(""), &Palette);
            if (!Batch || Batch->Poses.Num() != (Key.StartsWith(TEXT("boss-")) ? 64 : 48))
                break;
            Parts.Add(Batch);
        }
    }
    double Frame = FMath::Frac(Phase) * 16;
    int32 A = FMath::FloorToInt(Frame), B = Clip >= 2 ? FMath::Min(A + 1, 15) : (A + 1) % 16;
    for (auto *Batch : Parts)
    {
        FTransform Pose;
        Pose.Blend(Batch->Poses[Clip * 16 + A], Batch->Poses[Clip * 16 + B], float(Frame - A));
        Batch->Instances.Add(Pose * Root);
        if (Batch->bHasFace && Batch->bSmile != bSmile)
        {
            Batch->bSmile = bSmile;
            if (auto *MID = Cast<UMaterialInstanceDynamic>(Batch->Mesh->GetMaterial(0)))
                MID->SetTextureParameterValue(TEXT("Albedo"),
                                              Texture(Key + (bSmile ? TEXT("-face1") : TEXT("-face0"))));
        }
    }
}
void FWorldArt::Menu(const char *Key, double Time, double AttackAge, double Yaw)
{
    FRotator Camera(-46.8, 0, 0);
    FVector Up = Camera.RotateVector(FVector::UpVector);
    Place(TEXT("ui-garden"), TEXT("floor"), TEXT("ui-garden"),
          FTransform(FRotator(43.2, 0, 0), Camera.Vector() * 600, FVector(600, 1280 / 1.2, 1)));
    double T = FMath::Fmod(Time, 4.5), Nod = T < .68 ? FMath::Sin(T * ew::pi / .68) : 0;
    FRotator Facing(-42 + 4 * Nod, Yaw + 9 - 7 * FMath::Sin(Time * 1.6), 2 * Nod);
    if (AttackAge < .52 && FCStringAnsi::Strcmp(Key, "char-zhao-yun") == 0)
    {
        double Frame = AttackAge * 16 / .52;
        Facing.Yaw -= 47 * (FMath::SmoothStep(0., 4., Frame) - FMath::SmoothStep(12., 15., Frame));
    }
    Unit(UTF8_TO_TCHAR(Key), AttackAge < .52 ? 2 : 0, AttackAge < .52 ? AttackAge / .52 : Time * .52,
         FTransform(Facing, FVector(0, -226, 0) - Up * (134 - 6 * Nod), FVector(2.48)),
         (T > 2.4 && T < 3.04) || (T > 4 && T < 4.12));
}
void FWorldArt::Stage(const ew::Game &G)
{
    auto Pos = [&](double X, double Y, double Z = 0) { return FVector(G.p.y - Y, X - G.p.x, Z); };
    auto Visible = [&](double X, double Y) { return FMath::Abs(X - G.p.x) < 850 && FMath::Abs(Y - G.p.y) < 900; };
    if (G.stage.extent)
    {
        const double Width = ew::data::fortGroundSize;
        Place(TEXT("terrain-luoyang"), TEXT("floor"), TEXT("terrain-luoyang"),
              FTransform(FQuat::Identity, Pos(0, 0), FVector(Width, Width, 1)));
    }
    else
    {
        int32 CX = FMath::FloorToInt(G.p.x / 1024), CY = FMath::FloorToInt(G.p.y / 1024);
        for (int32 I = CX - 1; I <= CX + 1; ++I)
            for (int32 J = CY - 1; J <= CY + 1; ++J)
            {
                bool Inside = I >= -2 && I < 2 && J >= -2 && J < 2;
                FString K = Inside ? FString::Printf(TEXT("terrain-taoyuan-%d-%d"), I, J) : TEXT("meadow");
                Place(K, TEXT("floor"), K,
                      FTransform(FQuat::Identity, Pos((I + .5) * 1024, (J + .5) * 1024), FVector(1024, 1024, 1)));
                if (!Inside)
                {
                    FRandomStream Stream(int32(uint32(I) * 73856093u ^ uint32(J) * 19349663u));
                    for (int K2 = 0; K2 < 5; K2++)
                    {
                        const TCHAR *Tree = K2 % 2 ? TEXT("pine") : TEXT("peach");
                        double X = I * 1024 + Stream.FRandRange(80, 940), Y = J * 1024 + Stream.FRandRange(80, 940);
                        if (Visible(X, Y))
                            Place(Tree, Tree, TEXT(""), FTransform(FQuat::Identity, Pos(X, Y), FVector(50)));
                    }
                }
            }
        if (Visible(0, 0))
            Place(TEXT("plaza"), TEXT("floor"), TEXT("plaza"),
                  FTransform(FQuat::Identity, Pos(0, 0, .4), FVector(640, 1024, 1)));
    }
    for (const auto &L : G.stage.landmarks)
    {
        if (!Visible(L.x, L.y))
            continue;
        FString K = UTF8_TO_TCHAR(L.key);
        FVector P = Pos(L.x, L.y);
        if (FMath::Abs(P.Y) < 125 && P.X < 0 && P.X > -185)
            continue;
        Place(K, K, TEXT(""), FTransform(FQuat::Identity, P, FVector(50, L.flip ? -50 : 50, 50)));
    }
    for (int32 I = 0; I < int32(G.stage.pads.size()); I++)
    {
        auto Q = G.stage.pads[I];
        FVector P = Pos(Q.x, Q.y - 46);
        if (Visible(Q.x, Q.y) && !(FMath::Abs(P.Y) < 130 && P.X < 0 && P.X > -210))
            Place(TEXT("inn"), TEXT("inn"), TEXT(""),
                  FTransform(FQuat::Identity, P, FVector(50, 50, G.inns[I].rebuild > 0 ? 12 : 50)));
    }
    for (const auto &E : G.enemies)
    {
        FVector P = Pos(E.p.x, E.p.y);
        if (FMath::Abs(P.X) > 540 || FMath::Abs(P.Y) > 640)
            continue;
        const auto &Def = ew::data::foes[E.type];
        double Yaw = FMath::RadiansToDegrees(FMath::Atan2(P.Y, P.X));
        if (E.slamming())
            Yaw = FMath::RadiansToDegrees(E.castAngle) - 90;
        const bool Casting = Def.boss && E.clipAge() < ew::throwDuration;
        const int32 EnemyClip = Casting ? (E.secondClip() ? 3 : 2) : 1;
        const double EnemyPhase = Casting ? E.clipAge() / ew::throwDuration : G.elapsed * Def.speed / 72 + E.slot * .27;
        Unit(UTF8_TO_TCHAR(Def.sprite), EnemyClip, EnemyPhase,
             FTransform(FRotator(0, Yaw, 0), P, FVector(E.flash > 0 ? 1.06 : 1.)),
             Def.boss && FMath::Fmod(G.elapsed, 4.5) < .12, E.golden());
    }
    int32 Clip = G.attackAge < .52 ? 2 : G.moving ? 1 : 0;
    double Phase = Clip == 2 ? G.attackAge / .52 : G.elapsed * (G.moving ? G.stats.moveSpeed / (72 * ew::battleHeroScale) : .52);
    Unit(UTF8_TO_TCHAR(G.hero.sprite), Clip, Phase,
         FTransform(FRotator(0, FMath::RadiansToDegrees(G.poseHeading()) - 90, 0), FVector::ZeroVector,
                    FVector(ew::battleHeroScale)),
         FMath::Fmod(G.elapsed, 4.5) < .12, G.signatureEvolved());
    // The exporter checks that this batch is the hand-held model. Reuse it for every live throw.
    static const FString Spear = TEXT("char-zhao-yun-5");
    if (G.spearReleased())
        if (auto *Held = Batches.Find(Spear))
            (*Held)->Instances.Reset();
    for (const auto &S : G.shots)
    {
        if (S.kind != ew::ShotKind::Spear)
            continue;
        static const FQuat Flight = FQuat(FVector::RightVector, ew::pi / 2) * FQuat(FVector::ForwardVector, 1.263);
        const FQuat Facing(FVector::UpVector, FMath::Atan2(S.vy, S.vx));
        Place(Spear, Spear, TEXT(""), FTransform(Facing * Flight, Pos(S.p.x, S.p.y, 61 * ew::battleHeroScale),
                                                 FVector(1.12 * ew::battleHeroScale)));
    }
}
void FWorldArt::Flush()
{
    for (auto &Pair : Batches)
    {
        auto &B = *Pair.Value;
        int32 Count = B.Instances.Num();
        if (Count == 0 && B.Mesh->GetInstanceCount() == 0)
            continue;
        if (B.Mesh->GetInstanceCount() != Count)
        {
            B.Mesh->ClearInstances();
            if (Count)
                B.Mesh->AddInstances(B.Instances, false, true, false);
        }
        else
            B.Mesh->BatchUpdateInstancesTransforms(0, B.Instances, true, true, true);
    }
}
