import Phaser from 'phaser';
import { MOVING_SHELF_VELOCITY, MOVING_SHELF_BODY_HEIGHT } from '../config/tuning';

export class MovingShelf {
  private scene: Phaser.Scene;
  private shelves: Phaser.Physics.Arcade.Group;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.shelves = scene.physics.add.group();
  }

  create(x: number, y: number, width: number, themeName: string, getShelfTheme: (name: string) => { fill: string[] }, shelfTileScale: number) {
    const theme = getShelfTheme(themeName);
    const key = theme.fill[0];
    const scale = shelfTileScale;
    const nativeHeight = this.scene.textures.get(key).getSourceImage().height;
    const shelf = this.scene.add.sprite(x, y, key).setOrigin(0.5, 0);
    shelf.setDisplaySize(width, nativeHeight * scale);
    this.scene.physics.add.existing(shelf, false);
    // @ts-ignore
    shelf.body.setSize(width, MOVING_SHELF_BODY_HEIGHT, false);
    // @ts-ignore
    shelf.body.setAllowGravity(false);
    // @ts-ignore
    shelf.body.setBounce(0);
    // @ts-ignore
    shelf.body.setVelocityX(MOVING_SHELF_VELOCITY);
    // @ts-ignore
    shelf.body.setCollideWorldBounds(true);
    shelf.setData('moving', true);
    shelf.setData('kind', 'shelf');
    this.shelves.add(shelf);
    return shelf;
  }

  update() {
    this.shelves.getChildren().forEach((shelf: any) => {
      const body = shelf.body;
      if (body && body.velocity.x === 0) {
        // @ts-ignore
        body.setVelocityX(MOVING_SHELF_VELOCITY);
      }
      if (body && body.blocked.left) {
        // @ts-ignore
        body.setVelocityX(90);
      }
      if (body && body.blocked.right) {
        // @ts-ignore
        body.setVelocityX(MOVING_SHELF_VELOCITY);
      }
    });
  }

  getGroup(): Phaser.Physics.Arcade.Group {
    return this.shelves;
  }
}
