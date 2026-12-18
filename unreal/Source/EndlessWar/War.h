#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <iterator>
#include <optional>
#include <span>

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
    double auraSeconds, speedBonus, damageBonus;
};
enum class Trait
{
    crowdDamage,
    lowHealthArmor,
    healOnKill,
    movingCooldown,
    movingDamage,
    stillDamage,
    knockback,
    unrivaled
};
enum class ShotKind
{
    Regular,
    Spear,
    Phoenix,
    Dragon,
    Imugi,
    Wind,
    AzurePhoenix,
    RedTiger,
    TigerPack,
    Lightning,
    Talisman,
    GoldenTalisman
};
constexpr bool isVolley(ShotKind kind)
{
    return kind == ShotKind::Spear || kind == ShotKind::Wind || kind == ShotKind::AzurePhoenix ||
           kind == ShotKind::RedTiger || kind == ShotKind::Lightning;
}
constexpr bool isSpirit(ShotKind kind) { return kind == ShotKind::Dragon || kind == ShotKind::Imugi; }
constexpr bool isWave(ShotKind kind) { return isSpirit(kind) || kind == ShotKind::Phoenix; }
struct Hero
{
    const char *name, *sprite, *description, *ultimate;
    int first;
    Stats stats;
    Trait trait;
    double bonus;
    int threshold;
    Ultimate skill;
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
    const char *name;
    ShotKind shot;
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
struct Faction
{
    const char *name, *banner;
    int leader;
    std::span<const int> members;
};
namespace data
{
#include "Content.inl"
}
struct Stage
{
    const char *name, *bossName;
    int boss;
    double extent;
    std::span<const Wave> waves;
    std::span<const Circle> buildings;
    std::span<const Point> pads;
    std::span<const Guard> patrol;
    std::span<const Landmark> landmarks;
};
inline constexpr Stage taoyuan{"Peach Garden", "Zhang Jiao", data::bossType, 0, data::waves, data::buildings,
                                data::pads, data::patrol, data::landmarks};
inline constexpr Stage luoyang{"Luoyang Keep", "Dong Zhuo", data::dongType, data::fortExtent, data::fortWaves,
                                data::fortBuildings, data::fortPads, data::fortPatrol, data::fortLandmarks};
constexpr double slamImpact = data::slam_seconds * 12 / 16;
constexpr double dt = 1. / 60, pi = 3.141592653589793;
constexpr double crossRelease = .26, crossLifetime = .52, crossSpeed = 560;
constexpr double throwDuration = .52, talismanRelease = throwDuration * 8 / 16;
constexpr double windRelease = .52 * 8 / 16, saberRelease = .52 * 8 / 16;
constexpr int tigerCount = 5;
constexpr double tigerChargeTime = .95;
constexpr double spearRelease = .52 * 6 / 16, spearReturn = .52 * 13 / 16;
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
    Slam,
    Ultimate,
    PhoenixRise,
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
    double duration() const
    {
        if (kind == Effect::PhoenixRise)
            return .9;
        return kind == Effect::Smoke ? 1.35 : kind == Effect::Ultimate ? 1.25 : .4;
    }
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
    double hp = 0, total = 0, kx = 0, ky = 0, flash = 0, volley = 0, castAge = 10;
    bool paired = false;
    double castAngle = 0;
    bool slamming() const { return type == data::dongType && castAge < data::slam_seconds; }
    bool golden() const { return type == data::bossType && hp * 2 < total; }
    bool rightHand() const { return type == data::bossType && paired && castAge >= throwDuration && castAge < 2 * throwDuration; }
    double throwAge() const { return rightHand() ? castAge - throwDuration : castAge; }
    double clipAge() const { return slamming() ? castAge * throwDuration / data::slam_seconds : throwAge(); }
    bool secondClip() const { return slamming() ? paired : rightHand(); }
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
    explicit Game(int character = 0, uint32_t seed = 7, double length = data::duration, const Stage &map = taoyuan);
    void step(double dx, double dy, bool ultimate);
    void pause();
    void choose(int index);
    void gain(int amount);
    Enemy *spawn(int type, const Point *at = nullptr);
    bool signatureEvolved() const
    {
        const int evolved = data::weapons[hero.first].evolution;
        for (int i = 0; i < gearCount; ++i)
            if (gear[i].id == evolved)
                return true;
        return false;
    }
    double poseHeading() const { return aimLocked && attackAge < .52 ? aimHeading : heading; }
    bool spearReleased() const
    {
        return data::weapons[hero.first].shot == ShotKind::Spear && aimLocked && attackAge >= spearRelease &&
               attackAge < spearReturn;
    }
    State state = State::Playing;
    const Stage stage;
    const Hero &hero;
    Stats stats;
    Point p;
    double hp, elapsed = 0, heading = 0, guard = 0, ultimateCd = 0, itemCd = 0, attackAge = 10, spawnRadius = 720,
               duration;
    int auraTicks = 0, slamCount = 0;
    int level = 1, xp = 0, target = data::xpBase, kills = 0, queued = 0;
    bool moving = false, safe = false, bossSpawned = false, bossDefeated = false;
    Pool<Enemy, 600> enemies;
    Pool<Gem, 400> gems;
    Pool<Shot, 300> shots;
    Pool<Shot, 120> bolts;
    Inn inns[std::max(taoyuan.pads.size(), luoyang.pads.size())]{};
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
        int level = 1, targetSlot = -1;
        double release() const
        {
            if (kind == ShotKind::AzurePhoenix || kind == ShotKind::RedTiger ||
                kind == ShotKind::Lightning || kind == ShotKind::TigerPack)
                return saberRelease;
            if (kind == ShotKind::Wind)
                return windRelease;
            return kind == ShotKind::Spear ? spearRelease : isSpirit(kind) ? dragonRelease : crossRelease;
        }
        double waveSpeed() const { return isSpirit(kind) ? dragonSpeed : crossSpeed; }
        double waveLifetime() const { return isSpirit(kind) ? dragonLifetime : crossLifetime; }
        double waveRange() const { return waveSpeed() * waveLifetime() + radius; }
    };
    std::optional<Cast> pendingCast;
    const Enemy *nearest(double range, int preferredSlot = -1) const;
    void aimCross(Cast &cast);
    bool aimLocked = false;
    double aimHeading = 0, attackRate = 1;
    double acc[std::max(taoyuan.waves.size(), luoyang.waves.size())]{};
    int heads[4096]{}, next[600]{}, nearby[600]{};
    uint32_t stamps[600]{}, stamp = 0;
    double random();
    void roll();
    void slide(Point &pos, double r, double chase);
    void indexEnemies();
    int query(Point center, double r);
    int countNear(double r);
    void moveEnemies();
    void advanceSlam(Enemy &boss);
    void throwTalismans(const Enemy &boss, bool right);
    void tickInns();
    void hurt(double amount);
    void hit(Enemy &e, double damage, double nx, double ny, double force);
    void sweep(double r, double arc, double damage, double force, double angle, Effect kind, int id);
    double empowered(double damage) const { return auraTicks ? damage * (1 + hero.skill.damageBonus) : damage; }
    void fire();
    void launchWave(const Cast &cast, double aim);
    void volley(const Cast &cast, double aim);
    void moveShots();
    void fx(Point center, Effect kind, double size, double angle = 0, double arc = 360, int value = 0);
};
} // namespace ew
