import {
  renderLayout,
  SEARCH_PATH,
  type LayoutInput,
  type SidebarData,
} from './layout.js';

export function renderSearchPage(
  canonicalUrl: string,
  sidebar: SidebarData,
): string {
  const rootPath = '../';
  const content = `
    <section class="box" aria-labelledby="search-result-heading">
      <h1 id="search-result-heading" class="box-title">검색 결과</h1>
      <p id="search-status" class="search-status" role="status">검색 중...</p>
      <ul id="search-results" class="post-list" hidden></ul>
      <noscript><p>검색 기능에는 JavaScript가 필요합니다.</p></noscript>
    </section>
    `;

  const searchLayout: LayoutInput = {
    title: '검색 결과',
    content,
    canonicalUrl,
    description: '블로그 글 검색 결과 페이지',
    rootPath,
    sidebar,
    currentPath: SEARCH_PATH,
    scripts: ['assets/client/search.js'],
  };

  return renderLayout(searchLayout);
}
