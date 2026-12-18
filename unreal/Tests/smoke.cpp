#include "../Source/EndlessWar/Campaign.h"
#include <bit>
#include <cassert>
#include <cstdio>
#include <memory>
#include <string_view>
using namespace ew;
static void replay(int id, bool evolve = false)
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
            assert(n + 1 == (id ? 523 : 1282));
            assert(g.offers[0].kind == Offer::Boost && g.offers[0].id == (id ? 0 : 1));
        }
        while (g.state == State::Choice)
        {
            for (int i = 0; i < g.offerCount; ++i)
                if (g.offers[i].kind == Offer::Gear)
                    assert(data::weapons[g.offers[i].id].available);
            // Same seed-7 sword choices as wasm.mjs.
            const std::string_view picks = evolve ? "0000220011221101112011021221202" : "000021100222011001021222110222001";
            const int pick = id && g.level < int(picks.size()) ? picks[g.level] - '0' : 0;
            assert(pick < g.offerCount);
            g.choose(pick);
        }
        if (n == 599 || n == 3599 || n == 35999 || g.state != State::Playing)
            printf("%s %d HP %.1f K %d L %d X %d E %d G %d state %d\n", g.hero.name, n + 1, g.hp, g.kills, g.level,
                   g.xp, g.enemies.size, g.gems.size, int(g.state));
        if (n == 599)
        {
            assert(g.kills == (id ? 8 : 10));
            assert(std::abs(g.hp - (id ? 110 : 130)) < 1e-6);
        }
        if (n == 3599)
            assert(g.kills == (id ? 88 : 85));
        if (n == 35999)
            assert(!g.bossSpawned);
        if (n == 36000)
            assert(g.bossSpawned);
        if (g.state != State::Playing)
        {
            assert(g.state == (evolve ? State::Won : State::Lost));
            if (id)
            {
                assert(g.signatureEvolved() == evolve);
                assert(n + 1 == (evolve ? 38510 : 38115));
                assert(g.level == (evolve ? 31 : 33) && g.xp == (evolve ? 181 : 249));
                assert(g.gems.size == (evolve ? 264 : 271));
                assert(g.kills == (evolve ? 4115 : 4114));
            }
            else
                assert(n + 1 == 19841 && g.level == 9 && g.kills == 1443);
            return;
        }
    }
    assert(false);
}
static void testZhangJiao()
{
    {
        Game g;
        g.gear[0].timer = 10;
        Point close{0, 40};
        auto *boss = g.spawn(data::bossType, &close);
        boss->volley = 10;
        for (int i = 0; i < 120; ++i)
            g.step(0, 0, false);
        assert(g.hp == g.stats.maxHp && !g.bolts.size && !g.effectCount);
    }
    for (bool gold : {false, true})
    {
        Game g;
        g.gear[0].timer = 10;
        Point at{0, -355};
        auto *boss = g.spawn(data::bossType, &at);
        boss->hp = boss->total * .5 - (gold ? 1 : 0);
        boss->volley = 0;
        g.step(0, 0, false);
        assert(boss->golden() == gold && !boss->rightHand() && boss->throwAge() == 0);
        while (boss->castAge + dt < talismanRelease)
            g.step(0, 0, false);
        assert(!g.bolts.size);
        g.step(0, 0, false);
        // Check the active palm relative to the facing direction, even if a building deflects the boss.
        auto palmSide = [&](const Shot &shot) {
            return (shot.p.x - boss->p.x) * (g.p.y - boss->p.y) - (shot.p.y - boss->p.y) * (g.p.x - boss->p.x);
        };
        assert(g.bolts.size == 7 && palmSide(g.bolts.list[3]) > 0);
        if (!gold)
            --boss->hp; // Crossing half health after release cannot recolour a shot in flight.
        while (boss->castAge + dt < throwDuration + talismanRelease)
            g.step(0, 0, false);
        assert(g.bolts.size == 7 && boss->rightHand() == gold);
        const double age = boss->throwAge();
        g.pause();
        g.step(0, 0, false);
        assert(boss->throwAge() == age && g.bolts.size == 7);
        g.pause();
        g.step(0, 0, false);
        assert(g.bolts.size == (gold ? 14 : 7));
        if (gold)
            assert(palmSide(g.bolts.list[10]) < 0);
        for (const auto &b : g.bolts)
        {
            assert(b.kind == (gold ? ShotKind::GoldenTalisman : ShotKind::Talisman));
            assert(b.damage == (gold ? 27 : 18));
            assert(std::abs(std::hypot(b.vx, b.vy) - 340) < 1e-6);
        }
        for (int i = 0; i < 70; ++i)
            g.step(0, 0, false);
        const double hit = (gold ? 27 : 18) - g.stats.armor;
        assert(!boss->rightHand() && g.hp == g.stats.maxHp - (gold ? 2 : 1) * hit);
    }
}

