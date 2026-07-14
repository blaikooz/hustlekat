import Phaser from 'phaser';
import { SMALL_DECOR_KEYS, ORNATE_BOOK_TILES } from '../data/constants';
import {
  DECOR_REGULAR_HEIGHT,
  DECOR_BIG_HEIGHT_MULTIPLIER,
  DECOR_BIG_PROBABILITY,
  DECOR_DRIFT_MIN,
  DECOR_DRIFT_MAX,
  DECOR_INTERIOR_PROBABILITY,
  DECOR_BOOK_PROBABILITY,
} from '../config/tuning';
import { EventBus } from '../core/EventBus';

export class DecorManager {
  private scene: Phaser.Scene;
  private decor: Phaser.GameObjects.Group;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.decor = scene.add.group();
  }

  create(x: number, y: number, _shelfTileScale: number) {
    const decorTypes = [...SMALL_DECOR_KEYS, 'modern-safe'];
    const bigDecorTypes = [
      'decor-globe', 'decor-vase', 'decor-box', 'decor-plant-big',
      'decor-bust', 'decor-chest', 'decor-painting', 'decor-cat-painting',
      'decor-cat-painting-2', 'decor-skull', 'decor-tv'
    ];

    const useBig = Math.random() < DECOR_BIG_PROBABILITY;
    const key = Phaser.Utils.Array.GetRandom(useBig ? bigDecorTypes : decorTypes);
    const item = this.scene.add.sprite(x, y, key);
    const regularHeight = DECOR_REGULAR_HEIGHT;
    const targetHeight = useBig ? regularHeight * DECOR_BIG_HEIGHT_MULTIPLIER : regularHeight;
    item.setScale(targetHeight / item.height);
    item.setOrigin(0.5, 1);
    this.scene.physics.add.existing(item, true);
    // @ts-ignore
    item.body.setSize(item.displayWidth, item.displayHeight, false);
    item.setData('fallen', false);
    item.setData('points', (useBig ? 70 : 40) + Phaser.Math.Between(DECOR_DRIFT_MIN, DECOR_DRIFT_MAX));
    item.setData('drift', Phaser.Math.Between(DECOR_DRIFT_MIN, DECOR_DRIFT_MAX));
    this.decor.add(item);
    return item;
  }

  decorateBaseShelf(cells: { x: number; width: number; key: string }[], y: number, shelfTileScale: number, ornateEmpty2Key: string) {
    const scale = shelfTileScale;
    const tileH = this.scene.textures.get(ornateEmpty2Key).getSourceImage().height * scale;

    cells.forEach((cell) => {
      const cx = cell.x + cell.width / 2;
      if (cell.key === ornateEmpty2Key && Math.random() < DECOR_INTERIOR_PROBABILITY) {
        const key = Phaser.Utils.Array.GetRandom(SMALL_DECOR_KEYS) as string;
        const obj = this.scene.add.sprite(cx, y + tileH * 0.9, key).setOrigin(0.5, 1);
        obj.setScale((tileH * 0.55) / obj.height);
      }
      if (Math.random() < DECOR_BOOK_PROBABILITY) {
        const key = Phaser.Utils.Array.GetRandom(ORNATE_BOOK_TILES);
        this.scene.add.sprite(cx, y, key as string).setOrigin(0.5, 1).setScale(scale);
      }
    });
  }

  knock(item: Phaser.GameObjects.Sprite) {
    if (item.getData('fallen')) return;
    item.setData('fallen', true);
    // @ts-ignore
    if (item.body) item.body.enable = false;
    EventBus.emit('score:bonus', { amount: item.getData('points') as number });
    EventBus.emit('particle:spawn', { x: item.x, y: item.y - item.displayHeight / 2 });

    this.scene.tweens.add({
      targets: item,
      x: item.x + (item.getData('drift') as number),
      y: item.y + 60,
      alpha: 0,
      duration: 400,
      onComplete: () => item.destroy()
    });
  }

  getGroup(): Phaser.GameObjects.Group {
    return this.decor;
  }

  getChildren() {
    return this.decor.getChildren();
  }
}
