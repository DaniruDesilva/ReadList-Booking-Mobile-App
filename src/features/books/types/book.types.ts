export type BookSubjectKey =
  | 'fiction'
  | 'science_fiction'
  | 'fantasy'
  | 'mystery'
  | 'history'
  | 'psychology'
  | 'biography';

export interface BookSubjectOption {
  key: BookSubjectKey;
  label: string;
}

export const BOOK_SUBJECTS: BookSubjectOption[] = [
  { key: 'fiction', label: 'Fiction' },
  { key: 'science_fiction', label: 'Sci-Fi' },
  { key: 'fantasy', label: 'Fantasy' },
  { key: 'mystery', label: 'Mystery' },
  { key: 'history', label: 'History' },
  { key: 'psychology', label: 'Psychology' },
  { key: 'biography', label: 'Biography' },
];

export interface OpenLibrarySubjectAuthorDto {
  key?: string;
  name?: string;
}

export interface OpenLibrarySubjectWorkDto {
  key: string;
  title: string;
  cover_id?: number | null;
  first_publish_year?: number | null;
  authors?: OpenLibrarySubjectAuthorDto[];
  subject?: string[];
  edition_count?: number;
}

export interface OpenLibrarySubjectResponseDto {
  key: string;
  name: string;
  work_count: number;
  works: OpenLibrarySubjectWorkDto[];
}

export interface OpenLibraryDescriptionObjectDto {
  type?: string;
  value?: string;
}

export interface OpenLibraryWorkAuthorRefDto {
  author?: {
    key?: string;
  };
}

export interface OpenLibraryWorkDetailDto {
  key: string;
  title: string;
  description?: string | OpenLibraryDescriptionObjectDto | null;
  covers?: number[];
  subjects?: string[];
  first_publish_date?: string;
  created?: { value?: string };
  authors?: OpenLibraryWorkAuthorRefDto[];
}

export interface OpenLibraryAuthorDto {
  key?: string;
  name?: string;
  personal_name?: string;
}

export interface OpenLibraryRatingsDto {
  summary?: {
    average?: number | null;
    count?: number | null;
  };
}

export interface BookSummary {
  workId: string;
  title: string;
  authors: string[];
  primaryAuthor: string;
  coverId: number | null;
  coverUrl: string | null;
  firstPublishYear: number | null;
  subjects: string[];
  editionCount: number;
}

export interface BookDetails {
  workId: string;
  title: string;
  authors: string[];
  primaryAuthor: string;
  description: string;
  coverId: number | null;
  coverUrl: string | null;
  firstPublishDate: string | null;
  subjects: string[];
  averageRating: number | null;
  ratingsCount: number;
}
