import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderPostPage, type PostPageInput } from '../src/templates/post.js';
import { renderTagPage } from '../src/templates/tag.js';

test('post 페이지에서 escapeHtml이 중복 실행되는 부분이 없는지 확인', () => {
  const post: PostPageInput = {
    title: 'a&b',
    date: '2021-04-05',
    body: 'a&b',
    tags: ['a&b'],
    description: 'a&b',
    canonicalUrl: 'a&b',
  };
  const result = renderPostPage(post);
  assert.match(result, /<title>a&amp;b<\/title>/);
  assert.doesNotMatch(result, /<title>a&amp;amp;b<\/title>/);
});

test('tag 페이지에서 escapeHtml이 중복 실행되는 부분이 없는지 확인', () => {
  const result = renderTagPage('a&b', [], '');
  assert.match(result, /<title>a&amp;b 태그의 글<\/title>/);
  assert.doesNotMatch(result, /<title>a&amp;amp;b 태그의 글<\/title>/);
});
