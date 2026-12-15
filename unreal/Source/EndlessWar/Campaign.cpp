#include "Campaign.h"
#include <cstdio>
#include <cstring>

namespace ew
{
using namespace data;
constexpr int ink = 0x101824, gold = 0xffd791, ivory = 0xfff2d8, jade = 0x74edc5, red = 0xe65338, blue = 0x69ccff;
constexpr int umber = 0x572516, vermilion = 0xa23417, pine = 0x08624d, tea = 0x774327;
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
static void phoenixCross(Canvas &c, double x, double y, double size, double alpha)
{
    if (alpha > 0)
        c.image({x - size * .5, y - size * .5, size, size}, "ui-phoenix-cross", alpha);
}
static void drawSpirit(Canvas &c, Spirit spirit, double x, double y, double angle, double size, double age, double alpha)
{
    constexpr const char *jadeHeads[] = {"ui-jade-0", "ui-jade-1", "ui-jade-2", "ui-jade-3",
                                     "ui-jade-4", "ui-jade-5", "ui-jade-6", "ui-jade-7"};
    constexpr const char *imugiHeads[] = {"ui-imugi-0", "ui-imugi-1", "ui-imugi-2", "ui-imugi-3",
                                          "ui-imugi-4", "ui-imugi-5", "ui-imugi-6", "ui-imugi-7"};
    const bool serpent = spirit == Spirit::Imugi;
    const auto &heads = serpent ? imugiHeads : jadeHeads;
    if (alpha <= 0 || age <= 0)
        return;
    double dx = std::cos(angle), dy = std::sin(angle);
    double length = std::min(size * 1.42, age * dragonSpeed);
    for (int i = 11; i > 0; --i)
    {
        double t = i / 11.;
        double sway = length * .115 * std::sin(age * 16 - 7 * t) * std::sin(t * pi);
        double r = size * (.34 - .18 * t);
        double u = x - dx * length * t - dy * sway;
        double v = y - (dy * length * t - dx * sway) * tilt;
        c.image({u - r, v - r, r * 2, r * 2}, serpent ? "ui-imugi-coil" : "ui-jade-coil", alpha * (1 - .44 * t));
    }
    int direction = (int(std::round(angle * 4 / pi)) + 8) % 8;
    c.image({x - size * .5, y - size * .5, size, size}, heads[direction], alpha);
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
        if (action >= int(Action::Tab) && action < int(Action::Tab) + 3)
            tab = action - int(Action::Tab);
        if (action == int(Action::Ultimate))
            showcase = 0;
        if (action == int(Action::Prev) || action == int(Action::Next) || (action >= 20 && action < 20 + total))
            showcase = 1;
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
        showcase = 1;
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
int Campaign::target(double x, double y) const
{
    for (int i = count - 1; i >= 0; i--)
    {
        auto b = buttons[i];
        auto r = b.r;
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)
            return b.action;
    }
    return 0;
}
bool Campaign::tap(double x, double y)
{
    int action = target(x, y);
    if (action)
        act(action);
    return action != 0;
}
void Campaign::tick(double seconds, double dx, double dy)
{
    if (!run)
    {
        showcase = std::clamp(showcase + seconds * .72, 0., 1.);
        gardenTime = std::fmod(gardenTime + std::clamp(seconds, 0., .1), 120.);
    }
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
    c.image(r, primary ? "ui-confirm" : "ui-small", 1);
    c.label(r.x + r.w * .5, r.y + r.h * .48, primary ? 22 : 20, ivory, title, true, r.w - 34);
}
void Campaign::draw(Canvas &c)
{
    count = 0;
    if (!run)
    {
        menu(c);
        return;
    }
    c.scene(*run, selected);
    hud(c);
    if (run->state != State::Playing)
        overlay(c);
}
void Campaign::menu(Canvas &c)
{
    const auto &h = heroes[selected];
    const auto &weapon = weapons[h.first];
    char str[160];
    c.image({0, 0, 1280, 720}, "ui-garden", 1);
    for (int i = 0; i < 14; i++)
    {
        double t = std::fmod(gardenTime * (1 + i % 3) / 24. + i * .619, 1.);
        double x = 25 + (i * 137) % 548 + 94 * t + 38 * std::sin(12 * t + i);
        double size = 9 + 5 * std::sin(16 * t + i);
        c.image({x, 545 * t, size, size}, "ui-petal", .87 * std::sin(pi * t));
    }
    c.image({14, 8, 260, 104}, "ui-logo", 1);
    c.image({-34, 91, 806, 501}, h.sprite, 1);
    if (h.spirit() != Spirit::None && showcase >= dragonRelease && showcase < .52)
    {
        double t = (showcase - dragonRelease) / (.52 - dragonRelease);
        drawSpirit(c, h.spirit(), 380 - 246 * t, 333 + 45 * t, .85 * pi, 188 * std::min(1., t * 4), t * .39,
                   std::min(1., (1 - t) * 5));
    }
    if (std::strcmp(h.sprite, "char-liu-bei") == 0 && showcase < 2 * crossRelease)
    {
        // The garden camera faces the character, so the wave expands towards the viewer.
        double travel = (showcase - crossRelease) / crossRelease;
        double glow = std::clamp((travel + .25) * 4, 0., 1.) * std::clamp((1 - travel) * 3, 0., 1.);
        double flight = std::max(0., travel);
        phoenixCross(c, 369, 319 + 76 * flight, 140 + 260 * flight, glow);
    }
    for (int d : {-1, 1})
    {
        Rect r{336. + d * 276, 324, 66, 66};
        c.image(r, d < 0 ? "ui-left" : "ui-right", 1);
        buttons[count++] = {r, d < 0 ? 5 : 6};
    }
    c.image({177, 531, 201, 43}, "ui-tip", .83);
    c.label(277, 552, 17, ivory, "Drag to rotate", true);
    button(c, {387, 526, 171, 53}, "Try attack", 4);
    constexpr double rackWidth = 37 + 94 * std::size(heroes);
    constexpr double rackLeft = 366.5 - rackWidth / 2;
    c.image({rackLeft, 586, rackWidth, 120}, "ui-rack", 1);
    for (int i = 0; i < int(std::size(heroes)); ++i)
    {
        double x = rackLeft + 20 + 94 * i;
        bool focus = selected == i;
        Rect r{x - (focus ? 5 : 0), focus ? 593. : 603., focus ? 99. : 89., focus ? 99. : 89.};
        c.image(r, portraits[i], 1);
        if (focus)
            c.image({r.x - 3, r.y - 22, 105, 126}, "ui-focus", 1);
        buttons[count++] = {r, 20 + i};
    }

    constexpr double mid = 981;
    c.image({706, 46, 550, 636}, "ui-paper", 1);
    c.image({731, 14, 500, 82}, "ui-scroll", 1);
    c.label(mid, 53, 30, ivory, "Choose a General", true);
    c.label(mid, 130, 49, umber, h.name, true, 390);
    c.image({751, 170, 460, 66}, "ui-stats", 1);
    const double stats[] = {h.stats.maxHp, h.stats.moveSpeed, h.stats.armor};
    const char *icons[] = {"ui-heart", "icon-swift-horse", "icon-iron-armor"};
    const char *labels[] = {"HP", "Speed", "Armor"};
    for (int i = 0; i < 3; i++)
    {
        double x = 763 + i * 152;
        c.image({x, 179, 46, 46}, icons[i], 1);
        std::snprintf(str, sizeof str, "%s %.0f", labels[i], stats[i]);
        c.label(x + 48, 203, 19, umber, str, false, 91);
    }
    const char *tabs[] = {"Skills", "Evolution", "Records"};
    for (int i = 0; i < 3; ++i)
    {
        Rect r{750. + 156 * i, 249, 150, 56};
        c.image(r, tab == i ? "ui-active" : "ui-tab", 1);
        c.label(r.x + 75, 275, 20, tab == i ? ivory : umber, tabs[i], true);
        buttons[count++] = {r, int(Action::Tab) + i};
    }
    if (tab == 0)
    {
        c.image({757, 312, 72, 72}, gearIcons[h.first], 1);
        c.label(842, 330, 16, vermilion, "STARTING EQUIPMENT", false);
        c.label(842, 357, 23, umber, weapon.name, false, 365);
        c.image({757, 391, 72, 72}, skillIcons[selected], 1);
        std::snprintf(str, sizeof str, "ULTIMATE    /    %.0fs cooldown", h.skill.cooldown);
        c.label(842, 410, 16, vermilion, str, false);
        c.label(842, 438, 23, umber, h.ultimate, false, 365);
        c.image({756, 466, 450, 16}, "ui-line", 1);
        const char *split = std::strchr(h.description, ':');
        if (split)
        {
            std::snprintf(str, sizeof str, "%.*s", int(split - h.description), h.description);
            c.label(mid, 500, 21, pine, str, true);
        }
        const char *detail = split ? split + 1 : h.description;
        while (*detail == ' ')
            ++detail;
        std::snprintf(str, sizeof str, "%s", detail);
        if (str[0] >= 'a' && str[0] <= 'z')
            str[0] -= 'a' - 'A';
        c.label(mid, 524, 18, tea, str, true, 465);
    }
    else if (tab == 1)
    {
        c.image({760, 320, 72, 72}, gearIcons[h.first], 1);
        std::snprintf(str, sizeof str, "Reach level %d", weapon.limit);
        c.label(849, 338, 17, vermilion, str, false);
        c.label(849, 364, 22, umber, weapon.name, false, 355);
        c.image({760, 389, 72, 72}, boostIcons[weapon.requiresId], 1);
        c.label(849, 408, 17, vermilion, "Collect this passive", false);
        c.label(849, 434, 22, umber, passives[weapon.requiresId].name, false);
        c.image({754, 456, 450, 16}, "ui-line", 1);
        c.image({760, 470, 72, 72}, gearIcons[weapon.evolution], 1);
        c.label(849, 487, 17, pine, "Evolves into", false);
        c.label(849, 514, 23, umber, weapons[weapon.evolution].name, false, 355);
    }
    else
    {
        const char *fields[] = {"Battles", "Victories", "Enemies defeated", "Longest survival"};
        int values[] = {profile.runs, profile.wins, profile.kills, profile.best};
        for (int i = 0; i < 4; i++)
        {
            if (i == 3)
                std::snprintf(str, sizeof str, "%02d:%02d", profile.best / 60, profile.best % 60);
            else
                std::snprintf(str, sizeof str, "%d", values[i]);
            c.label(793, 342 + 46 * i, 21, umber, fields[i], false);
            c.label(1119, 342 + 46 * i, 23, pine, str, true, 136);
        }
        c.label(mid, 523, 16, tea, "All generals on this device", true);
    }
    Rect start{789, 541, 384, 86};
    buttons[count++] = {start, 1};
    c.image(start, "ui-action", 1);
    c.label(mid, 582, 32, ivory, "Enter Battle", true);
    c.label(mid, 642, 17, tea, "Survive 10 min and defeat Zhang Jiao", true, 449);
}
void Campaign::overlay(Canvas &c)
{
    const auto &g = *run;
    char str[150];
    c.box({0, 0, 1280, 720}, 0x1c1323, .61);
    if (g.state == State::Choice)
    {
        c.image({390, 112, 500, 82}, "ui-scroll", 1);
        c.label(640, 151, 30, ivory, "Choose a Blessing", true);
        std::snprintf(str, sizeof str, "Level %d     /     Pick one upgrade", g.level);
        c.label(640, 216, 21, ivory, str, true);
        for (int i = 0; i < g.offerCount; i++)
        {
            const auto o = g.offers[i];
            double x = 640 + (i - g.offerCount * .5) * 390 + 12;
            Rect r{x, 253, 366, 268};
            c.image(r, "ui-blessing", 1);
            const char *icon = "icon-heal", *tip = "Restore 30 HP", *kind = "Heal";
            if (o.kind == Offer::Boost)
            {
                kind = "Passive";
                icon = boostIcons[o.id];
                tip = passives[o.id].description;
            }
            else if (o.kind == Offer::Gear)
            {
                kind = "Equipment";
                icon = gearIcons[o.id];
                const auto &w = weapons[o.id];
                if (w.requiresId >= 0)
                {
                    std::snprintf(str, sizeof str, "Lv %d + %s to evolve", w.limit, passives[w.requiresId].name);
                    tip = str;
                }
                else
                    tip = "Evolved equipment";
            }
            c.image({x + 138, 273, 90, 90}, icon, 1);
            c.label(x + 183, 385, 23, umber, o.name(), true, 307);
            c.label(x + 183, 421, 18, tea, tip, true, 312);
            c.image({x + 67, 446, 232, 55}, "ui-small", 1);
            std::snprintf(str, sizeof str, "%d    %s    Lv %d", i + 1, kind, o.level);
            c.label(x + 183, 472, 18, ivory, str, true, 195);
            buttons[count++] = {r, 10 + i};
        }
        return;
    }

    const bool paused = g.state == State::Paused;
    c.image({310, 93, 660, 549}, "ui-paper", 1);
    c.image({390, 56, 500, 82}, "ui-scroll", 1);
    c.label(640, 95, 32, ivory, paused ? "Battle Paused" : g.state == State::Won ? "Victory" : "Defeat", true);
    c.image({359, 145, 79, 79}, portraits[selected], 1);
    std::snprintf(str, sizeof str, "%s   /   Level %d", g.hero.name, g.level);
    c.label(459, 166, 27, umber, str, false, 392);
    std::snprintf(str, sizeof str, "%d defeated     /     %02d:%02d", g.kills, int(g.elapsed) / 60,
                  int(g.elapsed) % 60);
    c.label(460, 202, 20, pine, str, false, 409);
    c.image({850, 145, 77, 77}, paused ? "icon-pause" : g.state == State::Won ? "icon-victory" : "icon-defeat", 1);
    c.image({369, 223, 542, 13}, "ui-line", 1);
    c.label(366, 252, 18, vermilion, "EQUIPMENT", false);
    c.label(682, 252, 18, vermilion, "PASSIVES", false);
    for (int i = 0; i < g.gearCount; i++)
    {
        const auto &slot = g.gear[i];
        c.image({359, 270. + 27 * i, 27, 27}, gearIcons[slot.id], 1);
        std::snprintf(str, sizeof str, "%s   Lv %d", weapons[slot.id].name, slot.level);
        c.label(392, 283 + 27 * i, 17, umber, str, false, 260);
    }
    int row = 0;
    for (int i = 0; i < int(std::size(passives)); i++)
        if (g.boost[i])
        {
            c.image({680, 268. + 21 * row, 22, 22}, boostIcons[i], 1);
            std::snprintf(str, sizeof str, "%s   Lv %d", passives[i].name, g.boost[i]);
            c.label(711, 279 + 21 * row++, 16, umber, str, false, 205);
        }
    if (!row)
        c.label(682, 283, 17, tea, "None yet", false);
    if (row <= 5 && g.gearCount < 4)
    {
        c.image({365, 373, 550, 13}, "ui-line", 1);
        const auto &base = weapons[g.hero.first];
        std::snprintf(str, sizeof str, "Lv %d + %s   /   %s", base.limit, passives[base.requiresId].name,
                      weapons[base.evolution].name);
        c.image({365, 390, 47, 47}, gearIcons[base.evolution], 1);
        c.label(427, 411, 17, pine, str, false, 473);
    }
    std::snprintf(str, sizeof str, "Music   %d%%", 10 * profile.music);
    button(c, {362, 448, 268, 55}, str, 7);
    std::snprintf(str, sizeof str, "Effects   %d%%", 10 * profile.sound);
    button(c, {650, 448, 268, 55}, str, 8);
    button(c, {362, 530, 268, 65}, "Change general", 2);
    button(c, {650, 530, 268, 65}, paused ? "Resume" : "Play again", paused ? 3 : 1, true);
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
        double x = sx(s.p.x - g.p.x), y = sy(s.p.y - g.p.y) - 31 * battleHeroScale;
        if (s.kind == ShotKind::Dragon)
        {
            double age = dragonLifetime - s.life;
            drawSpirit(c, g.hero.spirit(), x, y, std::atan2(s.vy, s.vx), 2.25 * zoom * s.r * std::min(1., age / .09), age,
                       std::min(1., s.life / .12));
            continue;
        }
        if (s.kind == ShotKind::Phoenix)
        {
            double age = crossLifetime - s.life;
            double size = 2.5 * zoom * s.r;
            double opacity = std::min(1., s.life / .095);
            for (int i = 3; i > 0; --i)
            {
                double lag = i * .026;
                if (age > lag)
                    phoenixCross(c, x - s.vx * lag * zoom, y - s.vy * lag * zoom * tilt, size * (1 - .12 * i),
                                 opacity * (.32 - .08 * i));
            }
            phoenixCross(c, x, y, size * (.65 + .35 * std::min(1., age / .08)), opacity);
            continue;
        }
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
    ring(c, 640, 360, 28 * battleHeroScale, g.guard > 0 ? gold : jade, .9, 3);
    c.image({15, 15, 362, 97}, "ui-hud", .97);
    c.image({22, 22, 83, 83}, portraits[selected], 1);
    c.label(115, 39, 19, ivory, g.hero.name, false, 158);
    std::snprintf(str, sizeof str, "Lv %d", g.level);
    c.label(318, 39, 18, gold, str, true, 69);
    bar(c, {115, 56, 238, 21}, g.hp / g.stats.maxHp, 0xc93625);
    std::snprintf(str, sizeof str, "%.0f / %.0f", std::max(0., g.hp), g.stats.maxHp);
    c.label(234, 66, 15, ivory, str, true);
    bar(c, {115, 84, 238, 9}, double(g.xp) / g.target, 0x45ddae);
    int left = std::max(0, int(std::ceil(g.duration - g.elapsed)));
    std::snprintf(str, sizeof str, "%02d:%02d     /     %d defeated", left / 60, left % 60, g.kills);
    c.image({488, 18, 304, 56}, "ui-plaque", .97);
    c.label(640, 46, 20, ivory, str, true, 271);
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
    button(c, {1090, 16, 171, 60}, "Pause   P", 3);
    const bool ready = !g.ultimateCd && !g.safe;
    Rect ult{990, 618, 270, 82};
    buttons[count++] = {ult, 4};
    c.image(ult, ready ? "ui-confirm" : "ui-muted", 1);
    c.image({1001, 623, 72, 72}, skillIcons[selected], ready ? 1 : .65);
    if (g.ultimateCd > 0)
        std::snprintf(str, sizeof str, "Ready in %.0fs", std::ceil(g.ultimateCd));
    else
        std::snprintf(str, sizeof str, "%s", g.safe ? "In sanctuary" : "Ultimate");
    c.label(1155, 648, 21, ivory, str, true, 156);
    c.label(1155, 673, 15, gold, "SPACE", true);
    if (g.elapsed < 7)
    {
        c.image({239, 638, 706, 49}, "ui-tip", .94);
        c.label(592, 662, 18, ivory, "WASD or drag to move    /    Survive 10 minutes and defeat Zhang Jiao", true,
                660);
    }
    else
    {
        c.image({18, 644, 252, 54}, "ui-plaque", .96);
        c.image({23, 643, 54, 54}, "icon-smoke-bomb", 1);
        std::snprintf(str, sizeof str, "Smoke   %s", g.itemCd > 0 ? "recharging" : "ready");
        c.label(79, 670, 18, ivory, str, false, 174);
    }
}
} // namespace ew
