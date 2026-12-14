#include "Campaign.h"
#include <cstdio>

namespace ew
{
using namespace data;
constexpr int ink = 0x101824, gold = 0xffd791, ivory = 0xfff2d8, jade = 0x74edc5, red = 0xe65338, blue = 0x69ccff;
constexpr int hues[] = {0x71f4b2, 0xff7568, 0xffc659, 0xffefa9, 0x5cdaff, 0xffbc62, 0x81ffe2, 0xd8a7ff};
constexpr double tilt = .7289686274214116;
static double sx(double x)
{
    return 640 + x * zoom;
}
static double sy(double y)
{
    return 360 + y * zoom * tilt;
}
static void bar(Canvas &c, Rect r, double fraction, int col)
{
    c.box(r, ink, .85);
    r.w *= std::clamp(fraction, 0., 1.);
    if (r.w > 0)
        c.box(r, col, 1);
}
static void ring(Canvas &c, double x, double y, double r, int col, double alpha, double thickness, double angle = 0,
                 double arc = 360)
{
    double a = angle - arc * pi / 360, step = arc * pi / 180 / 40;
    for (int i = 0; i < 40; i++, a += step)
        c.line(x + r * std::cos(a), y + tilt * r * std::sin(a), x + r * std::cos(a + step),
               y + tilt * r * std::sin(a + step), col, thickness, alpha);
}
void Campaign::act(int action)
{
    count = 0;
    int total = int(std::size(heroes));
    if (action == int(Action::Music))
    {
        profile.music = (profile.music + 2) % 12;
        dirty = true;
        return;
    }
    if (action == int(Action::Sound))
    {
        profile.sound = (profile.sound + 2) % 12;
        dirty = true;
        return;
    }
    if (!run)
    {
        if (action >= 20 && action < 20 + total)
            selected = action - 20;
        if (action == int(Action::Prev))
            selected = (selected + total - 1) % total;
        if (action == int(Action::Next))
            selected = (selected + 1) % total;
    }
    if (action == int(Action::Start) &&
        (!run || run->state == State::Lost || run->state == State::Won || run->state == State::Paused))
    {
        run = std::make_unique<Game>(selected, nextSeed++);
        bank = 0;
        cast = false;
        return;
    }
    if (!run)
        return;
    if (action == int(Action::Pause))
    {
        run->pause();
        bank = 0;
        cast = false;
    }
    if (action == int(Action::Back))
    {
        if (run->state == State::Playing)
            run->pause();
        else if (run->state != State::Choice)
            run.reset();
    }
    else if (action == int(Action::Ultimate) && run->state == State::Playing)
        cast = true;
    else if (action >= 10 && action < 13)
        run->choose(action - 10);
}
bool Campaign::tap(double x, double y)
{
    for (int i = count - 1; i >= 0; i--)
    {
        auto b = buttons[i];
        auto r = b.r;
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)
        {
            act(b.action);
            return true;
        }
    }
    return false;
}
void Campaign::tick(double seconds, double dx, double dy)
{
    if (!run || run->state != State::Playing)
        return;
    double length = std::max(1., std::hypot(dx, dy));
    bank = std::min(5 * dt, bank + std::max(0., seconds));
    while (bank >= dt && run->state == State::Playing)
    {
        run->step(dx / length, dy / length, cast);
        cast = false;
        bank -= dt;
    }
    if (run->state != State::Playing)
        bank = 0;
    if (run->state == State::Lost || run->state == State::Won)
    {
        ++profile.runs;
        profile.kills += run->kills;
        profile.best = std::max(profile.best, int(run->elapsed));
        if (run->state == State::Won)
            ++profile.wins;
        dirty = true;
    }
}
void Campaign::button(Canvas &c, Rect r, const char *title, int action, bool primary)
{
    buttons[count++] = {r, action};
    c.box(r, primary ? 0xb73e2b : 0x253449, .98);
    c.box({r.x, r.y, r.w, 2}, primary ? gold : 0x526478, 1);
    c.label(r.x + r.w * .5, r.y + r.h * .50, primary ? 24 : 19, ivory, title, true);
}
void Campaign::draw(Canvas &c)
{
    count = 0;
    char str[180];
    const auto &h = heroes[selected];
    if (!run)
    {
        c.image({0, 0, 1280, 720}, "terrace", 1);
        c.box({0, 0, 1280, 720}, 0x160e2a, .12);
        c.box({684, 0, 596, 720}, ink, .92);
        c.box({684, 0, 2, 720}, gold, .7);
        c.label(52, 58, 19, gold, "THREE KINGDOMS", false);
        c.label(50, 107, 50, ivory, "Endless War", false);
        c.image({22, 130, 672, 418}, h.sprite, 1);
        c.label(744, 79, 18, gold, "TAOYUAN     /     CHOOSE A GENERAL", false);
        c.label(742, 154, 56, ivory, h.name, false);
        c.label(744, 215, 21, jade, h.description, false);
        c.label(744, 283, 16, gold, "STARTING EQUIPMENT", false);
        c.label(744, 317, 25, ivory, weapons[h.first].name, false);
        c.label(744, 375, 16, gold, "ULTIMATE     /     SPACE", false);
        c.label(744, 409, 25, ivory, h.ultimate, false);
        std::snprintf(str, sizeof str, "HP  %.0f        SPEED  %.0f        ARMOR  %.0f", h.stats.maxHp,
                      h.stats.moveSpeed, h.stats.armor);
        c.label(744, 473, 19, jade, str, false);
        for (int i = 0; i < int(std::size(heroes)); ++i)
        {
            double x = 37 + 90 * i;
            c.box({x, 595, 79, 83}, i == selected ? gold : ink, .96);
            c.box({x + 3, 598, 73, 77}, i == selected ? 0x7b3427 : 0x344256, 1);
            c.image({x - 19, 598, 117, 76}, heroes[i].sprite, 1);
            buttons[count++] = {{x, 595, 80, 83}, 20 + i};
        }
        button(c, {744, 529, 471, 70}, "Enter battle     /     Return", 1, true);
        std::snprintf(str, sizeof str, "%d runs      %d victories      %d defeated      Best %02d:%02d", profile.runs,
                      profile.wins, profile.kills, profile.best / 60, profile.best % 60);
        c.label(744, 650, 18, ivory, str, false);
        return;
    }
    c.scene(*run, selected);
    hud(c);
    const Game &g = *run;
    if (g.state == State::Playing)
        return;
    c.box({0, 0, 1280, 720}, 0x080e1c, .72);
    if (g.state == State::Choice)
    {
        c.label(640, 207, 19, gold, "GAINED A LEVEL", true);
        c.label(640, 263, 46, ivory, "Choose a blessing", true);
        for (int i = 0; i < g.offerCount; ++i)
        {
            const auto o = g.offers[i];
            double x = 640 + (i - g.offerCount * .5) * 386 + 10;
            c.box({x, 330, 366, 166}, ink, 1);
            c.box({x, 330, 366, 3}, gold, 1);
            std::snprintf(str, sizeof str, "%d     /     %s    Lv %d", i + 1,
                          o.kind == Offer::Boost  ? "PASSIVE"
                          : o.kind == Offer::Heal ? "HEAL"
                                                  : "EQUIPMENT",
                          o.level);
            c.label(x + 183, 368, 17, jade, str, true);
            c.label(x + 183, 410, 22, ivory, o.name(), true);
            const char *tip = "Restore 30 HP";
            if (o.kind == Offer::Boost)
                tip = passives[o.id].description;
            if (o.kind == Offer::Gear)
            {
                auto &w = weapons[o.id];
                std::snprintf(str, sizeof str, "Evolve at Lv %d with %s", w.limit, passives[w.requiresId].name);
                tip = str;
            }
            c.label(x + 183, 456, 17, gold, tip, true);
            buttons[count++] = {{x, 330, 366, 166}, 10 + i};
        }
        return;
    }
    bool paused = g.state == State::Paused;
    c.box({310, 90, 660, 545}, ink, .97);
    c.box({310, 90, 660, 3}, gold, 1);
    c.label(640, 155, 46, ivory, paused ? "Intermission" : g.state == State::Won ? "Victory" : "Defeat", true);
    std::snprintf(str, sizeof str, "%s     /     Level %d     /     %d defeated     /     %02d:%02d", h.name, g.level,
                  g.kills, int(g.elapsed) / 60, int(g.elapsed) % 60);
    c.label(640, 215, 20, gold, str, true);
    for (int i = 0; i < g.gearCount; i++)
    {
        auto slot = g.gear[i];
        std::snprintf(str, sizeof str, "%s   Lv %d", weapons[slot.id].name, slot.level);
        c.label(360, 270 + i * 32, 18, ivory, str, false);
    }
    int row = 0;
    for (int i = 0; i < int(std::size(passives)); i++)
        if (g.boost[i])
        {
            std::snprintf(str, sizeof str, "%s  %d", passives[i].name, g.boost[i]);
            c.label(691, 256 + 22 * row++, 16, jade, str, false);
        }
    std::snprintf(str, sizeof str, "Music   %d%%", 10 * profile.music);
    button(c, {362, 448, 268, 52}, str, 7);
    std::snprintf(str, sizeof str, "Effects   %d%%", 10 * profile.sound);
    button(c, {650, 448, 268, 52}, str, 8);
    button(c, {362, 531, 268, 62}, "Change general", 2);
    button(c, {650, 531, 268, 62}, paused ? "Resume" : "Play again", paused ? 3 : 1, true);
}
void Campaign::hud(Canvas &c)
{
    const auto &g = *run;
    char str[128];
    for (int i = 0; i < int(std::size(pads)); i++)
    {
        double x = sx(pads[i].x - g.p.x), y = sy(pads[i].y - g.p.y);
        if (x < -90 || x > 1370 || y < -60 || y > 920)
            continue;
        const auto &t = g.inns[i];
        if (t.rebuild <= 0)
            ring(c, x, y, radius * zoom, jade, .7, 3);
        bar(c, {x - 55, y - 163, 110, 6}, t.rebuild > 0 ? 1 - t.rebuild / rebuildSec : t.hp / data::maxHp,
            t.rebuild > 0 ? gold : jade);
    }
    for (const auto &gem : g.gems)
    {
        double x = sx(gem.p.x - g.p.x), y = sy(gem.p.y - g.p.y) - 6, r = gem.value >= 6 ? 9 : gem.value > 1 ? 7 : 5;
        if (x < 0 || y < 0 || x > 1280 || y > 720)
            continue;
        int col = gem.value >= 6 ? 0xf0a7ff : gem.value > 1 ? jade : blue;
        c.line(x, y - r, x + r * .6, y, col, 4, 1);
        c.line(x, y - r, x - r * .6, y, ivory, 3, 1);
        c.line(x - r * .6, y, x, y + r, col, 4, 1);
        c.line(x + r * .6, y, x, y + r, col, 4, 1);
    }
    for (const auto &s : g.shots)
    {
        double x = sx(s.p.x - g.p.x), y = sy(s.p.y - g.p.y) - 31;
        c.line(x, y, x - s.vx * .065, y - s.vy * .048, hues[s.type % 8], 7, .9);
        c.line(x, y, x - s.vx * .046, y - s.vy * .033, ivory, 3, 1);
    }
    for (const auto &b : g.bolts)
    {
        double x = sx(b.p.x - g.p.x), y = sy(b.p.y - g.p.y) - 16;
        ring(c, x, y, 13, red, 1, 5);
        c.box({x - 4, y - 6, 8, 12}, gold, 1);
    }
    for (int i = 0; i < g.effectCount; i++)
    {
        const auto &f = g.effects[i];
        double t = f.age / .4, x = sx(f.p.x - g.p.x), y = sy(f.p.y - g.p.y);
        if (f.kind == Effect::Hit)
        {
            std::snprintf(str, sizeof str, "%d", f.value);
            c.label(x, y - 54 - t * 56, 18, gold, str, true);
            continue;
        }
        int hue = f.kind == Effect::Smoke   ? ivory
                  : f.kind == Effect::Shock ? red
                  : f.kind == Effect::Heal  ? jade
                                            : hues[f.value % 8];
        double r = f.size * zoom * (.5 + .5 * std::sin(t * pi * .5));
        ring(c, x, y - 12, r, hue, 1 - t, f.kind == Effect::Ultimate ? 16 : 7, f.angle, f.arc);
        ring(c, x, y - 16, r * .96, ivory, 1 - t, 2, f.angle, f.arc);
    }
    ring(c, 640, 360, 28, g.guard > 0 ? gold : jade, .9, 3);
    c.box({24, 22, 328, 85}, ink, .89);
    std::snprintf(str, sizeof str, "%s    Lv %d       %.0f / %.0f", g.hero.name, g.level, std::max(0., g.hp),
                  g.stats.maxHp);
    c.label(42, 47, 19, ivory, str, false);
    bar(c, {42, 68, 290, 11}, g.hp / g.stats.maxHp, jade);
    bar(c, {42, 86, 290, 6}, double(g.xp) / g.target, blue);
    int left = std::max(0, int(std::ceil(g.duration - g.elapsed)));
    std::snprintf(str, sizeof str, "%02d:%02d    /    %d defeated", left / 60, left % 60, g.kills);
    c.box({494, 22, 292, 48}, ink, .87);
    c.label(640, 46, 21, ivory, str, true);
    if (g.bossSpawned)
        for (const auto &e : g.enemies)
            if (foes[e.type].boss)
            {
                bar(c, {450, 85, 380, 12}, e.hp / e.total, red);
                c.label(640, 118, 20, gold, "Zhang Jiao", true);
                if (e.slam < .55)
                    ring(c, sx(e.p.x - g.p.x), sy(e.p.y - g.p.y), slam_radius * zoom, red, .8, 4);
            }
    if (g.safe)
        c.label(640, 435, 20, jade, "Sanctuary   /   Healing", true);
    if (g.state != State::Playing)
        return;
    button(c, {1114, 22, 141, 52}, "Pause   P", 3);
    if (g.ultimateCd > 0)
        std::snprintf(str, sizeof str, "Ultimate   %.0fs", std::ceil(g.ultimateCd));
    else
        std::snprintf(str, sizeof str, "Space   /   Ultimate");
    button(c, {986, 625, 268, 68}, str, 4, !g.ultimateCd && !g.safe);
    if (g.elapsed < 7)
        c.label(540, 663, 19, ivory, "Move with WASD or drag   /   Survive 10 minutes and defeat Zhang Jiao", true);
    else
    {
        std::snprintf(str, sizeof str, "Smoke   %s", g.itemCd > 0 ? "recharging" : "ready");
        c.label(35, 670, 18, ivory, str, false);
    }
}
} // namespace ew
