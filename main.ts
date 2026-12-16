import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const projectDirectory = fileURLToPath(new URL('.', import.meta.url));
const deliveryDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function prepareSubmission() {
  mkdirSync(deliveryDirectory, { recursive: true });

  cpSync(join(projectDirectory, 'game'), join(deliveryDirectory, 'game'), { recursive: true });

  const sourceImages = join(projectDirectory, 'screenshots');
  const submittedImages = join(deliveryDirectory, 'screenshots');
  mkdirSync(submittedImages, { recursive: true });
  if (existsSync(sourceImages)) {
    cpSync(sourceImages, submittedImages, { recursive: true });
  }
}

function capDetails() {
  const details = [];
  const gameRoot = join(deliveryDirectory, 'game');
  let gameEntries = 0;
  let gameBytes = 0;
  const directories = [gameRoot];

  while (directories.length > 0) {
    const directory = directories.pop();
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const absolutePath = join(directory, entry.name);
      const relativePath = absolutePath.slice(gameRoot.length + 1).split('\\').join('/');
      const stats = lstatSync(absolutePath);
      gameEntries++;

      if (Buffer.byteLength(relativePath) > limits.game_path_max_bytes) {
        details.push(`game/${relativePath} exceeds the ${limits.game_path_max_bytes}-byte path limit.`);
      }
      if (stats.isDirectory()) {
        directories.push(absolutePath);
      } else if (stats.isFile()) {
        gameBytes += stats.size;
      }
    }
  }

  if (gameEntries > limits.game_max_files) {
    details.push(`game/ contains ${gameEntries} entries; the limit is ${limits.game_max_files}.`);
  }
  if (gameBytes > limits.game_max_bytes) {
    details.push(`game/ contains ${gameBytes} file bytes; the limit is ${limits.game_max_bytes}.`);
  }

  const screenshotDirectory = join(deliveryDirectory, 'screenshots');
  const images = readdirSync(screenshotDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'));
  if (images.length > limits.screenshots.max) {
    details.push(`screenshots/ contains ${images.length} images; the limit is ${limits.screenshots.max}.`);
  }
  for (const image of images) {
    const size = lstatSync(join(screenshotDirectory, image.name)).size;
    if (size > limits.screenshots.max_bytes) {
      details.push(`screenshots/${image.name} is ${size} bytes; the limit is ${limits.screenshots.max_bytes}.`);
    }
  }
  return details;
}

prepareSubmission();

try {
  const dossier = buildDossier(deliveryDirectory, limits);
  writeFileSync(join(deliveryDirectory, 'dossier.json'), dossier);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;

  console.error(`Submission refused: ${error.message}`);
  const extraDetails = capDetails();
  for (const detail of extraDetails) console.error(`  ${detail}`);
  process.exitCode = 1;
}
