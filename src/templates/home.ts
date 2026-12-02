import { siteConfig } from '../config.js';
import { renderLayout, type LayoutInput, type TagCount } from './layout.js';
import { renderPostList, type PostSummary } from './post-list.js';

export function renderHomePage(
  posts: PostSummary[],
  canonicalUrl: string,
  tags: TagCount[],
): string {
  const rootPath = '';
  const description = '블로그의 홈 페이지입니다.';
  const content = `
    <section class="box search-box" aria-labelledby="search-heading">
      <h2 id="search-heading" class="box-title">글 검색</h2>
      <label for="search-input">제목 또는 태그</label>
      <input id="search-input" type="search" disabled>
      <p id="search-status" role="status">검색 데이터 준비 중...</p>
      <ul id="search-results" class="search-results"></ul>
      <noscript><p>검색 기능에는 JavaScript가 필요합니다. 아래 글 목록은 이용할 수 있습니다.</p></noscript>
    </section>
    <section class="box" aria-labelledby="list-heading">
      <h1 id="list-heading" class="box-title">전체 글 <span class="count">(${posts.length})</span></h1>
      ${renderPostList(posts, rootPath)}
    </section>
    <script type="module" src="assets/client/search.js"></script>
    `;

  const homepageLayout: LayoutInput = {
    title: siteConfig.title,
    content,
    canonicalUrl,
    description,
    rootPath,
    tags,
    currentPath: 'index.html',
  };

  return renderLayout(homepageLayout);
}
