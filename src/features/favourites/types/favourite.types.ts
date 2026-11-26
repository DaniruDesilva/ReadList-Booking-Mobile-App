export interface FavouriteBookPayload {
  workId: string;
  title: string;
  primaryAuthor: string;
  coverId: number | null;
  firstPublishYear: number | null;
}

export interface FavouriteItem extends FavouriteBookPayload {
  addedAt: string;
  note?: string;
  photoUri?: string;
  updatedAt?: string;
}

export const MAX_PERSONAL_NOTE_LENGTH = 500;
