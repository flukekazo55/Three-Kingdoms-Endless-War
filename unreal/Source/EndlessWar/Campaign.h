#pragma once
#include "War.h"
#include <memory>

namespace ew
{
struct Profile
{
    int runs = 0, kills = 0, wins = 0, best = 0, music = 6, sound = 8;
};
struct Rect
{
    double x, y, w, h;
};
struct Canvas
{
    virtual ~Canvas() = default;
    virtual void box(Rect r, int color, double opacity) = 0;
    virtual void image(Rect r, const char *key, double opacity, double radians = 0) = 0;
    virtual void label(double x, double y, double size, int color, const char *text, bool center,
                       double maxWidth = 1100) = 0;
    virtual void line(double x, double y, double endX, double endY, int color, double width, double alpha) = 0;
    virtual void scene(const Game &g, int selected) = 0;
};
enum class Action
{
    Start = 1,
    Back,
    Pause,
    Ultimate,
    Prev,
    Next,
    Music,
    Sound,
    Pick = 10,
    Select = 20,
    Tab = 30,
    StageOne = 40,
    StageTwo,
    Slot = 50
};
enum class MenuStep
{
    Stage,
    Faction,
    General
};
class Campaign
{
    struct Button
    {
        Rect r;
        int action;
    };
    Button buttons[24]{};
    int count = 0;
    bool cast = false;
    double bank = 0, gardenTime = 0;
    void hud(Canvas &c);
    void menu(Canvas &c);
    void selection(Canvas &c);
    void navigate(int action);
    void overlay(Canvas &c);
    void button(Canvas &c, Rect r, const char *title, int action, bool primary = false);

  public:
    MenuStep step = MenuStep::Stage;
    int faction = 0, selected = 0, tab = 0;
    bool secondStage = false;
    double showcase = 1;
    int target(double x, double y) const;
    uint32_t nextSeed = 7;
    Profile profile;
    bool dirty = false;
    std::unique_ptr<Game> run;
    void act(int action);
    bool tap(double x, double y);
    void tick(double seconds, double dx, double dy);
    void draw(Canvas &c);
};
// Visual scale only. The garden, collision radii and attack ranges use their original units.
constexpr double battleHeroScale = .62;
constexpr double viewWidth = 1280, viewHeight = 720, zoom = 1.2;
} // namespace ew
