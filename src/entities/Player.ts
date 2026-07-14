import Phaser from 'phaser';
import {
  PLAYER_SPEED_BASE,
  PLAYER_SPEED_MAX,
  PLAYER_SPEED_LERP,
  PLAYER_SLIDE_STOP,
  JUMP_VELOCITY,
  WALL_JUMP_VELOCITY,
  WALL_JUMP_PUSH,
  DASH_SPEED,
  DASH_DURATION,
  DASH_ANIM_DURATION,
  DASH_COOLDOWN,
  DASH_VERTICAL_DAMPING,
  COYOTE_TIME,
  JUMP_BUFFER,
  WALL_SLIDE_MAX,
  CLIMB_VELOCITY,
  DROP_THROUGH_DURATION,
  ATTACK_RANGE,
  ATTACK_DURATION_FRAMES,
  ATTACK_FRAME_RATE,
  ATTACK_IMMUNITY,
  WALL_SLIDE_TOLERANCE,
  BOUNCE,
} from '../config/tuning';
import { PLAYER_START_X, PLAYER_START_Y, FALL_KILL_Y } from '../config/constants';
import { CatConfig } from '../config/cats';
import { WorldBuilder } from './WorldBuilder';
import { InputState } from '../systems/InputController';
import { EventBus } from '../core/EventBus';

export interface PlayerState {
  facing: number;
  coyoteTime: number;
  dashCooldown: number;
  dashTimer: number;
  dashAnimTimer: number;
  dropThroughTimer: number;
  attackAnimTimer: number;
  attackImmunity: number;
  jumpQueued: number;
  jumpBuffer: number;
  prevJump: boolean;
  prevDash: boolean;
  prevAttack: boolean;
  prevDown: boolean;
  wallSlide: boolean;
  currentAnim: string;
}

export class Player {
  public sprite: Phaser.Physics.Arcade.Sprite;
  private state: PlayerState;
  private scene: Phaser.Scene;
  private worldBuilder: WorldBuilder;
  private inputState: InputState;
  private difficultyCurve: { targetSpeed: number };
  private idleTexKey: string;

  constructor(
    scene: Phaser.Scene,
    worldBuilder: WorldBuilder,
    inputState: InputState,
    difficultyCurve: { targetSpeed: number },
    cat: CatConfig
  ) {
    this.scene = scene;
    this.worldBuilder = worldBuilder;
    this.inputState = inputState;
    this.difficultyCurve = difficultyCurve;
    this.idleTexKey = cat.anims.idle.key;
    this.state = {
      facing: 1,
      coyoteTime: 0,
      dashCooldown: 0,
      dashTimer: 0,
      dashAnimTimer: 0,
      dropThroughTimer: 0,
      attackAnimTimer: 0,
      attackImmunity: 0,
      jumpQueued: 0,
      jumpBuffer: JUMP_BUFFER,
      prevJump: false,
      prevDash: false,
      prevAttack: false,
      prevDown: false,
      wallSlide: false,
      currentAnim: 'idle'
    };

    this.sprite = scene.add.sprite(PLAYER_START_X, PLAYER_START_Y, this.idleTexKey, 0) as Phaser.Physics.Arcade.Sprite;
    this.sprite.setOrigin(0.5, cat.originY);
    this.sprite.setScale(cat.scale);
    scene.physics.add.existing(this.sprite, false);
    const bodyWidth = cat.bodyW;
    const bodyHeight = cat.bodyH;
    const groundLineY = cat.originY * cat.anims.idle.frameH;
    // @ts-ignore
    this.sprite.body.setSize(bodyWidth, bodyHeight, false);
    // @ts-ignore
    this.sprite.body.setOffset((this.sprite.width - bodyWidth) / 2, groundLineY - bodyHeight);
    // @ts-ignore
    this.sprite.body.setCollideWorldBounds(true);
    // @ts-ignore
    this.sprite.body.setBounce(BOUNCE);
    // @ts-ignore
    this.sprite.body.setAllowGravity(true);
    // @ts-ignore
    this.sprite.body.setDragX(0);
    // @ts-ignore
    this.sprite.body.setVelocity(0, 0);

    this.sprite.play('cat-idle');
  }

