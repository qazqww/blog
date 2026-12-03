import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { PostError } from '../common/error.js';
import { categories, type Category } from '../config.js';
import { getTagPath } from '../shared/post-format.js';
import { renderCategoryPage } from '../templates/category.js';
import { renderHomePage } from '../templates/home.js';
import { getCategoryPath, SEARCH_PATH } from '../templates/layout.js';
import type { PostSummary } from '../templates/post-list.js';
import { renderPostPage } from '../templates/post.js';
import { renderSearchPage } from '../templates/search.js';
import { renderTagPage } from '../templates/tag.js';
import { loadPosts } from './loader.js';
import { parsePost } from './parser.js';
import { sortPosts, type BuildPost } from './posts.js';
import { renderMarkdown } from './renderer.js';
import { getPostPath } from './route.js';
import { createSearchIndex } from './search-index.js';
import { toAbsoluteUrl } from './site-url.js';
import { createSitemap, type SitemapEntry } from './sitemap.js';
import { createTagCounts, groupPostsByTag } from './tags.js';

async function main(): Promise<void> {
  const errors: string[] = [];
  const posts = await loadPosts('./content/posts');
  const parsedPosts: BuildPost[] = [];
  for (const post of posts) {
    let postPath: string | undefined;
    try {
      postPath = getPostPath(post.filePath);
    } catch (error) {
      if (error instanceof PostError) {
        errors.push(error.message);
      } else {
        throw error;
      }
    }
    try {
      const parsedPost = parsePost(post);
      if (postPath !== undefined) {
        parsedPosts.push({ ...parsedPost, postPath });
      }
    } catch (error) {
      if (error instanceof PostError) {
        errors.push(error.message);
      } else {
        throw error;
      }
    }
  }

  if (errors.length > 0) {
    throw errors;
  }

  await rm('dist', { recursive: true, force: true });

  const renderedPosts = parsedPosts.map((post) => ({
    ...post,
    body: renderMarkdown(post.body),
  }));
  if (renderedPosts.length === 0) {
    throw new Error('No posts found in the content/posts directory.');
  }

  const tagCounts = createTagCounts(groupPostsByTag(parsedPosts));

  const summaryPosts: PostSummary[] = [];
  const postsByCategory = new Map<Category, PostSummary[]>(
    categories.map((category) => [category.category, []]),
  );
  for (const post of renderedPosts) {
    const canonicalUrl = toAbsoluteUrl(post.postPath);
    const postHtml = renderPostPage({ ...post, canonicalUrl }, tagCounts);
    const outputPath = path.join('dist', post.postPath);

    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, postHtml, 'utf-8');
    console.log(`Post page generated at ${outputPath}`);

    const summary: PostSummary = {
      title: post.title,
      date: post.date,
      url: post.postPath,
      description: post.description,
      tags: post.tags,
    };
    summaryPosts.push(summary);
    postsByCategory.get(post.category)?.push(summary);
  }

  sortPosts(summaryPosts);
  const homePath = 'index.html';
  const homeCanonicalUrl = toAbsoluteUrl(homePath);
  const homepageHtml = renderHomePage(
    summaryPosts,
    homeCanonicalUrl,
    tagCounts,
  );
  await writeFile('dist/index.html', homepageHtml, 'utf-8');
  console.log('Homepage generated at dist/index.html');

  const sitemapEntries: SitemapEntry[] = [];
  const homeEntry: SitemapEntry = {
    path: homePath,
  };
  const latestPost = summaryPosts[0];
  if (latestPost !== undefined) {
    homeEntry.lastmod = latestPost.date;
  }
  sitemapEntries.push(homeEntry);

  for (const post of summaryPosts) {
    sitemapEntries.push({
      path: post.url,
      lastmod: post.date,
    });
  }

  for (const category of categories) {
    const posts = postsByCategory.get(category.category) ?? [];
    sortPosts(posts);
    const categoryPath = getCategoryPath(category.category);
    const outputPath = path.join('dist', categoryPath);
    await mkdir(path.dirname(outputPath), { recursive: true });
    const categoryPageHtml = renderCategoryPage(
      category,
      posts,
      toAbsoluteUrl(categoryPath),
      tagCounts,
    );
    await writeFile(outputPath, categoryPageHtml, 'utf-8');
    console.log(
      `Category page for ${category.category} generated at ${outputPath}`,
    );

    const categoryEntry: SitemapEntry = {
      path: categoryPath,
    };
    if (posts[0] !== undefined) {
      categoryEntry.lastmod = posts[0].date;
    }
    sitemapEntries.push(categoryEntry);
  }

  const postsByTag = groupPostsByTag(summaryPosts);
  for (const [tag, posts] of postsByTag.entries()) {
    const outputDirectory = path.join('dist', 'tags', tag);
    await mkdir(outputDirectory, { recursive: true });
    const outputPath = path.join(outputDirectory, 'index.html');
    const tagPath = getTagPath(tag);
    const tagCanonicalUrl = toAbsoluteUrl(tagPath);
    const tagPageHtml = renderTagPage(tag, posts, tagCanonicalUrl, tagCounts);
    await writeFile(outputPath, tagPageHtml, 'utf-8');
    console.log(`Tag page for ${tag} generated at ${outputPath}`);

    const tagEntry: SitemapEntry = {
      path: tagPath,
    };
    if (posts[0] !== undefined) {
      tagEntry.lastmod = posts[0].date;
    }
    sitemapEntries.push(tagEntry);
  }

  const searchOutputPath = path.join('dist', SEARCH_PATH);
  await mkdir(path.dirname(searchOutputPath), { recursive: true });
  await writeFile(
    searchOutputPath,
    renderSearchPage(toAbsoluteUrl(SEARCH_PATH), tagCounts),
    'utf-8',
  );
  console.log(`Search page generated at ${searchOutputPath}`);

  await mkdir('dist/assets', { recursive: true });
  await copyFile('src/styles/main.css', 'dist/assets/main.css');
  await copyFile('public/favicon.ico', 'dist/favicon.ico');

  const searchIndex = createSearchIndex(parsedPosts);
  const searchJson = JSON.stringify(searchIndex, null, 2);
  await writeFile('dist/search-index.json', searchJson, 'utf-8');

  const sitemap = createSitemap(sitemapEntries);
  await writeFile('dist/sitemap.xml', sitemap, 'utf-8');
}

main().catch((error: unknown) => {
  if (Array.isArray(error)) {
    console.error(`Build failed: ${error.length} invalid post(s)`);
    for (const e of error) {
      console.error(`- ${e}`);
    }
  } else {
    console.error(error);
  }
  process.exitCode = 1;
});
