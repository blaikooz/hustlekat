export interface AnimConfig {
  file: string;
  key: string;
  frameW: number;
  frameH: number;
  start: number;
  end: number;
}

export interface CatConfig {
  label: string;
  folder: string;
  scale: number;
  originY: number;
  bodyW: number;
  bodyH: number;
  anims: Record<string, AnimConfig>;
}

export const CATS: Record<string, CatConfig> = {
  kat: {
    label: 'kat',
    folder: 'sprites/kat_sprites',
    scale: 3.6,
    originY: 48 / 64,
    bodyW: 26,
    bodyH: 28,
    anims: {
      idle:    { file: 'IDLE.png', key: 'cat-idle', frameW: 80, frameH: 64, start: 0, end: 7 },
      walk:    { file: 'WALK.png', key: 'cat-walk', frameW: 80, frameH: 64, start: 0, end: 11 },
      run:     { file: 'RUN.png', key: 'cat-run', frameW: 80, frameH: 64, start: 0, end: 7 },
      jump:    { file: 'JUMP.png', key: 'cat-jump', frameW: 80, frameH: 64, start: 0, end: 2 },
      runjump: { file: 'RUNNING JUMP.png', key: 'cat-runjump', frameW: 80, frameH: 64, start: 0, end: 2 },
      attack:  { file: 'ATTACK 1.png', key: 'cat-attack', frameW: 80, frameH: 64, start: 0, end: 7 }
    }
  },
  akira: {
    label: 'Akira',
    folder: 'sprites/akira',
    scale: 3.6,
    originY: 1.0,
    bodyW: 24,
    bodyH: 26,
    anims: {
      idle:    { file: 'IDLE.png', key: 'cat-idle', frameW: 64, frameH: 64, start: 0, end: 2 },
      walk:    { file: 'WALK.png', key: 'cat-walk', frameW: 64, frameH: 64, start: 0, end: 1 },
      run:     { file: 'RUN.png', key: 'cat-run', frameW: 64, frameH: 64, start: 0, end: 2 },
      jump:    { file: 'JUMP.png', key: 'cat-jump', frameW: 64, frameH: 64, start: 0, end: 2 },
      runjump: { file: 'RUNNING JUMP.png', key: 'cat-runjump', frameW: 64, frameH: 64, start: 0, end: 2 },
      attack:  { file: 'ATTACK 1.png', key: 'cat-attack', frameW: 64, frameH: 64, start: 0, end: 1 }
    }
  }
};

export type CatKey = keyof typeof CATS;

export function getSelectedCatKey(defaultKey: CatKey = 'kat'): CatKey {
  const stored = localStorage.getItem('hustlekat-cat');
  if (stored && stored in CATS) return stored as CatKey;
  return defaultKey;
}

export function getSelectedCat(key: CatKey): { key: CatKey; def: CatConfig } {
  return { key, def: CATS[key] };
}
