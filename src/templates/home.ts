import { siteConfig } from '../config.js';
import { renderLayout, type LayoutInput, type SidebarData } from './layout.js';
import { renderPostList, type PostSummary } from './post-list.js';

export function renderHomePage(
  posts: PostSummary[],
  canonicalUrl: string,
  sidebar: SidebarData,
): string {
  const rootPath = '';
  const description = '블로그의 홈 페이지입니다.';
  const content = `
    <section class="box" aria-labelledby="list-heading">
      <h1 id="list-heading" class="box-title">전체 글 <span class="count">(${posts.length})</span></h1>
      ${renderPostList(posts, rootPath)}
    </section>
    `;

  const homepageLayout: LayoutInput = {
    title: siteConfig.title,
    content,
    canonicalUrl,
    description,
    rootPath,
    sidebar,
    currentPath: 'index.html',
  };

  return renderLayout(homepageLayout);
}
