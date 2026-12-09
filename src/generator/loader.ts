import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

export interface PostSource {
  filePath: string;
  content: string;
}

export async function loadPosts(directory: string): Promise<PostSource[]> {
  const files = await findMarkdownFiles(directory);
  const posts = await Promise.all(
    files.map(async (filePath) => ({
      filePath,
      content: await readPost(filePath),
    })),
  );
  return posts;
}

async function readPost(filePath: string): Promise<string> {
  return await readFile(filePath, 'utf-8');
}

async function findMarkdownFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, {
    withFileTypes: true,
    recursive: true,
  });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
}
