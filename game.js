// Small tabletop decor shared by the knockable bonus objects (createDecor) and
// the non-interactable objects tucked inside base-shelf cubbies (decorateBaseShelf).
const SMALL_DECOR_KEYS = [
  'decor-bottle', 'decor-mug', 'decor-lamp', 'decor-plant', 'decor-plant-2',
  'decor-trophy', 'decor-fishbowl', 'decor-camera', 'decor-cactus',
  'decor-candle', 'decor-clock', 'decor-boat', 'decor-robot', 'decor-teddy'
];

// Ornate shelf-segment tiles that already have books baked in; dropped on top
// of a base shelf's ledge so books appear to sit on the shelf.
const ORNATE_BOOK_TILES = ['ornate-books-1', 'ornate-books-2', 'ornate-books-3', 'ornate-stack'];

class ShelfLifeScene extends Phaser.Scene {
  constructor() {
    super({ key: 'ShelfLifeScene' });
  }

  // Static flag so DOM wiring survives scene.restart() (the scene instance
  // is recreated, but the persistent DOM buttons are not).
  static _domWired = false;

  preload() {
    // Cat animations: one sprite sheet per state, all frames a uniform
    // 80x64 grid cell (Phaser slices these natively via load.spritesheet),
    // so origin/physics math is a fixed constant instead of needing to be
    // recomputed per animation like the old mixed-source frames did.
    this.load.spritesheet('kat-idle-sheet', 'sprites/kat_sprites/IDLE.png', { frameWidth: 80, frameHeight: 64 });
    this.load.spritesheet('kat-walk-sheet', 'sprites/kat_sprites/WALK.png', { frameWidth: 80, frameHeight: 64 });
    this.load.spritesheet('kat-run-sheet', 'sprites/kat_sprites/RUN.png', { frameWidth: 80, frameHeight: 64 });
    this.load.spritesheet('kat-jump-sheet', 'sprites/kat_sprites/JUMP.png', { frameWidth: 80, frameHeight: 64 });
    this.load.spritesheet('kat-runjump-sheet', 'sprites/kat_sprites/RUNNING JUMP.png', { frameWidth: 80, frameHeight: 64 });
    this.load.spritesheet('kat-attack-sheet', 'sprites/kat_sprites/ATTACK 1.png', { frameWidth: 80, frameHeight: 64 });

    // Decor sprites knockable off shelves
    this.load.image('book1', 'sprites/books/book1.png');
    this.load.image('book2', 'sprites/books/book2.png');
    this.load.image('book-closed-1', 'sprites/books/closed book 1.png');
    this.load.image('book-closed-2', 'sprites/books/closed book 2.png');
    this.load.image('book-open-1', 'sprites/books/open book 1.png');
    this.load.image('book-open-2', 'sprites/books/open book 2.png');
    this.load.image('book-shelf-2', 'sprites/books/shelf of 2.png');
    this.load.image('book-stack-3', 'sprites/books/stack of 3 2.png');
    this.load.image('decor-bottle', 'sprites/objects/bottle.png');
    this.load.image('decor-mug', 'sprites/objects/mug.png');
    this.load.image('decor-lamp', 'sprites/objects/lamp.png');
    this.load.image('decor-plant', 'sprites/objects/plant.png');
    this.load.image('decor-plant-2', 'sprites/objects/plant 2.png');
    this.load.image('decor-trophy', 'sprites/objects/trophy.png');
    this.load.image('decor-fishbowl', 'sprites/objects/fishbowl.png');
    this.load.image('decor-camera', 'sprites/objects/camera.png');
    this.load.image('decor-cactus', 'sprites/objects/cactus.png');
    this.load.image('decor-candle', 'sprites/objects/candle.png');
    this.load.image('decor-clock', 'sprites/objects/clock.png');
    this.load.image('decor-boat', 'sprites/objects/boat.png');
    this.load.image('decor-robot', 'sprites/objects/robot.png');
    this.load.image('decor-teddy', 'sprites/objects/teddy.png');

    this.load.image('decor-globe', 'sprites/objects/large objects/globe.png');
    this.load.image('decor-vase', 'sprites/objects/large objects/vase.png');
    this.load.image('decor-box', 'sprites/objects/large objects/box.png');
    this.load.image('decor-plant-big', 'sprites/objects/large objects/plant 3.png');
    this.load.image('decor-bust', 'sprites/objects/large objects/bust.png');
    this.load.image('decor-chest', 'sprites/objects/large objects/chest.png');
    this.load.image('decor-painting', 'sprites/objects/large objects/painting.png');
    this.load.image('decor-cat-painting', 'sprites/objects/large objects/painting 2.png');
    this.load.image('decor-cat-painting-2', 'sprites/objects/large objects/painting 3.png');
    this.load.image('decor-skull', 'sprites/objects/large objects/skull.png');
    this.load.image('decor-tv', 'sprites/objects/large objects/tv.png');

    // Shelf-post: still used for the vertical connectors between shelves
    // (a separate structural system from the shelf tileset below).
    this.load.image('shelf-post', 'sprites/shelves/small_shelf_post.png');

    // Modular shelf tileset: 3 themed sets of self-contained shelf-segment
    // tiles (each with its own ledge baked in) plus decorative end-caps,
    // used to assemble platforms of any width -- simple "modern" tiles for
    // low shelves, escalating to "gothic" for the highest ones.
    const shelfTiles = {
      'modern-cubby-left': 'modern-cubby-left.png',
      'modern-cubby-right': 'modern-cubby-right.png',
      'modern-bench': 'modern-bench.png',
      'modern-bust': 'modern-bust.png',
      'modern-globe': 'modern-globe.png',
      'modern-safe': 'modern-safe.png',
      'modern-brace-tl': 'modern-brace-tl.png',
      'modern-brace-tr': 'modern-brace-tr.png',
      'modern-brace-bl': 'modern-brace-bl.png',
      'ornate-empty-1': 'ornate-empty-1.png',
      'ornate-empty-2': 'ornate-empty-2.png',
      'ornate-books-1': 'ornate-books-1.png',
      'ornate-books-2': 'ornate-books-2.png',
      'ornate-books-3': 'ornate-books-3.png',
      'ornate-stack': 'ornate-stack.png',
      'ornate-bracket-left': 'ornate-bracket-left.png',
      'ornate-bracket-right': 'ornate-bracket-right.png',
      'ornate-bracket-thin': 'ornate-bracket-thin.png',
      'gothic-books-1': 'gothic-books-1.png',
      'gothic-books-2': 'gothic-books-2.png',
      'gothic-books-3': 'gothic-books-3.png',
      'gothic-books-4': 'gothic-books-4.png',
      'gothic-gargoyle-left': 'gothic-gargoyle-left.png',
      'gothic-gargoyle-right': 'gothic-gargoyle-right.png',
      'gothic-crown-left': 'gothic-crown-left.png',
      'gothic-crown-mid': 'gothic-crown-mid.png',
      'gothic-crown-right': 'gothic-crown-right.png'
    };
    Object.entries(shelfTiles).forEach(([key, file]) => {
      this.load.image(key, `sprites/shelves/new shelf/tiles/${file}`);
    });

    // Library tiles (tightly trimmed, unlike the shelf tileset above which
    // keeps fixed cell bounds for alignment): bonus book-obstacle variety.
    const libraryTiles = {
      'library-books-1': 'library-books-1-trim.png',
      'library-books-2': 'library-books-2-trim.png',
      'library-books-3': 'library-books-3-trim.png',
      'library-books-4': 'library-books-4-trim.png',
      'library-books-5': 'library-books-5-trim.png',
      'library-openbook': 'library-openbook-trim.png',
      'library-stack-1': 'library-stack-1-trim.png',
      'library-stack-2': 'library-stack-2-trim.png'
    };
    Object.entries(libraryTiles).forEach(([key, file]) => {
      this.load.image(key, `sprites/shelves/new shelf/tiles/${file}`);
    });

    // Backgrounds
    this.load.image('bg-house-day', 'sprites/backgrounds/background house day.jpg');
    this.load.image('bg-floor', 'sprites/backgrounds/backgrounds hardwood floor.jpg');
  }

