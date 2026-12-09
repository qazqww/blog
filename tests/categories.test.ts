import assert from 'node:assert/strict';
import { join } from 'node:path';
import test from 'node:test';
import { checkCategoryFolder } from '../src/generator/categories.js';

test('카테고리와 같은 폴더의 글은 통과', () => {
  assert.doesNotThrow(() =>
    checkCategoryFolder(join('content', 'posts', 'dev', 'a.md'), 'dev'),
  );
});

test('카테고리와 다른 폴더의 글은 오류', () => {
  const filePath = join('content', 'posts', 'game', 'a.md');
  assert.throws(() => checkCategoryFolder(filePath, 'dev'), {
    message: `Post must be in the "dev" folder (found "game"): ${filePath}`,
  });
});

test('카테고리 폴더 밖의 글은 오류를 낸다', () => {
  const filePath = join('content', 'posts', 'a.md');
  assert.throws(() => checkCategoryFolder(filePath, 'game'), {
    message: `Post must be in the "game" folder (found "posts"): ${filePath}`,
  });
});
