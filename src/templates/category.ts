import type { CategoryInfo, SubcategoryInfo } from '../config.js';
import {
  escapeHtml,
  getCategoryPath,
  getSubcategoryPath,
  renderLayout,
  type LayoutInput,
  type SidebarData,
} from './layout.js';
import { renderPostList, type PostSummary } from './post-list.js';

export function renderCategoryPage(
  category: CategoryInfo,
  posts: PostSummary[],
  canonicalUrl: string,
  sidebar: SidebarData,
  subcategory?: SubcategoryInfo,
): string {
  const rootPath = subcategory === undefined ? '../../' : '../../../';
  const title =
    subcategory === undefined
      ? category.label
      : `${category.label} - ${subcategory.label}`;
  const description = `${title} 목록`;
  const content = `
    <section class="box" aria-labelledby="list-heading">
      <h1 id="list-heading" class="box-title">${escapeHtml(title)} <span class="count">(${posts.length})</span></h1>
      ${renderPostList(posts, rootPath)}
    </section>
    `;

  const categoryLayout: LayoutInput = {
    title,
    content,
    canonicalUrl,
    description,
    rootPath,
    sidebar,
    currentPath:
      subcategory === undefined
        ? getCategoryPath(category.category)
        : getSubcategoryPath(category.category, subcategory.subcategory),
  };

  return renderLayout(categoryLayout);
}
