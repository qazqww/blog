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
      { subcategory: 'javascript', label: 'JavaScript' },
      { subcategory: 'typescript', label: 'TypeScript' },
      { subcategory: 'cicd', label: 'CI/CD' },
      { subcategory: 'algorithm', label: '알고리즘' },
      { subcategory: 'cs', label: 'CS' },
      { subcategory: 'linux', label: 'Linux' },
      { subcategory: 'docker', label: 'Docker' },
      { subcategory: 'project', label: '프로젝트 개발기' },
      { subcategory: 'etc', label: '기타' },
      { subcategory: 'blog', label: '블로그' },
      { subcategory: 'diary', label: '회고' },
    ],
  },
  {
    category: 'game',
    label: '게임 글',
    subcategories: [
      { subcategory: 'playstation', label: 'PlayStation' },
      { subcategory: 'nintendo', label: 'Nintendo' },
      { subcategory: 'pc', label: 'PC/Steam' },
      { subcategory: 'others', label: 'Others' },
    ],
  },
];
