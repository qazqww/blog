import { getTagPath } from '../shared/post-format.js';
import {
  escapeHtml,
  renderLayout,
  type LayoutInput,
  type SidebarData,
} from './layout.js';
import { renderPostList, type PostSummary } from './post-list.js';

export function renderTagPage(
  tag: string,
  posts: PostSummary[],
  canonicalUrl: string,
  sidebar: SidebarData,
): string {
  const rootPath = '../../';
  const title = `${tag} 태그의 글`;
  const description = `${tag} 관련 글`;
  const content = `
    <section class="box" aria-labelledby="list-heading">
      <h1 id="list-heading" class="box-title">${escapeHtml(title)} <span class="count">(${posts.length})</span></h1>
      ${renderPostList(posts, rootPath)}
    </section>
    <p class="back-link"><a href="${escapeHtml(`${rootPath}index.html`)}">← 전체 글</a></p>
    `;

  const tagLayout: LayoutInput = {
    title,
    content,
    canonicalUrl,
    description,
    rootPath,
    sidebar,
    currentPath: getTagPath(tag),
  };

  return renderLayout(tagLayout);
}