static void testSunJian()
{
    for (bool evolved : {false, true})
    {
        Game g(6);
        const auto &saber = data::weapons[g.hero.first];
        g.gear[0] = {evolved ? saber.evolution : g.hero.first, 1, 0};
        Point at{0, -210};
        g.spawn(2, &at);
        g.step(1, 0, false);
        while (g.attackAge + dt < saberRelease)
            g.step(1, 0, false);
        assert(!g.shots.size);
        g.step(1, 0, false);
        assert(g.shots.size == 1 && g.signatureEvolved() == evolved);
        const auto &shot = g.shots.list[0];
        assert(shot.kind == ShotKind::RedTiger && shot.damage == (evolved ? 64 : 17) * 1.25);
        assert(std::abs(std::atan2(shot.vy, shot.vx) - g.poseHeading()) < 1e-6);
    }
    {
        Game g(6);
        Point north{0, -120};
        g.spawn(2, &north);
        g.gear[0].timer = 0;
        g.step(0, 0, false);
        assert(g.poseHeading() == -pi / 2);
        // During a normal wind-up, facing can differ from movement.
        for (int i = 0; i < 17; ++i)
            g.step(1, 0, true);
        assert(g.shots.size == tigerCount && g.shots.list[2].vy < 0 && std::abs(g.shots.list[2].vx) < 1e-6);
    }
    Game g(6);
    Point front{250, 0}, rear{-90, 0};
    auto *a = g.spawn(2, &front);
    auto *b = g.spawn(2, &rear);
    a->hp = b->hp = 500;
    g.step(1, 0, true);
    assert(g.ultimateCd == 26 && a->hp == 500 && b->hp == 500 && !g.shots.size);
    while (g.attackAge + dt < saberRelease)
        g.step(0, 0, true);
    g.step(0, 0, true);
    assert(g.shots.size == 5);
    for (int i = 0; i < tigerCount; ++i)
    {
        const auto &s = g.shots.list[i];
        assert(s.kind == ShotKind::TigerPack && s.damage == 85 && s.vx > 0);
        assert(std::abs(std::atan2(s.vy, s.vx) - (i - 2) * 16 * pi / 180) < 1e-6);
    }
    const double life = g.shots.list[0].life;
    g.pause();
    g.step(0, 1, true);
    assert(g.shots.list[0].life == life);
    g.pause();
    for (int i = 0; i < 45; i++)
        g.step(0, 1, true);
    assert(g.shots.size == 5 && a->hp == 415 && b->hp == 500);
    for (int i = 0; i < 15; i++)
        g.step(0, 1, true);
    assert(!g.shots.size && g.ultimateCd > 0);
}

