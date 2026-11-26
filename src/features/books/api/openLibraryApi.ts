import {
  createApi,
  fetchBaseQuery,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import type {
  BookDetails,
  BookSubjectKey,
  BookSummary,
  OpenLibraryAuthorDto,
  OpenLibraryRatingsDto,
  OpenLibrarySubjectResponseDto,
  OpenLibraryWorkDetailDto,
} from '../types/book.types';
import {
  extractAuthorId,
  extractWorkId,
  normalizeSubjectWork,
  normalizeWorkDetails,
} from '../utils/openLibraryNormalizer';

export const OPEN_LIBRARY_BASE_URL = 'https://openlibrary.org';

export const openLibraryApi = createApi({
  reducerPath: 'openLibraryApi',
  baseQuery: fetchBaseQuery({
    baseUrl: OPEN_LIBRARY_BASE_URL,
  }),
  endpoints: builder => ({
    getBooksBySubject: builder.query<BookSummary[], BookSubjectKey>({
      query: subject => `/subjects/${subject}.json?limit=24`,
      transformResponse: (response: OpenLibrarySubjectResponseDto): BookSummary[] => {
        if (!Array.isArray(response?.works)) {
          return [];
        }
        const seen = new Set<string>();
        const normalized: BookSummary[] = [];
        for (const dto of response.works) {
          const item = normalizeSubjectWork(dto);
          if (!seen.has(item.workId)) {
            seen.add(item.workId);
            normalized.push(item);
          }
        }
        return normalized;
      },
    }),

    /**
     * Fetches a book's full details using ONLY its workId (never passed via navigation).
     * Enriches the work record with author names and community ratings in parallel.
     */
    getBookDetails: builder.query<BookDetails, string>({
      async queryFn(rawWorkId, _queryApi, _extraOptions, fetchWithBQ) {
        const workId = extractWorkId(rawWorkId);
        const workResult = await fetchWithBQ(`/works/${workId}.json`);

        if (workResult.error) {
          return { error: workResult.error as FetchBaseQueryError };
        }

        const workDto = workResult.data as OpenLibraryWorkDetailDto;

        const authorIds = Array.from(
          new Set(
            (workDto.authors ?? [])
              .map(ref => extractAuthorId(ref.author?.key))
              .filter((id): id is string => Boolean(id)),
          ),
        ).slice(0, 3);

        const [authorResults, ratingResult] = await Promise.all([
          Promise.all(authorIds.map(id => fetchWithBQ(`/authors/${id}.json`))),
          fetchWithBQ(`/works/${workId}/ratings.json`),
        ]);

        const authorNames = authorResults
          .map(res => {
            if (res.error || !res.data) {
              return null;
            }
            const author = res.data as OpenLibraryAuthorDto;
            return author.name ?? author.personal_name ?? null;
          })
          .filter((name): name is string => Boolean(name));

        let ratingSummary: { average: number | null; count: number } | undefined;
        if (!ratingResult.error && ratingResult.data) {
          const ratingDto = ratingResult.data as OpenLibraryRatingsDto;
          ratingSummary = {
            average:
              typeof ratingDto.summary?.average === 'number'
                ? ratingDto.summary.average
                : null,
            count:
              typeof ratingDto.summary?.count === 'number'
                ? ratingDto.summary.count
                : 0,
          };
        }

        return {
          data: normalizeWorkDetails(workDto, authorNames, ratingSummary),
        };
      },
    }),
  }),
});

export const { useGetBooksBySubjectQuery, useGetBookDetailsQuery } = openLibraryApi;
