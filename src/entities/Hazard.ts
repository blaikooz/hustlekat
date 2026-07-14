import Phaser from 'phaser';
import {
  HAZARDS_ENABLED,
  HAZARD_BASE_INTERVAL,
  HAZARD_RANDOM_INTERVAL,
  HAZARD_DIFFICULTY_MIN,
  HAZARD_DIFFICULTY_MAX,
  HAZARD_DIFFICULTY_SCALE,
  HAZARD_SPAWN_DISTANCE,
  HAZARD_SPAWN_RANDOM,
  HAZARD_CULL_OFFSET,
  HAZARD_PULSE_DURATION,
  HAZARD_PULSE_REPEAT,
  HAZARD_PULSE_SCALE_X,
  HAZARD_PULSE_SCALE_Y,
  HAZARD_SIZE,
  HAZARD_COLOR,
  HAZARD_STROKE_COLOR,
  HAZARD_STROKE_WIDTH,
  HAZARD_STROKE_ALPHA,
  HAZARD_BODY_SIZE,
  DEFLECTED_BONUS,
  DEFLECTED_VELOCITY_X,
  DEFLECTED_VELOCITY_Y,
  DEFLECTED_LIFETIME,
  PARTICLE_COUNT,
  PARTICLE_SIZE,
  PARTICLE_COLOR,
  PARTICLE_DURATION,
  PARTICLE_SPREAD,
} from '../config/tuning';
import { FLOOR_TOP } from '../config/constants';
import { EventBus } from '../core/EventBus';
import { GameState } from '../core/GameState';

export class HazardManager {
  private scene: Phaser.Scene;
  private hazards: Phaser.Physics.Arcade.Group;
  private hazardTimer: number;
  private difficulty: number;
  private distance: number;
  private playerSprite: Phaser.Physics.Arcade.Sprite;

  constructor(
    scene: Phaser.Scene,
    playerSprite: Phaser.Physics.Arcade.Sprite,
    _gameState: GameState,
    _eventBus: typeof EventBus
  ) {
    this.scene = scene;
    this.playerSprite = playerSprite;
    this.hazards = scene.physics.add.group();
    this.hazardTimer = 1.4;
    this.difficulty = 0.6;
    this.distance = 0;
  }

  setDistance(distance: number) {
    this.distance = distance;
    this.difficulty = Math.min(HAZARD_DIFFICULTY_MAX, HAZARD_DIFFICULTY_MIN + distance / HAZARD_DIFFICULTY_SCALE);
  }

  update(delta: number) {
    if (HAZARDS_ENABLED) {
      this.hazardTimer -= delta / 1000;

      if (this.hazardTimer <= 0) {
        this.spawnHandSwipeHazard();
        this.hazardTimer = HAZARD_BASE_INTERVAL / this.difficulty + Math.random() * HAZARD_RANDOM_INTERVAL;
      }
    }

    const dt = delta / 1000;
    const camLeft = this.scene.cameras.main.scrollX - HAZARD_CULL_OFFSET;
    const children = this.hazards.getChildren();
    for (let i = children.length - 1; i >= 0; i--) {
      const hand = children[i] as any;
      if (!hand || !hand.active) continue;
      this.updateHazardBehavior(hand, dt);
      if (hand.x < camLeft) {
        hand.destroy();
      }
    }
  }