static void testLuBu()
{
    for (bool evolved : {false, true})
        for (bool aura : {false, true})
        {
            Game g(7);
            const auto &base = data::weapons[g.hero.first];
            g.gear[0] = {evolved ? base.evolution : g.hero.first, 1, 0};
            Point at{0, -200};
            auto *target = g.spawn(2, &at);
            target->hp = 800;
            g.step(1, 0, false);
            while (g.attackAge + dt < saberRelease)
                g.step(1, 0, false);
            assert(!g.shots.size);
            // Press during the wind-up. The bonus is sampled at release.
            g.step(1, 0, aura);
            assert(g.shots.size == (evolved ? 3 : 1) && target->hp == 800);
            const auto &center = g.shots.list[g.shots.size / 2];
            assert(center.kind == ShotKind::Lightning && center.vy < 0);
            assert(std::abs(std::atan2(center.vy, center.vx) - g.poseHeading()) < 1e-6);
            const double damage = (evolved ? 48 : 16) * 1.3 * (aura ? 1.6 : 1);
            assert(std::abs(center.damage - damage) < 1e-6);
            for (int n = 0; n < 20; ++n)
                g.step(0, 0, false);
            assert(target->hp <= 800 - damage);
        }
    Game g(7);
    g.gear[0].timer = 30;
    g.gain(g.target);
    g.step(0, 0, true);
    assert(g.auraTicks == 480 && g.ultimateCd == 28 && !g.effectCount);
    g.step(1, 0, true);
    assert(g.state == State::Choice && g.auraTicks == 480);
    g.offers[0] = {Offer::Boost, data::weapons[g.hero.first].requiresId, 1};
    g.choose(0);
    assert(g.stats.moveSpeed == 187);
    g.pause();
    g.step(1, 0, true);
    assert(g.auraTicks == 480 && !g.p.x);
    g.pause();
    g.gear[g.gearCount++] = {data::heroes[6].first, 1, 0};
    Point at{310, 0};
    g.spawn(2, &at);
    g.step(1, 0, true);
    assert(std::abs(g.p.x - 187 * 1.45 * dt) < 1e-6);
    assert(g.shots.size == 1 && std::abs(g.shots.list[0].damage - 17 * 1.3 * 1.6) < 1e-6);
    g.gear[1].timer = 30;
    for (int i = 1; i < 480; ++i)
        g.step(0, 0, true);
    assert(!g.auraTicks && g.ultimateCd > 19.99 && g.ultimateCd < 20.01);
    const double before = g.p.x;
    g.step(1, 0, true);
    assert(!g.auraTicks && std::abs(g.p.x - before - 187 * dt) < 1e-6);
}

static void replayLuoyang()
{
    // Seed 7, Liu Bei. Run through a close swing or retreat beyond its rim.
    Game g(2, 7, 600, luoyang);
    constexpr std::string_view choices = "0100002220101020122002000110100001200122";
    int front = 0, ring = 0;
    for (int n = 0; n < 42000 && g.state == State::Playing; ++n)
    {
        double a = n / 60. * (n < 36000 ? .8 : .55);
        if (g.bossSpawned)
            for (const auto &b : g.enemies)
                if (b.type == data::dongType)
                {
                    const double x = g.p.x - b.p.x, y = g.p.y - b.p.y, r = std::hypot(x, y);
                    a = std::atan2(y, x);
                    if (b.slamming() && !b.paired && b.castAge <= slamImpact + .001)
                    {
                        if (r < 154 || std::cos(a - b.castAngle) < 0)
                            a = b.castAngle + pi;
                    }
                    else if (b.slamming() && (b.paired ? b.castAge <= slamImpact + .001 : b.hp < b.total * .55))
                    {
                        if (r > 287)
                            a += 1.6;
                    }
                    else
                        a += r > 150 ? 2.4 : 1.4;
                }
        auto axis = [](double v) { return std::round(v * 511) / 512; };
        g.step(axis(std::cos(a)), axis(std::sin(a)), true);
        for (int i = 0; i < g.effectCount; ++i)
            if (g.effects[i].kind == Effect::Slam && !g.effects[i].age)
                ++(g.effects[i].arc == 360 ? ring : front);
        while (g.state == State::Choice)
        {
            assert(size_t(g.level - 2) < choices.size());
            const int pick = choices[g.level - 2] - '0';
            assert(pick < g.offerCount);
            g.choose(pick);
        }
    }
    assert(g.state == State::Won && g.bossDefeated && front > ring && ring > 0);
    printf("Luoyang won at %.1fs, %d frontal slams, %d aftershocks\n", g.elapsed, front, ring);
}

