import Phaser from 'phaser';
import {
  TILE_W,
  TILE_H,
  FLOOR_TOP,
  SHELF_TILE_SCALE,
  SHELF_COLLISION_HEIGHT,
  SHELF_OVERLAP,
  CHUNK_STREAM_AHEAD,
  CHUNK_BUFFER,
  WORLD_WIDTH,
  WORLD_HEIGHT
} from '../config/constants';
import { SMALL_DECOR_KEYS, ORNATE_BOOK_TILES } from '../data/constants';
import { OPENING_PREFAB, SHELF_PREFABS } from '../data/chunks';

export class WorldBuilder {
  private scene: Phaser.Scene;
  public floor: Phaser.Physics.Arcade.StaticGroup;
  public shelves: Phaser.Physics.Arcade.StaticGroup;
  public movingShelves: Phaser.Physics.Arcade.Group;
  public decor: Phaser.GameObjects.Group;
  public climbWalls: Phaser.Physics.Arcade.StaticGroup;
  public obstacles: Phaser.Physics.Arcade.StaticGroup;
  public hazards: Phaser.Physics.Arcade.Group;
  private nextChunkX = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.floor = scene.physics.add.staticGroup();
    this.shelves = scene.physics.add.staticGroup();
    this.movingShelves = scene.physics.add.group();
    this.decor = scene.add.group();
    this.climbWalls = scene.physics.add.staticGroup();
    this.obstacles = scene.physics.add.staticGroup();
    this.hazards = scene.physics.add.group();
  }

  createWorld(): number {
    const openingWidth = this.stampPrefab(0, OPENING_PREFAB);
    this.nextChunkX = openingWidth;
    for (let i = 0; i < 3; i += 1) {
      this.spawnChunk();
    }
    return this.nextChunkX;
  }

  rowYFor(rowFromBottom: number): number {
    return FLOOR_TOP - rowFromBottom * TILE_H;
  }

  stampPrefab(startX: number, prefab: string[][]): number {
    const rows = prefab.length;
    let maxCols = 0;
    for (let r = 0; r < rows; r++) {
      maxCols = Math.max(maxCols, prefab[r].length);
    }

    const charAt = (r: number, c: number) => prefab[r]?.[c] || ' ';

    for (let r = 0; r < rows; r++) {
      const line = prefab[r];
      const rowFromBottom = rows - 1 - r;
      const rowY = this.rowYFor(rowFromBottom);
      const theme = rowFromBottom >= 3 ? 'bookshelf' : this.themeForShelfIndex(rowFromBottom, rows);
      const solid = rowFromBottom === 0;
      const restY = rowY + TILE_H;

      let c = 0;
      while (c < line.length) {
        const ch = line[c];
        const cellX = startX + c * TILE_W + TILE_W / 2;

        if (ch === '=') {
          let c2 = c;
          while (c2 < line.length && line[c2] === '=') c2 += 1;
          const width = (c2 - c) * TILE_W;
          const centerX = startX + c * TILE_W + width / 2;
          if (theme === 'bookshelf') {
            this.createBookshelfShelf(centerX, rowY, width, solid);
          } else {
            this.createThemedShelf(centerX, rowY, width, theme, solid);
          }
          c = c2;
          continue;
        }

        if (ch === 'M') {
          let c2 = c;
          while (c2 < line.length && line[c2] === 'M') c2 += 1;
          const width = (c2 - c) * TILE_W;
          const centerX = startX + c * TILE_W + width / 2;
          this.createMovingShelf(centerX, rowY, width, theme);
          c = c2;
          continue;
        }

        if (ch === 'B') {
          this.createBookObstacle(cellX, restY);
        } else if (ch === '*' || ch === '@') {
          this.createDecor(cellX, restY);
        } else if (ch === '/') {
          this.createRamp(cellX, rowY, 'right');
        } else if (ch === '\\') {
          this.createRamp(cellX, rowY, 'left');
        }
        c += 1;
      }
    }

    for (let c = 0; c < maxCols; c++) {
      let r = 0;
      while (r < rows) {
        if (charAt(r, c) !== '|') { r += 1; continue; }
        let r2 = r;
        while (r2 + 1 < rows && charAt(r2 + 1, c) === '|') r2 += 1;
        const topY = this.rowYFor(rows - 1 - r);
        let bottomY = FLOOR_TOP;
        for (let rB = r2 + 1; rB < rows; rB++) {
          if (charAt(rB, c) === '=') {
            bottomY = this.rowYFor(rows - 1 - rB);
            break;
          }
        }
        const cellX = startX + c * TILE_W + TILE_W / 2;
        this.createBracketPost(cellX, topY, bottomY);
        r = r2 + 1;
      }
    }

    return maxCols * TILE_W;
  }

  themeForShelfIndex(i: number, shelfCount: number): string {
    const ratio = shelfCount <= 1 ? 1 : i / (shelfCount - 1);
    if (ratio < 0.4) return 'modern';
    if (ratio < 0.75) return 'ornate';
    return 'gothic';
  }

  getShelfTheme(name: string) {
    const THEMES: Record<string, { pattern?: { first: string; middle: string; last: string; lastFlipX: boolean }; fill: string[]; capLeft?: string; capRight?: string }> = {
      modern: {
        pattern: { first: 'ornate-empty-1', middle: 'ornate-empty-2', last: 'ornate-empty-1', lastFlipX: true },
        fill: ['ornate-empty-1', 'ornate-empty-2'],
        capLeft: undefined,
        capRight: undefined
      },
      ornate: {
        fill: ['ornate-empty-1', 'ornate-empty-2', 'ornate-books-1', 'ornate-books-2', 'ornate-books-3', 'ornate-stack'],
        capLeft: 'ornate-bracket-left',
        capRight: 'ornate-bracket-right'
      },
      gothic: {
        fill: ['gothic-books-1', 'gothic-books-2', 'gothic-books-3', 'gothic-books-4'],
        capLeft: 'gothic-gargoyle-left',
        capRight: 'gothic-gargoyle-right'
      }
    };
    return THEMES[name] || THEMES.modern;
  }

  createThemedShelf(x: number, y: number, width: number, themeName: string, solid = false) {
    const theme = this.getShelfTheme(themeName);
    const scale = SHELF_TILE_SCALE;
    const left = x - width / 2;
    const right = x + width / 2;
    const cells: { x: number; width: number; key: string }[] = [];
    let cursor = left;

    if (theme.pattern) {
      const p = theme.pattern;
      const firstTile = this.scene.add.sprite(cursor, y, p.first).setOrigin(0, 0).setScale(scale);
      cells.push({ x: cursor, width: firstTile.displayWidth, key: p.first });
      cursor += firstTile.displayWidth;
      const lastWidth = this.scene.textures.get(p.last).getSourceImage().width * scale;
      while (cursor < right - lastWidth - 1) {
        const midTile = this.scene.add.sprite(cursor, y, p.middle).setOrigin(0, 0).setScale(scale);
        cells.push({ x: cursor, width: midTile.displayWidth, key: p.middle });
        cursor += midTile.displayWidth;
      }
      const lastTile = this.scene.add.sprite(cursor, y, p.last).setOrigin(0, 0).setScale(scale);
      lastTile.setFlipX(!!p.lastFlipX);
      cells.push({ x: cursor, width: lastTile.displayWidth, key: p.last });
      cursor += lastTile.displayWidth;
    } else {
      while (cursor < right - 1) {
        const key = Phaser.Utils.Array.GetRandom(theme.fill);
        const tile = this.scene.add.sprite(cursor, y, key).setOrigin(0, 0);
        tile.setScale(scale);
        cells.push({ x: cursor, width: tile.displayWidth, key });
        cursor += tile.displayWidth;
      }
    }

    const capLeft = theme.capLeft;
    const capRight = theme.capRight;
    if (capLeft) {
      this.scene.add.sprite(left, y, capLeft).setOrigin(1, 0).setScale(scale);
    }
    if (capRight) {
      this.scene.add.sprite(right, y, capRight).setOrigin(0, 0).setScale(scale);
    }

    if (theme.pattern) {
      this.decorateBaseShelf(cells, y);
    }

    return this.addShelfCollider(left, y, width, solid);
  }

  createBookshelfShelf(x: number, y: number, width: number, solid = false) {
    const scale = SHELF_TILE_SCALE;
    const left = x - width / 2;
    const right = x + width / 2;
    const tileH = this.scene.textures.get('modern-cubby-left').getSourceImage().height * scale;
    const stackRows = 3;

    for (let r = 0; r < stackRows; r++) {
      const ry = y + r * tileH;
      const flipY = r % 2 === 1;
      let cursor = left;
      let i = 0;
      while (cursor < right - 1) {
        const key = i % 2 === 0 ? 'modern-cubby-left' : 'modern-cubby-right';
        const tile = this.scene.add.sprite(cursor, ry, key).setOrigin(0, 0).setScale(scale);
        tile.setFlipY(flipY);
        cursor += tile.displayWidth;
        i += 1;
      }
    }

    return this.addShelfCollider(left, y, width, solid);
  }

  createRamp(cx: number, topY: number, dir: string) {
    const scale = SHELF_TILE_SCALE;
    const rampKey = dir === 'right' ? 'modern-brace-tr' : 'modern-brace-tl';
    const ramp = this.scene.add.sprite(cx, topY, rampKey).setOrigin(0.5, 0).setScale(scale);
    const tileH = this.scene.textures.get(rampKey).getSourceImage().height * scale;
    this.scene.add.sprite(cx, topY + tileH, 'modern-brace-bl').setOrigin(0.5, 0).setScale(scale);
    return ramp;
  }

  createBracketPost(x: number, topY: number, bottomY: number) {
    const scale = SHELF_TILE_SCALE;
    const height = Math.max(24, bottomY - topY);
    const thinW = this.scene.textures.get('ornate-bracket-thin').getSourceImage().width * scale;

    const column = this.scene.add.sprite(x, topY, 'ornate-bracket-thin').setOrigin(0.5, 0);
    column.setDisplaySize(thinW, height);
    this.scene.add.sprite(x, topY, 'ornate-bracket-left').setOrigin(1, 0).setScale(scale);
    this.scene.add.sprite(x, topY, 'ornate-bracket-right').setOrigin(0, 0).setScale(scale);

    const collider = this.scene.add.rectangle(x, topY, 16, height, 0x000000, 0).setOrigin(0.5, 0);
    this.scene.physics.add.existing(collider, true);
    // @ts-ignore
    collider.body.setSize(16, height, false);
    this.climbWalls.add(collider);
    return collider;
  }

  decorateBaseShelf(cells: { x: number; width: number; key: string }[], y: number) {
    const scale = SHELF_TILE_SCALE;
    const tileH = this.scene.textures.get('ornate-empty-2').getSourceImage().height * scale;

    cells.forEach((cell) => {
      const cx = cell.x + cell.width / 2;
      if (cell.key === 'ornate-empty-2' && Math.random() < 0.4) {
        const key = Phaser.Utils.Array.GetRandom(SMALL_DECOR_KEYS);
        const obj = this.scene.add.sprite(cx, y + tileH * 0.9, key).setOrigin(0.5, 1);
        obj.setScale((tileH * 0.55) / obj.height);
      }
      if (Math.random() < 0.3) {
        const key = Phaser.Utils.Array.GetRandom(ORNATE_BOOK_TILES);
        this.scene.add.sprite(cx, y, key as string).setOrigin(0.5, 1).setScale(scale);
      }
    });
  }

  createMovingShelf(x: number, y: number, width: number, themeName: string) {
    const theme = this.getShelfTheme(themeName);
    const key = theme.fill[0];
    const scale = SHELF_TILE_SCALE;
    const nativeHeight = this.scene.textures.get(key).getSourceImage().height;
    const shelf = this.scene.add.sprite(x, y, key).setOrigin(0.5, 0);
    shelf.setDisplaySize(width, nativeHeight * scale);
    this.scene.physics.add.existing(shelf, false);
    // @ts-ignore
    shelf.body.setSize(width, 20, false);
    // @ts-ignore
    shelf.body.setAllowGravity(false);
    // @ts-ignore
    shelf.body.setBounce(0);
    // @ts-ignore
    shelf.body.setVelocityX(-90);
    // @ts-ignore
    shelf.body.setCollideWorldBounds(true);
    shelf.setData('moving', true);
    shelf.setData('kind', 'shelf');
    this.movingShelves.add(shelf);
    return shelf;
  }

  createDecor(x: number, y: number) {
    const decorTypes = [...SMALL_DECOR_KEYS, 'modern-safe'];
    const bigDecorTypes = [
      'decor-globe', 'decor-vase', 'decor-box', 'decor-plant-big',
      'decor-bust', 'decor-chest', 'decor-painting', 'decor-cat-painting',
      'decor-cat-painting-2', 'decor-skull', 'decor-tv'
    ];

    const useBig = Math.random() < 0.2;
    const key = Phaser.Utils.Array.GetRandom(useBig ? bigDecorTypes : decorTypes);
    const item = this.scene.add.sprite(x, y, key);
    const regularHeight = 52;
    const targetHeight = useBig ? regularHeight * 2 : regularHeight;
    item.setScale(targetHeight / item.height);
    item.setOrigin(0.5, 1);
    this.scene.physics.add.existing(item, true);
    // @ts-ignore
    item.body.setSize(item.displayWidth, item.displayHeight, false);
    item.setData('fallen', false);
    item.setData('points', (useBig ? 70 : 40) + Phaser.Math.Between(10, 30));
    item.setData('drift', Phaser.Math.Between(-40, 40));
    this.decor.add(item);
    return item;
  }

  createBookObstacle(x: number, y: number) {
    const bookTypes = [
      'book1', 'book2', 'book-closed-1', 'book-closed-2',
      'book-open-1', 'book-open-2', 'book-shelf-2', 'book-stack-3',
      'library-books-1', 'library-books-2', 'library-books-3', 'library-books-4',
      'library-books-5', 'library-openbook', 'library-stack-1', 'library-stack-2'
    ];
    const key = Phaser.Utils.Array.GetRandom(bookTypes);
    const targetHeight = 42;
    const item = this.scene.add.sprite(x, y, key);
    item.setScale(targetHeight / item.height);
    item.setOrigin(0.5, 1);
    this.scene.physics.add.existing(item, true);
    // @ts-ignore
    item.body.setSize(item.displayWidth, item.displayHeight, false);
    this.obstacles.add(item);
    return item;
  }

  addShelfCollider(left: number, y: number, width: number, solid: boolean) {
    const collisionHeight = SHELF_COLLISION_HEIGHT;
    const overlap = SHELF_OVERLAP;
    const collider = this.scene.add.rectangle(left - overlap / 2, y, width + overlap, collisionHeight, 0x000000, 0).setOrigin(0, 0);
    this.scene.physics.add.existing(collider, true);
    // @ts-ignore
    collider.body.setSize(width + overlap, collisionHeight, false);
    if (solid) {
      this.floor.add(collider);
      collider.setData('kind', 'floor');
    } else {
      this.shelves.add(collider);
      collider.setData('kind', 'shelf');
    }
    return collider;
  }

  updateWorld(playerX: number) {
    while (playerX > this.nextChunkX - CHUNK_STREAM_AHEAD) {
      this.spawnChunk();
    }

    const newWidth = Math.max(WORLD_WIDTH, this.nextChunkX + CHUNK_BUFFER);
    if (this.scene.physics.world.bounds.width !== newWidth) {
      this.scene.physics.world.setBounds(0, 0, newWidth, WORLD_HEIGHT);
      this.scene.cameras.main.setBounds(0, 0, newWidth, WORLD_HEIGHT);
    }
  }

  private spawnChunk() {
    const prefab = Phaser.Utils.Array.GetRandom(SHELF_PREFABS) as unknown as string[][];
    this.nextChunkX += this.stampPrefab(this.nextChunkX, prefab);
  }
}
