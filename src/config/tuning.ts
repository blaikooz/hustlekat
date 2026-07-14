export const GRAVITY = 1850;
export const PLAYER_SPEED_BASE = 340;
export const PLAYER_SPEED_MAX = 500;
export const PLAYER_SPEED_LERP = 0.22;
export const PLAYER_SLIDE_STOP = 0.07;
export const JUMP_VELOCITY = -760;
export const WALL_JUMP_VELOCITY = -780;
export const WALL_JUMP_PUSH = 360;
export const DASH_SPEED = 720;
export const DASH_DURATION = 0.12;
export const DASH_ANIM_DURATION = 0.25;
export const DASH_COOLDOWN = 0.38;
export const DASH_VERTICAL_DAMPING = 0.2;
export const COYOTE_TIME = 0.12;
export const JUMP_BUFFER = 0.12;
export const WALL_SLIDE_MAX = 120;
export const CLIMB_VELOCITY = -220;
export const DROP_THROUGH_DURATION = 0.25;
export const ATTACK_RANGE = 55;
export const ATTACK_DURATION_FRAMES = 8;
export const ATTACK_FRAME_RATE = 14;
export const ATTACK_IMMUNITY = 0.15;
export const WALL_SLIDE_TOLERANCE = 50;
export const BOUNCE = 0.05;

// Master switch for the "giant hand" hazard. Disabled temporarily while the
// core platforming is being tuned; flip to true to re-enable.
export const HAZARDS_ENABLED = false;

export const HAZARD_BASE_INTERVAL = 1.2;
export const HAZARD_RANDOM_INTERVAL = 0.45;
export const HAZARD_DIFFICULTY_MIN = 0.6;
export const HAZARD_DIFFICULTY_MAX = 1.8;
export const HAZARD_DIFFICULTY_SCALE = 1800;
export const HAZARD_SPAWN_DISTANCE = 520;
export const HAZARD_SPAWN_RANDOM = 220;
export const HAZARD_CULL_OFFSET = 200;

export const DEFLECTED_BONUS = 50;
export const DEFLECTED_VELOCITY_X = 420;
export const DEFLECTED_VELOCITY_Y = -180;
export const DEFLECTED_LIFETIME = 400;

export const PARTICLE_COUNT = 6;
export const PARTICLE_SIZE = 3;
export const PARTICLE_COLOR = 0xffd275;
export const PARTICLE_DURATION = 600;
export const PARTICLE_SPREAD = 40;
export const PARTICLES_GRAVITY_Y = 120;

export const SCORE_DISTANCE_DIVISOR = 14;
export const SCORE_TIME_FACTOR = 0.008;
export const DIFFICULTY_SPEED_MIN = 160;
export const DIFFICULTY_SPEED_DIVISOR = 100;

export const DECOR_REGULAR_HEIGHT = 52;
export const DECOR_BIG_HEIGHT_MULTIPLIER = 2;
export const DECOR_FALLEN_MIN_POINTS = 10;
export const DECOR_FALLEN_MAX_POINTS = 30;
export const DECOR_REGULAR_MIN_POINTS = 40;
export const DECOR_REGULAR_MAX_POINTS = 70;
export const DECOR_BIG_PROBABILITY = 0.2;
export const DECOR_DRIFT_MIN = -40;
export const DECOR_DRIFT_MAX = 40;
export const DECOR_INTERIOR_PROBABILITY = 0.4;
export const DECOR_BOOK_PROBABILITY = 0.3;

export const MOVING_SHELF_VELOCITY = -90;
export const MOVING_SHELF_BOUNCE = 0;
export const MOVING_SHELF_ALLOW_GRAVITY = false;
export const MOVING_SHELF_BODY_HEIGHT = 20;

export const HAZARD_PULSE_DURATION = 220;
export const HAZARD_PULSE_REPEAT = -1;
export const HAZARD_PULSE_SCALE_X = 1.2;
export const HAZARD_PULSE_SCALE_Y = 0.85;
export const HAZARD_SIZE = 34;
export const HAZARD_COLOR = 0xe94f4f;
export const HAZARD_STROKE_COLOR = 0x7a1f1f;
export const HAZARD_STROKE_WIDTH = 3;
export const HAZARD_STROKE_ALPHA = 0.9;
export const HAZARD_BODY_SIZE = 34;
