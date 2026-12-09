import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSummary, renderMarkdown } from '../src/generator/renderer.js';

test('이미지에 fetchpriority 적용', () => {
  const content = '![a](a.png)\n![b](b.png)';
  const result = renderMarkdown(content);
  const images = result.match(/<img [^>]*>/g) ?? [];

  assert.equal(images.length, 2);
  assert.match(images[0] ?? '', /fetchpriority="high"/);
  assert.match(images[1] ?? '', /fetchpriority="high"/);
});

test('본문 요약은 제목·이미지·코드 블록을 빼고 문단 텍스트를 잇는다', () => {
  const content = [
    '![그림](a.png)',
    '',
    '#### 상황',
    '',
    '첫 **문단**과 `code`',
    '',
    '```js',
    'const a = 1;',
    '```',
    '',
    '- 목록 [링크](https://example.com)',
  ].join('\n');

  assert.equal(createSummary(content), '첫 문단과 code 목록 링크');
});

test('본문 요약이 최대 길이를 넘으면 자르고 말줄임표를 붙인다', () => {
  assert.equal(createSummary('가나다라마', 3), '가나다…');
  assert.equal(createSummary('가나다', 3), '가나다');
  assert.equal(createSummary(''), '');
});
