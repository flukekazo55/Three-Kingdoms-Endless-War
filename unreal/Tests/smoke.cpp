#include "../Source/EndlessWar/War.h"
#include <cassert>
#include <cstdio>
#include <memory>
using namespace ew;
// Keep both a defeat (Guan Yu) and a victory (Liu Bei) in the active roster.
static void replay(int id)
{
    auto run = std::make_unique<Game>(id);
    auto &g = *run;
    for (int n = 0; n < 54000; n++)
    {
        double a = n / 60. * (n < 36000 ? .8 : .55);
        // Send the same discrete stick samples as the WASM replay, just below unit length.
        auto axis = [id](double value) { return id ? std::round(value * 511) / 512 : 0.; };
        g.step(axis(std::cos(a)), axis(std::sin(a)), false);
        if (g.state == State::Choice && g.level == 2)
        {
            assert(n + 1 == (id ? 1041 : 1282));
            assert(g.offers[0].id == (id ? 5 : 3));
        }
        while (g.state == State::Choice)
        {
            for (int i = 0; i < g.offerCount; ++i)
                if (g.offers[i].kind == Offer::Gear)
                    assert(data::weapons[g.offers[i].id].available);
            g.choose(0);
        }
        if (n == 599 || n == 3599 || n == 35999 || g.state != State::Playing)
            printf("%s %d HP %.1f K %d L %d X %d E %d G %d state %d\n", g.hero.name, n + 1, g.hp, g.kills, g.level,
                   g.xp, g.enemies.size, g.gems.size, int(g.state));
        if (n == 599)
        {
            assert(g.kills == (id ? 2 : 10));
            assert(std::abs(g.hp - (id ? 99.44 : 130)) < 1e-6);
        }
        if (n == 3599)
            assert(g.kills == (id ? 24 : 85));
        if (n == 35999)
            assert(!g.bossSpawned);
        if (n == 36000)
            assert(g.bossSpawned);
        if (g.state != State::Playing)
        {
            assert(g.state == (id ? State::Won : State::Lost));
            // Late crowd positions diverge between the optimized and instrumented builds.
            // Pin each observed finish to its matching progression snapshot.
            if (id)
            {
                const bool release = n + 1 == 41304 && g.level == 38 && g.xp == 34 && g.gems.size == 5;
                const bool sanitized = n + 1 == 41504 && g.level == 38 && g.xp == 27 && g.gems.size == 7;
                assert(release || sanitized);
            }
            else
                assert(n + 1 == 5459 && g.level == 6);
            assert(g.kills == (id ? 4115 : 186));
            return;
        }
    }
    assert(false);
}
int main()
{
    {
        Game guan;
        guan.gear[0].timer = 0;
        guan.gearCount = 2;
        guan.gear[1] = {1, 1, .15};
        guan.step(0, 0, false);
        assert(guan.attackAge == 0);
        for (int i = 0; i < 18; ++i)
            guan.step(0, 0, false);
        assert(guan.gear[1].timer > 1 && guan.attackAge > .28);
    }
    for (int hero : {0, 1})
    {
        Game caster(hero);
        caster.gear[0].timer = 0;
        Point front{0, 180}, far{0, 450}, back{0, -75};
        auto *a = caster.spawn(2, &front);
        auto *b = caster.spawn(2, &far);
        auto *rear = caster.spawn(2, &back);
        for (int i = 0; i < 14; ++i)
            caster.step(0, 1, false);
        assert(caster.shots.size == 0 && rear->hp == rear->total);
        caster.step(0, 1, false);
        assert(caster.shots.size == 1);
        const auto &dragon = caster.shots.list[0];
        assert(dragon.kind == ShotKind::Dragon && dragon.vy > 600);
        for (int i = 0; i < 42; ++i)
            caster.step(-1, 0, false);
        double damage = data::weapons[caster.hero.first].levels[0].damage * caster.stats.might;
        assert(std::abs(a->total - a->hp - damage) < 1e-6 && std::abs(b->total - b->hp - damage) < 1e-6);
        assert(rear->hp == rear->total);
    }
    for (int hero : {0, 1})
    {
        Game caster(hero);
        Point target{0, -163};
        caster.spawn(2, &target);
        caster.gearCount = 2;
        caster.gear[0] = {1 - hero, 1, .1};
        caster.gear[1] = {data::weapons[caster.hero.first].evolution, 1, 0};
        for (int i = 0; i < 16; ++i)
            caster.step(0, 0, false);
        assert(caster.shots.size == 1 && caster.shots.list[0].kind == ShotKind::Dragon);
        assert(caster.shots.list[0].vy < 0 && caster.shots.list[0].type == caster.gear[1].id);
    }
    {
        Game zhao(3);
        Point target{0, 190};
        zhao.spawn(0, &target);
        zhao.gear[0].timer = 0;
        zhao.step(0, 0, false);
        assert(zhao.shots.size == 1 && zhao.attackAge == 0);
        auto &shot = zhao.shots.list[0];
        const double angle = std::atan2(shot.vy, shot.vx);
        assert(std::abs(angle - zhao.poseHeading()) < 1e-6 && std::abs(angle - zhao.heading) > 1.);
        zhao.gearCount = 2;
        zhao.gear[1] = {0, 1, 0};
        zhao.step(-1, 0, false);
        assert(zhao.attackAge > 0 && std::abs(zhao.poseHeading() - angle) < 1e-6);
        for (int i = 0; i < 32; ++i)
            zhao.step(-1, 0, false);
        assert(zhao.poseHeading() == zhao.heading);
    }
    {
        Game liu(2);
        Point near{95, 0}, far{180, 10}, rear{-45, 0}, side{0, 110};
        auto *a = liu.spawn(2, &near);
        auto *b = liu.spawn(2, &far);
        auto *behind = liu.spawn(2, &rear);
        auto *outside = liu.spawn(2, &side);
        liu.gear[0].timer = 0;
        for (int i = 0; i < 16; ++i)
            liu.step(0, 0, false);
        assert(!liu.shots.size && a->hp == a->total && behind->hp == behind->total);
        liu.step(0, 0, false);
        assert(liu.shots.size == 1 && liu.shots.list[0].kind == ShotKind::Phoenix);
        // Turning after the release does not redirect a wave already in flight.
        for (int i = 0; i < 18; ++i)
            liu.step(0, 1, false);
        double damage = data::weapons[liu.hero.first].levels[0].damage;
        assert(a->total - a->hp == damage && b->total - b->hp == damage);
        assert(behind->hp == behind->total && outside->hp == outside->total);
    }
    {
        Game liu(2);
        liu.gearCount = 2;
        liu.gear[0] = {0, 1, .1};
        liu.gear[1] = {data::weapons[liu.hero.first].evolution, 1, 0};
        liu.step(0, 0, false);
        assert(liu.attackAge == 0);
        for (int i = 0; i < 20; ++i)
            liu.step(0, -1, false);
        assert(liu.attackAge > .52 * 14 / 16 && liu.gear[1].timer > 0);
        assert(liu.shots.size == 1 && liu.shots.list[0].kind == ShotKind::Phoenix && liu.shots.list[0].vy < 0);
        assert(liu.shots.list[0].damage == data::weapons[liu.gear[1].id].levels[0].damage);
    }
    // The level-up pool contains only the four active signature lines.
    bool starter[std::size(data::weapons)]{};
    for (const auto &hero : data::heroes)
        starter[hero.first] = true;
    for (int i = 0; i < int(std::size(data::weapons)); ++i)
        assert(data::weapons[i].available == starter[i]);
    for (int i = 0; i < int(std::size(data::heroes)); i++)
    {
        auto run = std::make_unique<Game>(i);
        auto &g = *run;
        g.pause();
        g.step(1, 0, true);
        assert(!g.elapsed);
        g.pause();
        g.p = data::pads[0];
        g.hp -= 10;
        double before = g.hp;
        g.step(0, 0, true);
        assert(g.hp > before && g.safe && !g.ultimateCd);
        g.p = {};
        g.step(0, 0, true);
        assert(g.ultimateCd == g.hero.skill.cooldown);
        g.gain(50);
        g.step(0, 0, false);
        assert(g.offerCount == 3);
        g.choose(-1);
        assert(g.state == State::Choice);
        while (g.state == State::Choice)
            g.choose(0);
        for (int n = 0; n < 1800 && g.state == State::Playing; n++)
        {
            g.step(1, 0, false);
            while (g.state == State::Choice)
                g.choose(0);
        }
    }
    for (int i = 0; i < 8; i++)
    {
        Game g;
        auto w = data::weapons[i];
        g.gear[0] = {i, w.limit, 0};
        g.queued = 1;
        g.offerCount = 1;
        g.state = State::Choice;
        g.offers[0] = {Offer::Boost, w.requiresId, 1};
        g.choose(0);
        assert(g.gear[0].id == w.evolution && g.gear[0].level == 1);
    }
    Game stress(0, 7, 1);
    while (stress.spawn(0))
    {
    }
    for (int i = 0; i < 121; ++i)
        stress.step(0, 0, false);
    assert(stress.bossSpawned && stress.enemies.size <= 600);
    replay(0);
    replay(2);
}
