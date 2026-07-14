import Phaser from 'phaser';
import { SceneKey } from '../config/keys';
import {
  FLOOR_TOP,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  CAMERA_OFFSET_Y,
  CAMERA_DEADZONE_X,
  CAMERA_DEADZONE_Y,
  CAMERA_ZOOM,
  BANNER_DELAY,
  SCORE_DISTANCE_DIVISOR,
  SCORE_TIME_FACTOR,
  CULL_BUFFER,
} from '../config/constants';
import { GRAVITY } from '../config/tuning';
import { getSelectedCatKey, getSelectedCat, CATS } from '../config/cats';
import { GameState } from '../core/GameState';
import { EventBus } from '../core/EventBus';
import { InputController } from '../systems/InputController';
import { DifficultyCurve } from '../systems/DifficultyCurve';
import { WorldBuilder } from '../entities/WorldBuilder';
import { Player } from '../entities/Player';
import { HazardManager } from '../entities/Hazard';
import { DecorManager } from '../entities/Decor';

export class GameScene extends Phaser.Scene {
  private gameState!: GameState;
  private inputController!: InputController;
  private difficultyCurve!: DifficultyCurve;
  private worldBuilder!: WorldBuilder;
  private player!: Player;
  private hazardManager!: HazardManager;
  private decorManager!: DecorManager;
  private roomTile!: Phaser.GameObjects.TileSprite;
  private subs: Array<() => void> = [];

  constructor() {
    super({ key: SceneKey.GAME });
  }

  // Gameplay art lives here (not BootScene) so the start screen appears
  // immediately after loading just the two cats. All keys/paths mirror the
  // texture keys referenced by WorldBuilder, DecorManager and createBackdrop.
  preload() {
    // Knockable books.
    const books: Record<string, string> = {
      'book1': 'book1.png',
      'book2': 'book2.png',
      'book-closed-1': 'closed book 1.png',
      'book-closed-2': 'closed book 2.png',
      'book-open-1': 'open book 1.png',
      'book-open-2': 'open book 2.png',
      'book-shelf-2': 'shelf of 2.png',
      'book-stack-3': 'stack of 3 2.png'
    };
    for (const [key, file] of Object.entries(books)) {
      this.load.image(key, `sprites/books/${file}`);
    }

    // Small decor.
    const smallDecor: Record<string, string> = {
      'decor-bottle': 'bottle.png', 'decor-mug': 'mug.png', 'decor-lamp': 'lamp.png',
      'decor-plant': 'plant.png', 'decor-plant-2': 'plant 2.png', 'decor-trophy': 'trophy.png',
      'decor-fishbowl': 'fishbowl.png', 'decor-camera': 'camera.png', 'decor-cactus': 'cactus.png',
      'decor-candle': 'candle.png', 'decor-clock': 'clock.png', 'decor-boat': 'boat.png',
      'decor-robot': 'robot.png', 'decor-teddy': 'teddy.png'
    };
    for (const [key, file] of Object.entries(smallDecor)) {
      this.load.image(key, `sprites/objects/${file}`);
    }

    // Large decor.
    const largeDecor: Record<string, string> = {
      'decor-globe': 'globe.png', 'decor-vase': 'vase.png', 'decor-box': 'box.png',
      'decor-plant-big': 'plant 3.png', 'decor-bust': 'bust.png', 'decor-chest': 'chest.png',
      'decor-painting': 'painting.png', 'decor-cat-painting': 'painting 2.png',
      'decor-cat-painting-2': 'painting 3.png', 'decor-skull': 'skull.png', 'decor-tv': 'tv.png'
    };
    for (const [key, file] of Object.entries(largeDecor)) {
      this.load.image(key, `sprites/objects/large objects/${file}`);
    }

    // Vertical connector between shelves.
    this.load.image('shelf-post', 'sprites/shelves/small_shelf_post.png');

    // Modular shelf tileset (modern / ornate / gothic segments + end-caps).
    const shelfTiles: Record<string, string> = {
      'modern-cubby-left': 'modern-cubby-left.png', 'modern-cubby-right': 'modern-cubby-right.png',
      'modern-bench': 'modern-bench.png', 'modern-bust': 'modern-bust.png',
      'modern-globe': 'modern-globe.png', 'modern-safe': 'modern-safe.png',
      'modern-brace-tl': 'modern-brace-tl.png', 'modern-brace-tr': 'modern-brace-tr.png',
      'modern-brace-bl': 'modern-brace-bl.png',
      'ornate-empty-1': 'ornate-empty-1.png', 'ornate-empty-2': 'ornate-empty-2.png',
      'ornate-books-1': 'ornate-books-1.png', 'ornate-books-2': 'ornate-books-2.png',
      'ornate-books-3': 'ornate-books-3.png', 'ornate-stack': 'ornate-stack.png',
      'ornate-bracket-left': 'ornate-bracket-left.png', 'ornate-bracket-right': 'ornate-bracket-right.png',
      'ornate-bracket-thin': 'ornate-bracket-thin.png',
      'gothic-books-1': 'gothic-books-1.png', 'gothic-books-2': 'gothic-books-2.png',
      'gothic-books-3': 'gothic-books-3.png', 'gothic-books-4': 'gothic-books-4.png',
      'gothic-gargoyle-left': 'gothic-gargoyle-left.png', 'gothic-gargoyle-right': 'gothic-gargoyle-right.png',
      'gothic-crown-left': 'gothic-crown-left.png', 'gothic-crown-mid': 'gothic-crown-mid.png',
      'gothic-crown-right': 'gothic-crown-right.png'
    };
    for (const [key, file] of Object.entries(shelfTiles)) {
      this.load.image(key, `sprites/shelves/new shelf/tiles/${file}`);
    }

    // Trimmed library tiles: extra book-obstacle variety.
    const libraryTiles: Record<string, string> = {
      'library-books-1': 'library-books-1-trim.png', 'library-books-2': 'library-books-2-trim.png',
      'library-books-3': 'library-books-3-trim.png', 'library-books-4': 'library-books-4-trim.png',
      'library-books-5': 'library-books-5-trim.png', 'library-openbook': 'library-openbook-trim.png',
      'library-stack-1': 'library-stack-1-trim.png', 'library-stack-2': 'library-stack-2-trim.png'
    };
    for (const [key, file] of Object.entries(libraryTiles)) {
      this.load.image(key, `sprites/shelves/new shelf/tiles/${file}`);
    }

    // Parallax backgrounds.
    this.load.image('bg-house-day', 'sprites/backgrounds/background house day.jpg');
    this.load.image('bg-floor', 'sprites/backgrounds/backgrounds hardwood floor.jpg');
  }