static void testLuoyang()
{
    Campaign app;
    app.act(int(Action::StageTwo));
    app.act(int(Action::Slot) + 1);
    assert(!app.secondStage && app.step == MenuStep::Stage);
    app.act(int(Action::Start));
    assert(!app.run && app.step == MenuStep::Faction);
    app.act(int(Action::Prev));
    app.act(int(Action::Start));
    assert(!app.run && app.step == MenuStep::General && app.selected == 7);
    app.act(int(Action::Select));
    app.act(int(Action::Next));
    assert(app.selected == 7);
    app.act(int(Action::Back));
    app.act(int(Action::Back));
    assert(app.step == MenuStep::Stage);
    app.act(int(Action::Slot));
    app.act(int(Action::Slot));
    assert(!app.run && app.selected == 0);
    app.act(int(Action::Start));
    assert(app.run->stage.boss == data::bossType);
    app.run->bossDefeated = true;
    app.tick(dt, 0, 0);
    assert(app.profile.wins == 1 && app.run->state == State::Won);
    app.act(int(Action::Start));
    auto &next = *app.run;
    assert(app.secondStage && next.level == 1 && next.stage.boss == data::dongType);
    assert(next.enemies.size == int(luoyang.patrol.size()));
    for (auto &e : next.enemies)
        assert(std::string_view(data::foes[e.type].sprite).starts_with("enemy-liang-"));
    next.elapsed = data::duration;
    next.step(0, 0, false);
    assert(next.bossSpawned && next.enemies.list[next.enemies.size - 1].type == data::dongType);
    next.p = {1009, 1009};
    next.step(1, 0, false);
    assert(next.p.x == luoyang.extent - 14);

    for (int scenario = 0; scenario < 5; ++scenario)
    {
        Game g(0, 7, 600, luoyang);
        g.enemies.size = 0;
        g.gear[0].timer = 10;
        g.stats.armor = g.stats.regen = 0;
        g.stats.maxHp = g.hp = 200;
        Point at{-170, 0};
        auto *boss = g.spawn(data::dongType, &at);
        boss->hp = boss->total * .5 - (scenario == 0 ? 0 : 1);
        g.step(0, 0, false);
        assert(boss->slamming() && !boss->secondClip() && boss->castAngle == 0);
        g.pause();
        g.step(1, 0, false);
        assert(boss->castAge == dt);
        g.pause();
        if (scenario == 2)
            g.p = {-280, 0}; // Dodge behind the locked frontal arc, still inside the second hit.
        if (scenario == 3)
            g.p = {150, 0}; // Outside both radii.
        if (scenario == 4)
            g.p = {-118, 267}; // Inside the wide edge of the cone, outside the ring.
        for (int i = 1; i < 53; ++i)
            g.step(0, 0, false);
        assert(g.hp == 200 && boss->p.x == at.x && boss->p.y == at.y);
        g.step(0, 0, false);
        const double after = scenario == 2 || scenario == 3 ? 200 : 200 - data::slam_damage;
        assert(g.hp == after);
        for (int i = 54; i < 125; ++i)
            g.step(0, 0, false);
        assert(g.slamCount == 1 && g.hp == after && boss->secondClip() == (scenario != 0));
        g.step(0, 0, false);
        const bool two = scenario == 1 || scenario == 2;
        assert(g.hp == after - (two ? data::slam_followDamage : 0));
        for (int i = 126; i < 150; ++i)
            g.step(0, 0, false);
        assert(g.slamCount == (scenario ? 2 : 1));
        assert(!boss->slamming() && !g.bolts.size && g.hp == after - (two ? data::slam_followDamage : 0));
    }
}

