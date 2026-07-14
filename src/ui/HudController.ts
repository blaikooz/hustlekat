import { EventBus } from '../core/EventBus';

export class HudController {
  private distanceText: HTMLElement | null = null;
  private bonusText: HTMLElement | null = null;
  private bestText: HTMLElement | null = null;
  private pauseButton: HTMLElement | null = null;
  private pauseIcon: HTMLElement | null = null;
  private restartButton: HTMLElement | null = null;
  private gameOverModal: HTMLElement | null = null;
  private finalDistanceText: HTMLElement | null = null;
  private finalBonusText: HTMLElement | null = null;
  private pauseModal: HTMLElement | null = null;
  private pauseDistanceText: HTMLElement | null = null;
  private pauseBonusText: HTMLElement | null = null;
  private startScreen: HTMLElement | null = null;
  private hud: HTMLElement | null = null;
  private bottomBar: HTMLElement | null = null;

  constructor() {
    this.cacheElements();
    this.wireEvents();
    EventBus.on('score:changed', (payload) => this.updateHud(payload));
    EventBus.on('game:paused', (payload) => this.updatePauseIcon(payload.paused));
  }

  private cacheElements() {
    this.distanceText = document.getElementById('distance-value');
    this.bonusText = document.getElementById('bonus-value');
    this.bestText = document.getElementById('best-value');
    this.pauseButton = document.getElementById('pause-button');
    this.pauseIcon = this.pauseButton ? (this.pauseButton.querySelector('.icon') as HTMLElement | null) : null;
    this.restartButton = document.getElementById('restart-button');
    this.gameOverModal = document.getElementById('game-over-modal');
    this.finalDistanceText = document.getElementById('final-distance');
    this.finalBonusText = document.getElementById('final-bonus');
    this.pauseModal = document.getElementById('pause-modal');
    this.pauseDistanceText = document.getElementById('pause-distance');
    this.pauseBonusText = document.getElementById('pause-bonus');
    this.startScreen = document.getElementById('start-screen');
    this.hud = document.getElementById('hud');
    this.bottomBar = document.getElementById('bottom-bar');
  }

  // Wired once for the app lifetime. Previously each of these buttons was
  // re-bound every time PauseScene/GameOverScene was created, so a click
  // fired the event once per pause/death that had occurred.
  private wireEvents() {
    this.pauseButton?.addEventListener('click', () => {
      EventBus.emit('game:paused', { paused: true });
    });
    this.restartButton?.addEventListener('click', () => {
      EventBus.emit('game:restarted', undefined);
    });
    document.getElementById('resume-button')?.addEventListener('click', () => {
      EventBus.emit('game:paused', { paused: false });
    });
    document.getElementById('pause-restart-button')?.addEventListener('click', () => {
      EventBus.emit('game:restarted', undefined);
    });
    document.getElementById('modal-restart-button')?.addEventListener('click', () => {
      EventBus.emit('game:restarted', undefined);
    });
  }

  showStartScreen() {
    if (this.startScreen) this.startScreen.classList.remove('hidden');
    if (this.hud) this.hud.style.display = 'none';
    if (this.bottomBar) this.bottomBar.style.display = 'none';
  }

  hideStartScreen() {
    if (this.startScreen) this.startScreen.classList.add('hidden');
    if (this.hud) this.hud.style.display = '';
    if (this.bottomBar) this.bottomBar.style.display = '';
  }

  showPauseModal() {
    if (this.pauseModal) this.pauseModal.classList.remove('hidden');
  }

  hidePauseModal() {
    if (this.pauseModal) this.pauseModal.classList.add('hidden');
  }

  showGameOverModal() {
    if (this.gameOverModal) this.gameOverModal.classList.remove('hidden');
  }

  hideGameOverModal() {
    if (this.gameOverModal) this.gameOverModal.classList.add('hidden');
  }

  private updateHud(payload: { distance: number; bonus: number; best: number }) {
    if (this.distanceText) this.distanceText.textContent = String(payload.distance);
    if (this.bonusText) this.bonusText.textContent = String(payload.bonus);
    if (this.bestText) this.bestText.textContent = String(payload.best);

    if (this.pauseDistanceText) this.pauseDistanceText.textContent = String(payload.distance);
    if (this.pauseBonusText) this.pauseBonusText.textContent = String(payload.bonus);
    if (this.finalDistanceText) this.finalDistanceText.textContent = String(payload.distance);
    if (this.finalBonusText) this.finalBonusText.textContent = String(payload.bonus);
  }

  private updatePauseIcon(paused: boolean) {
    if (this.pauseIcon) {
      this.pauseIcon.innerHTML = paused ? '&#9654;' : '&#10074;&#10074;';
    }
  }
}
