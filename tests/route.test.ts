import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PostError } from '../src/common/error.js';
import { getPostSlug } from '../src/generator/route.js';

test('잘못된 파일명일 때 PostError가 발생한다', () => {
  const filePath = '!!@@##$$';
  assert.throws(() => getPostSlug(filePath), PostError);
});
