import matter from 'gray-matter';
import { PostError } from '../common/error.js';
import { categories, type Category } from '../config.js';
import type { PostSource } from './loader.js';
import { createSummary } from './renderer.js';

export interface ParsedPost {
  filePath: string;
  title: string;
  date: string;
  category: Category;
  subcategory: string;
  body: string;
  tags: string[];
  description: string;
}

const TAG_PATTERN = /^[a-z0-9가-힣]+(?:-[a-z0-9가-힣]+)*$/;

// NFC: 한글을 자모로 쪼개 저장한 입력(NFD)도 완성형 글자로 합쳐 같은 태그로 본다.
function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase().normalize('NFC');
}

export function parsePost(source: PostSource): ParsedPost {
  const result = matter(source.content);
  const metadata: unknown = result.data;
  if (typeof metadata !== 'object' || metadata === null) {
    throw new PostError('Invalid front matter in post: ' + source.filePath);
  }

  if (
    !('title' in metadata) ||
    typeof metadata.title !== 'string' ||
    metadata.title.trim() === ''
  ) {
    throw new PostError(
      'Missing title in front matter of post: ' + source.filePath,
    );
  } else if (
    !('date' in metadata) ||
    typeof metadata.date !== 'string' ||
    !isValidDate(metadata.date)
  ) {
    throw new PostError(
      'Invalid date in front matter of post: ' + source.filePath,
    );
  }

  let description: string;
  if (!('description' in metadata)) {
    description = '';
  } else if (typeof metadata.description !== 'string') {
    throw new PostError(
      'Invalid description in front matter of post: ' + source.filePath,
    );
  } else {
    description = metadata.description.trim();
  }
  if (description === '') {
    description = createSummary(result.content);
  }

  const tags =
    'tags' in metadata && metadata.tags !== null ? metadata.tags : [];
  if (
    !Array.isArray(tags) ||
    !tags.every(
      (tag) => typeof tag === 'string' && TAG_PATTERN.test(normalizeTag(tag)),
    )
  ) {
    throw new PostError(
      'Missing or invalid tags in front matter of post: ' + source.filePath,
    );
  }

  const uniqueTags: string[] = [
    ...new Set(tags.map((tag: string) => normalizeTag(tag))),
  ];

  if (!('category' in metadata) || !isCategory(metadata.category)) {
    throw new PostError(
      'Missing or invalid category in front matter of post: ' + source.filePath,
    );
  }

  if (
    !('subcategory' in metadata) ||
    !isSubcategoryOf(metadata.category, metadata.subcategory)
  ) {
    throw new PostError(
      'Missing or invalid subcategory in front matter of post: ' +
        source.filePath,
    );
  }

  return {
    filePath: source.filePath,
    title: metadata.title,
    date: metadata.date,
    category: metadata.category,
    subcategory: metadata.subcategory,
    body: result.content,
    tags: uniqueTags,
    description,
  };
}

function isValidDate(dateString: string): boolean {
  if (!dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return false;
  }
  const date = new Date(dateString);
  return !isNaN(date.getTime()) && date.toISOString().startsWith(dateString);
}

function isCategory(value: unknown): value is Category {
  return categories.some((category) => category.category === value);
}

function isSubcategoryOf(category: Category, value: unknown): value is string {
  const info = categories.find((item) => item.category === category);
  return (
    info !== undefined &&
    info.subcategories.some((item) => item.subcategory === value)
  );
}
