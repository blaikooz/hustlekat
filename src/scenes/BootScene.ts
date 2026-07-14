import Phaser from 'phaser';
import { SceneKey } from '../config/keys';
import { CATS } from '../config/cats';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: SceneKey.BOOT });
  }

  preload() {
    // Only the two playable cats are needed for the menu and immediate play.
    // The rest of the art is loaded in GameScene.preload so the start screen
    // appears without waiting on ~80 sprite files.
    const kat = CATS.kat;
    Object.values(kat.anims).forEach((a) => {
      this.load.spritesheet(a.key, `${kat.folder}/${a.file}`, { frameWidth: a.frameW, frameHeight: a.frameH });
    });
    const akira = CATS.akira;
    Object.values(akira.anims).forEach((a) => {
      this.load.spritesheet(a.key, `${akira.folder}/${a.file}`, { frameWidth: a.frameW, frameHeight: a.frameH });
    });
  }

  create() {
    const buildAnims = (catKey: string) => {
      const cat = CATS[catKey];
      const defs = [
        { key: 'cat-idle', src: cat.anims.idle.key, rate: 6, rep: -1 },
        { key: 'cat-walk', src: cat.anims.walk.key, rate: 14, rep: -1 },
        { key: 'cat-run', src: cat.anims.run.key, rate: 20, rep: -1 },
        { key: 'cat-jump', src: cat.anims.jump.key, rate: 10, rep: 0 },
        { key: 'cat-fall', src: cat.anims.runjump.key, rate: 10, rep: -1 },
        { key: 'cat-dash', src: cat.anims.run.key, rate: 20, rep: -1 },
        { key: 'cat-attack', src: cat.anims.attack.key, rate: 14, rep: 0 }
      ];
      defs.forEach((d) => {
        if (this.anims.exists(d.key)) return;
        const a = Object.values(cat.anims).find((x) => x.key === d.src);
        if (!a || a.end < a.start) return;
        this.anims.create({
          key: d.key,
          frames: this.anims.generateFrameNumbers(d.src, { start: a.start, end: a.end }),
          frameRate: d.rate,
          repeat: d.rep
        });
      });
    };

    buildAnims('kat');
    buildAnims('akira');

    this.scene.start(SceneKey.MENU);
  }
}
