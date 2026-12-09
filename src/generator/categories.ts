import { basename, dirname } from 'node:path';
import { PostError } from '../common/error.js';
import { categories, type Category } from '../config.js';
import type { CategoryCount } from '../templates/layout.js';

export function checkCategoryFolder(
  filePath: string,
  category: Category,
): void {
  const folder = basename(dirname(filePath));
  if (folder !== category) {
    throw new PostError(
      `Post must be in the "${category}" folder (found "${folder}"): ${filePath}`,
    );
  }
}

export function createCategoryCounts(
  posts: { category: Category; subcategory: string }[],
): CategoryCount[] {
  return categories.map((category) => ({
    category: category.category,
    label: category.label,
    subcategories: category.subcategories.map((sub) => ({
      subcategory: sub.subcategory,
      label: sub.label,
      count: posts.filter(
        (post) =>
          post.category === category.category &&
          post.subcategory === sub.subcategory,
      ).length,
    })),
  }));
}
