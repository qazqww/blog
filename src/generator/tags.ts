import type { TagCount } from '../templates/layout.js';

// 태그별 글 수 목록. 글 수 내림차순, 같으면 태그 이름 오름차순.
export function createTagCounts<T>(postsByTag: Map<string, T[]>): TagCount[] {
  return [...postsByTag]
    .map(([tag, posts]) => ({ tag, count: posts.length }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function groupPostsByTag<T extends { tags: string[] }>(
  posts: T[],
): Map<string, T[]> {
  const tagMap = new Map<string, T[]>();
  for (const post of posts) {
    const tags = post.tags;
    for (const tag of tags) {
      const map = tagMap.get(tag);
      if (map === undefined) {
        tagMap.set(tag, [post]);
      } else {
        map.push(post);
      }
    }
  }
  return tagMap;
}
