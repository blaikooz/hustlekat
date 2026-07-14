import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { GameScene } from './scenes/GameScene';
import { PauseScene } from './scenes/PauseScene';
import { GameOverScene } from './scenes/GameOverScene';
import { EventBus } from './core/EventBus';
import { HudController } from './ui/HudController';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  scale: {
    mode: Phaser.Scale.RESIZE,
    parent: 'game-container',
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: window.innerWidth,
    height: window.innerHeight
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 1850 },
      debug: false
    }
  },
  scene: [BootScene, MenuScene, GameScene, PauseScene, GameOverScene],
  backgroundColor: '#bfe3f5'
};

window.addEventListener('load', () => {
  const hud = document.getElementById('hud');
  const bottomBar = document.getElementById('bottom-bar');
  if (hud) hud.style.display = 'none';
  if (bottomBar) bottomBar.style.display = 'none';

  const game = new Phaser.Game(config);

  // Single HUD for the whole app lifetime: it owns the DOM readout + button
  // wiring and listens to score/pause events, so it updates live during play
  // (previously it only existed while the Pause/GameOver scenes were active).
  new HudController();

  EventBus.on('cat:selected', () => {
    const startScreen = document.getElementById('start-screen');
    const hud = document.getElementById('hud');
    const bottomBar = document.getElementById('bottom-bar');
    if (startScreen) startScreen.classList.add('hidden');
    if (hud) hud.style.display = '';
    if (bottomBar) bottomBar.style.display = '';
  });

  EventBus.on('game:restarted', () => {
    const gameOverModal = document.getElementById('game-over-modal');
    const pauseModal = document.getElementById('pause-modal');
    if (gameOverModal) gameOverModal.classList.add('hidden');
    if (pauseModal) pauseModal.classList.add('hidden');
    const scenes = game.scene.getScenes(true);
    scenes.forEach((s) => {
      if (s.scene.key !== 'GameScene') {
        s.scene.stop();
      }
    });
    game.scene.getScene('GameScene')?.scene.restart();
  });
});
