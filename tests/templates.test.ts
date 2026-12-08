import assert from 'node:assert/strict';
import { test } from 'node:test';
import { categories } from '../src/config.js';
import { formatDate } from '../src/shared/post-format.js';
import { renderCategoryPage } from '../src/templates/category.js';
import type { SidebarData } from '../src/templates/layout.js';
import { renderPostList } from '../src/templates/post-list.js';
import { renderPostPage, type PostPageInput } from '../src/templates/post.js';
import { renderTagPage } from '../src/templates/tag.js';

const sidebar: SidebarData = {
  categories: [
    {
      category: 'dev',
      label: '개발 글',
      subcategories: [
        { subcategory: 'java', label: 'Java', count: 2 },
        { subcategory: 'typescript', label: 'TypeScript', count: 0 },
      ],
    },
    {
      category: 'game',
      label: '게임 글',
      subcategories: [{ subcategory: 'steam', label: 'Steam', count: 1 }],
    },
  ],
  tags: [
    { tag: 'java', count: 2 },
    { tag: 'gc', count: 1 },
  ],
};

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
  const result = renderPostPage(post, sidebar);
  assert.match(result, /<title>a&amp;b<\/title>/);
  assert.doesNotMatch(result, /<title>a&amp;amp;b<\/title>/);
});

test('tag 페이지에서 escapeHtml이 중복 실행되는 부분이 없는지 확인', () => {
  const result = renderTagPage('a&b', [], '', sidebar);
  assert.match(result, /<title>a&amp;b 태그의 글<\/title>/);
  assert.doesNotMatch(result, /<title>a&amp;amp;b 태그의 글<\/title>/);
});

test('사이드바 태그는 글 수 없이 상대 경로 링크로 나온다', () => {
  const result = renderTagPage('java', [], '', sidebar);
  assert.match(
    result,
    /<li><a href="\.\.\/\.\.\/tags\/java\/index\.html">java<\/a><\/li>/,
  );
});

test('글 목록은 설명이 비어 있으면 설명 문단을 출력하지 않는다', () => {
  const html = renderPostList(
    [
      {
        title: 'A',
        date: '2023-01-02',
        url: 'posts/a/index.html',
        description: '설명',
        tags: [],
      },
      {
        title: 'B',
        date: '2023-01-01',
        url: 'posts/b/index.html',
        description: '',
        tags: [],
      },
    ],
    '',
  );
  const descriptions = html.match(/<p class="post-item-desc">/g) ?? [];
  assert.equal(descriptions.length, 1);
});

test('formatDate는 YYYY-MM-DD를 YYYY. MM. DD.표기로 바꾼다', () => {
  assert.equal(formatDate('2023-05-07'), '2023. 5. 7.');
  assert.equal(formatDate('2022-12-22'), '2022. 12. 22.');
});

test('소분류 페이지는 세 단계 위 루트 경로와 현재 메뉴 표시를 쓴다', () => {
  const dev = categories.find((item) => item.category === 'dev');
  const java = dev?.subcategories.find((sub) => sub.subcategory === 'java');
  assert.ok(dev !== undefined && java !== undefined);
  const html = renderCategoryPage(dev, [], '', sidebar, java);
  assert.match(html, /<title>개발 글 - Java<\/title>/);
  assert.match(
    html,
    /<a href="\.\.\/\.\.\/\.\.\/categories\/dev\/java\/index\.html" aria-current="page">/,
  );
});
