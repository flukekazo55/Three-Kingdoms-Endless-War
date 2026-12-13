/**
 * Content contracts. Everything gameplay-tunable lives in data that implements these
 * interfaces (see @tks/game-content). The core never hard-codes a character, weapon or stage.
 */

export interface PlayerStats {
  maxHp: number;
  moveSpeed: number; // px / s
  /** Damage multiplier. */
  might: number;
  /** Weapon area multiplier. */
  area: number;
  /** Cooldown multiplier (lower is faster). */
  cooldown: number;
  pickupRadius: number; // px
  armor: number; // flat damage reduction
  regen: number; // hp / s
}

export type WeaponKind = 'arc' | 'projectile';
export type SkillEffect = 'dragon' | 'thunder' | 'phoenix' | 'lion' | 'ice' | 'falcon' | 'wind' | 'starfall';

export interface WeaponStats {
  damage: number;
  cooldown: number; // s
  /** Arc: swing radius in px. Projectile: hit radius in px. */
  area: number;
  /** Arc only: swing width in degrees. */
  arcDeg: number;
  /** Projectile only: px / s. */
  speed: number;
  /** Projectile only: enemies a projectile can hit before vanishing. */
  pierce: number;
  /** Arc: swings (front, back, ...). Projectile: projectiles per volley. */
  count: number;
  knockback: number; // px / s impulse
  /** Projectile only: lifetime in s. */
  lifetime: number;
}

export interface WeaponDef {
  id: string;
  name: string;
  description: string;
  kind: WeaponKind;
  base: WeaponStats;
  /** Additive deltas applied for level 2, 3, ... Max level = levels.length + 1. */
  levels: Partial<WeaponStats>[];
  /** Renderer hint, e.g. texture key for projectiles / slash effects. */
  sprite: string;
  /** Visual family shared by the base weapon, its evolution and the owner's ultimate. */
  effect: SkillEffect;
  /** false: never offered as a new weapon on level-up (still usable as a starting weapon). Default true. */
  offered?: boolean;
  /** Evolve immediately when max level and the required passive are owned. */
  evolution?: { requiresPassive: string; into: string };
}

export interface PassiveDef {
  id: string;
  name: string;
  description: string;
  stat: keyof PlayerStats;
  /** Added to the stat per level. Multiplier stats start at 1, so 0.1 means +10%. */
  perLevel: number;
  maxLevel: number;
}

export type CharacterRole = 'warrior' | 'lancer' | 'strategist' | 'archer';

export type Signature =
  | { kind: 'crowdDamage'; enemies: number; multiplier: number }
  | { kind: 'lowHealthArmor'; armor: number }
  | { kind: 'healOnKill'; hp: number }
  | { kind: 'movingCooldown'; multiplier: number }
  | { kind: 'movingDamage'; multiplier: number }
  | { kind: 'stillDamage'; multiplier: number }
  | { kind: 'knockback'; multiplier: number };

export interface UltimateDef {
  name: string;
  description: string;
  cooldown: number;
  damage: number;
  radius: number;
  arcDeg: number;
  knockback: number;
  heal?: number;
  guard?: number;
  magnet?: boolean;
}

export interface CharacterDef {
  id: string;
  name: string;
  title: string;
  role: CharacterRole;
  faction: 'shu' | 'wei' | 'wu' | 'neutral';
  description: string;
  startingWeapon: string;
  signature?: Signature;
  signatureDescription?: string;
  ultimate?: UltimateDef;
  stats: PlayerStats;
  sprite: string;
  /** false = data defined but gameplay not implemented yet; hidden from selection. */
  playable: boolean;
  /** Unlock rule; omitted means unlocked from the start. */
  unlock?: UnlockRule;
}

export type UnlockRule = { type: 'defeatBoss'; stageId: string } | { type: 'totalKills'; count: number };

export type EnemyBehavior = 'chase';

export interface EnemyDef {
  id: string;
  name: string;
  behavior: EnemyBehavior;
  hp: number;
  speed: number;
  damage: number;
  radius: number;
  xp: number;
  /** Knockback resistance 0..1. */
  weight: number;
  sprite: string;
  boss?: boolean;
  /** Extra attacks on top of contact damage (bosses). */
  skills?: EnemySkills;
}

export interface EnemySkills {
  /** Shockwave around the enemy whenever the player is within `radius`. */
  slam?: { damage: number; radius: number; cooldown: number };
  /** Fan of `count` bolts aimed at the player when within `range`. */
  volley?: {
    damage: number;
    range: number;
    cooldown: number;
    count: number;
    spreadDeg: number;
    speed: number;
    radius: number;
    lifetime: number;
  };
}

export interface WaveDef {
  /** Start / end as a fraction of the stage duration (0..1), so test durations scale. */
  from: number;
  to: number;
  enemyId: string;
  /** Spawns per second while active. */
  rate: number;
}

/**
 * Healing inns placed on the map. Inside an intact inn's circle the player heals and there is a truce (no damage
 * either way). Enemies on the circle attack the inn itself; at 0 HP it breaks and rebuilds after `rebuildSec`.
 */
export interface TavernsDef {
  spots: { x: number; y: number }[];
  radius: number;
  healPerSec: number;
  maxHp: number;
  /** Enemies hit an inn this many times harder than they hit the player. */
  damageTakenMultiplier: number;
  rebuildSec: number;
}

export interface StageDef {
  id: string;
  name: string;
  description: string;
  durationSec: number;
  waves: WaveDef[];
  bossId: string;
  taverns?: TavernsDef;
  /** Circular building footprints. Units slide along the perimeter. */
  foundations?: readonly { x: number; y: number; radius: number }[];
  /** Enemies already in the streets at the start, independent of the viewport. */
  patrol?: readonly { enemyId: string; x: number; y: number }[];
  /** Stage-wide enemy HP multiplier growth per minute (difficulty ramp). */
  hpGrowthPerMin: number;
}

export interface ProgressionDef {
  /** XP to reach level L+1 from L: base + linear * (L-1)^exponent. */
  xpBase: number;
  xpLinear: number;
  xpExponent: number;
  maxWeapons: number;
  choicesPerLevel: number;
  healChoiceAmount: number;
}

export interface ContentDB {
  characters: Record<string, CharacterDef>;
  weapons: Record<string, WeaponDef>;
  passives: Record<string, PassiveDef>;
  enemies: Record<string, EnemyDef>;
  stages: Record<string, StageDef>;
  progression: ProgressionDef;
  emergencyItem?: {
    name: string;
    nearbyEnemies: number;
    radius: number;
    cooldown: number;
    knockback: number;
    guard: number;
  };
}
