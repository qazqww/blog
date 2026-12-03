import {
  escapeHtml,
  renderLayout,
  type LayoutInput,
  type TagCount,
} from './layout.js';
import { formatDate } from '../shared/post-format.js';
import { renderTagLinks } from './post-list.js';

export interface PostPageInput {
  title: string;
  date: string;
  body: string;
  tags: string[];
  description: string;
  canonicalUrl: string;
  postPath: string;
}

export function renderPostPage(post: PostPageInput, tags: TagCount[]): string {
  const rootPath = '../../';
  const tagLinks = renderTagLinks(post.tags, rootPath);
  const articleHtml = `
    <article class="box post">
        <header class="post-header">
            <h1 class="post-title">${escapeHtml(post.title)}</h1>
            <div class="post-meta">
                <time datetime="${escapeHtml(post.date)}">${escapeHtml(formatDate(post.date))}</time>
            </div>
        </header>
        <div class="post-body">
            ${post.body}
        </div>
        ${tagLinks !== '' ? `<footer class="post-footer">${tagLinks}</footer>` : ''}
    </article>
    <p class="back-link"><a href="${escapeHtml(`${rootPath}index.html`)}">← 글 목록으로</a></p>
    `;

  const postLayout: LayoutInput = {
    title: post.title,
    content: articleHtml,
    canonicalUrl: post.canonicalUrl,
    description: post.description,
    rootPath,
    tags,
    currentPath: post.postPath,
  };

  return renderLayout(postLayout);
}
