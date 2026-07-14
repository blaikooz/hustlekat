import Phaser from 'phaser';
import { SceneKey } from '../config/keys';
import { CATS, CatKey, getSelectedCatKey } from '../config/cats';
import { EventBus } from '../core/EventBus';

export class MenuScene extends Phaser.Scene {
  private selectedCat: CatKey = 'kat';

  constructor() {
    super({ key: SceneKey.MENU });
  }

  create() {
    let selected = getSelectedCatKey();
    this.selectedCat = selected;

    const grid = document.getElementById('cat-grid');
    if (grid) {
      grid.innerHTML = '';
      Object.entries(CATS).forEach(([key, cat]) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'cat-card' + (key === selected ? ' selected' : '');
        (card as HTMLElement).dataset.cat = key;
        const preview = `${cat.folder}/${cat.anims.idle.file}`;
        card.innerHTML = `<img src="${preview}" alt="${cat.label}"><span>${cat.label}</span>`;
        card.addEventListener('click', () => {
          this.selectedCat = key as CatKey;
          grid.querySelectorAll('.cat-card').forEach((el) => {
            el.classList.toggle('selected', (el as HTMLElement).dataset.cat === this.selectedCat);
          });
          localStorage.setItem('hustlekat-cat', this.selectedCat);
          EventBus.emit('cat:selected', { key: this.selectedCat });
          this.startGame();
        });
        grid.appendChild(card);
      });
    }

    const startButton = document.getElementById('start-button');
    if (startButton) {
      startButton.addEventListener('click', () => {
        localStorage.setItem('hustlekat-cat', this.selectedCat);
        EventBus.emit('cat:selected', { key: this.selectedCat });
        this.startGame();
      });
    }
  }

  private startGame() {
    const startScreen = document.getElementById('start-screen');
    const hud = document.getElementById('hud');
    const bottomBar = document.getElementById('bottom-bar');
    if (startScreen) startScreen.classList.add('hidden');
    if (hud) hud.style.display = '';
    if (bottomBar) bottomBar.style.display = '';
    this.scene.start(SceneKey.GAME);
  }
}
