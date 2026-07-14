export type CatKey = 'kat' | 'akira';

export interface CatSelectionPayload {
  key: CatKey;
}

export interface ScoreChangedPayload {
  distance: number;
  bonus: number;
  best: number;
}

export interface GameOverPayload {
  reason: string;
}

export interface ParticleSpawnPayload {
  x: number;
  y: number;
}

export interface BannerPayload {
  text: string;
}