  create() {
    this.gameOver = false;
    this.paused = false;
    this.distance = 0;
    this.bonusScore = 0;
    this.bestScore = Number(localStorage.getItem('shelf-life-best') || 0);
    // The top of the hardwood floor art is the definite bottom of play:
    // both the visual floor and its collider are pinned to this line.
    this.floorTop = 720;

    this.physics.world.setBounds(0, 0, 40000, 1000);
    this.physics.world.gravity.y = 1850;

    // Default touch state so updatePlayer never crashes if
    // createTouchButtons() is skipped (e.g. DOM wiring guard).
    this.touchState = { left: false, right: false, jump: false, down: false, dash: false };

    this.createBackdrop();
    this.createWorld();
    this.createPlayer();
    this.createHazardSpawner();
    this.createControls();
    this.createHud();
    this.createTouchButtons();

    this.cameras.main.setBounds(0, 0, 40000, 1000);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    // Positive Y follow-offset pushes the cat lower in the frame so there's
    // more headroom above -- you can see the higher shelves you're aiming to
    // jump up onto instead of them being cropped off the top.
    this.cameras.main.setFollowOffset(0, 150);
    this.cameras.main.setDeadzone(120, 80);
    this.cameras.main.setZoom(1.32);

    this.time.delayedCall(650, () => {
      this.showBanner('RUN!');
    });
  }

  createBackdrop() {
    // Use the camera background color for the sky instead of a giant
    // rectangle, because a 40 000 px-wide canvas texture exceeds the
    // WebGL texture size limit on most hardware.
    this.cameras.main.setBackgroundColor(0xbfe3f5);

    // Room background: scale the art up to fill the sky band above the
    // floor, then use tileScale (not object scale) so it repeats correctly
    // across the whole level width.
    const room = this.textures.get('bg-house-day').getSourceImage();
    // Zoom the wallpaper out (< 1) so the house reads smaller / further back,
    // and LOCK its bottom edge to floorTop via a bottom-left origin. Vertical
    // scroll factor is 1 so the bottom stays pinned to the floor during jumps;
    // horizontal stays parallaxed at 0.5 for depth. Band height is exactly one
    // scaled image so the room never tiles vertically (only sideways).
    const roomZoom = 0.65;
    const roomScale = (this.floorTop / room.height) * roomZoom;
    const roomBandHeight = room.height * roomScale;
    this.roomTile = this.add.tileSprite(0, this.floorTop, 4000, roomBandHeight, 'bg-house-day').setOrigin(0, 1);
    this.roomTile.setTileScale(roomScale, roomScale);
    this.roomTile.setScrollFactor(0.5, 1);

    // Hardwood floor: tiles both directions to fill the ground band. Its
    // top edge is the hard boundary gameplay can't fall below.
    this.floorTile = this.add.tileSprite(0, this.floorTop, 4000, 1000 - this.floorTop, 'bg-floor').setOrigin(0, 0);
  }

  createWorld() {
    // Floor is its own always-solid group (never one-way, never
    // drop-through-able) so it reads as the definite bottom of the level.
    this.floor = this.physics.add.staticGroup();
    // Elevated shelves are one-way platforms: jumpable from below, and the
    // player can drop through them with the down arrow.
    this.shelves = this.physics.add.staticGroup();
    this.movingShelves = this.physics.add.group();
    this.decor = this.add.group();
    this.climbWalls = this.physics.add.staticGroup();
    // Books: solid, always-collide obstacles to jump over (not knockable).
    this.obstacles = this.physics.add.staticGroup();
    this.hazards = this.physics.add.group();

    // Shared scale for every tile in the new shelf tileset (~36px native).
    this.shelfTileScale = 1.7;

    // There is no continuous floor anymore: the bookshelf ground row IS the
    // land (a solid tile run per prefab), and the gaps between shelves are
    // pits. The `floor` group above now holds those solid ground colliders.

    // Fixed tile grid (see chunks.js). TILE_W = column width, TILE_H = row
    // height; the jump physics (-760 / gravity 1850) clears ~2 rows up and ~5
    // columns across, which is the authoring budget for prefab gaps/steps.
    this.TILE_W = 64;
    this.TILE_H = 72;

    // Assemble the world by stamping tile-grid prefab chunks left-to-right
    // instead of placing shelves at random pixel positions. The opening
    // prefab is a calm flat stretch; everything after it is picked at random.
    this.nextChunkX = 0;
    this.nextChunkX += this.stampPrefab(this.nextChunkX, OPENING_PREFAB);
    for (let i = 0; i < 3; i += 1) {
      this.spawnChunk();
    }
  }

  // World Y of the top walking surface for a grid row, counted from the bottom
  // of a prefab: row 0 is the ground (floorTop), each row up is one TILE_H higher.
  rowYFor(rowFromBottom) {
    return this.floorTop - rowFromBottom * this.TILE_H;
  }

