import Phaser from 'phaser';

export class Pool {
  private group: Phaser.Physics.Arcade.Group;
  private factory: (x: number, y: number) => Phaser.GameObjects.GameObject;

  constructor(
    scene: Phaser.Scene,
    factory: (x: number, y: number) => Phaser.GameObjects.GameObject,
    maxSize = 50
  ) {
    this.factory = factory;
    this.group = scene.physics.add.group({ maxSize });
  }

  get(x: number, y: number): Phaser.GameObjects.GameObject | null {
    const obj = this.group.get(x, y);
    if (obj && obj.active) {
      return obj;
    }
    const fresh = this.factory(x, y);
    this.group.add(fresh);
    return fresh;
  }

  release(obj: Phaser.GameObjects.GameObject): void {
    if (obj && obj.active) {
      this.group.killAndHide(obj);
    }
  }

  getChildren<T extends Phaser.GameObjects.GameObject>(): T[] {
    return this.group.getChildren() as T[];
  }

  getFirstDead<T extends Phaser.GameObjects.GameObject>(): T | undefined {
    return this.group.getFirstDead(false) as T | undefined;
  }
}
