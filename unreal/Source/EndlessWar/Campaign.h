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
    virtual void image(Rect r, const char *key, double opacity) = 0;
    virtual void label(double x, double y, double size, int color, const char *text, bool center) = 0;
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
    Select = 20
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
    double bank = 0;
    void hud(Canvas &c);
    void button(Canvas &c, Rect r, const char *title, int action, bool primary = false);

  public:
    int selected = 0;
    uint32_t nextSeed = 7;
    Profile profile;
    bool dirty = false;
    std::unique_ptr<Game> run;
    void act(int action);
    bool tap(double x, double y);
    void tick(double seconds, double dx, double dy);
    void draw(Canvas &c);
};
constexpr double viewWidth = 1280, viewHeight = 720, zoom = 1.2;
} // namespace ew
