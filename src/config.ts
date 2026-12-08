export interface SiteConfig {
  readonly url: string;
  readonly title: string;
}

export const siteConfig: SiteConfig = {
  url: 'https://qazqww.github.io/blog/',
  title: '개발 & 게임 블로그',
};

export type Category = 'dev' | 'game';

export interface SubcategoryInfo {
  readonly subcategory: string;
  readonly label: string;
}

export interface CategoryInfo {
  readonly category: Category;
  readonly label: string;
  readonly subcategories: readonly SubcategoryInfo[];
}

export const categories: readonly CategoryInfo[] = [
  {
    category: 'dev',
    label: '개발 글',
    subcategories: [
      { subcategory: 'java', label: 'Java' },
      { subcategory: 'typescript', label: 'TypeScript' },
      { subcategory: 'cicd', label: 'CI/CD' },
    ],
  },
  {
    category: 'game',
    label: '게임 글',
    subcategories: [
      { subcategory: 'playstation', label: 'PlayStation' },
      { subcategory: 'switch', label: 'Nintendo Switch' },
      { subcategory: 'steam', label: 'Steam' },
    ],
  },
];
