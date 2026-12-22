import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import sharp from 'sharp';
import { findLargeImages } from '../src/generator/images.js';
import {
  addPostImages,
  convertImage,
  getNextImageNumber,
} from '../src/tools/image.js';

async function createTempDirectory(t: TestContext): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), 'images-'));
  t.after(() => rm(directory, { recursive: true }));
  return directory;
}

function createImage(width: number, height: number) {
  return sharp({
    create: { width, height, channels: 3, background: '#336699' },
  });
}

test('기준 용량을 넘는 이미지만 큰 순서로 찾는다', async (t) => {
  const dir = await createTempDirectory(t);
  await mkdir(join(dir, 'posts'));
  await writeFile(join(dir, 'limit.webp'), Buffer.alloc(10));
  await writeFile(join(dir, 'large.webp'), Buffer.alloc(11));
  await writeFile(join(dir, 'posts', 'larger.PNG'), Buffer.alloc(20));
  await writeFile(join(dir, 'large.txt'), Buffer.alloc(20));

  assert.deepEqual(await findLargeImages(dir, 10), [
    { filePath: join(dir, 'posts', 'larger.PNG'), size: 20 },
    { filePath: join(dir, 'large.webp'), size: 11 },
  ]);
});

test('가장 큰 이미지 번호의 다음 번호를 구한다', () => {
  assert.equal(getNextImageNumber([]), 1);
  assert.equal(getNextImageNumber(['2.webp', '10.png', 'cover.webp']), 11);
});

test('큰 이미지는 가로 1600px WebP로 줄이고 작은 이미지는 확대하지 않는다', async (t) => {
  const dir = await createTempDirectory(t);
  await createImage(3200, 1000).png().toFile(join(dir, 'large.png'));
  await createImage(200, 100).jpeg().toFile(join(dir, 'small.jpg'));

  const large = await sharp(await convertImage(join(dir, 'large.png'))).metadata();
  const small = await sharp(await convertImage(join(dir, 'small.jpg'))).metadata();

  assert.deepEqual([large.format, large.width, large.height], ['webp', 1600, 500]);
  assert.deepEqual([small.format, small.width, small.height], ['webp', 200, 100]);
});

test('회전 정보를 픽셀에 적용하고 메타데이터를 제거한다', async (t) => {
  const dir = await createTempDirectory(t);
  const source = join(dir, 'rotated.jpg');
  await createImage(200, 100)
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toFile(source);

  const result = await sharp(await convertImage(source)).metadata();

  assert.deepEqual([result.width, result.height], [100, 200]);
  assert.equal(result.exif, undefined);
});

test('기존 이미지를 덮어쓰지 않고 이어지는 번호로 저장한다', async (t) => {
  const dir = await createTempDirectory(t);
  const source = join(dir, 'source.png');
  await createImage(10, 10).png().toFile(source);

  await addPostImages('my-post', [source], dir);
  const added = await addPostImages('my-post', [source, source], dir);

  assert.deepEqual(added, [
    join(dir, 'my-post', '2.webp'),
    join(dir, 'my-post', '3.webp'),
  ]);
});

test('잘못된 slug와 지원하지 않는 형식은 저장하지 않고 거부한다', async (t) => {
  const dir = await createTempDirectory(t);

  await assert.rejects(addPostImages('../post', ['a.png'], dir), {
    message: 'Invalid post slug: ../post',
  });
  await assert.rejects(addPostImages('my-post', ['a.gif'], dir), {
    message: 'Unsupported image format: a.gif',
  });
  assert.deepEqual(await readdir(dir), []);
});
