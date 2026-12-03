import { formatDate, getTagPath } from '../shared/post-format.js';
import { escapeHtml } from './layout.js';

export interface PostSummary {
  title: string;
  date: string;
  url: string;
  description: string;
  tags: string[];
}

export function renderPostList(posts: PostSummary[], rootPath: string): string {
  if (posts.length === 0) {
    return '<p class="empty">아직 글이 없습니다.</p>';
  }
  return `<ul class="post-list">
    ${posts
      .map(
        (post) => `<li class="post-item">
        <a class="post-item-title" href="${escapeHtml(rootPath + post.url)}">${escapeHtml(post.title)}</a>
        ${
          post.description !== ''
            ? `<p class="post-item-desc">${escapeHtml(post.description)}</p>`
            : ''
        }
        <div class="post-meta">
          <time datetime="${escapeHtml(post.date)}">${escapeHtml(formatDate(post.date))}</time>
          ${renderTagLinks(post.tags, rootPath)}
        </div>
      </li>`,
      )
      .join('\n')}
  </ul>`;
}

export function renderTagLinks(tags: string[], rootPath: string): string {
  if (tags.length === 0) {
    return '';
  }
  return `<ul class="tag-links">
    ${tags
      .map(
        (tag) =>
          `<li><a href="${escapeHtml(rootPath + getTagPath(tag))}">#${escapeHtml(tag)}</a></li>`,
      )
      .join('\n')}
  </ul>`;
}