  setupColliders() {
    const player = this.sprite;
    const scene = this.scene;

    scene.physics.add.collider(player, this.worldBuilder.floor);
    scene.physics.add.collider(player, this.worldBuilder.shelves, undefined, (_p: any, shelf: any) => this.canLandOnShelf(shelf.body), scene);
    scene.physics.add.collider(player, this.worldBuilder.movingShelves, undefined, (_p: any, shelf: any) => this.canLandOnShelf(shelf.body), scene);
    scene.physics.add.collider(player, this.worldBuilder.climbWalls);
    scene.physics.add.collider(player, this.worldBuilder.obstacles);
    scene.physics.add.collider(player, this.worldBuilder.decor);
    scene.physics.add.overlap(player, this.worldBuilder.hazards, () => {
      if (this.state.attackImmunity <= 0) {
        EventBus.emit('game:over', { reason: 'hazard' });
      }
    });
  }

  canLandOnShelf(body: any): boolean {
    if (this.state.dropThroughTimer > 0) return false;
    const playerBody = this.sprite.body as Phaser.Physics.Arcade.Body;
    if (playerBody.velocity.y < 0) return false;
    return playerBody.bottom - body.top < 20;
  }

  update(delta: number) {
    const data = this.state;
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    const onGround = body.blocked.down || body.touching.down;
    const input = this.inputState;
    const moveInput = (input.left ? -1 : 0) + (input.right ? 1 : 0);
    const jumpHeld = input.jump;

    // Rising-edge detection: queue a jump on the initial press (keyboard or
    // touch). The previous code never populated jumpQueued, so jumps never
    // fired. This also drives wall-jump and buffered jumps below.
    if (jumpHeld && !data.prevJump) {
      data.jumpQueued = Math.max(data.jumpQueued, JUMP_BUFFER);
    }
    data.prevJump = jumpHeld;

    // Dash (Space) and attack (K) are one-shot actions: fire on the rising
    // edge so a held key doesn't spam them. Previously nothing read
    // input.dash / input.attack, so neither ever triggered.
    if (input.dash && !data.prevDash) this.triggerDash();
    data.prevDash = input.dash;
    if (input.attack && !data.prevAttack) this.triggerAttack();
    data.prevAttack = input.attack;
    // Drop-through platforms: rising edge on down, same pattern as dash/attack.
    // Nothing invoked tryDropThrough() before, so pressing down did nothing.
    if (input.down && !data.prevDown) this.tryDropThrough();
    data.prevDown = input.down;

    data.coyoteTime = onGround ? COYOTE_TIME : Math.max(0, data.coyoteTime - delta / 1000);
    data.jumpQueued = Math.max(0, data.jumpQueued - delta / 1000);
    data.dashCooldown = Math.max(0, data.dashCooldown - delta / 1000);
    data.dashTimer = Math.max(0, data.dashTimer - delta / 1000);
    data.dashAnimTimer = Math.max(0, data.dashAnimTimer - delta / 1000);
    data.dropThroughTimer = Math.max(0, data.dropThroughTimer - delta / 1000);
    data.attackAnimTimer = Math.max(0, data.attackAnimTimer - delta / 1000);
    data.attackImmunity = Math.max(0, data.attackImmunity - delta / 1000);

    if (onGround) {
      data.wallSlide = false;
    }

    if (moveInput !== 0) {
      data.facing = moveInput;
      this.sprite.setFlipX(moveInput > 0);
    }

    // targetSpeed is an additive bonus that grows with distance (already
    // clamped in DifficultyCurve); cap the total at PLAYER_SPEED_MAX.
    const targetSpeed = Math.min(PLAYER_SPEED_MAX, PLAYER_SPEED_BASE + this.difficultyCurve.targetSpeed);
    if (moveInput !== 0) {
      // @ts-ignore
      body.setVelocityX(Phaser.Math.Linear(body.velocity.x, moveInput * targetSpeed, PLAYER_SPEED_LERP));
    } else {
      // @ts-ignore
      body.setVelocityX(Phaser.Math.Linear(body.velocity.x, 0, PLAYER_SLIDE_STOP));
    }

    if (data.dashTimer > 0) {
      // @ts-ignore
      body.setVelocityX(data.facing * DASH_SPEED);
      // @ts-ignore
      body.setVelocityY(0);
    }

    const touchingLeft = body.blocked.left || body.touching.left;
    const touchingRight = body.blocked.right || body.touching.right;

    if (jumpHeld) {
      if (data.jumpQueued > 0 && (onGround || data.coyoteTime > 0)) {
        this.jump();
        data.jumpQueued = 0;
      }
      if (!onGround && (touchingLeft || touchingRight) && data.jumpQueued > 0) {
        this.wallJump(touchingLeft);
        data.jumpQueued = 0;
      }
    }

    if (data.jumpQueued > 0 && (onGround || data.coyoteTime > 0)) {
      this.jump();
      data.jumpQueued = 0;
    }

    if (!onGround && (touchingLeft || touchingRight) && moveInput === (touchingLeft ? -1 : 1)) {
      data.wallSlide = true;
      // @ts-ignore
      body.setVelocityY(Math.min(body.velocity.y, WALL_SLIDE_MAX));
    }

    this.handleClimb();

    let newAnim: string;
    if (data.attackAnimTimer > 0) {
      newAnim = 'attack';
    } else if (data.dashAnimTimer > 0) {
      newAnim = 'dash';
    } else if (!onGround) {
      newAnim = body.velocity.y < 0 ? 'jump' : 'fall';
    } else if (Math.abs(body.velocity.x) > WALL_SLIDE_TOLERANCE) {
      newAnim = 'walk';
    } else {
      newAnim = 'idle';
    }

    if (newAnim !== data.currentAnim) {
      data.currentAnim = newAnim;
      this.sprite.play(`cat-${newAnim}`);
    }

    if (this.sprite.y > FALL_KILL_Y) {
      EventBus.emit('game:over', { reason: `fell-below-y-${Math.round(this.sprite.y)}` });
    }
  }

