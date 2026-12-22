import { stat } from 'node:fs/promises';
import path from 'node:path';
import { formatKilobytes } from '../generator/images.js';
import { addPostImages } from './image.js';

async function main(): Promise<void> {
  const [slug, ...sources] = process.argv.slice(2);
  if (slug === undefined || sources.length === 0) {
    throw new Error('Usage: npm run image -- <slug> <file...>');
  }

  const outputPaths = await addPostImages(slug, sources);
  for (const [index, outputPath] of outputPaths.entries()) {
    const source = sources[index]!;
    const before = formatKilobytes((await stat(source)).size);
    const after = formatKilobytes((await stat(outputPath)).size);
    console.log(`${source} (${before}) -> ${outputPath} (${after})`);
  }

  console.log('\nMarkdown:');
  for (const outputPath of outputPaths) {
    console.log(
      `![이미지 설명](../../images/posts/${slug}/${path.basename(outputPath)})`,
    );
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