  create() {
    this.gameState = new GameState();
    this.inputController = new InputController(this);
    this.difficultyCurve = new DifficultyCurve();
    this.worldBuilder = new WorldBuilder(this);
    this.decorManager = new DecorManager(this);

    this.inputController.setupKeyboard();
    this.inputController.setupTouch();

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.physics.world.gravity.y = GRAVITY;

    const catKey = getSelectedCatKey();
    const { def: cat } = getSelectedCat(catKey);

    this.createBackdrop();
    this.worldBuilder.createWorld();

    this.player = new Player(this, this.worldBuilder, this.inputController.getState(), this.difficultyCurve, cat);
    this.player.setupColliders();

    this.hazardManager = new HazardManager(this, this.player.sprite, this.gameState, EventBus);

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.startFollow(this.player.sprite, true, 0.08, 0.08);
    this.cameras.main.setFollowOffset(0, CAMERA_OFFSET_Y);
    this.cameras.main.setDeadzone(CAMERA_DEADZONE_X, CAMERA_DEADZONE_Y);
    this.cameras.main.setZoom(CAMERA_ZOOM);

    this.time.delayedCall(BANNER_DELAY, () => {
      EventBus.emit('banner:show', { text: 'RUN!' });
    });

    // Track subscriptions so shutdown() removes exactly these, leaving the
    // app-level HUD/main.ts listeners intact across scene.restart().
    this.subs.push(
      EventBus.on('game:over', (payload) => this.endGame(payload.reason)),
      EventBus.on('game:paused', (payload) => this.togglePause(payload.paused)),
      EventBus.on('score:bonus', (payload) => { this.gameState.bonusScore += payload.amount; }),
      EventBus.on('hazard:deflected', (payload) => this.hazardManager.deflectHazard(payload.hazard)),
      EventBus.on('decor:knocked', (payload) => this.decorManager.knock(payload.item)),
      EventBus.on('particle:spawn', (payload) => this.hazardManager.spawnParticles(payload.x, payload.y)),
      EventBus.on('banner:show', (payload) => this.showBanner(payload.text))
    );

    this.inputController.onPauseDown(() => this.togglePause(!this.gameState.paused));
    this.inputController.onRestartDown(() => this.restartGame());
  }

