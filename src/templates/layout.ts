import { siteConfig } from '../config.js';

export interface TagCount {
  tag: string;
  count: number;
}

export interface LayoutInput {
  title: string;
  content: string;
  canonicalUrl: string;
  description?: string;
  rootPath: string;
  // 사이드바와 상단 메뉴에 표시할 태그 목록 (글 수 내림차순)
  tags: TagCount[];
  // 현재 페이지의 사이트 루트 기준 경로. 상단 메뉴에서 현재 위치를 표시한다.
  currentPath: string;
}

const NAV_TAG_LIMIT = 4;

export function renderLayout(input: LayoutInput): string {
  const root = input.rootPath;
  const navItems = [
    { label: '전체 글', path: 'index.html' },
    ...input.tags
      .slice(0, NAV_TAG_LIMIT)
      .map((item) => ({ label: item.tag, path: getTagPath(item.tag) })),
  ];

  return `<!doctype html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        ${
          input.description !== undefined && input.description.trim() !== ''
            ? `<meta name="description" content="${escapeHtml(input.description)}" />`
            : ''
        }
        <link rel="icon" href="${escapeHtml(`${root}favicon.ico`)}" />
        <link rel="stylesheet" href="${escapeHtml(`${root}assets/main.css`)}" />
        <link rel="canonical" href="${escapeHtml(input.canonicalUrl)}" />
        <title>${escapeHtml(input.title)}</title>
    </head>
    <body>
        <header class="site-header">
            <div class="site-header-inner">
                <a class="site-title" href="${escapeHtml(`${root}index.html`)}">${escapeHtml(siteConfig.title)}</a>
            </div>
            <nav class="site-nav" aria-label="주요 메뉴">
                <ul>
                    ${navItems
                      .map(
                        (item) =>
                          `<li><a href="${escapeHtml(root + item.path)}"${
                            item.path === input.currentPath
                              ? ' aria-current="page"'
                              : ''
                          }>${escapeHtml(item.label)}</a></li>`,
                      )
                      .join('\n')}
                </ul>
            </nav>
        </header>
        <div class="page">
            <main class="content">
                ${input.content}
            </main>
            <aside class="sidebar" aria-labelledby="sidebar-tags-heading">
                <section class="box">
                    <h2 id="sidebar-tags-heading" class="box-title">태그</h2>
                    <ul class="tag-counts">
                        ${input.tags
                          .map(
                            (item) =>
                              `<li><a href="${escapeHtml(root + getTagPath(item.tag))}"><span>${escapeHtml(item.tag)}</span><span class="count">(${item.count})</span></a></li>`,
                          )
                          .join('\n')}
                    </ul>
                </section>
            </aside>
        </div>
    </body>
    </html>
    `;
}

export function getTagPath(tag: string): string {
  return `tags/${tag}/index.html`;
}

// '2023-05-17' → '2023. 5. 17.'
export function formatDate(date: string): string {
  const [year, month, day] = date.split('-');
  if (year === undefined || month === undefined || day === undefined) {
    return date;
  }
  return `${year}. ${Number(month)}. ${Number(day)}.`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
