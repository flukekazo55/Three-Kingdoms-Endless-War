#include "../Source/EndlessWar/War.h"
#include <cassert>
#include <cstdio>
#include <memory>
using namespace ew;
static void replay(int id)
{
    auto run = std::make_unique<Game>(id);
    auto &g = *run;
    for (int n = 0; n < 54000; n++)
    {
        double a = n / 60. * (n < 36000 ? .8 : .55);
        g.step(id ? std::cos(a) : 0, id ? std::sin(a) : 0, false);
        if (g.state == State::Choice && g.level == 2)
        {
            assert(n + 1 == (id ? 545 : 615));
            assert(g.offers[0].id == (id ? 1 : 4));
        }
        while (g.state == State::Choice)
            g.choose(0);
        if (n == 599 || n == 3599 || n == 35999 || g.state != State::Playing)
            printf("%s %d HP %.1f K %d L %d X %d E %d G %d state %d\n", g.hero.name, n + 1, g.hp, g.kills, g.level,
                   g.xp, g.enemies.size, g.gems.size, int(g.state));
        if (n == 599)
        {
            assert(g.kills == (id ? 7 : 4));
            assert(g.hp == (id ? 94 : 130));
        }
        if (n == 3599)
            assert(g.kills == (id ? 84 : 86));
        if (n == 35999)
            assert(!g.bossSpawned);
        if (n == 36000)
            assert(g.bossSpawned);
        if (g.state != State::Playing)
        {
            assert(g.state == (id ? State::Won : State::Lost));
            assert(n + 1 == (id ? 38985 : 36698));
            assert(g.kills == (id ? 4115 : 4113));
            return;
        }
    }
    assert(false);
}
int main()
{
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
    replay(4);
}
