import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';

export const MAX_IMAGE_BYTES = 300 * 1024;

const IMAGE_PATTERN = /\.(?:avif|gif|heic|heif|jpe?g|png|svg|webp)$/i;

export interface ImageFile {
  filePath: string;
  size: number;
}

export async function findLargeImages(
  directory: string,
  maxBytes = MAX_IMAGE_BYTES,
): Promise<ImageFile[]> {
  const entries = await readdir(directory, {
    withFileTypes: true,
    recursive: true,
  });
  const images = await Promise.all(
    entries
      .filter((entry) => entry.isFile() && IMAGE_PATTERN.test(entry.name))
      .map(async (entry) => {
        const filePath = path.join(entry.parentPath, entry.name);
        return { filePath, size: (await stat(filePath)).size };
      }),
  );
  return images
    .filter((image) => image.size > maxBytes)
    .sort((a, b) => b.size - a.size);
}

export function formatKilobytes(bytes: number): string {
  return `${Math.ceil(bytes / 1024)}KB`;
}
