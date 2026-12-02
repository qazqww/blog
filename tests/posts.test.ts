import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type PostSortType, sortPosts } from '../src/generator/posts.js';

const postA: PostSortType = { date: '2021-01-03', url: 'a' };
const postB: PostSortType = { date: '2022-01-03', url: 'b' };
const postC: PostSortType = { date: '2022-01-03', url: 'a' };

test('포스트 정렬이 날짜 내림차순 -> url 오름차순으로 된다', () => {
  const posts: PostSortType[] = [postA, postB, postC];
  sortPosts(posts);
  assert.deepEqual(posts, [postC, postB, postA]);
});
