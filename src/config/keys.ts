export const SceneKey = {
  BOOT: 'BootScene',
  MENU: 'MenuScene',
  GAME: 'GameScene',
  PAUSE: 'PauseScene',
  GAME_OVER: 'GameOverScene',
} as const;

export const AssetKey = {
  BG_HOUSE_DAY: 'bg-house-day',
  BG_FLOOR: 'bg-floor',
  SHELF_POST: 'shelf-post',
  CAT_IDLE: 'cat-idle',
  CAT_WALK: 'cat-walk',
  CAT_RUN: 'cat-run',
  CAT_JUMP: 'cat-jump',
  CAT_FALL: 'cat-fall',
  CAT_DASH: 'cat-dash',
  CAT_ATTACK: 'cat-attack',
} as const;

export const AnimKey = {
  IDLE: 'cat-idle',
  WALK: 'cat-walk',
  RUN: 'cat-run',
  JUMP: 'cat-jump',
  FALL: 'cat-fall',
  DASH: 'cat-dash',
  ATTACK: 'cat-attack',
} as const;

export const CollisionGroup = {
  FLOOR: 'floor',
  SHELF: 'shelf',
  CLIMB_WALL: 'climbWall',
  OBSTACLE: 'obstacle',
  DECOR: 'decor',
  HAZARD: 'hazard',
  MOVING_SHELF: 'movingShelf',
} as const;

export type AssetKeyType = typeof AssetKey[keyof typeof AssetKey];
export type AnimKeyType = typeof AnimKey[keyof typeof AnimKey];
export type SceneKeyType = typeof SceneKey[keyof typeof SceneKey];
