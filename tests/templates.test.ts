import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDate, type TagCount } from '../src/templates/layout.js';
import { renderPostList } from '../src/templates/post-list.js';
import { renderPostPage, type PostPageInput } from '../src/templates/post.js';
import { renderTagPage } from '../src/templates/tag.js';

const tags: TagCount[] = [
  { tag: 'java', count: 2 },
  { tag: 'gc', count: 1 },
];

test('post 페이지에서 escapeHtml이 중복 실행되는 부분이 없는지 확인', () => {
  const post: PostPageInput = {
    title: 'a&b',
    date: '2021-04-05',
    body: 'a&b',
    tags: ['a&b'],
    description: 'a&b',
    canonicalUrl: 'a&b',
    postPath: 'posts/a/index.html',
  };
  const result = renderPostPage(post, tags);
  assert.match(result, /<title>a&amp;b<\/title>/);
  assert.doesNotMatch(result, /<title>a&amp;amp;b<\/title>/);
});

test('tag 페이지에서 escapeHtml이 중복 실행되는 부분이 없는지 확인', () => {
  const result = renderTagPage('a&b', [], '', tags);
  assert.match(result, /<title>a&amp;b 태그의 글<\/title>/);
  assert.doesNotMatch(result, /<title>a&amp;amp;b 태그의 글<\/title>/);
});

test('사이드바에 태그와 글 수가 상대 경로 링크로 나온다', () => {
  const result = renderTagPage('java', [], '', tags);
  assert.match(
    result,
    /<a href="\.\.\/\.\.\/tags\/java\/index\.html"><span>java<\/span><span class="count">\(2\)<\/span><\/a>/,
  );
});

test('상단 메뉴에서 현재 태그 페이지에만 aria-current가 붙는다', () => {
  const result = renderTagPage('java', [], '', tags);
  const current = result.match(/<a [^>]*aria-current="page"[^>]*>[^<]*<\/a>/g) ?? [];
  assert.equal(current.length, 1);
  assert.match(current[0] ?? '', />java<\/a>$/);
});

test('글 목록은 설명이 비어 있으면 설명 문단을 출력하지 않는다', () => {
  const html = renderPostList(
    [
      { title: 'A', date: '2023-01-02', url: 'posts/a/index.html', description: '설명', tags: [] },
      { title: 'B', date: '2023-01-01', url: 'posts/b/index.html', description: '', tags: [] },
    ],
    '',
  );
  const descriptions = html.match(/<p class="post-item-desc">/g) ?? [];
  assert.equal(descriptions.length, 1);
});

test('formatDate는 YYYY-MM-DD를 한국식 표기로 바꾼다', () => {
  assert.equal(formatDate('2023-05-07'), '2023. 5. 7.');
  assert.equal(formatDate('2022-12-22'), '2022. 12. 22.');
});