  jump() {
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    // @ts-ignore
    body.setVelocityY(JUMP_VELOCITY);
    // @ts-ignore
    body.setVelocityX(body.velocity.x + this.state.facing * 10);
  }

  wallJump(touchingLeft: boolean) {
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    // @ts-ignore
    body.setVelocityY(WALL_JUMP_VELOCITY);
    // @ts-ignore
    body.setVelocityX(touchingLeft ? WALL_JUMP_PUSH : -WALL_JUMP_PUSH);
  }

  triggerDash() {
    const data = this.state;
    if (data.dashCooldown > 0) return;
    data.dashCooldown = DASH_COOLDOWN;
    data.dashTimer = DASH_DURATION;
    data.dashAnimTimer = DASH_ANIM_DURATION;
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    // @ts-ignore
    body.setVelocityX(data.facing * DASH_SPEED);
    // @ts-ignore
    body.setVelocityY(body.velocity.y * DASH_VERTICAL_DAMPING);
  }

  triggerAttack() {
    // @ts-ignore
    if (this.scene.physics.isPaused) return;
    this.state.attackAnimTimer = ATTACK_DURATION_FRAMES / ATTACK_FRAME_RATE;
    this.state.attackImmunity = ATTACK_IMMUNITY;

    const attackX = this.sprite.x + this.state.facing * 40;
    const attackY = this.sprite.y;

    this.worldBuilder.hazards.getChildren().forEach((hazard: any) => {
      if (!hazard || !hazard.active) return;
      const dist = Phaser.Math.Distance.Between(attackX, attackY, hazard.x, hazard.y);
      if (dist < ATTACK_RANGE) {
        EventBus.emit('hazard:deflected', { hazard });
      }
    });

    this.worldBuilder.decor.getChildren().forEach((item: any) => {
      if (!item || !item.active || item.getData('fallen')) return;
      const itemCenterY = item.y - item.displayHeight / 2;
      const dist = Phaser.Math.Distance.Between(attackX, attackY, item.x, itemCenterY);
      if (dist < ATTACK_RANGE + 12) {
        EventBus.emit('decor:knocked', { item });
      }
    });
  }

  handleClimb() {
    const upPressed = this.inputState.jump;
    const onWall = (this.sprite.body as Phaser.Physics.Arcade.Body).blocked.left ||
                   (this.sprite.body as Phaser.Physics.Arcade.Body).blocked.right ||
                   (this.sprite.body as Phaser.Physics.Arcade.Body).touching.left ||
                   (this.sprite.body as Phaser.Physics.Arcade.Body).touching.right;
    const data = this.state;

    if (upPressed && onWall && !(this.sprite.body as Phaser.Physics.Arcade.Body).blocked.down && !(this.sprite.body as Phaser.Physics.Arcade.Body).touching.down) {
      // @ts-ignore
      (this.sprite.body as Phaser.Physics.Arcade.Body).setVelocityY(CLIMB_VELOCITY);
      data.wallSlide = true;
    }
  }

  tryDropThrough() {
    // @ts-ignore
    if (this.scene.physics.isPaused) return;
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    const onGround = body.blocked.down || body.touching.down;
    if (onGround) {
      this.state.dropThroughTimer = DROP_THROUGH_DURATION;
    }
  }

  getState(): PlayerState {
    return this.state;
  }
}
