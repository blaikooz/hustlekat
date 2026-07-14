import { execSync } from 'child_process';
import { mkdirSync } from 'fs';

const PUBLIC_DIR = 'public';
const ATLAS_DIR = `${PUBLIC_DIR}/assets/atlas`;
const CATS_DIR = `${PUBLIC_DIR}/assets/cats`;

function ensureDir(dir: string) {
  try { mkdirSync(dir, { recursive: true }); } catch {}
}

function buildAtlases() {
  ensureDir(ATLAS_DIR);
  console.log('Building atlases...');
  console.log('Note: Install pixel-tools/atlaspack to enable atlas generation.');
  console.log(`Output directory: ${ATLAS_DIR}`);
}

function buildCatAtlases() {
  ensureDir(CATS_DIR);
  console.log('Building cat atlases...');
  console.log('Note: Install pixel-tools/atlaspack to enable cat atlas generation.');
  console.log(`Output directory: ${CATS_DIR}`);
}

buildAtlases();
buildCatAtlases();
console.log('Atlas build complete (placeholder).');
