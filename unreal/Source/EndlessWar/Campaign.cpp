#include "Campaign.h"
#include <cstdio>
#include <cstring>

namespace ew
{
using namespace data;
constexpr int ink = 0x101824, gold = 0xffd791, ivory = 0xfff2d8, jade = 0x74edc5, red = 0xe65338;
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
static double clearance(double x, double y, double radius)
{
    // The hero stays at screen centre while the effect remains at the cast point.
    return std::clamp((std::hypot(x - 640, y - 329) - radius) / 45., .16, 1.);
}
static void stamp(Canvas &c, const char *key, double x, double y, double w, double h, double alpha, double rotation = 0)
{
    if (alpha > .005 && w > 0 && h > 0)
        c.image({x - w / 2, y - h / 2, w, h}, key, std::min(1., alpha), rotation);
}
static void jadeJudgment(Canvas &c, double x, double y, double r, double t, double fade)
{
    // Sample the spiral backwards so the coils follow each head through its turn.
    const double turn = .3 + t * (7.6 - 2.4 * t);
    const double size = r * (.32 + .2 * std::sin(pi * t)) * std::min(1., t * 9);
    for (int side = 0; side < 2; ++side)
    {
        const double a = turn + side * pi;
        const double sweep = r * (1 - std::exp(-12 * t));
        stamp(c, "ui-ult-jade", x, y, 2.05 * sweep, 1.84 * sweep, fade * .93, a + .46);
        for (int i = 15; i >= 0; --i)
        {
            const double u = i / 15., b = a - 2.28 * u;
            const double d = r * (.75 + .13 * t - .33 * u) * (1 - std::exp(-12 * t));
            const double w = size * (i ? .55 - .36 * u : 1.);
            const double px = x + d * std::cos(b), py = y + tilt * d * std::sin(b) - 17 * (1 - u);
            const double tangent = std::atan2(tilt * std::cos(b), -std::sin(b));
            const double alpha = fade * (1 - .35 * u) * clearance(px, py, .35 * w);
            stamp(c, i ? "ui-jade-coil" : "ui-jade-0", px, py, w, w * .91, alpha, tangent);
        }
    }
}
static void changbanRoar(Canvas &c, double x, double y, double r, double t, double fade)
{
    const double spread = r * (1 - std::exp(-19 * t));
    const double drift = std::hypot(x - 640, y - 360);
    stamp(c, "ui-ult-rupture", x, y, 2.22 * spread, 2.22 * spread * tilt, fade * std::max(.35, .84 - drift / 113));
    for (int i = 0; i < 13; ++i)
    {
        const double a = i * 2 * pi / 13, d = spread * (.78 + .1 * std::sin(i * 7.));
        const double phase = std::clamp((t - .03 * (i % 4)) * 1.45, 0., 1.);
        const double h = r * (.38 + .18 * std::cos(i * 5.)) * std::sin(pi * std::sqrt(phase));
        stamp(c, "ui-ult-flame", x + d * std::cos(a), y + d * tilt * std::sin(a) - h * .4,
              h * .63, h, fade, .45 * std::cos(a) + .1 * std::sin(31 * t + i));
    }
    const double roar = r * (.71 + .25 * std::sin(pi * std::min(1., t * 2.7))) * std::min(1., 12 * t);
    const double top = y - r * (.51 + .24 * t);
    stamp(c, "ui-ult-roar", x, top, roar, roar * .79, fade * (1 - t * t) * clearance(x, top, .31 * roar));
}
static void peachOath(Canvas &c, double x, double y, double r, double t, double fade)
{
    for (int layer = 0; layer < 2; ++layer)
        for (int i = 0; i < 5; ++i)
        {
            const double a = (2 * i + layer) * pi / 5 - .46 + .45 * t;
            const double bloom = 1 - std::exp(-11 * std::max(0., t - .055 * layer));
            const double d = r * bloom * (layer ? .63 : .66);
            const double dx = std::cos(a), dy = std::sin(a) * tilt;
            const double length = 1.38 * d * std::hypot(dx, dy);
            const double px = x + d * dx, py = y + d * dy;
            stamp(c, layer ? "ui-ult-petal" : "ui-wind-leaf", px, py, d * (layer ? 1.05 : .73),
                  length, fade * .77 * clearance(px, py, .4 * length), std::atan2(dy, dx) + pi / 2);
        }
    for (int i = 0; i < 9; ++i)
    {
        const double a = i * 2.4, u = std::clamp((t - .035 * (i % 4)) * 1.18, 0., 1.);
        const double h = r * (.4 + .6 * u);
        stamp(c, "ui-ult-ray", x + .65 * r * std::cos(a), y + .36 * r * std::sin(a) - .5 * h,
              27 + (i % 3) * 15, h, .64 * std::sin(pi * u));
    }
}
static void sevenfold(Canvas &c, const Fx &f, double x, double y, double r, double t)
{
    // Alternate left/right, finishing with the longest thrust down the centre of the cone.
    constexpr int fan[] = {-3, 3, -2, 2, -1, 1, 0};
    for (int i = 0; i < 7; ++i)
    {
        const double u = std::clamp((t - .043 * i) / .71, 0., 1.);
        if (u <= 0 || u >= 1)
            continue;
        const double a = f.angle + fan[i] * (f.arc * pi / 360) / 3.35;
        const double dx = std::cos(a), dy = std::sin(a) * tilt;
        const double reach = r * (1 - .038 * std::abs(fan[i])) * (1 - std::pow(1 - u, 5));
        const double length = reach * (1 - .86 * u * u);
        const double w = std::hypot(dx, dy) * length, h = (i == 6 ? 85 : 58) * std::sin(pi * std::sqrt(u));
        const double alpha = std::min(1., (1 - u) * 2.6);
        stamp(c, "ui-ult-lance", x + dx * (reach - .5 * length), y + dy * (reach - .5 * length),
              w, h, alpha, std::atan2(dy, dx));
        stamp(c, "ui-ult-frost", x + dx * reach, y + dy * reach, h * .7, h * .7, alpha, a + 3 * u);
    }
}
static void eightGates(Canvas &c, double x, double y, double r, double t, double fade)
{
    constexpr const char *gates[] = {"ui-ult-gate-0", "ui-ult-gate-1", "ui-ult-gate-2", "ui-ult-gate-3",
                                    "ui-ult-gate-4", "ui-ult-gate-5", "ui-ult-gate-6", "ui-ult-gate-7"};
    const double rise = 1 - std::pow(1 - t, 5);
    for (int i = 0; i < 8; ++i)
    {
        const double a = i * pi / 4 + .38 * rise;
        const double d = r * rise * .88;
        const double size = 73 * std::min(1., t * 8) * (1 - .3 * t);
        stamp(c, gates[i], x + d * std::cos(a), y + d * tilt * std::sin(a) - 14, size, size, fade);
    }
    // Spiral up from the impact, then carry the leaves inward with the XP pull.
    for (int i = 0; i < 5; ++i)
    {
        const double u = std::clamp((t - i * .055) * 1.24, 0., 1.);
        const double w = r * (1.64 - .185 * i) * std::sin(pi * std::sqrt(u));
        stamp(c, "ui-ult-vortex", x, y - 170 * u, w, w, .89 * fade, i * 2.4 + u * 9);
    }
    for (int i = 0; i < 30; ++i)
    {
        const double u = std::clamp((t - (i % 6) * .046) * 1.3, 0., 1.);
        const double a = i * 2.4 + (4 + std::cos(i * 1.7)) * u;
        const double d = (1 - u) * (.8 + .24 * std::cos(i * 3.8)) * r;
        const double w = (23 + 6 * (i % 4)) * std::sin(u * pi);
        stamp(c, "ui-wind-leaf", x + d * std::cos(a), y + d * tilt * std::sin(a) - 105 * u,
              w, w * .5, fade, a + pi * .62);
    }
}
static void iceWave(Canvas &c, double x, double y, double angle, double size, double age, double alpha)
{
    constexpr const char *frames[] = {"ui-ice-0", "ui-ice-1", "ui-ice-2", "ui-ice-3",
                                      "ui-ice-4", "ui-ice-5", "ui-ice-6", "ui-ice-7"};
    // The cutting edge sits ahead of the frost trail. Centre the blade on the moving hitbox.
    stamp(c, frames[int(age * 24) % 8], x - .13 * size * std::cos(angle), y - .13 * size * std::sin(angle),
          size, size, alpha, angle);
}
static void lightning(Canvas &c, double x, double y, double angle, double length, double age, double alpha)
{
    constexpr const char *frames[] = {"ui-bolt-0", "ui-bolt-1", "ui-bolt-2", "ui-bolt-3",
                                      "ui-bolt-4", "ui-bolt-5", "ui-bolt-6", "ui-bolt-7"};
    // The bright point at 84% of the texture marks the centre of the moving hitbox.
    stamp(c, frames[int(age * 28) % 8], x - .34 * length * std::cos(angle), y - .34 * length * std::sin(angle),
          length, .5 * length, alpha, angle);
}
static void stormAura(Canvas &c, const Game &g)
{
    constexpr const char *frames[] = {"ui-storm-0", "ui-storm-1", "ui-storm-2", "ui-storm-3",
                                      "ui-storm-4", "ui-storm-5", "ui-storm-6", "ui-storm-7"};
    const double age = g.hero.skill.auraSeconds - g.auraTicks * dt;
    const double size = (156 + 9 * std::sin(age * 9) + 84 * std::exp(-age * 9)) * battleHeroScale;
    stamp(c, frames[int(age * 16) % 8], sx(0), sy(0) - .32 * size, size, size, std::min(1., g.auraTicks * dt * 4));
}
static void redTiger(Canvas &c, double x, double y, double angle, double size, double age, double alpha)
{
    constexpr const char *right[] = {"ui-tiger-0", "ui-tiger-1", "ui-tiger-2", "ui-tiger-3",
                                     "ui-tiger-4", "ui-tiger-5", "ui-tiger-6", "ui-tiger-7"};
    constexpr const char *left[] = {"ui-tiger-left-0", "ui-tiger-left-1", "ui-tiger-left-2", "ui-tiger-left-3",
                                    "ui-tiger-left-4", "ui-tiger-left-5", "ui-tiger-left-6", "ui-tiger-left-7"};
    const bool mirror = std::abs(angle) > pi / 2;
    const int stride = int(age * 24) % 8;
    stamp(c, mirror ? left[stride] : right[stride], x, y, size, size, alpha,
          mirror ? angle - std::copysign(pi, angle) : angle);
}
static void glacialCrown(Canvas &c, double x, double y, double r, double t, double fade)
{
    const double spread = r * (1 - std::pow(1 - t, 16));
    stamp(c, "ui-ult-rime", x, y, 2.12 * spread, 2.12 * spread * tilt, fade);
    // Seven spikes erupt in pairs from back to front. Anchor each base to the frozen ground.
    for (int i = 0; i < 7; ++i)
    {
        const int row = (i + 1) / 2;
        const double a = -pi / 2 + (i % 2 ? -1 : 1) * row * 2 * pi / 7;
        const double u = std::clamp((t - .041 * row) * 6.6, 0., 1.);
        if (u <= 0)
            continue;
        const double rise = 1 - std::pow(1 - u, 3) + .10 * std::sin(pi * u);
        // Shorten the rear spike so its tip clears the timer and inn health bar.
        const double height = row == 0 ? .40 : .53 - .066 * row;
        const double h = r * height * rise * std::min(1., (1 - t) * 3.4);
        const double lean = .31 * std::cos(a);
        const double px = x + .79 * r * std::cos(a), py = y + (row == 0 ? .63 : .79) * r * tilt * std::sin(a);
        const double cx = px + .34 * h * std::sin(lean), cy = py - .34 * h * std::cos(lean);
        stamp(c, "ui-ult-frost", px, py, h * 1.6, h, (1 - u) * fade);
        stamp(c, "ui-ult-glacier", cx, cy, h, h, fade * clearance(cx, cy, h * .31), lean);
    }
    // Flecks converge on the moving general, even when he leaves the impact site.
    for (int i = 0; i < 28; ++i)
    {
        const double u = std::clamp((t - (i % 7) * .044) * 1.45, 0., 1.);
        const double a = i * 2.4 + .65 * u;
        const double d = r * (.78 + .07 * (i % 5));
        const double px = std::lerp(x + d * std::cos(a), sx(0), u * u);
        const double py = std::lerp(y + tilt * d * std::sin(a), sy(0) - 20, u * u);
        const double w = (17 + 7 * (i % 4)) * std::sin(pi * u);
        stamp(c, "ui-ult-frost", px, py - 2 * w, w, w, fade, a + 5 * u);
    }
}
static void drawUltimate(Canvas &c, const Fx &f, Point player)
{
    const auto kind = weapons[f.value].shot;
    const double t = f.age / f.duration(), fade = std::clamp((1 - t) * 2.6, 0., 1.);
    const double x = sx(f.p.x - player.x), y = sy(f.p.y - player.y), r = f.size * zoom;
    const bool fan = kind == ShotKind::Spear;
    const double ox = fan ? .46 * r * std::cos(f.angle) : 0, oy = fan ? .46 * r * tilt * std::sin(f.angle) : 0;
    stamp(c, "ui-ult-shade", x + ox, y + oy, r * (fan ? 1.6 : 2.9), r * (fan ? 1.3 : 2.3), fade * .68);
    if (kind == ShotKind::IceWave)
    {
        glacialCrown(c, x, y, r, t, fade);
        return;
    }
    if (kind == ShotKind::Wind)
    {
        eightGates(c, x, y, r, t, fade);
        return;
    }
    if (kind == ShotKind::Dragon)
        jadeJudgment(c, x, y, r, t, fade);
    else if (kind == ShotKind::Imugi)
        changbanRoar(c, x, y, r, t, fade);
    else if (kind == ShotKind::Phoenix)
        peachOath(c, x, y, r, t, fade);
    else if (fan)
        sevenfold(c, f, x, y - 26, r, t);

    // Cast-local phases keep the particles still while paused without touching the simulation RNG.
    const char *light = fan ? "ui-ult-frost" : "ui-ult-spark";
    stamp(c, light, x, y - 25, 172, 172, 1 - t * 6, 4 * t);
    for (int i = 0; i < (fan ? 18 : 32); ++i)
    {
        const double u = std::clamp((t - (i % 7) * .044) * 1.43, 0., 1.);
        if (u <= 0 || u >= 1)
            continue;
        const bool petal = kind == ShotKind::Phoenix && i % 2;
        const double a = fan ? f.angle + f.arc * pi / 360 * std::sin(i * 2.4) : 2.4 * i + (petal ? 1.36 : .22) * u;
        const double d = r * (.6 + .43 * std::sin(i * 4.1)) * (1 - std::pow(1 - u, 4));
        const double lift = petal ? 142 * u : fan ? 26 : (24 + i % 5 * 15) * 4 * u * (1 - u);
        const double w = (petal ? 28 : 14 + 9 * (i % 3)) * std::sin(pi * u);
        stamp(c, petal ? "ui-ult-petal" : light, x + d * std::cos(a), y + tilt * d * std::sin(a) - lift,
              w * (petal ? .7 : 1.), w, fade, i + 5 * u);
    }
}
static void smokeBurst(Canvas &c, const Fx &f, Point player)
{
    const double x = sx(f.p.x - player.x), y = sy(f.p.y - player.y) - 9, radius = f.size * zoom;
    if (x < -300 || x > viewWidth + 300 || y < -300 || y > viewHeight + 300)
        return;
    // A fast outward blast slows to a drifting plume. Keep the centre clear after the flash.
    for (int i = 0; i < 26; ++i)
    {
        const double delay = (i % 5) * .014, t = (f.age - delay) / (f.duration() - delay);
        if (t < 0)
            continue;
        const double a = i * 2.4 + .23 * std::sin(5 * t + i);
        const double spread = 1 - std::exp(-13 * t);
        const double d = radius * (.47 + .45 * (i % 7) / 6.) * (spread + .16 * t);
        const double u = x + d * std::cos(a) + 23 * t * t;
        const double v = y + d * std::sin(a) * tilt - (44 + i % 4 * 16) * t;
        const double w = radius * (.38 + .13 * (i % 4)) * (.43 + .62 * spread + .72 * t);
        const double fade = std::max(0., 1 - t * (1 + .08 * (i % 3)));
        const double clear = std::clamp((std::hypot(u - 640, v - 329) - 36) / (.65 * w), .035, 1.);
        c.image({u - .5 * w, v - .45 * w, w, .9 * w}, i % 2 ? "ui-smoke-puff" : "ui-smoke-wisp",
                .92 * fade * fade * (3 - 2 * fade) * clear);
    }
    if (f.age < .19)
    {
        const double t = f.age / .19, w = radius * (.45 + t);
        c.image({x - w / 2, y - w / 2, w, w}, "ui-smoke-flash", 1 - t);
    }
    if (f.age < .48)
    {
        const double t = f.age / .48;
        for (int i = 0; i < 10; ++i)
        {
            const double a = i * 2.4, d = radius * (1 - std::exp(-5 * t)) * (.52 + .19 * (i % 4));
            const double u = x + d * std::cos(a), v = y + d * std::sin(a) * tilt - 120 * t * (1 - t);
            const double w = (8 + (i % 3) * 6) * (1 - t);
            c.image({u - w / 2, v - w / 2, w, w}, "ui-smoke-flash", 1 - t);
        }
    }
}
static void phoenixCross(Canvas &c, double x, double y, double size, double alpha)
{
    if (alpha > 0)
        c.image({x - size * .5, y - size * .5, size, size}, "ui-phoenix-cross", alpha);
}
static void drawSpirit(Canvas &c, ShotKind kind, double x, double y, double angle, double size, double age, double alpha)
{
    constexpr const char *jadeHeads[] = {"ui-jade-0", "ui-jade-1", "ui-jade-2", "ui-jade-3",
                                     "ui-jade-4", "ui-jade-5", "ui-jade-6", "ui-jade-7"};
    constexpr const char *imugiHeads[] = {"ui-imugi-0", "ui-imugi-1", "ui-imugi-2", "ui-imugi-3",
                                          "ui-imugi-4", "ui-imugi-5", "ui-imugi-6", "ui-imugi-7"};
    const bool serpent = kind == ShotKind::Imugi;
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
static void warnSlam(Canvas &c, const Enemy &e, Point player)
{
    const double x = sx(e.p.x - player.x), y = sy(e.p.y - player.y);
    const double r = zoom * (e.paired ? slam_ring : slam_radius), arc = e.paired ? 360 : slam_arc;
    const double t = std::min(1., e.castAge / slamImpact);
    const int hue = e.paired ? 0xf04bff : 0xff4027;
    const double a = e.castAngle - arc * pi / 360, spread = arc * pi / 180;
    // The same ground projection as the hit test. The inner edge reaches the rim on impact.
    for (int i = 0; i <= 64; ++i)
    {
        const double u = a + i * spread / 64, dx = r * std::cos(u), dy = r * tilt * std::sin(u);
        const bool border = !e.paired && (i == 0 || i == 64);
        c.line(x + dx * .13, y + dy * .13, x + dx, y + dy, border ? ivory : hue, border ? 4 : r * spread / 64,
               border ? .95 : .09 + t * .11);
    }
    ring(c, x, y, r, ink, 1, 8, e.castAngle, arc);
    ring(c, x, y, r, hue, 1, 5, e.castAngle, arc);
    ring(c, x, y, r * (.14 + .86 * t), ivory, .95, 3, e.castAngle, arc);
}
static void drawSlam(Canvas &c, const Fx &f, Point player)
{
    const double x = sx(f.p.x - player.x), y = sy(f.p.y - player.y), t = f.age / f.duration();
    const double r = f.size * zoom, fade = 1 - t;
    const bool full = f.arc == 360;
    const int color = full ? 0xea60ff : 0xff7630;
    const double reach = r * (1 - std::pow(1 - t, 7));
    const double offset = full ? 0 : r * .29;
    const double cx = x + offset * std::cos(f.angle), cy = y + tilt * offset * std::sin(f.angle);
    stamp(c, "ui-ult-shade", cx, cy, r * 1.74, r * 1.26, fade * .84);
    stamp(c, "ui-smoke-flash", cx, cy, r * 1.24, r * .81, .9 - 2.8 * t);
    ring(c, x, y, reach, color, fade, 19, f.angle, f.arc);
    ring(c, x, y, reach, ivory, fade, 5, f.angle, f.arc);
    const int rays = full ? 22 : 12;
    for (int i = 0; i < rays; ++i)
    {
        const double a = f.angle + ((i + .5) / rays - .5) * f.arc * pi / 180;
        const double d = r * (.68 + .29 * std::abs(std::cos(4.2 * i)));
        double px = x + 32 * std::cos(a), py = y + 32 * tilt * std::sin(a);
        for (int j = 1; j <= 4; ++j)
        {
            const double b = a + .09 * std::sin(3 * i + j * 2.);
            const double nx = x + std::cos(b) * d * j / 4, ny = y + std::sin(b) * tilt * d * j / 4;
            const double opacity = fade * clearance(nx, ny, 14);
            c.line(px, py, nx, ny, ink, 13 - 2 * j, opacity);
            c.line(px, py, nx, ny, color, 7 - j, opacity);
            if (j == 2)
            {
                const double fork = a + .57 * std::sin(i * 7.);
                c.line(nx, ny, nx + std::cos(fork) * 68, ny + tilt * std::sin(fork) * 68, color, 3, opacity);
            }
            px = nx;
            py = ny;
        }
        const double h = (68 + 49 * std::cos(i * 9.)) * std::sin(pi * t);
        const double dx = std::cos(a), dy = std::sin(a) * tilt;
        const double u = x + dx * reach, v = y + dy * reach;
        const double dust = 68 + 67 * t;
        stamp(c, "ui-smoke-puff", u, v - h * .24, dust, dust * .78, .54 * fade * clearance(u, v, 19), a - t);
        stamp(c, "ui-ult-spark", u, v - h, 39, 39, fade, 3 * t + i);
        const double size = 17 + 7 * (i % 4);
        stamp(c, "ui-slam-shard", px - 32 * fade * dx, py - h - 32 * fade * dy, size, size, fade, a + t * 5);
    }
}
void Campaign::navigate(int action)
{
    if (action == int(Action::Back))
    {
        step = step == MenuStep::General ? MenuStep::Faction : MenuStep::Stage;
        showcase = 1;
        return;
    }
    const int direction = (action == int(Action::Next)) - (action == int(Action::Prev));
    const int slot = action - int(Action::Slot);
    const bool confirm = action == int(Action::Start);
    if (step == MenuStep::Stage)
    {
        if (action == int(Action::StageOne))
            secondStage = false;
        if (action == int(Action::StageTwo) && profile.wins > 0)
            secondStage = true;
        if (direction && profile.wins > 0)
            secondStage = !secondStage;
        const int choice = confirm ? int(secondStage) : slot;
        if (choice == 0 || (choice == 1 && profile.wins > 0))
        {
            secondStage = choice == 1;
            step = MenuStep::Faction;
        }
        return;
    }
    if (step == MenuStep::Faction)
    {
        constexpr int total = int(std::size(factions));
        faction = (faction + total + direction) % total;
        if (!confirm && (slot < 0 || slot >= total))
            return;
        if (!confirm)
            faction = slot;
        const auto members = factions[faction].members;
        if (std::find(members.begin(), members.end(), selected) == members.end())
            selected = members.front();
        tab = 0;
        step = MenuStep::General;
        return;
    }
    if (action >= int(Action::Tab) && action < int(Action::Tab) + 3)
        tab = action - int(Action::Tab);
    if (action == int(Action::Ultimate))
        showcase = 0;
    const auto members = factions[faction].members;
    const int total = int(members.size());
    int choice = action - int(Action::Select);
    if (slot >= 0 && slot < total)
        choice = members[slot];
    if (direction && total > 1)
    {
        const int index = int(std::find(members.begin(), members.end(), selected) - members.begin());
        choice = members[(index + total + direction) % total];
    }
    if (std::find(members.begin(), members.end(), choice) != members.end())
    {
        selected = choice;
        showcase = 1;
    }
}

void Campaign::act(int action)
{
    count = 0;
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
    if (!run && (step != MenuStep::General || action != int(Action::Start)))
    {
        navigate(action);
        return;
    }
    if (action == int(Action::Start) &&
        (!run || run->state == State::Lost || run->state == State::Won || run->state == State::Paused))
    {
        showcase = 1;
        if (run && run->state == State::Won)
            secondStage = true;
        run = std::make_unique<Game>(selected, nextSeed++, data::duration, secondStage ? luoyang : taoyuan);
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
void Campaign::selection(Canvas &c)
{
    const bool stages = step == MenuStep::Stage;
    c.image({365, 19, 550, 90}, "ui-scroll", 1);
    c.label(640, 62, 32, ivory, stages ? "Choose a Stage" : "Choose a Faction", true);
    if (stages)
    {
        for (int i = 0; i < 2; ++i)
        {
            const Stage &map = i ? luoyang : taoyuan;
            const bool locked = i == 1 && !profile.wins, focus = secondStage == bool(i);
            const double x = 365 + 550 * i, y = focus ? 131 : 143;
            if (!locked)
                buttons[count++] = {{x - 250, y, 500, 468}, int(Action::Slot) + i};
            c.image({x - 250, y, 500, 440}, i ? "ui-map-keep" : "ui-map-garden", locked ? .95 : 1);
            const double bob = focus ? 3 * std::sin(gardenTime * 2.6) : 0;
            stamp(c, foes[map.boss].sprite, x, y + 172 + bob, 514, 319, locked ? .93 : 1);
            c.label(x - 202, y + 48, 27, ivory, i ? "02" : "01", true);
            c.label(x, y + 331, 37, ivory, map.name, true);
            char boss[64];
            std::snprintf(boss, sizeof boss, "Boss  /  %s", map.bossName);
            c.label(x, y + 372, 22, gold, boss, true);
            if (locked)
            {
                c.image({x - 194, y + 397, 388, 67}, "ui-muted", 1);
                c.image({x - 154, y + 411, 34, 36}, "ui-padlock", 1);
                c.label(x + 21, y + 429, 19, ivory, "Defeat Zhang Jiao to unlock", true, 275);
            }
            else
            {
                c.image({x - 147, y + 397, 294, 67}, focus ? "ui-confirm" : "ui-small", 1);
                c.label(x, y + 429, 25, ivory, "Select Stage", true);
            }
        }
    }
    else
    {
        button(c, {1020, 34, 231, 60}, "Back to stages", int(Action::Back));
        constexpr double spacing = 1180. / std::size(factions);
        for (int i = 0; i < int(std::size(factions)); ++i)
        {
            const auto &group = factions[i];
            const double x = 50 + spacing * (i + .5), y = i == faction ? 124 : 139;
            Rect banner{x - 142, y, 284, 470};
            buttons[count++] = {banner, int(Action::Slot) + i};
            c.image(banner, group.banner, 1);
            c.label(x, y + 68, 36, ivory, group.name, true, 213);
            const double bob = i == faction ? 3 * std::sin(gardenTime * 2.6) : 0;
            stamp(c, heroes[group.leader].sprite, x, y + 236 + bob, 422, 262, 1);
            char title[48];
            std::snprintf(title, sizeof title, "%d %s", int(group.members.size()),
                          group.members.size() == 1 ? "General" : "Generals");
            c.image({x - 102, y + 354, 204, 55}, i == faction ? "ui-confirm" : "ui-small", 1);
            c.label(x, y + 380, 21, ivory, title, true);
        }
    }
    const char *labels[] = {stages ? "Stage" : (secondStage ? luoyang : taoyuan).name, "Faction", "General"};
    c.image({309, 636, 662, 56}, "ui-tip", .96);
    for (int i = 0; i < 3; ++i)
    {
        const double x = 430 + 210 * i;
        if (i)
            c.label(x - 105, 663, 20, gold, ">", true);
        c.label(x, 663, 21, i == int(step) ? gold : ivory, labels[i], true, 183);
    }
}

void Campaign::menu(Canvas &c)
{
    c.image({0, 0, 1280, 720}, "ui-garden", 1);
    if (step != MenuStep::General)
        c.box({0, 0, 1280, 720}, 0x1f1533, .47);
    for (int i = 0; i < 14; i++)
    {
        double t = std::fmod(gardenTime * (1 + i % 3) / 24. + i * .619, 1.);
        double x = 25 + (i * 137) % 548 + 94 * t + 38 * std::sin(12 * t + i);
        double size = 9 + 5 * std::sin(16 * t + i);
        c.image({x, 545 * t, size, size}, "ui-petal", .87 * std::sin(pi * t));
    }
    c.image({14, 8, 260, 104}, "ui-logo", 1);
    if (step != MenuStep::General)
    {
        selection(c);
        return;
    }
    const auto &h = heroes[selected];
    const auto &weapon = weapons[h.first];
    const auto &group = factions[faction];
    char str[160];
    c.image({-34, 91, 806, 501}, h.sprite, 1);
    if (isSpirit(weapon.shot) && showcase >= dragonRelease && showcase < .52)
    {
        double t = (showcase - dragonRelease) / (.52 - dragonRelease);
        drawSpirit(c, weapon.shot, 380 - 246 * t, 333 + 45 * t, .85 * pi, 188 * std::min(1., t * 4), t * .39,
                   std::min(1., (1 - t) * 5));
    }
    if (weapon.shot == ShotKind::Lightning && showcase >= saberRelease && showcase < .52)
    {
        const double t = (showcase - saberRelease) / (.52 - saberRelease);
        lightning(c, 351 + t * 201, 362 + t * 98, .46, 92 + 257 * t, t * .35, (1 - t) * 4);
    }
    if (weapon.shot == ShotKind::RedTiger && showcase >= saberRelease && showcase < .52)
    {
        const double t = (showcase - saberRelease) / (.52 - saberRelease);
        redTiger(c, 379 + t * 126, 333 + t * 91, .4, 141 + t * 159, t * .35, (1 - t) * 3);
    }
    if (weapon.shot == ShotKind::IceWave && showcase >= saberRelease && showcase < .52)
    {
        const double t = (showcase - saberRelease) / (.52 - saberRelease);
        iceWave(c, 396 + t * 143, 332 + t * 87, .45, 128 + t * 134, t * .35, (1 - t) * 3);
    }
    if (weapon.shot == ShotKind::Wind && showcase >= windRelease && showcase < .52)
    {
        const double t = (showcase - windRelease) / (.52 - windRelease);
        const double size = 120 + t * 215;
        stamp(c, "ui-wind-gust", 382 + 92 * t, 355 + 71 * t, size, size, (1 - t) * 3, 1.18);
    }
    if (weapon.shot == ShotKind::Phoenix && showcase < 2 * crossRelease)
    {
        // The garden camera faces the character, so the wave expands towards the viewer.
        double travel = (showcase - crossRelease) / crossRelease;
        double glow = std::clamp((travel + .25) * 4, 0., 1.) * std::clamp((1 - travel) * 3, 0., 1.);
        double flight = std::max(0., travel);
        phoenixCross(c, 369, 319 + 76 * flight, 140 + 260 * flight, glow);
    }
    if (group.members.size() > 1)
    {
        for (int d : {-1, 1})
        {
            Rect r{336. + d * 276, 324, 66, 66};
            c.image(r, d < 0 ? "ui-left" : "ui-right", 1);
            buttons[count++] = {r, d < 0 ? 5 : 6};
        }
    }
    c.image({177, 531, 201, 43}, "ui-tip", .83);
    c.label(277, 552, 17, ivory, "Drag to rotate", true);
    button(c, {387, 526, 171, 53}, "Try attack", 4);
    const double spacing = std::min(94., 660. / group.members.size());
    const double rackWidth = 37 + spacing * group.members.size();
    const double rackLeft = 366.5 - rackWidth / 2;
    if (group.members.size() > 1)
        c.image({rackLeft, 586, rackWidth, 120}, "ui-rack", 1);
    for (int i = 0; i < int(group.members.size()); ++i)
    {
        double x = rackLeft + 20 + spacing * i;
        const int id = group.members[i];
        bool focus = selected == id;
        const double side = spacing - (focus ? 0 : 6);
        Rect r{x - (focus ? 3 : 0), 646 - side / 2, side, side};
        c.image(r, portraits[id], 1);
        if (focus)
            c.image({r.x - 3, r.y - 19, side + 6, side + 23}, "ui-focus", 1);
        buttons[count++] = {r, int(Action::Select) + id};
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
        if (weapon.shot == ShotKind::IceWave)
        {
            c.label(842, 350, 21, umber, weapon.name, false, 365);
            c.label(842, 372, 16, tea, "Fires a piercing wave of ice.", false, 365);
        }
        else
            c.label(842, 357, 23, umber, weapon.name, false, 365);
        c.image({757, 391, 72, 72}, skillIcons[selected], 1);
        std::snprintf(str, sizeof str, "ULTIMATE    /    %.0fs cooldown", h.skill.cooldown);
        c.label(842, 410, 16, vermilion, str, false);
        if (h.skill.auraSeconds || h.skill.magnet)
        {
            c.label(842, 429, 21, umber, h.ultimate, false, 365);
            if (h.skill.magnet)
                c.label(842, 451, 16, tea, "Draws in all dropped EXP crystals.", false, 365);
            else
            {
                std::snprintf(str, sizeof str, "+%.0f%% speed and +%.0f%% damage for %.0fs",
                              h.skill.speedBonus * 100, h.skill.damageBonus * 100, h.skill.auraSeconds);
                c.label(842, 451, 16, tea, str, false, 365);
            }
        }
        else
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
    std::snprintf(str, sizeof str, "%s   /   %s", (secondStage ? luoyang : taoyuan).name, group.name);
    c.label(mid, 644, 19, tea, str, true, 449);
    button(c, {446, 26, 231, 60}, "Back to factions", int(Action::Back));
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
            Rect r{x, 236, 366, 285};
            c.image(r, "ui-blessing", 1);
            const char *icon = "ui-choice-heal", *tip = "Restore 30 HP", *kind = "Heal";
            if (o.kind == Offer::Boost)
            {
                kind = "Passive";
                icon = boostChoices[o.id];
                tip = passives[o.id].description;
            }
            else if (o.kind == Offer::Gear)
            {
                kind = "Equipment";
                icon = gearChoices[o.id];
                const auto &w = weapons[o.id];
                if (w.requiresId >= 0)
                {
                    std::snprintf(str, sizeof str, "Lv %d + %s to evolve", w.limit, passives[w.requiresId].name);
                    tip = str;
                }
                else
                    tip = "Evolved equipment";
            }
            // New blessings have a wide decorated badge. Keep the square fallback for future items.
            if (icon)
                c.image({x + 75, 252, 216, 120}, icon, 1);
            else
                c.image({x + 138, 267, 90, 90}, o.kind == Offer::Gear ? gearIcons[o.id] : boostIcons[o.id], 1);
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
    c.image({359, 145, 79, 79}, g.signatureEvolved() ? goldPortraits[selected] : portraits[selected], 1);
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
    const bool next = g.state == State::Won && !secondStage;
    button(c, {650, 530, 268, 65}, paused ? "Resume" : next ? "Next stage" : "Play again", paused ? 3 : 1, true);
    if (next)
        c.label(640, 608, 16, pine, "Luoyang Keep unlocked    /    Start at level 1", true);
}

void Campaign::hud(Canvas &c)
{
    const auto &g = *run;
    char str[128];
    if (g.bossSpawned && g.stage.boss == dongType)
        for (const auto &e : g.enemies)
            if (e.slamming() && e.castAge < slamImpact)
                warnSlam(c, e, g.p);
    // Incoming attacks, pickups and damage numbers must stay readable through the smoke.
    for (int i = 0; i < g.effectCount; ++i)
        if (g.effects[i].kind == Effect::Smoke)
            smokeBurst(c, g.effects[i], g.p);
    for (int i = 0; i < g.effectCount; ++i)
        if (g.effects[i].kind == Effect::Ultimate)
            drawUltimate(c, g.effects[i], g.p);
    const auto pads = g.stage.pads;
    for (int i = 0; i < int(pads.size()); i++)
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
        static constexpr const char *icons[] = {"ui-xp-blue", "ui-xp-jade", "ui-xp-violet"};
        static constexpr double sizes[] = {36, 42, 50};
        const int tier = gem.value >= 6 ? 2 : gem.value > 1 ? 1 : 0;
        const double size = sizes[tier], x = sx(gem.p.x - g.p.x), y = sy(gem.p.y - g.p.y);
        if (x < -size / 2 || x > viewWidth + size / 2 || y < -size || y > viewHeight + size)
            continue;
        // Keep the base near the drop point. The idle motion stops when the crystal is pulled in.
        const double lift = gem.magnet ? 0 : 1.5 * std::sin(3.6 * g.elapsed + gem.slot * 2.4);
        c.image({x - size / 2, y - size * .9 - lift, size, size}, icons[tier], 1);
    }
    if (g.auraTicks)
        stormAura(c, g);
    for (const auto &s : g.shots)
    {
        // The scene draws the flying model. Do not overlay the generic streak.
        if (s.kind == ShotKind::Spear)
            continue;
        double x = sx(s.p.x - g.p.x), y = sy(s.p.y - g.p.y) - 31 * battleHeroScale;
        if (isSpirit(s.kind))
        {
            double age = dragonLifetime - s.life;
            drawSpirit(c, s.kind, x, y, std::atan2(s.vy, s.vx), 2.25 * zoom * s.r * std::min(1., age / .09), age,
                       std::min(1., s.life / .12));
            continue;
        }
        if (s.kind == ShotKind::Lightning)
        {
            const double age = weapons[s.type].levels[0].lifetime - s.life;
            const double length = std::min(s.r * zoom * 5.4, 46 + age * 1150);
            lightning(c, x, y, std::atan2(s.vy * tilt, s.vx), length, age, std::min(1., s.life * 10));
            continue;
        }
        if (s.kind == ShotKind::RedTiger || s.kind == ShotKind::TigerPack)
        {
            const bool pack = s.kind == ShotKind::TigerPack;
            const double age = (pack ? tigerChargeTime : weapons[s.type].levels[0].lifetime) - s.life;
            const double angle = std::atan2(s.vy * tilt, s.vx);
            const double size = (pack ? 3.15 : 3.7) * s.r * zoom * std::min(1., (pack ? .32 : .6) + age * 3);
            redTiger(c, x, y, angle, size, age + (pack ? (s.slot % tigerCount) * .04 : 0), std::min(1., s.life * 8));
            continue;
        }
        if (s.kind == ShotKind::IceWave)
        {
            const double age = weapons[s.type].levels[0].lifetime - s.life;
            const double angle = std::atan2(s.vy * tilt, s.vx);
            const double scale = weapons[s.type].levels[0].count > 1 ? 2.35 : 3.25;
            const double size = scale * s.r * zoom * std::min(1., .52 + age * 5);
            iceWave(c, x, y, angle, size, age, std::min(1., s.life * 8));
            continue;
        }
        if (s.kind == ShotKind::Wind)
        {
            const double age = weapons[s.type].levels[0].lifetime - s.life;
            const double size = 3.6 * zoom * s.r * std::min(1., .65 + age * 5);
            const double angle = std::atan2(s.vy * tilt, s.vx);
            const double fade = std::min(1., s.life * 8);
            stamp(c, "ui-wind-gust", x, y, size, size, fade, angle);
            for (int i = 0; i < 3; ++i)
            {
                const double spin = age * 14 + i * 2 * pi / 3;
                const double lag = .08 + .05 * std::sin(spin);
                const double drift = .29 * size * std::cos(spin);
                stamp(c, "ui-wind-leaf", x - s.vx * lag * zoom - drift * std::sin(angle),
                      y - s.vy * lag * zoom * tilt + drift * std::cos(angle), .19 * size, .095 * size, fade, angle + spin);
            }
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
        const bool golden = b.kind == ShotKind::GoldenTalisman;
        const double age = volley_lifetime - b.life;
        const double lift = 16 + 61 * std::max(0., 1 - age / .22);
        const double x = sx(b.p.x - g.p.x), y = sy(b.p.y - g.p.y) - lift;
        const double angle = std::atan2(b.vy * tilt, b.vx);
        const double flutter = .14 * std::sin(age * 18 + b.slot);
        const double size = golden ? 66 : 58;
        stamp(c, golden ? "ui-talisman-gold" : "ui-talisman", x, y, size, size * .65, 1, angle + flutter);
    }
    for (int i = 0; i < g.effectCount; i++)
    {
        const auto &f = g.effects[i];
        if (f.kind == Effect::Smoke || f.kind == Effect::Ultimate)
            continue;
        double t = f.age / f.duration(), x = sx(f.p.x - g.p.x), y = sy(f.p.y - g.p.y);
        if (f.kind == Effect::Slam)
        {
            drawSlam(c, f, g.p);
            continue;
        }
        if (f.kind == Effect::IceBloom)
        {
            // Mark the moment the hair changes without spending the ultimate or applying another hit.
            glacialCrown(c, x, y, f.size * zoom, t, std::min(1., (1 - t) * 2.6));
            continue;
        }
        if (f.kind == Effect::Hit)
        {
            std::snprintf(str, sizeof str, "%d", f.value);
            c.label(x, y - 54 - t * 56, 18, gold, str, true);
            continue;
        }
        int hue = f.kind == Effect::Shock ? red : f.kind == Effect::Heal ? jade : hues[f.value % 8];
        double r = f.size * zoom * (.5 + .5 * std::sin(t * pi * .5));
        ring(c, x, y - 12, r, hue, 1 - t, 7, f.angle, f.arc);
        ring(c, x, y - 16, r * .96, ivory, 1 - t, 2, f.angle, f.arc);
    }
    ring(c, 640, 360, 28 * battleHeroScale, g.guard > 0 ? gold : jade, .9, 3);
    c.image({15, 15, 362, 97}, "ui-hud", .97);
    c.image({22, 22, 83, 83}, g.signatureEvolved() ? goldPortraits[selected] : portraits[selected], 1);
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
                if (e.slamming() && e.castAge < slamImpact)
                {
                    c.image({525, 135, 230, 45}, "ui-plaque", .95);
                    c.label(640, 157, 18, ivory, e.paired ? "AFTERSHOCK   /   Flee!" : "SLAM   /   Dodge!", true, 203);
                }
                bar(c, {450, 85, 380, 12}, e.hp / e.total, e.golden() ? gold : red);
                if (e.type == dongType)
                    c.box({639, 83, 2, 16}, gold, .98);
                c.label(640, 118, 20, gold, g.stage.bossName, true);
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
    c.image({1001, 623, 72, 72}, skillIcons[selected], ready || g.auraTicks ? 1 : .65);
    if (g.auraTicks)
        std::snprintf(str, sizeof str, "Storm  %.0fs", std::ceil(g.auraTicks * dt));
    else if (g.ultimateCd > 0)
        std::snprintf(str, sizeof str, "Ready in %.0fs", std::ceil(g.ultimateCd));
    else
        std::snprintf(str, sizeof str, "%s", g.safe ? "In sanctuary" : "Ultimate");
    c.label(1155, 648, 21, ivory, str, true, 156);
    c.label(1155, 673, 15, gold, g.auraTicks ? "AURA ACTIVE" : "SPACE", true);
    if (g.elapsed < 7)
    {
        c.image({239, 638, 706, 49}, "ui-tip", .94);
        std::snprintf(str, sizeof str, "%s    /    Survive 10 minutes and defeat %s", g.stage.name, g.stage.bossName);
        c.label(592, 662, 18, ivory, str, true, 660);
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
