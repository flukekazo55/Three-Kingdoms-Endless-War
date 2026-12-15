#include "War.h"
#include <string_view>
namespace ew
{
using namespace data;
Spirit Hero::spirit() const
{
    const std::string_view key(sprite);
    if (key == "char-guan-yu")
        return Spirit::JadeDragon;
    if (key == "char-zhang-fei")
        return Spirit::Imugi;
    return Spirit::None;
}
static double sq(double x)
{
    return x * x;
}
static double dist2(Point a, Point b)
{
    return sq(a.x - b.x) + sq(a.y - b.y);
}
static void decay(double &t)
{
    t = std::max(0., t - dt);
}
Game::Game(int character, uint32_t rng, double length)
    : hero(heroes[character]), stats(hero.stats), hp(stats.maxHp), duration(length), seed(rng)
{
    gear[0].id = hero.first;
    for (const auto &g : patrol)
    {
        Point start{g.x, g.y};
        spawn(g.type, &start);
    }
}
double Game::random()
{
    uint32_t t = (seed += 0x6d2b79f5u);
    t = (t ^ (t >> 15)) * (t | 1u);
    t ^= t + (t ^ (t >> 7)) * (t | 61u);
    return (t ^ (t >> 14)) / 4294967296.;
}
void Game::pause()
{
    if (state == State::Playing)
        state = State::Paused;
    else if (state == State::Paused)
        state = State::Playing;
}
const char *Offer::name() const
{
    return kind == Gear ? weapons[id].name : kind == Boost ? passives[id].name : "Field Rations";
}
void Game::gain(int amount)
{
    xp += amount;
    while (xp >= target)
    {
        xp -= target;
        ++level;
        ++queued;
        target = int(std::round(xpBase + xpLinear * std::pow(level - 1, xpExponent)));
    }
}
void Game::roll()
{
    Offer pool[std::size(weapons) + std::size(passives)]{};
    int n = 0;
    bool owned[std::size(weapons)]{};
    for (int i = 0; i < gearCount; i++)
    {
        const Slot &w = gear[i];
        owned[w.id] = true;
        if (w.level < weapons[w.id].limit)
            pool[n++] = {Offer::Gear, w.id, w.level + 1};
    }
    if (gearCount < maxWeapons)
        for (int i = 0; i < int(std::size(weapons)); ++i)
            if (!owned[i] && weapons[i].available)
                pool[n++] = {Offer::Gear, i, 1};
    for (int i = 0; i < int(std::size(passives)); ++i)
        if (boost[i] < passives[i].limit)
            pool[n++] = {Offer::Boost, i, boost[i] + 1};
    offerCount = std::min(n, choicesPerLevel);
    for (int i = 0; i < offerCount; ++i)
    {
        std::swap(pool[i], pool[i + int(random() * (n - i))]);
        offers[i] = pool[i];
    }
    if (!n)
    {
        offers[0] = {Offer::Heal, 0, 1};
        offerCount = 1;
    }
    state = State::Choice;
}
void Game::choose(int index)
{
    if (state != State::Choice || index < 0 || index >= offerCount)
        return;
    const auto c = offers[index];
    if (c.kind == Offer::Heal)
        hp = std::min(stats.maxHp, hp + healChoiceAmount);
    if (c.kind == Offer::Boost)
    {
        boost[c.id] = c.level;
        double old = stats.maxHp;
        stats = hero.stats;
        for (int i = 0; i < int(std::size(boost)); ++i)
            stats.*(passives[i].stat) += passives[i].gain * boost[i];
        hp += std::max(0., stats.maxHp - old);
    }
    if (c.kind == Offer::Gear)
    {
        if (c.level == 1)
            gear[gearCount++] = {c.id, 1, .5};
        else
            for (int i = 0; i < gearCount; i++)
                if (gear[i].id == c.id)
                    gear[i].level = c.level;
    }
    // Evolved entries move to the end, preserving the original offer order.
    for (int i = 0; i < gearCount;)
    {
        Slot slot = gear[i];
        const auto &w = weapons[slot.id];
        if (w.evolution >= 0 && slot.level == w.limit && boost[w.requiresId])
        {
            for (int j = i + 1; j < gearCount; j++)
                gear[j - 1] = gear[j];
            gear[gearCount - 1] = {w.evolution, 1, slot.timer};
            fx(p, Effect::Heal, 105);
        }
        else
            ++i;
    }
    state = State::Playing;
    offerCount = 0;
    if (--queued > 0)
        roll();
}
Enemy *Game::spawn(int type, const Point *at)
{
    auto *e = enemies.add();
    const auto &d = foes[type];
    if (!e && d.boss)
        for (auto &candidate : enemies)
            if (!foes[candidate.type].boss)
            {
                e = &candidate;
                break;
            }
    if (!e)
        return nullptr;
    if (at)
        e->p = *at;
    else
    {
        double a = random() * pi * 2;
        e->p = {p.x + std::cos(a) * spawnRadius, p.y + std::sin(a) * spawnRadius};
    }
    e->type = type;
    e->total = e->hp = d.hp * (1 + growth * (elapsed / 60));
    e->flash = e->kx = e->ky = 0;
    e->slam = slam_cooldown * .5;
    e->volley = volley_cooldown * .5;
    return e;
}
void Game::slide(Point &pos, double r, double chase)
{
    for (const auto &b : buildings)
    {
        double x = pos.x - b.x, y = pos.y - b.y, limit = b.r + r;
        if (x * x + y * y >= limit * limit)
            continue;
        double side = x * (p.y - b.y) - y * (p.x - b.x) < 0 ? -chase : chase;
        double dx = x - y * (side / limit), dy = y + x * (side / limit), d = std::hypot(dx, dy);
        pos = {b.x + (d ? dx / d * limit : limit), b.y + (d ? dy / d * limit : 0)};
    }
}
// Reverse insertion keeps neighbour iteration in the same order as the TS counting sort.
static int bucket(int x, int y)
{
    return ((uint32_t(x) * 73856093u) ^ (uint32_t(y) * 19349663u)) & 4095;
}
static int cell(double x)
{
    return int(std::floor(x / 64));
}
void Game::indexEnemies()
{
    std::fill_n(heads, 4096, -1);
    for (int i = enemies.size - 1; i >= 0; --i)
    {
        Point q = enemies.list[i].p;
        int b = bucket(cell(q.x), cell(q.y));
        next[i] = heads[b];
        heads[b] = i;
    }
}
int Game::query(Point q, double r)
{
    if (!++stamp)
    {
        std::fill_n(stamps, 600, 0u);
        stamp = 1;
    }
    int n = 0;
    for (int y = cell(q.y - r); y <= cell(q.y + r); ++y)
        for (int x = cell(q.x - r); x <= cell(q.x + r); ++x)
            for (int i = heads[bucket(x, y)]; i != -1; i = next[i])
                if (stamps[i] != stamp)
                {
                    stamps[i] = stamp;
                    nearby[n++] = i;
                }
    return n;
}
int Game::countNear(double r)
{
    int n = query(p, r), count = 0;
    for (int i = 0; i < n; i++)
    {
        const auto &e = enemies.list[nearby[i]];
        if (e.alive && dist2(e.p, p) <= r * r)
            ++count;
    }
    return count;
}
void Game::fx(Point q, Effect kind, double size, double angle, double arc, int value)
{
    if (effectCount < 256)
        effects[effectCount++] = {q, kind, size, angle, arc, 0, value};
}
void Game::hurt(double amount)
{
    if (guard > 0 || safe)
        return;
    double extra = hero.trait == Trait::lowHealthArmor && hp <= stats.maxHp * .5 ? hero.bonus : 0;
    hp -= std::max(1., amount - stats.armor - extra);
    guard = .45;
}
void Game::moveEnemies()
{
    for (auto &e : enemies)
    {
        if (!e.alive)
            continue;
        const auto &d = foes[e.type];
        double x = p.x - e.p.x, y = p.y - e.p.y, dist = std::hypot(x, y);
        if (!dist)
            dist = 1;
        e.p.x += (x / dist * d.speed + e.kx) * dt;
        e.p.y += (y / dist * d.speed + e.ky) * dt;
        e.kx *= std::exp(-8 * dt);
        e.ky *= std::exp(-8 * dt);
        decay(e.flash);
        int n = query(e.p, d.radius + maxRadius);
        for (int i = 0; i < n; ++i)
        {
            const auto &o = enemies.list[nearby[i]];
            if (!o.alive || &o == &e)
                continue;
            double minDist = d.radius + foes[o.type].radius, dd = dist2(o.p, e.p);
            if (dd == 0 || dd >= minDist * minDist)
                continue;
            double len = std::sqrt(dd), push = (minDist - len) / len * .5 * (d.boss ? .1 : 1);
            e.p.x += (e.p.x - o.p.x) * push;
            e.p.y += (e.p.y - o.p.y) * push;
        }
        slide(e.p, d.radius, d.speed * dt);
        if (d.boss)
        {
            if ((e.slam -= dt) <= 0 && dist < slam_radius + 14)
            {
                e.slam = slam_cooldown;
                fx(e.p, Effect::Shock, slam_radius);
                hurt(slam_damage);
            }
            if ((e.volley -= dt) <= 0 && dist < volley_range)
            {
                e.volley = volley_cooldown;
                double base = std::atan2(p.y - e.p.y, p.x - e.p.x);
                for (int c = 0; c < volley_count; ++c)
                {
                    auto *b = bolts.add();
                    if (!b)
                        break;
                    double a =
                        base + (c - (volley_count - 1) * .5) * (volley_spreadDeg * pi / 180 / (volley_count - 1));
                    b->p = e.p;
                    b->vx = std::cos(a) * volley_speed;
                    b->vy = std::sin(a) * volley_speed;
                    b->damage = volley_damage;
                    b->r = volley_radius;
                    b->life = volley_lifetime;
                }
            }
        }
        if (dist < d.radius + 14)
            hurt(d.damage);
    }
}
void Game::tickInns()
{
    for (int i = 0; i < int(std::size(inns)); ++i)
    {
        auto &t = inns[i];
        Point q = pads[i];
        if (t.rebuild > 0)
        {
            if ((t.rebuild -= dt) <= 0)
            {
                t.hp = data::maxHp;
                fx(q, Effect::Heal, radius);
            }
            continue;
        }
        int n = query(q, radius + 20);
        double damage = 0;
        for (int j = 0; j < n; j++)
        {
            const auto &e = enemies.list[nearby[j]];
            if (e.alive && dist2(q, e.p) <= sq(radius + 20))
                damage += foes[e.type].damage;
        }
        t.hp -= damage * damageTakenMultiplier * dt;
        if (t.hp <= 0)
        {
            t.hp = 0;
            t.rebuild = rebuildSec;
            fx(q, Effect::Shock, radius);
        }
    }
}
void Game::hit(Enemy &e, double damage, double nx, double ny, double force)
{
    const auto &d = foes[e.type];
    double k = force * (1 - d.weight);
    e.kx += nx * k;
    e.ky += ny * k;
    if (!damage)
        return;
    e.hp -= damage;
    e.flash = .1;
    fx(e.p, Effect::Hit, d.radius, 0, 0, int(std::round(damage)));
    if (e.hp > 0)
        return;
    e.alive = false;
    ++kills;
    if (hero.trait == Trait::healOnKill)
        hp = std::min(stats.maxHp, hp + hero.bonus);
    if (auto *g = gems.add())
    {
        g->p = e.p;
        g->value = d.xp;
    }
    else
        gems.list[int(random() * gems.size)].value += d.xp;
    if (d.boss)
        bossDefeated = true;
}
void Game::sweep(double r, double arc, double damage, double force, double angle, Effect kind, int id)
{
    int n = query(p, r + maxRadius);
    for (int i = 0; i < n; ++i)
    {
        auto &e = enemies.list[nearby[i]];
        if (!e.alive)
            continue;
        double x = e.p.x - p.x, y = e.p.y - p.y, len = std::hypot(x, y), er = foes[e.type].radius;
        if (len > r + er)
            continue;
        double diff = std::atan2(y, x) - angle;
        if (std::abs(std::atan2(std::sin(diff), std::cos(diff))) > arc * pi / 360 && len > er + 14)
            continue;
        hit(e, damage, x / (len ? len : 1), y / (len ? len : 1), force);
    }
    fx(p, kind, r, angle, arc, id);
}
const Enemy *Game::nearest(double range) const
{
    const Enemy *closest = nullptr;
    double best = 1e30;
    for (const auto &e : enemies)
        if (e.alive)
        {
            double dd = dist2(p, e.p);
            if (dd < best && dd <= sq(range + foes[e.type].radius))
            {
                best = dd;
                closest = &e;
            }
        }
    return closest;
}
void Game::fire()
{
    // Keep the animation and simulation on the same release frame, even with cooldown boosts.
    if (pendingCast && (safe || attackAge >= (pendingCast->kind == ShotKind::Dragon ? dragonRelease : crossRelease)))
    {
        const auto cast = *pendingCast;
        pendingCast.reset();
        if (auto *wave = safe ? nullptr : shots.add())
        {
            const bool dragon = cast.kind == ShotKind::Dragon;
            const double speed = dragon ? dragonSpeed : 560;
            wave->kind = cast.kind;
            wave->type = cast.id;
            wave->p = p;
            wave->vx = speed * std::cos(poseHeading());
            wave->vy = speed * std::sin(poseHeading());
            wave->life = dragon ? dragonLifetime : crossLifetime;
            wave->r = cast.radius;
            wave->damage = cast.damage;
            wave->force = cast.force;
            wave->left = int(std::size(wave->hits));
        }
    }
    for (int i = 0; i < gearCount; i++)
    {
        Slot &slot = gear[i];
        slot.timer -= hero.trait == Trait::movingCooldown && moving ? dt / hero.bonus : dt;
        if (slot.timer > 0 || safe)
            continue;
        const auto &w = weapons[slot.id];
        const auto &a = w.levels[slot.level - 1];
        const std::string_view sprite(hero.sprite);
        // Evolution can move the primary item to the end of the gear array.
        const bool primary = slot.id == hero.first || slot.id == weapons[hero.first].evolution;
        double aim = heading;
        double r = a.area * stats.area, damage = a.damage, force = a.force;
        if ((hero.trait == Trait::movingDamage && moving) || (hero.trait == Trait::stillDamage && !moving) ||
            (hero.trait == Trait::crowdDamage && countNear(w.melee ? r : 160) >= hero.threshold))
            damage *= hero.bonus;
        if (hero.trait == Trait::knockback)
            force *= hero.bonus;
        damage = std::max(1., damage * stats.might);
        const bool hasSpirit = hero.spirit() != Spirit::None;
        const bool dragon = primary && hasSpirit;
        if (dragon)
        {
            if (!moving)
                if (const auto *target = nearest(dragonSpeed * dragonLifetime + .36 * r))
                    aim = std::atan2(target->p.y - p.y, target->p.x - p.x);
            pendingCast = Cast{ShotKind::Dragon, slot.id, damage, force, .36 * r};
        }
        else if (primary && sprite == "char-liu-bei")
            pendingCast = Cast{ShotKind::Phoenix, slot.id, damage, force, .40 * r};
        else if (w.melee)
        {
            for (int c = 0; c < a.count; c++)
                sweep(r, a.arc, damage, force, heading + c * pi * 2 / a.count, Effect::Sweep, slot.id);
        }
        else
        {
            const auto *closest = nearest(a.speed * a.lifetime + r);
            if (!closest)
            {
                slot.timer = 0;
                continue;
            }
            aim = std::atan2(closest->p.y - p.y, closest->p.x - p.x);
            for (int c = 0; c < a.count; c++)
            {
                auto *s = shots.add();
                if (!s)
                    break;
                double angle = aim + (c - (a.count - 1) * .5) * .18;
                s->p = p;
                s->vx = std::cos(angle) * a.speed;
                s->vy = std::sin(angle) * a.speed;
                s->damage = damage;
                s->force = force;
                s->life = a.lifetime;
                s->type = slot.id;
                s->r = r;
                s->left = std::max(1, a.pierce);
            }
        }
        slot.timer = std::max(.1, a.cooldown * stats.cooldown);
        // Secondary gear must not restart a combo or turn a throw mid-flight.
        const bool signature = hasSpirit || sprite == "char-liu-bei" || sprite == "char-zhao-yun";
        if (!signature || primary)
        {
            attackAge = 0;
            aimLocked = sprite == "char-zhao-yun" || (dragon && !moving);
            aimHeading = aim;
            const double interval = hero.trait == Trait::movingCooldown ? slot.timer * hero.bonus : slot.timer;
            attackRate = signature ? std::max(1., .52 / interval) : 1;
        }
    }
}
void Game::moveShots()
{
    for (auto &s : shots)
    {
        s.p.x += s.vx * dt;
        s.p.y += s.vy * dt;
        if ((s.life -= dt) <= 0)
        {
            s.alive = false;
            continue;
        }
        int n = query(s.p, s.r + maxRadius);
        for (int i = 0; i < n && s.alive; ++i)
        {
            auto &e = enemies.list[nearby[i]];
            if (!e.alive || dist2(e.p, s.p) > sq(s.r + foes[e.type].radius) ||
                std::find(s.hits, s.hits + s.count, e.slot) != s.hits + s.count)
                continue;
            double speed = std::hypot(s.vx, s.vy);
            if (!speed)
                speed = 1;
            // A broad hit circle must not reach behind the origin at release.
            const double lifetime = s.kind == ShotKind::Dragon ? dragonLifetime : crossLifetime;
            if (s.kind != ShotKind::Regular &&
                (e.p.x - s.p.x) * s.vx + (e.p.y - s.p.y) * s.vy < -sq(speed) * (lifetime - s.life))
                continue;
            hit(e, s.damage, s.vx / speed, s.vy / speed, s.force);
            if (s.count < int(std::size(s.hits)))
                s.hits[s.count++] = e.slot;
            if (!--s.left)
                s.alive = false;
        }
    }
    for (auto &b : bolts)
    {
        b.p.x += b.vx * dt;
        b.p.y += b.vy * dt;
        b.life -= dt;
        if (guard <= 0 && dist2(b.p, p) < sq(b.r + 14))
        {
            hurt(b.damage);
            b.alive = false;
        }
        else if (b.life <= 0)
            b.alive = false;
    }
}
void Game::step(double dx, double dy, bool ultimate)
{
    if (state != State::Playing)
        return;
    elapsed += dt;
    attackAge += dt * attackRate;
    for (int i = effectCount - 1; i >= 0; --i)
        if ((effects[i].age += dt) > .4)
            effects[i] = effects[--effectCount];
    moving = dx || dy;
    if (moving)
    {
        Point old = p;
        p.x += dx * stats.moveSpeed * dt;
        p.y += dy * stats.moveSpeed * dt;
        slide(p, 14, 0);
        moving = std::abs(p.x - old.x) + std::abs(p.y - old.y) > 1e-6;
        heading = std::atan2(dy, dx);
        if (moving && pendingCast)
            aimLocked = false;
    }
    decay(guard);
    safe = false;
    for (int i = 0; i < int(std::size(pads)); i++)
        if (inns[i].rebuild <= 0 && dist2(p, pads[i]) <= sq(radius))
            safe = true;
    hp = std::min(stats.maxHp, hp + (stats.regen + (safe ? healPerSec : 0)) * dt);
    double progress = elapsed / duration;
    for (int i = 0; i < int(std::size(waves)); i++)
    {
        auto w = waves[i];
        if (progress < w.from || progress >= w.to)
            continue;
        acc[i] += w.rate * dt;
        while (acc[i] >= 1)
        {
            --acc[i];
            spawn(w.type);
        }
    }
    if (!bossSpawned && elapsed >= duration)
    {
        bossSpawned = true;
        spawn(bossType);
    }
    indexEnemies();
    decay(itemCd);
    decay(ultimateCd);
    if (!safe && !itemCd && countNear(smoke_radius) >= smoke_nearbyEnemies)
    {
        itemCd = smoke_cooldown;
        guard = std::max(guard, double(smoke_guard));
        sweep(smoke_radius, 360, 0, smoke_knockback, heading, Effect::Smoke, 0);
    }
    if (!safe && ultimate && !ultimateCd)
    {
        auto u = hero.skill;
        ultimateCd = u.cooldown;
        hp = std::min(stats.maxHp, hp + u.heal);
        guard = std::max(guard, u.guard);
        sweep(u.radius, u.arc, std::max(1., u.damage * stats.might), u.force, heading, Effect::Ultimate, hero.first);
        if (u.magnet)
            for (auto &g : gems)
                g.magnet = true;
        if (!pendingCast)
        {
            aimLocked = false;
            attackRate = 1;
            attackAge = 0;
        }
    }
    moveEnemies();
    tickInns();
    fire();
    moveShots();
    for (auto &g : gems)
    {
        double x = p.x - g.p.x, y = p.y - g.p.y, d = std::hypot(x, y);
        if (d < 18)
        {
            g.alive = false;
            gain(g.value);
            continue;
        }
        if (d < stats.pickupRadius)
            g.magnet = true;
        if (g.magnet)
        {
            double stepSize = std::min(d, (520 + stats.moveSpeed) * dt);
            g.p.x += x / d * stepSize;
            g.p.y += y / d * stepSize;
        }
    }
    enemies.compact();
    shots.compact();
    gems.compact();
    bolts.compact();
    if (hp <= 0)
        state = State::Lost;
    else if (bossDefeated)
        state = State::Won;
    else if (queued)
        roll();
}
} // namespace ew
