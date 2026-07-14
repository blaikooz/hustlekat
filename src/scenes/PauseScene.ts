import Phaser from 'phaser';
import { SceneKey } from '../config/keys';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super({ key: SceneKey.PAUSE });
  }

  // The HUD (wired once in main.ts) owns the modal's buttons and keeps its
  // distance/bonus text current, so this scene only shows/hides the overlay.
  create() {
    document.getElementById('pause-modal')?.classList.remove('hidden');
  }

  shutdown() {
    document.getElementById('pause-modal')?.classList.add('hidden');
  }
}
