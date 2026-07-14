const BEST_SCORE_KEY = 'shelf-life-best';

export class GameState {
  public distance = 0;
  public bonusScore = 0;
  public bestScore = 0;
  public paused = false;
  public gameOver = false;

  constructor() {
    this.bestScore = Number(localStorage.getItem(BEST_SCORE_KEY) || 0);
  }

  get totalScore(): number {
    return this.distance + this.bonusScore;
  }

  updateBest(): void {
    const current = Math.max(this.bestScore, this.totalScore);
    if (current > this.bestScore) {
      this.bestScore = current;
      localStorage.setItem(BEST_SCORE_KEY, String(current));
    }
  }

  reset(): void {
    this.distance = 0;
    this.bonusScore = 0;
    this.paused = false;
    this.gameOver = false;
  }
}
