/** High-level run phases. The StateStore's `phase` field is one of these. */
export type Phase = 'start' | 'playing' | 'levelup' | 'between' | 'gameover' | 'win';

/** Where an XP gain came from — useful for scoring and telemetry. */
export type XPSource = 'kill' | 'streak' | 'section' | 'bonus';

/** Why integrity changed — positive delta = repair, negative = damage. */
export type IntegritySource = 'enemy-attack' | 'repair' | 'bonus';

/** A single upgrade the player can pick from the level-up screen. */
export type Upgrade = {
  id: string;
  name: string;
  description: string;
  /** Applied once when the player picks the upgrade. */
  apply: () => void;
};
