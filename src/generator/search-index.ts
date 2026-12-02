import type { SearchEntry } from '../shared/search.js';
import type { BuildPost } from '../templates/post.js';
import { sortPosts } from './posts.js';

export function createSearchIndex(posts: BuildPost[]): SearchEntry[] {
  const searchEntries = posts.map((post) => ({
    title: post.title,
    date: post.date,
    tags: [...post.tags],
    url: post.postPath,
    description: post.description,
  }));
  sortPosts(searchEntries);
  return searchEntries;
}
