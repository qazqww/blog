import { categories, siteConfig, type Category } from '../config.js';
import { getTagPath } from '../shared/post-format.js';

export interface TagCount {
  tag: string;
  count: number;
}

export interface SubcategoryCount {
  subcategory: string;
  label: string;
  count: number;
}

export interface CategoryCount {
  category: Category;
  label: string;
  subcategories: SubcategoryCount[];
}

export interface SidebarData {
  categories: CategoryCount[];
  tags: TagCount[];
}

export interface LayoutInput {
  title: string;
  content: string;
  canonicalUrl: string;
  description?: string;
  rootPath: string;
  sidebar: SidebarData;
  currentPath: string;
  scripts?: string[];
}

export const SEARCH_PATH = 'search/index.html';

export function renderLayout(input: LayoutInput): string {
  const root = input.rootPath;
  const navItems = [
    { label: '전체 글', path: 'index.html' },
    ...categories.map((category) => ({
      label: category.label,
      path: getCategoryPath(category.category),
    })),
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
            <div class="site-nav-bar">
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
            <form class="site-search" role="search" action="${escapeHtml(`${root}${SEARCH_PATH}`)}" method="get">
                <label for="search-input" class="visually-hidden">글 검색</label>
                <input id="search-input" type="search" name="query" placeholder="제목 또는 태그" autocomplete="off">
                <button type="submit" aria-label="검색">
                    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                        <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2" />
                        <line x1="15.5" y1="15.5" x2="21" y2="21" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                    </svg>
                </button>
            </form>
            </div>
        </header>
        <div class="page">
            <main class="content">
                ${input.content}
            </main>
            <aside class="sidebar" aria-label="카테고리와 태그">
                ${renderCategoryMenu(input)}
                <section class="box" aria-labelledby="sidebar-tags-heading">
                    <h2 id="sidebar-tags-heading" class="box-title">태그</h2>
                    <ul class="sidebar-tags">
                        ${input.sidebar.tags
                          .map(
                            (item) =>
                              `<li><a href="${escapeHtml(root + getTagPath(item.tag))}">${escapeHtml(item.tag)}</a></li>`,
                          )
                          .join('\n')}
                    </ul>
                </section>
            </aside>
        </div>
        ${input.scripts?.map((src) => `<script type="module" src="${escapeHtml(root + src)}"></script>`).join('\n') ?? ''}
    </body>
    </html>
    `;
}

function renderCategoryMenu(input: LayoutInput): string {
  const root = input.rootPath;
  const currentAttr = (path: string): string =>
    path === input.currentPath ? ' aria-current="page"' : '';

  return `<section class="box" aria-labelledby="sidebar-categories-heading">
                    <h2 id="sidebar-categories-heading" class="box-title">카테고리</h2>
                    <ul class="category-menu">
                        ${input.sidebar.categories
                          .map((item) => {
                            const categoryPath = getCategoryPath(item.category);
                            const total = item.subcategories.reduce(
                              (sum, sub) => sum + sub.count,
                              0,
                            );
                            return `<li>
                            <a class="category-group" href="${escapeHtml(root + categoryPath)}"${currentAttr(categoryPath)}><span>${escapeHtml(item.label)}</span><span class="count">(${total})</span></a>
                            <ul class="subcategory-counts">
                                ${item.subcategories
                                  .map((sub) => {
                                    const subPath = getSubcategoryPath(
                                      item.category,
                                      sub.subcategory,
                                    );
                                    return `<li><a href="${escapeHtml(root + subPath)}"${currentAttr(subPath)}><span>${escapeHtml(sub.label)}</span><span class="count">(${sub.count})</span></a></li>`;
                                  })
                                  .join('\n')}
                            </ul>
                        </li>`;
                          })
                          .join('\n')}
                    </ul>
                </section>`;
}

export function getSubcategoryPath(
  category: Category,
  subcategory: string,
): string {
  return `categories/${category}/${subcategory}/index.html`;
}

export function getCategoryPath(category: Category): string {
  return `categories/${category}/index.html`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
