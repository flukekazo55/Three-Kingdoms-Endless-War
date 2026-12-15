#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <iterator>
#include <optional>

namespace ew
{
struct Point
{
    double x = 0, y = 0;
};
struct Stats
{
    double maxHp, moveSpeed, might, area, cooldown, pickupRadius, armor, regen;
};
struct Ultimate
{
    double cooldown, damage, radius, arc, force, heal, guard;
    bool magnet;
};
enum class Trait
{
    crowdDamage,
    lowHealthArmor,
    healOnKill,
    movingCooldown,
    movingDamage,
    stillDamage,
    knockback
};
enum class Spirit
{
    None,
    JadeDragon,
    Imugi
};
struct Hero
{
    const char *name, *sprite, *description, *ultimate;
    int first;
    Stats stats;
    Trait trait;
    double bonus;
    int threshold;
    Ultimate skill;
    Spirit spirit() const;
};
struct EnemyDef
{
    const char *sprite;
    double hp, speed, damage, radius;
    int xp;
    double weight;
    bool boss;
};
struct Passive
{
    const char *name, *description;
    double Stats::*stat;
    double gain;
    int limit;
};
struct Attack
{
    double damage, cooldown, area, arc, speed;
    int pierce, count;
    double force, lifetime;
};
struct Weapon
{
    const char *name, *effect;
    bool melee, available;
    int requiresId, evolution, limit;
    Attack levels[8];
};
struct Wave
{
    double from, to, rate;
    int type;
};
struct Circle
{
    double x, y, r;
};
struct Guard
{
    double x, y;
    int type;
};
struct Landmark
{
    const char *key;
    double x, y;
    bool flip;
};
namespace data
{
#include "Content.inl"
}
constexpr double dt = 1. / 60, pi = 3.141592653589793;
constexpr double crossRelease = .26, crossLifetime = .52;
constexpr double dragonRelease = .52 * 7 / 16, dragonLifetime = .9, dragonSpeed = 620;
enum class State
{
    Playing,
    Choice,
    Paused,
    Won,
    Lost
};
enum class Effect
{
    Sweep,
    Ultimate,
    Smoke,
    Shock,
    Hit,
    Burst,
    Heal
};
struct Fx
{
    Point p;
    Effect kind;
    double size, angle, arc, age;
    int value;
};
struct Unit
{
    int slot = 0;
    bool alive = true;
    Point p;
};
struct Enemy : Unit
{
    int type = 0;
    double hp = 0, total = 0, kx = 0, ky = 0, flash = 0, slam = 0, volley = 0;
};
enum class ShotKind
{
    Regular,
    Phoenix,
    Dragon
};
struct Shot : Unit
{
    double vx = 0, vy = 0, r = 0, damage = 0, force = 0, life = 0;
    int type = 0, left = 0, count = 0, hits[16]{};
    ShotKind kind = ShotKind::Regular;
};
struct Gem : Unit
{
    int value = 0;
    bool magnet = false;
};
struct Inn
{
    double hp = data::maxHp, rebuild = 0;
};
struct Slot
{
    int id = 0, level = 1;
    double timer = .5;
};
struct Offer
{
    enum Kind
    {
        Gear,
        Boost,
        Heal
    } kind;
    int id, level;
    const char *name() const;
};
template <class T, int N> struct Pool
{
    T list[N]{};
    int spare[N]{}, size = 0;
    Pool()
    {
        for (int i = 0; i < N; ++i)
            spare[i] = i;
    }
    T *add()
    {
        if (size == N)
            return nullptr;
        T &a = list[size];
        a = T{};
        a.slot = spare[size++];
        return &a;
    }
    void compact()
    {
        for (int i = size - 1; i >= 0; --i)
            if (!list[i].alive)
            {
                spare[--size] = list[i].slot;
                list[i] = list[size];
            }
    }
    T *begin() { return list; }
    T *end() { return list + size; }
    const T *begin() const { return list; }
    const T *end() const { return list + size; }
};
struct Game
{
    explicit Game(int character = 0, uint32_t seed = 7, double length = data::duration);
    void step(double dx, double dy, bool ultimate);
    void pause();
    void choose(int index);
    void gain(int amount);
    Enemy *spawn(int type, const Point *at = nullptr);
    double poseHeading() const { return aimLocked && attackAge < .52 ? aimHeading : heading; }
    State state = State::Playing;
    const Hero &hero;
    Stats stats;
    Point p;
    double hp, elapsed = 0, heading = 0, guard = 0, ultimateCd = 0, itemCd = 0, attackAge = 10, spawnRadius = 720,
               duration;
    int level = 1, xp = 0, target = data::xpBase, kills = 0, queued = 0;
    bool moving = false, safe = false, bossSpawned = false, bossDefeated = false;
    Pool<Enemy, 600> enemies;
    Pool<Gem, 400> gems;
    Pool<Shot, 300> shots;
    Pool<Shot, 120> bolts;
    Inn inns[std::size(data::pads)]{};
    Slot gear[data::maxWeapons]{};
    int gearCount = 1, boost[std::size(data::passives)]{};
    Offer offers[data::choicesPerLevel]{};
    int offerCount = 0;
    Fx effects[256]{};
    int effectCount = 0;
    uint32_t seed;

  private:
    struct Cast
    {
        ShotKind kind;
        int id;
        double damage, force, radius;
    };
    std::optional<Cast> pendingCast;
    const Enemy *nearest(double range) const;
    bool aimLocked = false;
    double aimHeading = 0, attackRate = 1;
    double acc[std::size(data::waves)]{};
    int heads[4096]{}, next[600]{}, nearby[600]{};
    uint32_t stamps[600]{}, stamp = 0;
    double random();
    void roll();
    void slide(Point &pos, double r, double chase);
    void indexEnemies();
    int query(Point center, double r);
    int countNear(double r);
    void moveEnemies();
    void tickInns();
    void hurt(double amount);
    void hit(Enemy &e, double damage, double nx, double ny, double force);
    void sweep(double r, double arc, double damage, double force, double angle, Effect kind, int id);
    void fire();
    void moveShots();
    void fx(Point center, Effect kind, double size, double angle = 0, double arc = 360, int value = 0);
};
} // namespace ew
