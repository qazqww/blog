import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';
import { getPostSlug } from '../generator/route.js';

const MAX_WIDTH = 1600;
const PHOTO_QUALITY = 78;
const NEAR_LOSSLESS_QUALITY = 60;
const HEIC_EXTENSIONS = ['.heic', '.heif'];
const SUPPORTED_EXTENSIONS = [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  ...HEIC_EXTENSIONS,
];

const run = promisify(execFile);

export async function addPostImages(
  slug: string,
  sources: readonly string[],
  imagesRoot = 'public/images/posts',
): Promise<string[]> {
  if (getPostSlug(`${slug}.md`) !== slug) {
    throw new Error(`Invalid post slug: ${slug}`);
  }
  for (const source of sources) {
    if (!SUPPORTED_EXTENSIONS.includes(getExtension(source))) {
      throw new Error(`Unsupported image format: ${source}`);
    }
  }

  // 일부만 저장되지 않도록 모두 변환한 뒤에 파일을 쓴다.
  const images: Buffer[] = [];
  for (const source of sources) {
    images.push(await convertImage(source));
  }

  const directory = path.join(imagesRoot, slug);
  await mkdir(directory, { recursive: true });
  const firstNumber = getNextImageNumber(await readdir(directory));

  const outputPaths: string[] = [];
  for (const [index, image] of images.entries()) {
    const outputPath = path.join(directory, `${firstNumber + index}.webp`);
    await writeFile(outputPath, image, { flag: 'wx' });
    outputPaths.push(outputPath);
  }
  return outputPaths;
}

export function getNextImageNumber(fileNames: readonly string[]): number {
  const numbers = fileNames.map((name) =>
    Number(name.match(/^(\d+)\.[^.]+$/)?.[1] ?? 0),
  );
  return Math.max(0, ...numbers) + 1;
}

export async function convertImage(source: string): Promise<Buffer> {
  if (!HEIC_EXTENSIONS.includes(getExtension(source))) {
    return await encodeWebp(source);
  }

  // sharp의 기본 배포판은 HEIC를 읽지 못하므로 macOS의 sips로 먼저 변환한다.
  if (process.platform !== 'darwin') {
    throw new Error(`HEIC conversion requires macOS: ${source}`);
  }
  const directory = await mkdtemp(path.join(tmpdir(), 'blog-image-'));
  try {
    const jpegPath = path.join(directory, 'image.jpg');
    await run('sips', [
      '-s',
      'format',
      'jpeg',
      path.resolve(source),
      '--out',
      jpegPath,
    ]);
    return await encodeWebp(jpegPath);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

async function encodeWebp(source: string): Promise<Buffer> {
  // sharp는 메타데이터를 기본으로 제거하므로 회전 정보를 픽셀에 먼저 적용한다.
  const image = sharp(source)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true });
  const lossy = await image.clone().webp({ quality: PHOTO_QUALITY }).toBuffer();
  if (getExtension(source) !== '.png') {
    return lossy;
  }

  // 글자나 단색이 많은 PNG는 무손실에 가까운 방식이 더 선명하고 작을 수 있다.
  const nearLossless = await image
    .clone()
    .webp({ nearLossless: true, quality: NEAR_LOSSLESS_QUALITY })
    .toBuffer();
  return nearLossless.length <= lossy.length ? nearLossless : lossy;
}

function getExtension(filePath: string): string {
  return path.extname(filePath).toLowerCase();
}