int main()
{
    testLuoyang();
    replayLuoyang();
    testLuBu();
    testSunJian();
    testZhangJiao();
    for (int id = 0; id < int(std::size(data::heroes)); ++id)
    {
        Game g(id);
        if (data::weapons[g.hero.first].shot == ShotKind::RedTiger || g.hero.skill.auraSeconds)
            continue; // Moving hitboxes and timed buffs have their own tests above.
        g.gear[0].timer = 5;
        g.step(0, -1, true);
        assert(g.effectCount == 1 && g.effects[0].kind == Effect::Ultimate);
        const auto &cast = g.effects[0];
        assert(cast.value == g.hero.first && cast.size == g.hero.skill.radius && cast.arc == g.hero.skill.arc);
        assert(std::abs(cast.angle + pi / 2) < 1e-6);
        const auto start = g.p;
        for (int i = 0; i < 32; ++i)
            g.step(1, 0, true);
        assert(g.effectCount == 1 && cast.age > .5 && cast.p.x == start.x && cast.p.y == start.y);
        assert(g.p.x > start.x && std::abs(cast.angle + pi / 2) < 1e-6);
        g.pause();
        double age = cast.age;
        g.step(1, 0, true);
        assert(cast.age == age);
        g.pause();
        for (int i = 0; i < 50; ++i)
            g.step(0, 0, true);
        assert(g.effectCount == 0 && g.ultimateCd > 0);
    }
    {
        Game g;
        g.effectCount = int(std::size(g.effects));
        for (auto &effect : g.effects)
            effect.kind = Effect::Hit;
        g.step(0, 0, true);
        assert(g.effects[0].kind == Effect::Ultimate);
    }
    {
        Game g;
        g.gear[0].timer = 5;
        for (int i = 0; i < data::smoke_nearbyEnemies; ++i)
        {
            const double angle = i * 2 * pi / data::smoke_nearbyEnemies;
            Point at{90 * std::cos(angle), 90 * std::sin(angle)};
            g.spawn(0, &at);
        }
        g.step(0, 0, false);
        assert(g.itemCd == data::smoke_cooldown && g.guard == data::smoke_guard);
        assert(g.effectCount == 1 && g.effects[0].kind == Effect::Smoke);
        const auto burst = g.effects[0];
        assert(burst.size == data::smoke_radius);
        for (int i = 0; i < 32; ++i)
            g.step(1, 0, false);
        assert(g.effectCount == 1 && g.effects[0].age > .4);
        assert(g.effects[0].p.x == burst.p.x && g.p.x > burst.p.x);
        g.pause();
        const double age = g.effects[0].age;
        g.step(1, 0, false);
        assert(g.effects[0].age == age);
        g.pause();
        for (int i = 0; i < 55; ++i)
            g.step(0, 0, false);
        assert(g.effectCount == 0 && g.guard > 0 && g.itemCd > 0);
    }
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
        assert(dragon.kind == (hero ? ShotKind::Imugi : ShotKind::Dragon) && dragon.vy > 600);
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
        assert(caster.shots.size == 2);
        assert(caster.shots.list[0].kind == (hero ? ShotKind::Dragon : ShotKind::Imugi));
        assert(caster.shots.list[1].kind == (hero ? ShotKind::Imugi : ShotKind::Dragon));
        assert(caster.shots.list[1].vy < 0 && caster.shots.list[1].type == caster.gear[1].id);
    }
    {
        Game zhao(3);
        Point target{0, 190};
        const auto *enemy = zhao.spawn(2, &target);
        zhao.gear[0].timer = 0;
        zhao.step(0, 0, false);
        assert(!zhao.shots.size && zhao.attackAge == 0 && !zhao.spearReleased());
        const double angle = zhao.poseHeading();
        assert(std::abs(angle - zhao.heading) > 1.);
        zhao.gearCount = 2;
        zhao.gear[1] = {0, 1, 0};
        while (zhao.attackAge + dt < spearRelease)
        {
            zhao.step(-1, 0, false);
            const double toward = std::atan2(enemy->p.y - zhao.p.y, enemy->p.x - zhao.p.x);
            assert(zhao.shots.size == 1 && zhao.shots.list[0].kind == ShotKind::Dragon);
            assert(!zhao.spearReleased() && std::abs(zhao.poseHeading() - toward) < 1e-6);
        }
        zhao.step(-1, 0, false);
        assert(zhao.shots.size == 2 && zhao.spearReleased());
        const auto &shot = zhao.shots.list[1];
        const double released = std::atan2(shot.vy, shot.vx);
        assert(shot.kind == ShotKind::Spear && std::abs(released - zhao.poseHeading()) < 1e-6);
        // Check recovery before the next shot starts on the moving cooldown.
        for (int i = 0; i < 22; ++i)
            zhao.step(-1, 0, false);
        assert(zhao.poseHeading() == zhao.heading && !zhao.spearReleased());
        assert(shot.count == 1 && shot.hits[0] == enemy->slot && std::atan2(shot.vy, shot.vx) == released);
    }
    for (bool evolved : {false, true})
    {
        Game zhao(3);
        Point target{250, 0};
        zhao.spawn(2, &target);
        int id = evolved ? data::weapons[zhao.hero.first].evolution : zhao.hero.first;
        int level = data::weapons[id].limit;
        zhao.gear[0] = {id, level, 0};
        for (int i = 0; i < 13; ++i)
            zhao.step(0, 0, false);
        const auto &a = data::weapons[id].levels[level - 1];
        assert(zhao.shots.size == (evolved ? 5 : 3));
        for (const auto &shot : zhao.shots)
        {
            assert(shot.kind == ShotKind::Spear && shot.type == id && shot.left == a.pierce);
            assert(std::abs(std::hypot(shot.vx, shot.vy) - a.speed) < 1e-6);
        }
    }
    {
        Game liu(2);
        Point near{0, 45}, far{10, 180}, rear{0, -55}, side{110, 0};
        auto *a = liu.spawn(2, &near);
        auto *b = liu.spawn(2, &far);
        auto *behind = liu.spawn(2, &rear);
        auto *outside = liu.spawn(2, &side);
        liu.gear[0].timer = 0;
        for (int i = 0; i < 16; ++i)
            liu.step(0, 0, false);
        assert(!liu.shots.size && a->hp == a->total && behind->hp == behind->total);
        assert(std::abs(liu.poseHeading() - pi / 2) < 1e-6);
        liu.step(0, 0, false);
        assert(liu.shots.size == 1 && liu.shots.list[0].kind == ShotKind::Phoenix);
        assert(liu.shots.list[0].vy > 0 && std::abs(liu.shots.list[0].vx) < 1e-6);
        // Turning after the release does not redirect a wave already in flight.
        for (int i = 0; i < 18; ++i)
            liu.step(1, 0, false);
        double damage = data::weapons[liu.hero.first].levels[0].damage;
        assert(a->total - a->hp == damage && b->total - b->hp == damage);
        assert(behind->hp == behind->total && outside->hp == outside->total);
    }
    {
        Game liu(2);
        liu.gearCount = 2;
        liu.gear[0] = {0, 1, .1};
        liu.gear[1] = {data::weapons[liu.hero.first].evolution, 1, 0};
        Point target{0, 190};
        liu.spawn(2, &target);
        liu.step(0, 0, false);
        assert(liu.attackAge == 0);
        for (int i = 0; i < 20; ++i)
            liu.step(0, -1, false);
        assert(liu.attackAge > .52 * 14 / 16 && liu.gear[1].timer > 0);
        assert(liu.p.y < 0 && std::abs(liu.poseHeading() - pi / 2) < 1e-6);
        assert(liu.shots.size == 2 && liu.shots.list[0].kind == ShotKind::Dragon);
        assert(liu.shots.list[1].kind == ShotKind::Phoenix && liu.shots.list[1].vy > 0);
        assert(liu.shots.list[1].damage == data::weapons[liu.gear[1].id].levels[0].damage);
    }
    {
        Game liu(2);
        liu.gear[0].timer = 0;
        liu.step(0, -1, false);
        assert(liu.poseHeading() == liu.heading); // Patrol still outside wave range.
        Point left{-140, 0}, right{180, 0};
        auto *first = liu.spawn(2, &left);
        liu.spawn(2, &right);
        liu.step(0, -1, false);
        assert(std::cos(liu.poseHeading()) < 0);
        first->alive = false;
        for (int i = 0; i < 15; ++i)
            liu.step(0, -1, false);
        assert(liu.shots.size == 1 && liu.shots.list[0].vx > 0 && liu.shots.list[0].vy > 0);
        assert(std::abs(std::atan2(liu.shots.list[0].vy, liu.shots.list[0].vx) - liu.poseHeading()) < 1e-6);
    }
    for (bool evolved : {false, true})
    {
        Game zhuge(4);
        Point target{0, 190};
        zhuge.spawn(2, &target);
        const int id = evolved ? data::weapons[zhuge.hero.first].evolution : zhuge.hero.first;
        zhuge.gear[0] = {id, 1, 0};
        zhuge.step(0, 0, false);
        while (zhuge.attackAge + dt < windRelease)
            zhuge.step(-1, 0, false);
        assert(!zhuge.shots.size && !zhuge.spearReleased());
        zhuge.step(-1, 0, false);
        assert(zhuge.shots.size == (evolved ? 5 : 1) && !zhuge.spearReleased());
        const auto &center = zhuge.shots.list[zhuge.shots.size / 2];
        assert(center.kind == ShotKind::Wind && std::abs(std::atan2(center.vy, center.vx) - zhuge.poseHeading()) < 1e-6);
        assert(center.left == (evolved ? 9 : 6) && center.force == (evolved ? 790 : 420) * 1.5);
        assert(zhuge.signatureEvolved() == evolved);
    }
    {
        Game zhuge(4);
        auto *gem = zhuge.gems.add();
        gem->p = {600, 0};
        Point target{0, 170};
        auto *enemy = zhuge.spawn(2, &target);
        enemy->hp = 200;
        zhuge.step(0, 0, true);
        assert(gem->magnet && gem->p.x < 600);
        assert(enemy->hp == 140 && enemy->ky > 0 && zhuge.ultimateCd == 32);
    }
    for (bool evolved : {false, true})
    {
        Game cao(5);
        Point target{0, 240};
        cao.spawn(2, &target);
        const auto &sword = data::weapons[cao.hero.first];
        assert(sword.limit == 8 && sword.requiresId == 3);
        cao.gear[0] = {evolved ? sword.evolution : cao.hero.first, 1, 0};
        cao.step(0, 0, false);
        while (cao.attackAge + dt < saberRelease)
            cao.step(-1, 0, false);
        assert(!cao.shots.size && !cao.spearReleased());
        cao.step(-1, 0, false);
        assert(cao.shots.size == (evolved ? 3 : 1) && cao.signatureEvolved() == evolved);
        const auto &center = cao.shots.list[cao.shots.size / 2];
        assert(std::abs(std::atan2(center.vy, center.vx) - cao.poseHeading()) < 1e-6);
        for (auto &s : cao.shots)
            assert(s.kind == ShotKind::IceWave && s.damage == (evolved ? 44 : 16) * 1.25);
        if (evolved)
            assert(cao.shots.list[0].vx > center.vx && center.vx > cao.shots.list[2].vx);
    }
    {
        Game cao(5);
        Point north{0, -185}, south{0, 185};
        auto *a = cao.spawn(2, &north);
        auto *b = cao.spawn(2, &south);
        a->hp = b->hp = 200;
        auto *far = cao.gems.add();
        far->p = {600, 0};
        far->value = 2;
        Point east{225, 0};
        cao.spawn(0, &east)->hp = 1;
        cao.step(0, 0, true);
        assert(a->hp == 104 && b->hp == 104 && a->ky < 0 && b->ky > 0 && cao.ultimateCd == 30);
        // The sweep's own drop and a crystal outside the damage radius are pulled in together.
        assert(cao.kills == 1 && cao.gems.size == 2 && far->magnet && far->p.x < 600);
        assert(cao.gems.list[1].magnet && cao.gems.list[1].p.x < east.x);
        auto *later = cao.gems.add();
        later->p = {0, 600};
        later->value = 1;
        cao.step(0, 0, true);
        assert(!later->magnet && later->p.y == 600 && a->hp == 104);
        for (int i = 0; i < 55; ++i)
            cao.step(0, 0, false);
        assert(cao.xp == 2 + data::foes[0].xp && cao.gems.size == 1 && !cao.gems.list[0].magnet);
    }
    // Exercise every legal four-item loadout for each general.
    constexpr ShotKind attacks[] = {ShotKind::Dragon, ShotKind::Imugi, ShotKind::Phoenix,
                                    ShotKind::Spear, ShotKind::Wind, ShotKind::IceWave, ShotKind::RedTiger,
                                    ShotKind::Lightning};
    constexpr int heroes = int(std::size(data::heroes));
    static_assert(heroes == std::size(attacks));
    for (int hero = 0; hero < heroes; ++hero)
        for (unsigned mask = 1; mask < (1u << heroes); ++mask)
            for (bool evolved : {false, true})
            {
                if (!(mask & (1u << hero)) || std::popcount(mask) != data::maxWeapons)
                    continue;
                Game g(hero);
                auto choose = [&](Offer item) {
                    g.queued = g.offerCount = 1;
                    g.state = State::Choice;
                    g.offers[0] = item;
                    g.choose(0);
                };
                for (int i = 0; i < heroes; ++i)
                {
                    if (i == hero || !(mask & (1u << i)))
                        continue;
                    const auto &other = data::heroes[i];
                    choose({Offer::Gear, other.first, 1});
                    if (evolved)
                    {
                        const auto &w = data::weapons[other.first];
                        g.gear[g.gearCount - 1].level = w.limit;
                        choose({Offer::Boost, w.requiresId, 1});
                    }
                }
                assert(g.gearCount == 4 && !g.signatureEvolved());
                Point target{0, 310};
                g.spawn(2, &target);
                for (int i = 0; i < 47; ++i)
                    g.step(0, 0, false);
                assert(g.attackAge > 0 && g.attackAge < .52);
                for (int i = 0; i < g.effectCount; ++i)
                    assert(g.effects[i].kind != Effect::Sweep);
                for (int i = 0; i < int(std::size(attacks)); ++i)
                {
                    const int base = data::heroes[i].first;
                    const int id = evolved && i != hero ? data::weapons[base].evolution : base;
                    const auto &a = data::weapons[id].levels[0];
                    int count = 0;
                    for (const auto &shot : g.shots)
                        if (shot.type == id)
                        {
                            assert(shot.kind == attacks[i] && shot.vy > 0);
                            const bool buff = g.hero.trait == Trait::stillDamage || g.hero.trait == Trait::unrivaled;
                            const double bonus = buff ? g.hero.bonus : 1;
                            assert(shot.damage == a.damage * bonus * g.stats.might);
                            ++count;
                        }
                    assert(count == (mask & (1u << i) ? a.count : 0));
                }
            }
    // The level-up pool contains only the active signature lines.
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
    // Neither max level by itself nor another general's evolution unlocks gold hair.
    for (int i = 0; i < int(std::size(data::heroes)); ++i)
    {
        Game g(i);
        assert(!g.signatureEvolved());
        const int own = g.hero.first, other = data::heroes[(i + 1) % std::size(data::heroes)].first;
        g.gearCount = 2;
        g.gear[0] = {own, data::weapons[own].limit, 0};
        g.gear[1] = {other, data::weapons[other].limit, 0};
        assert(!g.signatureEvolved());
        auto evolve = [&](int weapon) {
            g.queued = g.offerCount = 1;
            g.state = State::Choice;
            g.offers[0] = {Offer::Boost, data::weapons[weapon].requiresId, 1};
            g.choose(0);
        };
        evolve(other);
        assert(g.gear[1].id == data::weapons[other].evolution && !g.signatureEvolved());
        assert(g.effects[0].kind == Effect::Heal);
        evolve(own);
        const bool frost = data::weapons[own].shot == ShotKind::IceWave;
        assert(g.effects[1].kind == (frost ? Effect::IceBloom : Effect::Heal) && !g.ultimateCd);
        assert(g.gear[1].id == data::weapons[own].evolution && g.signatureEvolved());
        g.pause();
        assert(g.signatureEvolved());
        g.pause();
        g.step(0, 1, false);
        assert(g.signatureEvolved());
    }
    for (int i = 0; i < int(std::size(data::weapons)); i++)
    {
        Game g;
        auto w = data::weapons[i];
        if (w.evolution < 0)
            continue;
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
    replay(2, true);
}
