export interface SiteConfig {
  readonly url: string;
  readonly title: string;
}

export const siteConfig: SiteConfig = {
  url: 'https://qazqww.github.io/blog/',
  title: '개발 & 게임 블로그',
};

export type Category = 'dev' | 'game';

export interface CategoryInfo {
  readonly category: Category;
  readonly label: string;
}

export const categories: readonly CategoryInfo[] = [
  { category: 'dev', label: '개발 글' },
  { category: 'game', label: '게임 글' },
];
