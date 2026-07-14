import {
  HAZARD_DIFFICULTY_MIN,
  HAZARD_DIFFICULTY_MAX,
  HAZARD_DIFFICULTY_SCALE,
  PLAYER_SPEED_BASE,
  PLAYER_SPEED_MAX,
  DIFFICULTY_SPEED_DIVISOR,
} from '../config/tuning';

export class DifficultyCurve {
  private distance = 0;

  setDistance(distance: number): void {
    this.distance = distance;
  }

  get difficulty(): number {
    return Math.min(HAZARD_DIFFICULTY_MAX, HAZARD_DIFFICULTY_MIN + this.distance / HAZARD_DIFFICULTY_SCALE);
  }

  get hazardInterval(): number {
    const base = 1.2 / this.difficulty + Math.random() * 0.45;
    return Math.max(0.3, base);
  }

  // Additive horizontal-speed bonus that grows with distance, clamped so the
  // player's base speed plus this bonus never exceeds PLAYER_SPEED_MAX.
  // (Previously this reused the hazard-difficulty constants, capping the gain
  // at ~1.8 px/s, so the runner never actually sped up.)
  get targetSpeed(): number {
    return Math.min(PLAYER_SPEED_MAX - PLAYER_SPEED_BASE, this.distance / DIFFICULTY_SPEED_DIVISOR);
  }
}
