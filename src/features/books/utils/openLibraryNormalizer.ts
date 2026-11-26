import type {
  BookDetails,
  BookSummary,
  OpenLibraryDescriptionObjectDto,
  OpenLibrarySubjectWorkDto,
  OpenLibraryWorkDetailDto,
} from '../types/book.types';

export type CoverSize = 'S' | 'M' | 'L';

/**
 * Extracts a clean Open Library work ID from keys like "/works/OL45804W"
 * or already-normalized strings like "OL45804W".
 */
export const extractWorkId = (rawKey: string): string => {
  const trimmed = rawKey.trim();
  const match = trimmed.match(/(?:\/works\/)?([A-Za-z0-9]+)$/);
  return match ? match[1] : trimmed.replace(/^\/works\//, '');
};

/**
 * Extracts a clean author ID from keys like "/authors/OL34184A".
 */
export const extractAuthorId = (rawKey?: string): string | null => {
  if (!rawKey) {
    return null;
  }
  const trimmed = rawKey.trim();
  const match = trimmed.match(/(?:\/authors\/)?([A-Za-z0-9]+)$/);
  return match ? match[1] : null;
};

/**
 * Builds an Open Library cover URL when a valid positive cover ID exists.
 */
export const buildCoverUrl = (
  coverId: number | null | undefined,
  size: CoverSize = 'M',
): string | null => {
  if (typeof coverId !== 'number' || !Number.isFinite(coverId) || coverId <= 0) {
    return null;
  }
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
};

const cleanDescriptionText = (raw: string): string => {
  const withoutRefLinks = raw
    .replace(/\r\n/g, '\n')
    .replace(/^\s*\[\d+\]:\s*https?:\/\/\S+\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return withoutRefLinks.length > 0
    ? withoutRefLinks
    : 'No description available for this book.';
};

/**
 * Open Library work descriptions may arrive as a plain string,
 * an object `{ type, value }`, or be omitted entirely.
 */
export const normalizeDescription = (
  description?: string | OpenLibraryDescriptionObjectDto | null,
): string => {
  if (typeof description === 'string') {
    return cleanDescriptionText(description);
  }
  if (description && typeof description === 'object' && typeof description.value === 'string') {
    return cleanDescriptionText(description.value);
  }
  return 'No description available for this book.';
};

export const normalizeSubjectWork = (dto: OpenLibrarySubjectWorkDto): BookSummary => {
  const workId = extractWorkId(dto.key);
  const authors = (dto.authors ?? [])
    .map(author => author.name?.trim())
    .filter((name): name is string => Boolean(name));
  const coverId = typeof dto.cover_id === 'number' && dto.cover_id > 0 ? dto.cover_id : null;
  const subjects = (dto.subject ?? [])
    .map(item => item.trim())
    .filter(Boolean)
    .slice(0, 4);

  return {
    workId,
    title: dto.title?.trim() || 'Untitled Book',
    authors,
    primaryAuthor: authors[0] ?? 'Unknown author',
    coverId,
    coverUrl: buildCoverUrl(coverId, 'M'),
    firstPublishYear:
      typeof dto.first_publish_year === 'number' ? dto.first_publish_year : null,
    subjects,
    editionCount: typeof dto.edition_count === 'number' ? dto.edition_count : 0,
  };
};

export const normalizeWorkDetails = (
  dto: OpenLibraryWorkDetailDto,
  authorNames: string[],
  rating?: { average: number | null; count: number },
): BookDetails => {
  const workId = extractWorkId(dto.key);
  const validCoverId =
    (dto.covers ?? []).find(id => typeof id === 'number' && id > 0) ?? null;
  const cleanedAuthors = authorNames.map(a => a.trim()).filter(Boolean);
  const subjects = (dto.subjects ?? [])
    .map(item => item.trim())
    .filter(Boolean)
    .slice(0, 8);

  return {
    workId,
    title: dto.title?.trim() || 'Untitled Book',
    authors: cleanedAuthors,
    primaryAuthor: cleanedAuthors[0] ?? 'Unknown author',
    description: normalizeDescription(dto.description),
    coverId: validCoverId,
    coverUrl: buildCoverUrl(validCoverId, 'L'),
    firstPublishDate: dto.first_publish_date?.trim() || null,
    subjects,
    averageRating: rating?.average ?? null,
    ratingsCount: rating?.count ?? 0,
  };
};
