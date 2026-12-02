import type { ParsedPost } from '../generator/parser.js';
import { escapeHtml, renderLayout, type LayoutInput } from './layout.js';

export interface PostPageInput {
  title: string;
  date: string;
  body: string;
  tags: string[];
  description: string;
  canonicalUrl: string;
}

export type BuildPost = ParsedPost & { postPath: string };

export function renderPostPage(post: PostPageInput): string {
  const rootPath = '../../';
  const articleHtml = `
    <article>
        <h1>${escapeHtml(post.title)}</h1>
        <p>
            <time datetime="${escapeHtml(post.date)}">
            ${escapeHtml(post.date)}</time>
        </p>
        ${
          post.tags.length > 0
            ? `<ul class="tags">
          ${post.tags.map((tag) => `<li><a href="${escapeHtml(`${rootPath}tags/${tag}/index.html`)}">${escapeHtml(tag)}</a></li>`).join('\n')}
        </ul>`
            : ''
        }
        ${post.body}
    </article>
    <a href="${escapeHtml(`${rootPath}index.html`)}">글 목록으로</a>
    `;

  const postLayout: LayoutInput = {
    title: post.title,
    content: articleHtml,
    canonicalUrl: post.canonicalUrl,
    description: post.description,
    rootPath,
  };

  return renderLayout(postLayout);
}
