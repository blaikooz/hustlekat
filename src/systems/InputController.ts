import Phaser from 'phaser';

export interface InputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  down: boolean;
  dash: boolean;
  attack: boolean;
  pause: boolean;
  restart: boolean;
}

export class InputController {
  private state: InputState;
  private keys: Record<string, Phaser.Input.Keyboard.Key> = {};
  private scene: Phaser.Scene;

  // Wired once, but a fresh InputController is created on every GameScene
  // restart. Keeping the touch flags static means the (one-time) DOM handlers
  // always feed the currently-active controller instead of a stale one.
  private static touchWired = false;
  private static touchState: Record<string, boolean> = {};

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.state = {
      left: false,
      right: false,
      jump: false,
      down: false,
      dash: false,
      attack: false,
      pause: false,
      restart: false,
    };
  }

  setupKeyboard(): void {
    const input = this.scene.input.keyboard;
    if (!input) return;

    this.keys.left = input.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keys.leftAlt = input.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
    this.keys.right = input.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keys.rightAlt = input.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);
    this.keys.up = input.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keys.upAlt = input.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    this.keys.down = input.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keys.downAlt = input.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
    this.keys.dash = input.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keys.attack = input.addKey(Phaser.Input.Keyboard.KeyCodes.K);
    this.keys.pause = input.addKey(Phaser.Input.Keyboard.KeyCodes.P);
    this.keys.restart = input.addKey(Phaser.Input.Keyboard.KeyCodes.R);
  }

  setupTouch(): void {
    if (InputController.touchWired) return;
    InputController.touchWired = true;

    document.querySelectorAll('#touch-controls button').forEach((button) => {
      const action = (button as HTMLElement).dataset.action;
      if (!action) return;

      const set = (value: boolean) => {
        InputController.touchState[action] = value;
      };

      button.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        set(true);
      });
      button.addEventListener('pointerup', () => set(false));
      button.addEventListener('pointerleave', () => set(false));
      button.addEventListener('pointercancel', () => set(false));
    });
  }

  getState(): InputState {
    return this.state;
  }

  update(): void {
    const k = this.keys;
    const t = InputController.touchState;
    // Movement/action state is keyboard OR touch, recomputed each frame. The
    // previous version overwrote the touch-set flags with keyboard-only values,
    // cancelling touch input on the very next frame.
    this.state.left = !!(k.left?.isDown || k.leftAlt?.isDown) || !!t.left;
    this.state.right = !!(k.right?.isDown || k.rightAlt?.isDown) || !!t.right;
    this.state.jump = !!(k.up?.isDown || k.upAlt?.isDown) || !!t.jump;
    this.state.down = !!(k.down?.isDown || k.downAlt?.isDown) || !!t.down;
    this.state.dash = !!k.dash?.isDown || !!t.dash;
    this.state.attack = !!k.attack?.isDown || !!t.attack;
    this.state.pause = !!k.pause?.isDown;
    this.state.restart = !!k.restart?.isDown;
  }

  onPauseDown(callback: () => void): void {
    if (this.keys.pause) this.keys.pause.on('down', callback);
  }

  onRestartDown(callback: () => void): void {
    if (this.keys.restart) this.keys.restart.on('down', callback);
  }
}
