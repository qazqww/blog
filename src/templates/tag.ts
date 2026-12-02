import type { PostSummary } from './home.js';
import { escapeHtml, renderLayout, type LayoutInput } from './layout.js';

export function renderTagPage(
  tag: string,
  posts: PostSummary[],
  canonicalUrl: string,
): string {
  const rootPath = '../../';
  const title = `${tag} 태그의 글`;
  const description = `${tag} 관련 글 목록입니다.`;
  const content = `
    <h1>${escapeHtml(title)}</h1>
      <ul>
        ${posts
          .map(
            (post) =>
              `<li><a href="${escapeHtml(rootPath + post.url)}">${escapeHtml(post.title)}</a>
                <span><time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time></span></li>`,
          )
          .join('\n')}
      </ul>
      <a href="${escapeHtml(`${rootPath}index.html`)}">홈으로</a>
    `;

  const tagLayout: LayoutInput = {
    title,
    content,
    canonicalUrl,
    description,
    rootPath,
  };

  return renderLayout(tagLayout);
}
