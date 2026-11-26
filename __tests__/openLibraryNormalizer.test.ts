import {
  buildCoverUrl,
  extractAuthorId,
  extractWorkId,
  normalizeDescription,
  normalizeSubjectWork,
  normalizeWorkDetails,
} from '../src/features/books/utils/openLibraryNormalizer';

describe('openLibraryNormalizer utilities', () => {
  it('extracts clean work IDs and author IDs from Open Library paths', () => {
    expect(extractWorkId('/works/OL45804W')).toBe('OL45804W');
    expect(extractWorkId('OL45804W')).toBe('OL45804W');
    expect(extractAuthorId('/authors/OL34184A')).toBe('OL34184A');
    expect(extractAuthorId(undefined)).toBeNull();
  });

  it('builds valid cover URLs and returns null for missing or invalid IDs', () => {
    expect(buildCoverUrl(8739161, 'M')).toBe(
      'https://covers.openlibrary.org/b/id/8739161-M.jpg',
    );
    expect(buildCoverUrl(8739161, 'L')).toBe(
      'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    );
    expect(buildCoverUrl(null)).toBeNull();
    expect(buildCoverUrl(-1)).toBeNull();
  });

  it('normalizes Open Library descriptions from string, object, or empty values', () => {
    expect(normalizeDescription('  A timeless classic.  ')).toBe(
      'A timeless classic.',
    );
    expect(
      normalizeDescription({
        type: '/type/text',
        value: 'Structured description text.',
      }),
    ).toBe('Structured description text.');
    expect(normalizeDescription(null)).toBe(
      'No description available for this book.',
    );
    expect(normalizeDescription({ type: '/type/text', value: '   ' })).toBe(
      'No description available for this book.',
    );
    expect(
      normalizeDescription(
        'First paragraph.\r\n\r\n[1]: https://openlibrary.org/works/OL45804W',
      ),
    ).toBe('First paragraph.');
  });

  it('normalizes subject works and detailed work records consistently', () => {
    const summary = normalizeSubjectWork({
      key: '/works/OL27448W',
      title: 'The Lord of the Rings',
      cover_id: 9255566,
      first_publish_year: 1954,
      authors: [{ key: '/authors/OL26320A', name: 'J.R.R. Tolkien' }],
      subject: ['Fantasy', 'Adventure', 'Fiction', 'Classics', 'Extra'],
      edition_count: 185,
    });

    expect(summary.workId).toBe('OL27448W');
    expect(summary.primaryAuthor).toBe('J.R.R. Tolkien');
    expect(summary.subjects).toHaveLength(4);

    const details = normalizeWorkDetails(
      {
        key: '/works/OL27448W',
        title: 'The Lord of the Rings',
        description: { value: 'An epic high-fantasy novel.' },
        covers: [-1, 9255566],
        first_publish_date: '1954',
        subjects: ['Fantasy', 'Quest'],
      },
      ['J.R.R. Tolkien'],
      { average: 4.5, count: 1200 },
    );

    expect(details.coverId).toBe(9255566);
    expect(details.coverUrl).toBe(
      'https://covers.openlibrary.org/b/id/9255566-L.jpg',
    );
    expect(details.averageRating).toBe(4.5);
    expect(details.ratingsCount).toBe(1200);
  });
});