  // Stamp one ASCII prefab into the world at pixel offset startX. Rows are read
  // top-to-bottom; the last row is the ground. Returns the prefab's pixel width
  // so the caller can advance the stamp cursor. Reuses the existing create*
  // helpers -- this is purely a grid-to-world translator (like Kaboom.js
  // addLevel + generateMappings, but driving Phaser bodies).
  stampPrefab(startX, prefab) {
    const rows = prefab.length;
    let maxCols = 0;
    for (let rIdx = 0; rIdx < rows; rIdx += 1) {
      maxCols = Math.max(maxCols, prefab[rIdx].length);
    }
    const charAt = (rIdx, c) => prefab[rIdx][c] || ' ';

    for (let rIdx = 0; rIdx < rows; rIdx += 1) {
      const line = prefab[rIdx];
      const rowFromBottom = rows - 1 - rIdx;
      const rowY = this.rowYFor(rowFromBottom);
      // Shelves 3+ tiles above the floor render as the tall stacked-cubby
      // bookshelf; lower shelves keep the modern/ornate look.
      const theme = rowFromBottom >= 3 ? 'bookshelf' : this.themeForShelfIndex(rowFromBottom, rows);
      // Ground row is solid (can't be dropped through); every higher shelf is
      // a one-way platform.
      const solid = rowFromBottom === 0;
      // Items sit on top of the ledge one row below them.
      const restY = rowY + this.TILE_H;

      let c = 0;
      while (c < line.length) {
        const ch = line[c];
        const cellX = startX + c * this.TILE_W + this.TILE_W / 2;

        if (ch === '=') {
          // Collapse a horizontal run of ledge tiles into a single spanning
          // collider (physics doesn't care about tile seams within the run).
          let c2 = c;
          while (c2 < line.length && line[c2] === '=') c2 += 1;
          const width = (c2 - c) * this.TILE_W;
          const centerX = startX + c * this.TILE_W + width / 2;
          if (theme === 'bookshelf') {
            this.createBookshelfShelf(centerX, rowY, width, solid);
          } else {
            this.createThemedShelf(centerX, rowY, width, theme, solid);
          }
          c = c2;
          continue;
        }

        if (ch === 'M') {
          // Moving shelf: collapse consecutive M's into one dynamic platform.
          let c2 = c;
          while (c2 < line.length && line[c2] === 'M') c2 += 1;
          const width = (c2 - c) * this.TILE_W;
          const centerX = startX + c * this.TILE_W + width / 2;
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

    // Posts: each vertical run of '|' in a column becomes ONE bracket post that
    // starts just under the shelf above it and runs down to the nearest shelf
    // ledge below it (or the floor if none).
    for (let c = 0; c < maxCols; c += 1) {
      let rIdx = 0;
      while (rIdx < rows) {
        if (charAt(rIdx, c) !== '|') {
          rIdx += 1;
          continue;
        }
        let r2 = rIdx;
        while (r2 + 1 < rows && charAt(r2 + 1, c) === '|') r2 += 1;
        const topY = this.rowYFor(rows - 1 - rIdx);
        let bottomY = this.floorTop;
        for (let rB = r2 + 1; rB < rows; rB += 1) {
          if (charAt(rB, c) === '=') {
            bottomY = this.rowYFor(rows - 1 - rB);
            break;
          }
        }
        const cellX = startX + c * this.TILE_W + this.TILE_W / 2;
        this.createBracketPost(cellX, topY, bottomY);
        rIdx = r2 + 1;
      }
    }

    return maxCols * this.TILE_W;
  }

  // Stream the next chunk: pick a random prefab, stamp it at the cursor, and
  // advance the cursor by its width.
  spawnChunk() {
    const prefab = Phaser.Utils.Array.GetRandom(SHELF_PREFABS);
    this.nextChunkX += this.stampPrefab(this.nextChunkX, prefab);
  }

  // Lowest shelf(s) in a chunk are the plain "modern" tier, escalating to
  // "ornate" then "gothic" for the higher ones -- fancier the higher you
  // climb, matching the tallest shelves in each cluster.
  themeForShelfIndex(i, shelfCount) {
    const ratio = shelfCount <= 1 ? 1 : i / (shelfCount - 1);
    if (ratio < 0.4) return 'modern';
    if (ratio < 0.75) return 'ornate';
    return 'gothic';
  }

  // Three themed tiers, each a set of self-contained shelf-segment tiles
  // (own ledge baked in) plus optional decorative end-caps. Escalates from
  // plain (modern) to ornate to gothic as shelves in a chunk get higher.
  getShelfTheme(name) {
    const THEMES = {
      modern: {
        // Base/ground shelf: a deterministic bookended run instead of random
        // cubby tiles -- ornate-empty-1, ornate-empty-2 repeated to fill, then
        // a horizontally-flipped ornate-empty-1 that mirrors the left end.
        pattern: { first: 'ornate-empty-1', middle: 'ornate-empty-2', last: 'ornate-empty-1', lastFlipX: true },
        fill: ['ornate-empty-1', 'ornate-empty-2'],
        capLeft: null,
        capRight: null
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

  // x/y/width describe the shelf's top walking surface: (x, y) is the
  // center of that top edge, width is how wide the walkable surface is.
  createShelf(x, y, width, moving = false, theme = 'modern') {
    if (moving) {
      return this.createMovingShelf(x, y, width, theme);
    }
    return this.createThemedShelf(x, y, width, theme);
  }

  // Lays a run of same-height, self-contained shelf-segment tiles side by
  // side to fill the width (each already has its own ledge/backing baked
  // in, unlike a plain repeating texture), then a single invisible collider
  // spans the declared width so physics doesn't care about tile seams.
  createThemedShelf(x, y, width, themeName, solid = false) {
    const theme = this.getShelfTheme(themeName);
    const scale = this.shelfTileScale;
    const left = x - width / 2;
    const right = x + width / 2;

    // Record each laid tile so the base shelf can be decorated afterward
    // (objects inside cubbies, book tiles on top).
    const cells = [];
    let cursor = left;
    if (theme.pattern) {
      // Bookended run: a start tile, a middle tile repeated to fill, and a
      // horizontally-flipped copy of the start tile mirrored on the right end.
      const p = theme.pattern;
      const firstTile = this.add.sprite(cursor, y, p.first).setOrigin(0, 0).setScale(scale);
      cells.push({ x: cursor, width: firstTile.displayWidth, key: p.first });
      cursor += firstTile.displayWidth;
      const lastWidth = this.textures.get(p.last).getSourceImage().width * scale;
      while (cursor < right - lastWidth - 1) {
        const midTile = this.add.sprite(cursor, y, p.middle).setOrigin(0, 0).setScale(scale);
        cells.push({ x: cursor, width: midTile.displayWidth, key: p.middle });
        cursor += midTile.displayWidth;
      }
      const lastTile = this.add.sprite(cursor, y, p.last).setOrigin(0, 0).setScale(scale);
      lastTile.setFlipX(!!p.lastFlipX);
      cells.push({ x: cursor, width: lastTile.displayWidth, key: p.last });
      cursor += lastTile.displayWidth;
    } else {
      while (cursor < right - 1) {
        const key = Phaser.Utils.Array.GetRandom(theme.fill);
        const tile = this.add.sprite(cursor, y, key).setOrigin(0, 0);
        tile.setScale(scale);
        cells.push({ x: cursor, width: tile.displayWidth, key });
        cursor += tile.displayWidth;
      }
    }

    // Decorative end-caps (bracket/gargoyle), purely cosmetic -- they hang
    // just outside the walkable width for a "finished furniture" look.
    if (theme.capLeft) {
      this.add.sprite(left, y, theme.capLeft).setOrigin(1, 0).setScale(scale);
    }
    if (theme.capRight) {
      this.add.sprite(right, y, theme.capRight).setOrigin(0, 0).setScale(scale);
    }

    // Base ("pattern") shelves get non-interactable clutter: small objects
    // tucked inside random cubbies, and ornate book tiles resting on the ledge.
    if (theme.pattern) {
      this.decorateBaseShelf(cells, y);
    }

    return this.addShelfCollider(left, y, width, solid);
  }

  // A single invisible spanning collider for a shelf's top surface. Ground rows
  // are solid land (never drop-through); elevated rows are one-way platforms
  // handled by canLandOnShelf. A 4px overlap on each side prevents sub-pixel
  // seam tunneling between adjacent prefab colliders at high speed.
  addShelfCollider(left, y, width, solid) {
    const collisionHeight = 20;
    const overlap = 4;
    const collider = this.add.rectangle(left - overlap / 2, y, width + overlap, collisionHeight, 0x000000, 0).setOrigin(0, 0);
    this.physics.add.existing(collider, true);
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

  // Tall "bookshelf" shelf for the upper tier (3+ tiles high). A cabinet of
  // modern cubby tiles: each row alternates cubby-left/cubby-right across the
  // width, and every other row is flipped vertically so the compartments
  // mirror -- stacked up to 3 tiles tall DOWN from the walking surface. The
  // single top-surface collider is added the same way as any other shelf.
  createBookshelfShelf(x, y, width, solid) {
    const scale = this.shelfTileScale;
    const left = x - width / 2;
    const right = x + width / 2;
    const tileH = this.textures.get('modern-cubby-left').getSourceImage().height * scale;
    const stackRows = 3;

    for (let r = 0; r < stackRows; r += 1) {
      const ry = y + r * tileH;
      const flipY = r % 2 === 1;
      let cursor = left;
      let i = 0;
      while (cursor < right - 1) {
        const key = i % 2 === 0 ? 'modern-cubby-left' : 'modern-cubby-right';
        const tile = this.add.sprite(cursor, ry, key).setOrigin(0, 0).setScale(scale);
        tile.setFlipY(flipY);
        cursor += tile.displayWidth;
        i += 1;
      }
    }

    return this.addShelfCollider(left, y, width, solid);
  }

  // Purely-visual brace ramp connecting a lower shelf up to a higher one, with
  // a brace-bl gusset directly beneath it as support. dir 'right' rises to the
  // right (brace-tr), 'left' rises to the left (brace-tl). No collision.
  createRamp(cx, topY, dir) {
    const scale = this.shelfTileScale;
    const rampKey = dir === 'right' ? 'modern-brace-tr' : 'modern-brace-tl';
    const ramp = this.add.sprite(cx, topY, rampKey).setOrigin(0.5, 0).setScale(scale);
    const tileH = this.textures.get(rampKey).getSourceImage().height * scale;
    this.add.sprite(cx, topY + tileH, 'modern-brace-bl').setOrigin(0.5, 0).setScale(scale);
    return ramp;
  }

  // Vertical support post: an ornate-bracket-thin column stretched from just
  // under a shelf (topY) down to the nearest shelf below (bottomY), capped by
  // ornate-bracket-left/right corbels where it meets the shelf. Replaces the
  // old shelf-post; keeps an invisible narrow climbable collider like before.
  createBracketPost(x, topY, bottomY) {
    const scale = this.shelfTileScale;
    const height = Math.max(24, bottomY - topY);
    const thinW = this.textures.get('ornate-bracket-thin').getSourceImage().width * scale;

    const column = this.add.sprite(x, topY, 'ornate-bracket-thin').setOrigin(0.5, 0);
    column.setDisplaySize(thinW, height);
    this.add.sprite(x, topY, 'ornate-bracket-left').setOrigin(1, 0).setScale(scale);
    this.add.sprite(x, topY, 'ornate-bracket-right').setOrigin(0, 0).setScale(scale);

    const collider = this.add.rectangle(x, topY, 16, height, 0x000000, 0).setOrigin(0.5, 0);
    this.physics.add.existing(collider, true);
    collider.body.setSize(16, height, false);
    this.climbWalls.add(collider);
    return collider;
  }

  // Non-interactable dressing for a base shelf. `cells` is the run of laid
  // tiles ({x, width, key}); `y` is the walking surface. Two independent,
  // purely-visual passes at random intervals -- no physics, nothing added to
  // the knockable `decor` group:
  //   - a small object shrunk to sit INSIDE an empty middle cubby (ornate-empty-2)
  //   - an ornate book tile resting ON TOP of the ledge
  decorateBaseShelf(cells, y) {
    const scale = this.shelfTileScale;
    const tileH = this.textures.get('ornate-empty-2').getSourceImage().height * scale;

    cells.forEach((cell) => {
      const cx = cell.x + cell.width / 2;

      if (cell.key === 'ornate-empty-2' && Math.random() < 0.4) {
        const key = Phaser.Utils.Array.GetRandom(SMALL_DECOR_KEYS);
        const obj = this.add.sprite(cx, y + tileH * 0.9, key).setOrigin(0.5, 1);
        // Shrink to fit within the cubby interior.
        obj.setScale((tileH * 0.55) / obj.height);
      }

      if (Math.random() < 0.3) {
        const key = Phaser.Utils.Array.GetRandom(ORNATE_BOOK_TILES);
        // Bottom-anchored on the ledge so the tile's books sit on the shelf.
        this.add.sprite(cx, y, key).setOrigin(0.5, 1).setScale(scale);
      }
    });
  }

  // Moving shelves stay a single stretched tile (not an assembled run) so
  // the visual doesn't need to be kept in sync with the physics body as it
  // slides back and forth.
  createMovingShelf(x, y, width, themeName) {
    const theme = this.getShelfTheme(themeName);
    const key = theme.fill[0];
    const scale = this.shelfTileScale;
    const nativeHeight = this.textures.get(key).getSourceImage().height;
    const shelf = this.add.sprite(x, y, key).setOrigin(0.5, 0);
    shelf.setDisplaySize(width, nativeHeight * scale);
    this.physics.add.existing(shelf, false);
    shelf.body.setSize(width, 20, false);
    shelf.body.setAllowGravity(false);
    shelf.body.setBounce(0);
    shelf.body.setVelocityX(-90);
    shelf.body.setCollideWorldBounds(true);
    shelf.setData('moving', true);
    shelf.setData('kind', 'shelf');
    this.movingShelves.add(shelf);
    return shelf;
  }

  // y is the shelf's top surface; decor is bottom-anchored so it always
  // rests exactly on the ledge regardless of which object gets picked.
  // Books are handled separately by createBookObstacle -- these are the
  // knockable bonus-point objects only.
  createDecor(x, y) {
    const decorTypes = [...SMALL_DECOR_KEYS, 'modern-safe'];
    const bigDecorTypes = [
      'decor-globe', 'decor-vase', 'decor-box', 'decor-plant-big',
      'decor-bust', 'decor-chest', 'decor-painting', 'decor-cat-painting',
      'decor-cat-painting-2', 'decor-skull', 'decor-tv'
    ];

    const useBig = Math.random() < 0.2;
    const key = Phaser.Utils.Array.GetRandom(useBig ? bigDecorTypes : decorTypes);
    const item = this.add.sprite(x, y, key);
    // Source art comes from several different generations at different
    // pixel scales, so normalize by target display height instead of a
    // single flat setScale. Large objects are exactly twice regular size.
    const regularHeight = 52;
    const targetHeight = useBig ? regularHeight * 2 : regularHeight;
    item.setScale(targetHeight / item.height);
    item.setOrigin(0.5, 1);
    this.physics.add.existing(item, false);
    item.body.setAllowGravity(false);
    item.setData('fallen', false);
    item.setData('points', (useBig ? 70 : 40) + Phaser.Math.Between(10, 30));
    item.setData('drift', Phaser.Math.Between(-40, 40));
    this.decor.add(item);
  }

  // Books are solid obstacles sitting on the shelf that the cat has to
  // jump over, rather than knockable bonus objects.
  createBookObstacle(x, y) {
    const bookTypes = [
      'book1', 'book2', 'book-closed-1', 'book-closed-2',
      'book-open-1', 'book-open-2', 'book-shelf-2', 'book-stack-3',
      'library-books-1', 'library-books-2', 'library-books-3', 'library-books-4',
      'library-books-5', 'library-openbook', 'library-stack-1', 'library-stack-2'
    ];
    const key = Phaser.Utils.Array.GetRandom(bookTypes);
    const targetHeight = 42;
    const item = this.add.sprite(x, y, key);
    item.setScale(targetHeight / item.height);
    item.setOrigin(0.5, 1);
    this.physics.add.existing(item, true);
    item.body.setSize(item.displayWidth, item.displayHeight, false);
    this.obstacles.add(item);
    return item;
  }

  createPlayer() {
    this.player = this.add.sprite(140, 670, 'kat-idle-sheet', 0);
    // Every kat_sprites frame is the same 80x64 grid cell, and the cat's
    // feet consistently land at y=48 within that cell (measured across all
    // 7 sheets), so a single fixed origin keeps the hitbox glued to the
    // ground no matter which sheet/frame is currently showing.
    this.player.setOrigin(0.5, 48 / 64);
    this.player.setScale(3.6);
    this.physics.add.existing(this.player, false);
    const bodyWidth = 26;
    const bodyHeight = 28;
    const groundLineY = 48;
    this.player.body.setSize(bodyWidth, bodyHeight, false);
    this.player.body.setOffset((this.player.width - bodyWidth) / 2, groundLineY - bodyHeight);
    // Collide with world bounds so the player can't run left off the start
    // of the level (the right edge is 40000px away and never reached).
    this.player.body.setCollideWorldBounds(true);
    this.player.body.setBounce(0.05);
    this.player.body.setAllowGravity(true);
    // No arcade drag: the slide-to-a-stop feel is handled by the velocity
    // lerp in updatePlayer so it's the single source of truth for slip.
    this.player.body.setDragX(0);
    this.player.body.setVelocity(0, 0);

    // Create animations
    if (!this.anims.exists('cat-idle')) {
      this.anims.create({
        key: 'cat-idle',
        frames: this.anims.generateFrameNumbers('kat-idle-sheet', { start: 0, end: 7 }),
        frameRate: 6,
        repeat: -1
      });
    }

    if (!this.anims.exists('cat-walk')) {
      this.anims.create({
        key: 'cat-walk',
        frames: this.anims.generateFrameNumbers('kat-walk-sheet', { start: 0, end: 11 }),
        frameRate: 14,
        repeat: -1
      });
    }

    if (!this.anims.exists('cat-jump')) {
      this.anims.create({
        key: 'cat-jump',
        frames: this.anims.generateFrameNumbers('kat-jump-sheet', { start: 0, end: 2 }),
        frameRate: 10,
        repeat: 0
      });
    }

    if (!this.anims.exists('cat-fall')) {
      // No dedicated falling-descent art in this set; the running-jump
      // sheet's forward-leaning arc reads well as the descending phase.
      this.anims.create({
        key: 'cat-fall',
        frames: this.anims.generateFrameNumbers('kat-runjump-sheet', { start: 0, end: 2 }),
        frameRate: 10,
        repeat: -1
      });
    }

    if (!this.anims.exists('cat-dash')) {
      // Full sprint cycle for the dash burst.
      this.anims.create({
        key: 'cat-dash',
        frames: this.anims.generateFrameNumbers('kat-run-sheet', { start: 0, end: 7 }),
        frameRate: 20,
        repeat: -1
      });
    }

    if (!this.anims.exists('cat-attack')) {
      // Dedicated swipe move, triggered by the K key.
      this.anims.create({
        key: 'cat-attack',
        frames: this.anims.generateFrameNumbers('kat-attack-sheet', { start: 0, end: 7 }),
        frameRate: 14,
        repeat: 0
      });
    }

    this.player.play('cat-idle');

    this.playerState = {
      facing: 1,
      coyoteTime: 0,
      dashCooldown: 0,
      dashTimer: 0,
      dashAnimTimer: 0,
      dropThroughTimer: 0,
      attackAnimTimer: 0,
      attackImmunity: 0,
      jumpQueued: 0,
      jumpBuffer: 0.12,
      wallSlide: false,
      currentAnim: 'idle'
    };

    // Floor is always solid. Shelves are one-way: solid only when the cat
    // is landing on top of them, so jumping up through them from below (or
    // dropping down through them with the down arrow) both just pass through.
    this.physics.add.collider(this.player, this.floor);
    this.physics.add.collider(this.player, this.shelves, null, (player, shelf) => this.canLandOnShelf(shelf), this);
    this.physics.add.collider(this.player, this.movingShelves, null, (player, shelf) => this.canLandOnShelf(shelf), this);
    this.physics.add.collider(this.player, this.climbWalls);
    // Books are solid obstacles: always-blocking, no processCallback, so
    // the cat has to jump over them like it would a wall.
    this.physics.add.collider(this.player, this.obstacles);
    this.physics.add.overlap(this.player, this.hazards, () => {
      if (this.playerState.attackImmunity <= 0) this.endGame('hazard');
    });
  }

  canLandOnShelf(shelf) {
    if (this.playerState.dropThroughTimer > 0) return false;
    const body = this.player.body;
    if (body.velocity.y < 0) return false; // rising: pass through from below
    return body.bottom - shelf.body.top < 20;
  }

  createHazardSpawner() {
    this.hazardTimer = 1.4;
    this.hazardSpawnChance = 0.6;
  }

  createControls() {
    this.cursors = {
      left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      leftAlt: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      rightAlt: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      upAlt: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      downAlt: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      dash: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      attack: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K),
      pause: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P),
      restart: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R)
    };

    const queueJump = () => {
      if (!this.paused && !this.gameOver) {
        this.playerState.jumpQueued = this.playerState.jumpBuffer;
      }
    };

    this.cursors.up.on('down', queueJump);
    this.cursors.upAlt.on('down', queueJump);
    this.cursors.down.on('down', () => this.tryDropThrough());
    this.cursors.downAlt.on('down', () => this.tryDropThrough());
    this.cursors.dash.on('down', () => this.triggerDash());
    this.cursors.attack.on('down', () => this.triggerAttack());
    this.cursors.pause.on('down', () => this.togglePause());
    this.cursors.restart.on('down', () => this.restartGame());
  }

  tryDropThrough() {
    if (this.paused || this.gameOver) return;
    const onGround = this.player.body.blocked.down || this.player.body.touching.down;
    if (onGround) {
      this.playerState.dropThroughTimer = 0.25;
    }
  }

  createHud() {
    this.distanceText = document.getElementById('distance-value');
    this.bonusText = document.getElementById('bonus-value');
    this.bestText = document.getElementById('best-value');
    this.pauseButton = document.getElementById('pause-button');
    this.pauseIcon = this.pauseButton.querySelector('.icon');
    this.restartButton = document.getElementById('restart-button');
    this.gameOverModal = document.getElementById('game-over-modal');
    this.finalDistanceText = document.getElementById('final-distance');
    this.finalBonusText = document.getElementById('final-bonus');
    this.modalRestartButton = document.getElementById('modal-restart-button');
    this.pauseModal = document.getElementById('pause-modal');
    this.pauseDistanceText = document.getElementById('pause-distance');
    this.pauseBonusText = document.getElementById('pause-bonus');
    this.resumeButton = document.getElementById('resume-button');
    this.pauseRestartButton = document.getElementById('pause-restart-button');

    // A restart always re-runs create(), so make sure a popup from a previous
    // run doesn't carry over.
    this.gameOverModal.classList.add('hidden');
    this.pauseModal.classList.add('hidden');

    if (!ShelfLifeScene._domWired) {
      ShelfLifeScene._domWired = true;
      this.pauseButton.addEventListener('click', () => this.togglePause());
      this.restartButton.addEventListener('click', () => this.restartGame());
      this.modalRestartButton.addEventListener('click', () => this.restartGame());
      this.resumeButton.addEventListener('click', () => this.togglePause());
      this.pauseRestartButton.addEventListener('click', () => this.restartGame());
    }

    this.updateHud();
  }

  createTouchButtons() {
    if (ShelfLifeScene._domWired) return;
    ShelfLifeScene._domWired = true;

    document.querySelectorAll('#touch-controls button').forEach((button) => {
      const action = button.dataset.action;
      button.addEventListener('pointerdown', () => this.setTouchAction(action, true));
      button.addEventListener('pointerup', () => this.setTouchAction(action, false));
      button.addEventListener('pointerleave', () => this.setTouchAction(action, false));
    });

    this.touchState = { left: false, right: false, jump: false, down: false, dash: false };
  }

  setTouchAction(action, value) {
    if (action === 'left') this.touchState.left = value;
    if (action === 'right') this.touchState.right = value;
    if (action === 'jump') {
      this.touchState.jump = value;
      if (value) this.playerState.jumpQueued = this.playerState.jumpBuffer;
    }
    if (action === 'down') {
      this.touchState.down = value;
      if (value) this.tryDropThrough();
    }
    if (action === 'dash' && value) this.triggerDash();
    if (action === 'attack' && value) this.triggerAttack();
  }

  update(time, delta) {
    if (this.paused || this.gameOver) {
      return;
    }

    this.updateScore(delta);
    this.updatePlayer(delta);
    this.updateWorld();
    this.updateDecor();
    this.updateHazards(delta);
    this.updateMovingShelves();
    this.updateHud();
    this.cullOffscreenObjects();
  }

  updateScore(delta) {
    this.distance = Math.max(this.distance, Math.floor((this.player.x - 140) / 14));
    this.distance += delta * 0.008;
    this.distance = Math.round(this.distance);
  }

  updatePlayer(delta) {
    const data = this.playerState;
    const onGround = this.player.body.blocked.down || this.player.body.touching.down;
    const touch = this.touchState || {};
    const moveInput = this.cursors ? ((this.cursors.left.isDown || this.cursors.leftAlt.isDown || touch.left ? -1 : 0) + (this.cursors.right.isDown || this.cursors.rightAlt.isDown || touch.right ? 1 : 0)) : 0;
    const jumpHeld = this.cursors ? (this.cursors.up.isDown || this.cursors.upAlt.isDown || touch.jump) : false;

    data.coyoteTime = onGround ? 0.12 : Math.max(0, data.coyoteTime - delta / 1000);
    data.jumpQueued = Math.max(0, data.jumpQueued - delta / 1000);
    data.dashCooldown = Math.max(0, data.dashCooldown - delta / 1000);
    data.dashTimer = Math.max(0, data.dashTimer - delta / 1000);
    data.dashAnimTimer = Math.max(0, data.dashAnimTimer - delta / 1000);
    data.dropThroughTimer = Math.max(0, data.dropThroughTimer - delta / 1000);
    data.attackAnimTimer = Math.max(0, data.attackAnimTimer - delta / 1000);
    data.attackImmunity = Math.max(0, data.attackImmunity - delta / 1000);

    if (onGround) {
      data.wallSlide = false;
    }

    if (moveInput !== 0) {
      data.facing = moveInput;
      // kat_sprites frames all face left by default, so flip for rightward
      // movement instead of leftward.
      this.player.setFlipX(moveInput > 0);
    }

    const targetSpeed = 340 + Math.min(this.distance / 100, 160);
    if (moveInput !== 0) {
      this.player.body.setVelocityX(Phaser.Math.Linear(this.player.body.velocity.x, moveInput * targetSpeed, 0.22));
    } else {
      // Slide to a stop instead of snapping to zero.
      this.player.body.setVelocityX(Phaser.Math.Linear(this.player.body.velocity.x, 0, 0.07));
    }

    if (data.dashTimer > 0) {
      this.player.body.setVelocityX(data.facing * 720);
      this.player.body.setVelocityY(0);
    }

    const touchingLeft = this.player.body.blocked.left || this.player.body.touching.left;
    const touchingRight = this.player.body.blocked.right || this.player.body.touching.right;

    if (jumpHeld) {
      if (data.jumpQueued > 0 && (onGround || data.coyoteTime > 0)) {
        this.jumpPlayer();
        data.jumpQueued = 0;
      }
      if (!onGround && (touchingLeft || touchingRight) && data.jumpQueued > 0) {
        this.wallJumpPlayer(touchingLeft);
        data.jumpQueued = 0;
      }
    }

    if (data.jumpQueued > 0 && (onGround || data.coyoteTime > 0)) {
      this.jumpPlayer();
      data.jumpQueued = 0;
    }

    if (!onGround && (touchingLeft || touchingRight) && moveInput === (touchingLeft ? -1 : 1)) {
      data.wallSlide = true;
      this.player.body.setVelocityY(Math.min(this.player.body.velocity.y, 120));
    }

    this.handleClimb();

    // Update animation state. Dash and the attack swipe are short forced
    // poses that take priority over whatever the ground/velocity state
    // would pick.
    let newAnim;
    if (data.attackAnimTimer > 0) {
      newAnim = 'attack';
    } else if (data.dashAnimTimer > 0) {
      newAnim = 'dash';
    } else if (!onGround) {
      newAnim = this.player.body.velocity.y < 0 ? 'jump' : 'fall';
    } else if (Math.abs(this.player.body.velocity.x) > 50) {
      newAnim = 'walk';
    } else {
      newAnim = 'idle';
    }

    if (newAnim !== data.currentAnim) {
      data.currentAnim = newAnim;
      this.player.play(`cat-${newAnim}`);
    }

    if (this.player.y > 860) {
      this.endGame(`fell-below-y-${Math.round(this.player.y)}`);
    }
  }

  jumpPlayer() {
    this.player.body.setVelocityY(-760);
    this.player.body.setVelocityX(this.player.body.velocity.x + this.playerState.facing * 10);
  }

  wallJumpPlayer(touchingLeft) {
    this.player.body.setVelocityY(-780);
    this.player.body.setVelocityX(touchingLeft ? 360 : -360);
  }

  triggerDash() {
    const data = this.playerState;
    if (data.dashCooldown > 0) return;
    data.dashCooldown = 0.38;
    data.dashTimer = 0.12;
    data.dashAnimTimer = 0.25;
    this.player.body.setVelocityX(this.playerState.facing * 720);
    this.player.body.setVelocityY(this.player.body.velocity.y * 0.2);
  }

  triggerAttack() {
    if (this.paused || this.gameOver) return;
    // Full 8-frame non-looping swipe clip at frameRate 14.
    this.playerState.attackAnimTimer = 8 / 14;
    this.playerState.attackImmunity = 0.15;

    // Deflect any hazard within range of the swipe.
    const attackX = this.player.x + this.playerState.facing * 40;
    const attackY = this.player.y;
    const attackRange = 55;

    this.hazards.getChildren().forEach((hazard) => {
      if (!hazard || !hazard.active) return;
      const dist = Phaser.Math.Distance.Between(attackX, attackY, hazard.x, hazard.y);
      if (dist < attackRange) {
        this.deflectHazard(hazard);
      }
    });
  }

  deflectHazard(hazard) {
    if (!hazard || !hazard.active) return;
    this.bonusScore += 50;
    this.spawnParticles(hazard.x, hazard.y);
    // Knock the hazard away and despawn it shortly after.
    hazard.body.setVelocityX(this.playerState.facing * 420);
    hazard.body.setVelocityY(-180);
    hazard.setData('deflected', true);
    this.time.delayedCall(400, () => {
      if (hazard && hazard.active) hazard.destroy();
    });
  }

  handleClimb() {
    const upPressed = (this.cursors && (this.cursors.up.isDown || this.cursors.upAlt.isDown)) || this.touchState.jump;
    const onWall = this.player.body.blocked.left || this.player.body.blocked.right || this.player.body.touching.left || this.player.body.touching.right;
    const data = this.playerState;

    if (upPressed && onWall && !this.player.body.blocked.down && !this.player.body.touching.down) {
      this.player.body.setVelocityY(-220);
      data.wallSlide = true;
    }
  }

  updateWorld() {
    // Keep enough world stamped ahead of the player. Prefab widths vary, so
    // loop until the cursor is comfortably past the player.
    while (this.player.x > this.nextChunkX - 1400) {
      this.spawnChunk();
    }

    // Grow physics/camera bounds to match the streamed world so the cat never
    // hits an invisible wall on the right.
    const newWidth = Math.max(40000, this.nextChunkX + 4000);
    if (this.physics.world.bounds.width !== newWidth) {
      this.physics.world.setBounds(0, 0, newWidth, 1000);
      this.cameras.main.setBounds(0, 0, newWidth, 1000);
    }
  }

  updateHazards(delta) {
    this.hazardTimer -= delta / 1000;
    const difficulty = Math.min(1.8, 0.6 + this.distance / 1800);

    if (this.hazardTimer <= 0) {
      this.spawnHandSwipeHazard();
      this.hazardTimer = 1.2 / difficulty + Math.random() * 0.45;
    }

    // Drive each hazard's state machine and cull anything that fell behind
    // the camera.
    const dt = delta / 1000;
    const camLeft = this.cameras.main.scrollX - 200;
    const children = this.hazards.getChildren();
    for (let i = children.length - 1; i >= 0; i--) {
      const hand = children[i];
      if (!hand || !hand.active) continue;
      this.updateHazardBehavior(hand, dt);
      if (hand.x < camLeft) {
        hand.destroy();
      }
    }
  }

  // Each hazard kind has a distinct threat pattern. All move, all despawn
  // off-screen behind the player, and all are dodgeable with jump/dash.
  updateHazardBehavior(hand, dt) {
    if (hand.getData('deflected')) return;

    const kind = hand.getData('kind');
    let phase = hand.getData('phase');
    let timer = hand.getData('timer') + dt;
    hand.setData('timer', timer);

    const playerX = this.player.x;
    const playerY = this.player.y;
    const diffScale = Math.min(1.8, 0.6 + this.distance / 1800);

    switch (kind) {
      case 'reach': {
        // Slow creep toward the player's X. Windup then extend.
        if (phase === 0) {
          hand.setData('targetX', playerX);
          if (timer > 0.35) {
            hand.setData('phase', 1);
            hand.setData('timer', 0);
          }
        } else if (phase === 1) {
          const speed = (220 + diffScale * 120) * Math.sign(playerX - hand.x);
          hand.body.setVelocityX(speed);
          if (Math.abs(playerX - hand.x) < 18) {
            hand.body.setVelocityX(0);
            hand.setData('phase', 2);
            hand.setData('timer', 0);
          }
        } else if (phase === 2) {
          // Brief linger then despawn
          if (timer > 0.6) hand.destroy();
        }
        break;
      }
      case 'swat': {
        // Fast horizontal swipe at the player's Y level.
        if (phase === 0) {
          hand.y = playerY;
          const dir = hand.x < playerX ? 1 : -1;
          hand.body.setVelocityX(dir * (500 + diffScale * 200));
          hand.setData('phase', 1);
          hand.setData('timer', 0);
        } else if (phase === 1) {
          if (timer > 0.5) hand.destroy();
        }
        break;
      }
      case 'double': {
        // Two quick swats with a short gap.
        if (phase === 0 || phase === 2) {
          hand.y = playerY;
          const dir = hand.x < playerX ? 1 : -1;
          hand.body.setVelocityX(dir * (550 + diffScale * 180));
          hand.setData('phase', phase + 1);
          hand.setData('timer', 0);
        } else if (phase === 1) {
          if (timer > 0.22) {
            hand.body.setVelocityX(0);
            hand.setData('phase', 2);
            hand.setData('timer', 0);
            // Reset X slightly offset for second pass
            hand.x += (hand.x < playerX ? -80 : 80);
          }
        } else if (phase === 3) {
          if (timer > 0.22) hand.destroy();
        }
        break;
      }
      case 'grab': {
        // Spawns above, drops fast toward player, then retracts.
        if (phase === 0) {
          hand.setData('targetX', playerX);
          hand.setData('phase', 1);
          hand.setData('timer', 0);
          hand.body.setVelocityY(350 + diffScale * 200);
        } else if (phase === 1) {
          if (hand.y >= playerY - 10) {
            hand.body.setVelocityY(0);
            hand.setData('phase', 2);
            hand.setData('timer', 0);
          }
        } else if (phase === 2) {
          if (timer > 0.35) {
            hand.body.setVelocityY(-450);
            hand.setData('phase', 3);
            hand.setData('timer', 0);
          }
        } else if (phase === 3) {
          if (hand.y < this.floorTop - 120) hand.destroy();
        }
        break;
      }
      case 'surprise': {
        // Spawns very close with minimal windup, dashes across.
        if (phase === 0) {
          hand.y = playerY;
          const dir = Math.random() < 0.5 ? 1 : -1;
          hand.body.setVelocityX(dir * (650 + diffScale * 250));
          hand.setData('phase', 1);
          hand.setData('timer', 0);
        } else if (phase === 1) {
          if (timer > 0.4) hand.destroy();
        }
        break;
      }
    }
  }

  spawnHandSwipeHazard() {
    const spawnX = this.player.x + 520 + Math.random() * 220;
    const kind = ['reach', 'swat', 'double', 'grab', 'surprise'][Math.floor(Math.random() * 5)];

    // Animated primitive hazard: a red box with pulse so it reads as an
    // intentional obstacle. Physics body drives the threat movement.
    const hand = this.add.rectangle(spawnX, this.floorTop - 20, 34, 34, 0xe94f4f).setOrigin(0.5, 0.5);
    hand.setStrokeStyle(3, 0x7a1f1f, 0.9);
    this.tweens.add({
      targets: hand,
      scaleX: 1.2,
      scaleY: 0.85,
      duration: 220,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    this.physics.add.existing(hand, false);
    hand.body.setAllowGravity(false);
    hand.body.setImmovable(true);
    hand.body.setSize(34, 34);

    hand.setData('kind', kind);
    hand.setData('phase', 0);
    hand.setData('targetX', spawnX);
    hand.setData('targetY', this.floorTop - 20);
    hand.setData('timer', 0);
    hand.setData('speed', kind === 'swat' ? 0.02 : 0.01);
    this.hazards.add(hand);
  }

  updateMovingShelves() {
    this.movingShelves.getChildren().forEach((shelf) => {
      const body = shelf.body;
      if (body && body.velocity.x === 0) {
        body.setVelocityX(-90);
      }
      if (body && body.blocked.left) {
        body.setVelocityX(90);
      }
      if (body && body.blocked.right) {
        body.setVelocityX(-90);
      }
    });
  }

  // Destroy physics bodies and display objects that are fully left of the
  // camera (with a small buffer) so long runs don't leak memory/FPS.
  cullOffscreenObjects() {
    const cameraLeft = this.cameras.main.scrollX - 300;
    const groups = [this.floor, this.shelves, this.climbWalls, this.obstacles, this.hazards, this.movingShelves];
    for (let g = 0; g < groups.length; g++) {
      const children = groups[g].getChildren();
      for (let i = children.length - 1; i >= 0; i--) {
        const obj = children[i];
        if (obj && obj.x + (obj.width || 0) < cameraLeft) {
          obj.destroy();
        }
      }
    }
    // Decor is a plain display group (no physics body), check position only.
    const decorChildren = this.decor.getChildren();
    for (let i = decorChildren.length - 1; i >= 0; i--) {
      const obj = decorChildren[i];
      if (obj && obj.x + (obj.width || 0) < cameraLeft) {
        obj.destroy();
      }
    }
  }

  updateDecor() {
    const playerBounds = this.player.getBounds();
    this.decor.getChildren().forEach((item) => {
      if (!item || item.getData('fallen')) return;
      if (Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, item.getBounds())) {
        this.knockDecor(item);
      }
    });
  }

  knockDecor(item) {
    if (item.getData('fallen')) return;
    item.setData('fallen', true);
    this.bonusScore += item.getData('points');
    this.spawnParticles(item.x, item.y);
    this.tweens.add({
      targets: item,
      x: item.x + item.getData('drift'),
      y: item.y + 260,
      alpha: 0.2,
      duration: 700,
      onComplete: () => item.destroy()
    });
  }

  spawnParticles(x, y) {
    for (let i = 0; i < 6; i += 1) {
      const p = this.add.rectangle(x, y, 3, 3, 0xffd275).setOrigin(0.5, 0.5);
      this.add.tween({
        targets: p,
        x: x + Phaser.Math.Between(-40, 40),
        y: y + Phaser.Math.Between(-40, 40),
        alpha: 0,
        duration: 600,
        onComplete: () => p.destroy()
      });
    }
  }

  showBanner(text) {
    const banner = this.add.text(this.cameras.main.width / 2, 120, text, {
      fontFamily: 'Trebuchet MS',
      fontSize: '30px',
      color: '#fff1c4',
      fontStyle: 'bold'
    }).setOrigin(0.5).setScrollFactor(0);
    this.tweens.add({ targets: banner, alpha: 0, duration: 800, delay: 500, onComplete: () => banner.destroy() });
  }

  updateHud() {
    const currentBest = Math.max(this.bestScore, this.distance + this.bonusScore);
    if (currentBest > this.bestScore) {
      this.bestScore = currentBest;
      localStorage.setItem('shelf-life-best', String(currentBest));
    }
    this.distanceText.textContent = String(this.distance);
    this.bonusText.textContent = String(this.bonusScore);
    this.bestText.textContent = String(this.bestScore);
  }

  togglePause() {
    if (this.gameOver) return;
    this.paused = !this.paused;
    // Pause icon becomes a play icon while paused, and back again on resume.
    this.pauseIcon.innerHTML = this.paused ? '&#9654;' : '&#10074;&#10074;';
    if (this.paused) {
      this.physics.pause();
      // Freeze the cat on a sitting-still pose instead of leaving whatever
      // animation was mid-cycle (running in place, etc).
      this.player.anims.stop();
      this.player.setTexture('kat-idle-sheet', 0);
      // Sentinel that can't match a real state, so the next real update()
      // after resuming is guaranteed to re-trigger the correct animation.
      this.playerState.currentAnim = 'paused';
      this.pauseDistanceText.textContent = String(this.distance);
      this.pauseBonusText.textContent = String(this.bonusScore);
      this.pauseModal.classList.remove('hidden');
      setTimeout(() => this.resumeButton.focus(), 150);
    } else {
      this.pauseModal.classList.add('hidden');
      this.physics.resume();
    }
  }

  endGame(reason) {
    if (this.gameOver) return;
    this.gameOver = true;
    this.physics.pause();
    this.finalDistanceText.textContent = String(this.distance);
    this.finalBonusText.textContent = String(this.bonusScore);
    this.gameOverModal.classList.remove('hidden');
    setTimeout(() => {
      this.modalRestartButton.focus();
    }, 150);
  }

  restartGame() {
    this.scene.restart();
  }
}

window.addEventListener('load', () => {
  const game = new Phaser.Game({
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
        gravity: { y: 1850 },
        debug: false
      }
    },
    scene: [ShelfLifeScene]
  });

  window.game = game;
});
