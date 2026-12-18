#include "../Source/EndlessWar/Campaign.h"
using namespace ew;
#define API(name) __attribute__((export_name(#name)))
#define HOST(name) __attribute__((import_module("game"), import_name(#name)))
extern "C"
{
    HOST(box) void fill(double, double, double, double, int, double);
    HOST(image) void picture(double, double, double, double, const char *, double, double);
    HOST(text) void textAt(double, double, double, int, const char *, int, double);
    HOST(line) void stroke(double, double, double, double, int, double, double);
    HOST(world) void world(double, double, double, int, double, int, int);
    HOST(actor) void actor(const char *, int, double, double, double, int, double, int, double, int, int);
    HOST(spear) void spear(double, double, double, double);
    HOST(inn) void inn(int, double, double, double, double);
    HOST(render) void render();
    HOST(save) void save(int, int, int, int, int, int);
}
struct WebCanvas final : Canvas
{
    void box(Rect r, int c, double a) override { fill(r.x, r.y, r.w, r.h, c, a); }
    void image(Rect r, const char *k, double a, double radians) override { picture(r.x, r.y, r.w, r.h, k, a, radians); }
    void label(double x, double y, double s, int c, const char *t, bool center, double maxWidth) override
    {
        textAt(x, y, s, c, t, center, maxWidth);
    }
    void line(double x, double y, double x1, double y1, int c, double w, double a) override
    {
        stroke(x, y, x1, y1, c, w, a);
    }
    void scene(const Game &g, int) override
    {
        for (int i = 0; i < int(g.stage.pads.size()); i++)
            inn(i, g.stage.pads[i].x, g.stage.pads[i].y, g.inns[i].hp, g.inns[i].rebuild);
        world(g.p.x, g.p.y, g.elapsed, g.bossSpawned, g.itemCd, g.stage.boss == data::dongType, g.slamCount);
        for (auto &e : g.enemies)
        {
            double x = g.p.x - e.p.x, y = g.p.y - e.p.y;
            if (std::abs(x) < 640 && std::abs(y) < 560)
                actor(data::foes[e.type].sprite, e.slot, e.p.x, e.p.y, e.slamming() ? pi / 2 - e.castAngle : std::atan2(x, y),
                      e.flash > 0, e.clipAge(), e.secondClip(), 1, 0, e.golden());
        }
        actor(g.hero.sprite, 600, g.p.x, g.p.y, pi / 2 - g.poseHeading(), g.guard > 0 && std::sin(g.elapsed * 21) > 0,
              g.attackAge, data::weapons[g.hero.first].melee, battleHeroScale, g.spearReleased(), g.signatureEvolved());
        for (const auto &s : g.shots)
            if (s.kind == ShotKind::Spear)
                spear(s.p.x, s.p.y, std::atan2(s.vy, s.vx), battleHeroScale);
        render();
    }
};
static Campaign app;
static WebCanvas canvas;
extern "C"
{
    API(init) void init(int runs, int kills, int wins, int best, int music, int sfx, uint32_t seed)
    {
        app.profile = {runs, kills, wins, best, music, sfx};
        app.nextSeed = seed;
    }
    API(action) void action(int a)
    {
        app.act(a);
    }
    API(tap) int tap(double x, double y)
    {
        return app.tap(x, y);
    }
    API(target) int target(double x, double y)
    {
        return app.target(x, y);
    }
    API(stage) int stage()
    {
        return app.secondStage ? 2 : 1;
    }
    API(menuStep) int menuStep()
    {
        return app.run ? -1 : int(app.step);
    }
    API(faction) int faction()
    {
        return app.faction;
    }
    API(tab) int tab()
    {
        return app.tab;
    }
    API(showcase) double showcase()
    {
        return app.showcase;
    }
    API(state) int state()
    {
        return app.run ? 1 + int(app.run->state) : 0;
    }
    API(hero) int hero()
    {
        return app.selected;
    }
    API(level) int level()
    {
        return app.run ? app.run->level : 0;
    }
    API(kills) int kills()
    {
        return app.run ? app.run->kills : 0;
    }
    API(frame) void frame(double dtSec, double x, double y)
    {
        app.tick(dtSec, x, y);
        app.draw(canvas);
        if (app.dirty)
        {
            app.dirty = false;
            const auto &p = app.profile;
            save(p.runs, p.kills, p.wins, p.best, p.music, p.sound);
        }
    }
}
