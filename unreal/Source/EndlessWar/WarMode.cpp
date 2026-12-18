#include "WarMode.h"
#include "Campaign.h"
#include "WorldArt.h"
#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Components/AudioComponent.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/Font.h"
#include "Engine/Texture2D.h"
#include "Engine/World.h"
#include "GameFramework/PlayerController.h"
#include "InputCoreTypes.h"
#include "Kismet/GameplayStatics.h"
#include "Sound/SoundBase.h"
#include "Misc/CoreDelegates.h"

AWarMode::AWarMode()
{
    DefaultPawnClass = nullptr;
    HUDClass = AWarHUD::StaticClass();
}
static constexpr TCHAR SlotName[] = TEXT("EndlessWarProfileV1");
static FLinearColor Tint(int Code, double Alpha = 1)
{
    FLinearColor Color = FLinearColor::FromSRGBColor(FColor((Code >> 16) & 255, (Code >> 8) & 255, Code & 255));
    Color.A = float(Alpha);
    return Color;
}
struct FWarView final : ew::Canvas
{
    AWarHUD &Hud;
    FWorldArt Art;
    ew::Campaign Game;
    TWeakObjectPtr<UAudioComponent> Track;
    FDelegateHandle Background, Inactive;
    bool BossMusic = false, WasDown = false;
    FVector2D Origin = FVector2D::ZeroVector;
    double Scale = 1, Left = 0, Top = 0, MenuTime = 0, MenuYaw = 0, DragYaw = 0;
    bool Turning = false;
    int32 LastSelected = -1, LastKills = 0;
    explicit FWarView(AWarHUD &InHud) : Hud(InHud), Art(InHud)
    {
        Game.nextSeed = uint32(FPlatformTime::Cycles());
        if (auto *Saved = Cast<UWarProfile>(UGameplayStatics::LoadGameFromSlot(SlotName, 0)))
            Game.profile = {Saved->Runs,
                            Saved->Kills,
                            Saved->Wins,
                            Saved->BestSeconds,
                            FMath::Clamp(Saved->Music, 0, 10),
                            FMath::Clamp(Saved->Effects, 0, 10)};
    }
    void Save()
    {
        if (!Game.dirty)
            return;
        auto &Profile = Game.profile;
        auto *Obj = NewObject<UWarProfile>();
        Obj->Runs = Profile.runs;
        Obj->Kills = Profile.kills;
        Obj->Wins = Profile.wins;
        Obj->BestSeconds = Profile.best;
        Obj->Music = Profile.music;
        Obj->Effects = Profile.sound;
        if (UGameplayStatics::SaveGameToSlot(Obj, SlotName, 0))
            Game.dirty = false;
    }
    void Suspend()
    {
        WasDown = false;
        if (Game.run && Game.run->state == ew::State::Playing)
            Game.act(3);
    }
    void box(ew::Rect R, int C, double A) override
    {
        Hud.DrawRect(Tint(C, A), Left + R.x * Scale, Top + R.y * Scale, R.w * Scale, R.h * Scale);
    }
    void image(ew::Rect R, const char *Key, double A, double Radians = 0) override
    {
        FString Name = UTF8_TO_TCHAR(Key);
        if (Art.Ready() && Game.step == ew::MenuStep::General && Name == TEXT("ui-garden"))
            return;
        if (Art.Ready() && !Game.run && Game.step == ew::MenuStep::General && Name.StartsWith(TEXT("char-")))
        {
            Art.Menu(Key, MenuTime, Game.showcase, MenuYaw);
            return;
        }
        if (auto *Tex = Art.Texture(Name))
            Hud.DrawTexture(Tex, Left + R.x * Scale, Top + R.y * Scale, R.w * Scale, R.h * Scale, 0, 0, 1, 1,
                            Tint(0xffffff, A), BLEND_Translucent, 1, false, FMath::RadiansToDegrees(Radians),
                            FVector2D(.5, .5));
    }
    void label(double X, double Y, double Size, int C, const char *Text, bool Center, double MaxWidth = 1100) override
    {
        FString Str = UTF8_TO_TCHAR(Text);
        UFont *Font = GEngine->GetLargeFont();
        float W = 0, H = 0;
        Hud.GetTextSize(Str, W, H, Font, 1.f);

        double S = Scale * FMath::Min(Size / FMath::Max(1.f, H), MaxWidth / FMath::Max(1.f, W));
        float DrawX = float(Left + X * Scale - (Center ? W * S * .5 : 0)), DrawY = float(Top + Y * Scale - H * S * .5);
        if (C == 0xfff2d8 || C == 0xffd791 || C == 0x74edc5)
            Hud.DrawText(Str, Tint(0x090e1c, .75), DrawX + 1, DrawY + 1, Font, S);
        Hud.DrawText(Str, Tint(C), DrawX, DrawY, Font, S);
    }
    void line(double X, double Y, double U, double V, int C, double Width, double Alpha) override
    {
        Hud.DrawLine(Left + X * Scale, Top + Y * Scale, Left + U * Scale, Top + V * Scale, Tint(C, Alpha),
                     Width * Scale);
    }
    void scene(const ew::Game &G, int) override
    {
        if (Art.Ready())
        {
            Art.Stage(G);
            return;
        }
        // An unprepared editor can still play using the generated stills.
        box({0, 0, 1280, 720}, G.stage.extent ? 0x402c42 : 0x426553, 1);
        if (G.stage.extent)
        {
            const double Half = ew::data::fortGroundSize * .5;
            image({640 - (Half + G.p.x) * ew::zoom, 360 - (Half + G.p.y) * .875, 2 * Half * ew::zoom, 2 * Half * .875},
                  "terrain-luoyang", 1);
        }
        for (auto &E : G.enemies)
            image({560 + (E.p.x - G.p.x) * ew::zoom, 274 + (E.p.y - G.p.y) * .875, 160, 100},
                  E.golden() ? "ui-gold-boss-zhang-jiao" : ew::data::foes[E.type].sprite, 1);
        constexpr double size = ew::battleHeroScale;
        const FString Sprite = G.signatureEvolved() ? FString(TEXT("ui-gold-")) + UTF8_TO_TCHAR(G.hero.sprite)
                                                    : FString(UTF8_TO_TCHAR(G.hero.sprite));
        image({640 - 80 * size, 360 - 86 * size, 160 * size, 100 * size}, TCHAR_TO_UTF8(*Sprite), 1);
        for (const auto &S : G.shots)
            if (S.kind == ew::ShotKind::Spear)
                if (auto *Tex = Art.Texture(TEXT("weapon-silver-dragon-spear")))
                {
                    const double X = 640 + (S.p.x - G.p.x) * ew::zoom, Y = 360 + (S.p.y - G.p.y) * .875 - 31 * size;
                    Hud.DrawTexture(Tex, Left + (X - 64 * size) * Scale, Top + (Y - 18 * size) * Scale,
                                    128 * size * Scale, 36 * size * Scale, 0, 0, 1, 1, FLinearColor::White,
                                    BLEND_Translucent, 1, false, FMath::RadiansToDegrees(FMath::Atan2(S.vy * .729, S.vx)),
                                    FVector2D(.5, .5));
                }
        label(640, 171, 18, 0xffffff, "Run the editor asset setup for 3D", true);
    }
    void Sound(const TCHAR *Name)
    {
        if (Game.profile.sound == 0)
            return;
        if (auto *Audio = LoadObject<USoundBase>(nullptr, *FString::Printf(TEXT("/Game/Generated/%s.%s"), Name, Name)))
            UGameplayStatics::PlaySound2D(&Hud, Audio, Game.profile.sound * .1f);
    }
    void Music()
    {
        if (!Game.run)
        {
            if (Track.IsValid())
                Track->Stop();
            Track.Reset();
            return;
        }
        if (!Track.IsValid() || BossMusic != Game.run->bossSpawned)
        {
            if (Track.IsValid())
                Track->Stop();
            BossMusic = Game.run->bossSpawned;
            auto *Song = LoadObject<USoundBase>(nullptr, BossMusic ? TEXT("/Game/Generated/boss.boss")
                                                                   : TEXT("/Game/Generated/battle.battle"));
            if (Song)
                Track = UGameplayStatics::SpawnSound2D(&Hud, Song);
        }
        if (Track.IsValid())
        {
            Track->SetVolumeMultiplier(Game.profile.music * .1f);
            Track->SetPaused(Game.run->state != ew::State::Playing && Game.run->state != ew::State::Choice);
        }
    }
    void Update(APlayerController &PC, double Delta, double W, double H)
    {
        Scale = FMath::Min(W / 1280., H / 720.);
        if (Scale <= 0)
            return;
        Left = (W - 1280 * Scale) / 2;
        Top = (H - 720 * Scale) / 2;
        auto Press = [&](FKey Key) { return PC.WasInputKeyJustPressed(Key); };
        auto Held = [&](FKey Key) { return PC.IsInputKeyDown(Key); };
        if (Press(EKeys::Enter))
            Game.act(Game.run && Game.run->state == ew::State::Paused ? 3 : 1);
        if (Press(EKeys::Escape))
            Game.act(int(Game.run ? ew::Action::Pause : ew::Action::Back));
        if (Press(EKeys::P))
            Game.act(3);
        if (Press(EKeys::SpaceBar))
            Game.act(4);
        if (Press(EKeys::Left))
            Game.act(5);
        if (Press(EKeys::Right))
            Game.act(6);
        if (!Game.run && Press(EKeys::PageUp))
            Game.act(int(ew::Action::StageOne));
        if (!Game.run && Press(EKeys::PageDown))
            Game.act(int(ew::Action::StageTwo));
        if (!Game.run && Press(EKeys::Tab))
            Game.act(30 + (Game.tab + 1) % 3);
        FKey Numbers[] = {EKeys::One, EKeys::Two, EKeys::Three, EKeys::Four, EKeys::Five, EKeys::Six, EKeys::Seven,
                          EKeys::Eight};
        static_assert(std::size(ew::data::heroes) <= std::size(Numbers));
        for (int32 I = 0; I < (Game.run ? 3 : int32(std::size(ew::data::heroes))); I++)
            if (Press(Numbers[I]))
                Game.act(int(Game.run ? ew::Action::Pick : ew::Action::Slot) + I);
        double DX = (Held(EKeys::D) || Held(EKeys::Right)) - (Held(EKeys::A) || Held(EKeys::Left));
        double DY = (Held(EKeys::S) || Held(EKeys::Down)) - (Held(EKeys::W) || Held(EKeys::Up));
        float X = 0, Y = 0;
        bool Touch = false;
        PC.GetInputTouchState(ETouchIndex::Touch1, X, Y, Touch);
        bool Down = Touch || (Held(EKeys::LeftMouseButton) && PC.GetMousePosition(X, Y));
        if (Down)
        {
            FVector2D P((X - Left) / Scale, (Y - Top) / Scale);
            if (!WasDown)
            {
                Origin = P;
                Turning = false;
                if (Game.tap(P.X, P.Y))
                    Sound(TEXT("select"));
                else if (!Game.run && Game.step == ew::MenuStep::General && P.X > 45 && P.X < 672 && P.Y > 82 && P.Y < 536)
                {
                    Turning = true;
                    DragYaw = MenuYaw;
                }
            }
            if (Turning && !Game.run)
                MenuYaw = DragYaw - (P.X - Origin.X) * 180. / 210.;
            FVector2D Stick = ((P - Origin) / 65.).GetClampedToMaxSize(1.);
            if (Stick.Size() > .08)
            {
                DX = Stick.X;
                DY = Stick.Y;
            }
        }
        WasDown = Down;
        if (PC.WasInputKeyJustPressed(EKeys::Touch2))
            Game.act(4);
        bool Playing = Game.run && Game.run->state == ew::State::Playing;
        const double PreviousItemCd = Game.run ? Game.run->itemCd : 0;
        const int PreviousSlams = Game.run ? Game.run->slamCount : 0;
        Game.tick(Delta, DX, DY);
        if (Playing && Game.run)
        {
            const auto &G = *Game.run;
            if (G.slamCount > PreviousSlams)
                Sound(TEXT("slam"));
            if (G.itemCd > PreviousItemCd)
                Sound(TEXT("smoke"));
            if (G.state == ew::State::Choice)
            {
                Sound(TEXT("reward"));
                Hud.OnLevelUp(G.level);
            }
            else if (G.state == ew::State::Won || G.state == ew::State::Lost)
                Hud.OnRunEnded(G.state == ew::State::Won, G.kills);
            else if (G.kills > LastKills)
                Sound(TEXT("hit"));
            LastKills = G.kills;
        }
        if (LastSelected != Game.selected || Game.run || Game.step != ew::MenuStep::General)
        {
            MenuTime = MenuYaw = 0;
            Turning = false;
            LastSelected = Game.selected;
        }
        MenuTime += Delta;
        Music();
        Save();
        Art.Begin();
        Game.draw(*this);
        Art.Flush();
    }
};
void AWarHUD::BeginPlay()
{
    Super::BeginPlay();
    SetActorHiddenInGame(false);
    auto *PC = GetOwningPlayerController();
    if (!PC)
        return;
    PC->bShowMouseCursor = true;
    PC->bAutoManageActiveCameraTarget = false;
    FInputModeGameAndUI Mode;
    Mode.SetHideCursorDuringCapture(false);
    Mode.SetLockMouseToViewportBehavior(EMouseLockMode::DoNotLock);
    PC->SetInputMode(Mode);
    const FRotator Rot(-46.8, 0, 0);
    auto *Camera = GetWorld()->SpawnActor<ACameraActor>(-Rot.Vector() * 4000, Rot);
    auto *Lens = Camera->GetCameraComponent();
    Lens->ProjectionMode = ECameraProjectionMode::Orthographic;
    Lens->OrthoWidth = 1280.f / 1.2f;
    Lens->AspectRatio = 16.f / 9.f;
    Lens->bConstrainAspectRatio = true;
    PC->SetViewTarget(Camera);
    View = MakeShared<FWarView>(*this);
    View->Background =
        FCoreDelegates::ApplicationWillEnterBackgroundDelegate.AddSP(View.ToSharedRef(), &FWarView::Suspend);
    View->Inactive = FCoreDelegates::ApplicationWillDeactivateDelegate.AddSP(View.ToSharedRef(), &FWarView::Suspend);
}
void AWarHUD::DrawHUD()
{
    Super::DrawHUD();
    if (View && Canvas && GetOwningPlayerController())
        View->Update(*GetOwningPlayerController(), GetWorld()->GetDeltaSeconds(), Canvas->SizeX, Canvas->SizeY);
}
void AWarHUD::EndPlay(const EEndPlayReason::Type Reason)
{
    if (View)
    {
        FCoreDelegates::ApplicationWillEnterBackgroundDelegate.Remove(View->Background);
        FCoreDelegates::ApplicationWillDeactivateDelegate.Remove(View->Inactive);
        if (View->Track.IsValid())
            View->Track->Stop();
        View->Save();
        View.Reset();
    }
    Super::EndPlay(Reason);
}
void AWarHUD::SelectGeneral(int32 Index)
{
    if (View && Index >= 0 && Index < int32(std::size(ew::data::heroes)))
        View->Game.act(20 + Index);
}
void AWarHUD::StartRun()
{
    if (View)
        View->Game.act(1);
}
void AWarHUD::ChooseUpgrade(int32 Index)
{
    if (View && Index >= 0 && Index < 3)
        View->Game.act(10 + Index);
}
void AWarHUD::TriggerUltimate()
{
    if (View)
        View->Game.act(4);
}
