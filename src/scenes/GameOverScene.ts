import Phaser from 'phaser';
import { SceneKey } from '../config/keys';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: SceneKey.GAME_OVER });
  }

  // The HUD (wired once in main.ts) owns the restart button and keeps the
  // final distance/bonus text current, so this scene only toggles the overlay.
  create() {
    document.getElementById('game-over-modal')?.classList.remove('hidden');
  }

  shutdown() {
    document.getElementById('game-over-modal')?.classList.add('hidden');
  }
}
