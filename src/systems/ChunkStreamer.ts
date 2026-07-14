import Phaser from 'phaser';
import { SHELF_PREFABS } from '../data/chunks';
import { CHUNK_STREAM_AHEAD } from '../config/constants';

export class ChunkStreamer {
  private nextChunkX = 0;
  private stampFn: (x: number, prefab: string[][]) => number;

  constructor(
    _scene: Phaser.Scene,
    stampFn: (x: number, prefab: string[][]) => number
  ) {
    this.stampFn = stampFn;
  }

  initialize(openingWidth: number): void {
    this.nextChunkX = openingWidth;
    for (let i = 0; i < 3; i += 1) {
      this.spawnChunk();
    }
  }

  get cursor(): number {
    return this.nextChunkX;
  }

  stream(playerX: number): void {
    while (playerX > this.nextChunkX - CHUNK_STREAM_AHEAD) {
      this.spawnChunk();
    }
  }

  private spawnChunk(): void {
    const prefab = Phaser.Utils.Array.GetRandom(SHELF_PREFABS) as unknown as string[][];
    this.nextChunkX += this.stampFn(this.nextChunkX, prefab);
  }
}
