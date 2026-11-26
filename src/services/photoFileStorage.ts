import {
  copyFile,
  DocumentDirectoryPath,
  exists,
  mkdir,
  unlink,
} from '@dr.pogodin/react-native-fs';

const BOOK_PHOTOS_DIR = `${DocumentDirectoryPath}/book_photos`;

const stripFileScheme = (uri: string): string => uri.replace(/^file:\/\//, '');

const ensureFileScheme = (filePath: string): string =>
  filePath.startsWith('file://') ? filePath : `file://${filePath}`;

const sanitizeSegment = (value: string): string =>
  value.replace(/[^a-zA-Z0-9_-]/g, '_');

const extractExtension = (uri: string): string => {
  const withoutQuery = uri.split('?')[0];
  const match = withoutQuery.match(/\.([a-zA-Z0-9]{2,5})$/);
  const ext = match ? match[1].toLowerCase() : 'jpg';
  if (ext === 'png' || ext === 'webp' || ext === 'jpeg' || ext === 'jpg') {
    return ext;
  }
  return 'jpg';
};

/**
 * Copies a camera or gallery image into the app's persistent Documents directory
 * so the photo survives OS cache purges and app restarts.
 */
export const photoFileStorage = {
  async saveBookPhoto(workId: string, sourceUri: string): Promise<string> {
    const dirExists = await exists(BOOK_PHOTOS_DIR);
    if (!dirExists) {
      await mkdir(BOOK_PHOTOS_DIR);
    }

    const extension = extractExtension(sourceUri);
    const filename = `${sanitizeSegment(workId)}_${Date.now()}.${extension}`;
    const destinationPath = `${BOOK_PHOTOS_DIR}/${filename}`;
    const cleanSource = sourceUri.startsWith('content://')
      ? sourceUri
      : stripFileScheme(sourceUri);

    await copyFile(cleanSource, destinationPath);
    return ensureFileScheme(destinationPath);
  },

  async deleteBookPhoto(photoUri?: string | null): Promise<void> {
    if (!photoUri) {
      return;
    }
    try {
      const targetPath = stripFileScheme(photoUri);
      // Only delete files managed inside our app's book_photos folder
      if (!targetPath.startsWith(BOOK_PHOTOS_DIR)) {
        return;
      }
      const fileExists = await exists(targetPath);
      if (fileExists) {
        await unlink(targetPath);
      }
    } catch {
      // Ignore cleanup errors if the file was already removed
    }
  },
};