  private updateHazardBehavior(hand: any, dt: number) {
    if (hand.getData('deflected')) return;

    const kind = hand.getData('kind') as string;
    let phase = hand.getData('phase') as number;
    let timer = (hand.getData('timer') as number) + dt;
    hand.setData('timer', timer);

    const playerX = this.playerSprite.x;
    const playerY = this.playerSprite.y;
    const diffScale = Math.min(HAZARD_DIFFICULTY_MAX, HAZARD_DIFFICULTY_MIN + this.distance / HAZARD_DIFFICULTY_SCALE);

    switch (kind) {
      case 'reach': {
        if (phase === 0) {
          hand.setData('targetX', playerX);
          if (timer > 0.35) {
            hand.setData('phase', 1);
            hand.setData('timer', 0);
          }
        } else if (phase === 1) {
          const speed = (220 + diffScale * 120) * Math.sign(playerX - hand.x);
          // @ts-ignore
          hand.body.setVelocityX(speed);
          if (Math.abs(playerX - hand.x) < 18) {
            // @ts-ignore
            hand.body.setVelocityX(0);
            hand.setData('phase', 2);
            hand.setData('timer', 0);
          }
        } else if (phase === 2) {
          if (timer > 0.6) hand.destroy();
        }
        break;
      }
      case 'swat': {
        if (phase === 0) {
          hand.y = playerY;
          const dir = hand.x < playerX ? 1 : -1;
          // @ts-ignore
          hand.body.setVelocityX(dir * (500 + diffScale * 200));
          hand.setData('phase', 1);
          hand.setData('timer', 0);
        } else if (phase === 1) {
          if (timer > 0.5) hand.destroy();
        }
        break;
      }
      case 'double': {
        if (phase === 0 || phase === 2) {
          hand.y = playerY;
          const dir = hand.x < playerX ? 1 : -1;
          // @ts-ignore
          hand.body.setVelocityX(dir * (550 + diffScale * 180));
          hand.setData('phase', phase + 1);
          hand.setData('timer', 0);
        } else if (phase === 1) {
          if (timer > 0.22) {
            // @ts-ignore
            hand.body.setVelocityX(0);
            hand.setData('phase', 2);
            hand.setData('timer', 0);
            hand.x += (hand.x < playerX ? -80 : 80);
          }
        } else if (phase === 3) {
          if (timer > 0.22) hand.destroy();
        }
        break;
      }
      case 'grab': {
        if (phase === 0) {
          hand.setData('targetX', playerX);
          hand.setData('phase', 1);
          hand.setData('timer', 0);
          // @ts-ignore
          hand.body.setVelocityY(350 + diffScale * 200);
        } else if (phase === 1) {
          if (hand.y >= playerY - 10) {
            // @ts-ignore
            hand.body.setVelocityY(0);
            hand.setData('phase', 2);
            hand.setData('timer', 0);
          }
        } else if (phase === 2) {
          if (timer > 0.35) {
            // @ts-ignore
            hand.body.setVelocityY(-450);
            hand.setData('phase', 3);
            hand.setData('timer', 0);
          }
        } else if (phase === 3) {
          if (hand.y < FLOOR_TOP - 120) hand.destroy();
        }
        break;
      }
      case 'surprise': {
        if (phase === 0) {
          hand.y = playerY;
          const dir = Math.random() < 0.5 ? 1 : -1;
          // @ts-ignore
          hand.body.setVelocityX(dir * (650 + diffScale * 250));
          hand.setData('phase', 1);
          hand.setData('timer', 0);
        } else if (phase === 1) {
          if (timer > 0.4) hand.destroy();
        }
        break;
      }
    }
  }

  spawnHandSwipeHazard() {
    const spawnX = this.playerSprite.x + HAZARD_SPAWN_DISTANCE + Math.random() * HAZARD_SPAWN_RANDOM;
    const kind = KINDS[Math.floor(Math.random() * KINDS.length)];

    const hand = this.scene.add.rectangle(spawnX, FLOOR_TOP - 20, HAZARD_SIZE, HAZARD_SIZE, HAZARD_COLOR).setOrigin(0.5, 0.5);
    hand.setStrokeStyle(HAZARD_STROKE_WIDTH, HAZARD_STROKE_COLOR, HAZARD_STROKE_ALPHA);

    this.scene.tweens.add({
      targets: hand,
      scaleX: HAZARD_PULSE_SCALE_X,
      scaleY: HAZARD_PULSE_SCALE_Y,
      duration: HAZARD_PULSE_DURATION,
      yoyo: true,
      repeat: HAZARD_PULSE_REPEAT,
      ease: 'Sine.easeInOut'
    });

    this.scene.physics.add.existing(hand, false);
    // @ts-ignore
    hand.body.setAllowGravity(false);
    // @ts-ignore
    hand.body.setImmovable(true);
    // @ts-ignore
    hand.body.setSize(HAZARD_BODY_SIZE, HAZARD_BODY_SIZE);

    hand.setData('kind', kind);
    hand.setData('phase', 0);
    hand.setData('targetX', spawnX);
    hand.setData('targetY', FLOOR_TOP - 20);
    hand.setData('timer', 0);
    hand.setData('speed', kind === 'swat' ? 0.02 : 0.01);
    this.hazards.add(hand);
  }

  spawnParticles(x: number, y: number) {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = this.scene.add.rectangle(x, y, PARTICLE_SIZE, PARTICLE_SIZE, PARTICLE_COLOR).setOrigin(0.5, 0.5);
      this.scene.tweens.add({
        targets: p,
        x: x + Phaser.Math.Between(-PARTICLE_SPREAD, PARTICLE_SPREAD),
        y: y + Phaser.Math.Between(-PARTICLE_SPREAD, PARTICLE_SPREAD),
        alpha: 0,
        duration: PARTICLE_DURATION,
        onComplete: () => p.destroy()
      });
    }
  }

  deflectHazard(hazard: Phaser.GameObjects.Rectangle) {
    if (!hazard || !hazard.active) return;
    EventBus.emit('score:bonus', { amount: DEFLECTED_BONUS });
    this.spawnParticles(hazard.x, hazard.y);
    // @ts-ignore
    hazard.body.setVelocityX(DEFLECTED_VELOCITY_X);
    // @ts-ignore
    hazard.body.setVelocityY(DEFLECTED_VELOCITY_Y);
    hazard.setData('deflected', true);
    this.scene.time.delayedCall(DEFLECTED_LIFETIME, () => {
      if (hazard && hazard.active) hazard.destroy();
    });
  }

  getGroup(): Phaser.Physics.Arcade.Group {
    return this.hazards;
  }

  getChildren() {
    return this.hazards.getChildren();
  }
}

const KINDS = ['reach', 'swat', 'double', 'grab', 'surprise'] as const;
