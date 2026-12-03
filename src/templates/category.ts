import type { CategoryInfo } from '../config.js';
import {
  escapeHtml,
  getCategoryPath,
  renderLayout,
  type LayoutInput,
  type TagCount,
} from './layout.js';
import { renderPostList, type PostSummary } from './post-list.js';

export function renderCategoryPage(
  category: CategoryInfo,
  posts: PostSummary[],
  canonicalUrl: string,
  tags: TagCount[],
): string {
  const rootPath = '../../';
  const description = `${category.label} 목록`;
  const content = `
    <section class="box" aria-labelledby="list-heading">
      <h1 id="list-heading" class="box-title">${escapeHtml(category.label)} <span class="count">(${posts.length})</span></h1>
      ${renderPostList(posts, rootPath)}
    </section>
    `;

  const categoryLayout: LayoutInput = {
    title: category.label,
    content,
    canonicalUrl,
    description,
    rootPath,
    tags,
    currentPath: getCategoryPath(category.category),
  };

  return renderLayout(categoryLayout);
}