  shutdown() {
    this.subs.forEach((off) => off());
    this.subs = [];
  }

  private createBackdrop() {
    this.cameras.main.setBackgroundColor(0xbfe3f5);
    const room = this.textures.get('bg-house-day').getSourceImage();
    const roomZoom = 0.65;
    const roomScale = (FLOOR_TOP / room.height) * roomZoom;
    const roomBandHeight = room.height * roomScale;
    this.roomTile = this.add.tileSprite(0, FLOOR_TOP, 4000, roomBandHeight, 'bg-house-day').setOrigin(0, 1);
    this.roomTile.setTileScale(roomScale, roomScale);
    this.roomTile.setScrollFactor(0.5, 1);

    this.add.tileSprite(0, FLOOR_TOP, 4000, 1000 - FLOOR_TOP, 'bg-floor').setOrigin(0, 0);
  }

  update(_time: number, delta: number) {
    if (this.gameState.paused || this.gameState.gameOver) return;

    this.inputController.update();
    this.player.update(delta);
    this.worldBuilder.updateWorld(this.player.sprite.x);
    this.hazardManager.update(delta);
    this.updateScore(delta);
    // Feed the running distance into the difficulty systems so the runner
    // actually speeds up / intensifies over time (nothing drove these before).
    this.difficultyCurve.setDistance(this.gameState.distance);
    this.hazardManager.setDistance(this.gameState.distance);
    this.cullOffscreenObjects();
  }

  private updateScore(delta: number) {
    this.gameState.distance = Math.max(this.gameState.distance, Math.floor((this.player.sprite.x - 140) / SCORE_DISTANCE_DIVISOR));
    this.gameState.distance += delta * SCORE_TIME_FACTOR;
    this.gameState.distance = Math.round(this.gameState.distance);
    this.gameState.updateBest();
    EventBus.emit('score:changed', {
      distance: this.gameState.distance,
      bonus: this.gameState.bonusScore,
      best: this.gameState.bestScore,
    });
  }

  private cullOffscreenObjects() {
    const cameraLeft = this.cameras.main.scrollX - CULL_BUFFER;
    const groups = [
      this.worldBuilder.floor,
      this.worldBuilder.shelves,
      this.worldBuilder.climbWalls,
      this.worldBuilder.obstacles,
      this.hazardManager.getGroup(),
      this.worldBuilder.movingShelves,
    ];
    groups.forEach((group) => {
      const children = group.getChildren();
      for (let i = children.length - 1; i >= 0; i--) {
        const obj = children[i] as any;
        if (obj && obj.x + (obj.width || 0) < cameraLeft) {
          obj.destroy();
        }
      }
    });
    const decorChildren = this.decorManager.getGroup().getChildren();
    for (let i = decorChildren.length - 1; i >= 0; i--) {
      const obj = decorChildren[i] as any;
      if (obj && obj.x + (obj.width || 0) < cameraLeft) {
        obj.destroy();
      }
    }
  }

  private showBanner(text: string) {
    const banner = this.add.text(this.cameras.main.width / 2, 120, text, {
      fontFamily: 'Trebuchet MS',
      fontSize: '30px',
      color: '#fff1c4',
      fontStyle: 'bold'
    }).setOrigin(0.5).setScrollFactor(0);
    this.tweens.add({
      targets: banner,
      alpha: 0,
      duration: 800,
      delay: 500,
      onComplete: () => banner.destroy()
    });
  }

  private togglePause(paused: boolean) {
    if (this.gameState.gameOver) return;
    // Guard against no-op toggles. togglePause both emits 'game:paused' and is
    // itself a 'game:paused' listener, so without this the emit below would
    // re-enter this method and recurse until the stack overflowed.
    if (this.gameState.paused === paused) return;
    this.gameState.paused = paused;
    EventBus.emit('game:paused', { paused });
    if (paused) {
      this.physics.pause();
      this.player.sprite.anims.stop();
      this.player.sprite.setTexture(CATS[getSelectedCatKey()].anims.idle.key, 0);
      this.scene.launch(SceneKey.PAUSE);
    } else {
      this.physics.resume();
      this.scene.stop(SceneKey.PAUSE);
    }
  }

  private endGame(_reason: string) {
    if (this.gameState.gameOver) return;
    this.gameState.gameOver = true;
    this.physics.pause();
    this.scene.launch(SceneKey.GAME_OVER);
  }

  private restartGame() {
    this.scene.restart();
  }
}
